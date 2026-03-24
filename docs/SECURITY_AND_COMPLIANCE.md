# Security, Audit, and Role Model

## Recommended roles

- `dock_worker`
  - Scan lock
  - Place in charger
  - Add/assign lock to shipment
  - Unlock for delivery
  - Complete driver checklist
  - Arrival check and unlock/return
  - Submit investigations
- `admin`
  - Everything `dock_worker` can do
  - Manage roster and role assignments
  - Configure SSO providers and auth policy
  - Configure geofence and route compliance policy
  - Export audit data and set retention policy

## Minimum compliance controls

- Immutable append-only audit stream.
- Each action records: actor ID, timestamp, device ID, lock ID, shipment ID, GPS (if available), photo hash/reference.
- Tamper-evident hash chaining for local/offline event logs.
- Signed server event acceptance with replay prevention.
- Offline queue with strict event ordering and duplicate suppression.
- Session controls: short access token TTL, refresh token rotation, forced logout on role revocation.

## Mobile security baseline

- Token storage in secure keystore/keychain.
- Certificate pinning for production API.
- Biometric re-check for sensitive unlock operations (optional v1.1).
- Root/jailbreak detection signal to backend risk engine.

## Data retention

- Recommended audit retention: 24 months minimum for transport security workflows.
- Investigation artifacts (photos/notes): 24-36 months or per legal policy.
