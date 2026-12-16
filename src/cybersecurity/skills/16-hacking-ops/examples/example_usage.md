# Example: internal network engagement

```text
Scope: 10.10.0.0/16, corp.target.com, AWS account 123456789012
Window: 2026-01-10 22:00 – 2026-01-14 06:00 UTC
Allowed: network, web, AD, phishing (2 campaigns max)
Forbidden: DoS, production database writes, physical entry
```

1. `subfinder` + `dnsx` + `httpx` → 143 live hosts.
2. `nuclei -severity critical,high` → exposed Jenkins on 10.10.4.21.
3. Jenkins script console → reverse shell as `jenkins`.
4. `linpeas` → sudo NOPASSWD on `/usr/bin/docker`.
5. Docker socket escape → root on the host.
6. `secretsdump` against the domain controller → krbtgt hash.
7. Demonstrate DCSync read-only, stop, report.

Deliverable: 11 findings, 3 critical, attack path diagram, 90-day fix plan.
