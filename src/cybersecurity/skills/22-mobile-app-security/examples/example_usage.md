# Example: Android banking app

1. `jadx` → hardcoded API base `https://api.bank.example/v3`.
2. `objection sslpinning disable` → traffic visible in mitmproxy.
3. `GET /v3/accounts/12345` with another user's ID → 200, full PII (IDOR).
4. `adb shell run-as com.bank cat shared_prefs/auth.xml` → refresh token in plaintext.
5. Report: enforce object-level authz, use EncryptedSharedPreferences,
   implement pinning with a backup pin, and add `FLAG_SECURE`.
