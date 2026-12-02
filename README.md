# Yo!

## Architecture

- Language: TypeScript (ES2026)
- Frontend/backend: Solid 2.0 (File-system routing, Server Functions)
- Databse: SQLite via Drizzle 1.0
- User Authentication: Passkey
- Bundler: Vite

## Development

- Generate SQL migrations: `npx drizzle-kit generate`
- Linting: `npm run lint`
- Formatting: `npx oxfmt`
- Run: `npx vite`

## Production

- Build: `npm run build`
- Apply SQL migrations

## Environment Variables

- Build-time
  - VITE_APP_NAME: Display name in page title, for example
  - VITE_TIME_ZONE: In Continent/City format
- Run-time
  - SESSION_SECRET: Generate using `openssl rand -base64 32`
  - ADMIN_REGISTRATION: Grant admin privileges to registered users
  - WEBAUTHN_RP_NAME: Displayed in users' passkeys
  - WEBAUTHN_RP_ID: Must match deployed (sub-)domain
