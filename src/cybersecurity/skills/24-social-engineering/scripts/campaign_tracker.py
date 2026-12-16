#!/usr/bin/env python3
"""Track a social-engineering campaign and compute anonymised metrics.

Usage:
  python3 campaign_tracker.py --csv targets.csv --out report.md
CSV columns: email,department,sent,opened,clicked,submitted,reported
"""
from __future__ import annotations

import argparse
import csv
from collections import defaultdict
from pathlib import Path

STAGES = ["sent", "opened", "clicked", "submitted", "reported"]


def as_bool(value: str) -> bool:
    return str(value).strip().lower() in {"1", "true", "yes", "y"}


def pct(part: int, whole: int) -> str:
    return f"{(part / whole * 100):.1f}%" if whole else "0.0%"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--csv", required=True)
    parser.add_argument("--out", default="report.md")
    args = parser.parse_args()

    rows = list(csv.DictReader(Path(args.csv).open(encoding="utf-8")))
    totals = {stage: sum(1 for row in rows if as_bool(row.get(stage, ""))) for stage in STAGES}
    by_dept: dict[str, dict[str, int]] = defaultdict(lambda: {stage: 0 for stage in STAGES})

    for row in rows:
        dept = row.get("department", "unknown") or "unknown"
        for stage in STAGES:
            if as_bool(row.get(stage, "")):
                by_dept[dept][stage] += 1

    lines = [
        "# Social Engineering Campaign Report",
        "",
        f"Targets: {len(rows)}",
        "",
        "## Funnel",
        "",
        "| Stage | Count | Rate |",
        "|---|---|---|",
    ]
    for stage in STAGES:
        lines.append(f"| {stage.title()} | {totals[stage]} | {pct(totals[stage], len(rows))} |")

    lines += ["", "## By department", "", "| Department | Targets | Clicked | Submitted | Reported |", "|---|---|---|---|---|"]
    for dept, counts in sorted(by_dept.items()):
        dept_total = sum(1 for row in rows if (row.get("department") or "unknown") == dept)
        lines.append(f"| {dept} | {dept_total} | {counts['clicked']} | {counts['submitted']} | {counts['reported']} |")

    lines += [
        "",
        "## Recommendations",
        "",
        "- Enforce phishing-resistant MFA for accounts that submitted credentials.",
        "- Keep the report button; recognise reporters, never punish clickers.",
        "- Re-test with a different pretext in the next quarter.",
    ]

    Path(args.out).write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    print(f"\nWrote {args.out}")


if __name__ == "__main__":
    main()
