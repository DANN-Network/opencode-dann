# Example: 300-person phishing simulation

1. OSINT → email pattern `first.last@corp.com`.
2. Pretext: "Shared document: Q1 compensation review" (scoped, no HR data).
3. Domain `corp-docs.com`, SPF/DKIM/DMARC aligned, Evilginx O365 phishlet.
4. Pilot to 15 users → 4 submissions, 0 MFA bypass (conditional access blocked).
5. Full send → 27% click, 9% submit, 12% report.
6. Debrief, destroy credentials, rotate exposed accounts, recommend FIDO2 for
   finance, keep the report button.
