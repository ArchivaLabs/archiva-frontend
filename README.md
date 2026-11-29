# React + TypeScript + Vite + shadcn/ui

This is a template for a new Vite project with React, TypeScript, and shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `src/components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button"
```

## Google sign-in and guest mode

**Login as Guest** uses fictional records and keeps edits in memory. Refreshing, resetting, or leaving the demo discards guest edits and uploads.

To enable **Continue with Google**:

1. In Google Cloud, configure the consent screen and create a **Web application** OAuth client. While the app is in testing, add the Google accounts that will verify it as test users.
2. Set the authorized redirect URI to the frontend origin plus `/api/auth/google/callback`. Use `http://localhost:5173/api/auth/google/callback` locally and, if this is the canonical production origin, `https://archiva-app.xyz/api/auth/google/callback` in production. Open Archiva on that exact origin for sign-in.
3. Configure the backend AppHost and apply the Google session migration before deployment. Store the OAuth client secret in backend secret configuration.
4. Set `VITE_GOOGLE_SIGN_IN=true` and `VITE_API_BASE_URL` in each Vercel deployment environment, then rebuild. `VITE_API_BASE_URL` must be the backend origin without an `/api` suffix; Vercel uses it for the same-origin `/api` proxy, so Preview and Production can target their matching backends. Locally, Vite uses `VITE_API_BASE_URL` and defaults to `http://localhost:5150`.

See [Google's OAuth client and redirect URI setup](https://developers.google.com/identity/protocols/oauth2/web-server#creatingcred).
