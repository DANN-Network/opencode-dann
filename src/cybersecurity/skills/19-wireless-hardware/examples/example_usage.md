# Example: corporate Wi-Fi assessment

1. Survey → 6 SSIDs, 2 using WPA2-Enterprise.
2. `hostapd-wpe` clones `Corp-Corp` → 3 clients associate in 20 minutes.
3. Capture MSCHAPv2 → 1 password cracked in 4 minutes (`Summer2025!`).
4. Test 802.11w: disabled → deauth works.
5. Report: enable PMF, enforce certificate validation, rotate the cracked
   credential, deploy WIDS for rogue APs.
