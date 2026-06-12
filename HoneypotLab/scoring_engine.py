import json
import time
import os
from datetime import datetime

EVENTS_FILE = "logs/events.jsonl"
ATTACKERS_FILE = "logs/attacker_profiles.json"

def now():
    return datetime.utcnow().isoformat()

def risk(score):
    if score >= 70:
        return "HIGH"
    elif score >= 40:
        return "MEDIUM"
    return "LOW"

def load_attackers():
    if not os.path.exists(ATTACKERS_FILE):
        return {}
    try:
        with open(ATTACKERS_FILE, "r") as f:
            return json.load(f)
    except Exception as e:
        print(f"[ScoringEngine] Error loading attacker profiles: {e}")
        return {}

def save_attackers(data):
    tmp_path = ATTACKERS_FILE + ".tmp"
    with open(tmp_path, "w") as f:
        json.dump(data, f, indent=2)
    os.replace(tmp_path, ATTACKERS_FILE)

def process_event(event, attackers):
    ip = event.get("source_ip", "unknown")
    service = event.get("service", "unknown")

    if ip not in attackers:
        attackers[ip] = {
            "ip": ip,
            "first_seen": now(),
            "last_seen": now(),
            "score": 0,
            "risk_tier": "LOW",
            "services_hit": [],
            "credentials_tried": [],  # list of [username, password]
            "ttps": [],  # list of {"technique": "", "tactic": ""}
            "tools_detected": [],
            "geo": {},
            "blocked": False
        }
    attacker = attackers[ip]
    attacker["last_seen"] = now()
    if service not in attacker["services_hit"]:
        attacker["services_hit"].append(service)
        attacker["score"] += 15
    username = event.get("username", "")
    password = event.get("password", "")
    if username or password:
        cred_pair = [username, password]
        if cred_pair not in attacker["credentials_tried"]:
            attacker["credentials_tried"].append(cred_pair)
            attacker["score"] += 10
    ttp_raw = event.get("mitre_technique", "")
    if ttp_raw:
        parts = ttp_raw.split(" – ")
        if len(parts) == 2:
            ttp_dict = {"technique": parts[0], "tactic": parts[1]}
        else:
            ttp_dict = {"technique": ttp_raw, "tactic": ""}
        if ttp_dict not in attacker["ttps"]:
            attacker["ttps"].append(ttp_dict)
    tool = event.get("tool_detected")
    if tool and tool not in attacker["tools_detected"]:
        attacker["tools_detected"].append(tool)
    attacker["risk_tier"] = risk(attacker["score"]) 

def run():
    print("[ScoringEngine] Started")
    os.makedirs("logs", exist_ok=True)
    attackers = load_attackers()
    offset = 0
    if os.path.exists(EVENTS_FILE):
        with open(EVENTS_FILE, "r") as f:
            f.seek(0, 2)
            offset = f.tell()
    while True:
        if not os.path.exists(EVENTS_FILE):
            time.sleep(1)
            continue
        with open(EVENTS_FILE, "r") as f:
            f.seek(offset)
            lines = f.readlines()
            offset = f.tell()
        changed = False
        for line in lines:
            line = line.strip()
            if not line:
                continue
            try:
                event = json.loads(line)
                process_event(event, attackers)
                changed = True
                print(f"[+] Processed {event.get('source_ip')}")
            except Exception as e:
                print("[ERROR]", e)
        if changed:
            save_attackers(attackers)
        time.sleep(1)

if __name__ == "__main__":
    run()
