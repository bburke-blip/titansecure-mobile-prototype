# TitanSecure Mobile Prototype (React Native)

Cross-platform prototype for Tyden Brooks + Amazon dock workflows.

## Included in this build

- React Native + Expo TypeScript scaffold
- Canonical 15-screen dock worker workflow
- Auth: Email/Password and SSO-ready path
- Role model: `dock_worker` and `admin`
- Google Maps screen for in-transit telemetry
- Offline action queue hooks (AsyncStorage)
- Tamper-evident local audit chain
- Local mocked API server (`mock-api/server.js`)

## Screen flow implemented

1. Login
2. Home Landing
3. Scan Lock
4. Place in Charger
5. Place Confirmation
6. Add Lock to Shipment
7. Locks Assigned List
8. Unlock for Delivery
9. Driver Inspect and Apply
10. In Transit Map
11. Arrival Check
12. Investigation Form
13. Unlock and Return
14. Profile
15. Logout

## Quick start

1. Install dependencies:

```bash
npm install
```

2. Copy environment template:

```bash
cp .env.example .env
```

3. Run local mock API + Expo together:

```bash
npm run dev
```

Run the browser version locally:

```bash
npm run preview:web
```

Or use the Windows launcher:

```bash
Launch-TitanSecure-Web.cmd
```

Local web preview runs on:

```bash
http://127.0.0.1:8888/
```

Or run separately:

```bash
npm run mock-api
npm run start
```

## Local API base URL notes

- iOS simulator default: `http://127.0.0.1:4000`
- Android emulator default: `http://10.0.2.2:4000`
- Physical device: set `EXPO_PUBLIC_API_BASE_URL` to your machine LAN IP (example: `http://192.168.1.50:4000`)

## Build commands

```bash
npm run android
npm run ios
```

## Public prototype sharing

### Option 1: Public web prototype

Best for open distribution and easy stakeholder testing.

1. Install dependencies:

```bash
npm install
```

2. Export the web app:

```bash
npm run export:web
```

3. Deploy the generated `dist/` folder to static hosting such as Expo-hosted web, Netlify, Vercel, or Cloudflare Pages.

4. Host the mock API separately and set:

```bash
EXPO_PUBLIC_API_BASE_URL=https://your-mock-api-host.example.com
```

Included deploy config:

- `netlify.toml` for Netlify static hosting
- `render.yaml` for a Render blueprint that provisions both the static site and mock API

### Option 2: Containerize the mock API

Build and run the mock API container:

```bash
docker build -f mock-api/Dockerfile -t titansecure-mock-api .
docker run -p 4000:4000 titansecure-mock-api
```

Health check:

```bash
curl http://localhost:4000/health
```

### Render blueprint path

1. Push this repo to GitHub.
2. In Render, create a new Blueprint using `render.yaml`.
3. Render will create:
   - `titansecure-mock-api`
   - `titansecure-prototype-web`
4. Open the generated static site URL and share it publicly.

### Netlify path

1. Connect the repo in Netlify.
2. Netlify will pick up `netlify.toml`.
3. Set environment variables in the Netlify UI before deploy:

```bash
EXPO_PUBLIC_API_BASE_URL=https://your-mock-api-host.example.com
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID=debug-placeholder
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS=debug-placeholder
```

## API integration

The app client is in `src/services/api.ts`.

- Calls local `/v1/*` endpoints first.
- Falls back to in-app mock data if the API server is unavailable.
