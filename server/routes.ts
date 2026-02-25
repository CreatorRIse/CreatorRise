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

  const readmePath = path.join(projectRoot, "README.md");
  if (!fs.existsSync(readmePath)) {
    fs.writeFileSync(readmePath, generateReadme());
    files.push("README.md");
  } else if (!files.includes("README.md")) {
    files.push("README.md");
  }

  const gitignorePath = path.join(projectRoot, ".gitignore");
  if (!fs.existsSync(gitignorePath)) {
    fs.writeFileSync(gitignorePath, "node_modules/\ndist/\n.cache/\n.env\n");
    files.push(".gitignore");
  }

  return files;
}

function generateReadme(): string {
  return `# CreatorRise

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

\`\`\`bash
# Install dependencies
npm install

# Set up your PostgreSQL database
# Add DATABASE_URL to your environment

# Push database schema
npm run db:push

# Start development server
npm run dev
\`\`\`

## How It Works

1. **Browse** creators on the Explore or Trending pages
2. **Connect** your Phantom wallet
3. **Invest** SOL in creator shares
4. **Track** your investments and watch creator prices move

## Environment Variables

| Variable | Description |
|----------|-------------|
| \`DATABASE_URL\` | PostgreSQL connection string |
| \`SESSION_SECRET\` | Session encryption key |

## License

MIT
`;
}
