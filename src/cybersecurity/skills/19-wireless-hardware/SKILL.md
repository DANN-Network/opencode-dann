---
name: 19-wireless-hardware
description: Wireless and physical-layer assessments — Wi-Fi (WPA2/WPA3/Enterprise), Bluetooth/BLE, RFID/NFC, SDR/RF, and hardware implants, including rogue AP, evil twin, PMKID, relay, and firmware analysis.
domain: offensive-security
keywords: [wifi, wireless, wpa2, wpa3, pmkid, evil twin, bluetooth, ble, rfid, nfc, sdr, hardware, firmware]
mitre: [T1557, T1465, T1200, T1542]
---

# Wireless & Hardware

Radio work is physical work: know the legal limits, capture cleanly, and never
transmit on a frequency you are not licensed or authorised to use.

## 1. Adapter and environment

- Monitor mode + packet injection: Atheros AR9271, Alfa AWUS036ACH, MediaTek MT7612U.
- Verify: `iw dev`, `airmon-ng`, then `airmon-ng start wlan0`.
- Set a stable channel: `iw dev wlan0mon set channel 6`.
- Record location, time, and channel for every capture.

## 2. Wi-Fi workflow

```bash
# Survey
airodump-ng wlan0mon -w survey --output-format pcapng

# WPA2 handshake
airodump-ng -c 6 --bssid AA:BB:CC:DD:EE:FF -w hs wlan0mon
aireplay-ng --deauth 5 -a AA:BB:CC:DD:EE:FF wlan0mon

# PMKID (clientless)
hcxdumptool -i wlan0mon --enable_status=1 -o pmkid.pcapng
hcxpcapngtool -o hash.hc22000 pmkid.pcapng
hashcat -m 22000 hash.hc22000 wordlist.txt
```

WPA3:

- SAE handshake: `hcxdumptool` + `hcxtools`; dictionary attacks are slower.
- Transition mode downgrade: force WPA2 on the same SSID if enabled.
- Dragonblood: only in a lab, against your own AP.

Enterprise (802.1X):

- `hostapd-wpe` rogue AP, capture MSCHAPv2, crack with `asleap`.
- Certificate validation is the control; document whether clients validate.

## 3. Rogue AP / evil twin

```bash
# Captive portal
wifiphisher --essid "Corp-Guest" -p firmware-upgrade
# Manual
hostapd hostapd.conf   # SSID clone, channel matching
dnsmasq --conf-file=dnsmasq.conf
```

Controls to test: 802.11w (PMF), rogue AP detection, certificate pinning,
captive-portal behaviour, and client auto-join preferences.

## 4. Bluetooth / BLE

```bash
hcitool scan
bettercap -iface hci0        # ble.recon on
gatttool -b <MAC> --char-read -a 0x0016
```

Look for: unauthenticated GATT writes, static PINs, leaked pairing keys,
BLE beacons with PII, and firmware update channels without signature checks.

## 5. RFID / NFC

- `proxmark3` for LF (125 kHz) and HF (13.56 MHz).
- Identify: `hf search`, `lf search`; dump: `hf mf dump`, `hf iclass dump`.
- Mifare Classic: nested/darkside attacks; check for default keys.
- Test whether the badge number alone grants access (clone a blank card).

## 6. SDR / RF

- `rtl_sdr` + `gqrx` / `Universal Radio Hacker` for capture and replay.
- Identify modulation, then replay a captured frame in a shielded lab only.
- Common targets: garage doors, tire pressure sensors, wireless alarms,
  industrial remotes.

## 7. Hardware implants

- Drop boxes: powerline or PoE, out-of-band management.
- Implants: keyloggers, network taps, USB Rubber Ducky (HID), O.MG cables.
- Always get written approval for physical installation, and log the exact
  location so it can be removed.

## 8. Firmware analysis

```bash
binwalk -e firmware.bin
strings -n 8 firmware.bin | grep -iE 'password|token|key|http'
firmwalker firmware.bin
```

Check: hardcoded credentials, unsigned update paths, debug interfaces
(UART/JTAG), and default SSH keys.

## 9. Reporting

Include: RF spectrum snapshot, capture files with hashes, crack times,
affected clients, and whether the issue is client-side or infrastructure-side.
Physical findings need photos and exact locations.
