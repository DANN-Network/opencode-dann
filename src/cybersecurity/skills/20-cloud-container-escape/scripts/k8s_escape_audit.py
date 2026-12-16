#!/usr/bin/env python3
"""Audit a Kubernetes cluster for container-escape primitives (read-only).

Usage:
  python3 k8s_escape_audit.py [--namespace all] [--json report.json]
Requires: kubectl configured with read access.
"""
from __future__ import annotations

import argparse
import json
import subprocess

RISKY_CAPS = {"SYS_ADMIN", "SYS_PTRACE", "SYS_MODULE", "NET_ADMIN", "DAC_READ_SEARCH", "ALL"}


def kubectl(args: list[str]) -> dict:
    proc = subprocess.run(["kubectl", *args, "-o", "json"], capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        print(f"kubectl {' '.join(args)} failed: {proc.stderr.strip()}")
        return {}
    try:
        return json.loads(proc.stdout)
    except json.JSONDecodeError:
        return {}


def audit_pod(pod: dict, namespace: str) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    name = pod.get("metadata", {}).get("name", "?")
    spec = pod.get("spec", {}) or {}
    pod_sec = spec.get("securityContext", {}) or {}

    if pod_sec.get("hostNetwork"):
        findings.append({"pod": f"{namespace}/{name}", "issue": "hostNetwork", "severity": "high"})
    if pod_sec.get("hostPID"):
        findings.append({"pod": f"{namespace}/{name}", "issue": "hostPID", "severity": "critical"})
    if pod_sec.get("hostIPC"):
        findings.append({"pod": f"{namespace}/{name}", "issue": "hostIPC", "severity": "high"})

    for volume in spec.get("volumes", []) or []:
        host_path = volume.get("hostPath")
        if host_path:
            path = host_path.get("path", "")
            severity = "critical" if path in {"/", "/var/run", "/etc", "/var/lib/docker"} else "high"
            findings.append({"pod": f"{namespace}/{name}", "issue": f"hostPath:{path}", "severity": severity})

    for container in spec.get("containers", []) or []:
        sec = container.get("securityContext", {}) or {}
        if sec.get("privileged"):
            findings.append({"pod": f"{namespace}/{name}", "issue": f"privileged:{container.get('name')}", "severity": "critical"})
        if sec.get("allowPrivilegeEscalation") is not False and not sec.get("privileged"):
            findings.append({"pod": f"{namespace}/{name}", "issue": f"allowPrivilegeEscalation:{container.get('name')}", "severity": "medium"})
        for cap in (sec.get("capabilities", {}) or {}).get("add", []) or []:
            if cap.upper() in RISKY_CAPS:
                findings.append({"pod": f"{namespace}/{name}", "issue": f"capability:{cap}", "severity": "high"})
        if sec.get("runAsUser") == 0:
            findings.append({"pod": f"{namespace}/{name}", "issue": "runs-as-root", "severity": "medium"})
    return findings


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--namespace", default="")
    parser.add_argument("--json")
    args = parser.parse_args()

    cmd = ["get", "pods"]
    if args.namespace and args.namespace != "all":
        cmd += ["-n", args.namespace]
    else:
        cmd += ["--all-namespaces"]

    data = kubectl(cmd)
    findings: list[dict[str, str]] = []
    for pod in data.get("items", []):
        namespace = pod.get("metadata", {}).get("namespace", "default")
        findings.extend(audit_pod(pod, namespace))

    if not findings:
        print("No escape primitives found.")
        return

    order = {"critical": 0, "high": 1, "medium": 2}
    findings.sort(key=lambda f: order.get(f["severity"], 9))
    print(f"{len(findings)} finding(s):\n")
    for finding in findings:
        print(f"[{finding['severity'].upper():<8}] {finding['pod']:<50} {finding['issue']}")

    if args.json:
        with open(args.json, "w", encoding="utf-8") as handle:
            json.dump(findings, handle, indent=2)
        print(f"\nWrote {args.json}")


if __name__ == "__main__":
    main()
