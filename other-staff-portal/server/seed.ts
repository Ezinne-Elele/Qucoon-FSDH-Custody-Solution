import { storage } from "./storage";
import { format, subDays, addDays } from "date-fns";

async function seed() {
  console.log("🌱 Seeding database...");

  // Create Instruments
  console.log("Creating instruments...");
  const instruments = await Promise.all([
    storage.createInstrument({
      isin: "NG0000000001",
      ticker: "DANGCEM",
      name: "Dangote Cement PLC",
      assetClass: "Equity",
      market: "NGX",
      currency: "NGN",
      currentPrice: "245.50",
      priceSource: "NGX",
      lastPriceUpdate: new Date(),
    }),
    storage.createInstrument({
      isin: "NG0000000002",
      ticker: "MTNN",
      name: "MTN Nigeria Communications",
      assetClass: "Equity",
      market: "NGX",
      currency: "NGN",
      currentPrice: "180.00",
      priceSource: "NGX",
      lastPriceUpdate: new Date(),
    }),
    storage.createInstrument({
      isin: "NG0000000003",
      ticker: "FGN2035",
      name: "FGN Bond 2035 12.50%",
      assetClass: "Bond",
      market: "FMDQ",
      currency: "NGN",
      currentPrice: "98.75",
      priceSource: "FMDQ",
      lastPriceUpdate: new Date(),
    }),
    storage.createInstrument({
      isin: "NG0000000004",
      ticker: "ZENITHBANK",
      name: "Zenith Bank PLC",
      assetClass: "Equity",
      market: "NGX",
      currency: "NGN",
      currentPrice: "32.50",
      priceSource: "NGX",
      lastPriceUpdate: new Date(),
    }),
    storage.createInstrument({
      isin: "NG0000000005",
      ticker: "AFEX-MAIZE",
      name: "AFEX Maize Futures",
      assetClass: "Commodity",
      market: "AFEX",
      currency: "NGN",
      currentPrice: "45.20",
      priceSource: "AFEX",
      lastPriceUpdate: new Date(),
    }),
  ]);

  // Create Clients
  console.log("Creating clients...");
  const clients = await Promise.all([
    storage.createClient({
      clientCode: "C-001",
      name: "FSDH Asset Management",
      email: "operations@fsdh.com",
      phone: "+234-1-2701290",
      kycStatus: "Verified",
      accountStatus: "Active",
      portfolioValue: "450000000.00",
      cashBalance: "12000000.00",
      kycData: { tier: "Institutional", lastReview: "2024-11-01" },
    }),
    storage.createClient({
      clientCode: "C-002",
      name: "Pension Alliance Ltd",
      email: "custody@pensionalliance.ng",
      phone: "+234-1-4605889",
      kycStatus: "Verified",
      accountStatus: "Active",
      portfolioValue: "890000000.00",
      cashBalance: "45000000.00",
      kycData: { tier: "Institutional", lastReview: "2024-10-15" },
    }),
    storage.createClient({
      clientCode: "C-003",
      name: "Leadway Pensure",
      email: "assets@leadway.ng",
      phone: "+234-1-2800-LEAD",
      kycStatus: "Verified",
      accountStatus: "Active",
      portfolioValue: "320000000.00",
      cashBalance: "5600000.00",
      kycData: { tier: "Institutional", lastReview: "2024-09-20" },
    }),
    storage.createClient({
      clientCode: "C-004",
      name: "Veritas Glanvills",
      email: "funds@veritasglanvills.ng",
      phone: "+234-1-4480940",
      kycStatus: "Verified",
      accountStatus: "Active",
      portfolioValue: "150000000.00",
      cashBalance: "2300000.00",
      kycData: { tier: "Institutional", lastReview: "2024-11-10" },
    }),
    storage.createClient({
      clientCode: "C-005",
      name: "Crusader Sterling Pensions",
      email: "ops@crusadersterling.ng",
      phone: "+234-1-2805156",
      kycStatus: "Verified",
      accountStatus: "Active",
      portfolioValue: "670000000.00",
      cashBalance: "8900000.00",
      kycData: { tier: "Institutional", lastReview: "2024-10-01" },
    }),
  ]);

  // Create Trades
  console.log("Creating trades...");
  const counterparties = ["Stanbic IBTC", "Chapel Hill Denham", "CardinalStone", "United Capital", "Meristem"];
  const statuses = ["Draft", "Validated", "Matched", "Settled", "Failed"];
  
  for (let i = 0; i < 25; i++) {
    const client = clients[Math.floor(Math.random() * clients.length)];
    const instrument = instruments[Math.floor(Math.random() * instruments.length)];
    const quantity = Math.floor(Math.random() * 10000) + 100;
    const price = parseFloat(instrument.currentPrice || "100");
    const totalValue = quantity * price;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const tradeDate = subDays(new Date(), Math.floor(Math.random() * 10));

    await storage.createTrade({
      tradeReference: `REF-${Math.random().toString(36).substring(7).toUpperCase()}`,
      clientId: client.id,
      instrumentId: instrument.id,
      tradeType: Math.random() > 0.5 ? "Buy" : "Sell",
      quantity,
      price: price.toFixed(4),
      totalValue: totalValue.toFixed(2),
      currency: "NGN",
      counterparty: counterparties[Math.floor(Math.random() * counterparties.length)],
      tradeDate,
      settlementDate: addDays(tradeDate, 2),
      status,
      validatedBy: status !== "Draft" ? "Sarah Connor" : null,
      validatedAt: status !== "Draft" ? tradeDate : null,
      settledAt: status === "Settled" ? addDays(tradeDate, 2) : null,
    });
  }

  // Create Corporate Actions
  console.log("Creating corporate actions...");
  await Promise.all([
    storage.createCorporateAction({
      actionReference: "CA-001",
      instrumentId: instruments[1].id, // MTNN
      actionType: "Dividend",
      description: "MTNN Final Dividend 2024",
      announcementDate: new Date("2025-02-01"),
      exDate: new Date("2025-03-15"),
      recordDate: new Date("2025-03-16"),
      paymentDate: new Date("2025-03-30"),
      status: "Announced",
      entitlementRate: "5.50",
      sourceSystem: "SWIFT",
      sourceMessageId: "MT564-20250201-001",
    }),
    storage.createCorporateAction({
      actionReference: "CA-002",
      instrumentId: instruments[2].id, // FGN Bond
      actionType: "Coupon",
      description: "FGN Bond Coupon Payment",
      announcementDate: new Date("2025-01-15"),
      exDate: new Date("2025-02-20"),
      recordDate: new Date("2025-02-21"),
      paymentDate: new Date("2025-02-22"),
      status: "Paid",
      entitlementRate: "6.25",
      sourceSystem: "CSCS",
      sourceMessageId: "CSCS-COUPON-202501",
    }),
    storage.createCorporateAction({
      actionReference: "CA-003",
      instrumentId: instruments[0].id, // Dangote Cement
      actionType: "BonusIssue",
      description: "Dangote Cement 1 for 10 Bonus Issue",
      announcementDate: new Date("2025-03-01"),
      exDate: new Date("2025-04-01"),
      recordDate: new Date("2025-04-02"),
      paymentDate: new Date("2025-04-15"),
      status: "Announced",
      entitlementRate: "0.10",
      sourceSystem: "NGX",
      sourceMessageId: "NGX-BONUS-2025-DANGCEM",
    }),
  ]);

  // Create Exceptions
  console.log("Creating exceptions...");
  await Promise.all([
    storage.createException({
      exceptionReference: "EXC-001",
      category: "TradeFailure",
      severity: "High",
      description: "Settlement failed due to insufficient cash balance",
      relatedEntityType: "Trade",
      status: "Open",
      assignedTo: "John Doe",
      slaDeadline: addDays(new Date(), 1),
    }),
    storage.createException({
      exceptionReference: "EXC-002",
      category: "ReconciliationBreak",
      severity: "Medium",
      description: "CSCS position mismatch for ZENITHBANK",
      relatedEntityType: "Trade",
      status: "InProgress",
      assignedTo: "Sarah Connor",
      slaDeadline: addDays(new Date(), 2),
    }),
    storage.createException({
      exceptionReference: "EXC-003",
      category: "KYCExpiry",
      severity: "Low",
      description: "Client KYC review due in 30 days",
      relatedEntityType: "Client",
      status: "Open",
      assignedTo: "Mike Smith",
      slaDeadline: addDays(new Date(), 30),
    }),
  ]);

  // Create Audit Logs
  console.log("Creating audit logs...");
  const actions = [
    { action: "Login", user: "John Doe", role: "Operations", ip: "192.168.1.22" },
    { action: "Trade Approval", user: "Sarah Connor", role: "Supervisor", ip: "192.168.1.45" },
    { action: "Client KYC Update", user: "John Doe", role: "Operations", ip: "192.168.1.22" },
    { action: "Failed Login Attempt", user: "Unknown", role: "Unknown", ip: "45.22.11.99" },
    { action: "Report Generation", user: "Mike Smith", role: "Auditor", ip: "192.168.1.33" },
  ];

  for (const log of actions) {
    await storage.createAuditLog({
      userId: log.user.toLowerCase().replace(" ", "."),
      userName: log.user,
      userRole: log.role,
      action: log.action,
      ipAddress: log.ip,
    });
  }

  console.log("✅ Seeding complete!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("❌ Seeding failed:", error);
  process.exit(1);
});
