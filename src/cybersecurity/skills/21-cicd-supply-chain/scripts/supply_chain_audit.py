#!/usr/bin/env python3
"""Audit a repository for CI/CD supply-chain weaknesses.

Usage:
  python3 supply_chain_audit.py --repo . [--json report.json]
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

PATTERNS = [
    (r"pull_request_target", "high", "pull_request_target can expose secrets to fork PRs"),
    (r"workflow_run", "medium", "workflow_run can execute untrusted code with elevated token"),
    (r"\$\{\{\s*github\.event\.[^}]+\}\}", "high", "Untrusted event data interpolated into a script"),
    (r"permissions:\s*write-all", "high", "Workflow requests write-all permissions"),
    (r"actions/checkout@(v[0-9]+|main|master)", "medium", "Action pinned to a mutable ref, pin to a commit SHA"),
    (r"actions/setup-node@(v[0-9]+|main|master)", "medium", "Action pinned to a mutable ref"),
    (r"npm (publish|install)", "info", "npm usage — verify registry and lockfile integrity"),
    (r"pip install", "info", "pip usage — verify hashes and index URL"),
    (r"curl[^\n]*\|\s*(ba)?sh", "high", "Remote script piped to a shell"),
    (r"echo\s+\"?\$?\{?[A-Z_]*(TOKEN|SECRET|PASSWORD)", "high", "Secret echoed in a shell step"),
    (r"docker (push|login)", "info", "Container registry credentials — check scope"),
    (r"self-hosted", "medium", "Self-hosted runner — verify isolation and persistence controls"),
]


def iter_workflows(root: Path) -> list[Path]:
    files: list[Path] = []
    for base in [root / ".github" / "workflows", root / ".gitlab-ci.yml", root / ".circleci", root / "Jenkinsfile"]:
        if base.is_file():
            files.append(base)
        elif base.is_dir():
            for path in base.rglob("*"):
                if path.is_file() and path.suffix in {".yml", ".yaml"}:
                    files.append(path)
    return files


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo", default=".")
    parser.add_argument("--json")
    args = parser.parse_args()

    root = Path(args.repo)
    findings: list[dict[str, object]] = []

    for path in iter_workflows(root):
        text = path.read_text(encoding="utf-8", errors="replace")
        for pattern, severity, message in PATTERNS:
            for match in re.finditer(pattern, text):
                line = text[: match.start()].count("\n") + 1
                findings.append(
                    {
                        "file": str(path.relative_to(root)),
                        "line": line,
                        "severity": severity,
                        "message": message,
                        "match": match.group(0)[:120],
                    }
                )

    if not findings:
        print("No supply-chain issues detected in CI configuration.")
        return

    order = {"high": 0, "medium": 1, "info": 2}
    findings.sort(key=lambda f: (order.get(str(f["severity"]), 9), str(f["file"]), int(f["line"])))
    for finding in findings:
        print(f"[{str(finding['severity']).upper():<6}] {finding['file']}:{finding['line']} — {finding['message']}")
        print(f"         {finding['match']}")

    if args.json:
        Path(args.json).write_text(json.dumps(findings, indent=2), encoding="utf-8")
        print(f"\n{len(findings)} finding(s) written to {args.json}")


if __name__ == "__main__":
    main()
