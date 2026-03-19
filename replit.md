# Workspace

## Overview

pnpm workspace monorepo using TypeScript. DEN Flight Deals — a mobile app that finds and displays cheap flight deals departing from Denver International Airport (DEN).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod, `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Mobile**: Expo (React Native) with Expo Router

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── mobile/             # Expo React Native app (DEN Flight Deals)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Features

- **Deal scoring**: Rule-based scoring engine (Good/Great/Insane deals)
- **Baseline prices**: Hardcoded baselines for LAX, JFK, ORD, MIA, CUN, LHR, CDG
- **Region filters**: Domestic, Europe, Mexico/Caribbean
- **Score filters**: All, Insane, Great, Good
- **User signup**: Email + budget + preferred regions stored in PostgreSQL
- **Deal alerts**: Daily email digest system (test email via API)
- **Seed data**: Fake deals generated if no Amadeus API key

## API Endpoints

- `GET /api/deals` — list deals (filters: region, maxPrice, minScore)
- `POST /api/deals/refresh` — reseed/refresh deals
- `POST /api/deals/test-email` — send test digest email
- `POST /api/users/signup` — create user
- `GET /api/users/:email` — get user
- `PATCH /api/users/:email` — update preferences

## Database Tables

- `users` — email, max_budget, regions (JSONB), notifications_enabled
- `deals` — destination, price, baseline_price, score, departure/return dates, booking_link

## Environment Variables

Required:
- `DATABASE_URL` — auto-provided by Replit PostgreSQL
- `PORT` — auto-assigned per artifact

Optional (for production email/Amadeus):
- `AMADEUS_API_KEY` / `AMADEUS_SECRET`
- `SENDGRID_API_KEY` / `FROM_EMAIL`
