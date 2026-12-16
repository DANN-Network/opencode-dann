#!/usr/bin/env python3
"""Build a benign test payload and report its hashes and detection surface.

Generates a small x64 stub that writes a marker file, for testing loaders
and detections in a lab. Not a working remote-access trojan.

Usage:
  python3 payload_builder.py --out payload.bin --marker "DANN-TEST"
"""
from __future__ import annotations

import argparse
import hashlib
import struct
from pathlib import Path


def build(marker: str) -> bytes:
    """x64 stub: int3; nop sled; marker appended as data (non-executable)."""
    code = b"\xCC" + b"\x90" * 15
    payload = code + marker.encode()[:64] + b"\x00"
    return payload


def entropy(data: bytes) -> float:
    if not data:
        return 0.0
    counts = [0] * 256
    for byte in data:
        counts[byte] += 1
    import math

    return -sum((c / len(data)) * math.log2(c / len(data)) for c in counts if c)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="payload.bin")
    parser.add_argument("--marker", default="DANN-TEST")
    args = parser.parse_args()

    payload = build(args.marker)
    path = Path(args.out)
    path.write_bytes(payload)

    print(f"Payload: {path} ({len(payload)} bytes)")
    print(f"MD5:     {hashlib.md5(payload).hexdigest()}")
    print(f"SHA256:  {hashlib.sha256(payload).hexdigest()}")
    print(f"Entropy: {entropy(payload):.2f} bits/byte")
    print("\nTest checklist:")
    print("- [ ] Loader executes the stub in a lab VM")
    print("- [ ] EDR telemetry captured (process, memory, network)")
    print("- [ ] Detection rule written and validated")
    print("- [ ] Cleanup completed")


if __name__ == "__main__":
    main()
