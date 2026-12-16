#!/usr/bin/env python3
"""Generate an engagement plan skeleton and per-phase checklists.

Usage:
  python3 engagement_planner.py --name acme --scope 10.0.0.0/24,acme.com \
      --start 2026-01-10 --end 2026-01-14 --out engagement/
"""
from __future__ import annotations

import argparse
import json
from datetime import date
from pathlib import Path

PHASES = [
    ("recon", ["Passive subdomain enumeration", "ASN / netblock mapping", "Technology fingerprinting", "Employee and email OSINT"]),
    ("enumeration", ["Port scan confirmed hosts", "Service versioning", "Content discovery", "Cloud storage discovery"]),
    ("initial-access", ["CVE validation", "Credential attacks within lockout policy", "Web exploitation", "Misconfiguration review"]),
    ("foothold", ["Stable C2 channel", "Persistence (if allowed)", "Local enumeration", "Backup access path"]),
    ("privesc", ["Kernel / OS version", "SUID and sudo rights", "Service permissions", "Credential material on disk"]),
    ("lateral", ["Credential reuse", "Kerberos abuse", "Remote execution", "Trust relationships"]),
    ("collection", ["Objective artefacts", "Hashes, not plaintext", "Evidence index"]),
    ("exfiltration", ["Written approval on file", "Chunked transfer", "Byte-count log"]),
    ("cleanup", ["Remove tooling", "Revert configuration", "Rotate test credentials", "Close shells"]),
    ("reporting", ["Findings with CVSS", "Attack narrative", "Remediation roadmap"]),
]

TEMPLATE = """# Engagement: {name}

- Start: {start}
- End: {end}
- Scope: {scope}

## Rules of engagement

- [ ] Written authorization on file
- [ ] Emergency stop contact recorded
- [ ] Out-of-scope assets listed
- [ ] Data handling rules agreed
- [ ] Test window confirmed

## Phase checklist

{phases}

## Timeline

| UTC | Host | Action | Result |
|---|---|---|---|
| | | | |
"""


def build_phases() -> str:
    lines: list[str] = []
    for name, items in PHASES:
        lines.append(f"### {name}")
        lines.extend(f"- [ ] {item}" for item in items)
        lines.append("")
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--name", required=True)
    parser.add_argument("--scope", required=True)
    parser.add_argument("--start", default=date.today().isoformat())
    parser.add_argument("--end", default=date.today().isoformat())
    parser.add_argument("--out", default="engagement")
    args = parser.parse_args()

    out = Path(args.out)
    (out / "raw").mkdir(parents=True, exist_ok=True)
    (out / "evidence").mkdir(exist_ok=True)
    (out / "findings").mkdir(exist_ok=True)

    plan = TEMPLATE.format(name=args.name, start=args.start, end=args.end, scope=args.scope, phases=build_phases())
    (out / "plan.md").write_text(plan, encoding="utf-8")
    (out / "scope.json").write_text(
        json.dumps({"name": args.name, "scope": args.scope.split(","), "start": args.start, "end": args.end}, indent=2),
        encoding="utf-8",
    )
    print(f"Created {out}/plan.md, scope.json, raw/, evidence/, findings/")


if __name__ == "__main__":
    main()
