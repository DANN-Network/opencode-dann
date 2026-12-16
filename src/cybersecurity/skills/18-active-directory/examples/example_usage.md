# Example: single foothold to Domain Admin

1. `bloodhound-python` as `helpdesk` → path: `helpdesk` → `GenericAll` on
   `SVC_BACKUP` → `SVC_BACKUP` has `GenericWrite` on `DC01$` (RBCD).
2. Reset `SVC_BACKUP` password, request a ticket.
3. Configure RBCD from `EVIL$` to `DC01$`.
4. `getST -impersonate Administrator` → CIFS on the DC.
5. `secretsdump -k -no-pass` → krbtgt hash (read-only demonstration).
6. Stop. Report path, blast radius, and the three ACL fixes.
