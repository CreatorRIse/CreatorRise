import { storage } from "./storage";
import { db } from "./db";
import { creators, predictions } from "@shared/schema";

const creatorData = [
  {
    name: "Clavicular",
    handle: "@clavicular",
    platform: "Kick",
    category: "Streaming",
    description: "Rising streaming star known for electrifying gameplay and engaging community interactions. From unknown to trending in record time.",
    imageUrl: "/images/creator-clavicular.png",
    price: 12.45,
    change24h: 24.5,
    change7d: 45.2,
    marketCap: 1245000,
    totalShares: 100000,
    availableShares: 87500,
    followers: 850000,
    subscribers: 420000,
    monthlyViews: 15000000,
    featured: true,
    comingSoon: false,
    trending: true,
  },
  {
    name: "MrBeast",
    handle: "@MrBeast",
    platform: "YouTube",
    category: "Entertainment",
    description: "The king of YouTube philanthropy and viral challenges. Record-breaking subscriber counts and revolutionary content formats.",
    imageUrl: "/images/creator-mrbeast.png",
    price: 245.80,
    change24h: 3.2,
    change7d: 8.5,
    marketCap: 24580000,
    totalShares: 100000,
    availableShares: 45000,
    followers: 320000000,
    subscribers: 245000000,
    monthlyViews: 800000000,
    featured: true,
    comingSoon: false,
    trending: false,
  },
  {
    name: "Adin Ross",
    handle: "@adinross",
    platform: "Kick",
    category: "Streaming",
    description: "Top-tier streamer blending gaming, IRL content, and celebrity collaborations. Known for unpredictable and viral moments.",
    imageUrl: "/images/creator-adinross.png",
    price: 78.30,
    change24h: -2.1,
    change7d: 5.8,
    marketCap: 7830000,
    totalShares: 100000,
    availableShares: 62000,
    followers: 18000000,
    subscribers: 7200000,
    monthlyViews: 120000000,
    featured: true,
    comingSoon: false,
    trending: false,
  },
  {
    name: "JasonTheWeen",
    handle: "@JasonTheWeen",
    platform: "YouTube",
    category: "Content",
    description: "Hilarious content creator bringing laughter to millions with unique comedy skits and reaction content.",
    imageUrl: "/images/creator-jasontheween.png",
    price: 34.15,
    change24h: 12.8,
    change7d: 22.4,
    marketCap: 3415000,
    totalShares: 100000,
    availableShares: 78000,
    followers: 5500000,
    subscribers: 3800000,
    monthlyViews: 45000000,
    featured: true,
    comingSoon: false,
    trending: true,
  },
  {
    name: "Kai Cenat",
    handle: "@KaiCenat",
    platform: "Twitch",
    category: "Streaming",
    description: "Record-breaking Twitch streamer with the most subscribers in platform history. Master of marathon streams and cultural moments.",
    imageUrl: "/images/creator-ishowspeed.png",
    price: 156.90,
    change24h: 8.7,
    change7d: 15.3,
    marketCap: 15690000,
    totalShares: 100000,
    availableShares: 52000,
    followers: 25000000,
    subscribers: 12000000,
    monthlyViews: 200000000,
    featured: true,
    comingSoon: false,
    trending: true,
  },
  {
    name: "IShowSpeed",
    handle: "@IShowSpeed",
    platform: "YouTube",
    category: "Entertainment",
    description: "Explosive energy meets global entertainment. From gaming to world tours, Speed has become one of the most recognized creators on the planet.",
    imageUrl: "/images/creator-kaicenat.png",
    price: 98.45,
    change24h: 5.4,
    change7d: 12.1,
    marketCap: 9845000,
    totalShares: 100000,
    availableShares: 58000,
    followers: 35000000,
    subscribers: 28000000,
    monthlyViews: 350000000,
    featured: true,
    comingSoon: false,
    trending: true,
  },
  {
    name: "Pokimane",
    handle: "@pokimanelol",
    platform: "Twitch",
    category: "Gaming",
    description: "One of the most influential female creators in gaming and streaming.",
    imageUrl: "",
    price: 0,
    change24h: 0,
    change7d: 0,
    marketCap: 0,
    totalShares: 0,
    availableShares: 0,
    followers: 0,
    subscribers: 0,
    monthlyViews: 0,
    featured: false,
    comingSoon: true,
    trending: false,
  },
  {
    name: "xQc",
    handle: "@xQc",
    platform: "Twitch",
    category: "Streaming",
    description: "Former Overwatch pro turned top streamer with millions of dedicated fans.",
    imageUrl: "",
    price: 0,
    change24h: 0,
    change7d: 0,
    marketCap: 0,
    totalShares: 0,
    availableShares: 0,
    followers: 0,
    subscribers: 0,
    monthlyViews: 0,
    featured: false,
    comingSoon: true,
    trending: false,
  },
  {
    name: "Valkyrae",
    handle: "@Valkyrae",
    platform: "YouTube",
    category: "Gaming",
    description: "YouTube Gaming star and content creator with a passionate community.",
    imageUrl: "",
    price: 0,
    change24h: 0,
    change7d: 0,
    marketCap: 0,
    totalShares: 0,
    availableShares: 0,
    followers: 0,
    subscribers: 0,
    monthlyViews: 0,
    featured: false,
    comingSoon: true,
    trending: false,
  },
  {
    name: "Dream",
    handle: "@Dream",
    platform: "YouTube",
    category: "Gaming",
    description: "Minecraft sensation with record-breaking video views and devoted fanbase.",
    imageUrl: "",
    price: 0,
    change24h: 0,
    change7d: 0,
    marketCap: 0,
    totalShares: 0,
    availableShares: 0,
    followers: 0,
    subscribers: 0,
    monthlyViews: 0,
    featured: false,
    comingSoon: true,
    trending: false,
  },
];

function generatePriceHistory(currentPrice: number, change24h: number, creatorId: string) {
  const points = 30;
  const history: { creatorId: string; price: number }[] = [];
  const startPrice = currentPrice / (1 + change24h / 100 * 1.5);

  for (let i = 0; i < points; i++) {
    const progress = i / (points - 1);
    const noise = (Math.random() - 0.5) * currentPrice * 0.04;
    const price = parseFloat((startPrice + (currentPrice - startPrice) * progress + noise).toFixed(2));
    history.push({ creatorId, price: Math.max(0.01, price) });
  }
  history[history.length - 1].price = currentPrice;
  return history;
}

export async function seedDatabase() {
  const existing = await db.select().from(creators).limit(1);
  if (existing.length === 0) {
    console.log("Seeding database with creators...");

    for (const data of creatorData) {
      const creator = await storage.createCreator(data);

      if (!data.comingSoon) {
        const historyEntries = generatePriceHistory(data.price, data.change24h, creator.id);
        for (const entry of historyEntries) {
          await storage.createPriceHistory(entry);
        }
      }
    }
  }

  const predictionData: Record<string, { question: string; deadline: string; yesVotes: number; noVotes: number }> = {
    "Adin Ross": {
      question: "Will Adin Ross relapse back on Lean by the end of 2026?",
      deadline: "Dec 31, 2026",
      yesVotes: 0,
      noVotes: 0,
    },
    "Kai Cenat": {
      question: "Will Kai Cenat return to streaming by 2026?",
      deadline: "Dec 31, 2026",
      yesVotes: 0,
      noVotes: 0,
    },
    "MrBeast": {
      question: "Will MrBeast reach $100 billion net worth by 2027?",
      deadline: "Dec 31, 2027",
      yesVotes: 0,
      noVotes: 0,
    },
    "Clavicular": {
      question: "Will Clavicular get frame mogged by someone else?",
      deadline: "Dec 31, 2026",
      yesVotes: 0,
      noVotes: 0,
    },
    "IShowSpeed": {
      question: "Will IShowSpeed announce a new world tour by 2027?",
      deadline: "Dec 31, 2027",
      yesVotes: 0,
      noVotes: 0,
    },
    "JasonTheWeen": {
      question: "Will JasonTheWeen get back together with Sakura by June?",
      deadline: "Jun 30, 2026",
      yesVotes: 0,
      noVotes: 0,
    },
  };

  const allCreators = await storage.getAllCreators();
  const existingPredictions = await db.select().from(predictions).limit(1);
  if (existingPredictions.length === 0) {
    for (const creator of allCreators) {
      const pred = predictionData[creator.name];
      if (pred) {
        await storage.createPrediction({
          creatorId: creator.id,
          question: pred.question,
          deadline: pred.deadline,
          yesVotes: pred.yesVotes,
          noVotes: pred.noVotes,
        });
      }
    }
    console.log("Predictions seeded successfully!");
  }

  console.log("Database seeded successfully!");
}
