import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertClientSchema, 
  insertInstrumentSchema, 
  insertTradeSchema,
  insertCorporateActionSchema,
  insertAuditLogSchema,
  insertExceptionSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ========== DASHBOARD ==========
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ========== CLIENTS ==========
  app.get("/api/clients", async (req, res) => {
    try {
      const clients = await storage.getClients();
      res.json(clients);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/clients/:id", async (req, res) => {
    try {
      const client = await storage.getClient(req.params.id);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/clients", async (req, res) => {
    try {
      const data = insertClientSchema.parse(req.body);
      const client = await storage.createClient(data);
      
      // Audit log
      await storage.createAuditLog({
        userId: "system",
        userName: "System",
        userRole: "Admin",
        action: "Client Created",
        entityType: "Client",
        entityId: client.id,
        ipAddress: req.ip,
        afterState: client,
      });
      
      res.status(201).json(client);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/clients/:id", async (req, res) => {
    try {
      const before = await storage.getClient(req.params.id);
      if (!before) {
        return res.status(404).json({ error: "Client not found" });
      }

      const updates = insertClientSchema.partial().parse(req.body);
      const client = await storage.updateClient(req.params.id, updates);

      // Audit log
      await storage.createAuditLog({
        userId: "system",
        userName: "System",
        userRole: "Admin",
        action: "Client Updated",
        entityType: "Client",
        entityId: client.id,
        ipAddress: req.ip,
        beforeState: before,
        afterState: client,
      });

      res.json(client);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // ========== INSTRUMENTS ==========
  app.get("/api/instruments", async (req, res) => {
    try {
      const instruments = await storage.getInstruments();
      res.json(instruments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/instruments", async (req, res) => {
    try {
      const data = insertInstrumentSchema.parse(req.body);
      const instrument = await storage.createInstrument(data);
      res.status(201).json(instrument);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // ========== TRADES ==========
  app.get("/api/trades", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const trades = await storage.getTrades(limit);
      res.json(trades);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/trades/:id", async (req, res) => {
    try {
      const trade = await storage.getTrade(req.params.id);
      if (!trade) {
        return res.status(404).json({ error: "Trade not found" });
      }
      res.json(trade);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/trades", async (req, res) => {
    try {
      const data = insertTradeSchema.parse(req.body);
      const trade = await storage.createTrade(data);

      // Audit log
      await storage.createAuditLog({
        userId: "system",
        userName: "System",
        userRole: "Trader",
        action: "Trade Created",
        entityType: "Trade",
        entityId: trade.id,
        ipAddress: req.ip,
        afterState: trade,
      });

      res.status(201).json(trade);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/trades/:id/status", async (req, res) => {
    try {
      const { status, validatedBy, failureReason } = req.body;
      
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }

      const before = await storage.getTrade(req.params.id);
      if (!before) {
        return res.status(404).json({ error: "Trade not found" });
      }

      const trade = await storage.updateTradeStatus(req.params.id, status, {
        validatedBy,
        failureReason,
      });

      // Audit log
      await storage.createAuditLog({
        userId: "system",
        userName: "System",
        userRole: "Operations",
        action: `Trade Status Updated to ${status}`,
        entityType: "Trade",
        entityId: trade.id,
        ipAddress: req.ip,
        beforeState: { status: before.status },
        afterState: { status: trade.status },
      });

      res.json(trade);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ========== CORPORATE ACTIONS ==========
  app.get("/api/corporate-actions", async (req, res) => {
    try {
      const actions = await storage.getCorporateActions();
      res.json(actions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/corporate-actions", async (req, res) => {
    try {
      const data = insertCorporateActionSchema.parse(req.body);
      const action = await storage.createCorporateAction(data);
      res.status(201).json(action);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // ========== EXCEPTIONS ==========
  app.get("/api/exceptions", async (req, res) => {
    try {
      const exceptions = await storage.getExceptions();
      res.json(exceptions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/exceptions", async (req, res) => {
    try {
      const data = insertExceptionSchema.parse(req.body);
      const exception = await storage.createException(data);
      res.status(201).json(exception);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // ========== AUDIT LOGS ==========
  app.get("/api/audit-logs", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const logs = await storage.getAuditLogs(limit);
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
