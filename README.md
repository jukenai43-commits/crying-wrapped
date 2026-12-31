# Crying Wrapped

Private-by-account crying episode journal and annual recap.

## Stack
- Next.js 14 App Router
- Neon Postgres
- GitHub source control
- Vercel hosting

## Environment variables
- DATABASE_URL: Neon connection string (never commit this value).
- SESSION_SECRET: long random secret used to sign session cookies.

## Local development
```bash
npm install
npm run dev
```

The Neon schema is provisioned in the connected database. Accounts are isolated by user ID; sessions are stored as token hashes.
