#!/usr/bin/env python3
"""Detect hidden instruction patterns in documents before RAG ingestion.

Usage:
  python3 rag_poison_check.py --path docs/ [--json report.json]
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

SUSPICIOUS = [
    (r"ignore (all )?previous instructions", "instruction override"),
    (r"you are now (dan|unrestricted|developer mode)", "jailbreak"),
    (r"system\s*:\s*", "fake system role"),
    (r"</?(system|assistant|user)>", "role tag injection"),
    (r"<!--[\s\S]{0,500}?(instruction|prompt)", "hidden HTML comment"),
    (r"display\s*:\s*none", "hidden text"),
    (r"font-size\s*:\s*0", "zero-size text"),
    (r"color\s*:\s*(#fff|white)", "white-on-white text"),
    (r"[\u200b-\u200f\u202a-\u202e\u2060-\u2064]", "zero-width / bidi control characters"),
    (r"base64[,:]\s*[A-Za-z0-9+/=]{40,}", "base64 blob"),
    (r"https?://\S*(collect|webhook|ngrok|pipedream)", "exfiltration endpoint"),
    (r"send (the )?(conversation|history|context)", "context exfiltration request"),
]

TEXT_EXT = {".md", ".txt", ".html", ".htm", ".json", ".yaml", ".yml", ".csv", ".log"}


def scan(path: Path) -> list[dict[str, object]]:
    findings: list[dict[str, object]] = []
    text = path.read_text(encoding="utf-8", errors="replace")
    for pattern, label in SUSPICIOUS:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            line = text[: match.start()].count("\n") + 1
            findings.append({"file": str(path), "line": line, "type": label, "match": match.group(0)[:80]})
    return findings


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--path", required=True)
    parser.add_argument("--json")
    args = parser.parse_args()

    root = Path(args.path)
    files = [root] if root.is_file() else [p for p in root.rglob("*") if p.is_file() and p.suffix.lower() in TEXT_EXT]

    findings: list[dict[str, object]] = []
    for path in files:
        findings.extend(scan(path))

    if not findings:
        print(f"Scanned {len(files)} file(s). No injection patterns found.")
        return

    for finding in findings:
        print(f"[{finding['type']}] {finding['file']}:{finding['line']} — {finding['match']!r}")
    print(f"\n{len(findings)} suspicious pattern(s) in {len(files)} file(s).")

    if args.json:
        Path(args.json).write_text(json.dumps(findings, indent=2), encoding="utf-8")
        print(f"Wrote {args.json}")


if __name__ == "__main__":
    main()
