# CreatorRise

**Invest in your favorite creators like stocks. Powered by Solana.**

CreatorRise is a platform where everyday fans can invest in emerging social media creators, streamers, and influencers — like buying stocks, but for the creator economy. Fast, low-cost, and transparent transactions powered by the Solana blockchain.

## Features

- **Creator Marketplace** — Browse and discover trending creators across YouTube, Kick, Twitch, and more
- **Real-Time Pricing** — Live price charts and market data for each creator
- **Solana Investments** — Connect your Phantom wallet and invest real SOL in creator shares
- **Trending Dashboard** — See top gainers with mini price charts
- **Dark/Light Mode** — Sleek fintech-inspired UI with theme toggle

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Express.js + Drizzle ORM + PostgreSQL
- **Blockchain**: Solana (via @solana/web3.js + Phantom Wallet)
- **Routing**: wouter
- **Data Fetching**: TanStack Query

## Featured Creators

| Creator | Platform | Category |
|---------|----------|----------|
| Clavicular | Kick | Streaming |
| MrBeast | YouTube | Entertainment |
| Adin Ross | Kick | Streaming |
| JasonTheWeen | YouTube | Content |
| Kai Cenat | Twitch | Streaming |
| IShowSpeed | YouTube | Entertainment |

## Getting Started

```bash
# Install dependencies
npm install

# Set up your PostgreSQL database
# Add DATABASE_URL to your environment

# Push database schema
npm run db:push

# Start development server
npm run dev
```

## How It Works

1. **Browse** creators on the Explore or Trending pages
2. **Connect** your Phantom wallet
3. **Invest** SOL in creator shares
4. **Track** your investments and watch creator prices move

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Session encryption key |

## License

MIT
