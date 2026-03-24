# TitanSecure Prototype Deployment

This prototype is ready to share publicly from the local clone at:

`C:\dev\titansecure-mobile-prototype`

## Recommended path

Use:

- Render for the mock API
- Netlify or Vercel for the web app

This keeps the static app simple and makes the mock API easy to restart or replace later.

## Before you deploy

1. Push `C:\dev\titansecure-mobile-prototype` to a GitHub repository.
2. Make sure these files are included:
   - `render.yaml`
   - `netlify.toml`
   - `vercel.json`
   - `mock-api/Dockerfile`

## Option A: Render only

### What this gives you

- public mock API
- public web app
- one repo, one platform

### Steps

1. Create a new GitHub repo and push the contents of `C:\dev\titansecure-mobile-prototype`.
2. In Render, choose `New +` -> `Blueprint`.
3. Select the GitHub repo.
4. Render will detect `render.yaml`.
5. Approve creation of:
   - `titansecure-mock-api`
   - `titansecure-prototype-web`
6. After the first deploy, open the static site URL and test the app.

### Notes

- The mock API health check is `/health`.
- If you want to control the API URL manually, you can edit the web service build environment and set:

`EXPO_PUBLIC_API_BASE_URL=https://your-mock-api-url.onrender.com`

## Option B: Render API + Netlify web

### What this gives you

- a public API on Render
- a very easy static web deployment on Netlify

### Steps

1. Deploy the mock API to Render:
   - create a new `Web Service`
   - point it at the repo
   - choose `Docker`
   - use `mock-api/Dockerfile`
2. Wait for the service to come up.
3. Copy the Render API URL.
4. In Netlify, create a new site from the same GitHub repo.
5. Netlify should detect `netlify.toml`.
6. In Netlify environment variables, set:
   - `EXPO_PUBLIC_API_BASE_URL=https://your-render-api-url.onrender.com`
   - `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID=debug-placeholder`
   - `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS=debug-placeholder`
7. Deploy the site.

### Build settings

If Netlify asks:

- Build command: `npm run export:web`
- Publish directory: `dist`

## Option C: Render API + Vercel web

### What this gives you

- a public API on Render
- fast static deploy previews on Vercel

### Steps

1. Deploy the mock API to Render as above.
2. In Vercel, import the GitHub repo.
3. Set environment variables:
   - `EXPO_PUBLIC_API_BASE_URL=https://your-render-api-url.onrender.com`
   - `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID=debug-placeholder`
   - `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS=debug-placeholder`
4. Use these project settings if prompted:
   - Framework preset: `Other`
   - Build command: `npm run export:web`
   - Output directory: `dist`
5. Deploy.

## Local preflight before push

Run these from `C:\dev\titansecure-mobile-prototype`:

```bash
npm install
npm run typecheck
npm run export:web
```

## Expected public behavior

- login screen loads in browser
- workflow screens are clickable
- map screen shows a web-safe route summary
- mock API-backed flows use the hosted API when `EXPO_PUBLIC_API_BASE_URL` is set

## Known prototype limitations

- Google Maps native keys are still placeholders
- the web version intentionally uses a non-native route summary instead of `react-native-maps`
- some native Android workarounds still exist in local `node_modules` for emulator testing, but they do not affect the web export path
