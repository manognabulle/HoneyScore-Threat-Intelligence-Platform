"""
HoneyScore - Intel Enrichment Service
Reads:  logs/attacker_profiles.json
Writes: logs/attacker_profiles.json  (in-place enrichment)
"""

import json
import time
import socket
import ipaddress
import os
import tempfile
from datetime import datetime, timezone

try:
    import requests
    REQUESTS_OK = True
except ImportError:
    REQUESTS_OK = False
    print("[WARN] requests not installed — IP-API enrichment disabled")

# ─── CONFIG ────────────────────────────────────────────────────────────────────
PROFILES_FILE   = "logs/attacker_profiles.json"
POLL_INTERVAL   = 10.0   # seconds between enrichment passes
API_DELAY       = 1.5    # seconds between ip-api calls (free tier: 45 req/min)
API_TIMEOUT     = 5      # seconds per HTTP request
IP_API_URL      = "http://ip-api.com/json/{ip}?fields=status,country,regionName,city,isp,org,as,query"
CACHE_TTL       = 3600   # seconds before re-enriching a profile (1 hour)

# ─── PRIVATE / SKIP RANGES ─────────────────────────────────────────────────────
SKIP_NETWORKS = [
    ipaddress.ip_network("10.0.0.0/8"),
    ipaddress.ip_network("172.16.0.0/12"),
    ipaddress.ip_network("192.168.0.0/16"),
    ipaddress.ip_network("127.0.0.0/8"),
    ipaddress.ip_network("169.254.0.0/16"),   # link-local
    ipaddress.ip_network("100.64.0.0/10"),    # Docker / Carrier-grade NAT
    ipaddress.ip_network("::1/128"),
    ipaddress.ip_network("fc00::/7"),
]

# ─── HELPERS ───────────────────────────────────────────────────────────────────

def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def should_skip(ip: str) -> bool:
    """Return True for private, loopback, or Docker-internal IPs."""
    try:
        addr = ipaddress.ip_address(ip)
    except ValueError:
        return True   # unparseable — skip
    return any(addr in net for net in SKIP_NETWORKS)


def is_stale(profile: dict) -> bool:
    """Return True if enrichment is missing or older than CACHE_TTL."""
    ts = profile.get("enrichment_timestamp")
    if not ts:
        return True
    try:
        enriched_at = datetime.fromisoformat(ts)
        age = (datetime.now(timezone.utc) - enriched_at).total_seconds()
        return age > CACHE_TTL
    except (ValueError, TypeError):
        return True


def load_profiles() -> dict:
    if not os.path.exists(PROFILES_FILE):
        return {}
    try:
        with open(PROFILES_FILE, "r") as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError) as e:
        print(f"[WARN] Could not load profiles: {e}")
        return {}


def save_profiles(profiles: dict) -> None:
    """Atomic write via temp-file rename."""
    os.makedirs(os.path.dirname(PROFILES_FILE), exist_ok=True)
    tmp = PROFILES_FILE + ".tmp"
    try:
        with open(tmp, "w") as f:
            json.dump(profiles, f, indent=2, default=str)
        os.replace(tmp, PROFILES_FILE)
    except IOError as e:
        print(f"[ERROR] Failed to save profiles: {e}")

# ─── ENRICHMENT FUNCTIONS ──────────────────────────────────────────────────────

def enrich_geoip(ip: str) -> dict:
    """
    Fetch country, city, ISP, ASN, org from ip-api.com (free, no key needed).
    Returns empty dict on any failure.
    """
    if not REQUESTS_OK:
        return {}
    try:
        url = IP_API_URL.format(ip=ip)
        resp = requests.get(url, timeout=API_TIMEOUT)
        resp.raise_for_status()
        data = resp.json()
        if data.get("status") != "success":
            print(f"[WARN] ip-api returned non-success for {ip}: {data.get('message')}")
            return {}
        return {
            "country":      data.get("country", ""),
            "region":       data.get("regionName", ""),
            "city":         data.get("city", ""),
            "isp":          data.get("isp", ""),
            "org":          data.get("org", ""),
            "asn":          data.get("as", ""),
        }
    except requests.exceptions.Timeout:
        print(f"[WARN] ip-api timeout for {ip}")
    except requests.exceptions.ConnectionError:
        print(f"[WARN] ip-api connection error for {ip}")
    except (requests.exceptions.RequestException, ValueError) as e:
        print(f"[WARN] ip-api error for {ip}: {e}")
    return {}


def enrich_rdns(ip: str) -> str:
    """Reverse DNS lookup. Returns hostname string or empty string."""
    try:
        hostname, _, _ = socket.gethostbyaddr(ip)
        return hostname
    except (socket.herror, socket.gaierror, OSError):
        return ""


def enrich_tor(ip: str) -> bool:
    """
    Placeholder Tor exit node detection.
    Production approach: query the Tor DNS exit list:
        {reversed_ip}.{dst_port}.ip-port.exitlist.torproject.org
    Returns True if the IP is a known Tor exit node.

    Example (uncomment to enable):
        reversed_ip = ".".join(reversed(ip.split(".")))
        query = f"{reversed_ip}.80.ip-port.exitlist.torproject.org"
        try:
            socket.gethostbyname(query)
            return True           # DNS resolved → it's a Tor exit node
        except socket.gaierror:
            return False          # DNS NXDOMAIN → not a Tor exit node
    """
    return False   # placeholder — replace with DNS query above


def enrich_abuseipdb(ip: str) -> int:
    """
    Placeholder AbuseIPDB reputation score (0–100).
    Production approach (requires ABUSEIPDB_KEY env var):

        import requests
        key = os.getenv("ABUSEIPDB_KEY", "")
        if not key:
            return 0
        try:
            r = requests.get(
                "https://api.abuseipdb.com/api/v2/check",
                headers={"Key": key, "Accept": "application/json"},
                params={"ipAddress": ip, "maxAgeInDays": 90},
                timeout=API_TIMEOUT,
            )
            return r.json().get("data", {}).get("abuseConfidenceScore", 0)
        except Exception:
            return 0
    """
    return 0   # placeholder — replace with API call above

# ─── ENRICHMENT PIPELINE ───────────────────────────────────────────────────────

def enrich_profile(ip: str, profile: dict) -> dict:
    """
    Run all enrichment steps for one IP and merge results into the profile.
    Returns the updated profile dict.
    """
    print(f"[Enriching] {ip}")

    # Step 1: GeoIP + ISP + ASN via ip-api
    geo = enrich_geoip(ip)
    time.sleep(API_DELAY)   # rate-limit friendly pause after every API call

    # Step 2: Reverse DNS
    hostname = enrich_rdns(ip)

    # Step 3: Tor exit node check
    tor = enrich_tor(ip)

    # Step 4: AbuseIPDB reputation
    reputation = enrich_abuseipdb(ip)

    # Merge all enrichment into profile
    profile["geo"] = {
        "country": geo.get("country", ""),
        "region":  geo.get("region", ""),
        "city":    geo.get("city", ""),
    }
    profile["isp"]               = geo.get("isp", "")
    profile["asn"]               = geo.get("asn", "")
    profile["org"]               = geo.get("org", "")
    profile["hostname"]          = hostname
    profile["tor_exit_node"]     = tor
    profile["reputation_score"]  = reputation
    profile["enrichment_timestamp"] = now_iso()

    tier = profile.get("risk_tier", "LOW")
    print(f"  → {geo.get('city', '?')}, {geo.get('country', '?')} | "
          f"ISP: {geo.get('isp', '?')} | Tor: {tor} | "
          f"Reputation: {reputation} | Tier: {tier}")

    return profile

# ─── MAIN LOOP ─────────────────────────────────────────────────────────────────

def run() -> None:
    print(f"[IntelEnrichment] Started — watching {PROFILES_FILE}")

    while True:
        profiles = load_profiles()

        if not profiles:
            print("[IntelEnrichment] No profiles yet — waiting...")
            time.sleep(POLL_INTERVAL)
            continue

        enriched_count = 0
        skipped_count  = 0

        for ip, profile in profiles.items():
            if should_skip(ip):
                skipped_count += 1
                continue

            if not is_stale(profile):
                continue   # cached — skip until TTL expires

            profiles[ip] = enrich_profile(ip, profile)
            enriched_count += 1
            save_profiles(profiles)   # save after each IP so progress is never lost

        if enriched_count or skipped_count:
            print(f"[IntelEnrichment] Pass complete — "
                  f"enriched: {enriched_count}, skipped (private): {skipped_count}")

        time.sleep(POLL_INTERVAL)


if __name__ == "__main__":
    run()
