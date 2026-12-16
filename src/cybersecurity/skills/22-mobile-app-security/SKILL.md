---
name: 22-mobile-app-security
description: Mobile application security — Android and iOS static/dynamic analysis, Frida instrumentation, SSL pinning and root/jailbreak bypass, intent and deep-link abuse, storage and keychain review, and API traffic interception.
domain: offensive-security
keywords: [android, ios, mobile, frida, objection, apk, ipa, ssl pinning, root bypass, jadx, mobsf]
mitre: [T1409, T1417, T1418, T1512, T1631]
---

# Mobile App Security

Mobile apps ship their backend contracts. Extract them, then test the API.

## 1. Setup

```bash
adb devices
adb shell getprop ro.build.version.release
ssh root@device   # jailbroken iOS
```

Tools: `apktool`, `jadx`, `ghidra`, `frida`, `objection`, `mobsf`,
`mitmproxy`, `hermes-decompiler` (React Native), `frida-ios-dump`.

## 2. Static analysis

```bash
# APK
apktool d app.apk -o apk/
jadx -d jadx/ app.apk
grep -rInE 'https?://|api[_-]?key|secret|firebase|s3\.amazonaws' jadx/ | head -50

# IPA
unzip app.ipa -d ipa/
strings ipa/Payload/App.app/App | grep -iE 'api|token|secret'
plutil -p ipa/Payload/App.app/Info.plist
```

Check: `AndroidManifest.xml` exported components, `usesCleartextTraffic`,
`network_security_config`, backup flag, debuggable, and deep links.
iOS: `Info.plist` ATS exceptions, URL schemes, keychain access groups,
associated domains.

## 3. Dynamic analysis

```bash
adb push frida-server /data/local/tmp/ && adb shell "su -c chmod 755 /data/local/tmp/frida-server"
adb shell "su -c /data/local/tmp/frida-server &"
frida-ps -U
objection -g com.target.app explore
objection -g com.target.app android sslpinning disable
objection -g com.target.app android root disable
objection -g com.target.app ios sslpinning disable
```

Custom Frida hooks for:

- `TrustManager` / `X509TrustManager` / `OkHttp CertificatePinner`.
- `Cipher` / `MessageDigest` to dump keys and plaintext.
- `SharedPreferences` / `Keychain` / `NSUserDefaults`.
- `WebView` `loadUrl` and JS bridges.
- Jailbreak/root detection (`File.exists`, `Build.TAGS`, `sysctl`).

## 4. Traffic interception

```bash
mitmproxy -p 8080 --set confdir=~/.mitmproxy
# Android 7+: user certs are not trusted by apps → system store or Frida
adb push cacert.pem /system/etc/security/cacerts/  # requires writable /system
```

Test: certificate pinning, HSTS, token refresh, OAuth redirect URI validation,
IDOR, and GraphQL introspection.

## 5. Platform-specific issues

| Platform | Issue | Test |
|---|---|---|
| Android | Exported activity/service/receiver | `adb shell am start -n pkg/.Activity` |
| Android | Intent redirection | Craft an intent with a `Parcelable` extra |
| Android | Content provider | `adb shell content query --uri content://pkg/` |
| Android | Insecure storage | `adb shell run-as pkg cat shared_prefs/*.xml` |
| iOS | URL scheme hijack | Register the same scheme in a test app |
| iOS | Keychain accessibility | `kSecAttrAccessibleAlways` |
| iOS | Pasteboard leakage | Monitor `UIPasteboard` |
| Both | Screenshot/FLAG_SECURE | Attempt capture on sensitive screens |

## 6. React Native / Flutter

- RN: `index.android.bundle` → `hermes-dec`, look for API endpoints and keys.
- Flutter: `libapp.so` → `reFlutter` / `blutter`, dump Dart snapshots.
- Both: disable JS engine debugging in release; check for `__DEV__` leaks.

## 7. Reporting

Include the exact device/OS version, app version and build hash, hook script,
request/response evidence, and a fix per platform (network security config,
pinning implementation, storage hardening).
