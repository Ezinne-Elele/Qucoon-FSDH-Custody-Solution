
// This mock service simulates the "Microservices" backend requested.
// It generates dummy data and provides "API" methods.

import { format, subDays, addDays } from "date-fns";

// --- Types ---
export type TradeStatus = 'Draft' | 'Validated' | 'Matched' | 'Settled' | 'Failed';
export type TradeType = 'Buy' | 'Sell';
export type AssetClass = 'Equity' | 'Bond' | 'Commodity' | 'Derivative';

export interface Trade {
  id: string;
  reference: string;
  isin: string;
  assetClass: AssetClass;
  counterparty: string;
  quantity: number;
  price: number;
  currency: string;
  tradeDate: string;
  settlementDate: string;
  status: TradeStatus;
  client: string;
}

export interface CorporateAction {
  id: string;
  type: string;
  isin: string;
  description: string;
  exDate: string;
  payDate: string;
  status: 'Announced' | 'Confirmed' | 'Paid';
}

export interface Client {
  id: string;
  name: string;
  portfolioValue: number;
  cashBalance: number;
  status: 'Active' | 'Pending' | 'Suspended';
  kycStatus: 'Verified' | 'Review Needed';
}

// --- Mock Data Generators ---

const CLIENTS: Client[] = [
  { id: 'C-001', name: 'FSDH Asset Management', portfolioValue: 450000000, cashBalance: 12000000, status: 'Active', kycStatus: 'Verified' },
  { id: 'C-002', name: 'Pension Alliance Ltd', portfolioValue: 890000000, cashBalance: 45000000, status: 'Active', kycStatus: 'Verified' },
  { id: 'C-003', name: 'Leadway Pensure', portfolioValue: 320000000, cashBalance: 5600000, status: 'Active', kycStatus: 'Verified' },
  { id: 'C-004', name: 'Veritas Glanvills', portfolioValue: 150000000, cashBalance: 2300000, status: 'Active', kycStatus: 'Verified' },
  { id: 'C-005', name: 'Crusader Sterling', portfolioValue: 670000000, cashBalance: 8900000, status: 'Active', kycStatus: 'Verified' },
];

const COUNTERPARTIES = ['Stanbic IBTC', 'Chapel Hill Denham', 'CardinalStone', 'United Capital', 'Meristem'];
const ASSETS = [
  { isin: 'NG0000000001', ticker: 'DANGCEM', class: 'Equity' as AssetClass },
  { isin: 'NG0000000002', ticker: 'MTNN', class: 'Equity' as AssetClass },
  { isin: 'NG0000000003', ticker: 'FGN2035', class: 'Bond' as AssetClass },
  { isin: 'NG0000000004', ticker: 'ZENITHBANK', class: 'Equity' as AssetClass },
  { isin: 'NG0000000005', ticker: 'AFEX-MAIZE', class: 'Commodity' as AssetClass },
];

const generateTrades = (count: number): Trade[] => {
  return Array.from({ length: count }).map((_, i) => {
    const asset = ASSETS[Math.floor(Math.random() * ASSETS.length)];
    const client = CLIENTS[Math.floor(Math.random() * CLIENTS.length)];
    const status: TradeStatus = Math.random() > 0.8 ? 'Settled' : Math.random() > 0.5 ? 'Matched' : 'Validated';
    const price = Math.floor(Math.random() * 500) + 10;
    const quantity = Math.floor(Math.random() * 10000) + 100;

    return {
      id: `TRD-${10000 + i}`,
      reference: `REF-${Math.random().toString(36).substring(7).toUpperCase()}`,
      isin: asset.isin,
      assetClass: asset.class,
      counterparty: COUNTERPARTIES[Math.floor(Math.random() * COUNTERPARTIES.length)],
      quantity,
      price,
      currency: 'NGN',
      tradeDate: format(subDays(new Date(), Math.floor(Math.random() * 10)), 'yyyy-MM-dd'),
      settlementDate: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
      status,
      client: client.name,
    };
  });
};

const TRADES = generateTrades(25);

const CORPORATE_ACTIONS: CorporateAction[] = [
  { id: 'CA-001', type: 'Dividend', isin: 'NG0000000002', description: 'MTNN Final Dividend 2024', exDate: '2025-03-15', payDate: '2025-03-30', status: 'Announced' },
  { id: 'CA-002', type: 'Coupon', isin: 'NG0000000003', description: 'FGN Bond Coupon Payment', exDate: '2025-02-20', payDate: '2025-02-22', status: 'Paid' },
  { id: 'CA-003', type: 'Bonus Issue', isin: 'NG0000000001', description: 'Dangote Cement 1 for 10', exDate: '2025-04-01', payDate: '2025-04-15', status: 'Announced' },
];

// --- API Simulation ---

export const MockAPI = {
  getTrades: async () => {
    await new Promise(resolve => setTimeout(resolve, 800)); // Network delay
    return TRADES;
  },
  getClients: async () => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return CLIENTS;
  },
  getCorporateActions: async () => {
    await new Promise(resolve => setTimeout(resolve, 700));
    return CORPORATE_ACTIONS;
  },
  getDashboardStats: async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const totalAssets = CLIENTS.reduce((acc, c) => acc + c.portfolioValue, 0);
    const pendingTrades = TRADES.filter(t => t.status !== 'Settled' && t.status !== 'Failed').length;
    const settlementRate = 98.5;
    
    return {
      totalAssets,
      pendingTrades,
      settlementRate,
      activeAlerts: 3
    };
  }
};
