import { eq, sql } from "drizzle-orm";
import { db } from "./db";
import {
  creators,
  investments,
  priceHistory,
  predictions,
  type Creator,
  type InsertCreator,
  type Investment,
  type InsertInvestment,
  type PriceHistory,
  type InsertPriceHistory,
  type Prediction,
  type InsertPrediction,
} from "@shared/schema";

export interface IStorage {
  getAllCreators(): Promise<Creator[]>;
  getCreator(id: string): Promise<Creator | undefined>;
  createCreator(creator: InsertCreator): Promise<Creator>;
  updateCreator(id: string, updates: Partial<InsertCreator>): Promise<Creator | undefined>;
  getInvestmentsByCreator(creatorId: string): Promise<Investment[]>;
  getAllInvestments(): Promise<Investment[]>;
  createInvestment(investment: InsertInvestment): Promise<Investment>;
  getPriceHistory(creatorId: string): Promise<PriceHistory[]>;
  createPriceHistory(entry: InsertPriceHistory): Promise<PriceHistory>;
  getPredictionsByCreator(creatorId: string): Promise<Prediction[]>;
  createPrediction(prediction: InsertPrediction): Promise<Prediction>;
  votePrediction(id: string, vote: "yes" | "no"): Promise<Prediction | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getAllCreators(): Promise<Creator[]> {
    return db.select().from(creators);
  }

  async getCreator(id: string): Promise<Creator | undefined> {
    const [creator] = await db.select().from(creators).where(eq(creators.id, id));
    return creator;
  }

  async createCreator(creator: InsertCreator): Promise<Creator> {
    const [created] = await db.insert(creators).values(creator).returning();
    return created;
  }

  async updateCreator(id: string, updates: Partial<InsertCreator>): Promise<Creator | undefined> {
    const [updated] = await db.update(creators).set(updates).where(eq(creators.id, id)).returning();
    return updated;
  }

  async getInvestmentsByCreator(creatorId: string): Promise<Investment[]> {
    return db.select().from(investments).where(eq(investments.creatorId, creatorId));
  }

  async getAllInvestments(): Promise<Investment[]> {
    return db.select().from(investments);
  }

  async createInvestment(investment: InsertInvestment): Promise<Investment> {
    const [created] = await db.insert(investments).values(investment).returning();
    return created;
  }

  async getPriceHistory(creatorId: string): Promise<PriceHistory[]> {
    return db.select().from(priceHistory).where(eq(priceHistory.creatorId, creatorId)).orderBy(priceHistory.timestamp);
  }

  async createPriceHistory(entry: InsertPriceHistory): Promise<PriceHistory> {
    const [created] = await db.insert(priceHistory).values(entry).returning();
    return created;
  }
  async getPredictionsByCreator(creatorId: string): Promise<Prediction[]> {
    return db.select().from(predictions).where(eq(predictions.creatorId, creatorId));
  }

  async createPrediction(prediction: InsertPrediction): Promise<Prediction> {
    const [created] = await db.insert(predictions).values(prediction).returning();
    return created;
  }

  async votePrediction(id: string, vote: "yes" | "no"): Promise<Prediction | undefined> {
    const updates = vote === "yes"
      ? { yesVotes: sql`${predictions.yesVotes} + 1` }
      : { noVotes: sql`${predictions.noVotes} + 1` };

    const [updated] = await db.update(predictions).set(updates).where(eq(predictions.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
