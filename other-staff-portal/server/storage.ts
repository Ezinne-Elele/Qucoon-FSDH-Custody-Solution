import { 
  type User, 
  type InsertUser,
  type Client,
  type InsertClient,
  type Instrument,
  type InsertInstrument,
  type Trade,
  type InsertTrade,
  type CorporateAction,
  type InsertCorporateAction,
  type Exception,
  type InsertException,
  type AuditLog,
  type InsertAuditLog,
  users,
  clients,
  instruments,
  trades,
  corporateActions,
  exceptions,
  auditLogs,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Clients
  getClients(): Promise<Client[]>;
  getClient(id: string): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: Partial<InsertClient>): Promise<Client>;
  
  // Instruments
  getInstruments(): Promise<Instrument[]>;
  getInstrument(id: string): Promise<Instrument | undefined>;
  getInstrumentByIsin(isin: string): Promise<Instrument | undefined>;
  createInstrument(instrument: InsertInstrument): Promise<Instrument>;
  
  // Trades
  getTrades(limit?: number): Promise<Trade[]>;
  getTrade(id: string): Promise<Trade | undefined>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTradeStatus(id: string, status: string, metadata?: any): Promise<Trade>;
  
  // Corporate Actions
  getCorporateActions(): Promise<CorporateAction[]>;
  getCorporateAction(id: string): Promise<CorporateAction | undefined>;
  createCorporateAction(action: InsertCorporateAction): Promise<CorporateAction>;
  
  // Exceptions
  getExceptions(): Promise<Exception[]>;
  createException(exception: InsertException): Promise<Exception>;
  
  // Audit Logs
  getAuditLogs(limit?: number): Promise<AuditLog[]>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  
  // Dashboard Stats
  getDashboardStats(): Promise<{
    totalAssets: number;
    pendingTrades: number;
    settlementRate: number;
    activeAlerts: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // ========== USERS ==========
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // ========== CLIENTS ==========
  async getClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(desc(clients.createdAt));
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client || undefined;
  }

  async createClient(insertClient: InsertClient): Promise<Client> {
    const [client] = await db.insert(clients).values(insertClient).returning();
    return client;
  }

  async updateClient(id: string, updates: Partial<InsertClient>): Promise<Client> {
    const [client] = await db
      .update(clients)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();
    return client;
  }

  // ========== INSTRUMENTS ==========
  async getInstruments(): Promise<Instrument[]> {
    return await db.select().from(instruments).orderBy(desc(instruments.createdAt));
  }

  async getInstrument(id: string): Promise<Instrument | undefined> {
    const [instrument] = await db.select().from(instruments).where(eq(instruments.id, id));
    return instrument || undefined;
  }

  async getInstrumentByIsin(isin: string): Promise<Instrument | undefined> {
    const [instrument] = await db.select().from(instruments).where(eq(instruments.isin, isin));
    return instrument || undefined;
  }

  async createInstrument(insertInstrument: InsertInstrument): Promise<Instrument> {
    const [instrument] = await db.insert(instruments).values(insertInstrument).returning();
    return instrument;
  }

  // ========== TRADES ==========
  async getTrades(limit = 100): Promise<Trade[]> {
    return await db.select().from(trades).orderBy(desc(trades.createdAt)).limit(limit);
  }

  async getTrade(id: string): Promise<Trade | undefined> {
    const [trade] = await db.select().from(trades).where(eq(trades.id, id));
    return trade || undefined;
  }

  async createTrade(insertTrade: InsertTrade): Promise<Trade> {
    const [trade] = await db.insert(trades).values(insertTrade).returning();
    return trade;
  }

  async updateTradeStatus(id: string, status: string, metadata?: any): Promise<Trade> {
    const updates: any = { status, updatedAt: new Date() };
    
    if (status === 'Validated') {
      updates.validatedAt = new Date();
      updates.validatedBy = metadata?.validatedBy;
    } else if (status === 'Settled') {
      updates.settledAt = new Date();
    } else if (status === 'Failed') {
      updates.failureReason = metadata?.failureReason;
    }

    const [trade] = await db
      .update(trades)
      .set(updates)
      .where(eq(trades.id, id))
      .returning();
    return trade;
  }

  // ========== CORPORATE ACTIONS ==========
  async getCorporateActions(): Promise<CorporateAction[]> {
    return await db.select().from(corporateActions).orderBy(desc(corporateActions.createdAt));
  }

  async getCorporateAction(id: string): Promise<CorporateAction | undefined> {
    const [action] = await db.select().from(corporateActions).where(eq(corporateActions.id, id));
    return action || undefined;
  }

  async createCorporateAction(insertAction: InsertCorporateAction): Promise<CorporateAction> {
    const [action] = await db.insert(corporateActions).values(insertAction).returning();
    return action;
  }

  // ========== EXCEPTIONS ==========
  async getExceptions(): Promise<Exception[]> {
    return await db.select().from(exceptions).orderBy(desc(exceptions.createdAt));
  }

  async createException(insertException: InsertException): Promise<Exception> {
    const [exception] = await db.insert(exceptions).values(insertException).returning();
    return exception;
  }

  // ========== AUDIT LOGS ==========
  async getAuditLogs(limit = 100): Promise<AuditLog[]> {
    return await db.select().from(auditLogs).orderBy(desc(auditLogs.timestamp)).limit(limit);
  }

  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db.insert(auditLogs).values(insertLog).returning();
    return log;
  }

  // ========== DASHBOARD STATS ==========
  async getDashboardStats(): Promise<{
    totalAssets: number;
    pendingTrades: number;
    settlementRate: number;
    activeAlerts: number;
  }> {
    // Total Assets from all clients
    const clientStats = await db
      .select({
        totalAssets: sql<string>`COALESCE(SUM(${clients.portfolioValue}), 0)`,
      })
      .from(clients);

    // Pending trades count
    const [pendingCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(trades)
      .where(sql`${trades.status} NOT IN ('Settled', 'Failed', 'Closed')`);

    // Settlement rate calculation
    const [settlementStats] = await db
      .select({
        total: sql<number>`count(*)`,
        settled: sql<number>`count(*) FILTER (WHERE ${trades.status} = 'Settled')`,
      })
      .from(trades);

    const settlementRate = settlementStats.total > 0 
      ? (settlementStats.settled / settlementStats.total) * 100 
      : 0;

    // Active exceptions count
    const [alertCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(exceptions)
      .where(eq(exceptions.status, 'Open'));

    return {
      totalAssets: parseFloat(clientStats[0].totalAssets),
      pendingTrades: pendingCount.count,
      settlementRate: parseFloat(settlementRate.toFixed(1)),
      activeAlerts: alertCount.count,
    };
  }
}

export const storage = new DatabaseStorage();
