import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertInvestmentSchema, insertPredictionSchema } from "@shared/schema";
import { getUncachableGitHubClient } from "./github";
import * as fs from "fs";
import * as path from "path";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/creators", async (_req, res) => {
    try {
      const creators = await storage.getAllCreators();
      res.json(creators);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch creators" });
    }
  });

  app.get("/api/creators/:id", async (req, res) => {
    try {
      const creator = await storage.getCreator(req.params.id);
      if (!creator) {
        return res.status(404).json({ message: "Creator not found" });
      }
      res.json(creator);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch creator" });
    }
  });

  app.get("/api/creators/:id/price-history", async (req, res) => {
    try {
      const history = await storage.getPriceHistory(req.params.id);
      res.json(history);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch price history" });
    }
  });

  app.get("/api/creators/:id/investments", async (req, res) => {
    try {
      const invs = await storage.getInvestmentsByCreator(req.params.id);
      res.json(invs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch investments" });
    }
  });

  app.post("/api/investments", async (req, res) => {
    try {
      const parsed = insertInvestmentSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid investment data" });
      }

      if (parsed.data.shares <= 0 || parsed.data.pricePerShare <= 0) {
        return res.status(400).json({ message: "Shares and price must be positive" });
      }

      const creator = await storage.getCreator(parsed.data.creatorId);
      if (!creator) {
        return res.status(404).json({ message: "Creator not found" });
      }

      if (parsed.data.shares > creator.availableShares) {
        return res.status(400).json({ message: "Not enough shares available" });
      }

      const investment = await storage.createInvestment(parsed.data);

      await storage.updateCreator(creator.id, {
        availableShares: creator.availableShares - parsed.data.shares,
        price: creator.price * (1 + parsed.data.shares * 0.001),
      });

      res.json(investment);
    } catch (error) {
      res.status(500).json({ message: "Failed to create investment" });
    }
  });

  app.get("/api/investments", async (_req, res) => {
    try {
      const invs = await storage.getAllInvestments();
      res.json(invs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch investments" });
    }
  });

  app.get("/api/creators/:id/predictions", async (req, res) => {
    try {
      const preds = await storage.getPredictionsByCreator(req.params.id);
      res.json(preds);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch predictions" });
    }
  });

  app.post("/api/predictions/:id/vote", async (req, res) => {
    try {
      const { vote } = req.body;
      if (vote !== "yes" && vote !== "no") {
        return res.status(400).json({ message: "Vote must be 'yes' or 'no'" });
      }

      const updated = await storage.votePrediction(req.params.id, vote);
      if (!updated) {
        return res.status(404).json({ message: "Prediction not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to vote on prediction" });
    }
  });

  app.get("/api/github/repo", async (_req, res) => {
    try {
      const octokit = await getUncachableGitHubClient();
      const { data: user } = await octokit.users.getAuthenticated();
      const repoName = "CreatorRise";
      
      let repoExists = false;
      try {
        await octokit.repos.get({ owner: user.login, repo: repoName });
        repoExists = true;
      } catch (e: any) {
        if (e.status !== 404) throw e;
      }

      res.json({
        repoUrl: repoExists ? `https://github.com/${user.login}/${repoName}` : null,
        owner: user.login,
        exists: repoExists,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to check GitHub repo" });
    }
  });

  app.post("/api/github/create-repo", async (_req, res) => {
    try {
      const octokit = await getUncachableGitHubClient();
      const { data: user } = await octokit.users.getAuthenticated();
      const repoName = "CreatorRise";
      const owner = user.login;

      let repo;
      let isNew = false;
      try {
        const existing = await octokit.repos.get({ owner, repo: repoName });
        repo = existing.data;
      } catch (e: any) {
        if (e.status === 404) {
          const created = await octokit.repos.createForAuthenticatedUser({
            name: repoName,
            description: "CreatorRise - Invest in your favorite creators like stocks. Powered by Solana.",
            homepage: "",
            private: false,
            auto_init: false,
          });
          repo = created.data;
          isNew = true;
        } else {
          throw e;
        }
      }

      const projectRoot = process.cwd();
      const filesToPush = getProjectFiles(projectRoot);

      let isEmpty = false;
      try {
        await octokit.git.getRef({ owner, repo: repoName, ref: "heads/main" });
      } catch {
        try {
          await octokit.git.getRef({ owner, repo: repoName, ref: "heads/master" });
        } catch {
          isEmpty = true;
        }
      }

      if (isEmpty) {
        const readmeContent = generateReadme();
        await octokit.repos.createOrUpdateFileContents({
          owner,
          repo: repoName,
          path: "README.md",
          message: "Initialize repository",
          content: Buffer.from(readmeContent).toString("base64"),
        });
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const treeItems: Array<{ path: string; mode: "100644"; type: "blob"; sha: string }> = [];

      for (const filePath of filesToPush) {
        const fullPath = path.join(projectRoot, filePath);
        const contentBuffer = fs.readFileSync(fullPath);
        const isText = isTextFile(filePath);
        
        const { data: blob } = await octokit.git.createBlob({
          owner,
          repo: repoName,
          content: contentBuffer.toString(isText ? "utf-8" : "base64"),
          encoding: isText ? "utf-8" : "base64",
        });

        treeItems.push({
          path: filePath,
          mode: "100644",
          type: "blob",
          sha: blob.sha,
        });
      }

      let parentSha: string | undefined;
      try {
        const { data: ref } = await octokit.git.getRef({ owner, repo: repoName, ref: "heads/main" });
        parentSha = ref.object.sha;
      } catch {
        try {
          const { data: ref } = await octokit.git.getRef({ owner, repo: repoName, ref: "heads/master" });
          parentSha = ref.object.sha;
        } catch {}
      }

      const { data: tree } = await octokit.git.createTree({
        owner,
        repo: repoName,
        tree: treeItems,
      });

      const { data: commit } = await octokit.git.createCommit({
        owner,
        repo: repoName,
        message: isNew || isEmpty ? "CreatorRise - Full platform code" : "Update CreatorRise platform",
        tree: tree.sha,
        parents: parentSha ? [parentSha] : [],
      });

      try {
        await octokit.git.updateRef({
          owner,
          repo: repoName,
          ref: "heads/main",
          sha: commit.sha,
          force: true,
        });
      } catch {
        try {
          await octokit.git.createRef({
            owner,
            repo: repoName,
            ref: "refs/heads/main",
            sha: commit.sha,
          });
        } catch {}
      }

      res.json({
        success: true,
        repoUrl: repo.html_url,
        filesCount: filesToPush.length,
      });
    } catch (error: any) {
      console.error("GitHub repo creation error:", error);
      res.status(500).json({ message: error.message || "Failed to create GitHub repo" });
    }
  });

  return httpServer;
}

function isTextFile(filePath: string): boolean {
  const textExts = [".ts", ".tsx", ".js", ".jsx", ".json", ".css", ".html", ".md", ".svg", ".txt", ".yml", ".yaml"];
  return textExts.some(ext => filePath.endsWith(ext));
}

function getProjectFiles(projectRoot: string): string[] {
  const files: string[] = [];
  const ignoreDirs = ["node_modules", ".git", ".local", ".cache", ".upm", "attached_assets", "dist", ".config", "snippets"];
  const ignoreFiles = ["package-lock.json", ".replit", "replit.nix", ".replit.nix"];

  function walk(dir: string, relativePath: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        if (!ignoreDirs.includes(entry.name) && !entry.name.startsWith(".")) {
          walk(fullPath, relPath);
        }
      } else {
        if (!ignoreFiles.includes(entry.name) && !entry.name.startsWith(".")) {
          files.push(relPath);
        }
      }
    }
  }

  walk(projectRoot, "");

  const generatedFiles: Record<string, () => string> = {
    "README.md": generateReadme,
    "LICENSE": generateLicense,
    "CONTRIBUTING.md": generateContributing,
    ".gitignore": generateGitignore,
  };

  for (const [fileName, generator] of Object.entries(generatedFiles)) {
    const filePath = path.join(projectRoot, fileName);
    fs.writeFileSync(filePath, generator());
    if (!files.includes(fileName)) {
      files.push(fileName);
    }
  }

  const envExample = `DATABASE_URL=postgresql://user:password@localhost:5432/creatorrise\nSESSION_SECRET=your-secret-key-here\n`;
  fs.writeFileSync(path.join(projectRoot, ".env.example"), envExample);
  if (!files.includes(".env.example")) {
    files.push(".env.example");
  }

  return files;
}

function generateReadme(): string {
  return `<div align="center">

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

\`\`\`
creatorrise/
\u251C\u2500\u2500 client/                  # React frontend
\u2502   \u251C\u2500\u2500 src/
\u2502   \u2502   \u251C\u2500\u2500 components/      # Reusable UI components
\u2502   \u2502   \u2502   \u251C\u2500\u2500 ui/          # shadcn/ui primitives
\u2502   \u2502   \u2502   \u251C\u2500\u2500 navbar.tsx   # Navigation with wallet connect
\u2502   \u2502   \u2502   \u251C\u2500\u2500 invest-dialog.tsx  # Solana investment flow
\u2502   \u2502   \u2502   \u2514\u2500\u2500 wallet-provider.tsx # Phantom wallet context
\u2502   \u2502   \u251C\u2500\u2500 pages/           # Route pages
\u2502   \u2502   \u2502   \u251C\u2500\u2500 home.tsx     # Landing page
\u2502   \u2502   \u2502   \u251C\u2500\u2500 explore.tsx  # Creator marketplace
\u2502   \u2502   \u2502   \u251C\u2500\u2500 creator-detail.tsx # Creator profile + invest
\u2502   \u2502   \u2502   \u2514\u2500\u2500 trending.tsx # Top gainers
\u2502   \u2502   \u2514\u2500\u2500 lib/             # Utilities & query client
\u2502   \u2514\u2500\u2500 public/              # Static assets & creator images
\u251C\u2500\u2500 server/                  # Express backend
\u2502   \u251C\u2500\u2500 routes.ts            # API endpoints
\u2502   \u251C\u2500\u2500 storage.ts           # Database CRUD layer
\u2502   \u251C\u2500\u2500 seed.ts              # Creator seed data
\u2502   \u251C\u2500\u2500 db.ts                # Drizzle + PostgreSQL connection
\u2502   \u2514\u2500\u2500 github.ts            # GitHub integration
\u251C\u2500\u2500 shared/
\u2502   \u2514\u2500\u2500 schema.ts            # Drizzle models & Zod schemas
\u2514\u2500\u2500 package.json
\`\`\`

## Getting Started

### Prerequisites

- **Node.js** 18+
- **PostgreSQL** database
- **Phantom Wallet** browser extension (for investing)

### Installation

\`\`\`bash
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
\`\`\`

The app will be available at \`http://localhost:5000\`.

## API Reference

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| \`GET\` | \`/api/creators\` | List all creators |
| \`GET\` | \`/api/creators/:id\` | Get creator details |
| \`GET\` | \`/api/creators/:id/price-history\` | Get price history for charts |
| \`GET\` | \`/api/creators/:id/investments\` | Get investments for a creator |
| \`POST\` | \`/api/investments\` | Create a new investment |
| \`GET\` | \`/api/investments\` | List all investments |

## How It Works

1. **Browse** the marketplace to discover creators across YouTube, Kick, and Twitch
2. **Analyze** real-time price charts, market cap, and performance metrics
3. **Connect** your Phantom wallet with one click
4. **Invest** SOL in creator shares \u2014 transactions are signed and settled on Solana mainnet
5. **Track** your portfolio and watch creator prices move in real time

## Environment Variables

| Variable | Required | Description |
|:---------|:---------|:------------|
| \`DATABASE_URL\` | Yes | PostgreSQL connection string |
| \`SESSION_SECRET\` | Yes | Session encryption key |

## Contributing

Contributions are welcome! Please read the [Contributing Guidelines](CONTRIBUTING.md) before submitting a pull request.

1. Fork the repository
2. Create your feature branch (\`git checkout -b feature/amazing-feature\`)
3. Commit your changes (\`git commit -m 'Add amazing feature'\`)
4. Push to the branch (\`git push origin feature/amazing-feature\`)
5. Open a Pull Request

## License

Distributed under the MIT License. See [\`LICENSE\`](LICENSE) for details.

## Disclaimer

CreatorRise is a concept platform for demonstration purposes. Creator share prices are simulated. This is not financial advice. Always do your own research before making any investment decisions.

---

<div align="center">

**Built with Solana**

[Website](https://creatorrise.replit.app) &bull; [Twitter](https://x.com/CreatorRise_) &bull; [GitHub](https://github.com/CreatorRIse/CreatorRise)

</div>
`;
}

function generateLicense(): string {
  const year = new Date().getFullYear();
  return `MIT License

Copyright (c) ${year} CreatorRise

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
}

function generateContributing(): string {
  const bt = "`";
  const codeBlock = "```";
  return [
    "# Contributing to CreatorRise",
    "",
    "Thank you for your interest in contributing to CreatorRise! This document provides guidelines and instructions for contributing.",
    "",
    "## Code of Conduct",
    "",
    "By participating in this project, you agree to maintain a respectful and inclusive environment for everyone.",
    "",
    "## How to Contribute",
    "",
    "### Reporting Bugs",
    "",
    "1. Check the [Issues](https://github.com/CreatorRIse/CreatorRise/issues) page to see if the bug has already been reported",
    "2. If not, create a new issue with:",
    "   - A clear, descriptive title",
    "   - Steps to reproduce the behavior",
    "   - Expected vs actual behavior",
    "   - Screenshots if applicable",
    "   - Your environment (OS, browser, Node.js version)",
    "",
    "### Suggesting Features",
    "",
    "1. Check existing issues and discussions for similar suggestions",
    `2. Open a new issue with the ${bt}feature request${bt} label`,
    "3. Describe the feature and why it would be valuable",
    "",
    "### Pull Requests",
    "",
    `1. Fork the repository and create your branch from ${bt}main${bt}`,
    `2. Install dependencies with ${bt}npm install${bt}`,
    "3. Make your changes following the code style below",
    "4. Test your changes thoroughly",
    "5. Update documentation if needed",
    "6. Submit a pull request with a clear description",
    "",
    "## Development Setup",
    "",
    `${codeBlock}bash`,
    "# Clone your fork",
    "git clone https://github.com/YOUR_USERNAME/CreatorRise.git",
    "cd CreatorRise",
    "",
    "# Install dependencies",
    "npm install",
    "",
    "# Set up your environment",
    "cp .env.example .env",
    "",
    "# Start development",
    "npm run dev",
    codeBlock,
    "",
    "## Code Style",
    "",
    "- **TypeScript** for all source files",
    "- **Functional components** with hooks in React",
    "- **Tailwind CSS** for styling (no inline styles)",
    "- **Descriptive variable names** over abbreviations",
    "- **Small, focused commits** with clear messages",
    "",
    "## Project Structure",
    "",
    `- ${bt}client/src/pages/${bt} \u2014 Route-level page components`,
    `- ${bt}client/src/components/${bt} \u2014 Reusable UI components`,
    `- ${bt}server/${bt} \u2014 Express API routes and database logic`,
    `- ${bt}shared/${bt} \u2014 Shared types and schemas`,
    "",
    "## Questions?",
    "",
    "Feel free to open an issue or reach out on [Twitter/X](https://x.com/CreatorRise_).",
    "",
  ].join("\n");
}

function generateGitignore(): string {
  return [
    "# Dependencies",
    "node_modules/",
    "",
    "# Build output",
    "dist/",
    "build/",
    "",
    "# Environment",
    ".env",
    ".env.local",
    ".env.production",
    "",
    "# IDE",
    ".vscode/",
    ".idea/",
    "*.swp",
    "*.swo",
    "",
    "# OS",
    ".DS_Store",
    "Thumbs.db",
    "",
    "# Cache",
    ".cache/",
    "*.tsbuildinfo",
    "",
    "# Logs",
    "*.log",
    "npm-debug.log*",
    "",
    "# Replit",
    ".replit",
    "replit.nix",
    ".upm/",
    ".config/",
    "",
  ].join("\n");
}
