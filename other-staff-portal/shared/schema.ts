import { sql } from "drizzle-orm";
import { pgTable, text, integer, decimal, timestamp, boolean, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ============================================
// USERS (Authentication - keep existing)
// ============================================

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// ============================================
// CLIENTS & ACCOUNT MANAGEMENT (Ref 6.1.7)
// ============================================

export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientCode: varchar("client_code", { length: 50 }).notNull().unique(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  kycStatus: varchar("kyc_status", { length: 20 }).notNull().default("Pending"),
  accountStatus: varchar("account_status", { length: 20 }).notNull().default("Active"),
  portfolioValue: decimal("portfolio_value", { precision: 18, scale: 2 }).notNull().default("0"),
  cashBalance: decimal("cash_balance", { precision: 18, scale: 2 }).notNull().default("0"),
  kycData: jsonb("kyc_data"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertClientSchema = createInsertSchema(clients).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});
export type InsertClient = z.infer<typeof insertClientSchema>;
export type Client = typeof clients.$inferSelect;

// ============================================
// INSTRUMENTS (Ref 6.1.2)
// ============================================

export const instruments = pgTable("instruments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  isin: varchar("isin", { length: 12 }).notNull().unique(),
  ticker: varchar("ticker", { length: 20 }),
  name: text("name").notNull(),
  assetClass: varchar("asset_class", { length: 30 }).notNull(),
  market: varchar("market", { length: 50 }),
  currency: varchar("currency", { length: 3 }).notNull().default("NGN"),
  currentPrice: decimal("current_price", { precision: 18, scale: 4 }),
  priceSource: varchar("price_source", { length: 50 }),
  lastPriceUpdate: timestamp("last_price_update"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInstrumentSchema = createInsertSchema(instruments).omit({ 
  id: true, 
  createdAt: true 
});
export type InsertInstrument = z.infer<typeof insertInstrumentSchema>;
export type Instrument = typeof instruments.$inferSelect;

// ============================================
// TRADE CAPTURE & SETTLEMENT (Ref 6.1.1)
// ============================================

export const trades = pgTable("trades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tradeReference: varchar("trade_reference", { length: 50 }).notNull().unique(),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  instrumentId: varchar("instrument_id").notNull().references(() => instruments.id),
  tradeType: varchar("trade_type", { length: 10 }).notNull(),
  quantity: integer("quantity").notNull(),
  price: decimal("price", { precision: 18, scale: 4 }).notNull(),
  totalValue: decimal("total_value", { precision: 18, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("NGN"),
  counterparty: text("counterparty").notNull(),
  tradeDate: timestamp("trade_date").notNull(),
  settlementDate: timestamp("settlement_date").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("Draft"),
  validatedBy: text("validated_by"),
  validatedAt: timestamp("validated_at"),
  settledAt: timestamp("settled_at"),
  failureReason: text("failure_reason"),
  swiftMessageId: varchar("swift_message_id", { length: 100 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertTradeSchema = createInsertSchema(trades).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type Trade = typeof trades.$inferSelect;

// ============================================
// CORPORATE ACTIONS (Ref 6.1.3)
// ============================================

export const corporateActions = pgTable("corporate_actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  actionReference: varchar("action_reference", { length: 50 }).notNull().unique(),
  instrumentId: varchar("instrument_id").notNull().references(() => instruments.id),
  actionType: varchar("action_type", { length: 30 }).notNull(),
  description: text("description").notNull(),
  announcementDate: timestamp("announcement_date").notNull(),
  exDate: timestamp("ex_date").notNull(),
  recordDate: timestamp("record_date"),
  paymentDate: timestamp("payment_date"),
  status: varchar("status", { length: 20 }).notNull().default("Announced"),
  entitlementRate: decimal("entitlement_rate", { precision: 18, scale: 4 }),
  sourceSystem: varchar("source_system", { length: 50 }),
  sourceMessageId: varchar("source_message_id", { length: 100 }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCorporateActionSchema = createInsertSchema(corporateActions).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});
export type InsertCorporateAction = z.infer<typeof insertCorporateActionSchema>;
export type CorporateAction = typeof corporateActions.$inferSelect;

// ============================================
// EXCEPTIONS (Ref 6.1.6)
// ============================================

export const exceptions = pgTable("exceptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  exceptionReference: varchar("exception_reference", { length: 50 }).notNull().unique(),
  category: varchar("category", { length: 50 }).notNull(),
  severity: varchar("severity", { length: 20 }).notNull().default("Medium"),
  description: text("description").notNull(),
  relatedEntityType: varchar("related_entity_type", { length: 30 }),
  relatedEntityId: varchar("related_entity_id"),
  status: varchar("status", { length: 20 }).notNull().default("Open"),
  assignedTo: text("assigned_to"),
  slaDeadline: timestamp("sla_deadline"),
  rootCause: text("root_cause"),
  resolution: text("resolution"),
  resolvedBy: text("resolved_by"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertExceptionSchema = createInsertSchema(exceptions).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});
export type InsertException = z.infer<typeof insertExceptionSchema>;
export type Exception = typeof exceptions.$inferSelect;

// ============================================
// AUDIT LOGS (Ref 6.1.12)
// ============================================

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  userRole: text("user_role").notNull(),
  action: text("action").notNull(),
  entityType: varchar("entity_type", { length: 30 }),
  entityId: varchar("entity_id"),
  ipAddress: varchar("ip_address", { length: 45 }),
  beforeState: jsonb("before_state"),
  afterState: jsonb("after_state"),
  metadata: jsonb("metadata"),
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ 
  id: true, 
  timestamp: true 
});
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

// ============================================
// RECONCILIATIONS (Ref 6.1.5)
// ============================================

export const reconciliations = pgTable("reconciliations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reconciliationDate: timestamp("reconciliation_date").notNull(),
  reconciliationType: varchar("reconciliation_type", { length: 30 }).notNull(),
  sourceSystem: varchar("source_system", { length: 50 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("InProgress"),
  totalRecords: integer("total_records").notNull().default(0),
  matchedRecords: integer("matched_records").notNull().default(0),
  breakCount: integer("break_count").notNull().default(0),
  executedBy: text("executed_by"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertReconciliationSchema = createInsertSchema(reconciliations).omit({ 
  id: true, 
  createdAt: true 
});
export type InsertReconciliation = z.infer<typeof insertReconciliationSchema>;
export type Reconciliation = typeof reconciliations.$inferSelect;

// ============================================
// REPORTS (Ref 6.1.9)
// ============================================

export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reportName: text("report_name").notNull(),
  reportType: varchar("report_type", { length: 50 }).notNull(),
  format: varchar("format", { length: 10 }).notNull(),
  generatedBy: text("generated_by").notNull(),
  filters: jsonb("filters"),
  filePath: text("file_path"),
  fileSize: integer("file_size"),
  status: varchar("status", { length: 20 }).notNull().default("Generating"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReportSchema = createInsertSchema(reports).omit({ 
  id: true, 
  createdAt: true 
});
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;
