---
name: 24-social-engineering
description: Social engineering and human-layer assessment — OSINT-driven pretexting, phishing infrastructure, email and voice campaigns, credential harvesting, MFA fatigue, insider-threat simulation, and reportable metrics.
domain: offensive-security
keywords: [social engineering, phishing, pretexting, osint, spear phishing, vishing, smishing, mfa fatigue, evilginx, gophish]
mitre: [T1566, T1566.001, T1566.002, T1598, T1621]
---

# Social Engineering

The human layer has no patch cycle, only training and controls. Run campaigns
that measure those controls, not campaigns that humiliate people.

## 1. Rules of engagement

- Written authorisation naming the target population and the exact pretexts.
- A no-go list: executives under legal hold, HR investigations, health data.
- A kill switch: one phone number that stops every campaign immediately.
- Data minimisation: never store plaintext credentials; hash or discard.
- Debrief: every targeted person gets a short, blame-free explanation.

## 2. OSINT and targeting

```bash
# Email and naming patterns
hunter.io domain-search --domain target.com
theHarvester -d target.com -b all

# Breach exposure (authorised corpora only)
haveibeenpwned-cli breach target.com

# Social footprint
sherlock username
```

Build a target matrix: name, role, email pattern, public social accounts,
reporting line, and the trigger that makes the pretext credible (new joiner,
travel, invoice, shared drive, HR policy).

## 3. Pretext library

| Pretext | Channel | Success signal |
|---|---|---|
| IT password expiry | Email + landing page | Credential submitted |
| Document shared with you | Email + fake O365/Google | Login + MFA |
| Invoice / payment change | Email | Reply / callback |
| HR benefits update | Email + portal | PII submitted |
| Package delivery | SMS | Link click |
| IT helpdesk callback | Voice | MFA code read aloud |
| Executive urgent request | Chat (Teams/Slack) | Gift card / transfer |

## 4. Phishing infrastructure

```bash
# GoPhish
gophish
# Sending profile: SMTP relay with SPF/DKIM/DMARC aligned domain
# Landing page: clone with the credential capture field

# Evilginx (reverse proxy, real session)
evilginx -p phishlets/o365.yaml
```

Infrastructure checklist:

- Dedicated look-alike domain (registered in the client's name if required).
- SPF, DKIM, DMARC valid — otherwise the campaign tests the spam filter only.
- TLS on the landing page.
- Redirect chain with a clean fallback page.
- Blocklist monitoring: check the domain against VirusTotal/URLScan before send.
- Takedown plan at the end.

## 5. Campaign execution

Phases: recon → pretext → infrastructure → small pilot (5%) → full send →
measure → debrief → cleanup.

Metrics to report:

- Delivered / opened / clicked / submitted / reported.
- MFA bypassed count.
- Time to first report.
- Repeat clickers (for targeted training, never for punishment).

## 6. Voice and SMS

- Vishing: caller ID spoofing requires provider authorisation; have a script
  and a hard stop if the target becomes distressed.
- MFA fatigue: repeated push notifications; stop after 3 attempts.
- Smishing: short link, mobile landing page, no credential capture unless
  explicitly scoped.

## 7. Insider-threat simulation

Only with HR and legal involvement. Test: data exfiltration channels,
shadow IT, USB policy, and least-privilege violations. Never single out an
individual in the report.

## 8. Defensive recommendations

- Phishing-resistant MFA (FIDO2) for privileged accounts.
- DMARC `p=reject`, external sender banners, link isolation.
- Report button with fast triage and feedback to the reporter.
- Simulation cadence: quarterly, varied pretexts, no shaming.
- Tabletop exercises for helpdesk verification and payment changes.

## 9. Deliverables

Campaign plan, infrastructure inventory, anonymised results, screenshots,
per-department metrics, and a remediation roadmap. Include a signed
destruction record for captured credentials.
