#!/usr/bin/env python3
"""Static recon for APK files: permissions, exported components, secrets, URLs.

Usage:
  python3 apk_recon.py app.apk [--json report.json]
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path

SECRET_PATTERNS = {
    "aws_key": r"AKIA[0-9A-Z]{16}",
    "google_api": r"AIza[0-9A-Za-z_-]{35}",
    "firebase": r"https://[a-z0-9-]+\.firebaseio\.com",
    "jwt": r"eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}",
    "private_key": r"-----BEGIN (?:RSA |EC )?PRIVATE KEY-----",
    "slack": r"xox[baprs]-[0-9A-Za-z-]+",
}
URL_RE = re.compile(r"https?://[A-Za-z0-9._~:/?#\[\]@!$&'()*+,;=%-]{4,200}")


def run_apktool(apk: Path, out: Path) -> bool:
    if not shutil.which("apktool"):
        return False
    proc = subprocess.run(["apktool", "d", "-f", "-s", str(apk), "-o", str(out)], capture_output=True, text=True, check=False)
    return proc.returncode == 0


def parse_manifest(text: str) -> dict[str, object]:
    permissions = re.findall(r'<uses-permission[^>]*android:name="([^"]+)"', text)
    exported = re.findall(r'<(activity|service|receiver|provider)[^>]*android:exported="true"[^>]*android:name="([^"]+)"', text)
    debuggable = bool(re.search(r'android:debuggable="true"', text))
    cleartext = bool(re.search(r'android:usesCleartextTraffic="true"', text))
    return {
        "permissions": sorted(set(permissions)),
        "exported_components": [{"type": t, "name": n} for t, n in exported],
        "debuggable": debuggable,
        "cleartext_traffic": cleartext,
    }


def scan_text(text: str) -> dict[str, list[str]]:
    found: dict[str, list[str]] = {}
    for name, pattern in SECRET_PATTERNS.items():
        matches = list(dict.fromkeys(re.findall(pattern, text)))
        if matches:
            found[name] = matches[:10]
    return found


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("apk")
    parser.add_argument("--json")
    args = parser.parse_args()

    apk = Path(args.apk)
    if not apk.exists():
        raise SystemExit(f"APK not found: {apk}")

    report: dict[str, object] = {"apk": apk.name, "size": apk.stat().st_size}

    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        decoded = run_apktool(apk, tmp_path / "decoded")
        manifest_text = ""
        blob_text = ""

        if decoded:
            manifest = tmp_path / "decoded" / "AndroidManifest.xml"
            if manifest.exists():
                manifest_text = manifest.read_text(encoding="utf-8", errors="replace")
            for path in (tmp_path / "decoded").rglob("*"):
                if path.is_file() and path.suffix in {".smali", ".xml", ".json", ".properties"}:
                    try:
                        blob_text += path.read_text(encoding="utf-8", errors="replace")
                    except OSError:
                        continue
        else:
            with zipfile.ZipFile(apk) as archive:
                for name in archive.namelist():
                    if name.endswith((".xml", ".json", ".properties", ".js")):
                        try:
                            blob_text += archive.read(name).decode("utf-8", errors="replace")
                        except (KeyError, UnicodeDecodeError):
                            continue

        report["manifest"] = parse_manifest(manifest_text) if manifest_text else {"note": "apktool unavailable"}
        report["secrets"] = scan_text(blob_text)
        report["urls"] = sorted(set(URL_RE.findall(blob_text)))[:100]

    print(json.dumps(report, indent=2))
    if args.json:
        Path(args.json).write_text(json.dumps(report, indent=2), encoding="utf-8")
        print(f"\nWrote {args.json}")


if __name__ == "__main__":
    main()
