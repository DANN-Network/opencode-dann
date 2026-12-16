#!/usr/bin/env python3
"""Parse `iw dev <iface> scan` output into a ranked survey table.

Usage:
  iw dev wlan0 scan > scan.txt
  python3 wifi_survey.py scan.txt [--json out.json]
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

SECURITY_RANK = {
    "WEP": 0,
    "OPEN": 1,
    "WPA": 2,
    "WPA2": 3,
    "WPA2/WPA3": 4,
    "WPA3": 5,
    "WPA3/SAE": 5,
}


def parse(text: str) -> list[dict[str, object]]:
    networks: list[dict[str, object]] = []
    current: dict[str, object] | None = None

    for line in text.splitlines():
        stripped = line.strip()
        if stripped.startswith("BSS "):
            if current:
                networks.append(current)
            current = {"bssid": stripped.split()[1].rstrip("()"), "ssid": "", "signal": None, "security": "OPEN", "channel": None}
            continue
        if current is None:
            continue
        if stripped.startswith("SSID:"):
            current["ssid"] = stripped.split(":", 1)[1].strip()
        elif stripped.startswith("signal:"):
            match = re.search(r"(-?\d+)", stripped)
            if match:
                current["signal"] = int(match.group(1))
        elif stripped.startswith("DS Parameter set: channel"):
            current["channel"] = int(stripped.rsplit(" ", 1)[-1])
        elif "RSN" in stripped or "WPA:" in stripped:
            current["security"] = "WPA2" if "RSN" in stripped else "WPA"
        elif "SAE" in stripped:
            current["security"] = "WPA3/SAE"
        elif "Privacy" not in stripped and current["security"] == "OPEN":
            current["security"] = "OPEN"

    if current:
        networks.append(current)
    return networks


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("scan_file")
    parser.add_argument("--json")
    args = parser.parse_args()

    networks = parse(Path(args.scan_file).read_text(encoding="utf-8", errors="replace"))
    networks.sort(key=lambda n: SECURITY_RANK.get(str(n["security"]), 99))

    print(f"{'SSID':<32}{'BSSID':<20}{'CH':>4}{'RSSI':>6}  SECURITY")
    print("-" * 78)
    for net in networks:
        print(f"{str(net['ssid'])[:31]:<32}{net['bssid']:<20}{str(net['channel'] or '-'):>4}{str(net['signal'] or '-'):>6}  {net['security']}")

    weak = [n for n in networks if SECURITY_RANK.get(str(n["security"]), 99) <= 2]
    print(f"\n{len(networks)} networks, {len(weak)} weak/legacy.")

    if args.json:
        Path(args.json).write_text(json.dumps(networks, indent=2), encoding="utf-8")
        print(f"Wrote {args.json}")


if __name__ == "__main__":
    main()
