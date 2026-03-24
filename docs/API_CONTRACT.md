# API Contract Draft (v1)

Base URL: `https://api.titansecure.example.com`

## Auth

- `POST /v1/auth/login`
  - body: `{ email, password }`
  - response: `{ accessToken, refreshToken, user }`
- `GET /v1/auth/sso/start`
  - response: `{ redirectUrl, state }`
- `POST /v1/auth/sso/callback`
  - body: `{ code, state }`
  - response: `{ accessToken, refreshToken, user }`
- `POST /v1/auth/logout`

## Shipments

- `GET /v1/shipments?status=&dockId=&cursor=`
- `POST /v1/shipments`
- `POST /v1/shipments/{shipmentId}/locks`
  - body: `{ lockId, assignmentType, timestamp, location }`
- `GET /v1/shipments/{shipmentId}/telemetry`

## Locks

- `POST /v1/locks/scan`
  - body: `{ qrValue | nfcTag }`
- `GET /v1/locks?status=&cursor=`
- `POST /v1/locks/{lockId}/charger-placement`
  - body: `{ slotId, gps, photoRef }`
- `POST /v1/locks/{lockId}/unlock-delivery`
  - body: `{ shipmentId, checklist, gps, photoRef }`
- `POST /v1/locks/{lockId}/unlock-return`
  - body: `{ reason, gps, photoRef }`

## Investigations

- `POST /v1/investigations`
  - body: `{ lockId, issueType, notes, photoRefs[], assignedTo }`
- `GET /v1/investigations?status=&cursor=`

## Audit and compliance

- `POST /v1/audit/events`
  - body: `{ eventType, actorId, lockId, shipmentId, metadata, deviceTs, gps }`
- `GET /v1/audit/export?from=&to=&format=`

## Design principles

- Cursor pagination everywhere for scale.
- Server-side policy engine for permissions and workflow transitions.
- Event schema supports offline replay (`eventId`, `clientSequence`, `deviceTimestamp`).
- No hard caps in contract; backend can enforce policy via response headers or policy endpoints.
