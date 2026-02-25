<div align="center">

# CreatorRise

### Invest in Your Favorite Creators Like Stocks

[![Solana](https://img.shields.io/badge/Solana-Mainnet-9945FF?style=for-the-badge&logo=solana&logoColor=white)](https://solana.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)](LICENSE)

**CreatorRise** is a next-generation platform where fans can invest in emerging social media creators, streamers, and influencers — like buying stocks, but for the creator economy. Powered by the Solana blockchain for fast, low-cost, and fully transparent transactions.

[Live Demo](https://creatorrise.replit.app) &bull; [Report Bug](https://github.com/CreatorRIse/CreatorRise/issues) &bull; [Request Feature](https://github.com/CreatorRIse/CreatorRise/issues)

---

</div>

## Overview

CreatorRise brings the stock market experience to the creator economy. Users can browse a curated marketplace of top creators, view real-time price charts, and make investments using SOL directly from their Phantom wallet. Every transaction is signed and settled on Solana mainnet.

## Key Features

| Feature | Description |
|:--------|:------------|
| **Creator Marketplace** | Browse, search, and filter creators across YouTube, Kick, Twitch, and more |
| **Real-Time Price Charts** | Interactive price history charts with 24h and 7d performance indicators |
| **Phantom Wallet Integration** | Connect your Phantom wallet to sign and send real SOL transactions |
| **Solana Mainnet** | All investments are processed on Solana mainnet with ~$0.001 transaction fees |
| **Trending Dashboard** | Live leaderboard of top-gaining creators with mini sparkline charts |
| **Investment Activity Feed** | View recent investments and market activity on each creator's page |
| **Dark / Light Mode** | Polished fintech UI with full theme support |
| **Responsive Design** | Fully optimized for desktop, tablet, and mobile |

## Tech Stack

<table>
<tr>
<td align="center" width="140"><strong>Frontend</strong></td>
<td>React 18 &bull; TypeScript &bull; Vite &bull; Tailwind CSS &bull; shadcn/ui &bull; Recharts &bull; wouter &bull; TanStack Query</td>
</tr>
<tr>
<td align="center" width="140"><strong>Backend</strong></td>
<td>Node.js &bull; Express.js &bull; Drizzle ORM &bull; PostgreSQL</td>
</tr>
<tr>
<td align="center" width="140"><strong>Blockchain</strong></td>
<td>Solana (mainnet-beta) &bull; @solana/web3.js &bull; Phantom Wallet</td>
</tr>
<tr>
<td align="center" width="140"><strong>DevOps</strong></td>
<td>Replit &bull; GitHub Actions (CI) &bull; Nix</td>
</tr>
</table>

## Featured Creators

| Creator | Platform | Category | Status |
|:--------|:---------|:---------|:-------|
| Clavicular | Kick | Streaming | Live |
| MrBeast | YouTube | Entertainment | Live |
| Adin Ross | Kick | Streaming | Live |
| JasonTheWeen | YouTube | Content | Live |
| Kai Cenat | Twitch | Streaming | Live |
| IShowSpeed | YouTube | Entertainment | Live |
| Pokimane | Twitch | Gaming | Coming Soon |
| xQc | Twitch | Streaming | Coming Soon |
| Valkyrae | YouTube | Gaming | Coming Soon |
| Dream | YouTube | Gaming | Coming Soon |

## Architecture

```
creatorrise/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── ui/          # shadcn/ui primitives
│   │   │   ├── navbar.tsx   # Navigation with wallet connect
│   │   │   ├── invest-dialog.tsx  # Solana investment flow
│   │   │   └── wallet-provider.tsx # Phantom wallet context
│   │   ├── pages/           # Route pages
│   │   │   ├── home.tsx     # Landing page
│   │   │   ├── explore.tsx  # Creator marketplace
│   │   │   ├── creator-detail.tsx # Creator profile + invest
│   │   │   └── trending.tsx # Top gainers
│   │   └── lib/             # Utilities & query client
│   └── public/              # Static assets & creator images
├── server/                  # Express backend
│   ├── routes.ts            # API endpoints
│   ├── storage.ts           # Database CRUD layer
│   ├── seed.ts              # Creator seed data
│   ├── db.ts                # Drizzle + PostgreSQL connection
│   └── github.ts            # GitHub integration
├── shared/
│   └── schema.ts            # Drizzle models & Zod schemas
└── package.json
```

## Getting Started

### Prerequisites

- **Node.js** 18+
- **PostgreSQL** database
- **Phantom Wallet** browser extension (for investing)

### Installation

```bash
# Clone the repository
git clone https://github.com/CreatorRIse/CreatorRise.git
cd CreatorRise

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your DATABASE_URL and SESSION_SECRET

# Push database schema
npm run db:push

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5000`.

## API Reference

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `GET` | `/api/creators` | List all creators |
| `GET` | `/api/creators/:id` | Get creator details |
| `GET` | `/api/creators/:id/price-history` | Get price history for charts |
| `GET` | `/api/creators/:id/investments` | Get investments for a creator |
| `POST` | `/api/investments` | Create a new investment |
| `GET` | `/api/investments` | List all investments |

## How It Works

1. **Browse** the marketplace to discover creators across YouTube, Kick, and Twitch
2. **Analyze** real-time price charts, market cap, and performance metrics
3. **Connect** your Phantom wallet with one click
4. **Invest** SOL in creator shares — transactions are signed and settled on Solana mainnet
5. **Track** your portfolio and watch creator prices move in real time

## Environment Variables

| Variable | Required | Description |
|:---------|:---------|:------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | Session encryption key |

## Contributing

Contributions are welcome! Please read the [Contributing Guidelines](CONTRIBUTING.md) before submitting a pull request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for details.

## Disclaimer

CreatorRise is a concept platform for demonstration purposes. Creator share prices are simulated. This is not financial advice. Always do your own research before making any investment decisions.

---

<div align="center">

**Built with Solana**

[Website](https://creatorrise.replit.app) &bull; [Twitter](https://x.com/CreatorRise_) &bull; [GitHub](https://github.com/CreatorRIse/CreatorRise)

</div>
