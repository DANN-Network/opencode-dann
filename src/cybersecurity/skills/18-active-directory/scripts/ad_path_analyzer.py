#!/usr/bin/env python3
"""Analyse BloodHound JSON exports for short paths to Tier-0 groups.

Usage:
  python3 ad_path_analyzer.py --users users.json --groups groups.json \
      --targets "Domain Admins,Enterprise Admins" --max-depth 4
"""
from __future__ import annotations

import argparse
import json
from collections import deque
from pathlib import Path
from typing import Any

HIGH_VALUE_EDGES = {
    "GenericAll",
    "GenericWrite",
    "WriteDacl",
    "WriteOwner",
    "Owns",
    "AddMember",
    "ForceChangePassword",
    "AllExtendedRights",
    "DCSync",
    "GetChanges",
    "GetChangesAll",
    "AllowedToAct",
    "AddKeyCredentialLink",
    "WriteAccountRestrictions",
}


def load(path: str) -> list[dict[str, Any]]:
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    return data.get("data", data) if isinstance(data, dict) else data


def build_graph(users: list[dict], groups: list[dict]) -> tuple[dict[str, list[tuple[str, str]]], dict[str, str]]:
    graph: dict[str, list[tuple[str, str]]] = {}
    names: dict[str, str] = {}

    def add(node: dict[str, Any]) -> None:
        props = node.get("Properties", {})
        name = props.get("name") or props.get("samaccountname") or node.get("ObjectIdentifier")
        if not name:
            return
        names[node.get("ObjectIdentifier", name)] = name
        for ace in node.get("Aces", []) or []:
            edge = ace.get("RightName", "")
            if edge not in HIGH_VALUE_EDGES:
                continue
            target = ace.get("PrincipalSID") or ace.get("PrincipalName")
            if target:
                graph.setdefault(name, []).append((target, edge))

    for node in users + groups:
        add(node)
    return graph, names


def shortest_paths(graph: dict[str, list[tuple[str, str]]], names: dict[str, str], targets: set[str], max_depth: int) -> list[list[tuple[str, str]]]:
    results: list[list[tuple[str, str]]] = []
    for start in graph:
        if start in targets:
            continue
        queue: deque[list[tuple[str, str]]] = deque([[(start, "START")]])
        seen = {start}
        while queue:
            path = queue.popleft()
            node = path[-1][0]
            if len(path) > max_depth:
                continue
            for neighbour, edge in graph.get(node, []):
                if neighbour in seen:
                    continue
                new_path = path + [(neighbour, edge)]
                if neighbour in targets or names.get(neighbour) in targets:
                    results.append(new_path)
                    continue
                seen.add(neighbour)
                queue.append(new_path)
    return sorted(results, key=len)[:25]


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--users", required=True)
    parser.add_argument("--groups", required=True)
    parser.add_argument("--targets", default="Domain Admins,Enterprise Admins")
    parser.add_argument("--max-depth", type=int, default=4)
    args = parser.parse_args()

    targets = {t.strip() for t in args.targets.split(",") if t.strip()}
    graph, names = build_graph(load(args.users), load(args.groups))
    paths = shortest_paths(graph, names, targets, args.max_depth)

    if not paths:
        print("No high-value paths found within depth", args.max_depth)
        return

    print(f"Found {len(paths)} path(s) to {', '.join(sorted(targets))}:\n")
    for index, path in enumerate(paths, 1):
        rendered = " → ".join(f"{names.get(node, node)} [{edge}]" for node, edge in path)
        print(f"{index}. {rendered}")


if __name__ == "__main__":
    main()
