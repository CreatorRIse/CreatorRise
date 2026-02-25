# CreatorRise - Creator Investment Platform

## Overview
CreatorRise is a platform where everyday fans can invest in emerging social media creators, streamers, and influencers - like buying stocks, but for the creator economy. Powered by Solana for fast, low-cost, transparent transactions.

## Current State
MVP is fully built with:
- Landing page with hero, stats ticker, featured creators, and features section
- Explore page with search, filter by category, and sort functionality
- Creator detail page with price chart, stats, investment dialog, and activity feed
- Trending page showing top gainers with mini charts
- Dark mode / light mode toggle
- Full CRUD backend with PostgreSQL database

## Architecture
- **Frontend**: React + TypeScript + Vite + Tailwind CSS + shadcn/ui + wouter routing + TanStack Query
- **Backend**: Express.js + Drizzle ORM + PostgreSQL
- **Theme**: Dark fintech/Solana-inspired (teal primary, deep navy background)

## Key Files
- `shared/schema.ts` - Data models (creators, investments, priceHistory)
- `server/routes.ts` - API endpoints (/api/creators, /api/investments)
- `server/storage.ts` - Database CRUD operations
- `server/seed.ts` - Seed data for 6 featured creators + 4 coming soon
- `client/src/App.tsx` - Main app with routing
- `client/src/pages/home.tsx` - Landing page
- `client/src/pages/explore.tsx` - Creator marketplace
- `client/src/pages/creator-detail.tsx` - Individual creator page with invest
- `client/src/pages/trending.tsx` - Trending creators
- `client/src/components/` - Shared components (navbar, creator-card, invest-dialog, etc.)

## Featured Creators
Clavicular, MrBeast, Adin Ross, JasonTheWeen, Kai Cenat, IShowSpeed (with generated profile images)
Coming Soon: Pokimane, xQc, Valkyrae, Dream

## GitHub Repository
- **Repo**: https://github.com/CreatorRIse/CreatorRise
- **Integration**: Uses Replit GitHub connector (`server/github.ts`) with @octokit/rest
- **API**: `POST /api/github/create-repo` pushes all project files to GitHub, `GET /api/github/repo` checks repo status
- **Links**: GitHub icon in navbar + footer link on home page

## API Endpoints
- GET /api/creators - All creators
- GET /api/creators/:id - Single creator
- GET /api/creators/:id/price-history - Price history for charts
- GET /api/creators/:id/investments - Investments for a creator
- POST /api/investments - Create new investment
- GET /api/investments - All investments
- GET /api/github/repo - Check GitHub repo status
- POST /api/github/create-repo - Create/update GitHub repo with all project files
