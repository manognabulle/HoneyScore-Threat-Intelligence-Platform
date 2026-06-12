"""
HoneyScore - Event Collector
Reads:  logs/opencanary.log  (raw OpenCanary JSON logs)
Writes: logs/events.jsonl    (normalized, append-only)
"""

import json
import re
import time
import os
from datetime import datetime, timezone
from collections import defaultdict

# ─── CONFIG ────────────────────────────────────────────────────────────────────
OPENCANARY_LOG = "logs/opencanary.log"
EVENTS_JSONL   = "logs/events.jsonl"
POLL_INTERVAL  = 1.0   # seconds between tail checks

# ─── PORT → SERVICE MAP ────────────────────────────────────────────────────────
PORT_SERVICE = {
    21:   "ftp",
    22:   "ssh",
    23:   "telnet",
    80:   "http",
    110:  "pop3",
    143:  "imap",
    443:  "https",
    445:  "smb",
    3306: "mysql",
    3389: "rdp",
    5900: "vnc",
    6379: "redis",
    8080: "http",
    8443: "https",
}

# ─── MITRE ATT&CK MAP ──────────────────────────────────────────────────────────
MITRE = {
    "scan":        ("T1046", "Network Service Discovery"),
    "active_scan": ("T1595", "Active Scanning"),
    "brute_force": ("T1110", "Brute Force"),
    "default":     ("T1046", "Network Service Discovery"),
}

# ─── TOOL FINGERPRINTS ─────────────────────────────────────────────────────────
TOOL_PATTERNS = [
    (re.compile(r"nmap",                  re.I), "Nmap"),
    (re.compile(r"masscan",               re.I), "Masscan"),
    (re.compile(r"hydra|libssh",          re.I), "Hydra"),
    (re.compile(r"nikto",                 re.I), "Nikto"),
    (re.compile(r"metasploit|msfconsole", re.I), "Metasploit"),
    (re.compile(r"sqlmap",                re.I), "SQLMap"),
    (re.compile(r"python-requests|go-http|curl/[0-9]", re.I), "Script/Bot"),
]

# Brute-force heuristic: track recent auth attempts per IP
_auth_tracker: dict[str, list[float]] = defaultdict(list)
BRUTE_WINDOW  = 60    # seconds
BRUTE_COUNT   = 5     # attempts within window = brute force

# Repeat-request heuristic: track request counts per IP
_req_tracker: dict[str, list[float]] = defaultdict(list)
REQ_WINDOW = 10
REQ_COUNT  = 20

# ─── HELPERS ───────────────────────────────────────────────────────────────────

def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def safe_parse(line: str) -> dict | None:
    """Return parsed JSON dict or None for malformed lines."""
    line = line.strip()
    if not line:
        return None
    try:
        obj = json.loads(line)
        return obj if isinstance(obj, dict) else None
    except json.JSONDecodeError:
        return None


def detect_tool(haystack: str) -> str:
    """Return first matching tool name or empty string."""
    for pattern, name in TOOL_PATTERNS:
        if pattern.search(haystack):
            return name
    return ""


def classify_attack(service: str, src_ip: str, username: str,
                    path: str, user_agent: str) -> tuple[str, tuple]:
    """
    Return (attack_type, mitre_tuple) based on available event fields.
    Also updates brute-force and repeat-request trackers.
    """
    now = time.time()

    # Brute-force: auth events with username on ssh/ftp/rdp/smb
    if username and service in ("ssh", "ftp", "rdp", "smb", "telnet"):
        bucket = _auth_tracker[src_ip]
        bucket.append(now)
        # Evict entries outside window
        _auth_tracker[src_ip] = [t for t in bucket if now - t <= BRUTE_WINDOW]
        if len(_auth_tracker[src_ip]) >= BRUTE_COUNT:
            return "brute_force", MITRE["brute_force"]

    # Nikto / web scanner via user-agent
    haystack = f"{user_agent} {path}"
    if re.search(r"nikto", haystack, re.I):
        return "active_scan", MITRE["active_scan"]

    # Nmap / Masscan probe: no meaningful payload, odd port combos
    if detect_tool(user_agent) in ("Nmap", "Masscan"):
        return "scan", MITRE["scan"]

    # Suspicious repeated HTTP requests
    if service in ("http", "https") and path:
        bucket = _req_tracker[src_ip]
        bucket.append(now)
        _req_tracker[src_ip] = [t for t in bucket if now - t <= REQ_WINDOW]
        if len(_req_tracker[src_ip]) >= REQ_COUNT:
            return "active_scan", MITRE["active_scan"]

    # Catch-all
    return "probe", MITRE["default"]


def resolve_service(raw: dict) -> str:
    """Derive service name from dst_port or OpenCanary logtype."""
    dst_port = int(raw.get("dst_port", raw.get("dst.port", 0)) or 0)
    if dst_port in PORT_SERVICE:
        return PORT_SERVICE[dst_port]
    # OpenCanary uses logtype field
    logtype = str(raw.get("logtype", "")).lower()
    for svc in ("ssh", "ftp", "http", "smb", "rdp", "telnet", "mysql", "vnc"):
        if svc in logtype:
            return svc
    return "unknown"


def extract_fields(raw: dict) -> dict:
    """Pull common fields from various OpenCanary log shapes."""
    # OpenCanary nests data differently per module; try multiple key paths
    data  = raw.get("logdata", raw.get("data", {})) or {}

    src_ip   = (raw.get("src_host") or raw.get("src_ip") or
                raw.get("src.host") or "")
    dst_port = int(raw.get("dst_port", raw.get("dst.port", 0)) or 0)
    username = (data.get("USERNAME") or data.get("username") or
                data.get("user") or "")
    password = (data.get("PASSWORD") or data.get("password") or
                data.get("pass") or "")
    path     = (data.get("PATH") or data.get("path") or
                data.get("URL")  or data.get("url") or "")
    ua       = (data.get("USERAGENT") or data.get("user_agent") or
                data.get("User-Agent") or "")
    ts_raw   = raw.get("local_time", raw.get("utc_time", raw.get("timestamp", now_iso())))

    return {
        "src_ip":       src_ip,
        "dst_port":     dst_port,
        "username":     username,
        "password":     password,
        "request_path": path,
        "user_agent":   ua,
        "ts_raw":       ts_raw,
    }


def normalize(raw: dict) -> dict | None:
    """Convert a raw OpenCanary log dict into the HoneyScore event schema."""
    fields   = extract_fields(raw)
    src_ip   = fields["src_ip"]
    if not src_ip:
        return None   # Drop events without a source IP

    service  = resolve_service(raw)
    username = fields["username"]
    path     = fields["request_path"]
    ua       = fields["user_agent"]

    # Tool detection across all text fields
    probe_text = " ".join([ua, path, username,
                           str(raw.get("logdata", "")),
                           str(raw.get("data", ""))])
    tool = detect_tool(probe_text)

    attack_type, (mitre_id, mitre_name) = classify_attack(
        service, src_ip, username, path, ua
    )

    # Determine protocol from service
    protocol = "tcp"
    if service in ("dns",):
        protocol = "udp"

    return {
        "timestamp":       fields["ts_raw"],
        "source_ip":       src_ip,
        "destination_port": fields["dst_port"],
        "service":         service,
        "protocol":        protocol,
        "username":        username,
        "password":        fields["password"],
        "request_path":    path,
        "user_agent":      ua,
        "attack_type":     attack_type,
        "tool_detected":   tool,
        "mitre_technique": f"{mitre_id} – {mitre_name}",
        "raw_event":       raw,
    }

# ─── I/O ───────────────────────────────────────────────────────────────────────

def append_event(event: dict) -> None:
    """Append a single normalized event as a JSON line."""
    os.makedirs(os.path.dirname(EVENTS_JSONL), exist_ok=True)
    with open(EVENTS_JSONL, "a") as f:
        f.write(json.dumps(event, default=str) + "\n")


def tail_log(filepath: str, offset: int) -> tuple[list[str], int]:
    """Read new lines from filepath beyond offset."""
    if not os.path.exists(filepath):
        return [], offset
    with open(filepath, "r", errors="replace") as f:
        f.seek(offset)
        lines = f.readlines()
        return lines, f.tell()

# ─── MAIN LOOP ─────────────────────────────────────────────────────────────────

def run() -> None:
    print(f"[EventCollector] Watching {OPENCANARY_LOG} → {EVENTS_JSONL}")
    os.makedirs("logs", exist_ok=True)

    offset = 0
    # Skip already-processed lines on restart
    if os.path.exists(OPENCANARY_LOG):
        with open(OPENCANARY_LOG, "r", errors="replace") as f:
            f.seek(0, 2)
            offset = f.tell()
        print(f"[EventCollector] Resuming from byte offset {offset}")

    total = 0
    while True:
        lines, offset = tail_log(OPENCANARY_LOG, offset)
        for raw_line in lines:
            parsed = safe_parse(raw_line)
            if parsed is None:
                if raw_line.strip():
                    print(f"[WARN] Skipped malformed line: {raw_line[:60]!r}")
                continue
            event = normalize(parsed)
            if event is None:
                continue
            append_event(event)
            total += 1
            print(f"[+] {event['source_ip']:>15}  {event['service']:<6}  "
                  f"{event['attack_type']:<12}  {event['tool_detected'] or '-'}")

        time.sleep(POLL_INTERVAL)


if __name__ == "__main__":
    run()
