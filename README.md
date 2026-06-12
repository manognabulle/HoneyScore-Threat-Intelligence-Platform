#  HoneyScore Threat Intelligence Platform

## Honeypot-Based Threat Intelligence and Attacker Profiling System

![Python](https://img.shields.io/badge/Python-3.11-blue)
![Flask](https://img.shields.io/badge/Flask-Web%20Framework-black)
![Docker](https://img.shields.io/badge/Docker-Containerized-blue)
![MITRE ATT\&CK](https://img.shields.io/badge/MITRE-ATT%26CK-red)
![Cybersecurity](https://img.shields.io/badge/Cybersecurity-Threat%20Intelligence-green)

---

##  Overview

HoneyScore is a cybersecurity threat intelligence platform designed to analyze, classify, and profile malicious activity targeting exposed network services.

The platform leverages **OpenCanary honeypots** to simulate vulnerable services and attract attackers. Captured attack events are processed through a threat intelligence pipeline that performs:

* Event collection and normalization
* Threat intelligence enrichment
* MITRE ATT&CK mapping
* Attacker profiling
* Risk scoring
* Security analytics visualization

HoneyScore enables security analysts to gain insights into attacker behavior, identify emerging threats, and improve defensive strategies through actionable intelligence.

---

##  Key Features

###  Honeypot Infrastructure

* OpenCanary deployment
* Multi-service emulation
* Real-time event generation
* Attack surface simulation

Supported Services:

* SSH
* FTP
* HTTP
* MySQL
* SMB
* RDP
* Telnet
* VNC

---

### 📡 Threat Event Collection

* Log ingestion pipeline
* Event normalization
* Attack classification
* Service identification
* Tool fingerprinting

Detected attacker tools include:

* Nmap
* Masscan
* Hydra
* SQLMap
* Nikto
* Metasploit

---

###  MITRE ATT&CK Mapping

The platform maps observed activity to MITRE ATT&CK techniques.

Examples:

| Technique ID | Description               |
| ------------ | ------------------------- |
| T1046        | Network Service Discovery |
| T1595        | Active Scanning           |
| T1110        | Brute Force               |

This allows analysts to understand adversary tactics and techniques.

---

###  Threat Intelligence Enrichment

For each attacker IP:

* Country lookup
* Region lookup
* ASN lookup
* ISP identification
* Organization mapping

Provides additional context for threat investigation and attribution.

---

###  Risk Scoring Engine

HoneyScore automatically generates attacker profiles and assigns risk levels.

Risk factors include:

* Number of attacks
* Services targeted
* Credentials attempted
* Reconnaissance activity
* MITRE ATT&CK techniques observed

Risk Levels:

```text
LOW
MEDIUM
HIGH
CRITICAL
```

---

###  Security Analytics Dashboard

Interactive dashboard providing:

* Top attacker statistics
* Attack timeline analysis
* Geographic attack distribution
* MITRE ATT&CK visualization
* Service targeting analysis
* Risk distribution metrics

---

##  System Architecture

```text
                 Internet Attackers
                           │
                           ▼
                 OpenCanary Honeypot
                           │
                           ▼
                   Event Collector
                           │
                           ▼
                Event Normalization
                           │
                           ▼
            Threat Intelligence Engine
                           │
         ┌─────────────────┼─────────────────┐
         ▼                 ▼                 ▼

 MITRE Mapping     IP Enrichment     Risk Scoring

         └─────────────────┼─────────────────┘
                           ▼

                  Attacker Profiles
                           │
                           ▼

                 Security Dashboard
```

---

##  Technology Stack

### Backend

* Python
* Flask

### Security

* OpenCanary
* Threat Intelligence Analysis
* MITRE ATT&CK Framework

### Deployment

* Docker
* Docker Compose

### Data Processing

* Event Normalization
* Risk Scoring
* Attacker Profiling

---

## 📁 Project Structure

```text
HoneyScore-Threat-Intelligence-Platform
│
├── app.py
├── event_collector.py
├── scoring_engine.py
├── intel_enrichment.py
├── opencanary.conf
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
│
├── dashboard/
│   └── templates/
│
├── frontend/
│   └── honeyui/
│
└── README.md
```

---

## 🚀 Getting Started

### Clone Repository

```bash
git clone https://github.com/manognabulle/HoneyScore-Threat-Intelligence-Platform.git
```

### Navigate

```bash
cd HoneyScore-Threat-Intelligence-Platform
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Start Services

```bash
docker-compose up -d
```

### Launch Dashboard

```bash
python app.py
```

---

##  Engineering Highlights

* Designed a honeypot-driven threat intelligence platform.
* Implemented automated event collection and normalization.
* Built attacker profiling and risk scoring mechanisms.
* Integrated MITRE ATT&CK technique mapping.
* Developed IP enrichment and threat intelligence workflows.
* Created interactive security analytics dashboards.
* Containerized the platform using Docker for simplified deployment.

---

##  Future Enhancements

* Real-time threat feeds integration
* SIEM integration
* Machine learning attack classification
* Automated threat hunting
* IOC generation
* Email and Slack alerting
* Threat actor clustering
* Advanced attack visualization

---

##  Author

**Manogna Bulle**

B.Tech Computer Science Engineering
Amrita Vishwa Vidyapeetham

GitHub: https://github.com/manognabulle

---

## ⭐ If you find this project useful, consider starring the repository.
