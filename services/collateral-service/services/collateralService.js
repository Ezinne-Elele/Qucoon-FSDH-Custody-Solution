const Collateral = require('../../../shared/models/Collateral');
const Instrument = require('../../../shared/models/Instrument');
const logger = require('../../../shared/config/logger');
const { faker } = require('@faker-js/faker');

const generateLienId = () => {
  return `LIEN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

const calculateCollateralValue = (quantity, marketValue, haircut) => {
  const grossValue = quantity * marketValue;
  const haircutAmount = grossValue * (haircut / 100);
  return grossValue - haircutAmount;
};

const collateralService = {
  async getLiens({ clientId, status, page, limit }) {
    const query = {};
    
    if (clientId) query.clientId = clientId;
    if (status) query.status = status;
    
    const skip = (page - 1) * limit;
    
    const [liens, total] = await Promise.all([
      Collateral.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Collateral.countDocuments(query),
    ]);
    
    return {
      liens,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getLienById(lienId) {
    return Collateral.findOne({ lienId });
  },

  async createLien(lienData) {
    // Get instrument for current price
    const instrument = await Instrument.findOne({ isin: lienData.isin.toUpperCase() });
    if (!instrument) {
      throw new Error('Instrument not found');
    }
    
    const marketValue = instrument.currentPrice || 0;
    const haircut = lienData.haircut || 0;
    const collateralValue = calculateCollateralValue(lienData.quantity, marketValue, haircut);
    
    const lien = new Collateral({
      lienId: generateLienId(),
      ...lienData,
      isin: lienData.isin.toUpperCase(),
      marketValue,
      collateralValue,
      status: 'pending',
      restrictions: {
        preventMovement: true,
        preventSale: lienData.instructionType === 'pledge',
      },
    });
    
    lien.history.push({
      action: 'created',
      userId: lienData.createdBy,
      timestamp: new Date(),
      notes: `Lien ${lienData.instructionType} created`,
    });
    
    await lien.save();
    
    logger.info('Lien created', { lienId: lien.lienId, clientId: lienData.clientId, instructionType: lienData.instructionType });
    
    return lien;
  },

  async approveLien(lienId, userId) {
    const lien = await Collateral.findOne({ lienId });
    if (!lien) {
      throw new Error('Lien not found');
    }
    
    if (lien.status !== 'pending') {
      throw new Error(`Lien cannot be approved from status: ${lien.status}`);
    }
    
    // Recalculate value with current market price
    const instrument = await Instrument.findOne({ isin: lien.isin });
    if (instrument) {
      lien.marketValue = instrument.currentPrice || lien.marketValue;
      lien.collateralValue = calculateCollateralValue(lien.quantity, lien.marketValue, lien.haircut);
    }
    
    lien.status = 'active';
    lien.approvedBy = userId;
    
    lien.history.push({
      action: 'approved',
      userId,
      timestamp: new Date(),
      notes: 'Lien approved and activated',
    });
    
    await lien.save();
    
    logger.info('Lien approved', { lienId, userId });
    
    return lien;
  },

  async releaseLien(lienId, userId) {
    const lien = await Collateral.findOne({ lienId });
    if (!lien) {
      throw new Error('Lien not found');
    }
    
    if (lien.status !== 'active') {
      throw new Error(`Lien cannot be released from status: ${lien.status}`);
    }
    
    lien.status = 'released';
    lien.releasedBy = userId;
    
    lien.history.push({
      action: 'released',
      userId,
      timestamp: new Date(),
      notes: 'Lien released',
    });
    
    await lien.save();
    
    logger.info('Lien released', { lienId, userId });
    
    return lien;
  },

  async getDashboardSummary() {
    const [pending, active, released] = await Promise.all([
      Collateral.countDocuments({ status: 'pending' }),
      Collateral.countDocuments({ status: 'active' }),
      Collateral.countDocuments({ status: 'released' }),
    ]);
    
    const activeLiens = await Collateral.find({ status: 'active' });
    const totalCollateralValue = activeLiens.reduce((sum, lien) => sum + lien.collateralValue, 0);
    
    return {
      summary: {
        pending,
        active,
        released,
        total: pending + active + released,
        totalCollateralValue,
      },
    };
  },
};

module.exports = collateralService;

