"""
HoneyScore - Dashboard
Serves:  http://0.0.0.0:5000
Reads:   logs/attacker_profiles.json
"""
from flask import Flask, jsonify
from flask_cors import CORS
import json
import json
import os
from datetime import datetime, timezone
from collections import Counter, defaultdict

from flask import Flask, jsonify, render_template_string, abort

# ─── CONFIG ────────────────────────────────────────────────────────────────────
PROFILES_FILE = "logs/attacker_profiles.json"
app = Flask(__name__)
CORS(app)

# ─── DATA LAYER ────────────────────────────────────────────────────────────────

def load_profiles() -> dict:
    """Load attacker profiles from JSON file. Returns empty dict on any error."""
    if not os.path.exists(PROFILES_FILE):
        return {}
    try:
        with open(PROFILES_FILE, "r") as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return {}


def all_profiles() -> list[dict]:
    """Return all profiles as a flat list, each with its IP injected."""
    profiles = load_profiles()
    result = []
    for ip, data in profiles.items():
        entry = dict(data)
        entry["ip"] = ip
        result.append(entry)
    return result

# ─── AGGREGATION HELPERS ───────────────────────────────────────────────────────

def compute_stats(profiles: list[dict]) -> dict:
    """Compute summary statistics across all attacker profiles."""
    total          = len(profiles)
    high_risk      = sum(1 for p in profiles if p.get("risk_tier") == "HIGH")
    medium_risk    = sum(1 for p in profiles if p.get("risk_tier") == "MEDIUM")
    low_risk       = sum(1 for p in profiles if p.get("risk_tier") == "LOW")
    blocked        = sum(1 for p in profiles if p.get("blocked"))

    service_counter = Counter()
    tool_counter    = Counter()
    country_counter = Counter()
    mitre_counter   = Counter()

    for p in profiles:
        for svc in p.get("services_hit", []):
            service_counter[svc] += 1
        for tool in p.get("tools_detected", []):
            tool_counter[tool] += 1
        country = (p.get("geo") or {}).get("country") or p.get("country", "Unknown")
        if country:
            country_counter[country] += 1
        for ttp in p.get("ttps", []):
            label = f"{ttp.get('tactic', '')} – {ttp.get('technique', '')}"
            mitre_counter[label] += 1

    top_attackers = sorted(profiles, key=lambda p: p.get("score", 0), reverse=True)[:10]

    return {
        "total_attackers":  total,
        "high_risk":        high_risk,
        "medium_risk":      medium_risk,
        "low_risk":         low_risk,
        "blocked":          blocked,
        "top_services":     service_counter.most_common(10),
        "top_tools":        tool_counter.most_common(10),
        "top_countries":    country_counter.most_common(10),
        "top_mitre":        mitre_counter.most_common(10),
        "top_attackers":    [
            {
                "ip":       p["ip"],
                "score":    p.get("score", 0),
                "tier":     p.get("risk_tier", "LOW"),
                "blocked":  p.get("blocked", False),
                "services": p.get("services_hit", []),
                "country":  (p.get("geo") or {}).get("country", ""),
                "tools":    p.get("tools_detected", []),
            }
            for p in top_attackers
        ],
    }


def build_timeline(profiles: list[dict]) -> list[dict]:
    """Flatten all timeline events across all attackers, sorted by timestamp."""
    events = []
    for p in profiles:
        ip = p.get("ip", "unknown")
        for ev in p.get("timeline", []):
            events.append({
                "ip":      ip,
                "ts":      ev.get("ts", ""),
                "service": ev.get("service", ""),
                "event":   ev.get("event", ""),
                "tier":    p.get("risk_tier", "LOW"),
            })
    events.sort(key=lambda e: e["ts"], reverse=True)
    return events[:200]   # cap at 200 most-recent


def build_mitre_matrix(profiles: list[dict]) -> list[dict]:
    """Return per-technique counts with attacker IPs for MITRE view."""
    matrix: dict[str, dict] = defaultdict(lambda: {"count": 0, "ips": []})
    for p in profiles:
        ip = p.get("ip", "unknown")
        for ttp in p.get("ttps", []):
            key = f"{ttp.get('tactic', '')} – {ttp.get('technique', '')}"
            matrix[key]["count"] += 1
            matrix[key]["ips"].append(ip)
    return [
        {"technique": k, "count": v["count"], "ips": list(set(v["ips"]))}
        for k, v in sorted(matrix.items(), key=lambda x: x[1]["count"], reverse=True)
    ]

# ─── MINIMAL HTML PLACEHOLDERS ─────────────────────────────────────────────────
# Full templates go in dashboard/templates/ — these are lightweight stubs.

_BASE = """<!DOCTYPE html><html><head><title>HoneyScore – {title}</title>
<style>body{{font-family:monospace;background:#0d1117;color:#e6edf3;padding:2rem}}
a{{color:#58a6ff}} table{{border-collapse:collapse;width:100%}}
th,td{{border:1px solid #30363d;padding:.4rem .8rem;text-align:left}}
th{{background:#161b22}} .high{{color:#f85149}} .medium{{color:#d29922}}
.low{{color:#3fb950}} .badge{{padding:.2rem .5rem;border-radius:4px;font-size:.8rem}}
</style></head><body>{body}</body></html>"""

def _nav() -> str:
    links = [
        ("/ ", "Home"), ("/attackers", "Attackers"),
        ("/timeline", "Timeline"), ("/mitre", "MITRE ATT&CK"),
    ]
    return "<nav>" + " | ".join(f'<a href="{h}">{l}</a>' for h, l in links) + "</nav><hr>"

# ─── PAGE ROUTES ───────────────────────────────────────────────────────────────

@app.route("/")
def index():
    stats = compute_stats(all_profiles())
    rows = "".join(
        f"<tr><td>{svc}</td><td>{cnt}</td></tr>"
        for svc, cnt in stats["top_services"]
    )
    body = f"""
    {_nav()}
    <h1>🍯 HoneyScore Dashboard</h1>
    <p>Total Attackers: <b>{stats['total_attackers']}</b> &nbsp;
       <span class="high">HIGH: {stats['high_risk']}</span> &nbsp;
       <span class="medium">MEDIUM: {stats['medium_risk']}</span> &nbsp;
       <span class="low">LOW: {stats['low_risk']}</span> &nbsp;
       Blocked: <b>{stats['blocked']}</b></p>
    <h3>Top Targeted Services</h3>
    <table><tr><th>Service</th><th>Hits</th></tr>{rows}</table>
    <p><a href="/attackers">View all attackers →</a></p>
    """
    return render_template_string(_BASE.format(title="Home", body=body))


@app.route("/attackers")
def attackers_page():
    profiles = sorted(all_profiles(), key=lambda p: p.get("score", 0), reverse=True)
    rows = ""
    for p in profiles:
        tier  = p.get("risk_tier", "LOW").lower()
        blk   = "🔴 BLOCKED" if p.get("blocked") else ""
        rows += (
            f'<tr><td><a href="/attacker/{p["ip"]}">{p["ip"]}</a></td>'
            f'<td class="{tier}">{p.get("score",0)}</td>'
            f'<td class="{tier}">{p.get("risk_tier","LOW")}</td>'
            f'<td>{", ".join(p.get("services_hit",[]))}</td>'
            f'<td>{", ".join(p.get("tools_detected",[]))}</td>'
            f'<td>{(p.get("geo") or {}).get("country","")}</td>'
            f'<td>{blk}</td></tr>'
        )
    body = f"""
    {_nav()}<h1>All Attackers ({len(profiles)})</h1>
    <table><tr><th>IP</th><th>Score</th><th>Tier</th><th>Services</th>
    <th>Tools</th><th>Country</th><th>Status</th></tr>{rows}</table>
    """
    return render_template_string(_BASE.format(title="Attackers", body=body))


@app.route("/attacker/<ip>")
def attacker_detail(ip: str):
    profiles = load_profiles()
    if ip not in profiles:
        abort(404)
    p    = profiles[ip]
    geo  = p.get("geo") or {}
    ttps = "".join(
        f'<tr><td>{t.get("tactic","")}</td><td>{t.get("technique","")}</td>'
        f'<td>{t.get("ts","")}</td></tr>'
        for t in p.get("ttps", [])
    )
    creds = "".join(
        f"<tr><td>{c[0]}</td><td>{c[1]}</td></tr>"
        for c in p.get("credentials_tried", [])
    )
    tier = p.get("risk_tier", "LOW").lower()
    body = f"""
    {_nav()}<h1>Attacker: {ip}</h1>
    <p>Score: <b class="{tier}">{p.get("score",0)}</b> &nbsp;
       Tier: <b class="{tier}">{p.get("risk_tier","LOW")}</b> &nbsp;
       Blocked: <b>{"Yes 🔴" if p.get("blocked") else "No"}</b></p>
    <p>Country: {geo.get("country","")} | City: {geo.get("city","")} |
       ISP: {p.get("isp","")} | ASN: {p.get("asn","")} |
       Hostname: {p.get("hostname","")}</p>
    <p>Services hit: {", ".join(p.get("services_hit",[]))} |
       Tools: {", ".join(p.get("tools_detected",[]))}</p>
    <h3>MITRE ATT&CK TTPs</h3>
    <table><tr><th>Tactic</th><th>Technique</th><th>Timestamp</th></tr>{ttps}</table>
    <h3>Credentials Tried</h3>
    <table><tr><th>Username</th><th>Password</th></tr>{creds}</table>
    <p>First seen: {p.get("first_seen","")} | Last seen: {p.get("last_seen","")}</p>
    """
    return render_template_string(_BASE.format(title=f"Attacker {ip}", body=body))


@app.route("/timeline")
def timeline_page():
    events = build_timeline(all_profiles())
    rows = "".join(
        f'<tr><td>{e["ts"]}</td><td>{e["ip"]}</td>'
        f'<td>{e["service"]}</td><td>{e["event"]}</td>'
        f'<td class="{e["tier"].lower()}">{e["tier"]}</td></tr>'
        for e in events
    )
    body = f"""
    {_nav()}<h1>Attack Timeline (last {len(events)} events)</h1>
    <table><tr><th>Timestamp</th><th>IP</th><th>Service</th>
    <th>Event</th><th>Tier</th></tr>{rows}</table>
    """
    return render_template_string(_BASE.format(title="Timeline", body=body))


@app.route("/mitre")
def mitre_page():
    matrix = build_mitre_matrix(all_profiles())
    rows = "".join(
        f'<tr><td>{m["technique"]}</td><td>{m["count"]}</td>'
        f'<td>{", ".join(m["ips"][:5])}</td></tr>'
        for m in matrix
    )
    body = f"""
    {_nav()}<h1>MITRE ATT&CK Matrix</h1>
    <table><tr><th>Technique</th><th>Count</th><th>IPs (sample)</th></tr>
    {rows}</table>
    """
    return render_template_string(_BASE.format(title="MITRE ATT&CK", body=body))

# ─── API ROUTES (JSON for Chart.js) ───────────────────────────────────────────

@app.route("/api/attackers")
def api_attackers():
    profiles = sorted(all_profiles(), key=lambda p: p.get("score", 0), reverse=True)
    return jsonify([
        {
            "ip":           p.get("ip"),
            "score":        p.get("score", 0),
            "risk_tier":    p.get("risk_tier", "LOW"),
            "blocked":      p.get("blocked", False),
            "services_hit": p.get("services_hit", []),
            "tools":        p.get("tools_detected", []),
            "ttps":         p.get("ttps", []),
            "geo":          p.get("geo", {}),
            "isp":          p.get("isp", ""),
            "asn":          p.get("asn", ""),
            "hostname":     p.get("hostname", ""),
            "first_seen":   p.get("first_seen", ""),
            "last_seen":    p.get("last_seen", ""),
            "credentials":  p.get("credentials_tried", []),
        }
        for p in profiles
    ])


@app.route("/api/stats")
def api_stats():
    stats = compute_stats(all_profiles())
    # Shape data for Chart.js consumption
    return jsonify({
        "summary": {
            "total":   stats["total_attackers"],
            "high":    stats["high_risk"],
            "medium":  stats["medium_risk"],
            "low":     stats["low_risk"],
            "blocked": stats["blocked"],
        },
        "charts": {
            "services": {
                "labels": [s for s, _ in stats["top_services"]],
                "data":   [c for _, c in stats["top_services"]],
            },
            "tools": {
                "labels": [t for t, _ in stats["top_tools"]],
                "data":   [c for _, c in stats["top_tools"]],
            },
            "countries": {
                "labels": [c for c, _ in stats["top_countries"]],
                "data":   [n for _, n in stats["top_countries"]],
            },
            "mitre": {
                "labels": [m for m, _ in stats["top_mitre"]],
                "data":   [c for _, c in stats["top_mitre"]],
            },
            "risk_distribution": {
                "labels": ["HIGH", "MEDIUM", "LOW"],
                "data":   [stats["high_risk"], stats["medium_risk"], stats["low_risk"]],
            },
        },
        "top_attackers": stats["top_attackers"],
        "generated_at":  datetime.now(timezone.utc).isoformat(),
    })


@app.route("/api/timeline")
def api_timeline():
    return jsonify(build_timeline(all_profiles()))


@app.route("/api/mitre")
def api_mitre():
    return jsonify(build_mitre_matrix(all_profiles()))


# ─── ENTRY POINT ───────────────────────────────────────────────────────────────

if __name__ == "__main__":
    os.makedirs("logs", exist_ok=True)
    print("[HoneyScore Dashboard] Starting on http://0.0.0.0:5000")
    app.run(host="0.0.0.0", port=5000, debug=False)



@app.route("/api/events")
def api_events():
    try:
        events = []
        with open("logs/events.jsonl", "r") as f:
            for line in f:
                events.append(json.loads(line))
        return jsonify(events[-100:])
    except Exception as e:
        return jsonify({"error": str(e)})    
