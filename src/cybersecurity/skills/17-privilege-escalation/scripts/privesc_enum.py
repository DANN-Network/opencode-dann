#!/usr/bin/env python3
"""Cross-platform privilege escalation enumeration (read-only).

Usage:
  python3 privesc_enum.py [--json out.json]
"""
from __future__ import annotations

import argparse
import json
import os
import platform
import shutil
import subprocess


def run(cmd: list[str], timeout: int = 15) -> str:
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, check=False)
        return (proc.stdout or proc.stderr).strip()
    except (OSError, subprocess.TimeoutExpired):
        return ""


def linux_checks() -> dict[str, str]:
    return {
        "identity": run(["id"]),
        "sudo": run(["sudo", "-n", "-l"]),
        "kernel": run(["uname", "-a"]),
        "capabilities": run(["getcap", "-r", "/"]),
        "suid": run(["find", "/", "-perm", "-4000", "-type", "f"]),
        "cron": run(["cat", "/etc/crontab"]),
        "os_release": run(["cat", "/etc/os-release"]),
        "docker_sock": run(["ls", "-la", "/var/run/docker.sock"]),
    }


def windows_checks() -> dict[str, str]:
    return {
        "identity": run(["whoami", "/all"]),
        "systeminfo": run(["systeminfo"]),
        "services": run(["wmic", "service", "get", "name,displayname,pathname,startmode"]),
        "tasks": run(["schtasks", "/query", "/fo", "LIST", "/v"]),
        "hotfixes": run(["wmic", "qfe", "list", "brief"]),
    }


def mac_checks() -> dict[str, str]:
    return {
        "identity": run(["id"]),
        "sudo": run(["sudo", "-n", "-l"]),
        "version": run(["sw_vers"]),
        "launch_daemons": run(["ls", "-la", "/Library/LaunchDaemons"]),
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--json", help="write results to a JSON file")
    args = parser.parse_args()

    system = platform.system()
    if system == "Linux":
        data = linux_checks()
    elif system == "Windows":
        data = windows_checks()
    elif system == "Darwin":
        data = mac_checks()
    else:
        data = {"error": f"unsupported platform: {system}"}

    data["_meta"] = {
        "platform": system,
        "release": platform.release(),
        "python": platform.python_version(),
        "user": os.geteuid() if hasattr(os, "geteuid") else None,
        "shell": shutil.which("bash") or shutil.which("sh"),
    }

    for key, value in data.items():
        if isinstance(value, str):
            print(f"\n=== {key} ===\n{value or '(empty)'}")

    if args.json:
        with open(args.json, "w", encoding="utf-8") as handle:
            json.dump(data, handle, indent=2)
        print(f"\nWrote {args.json}")


if __name__ == "__main__":
    main()
