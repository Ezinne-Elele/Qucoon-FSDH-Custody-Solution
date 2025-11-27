const Instrument = require('../../../shared/models/Instrument');
const mockCSCS = require('../../../shared/mocks/cscs');
const mockNGX = require('../../../shared/mocks/ngx');
const mockFMDQ = require('../../../shared/mocks/fmdq');
const mockAFEX = require('../../../shared/mocks/afex');
const mockLCSF = require('../../../shared/mocks/lcsf');
const logger = require('../../../shared/config/logger');
const { faker } = require('@faker-js/faker');

const getPriceSource = (instrument) => {
  const sourceMap = {
    equity: 'NGX',
    bond: 'FMDQ',
    commodity: 'AFEX',
    derivative: 'LCSF',
    alternative: 'CSCS',
  };
  
  return sourceMap[instrument.instrumentType] || 'CSCS';
};

const fetchPriceFromSource = async (instrument) => {
  const source = instrument.priceSource || getPriceSource(instrument);
  
  switch (source) {
    case 'NGX':
      const ngxPrice = await mockNGX.getPrice(instrument.isin);
      return ngxPrice.price;
    case 'CSCS':
      const cscsPrice = await mockCSCS.getPrice(instrument.isin);
      return cscsPrice.price;
    case 'FMDQ':
      const fmdqPrice = await mockFMDQ.getPrice(instrument.isin);
      return fmdqPrice.price;
    case 'AFEX':
      const afexPrice = await mockAFEX.getPrice(instrument.isin);
      return afexPrice.price;
    case 'LCSF':
      const lcsfPrice = await mockLCSF.getPrice(instrument.isin);
      return lcsfPrice.price;
    default:
      return instrument.currentPrice || faker.number.float({ min: 10, max: 1000, fractionDigits: 2 });
  }
};

const instrumentService = {
  async getInstruments({ type, market, isActive, page, limit }) {
    const query = {};
    
    if (type) query.instrumentType = type;
    if (market) query.market = market;
    if (isActive !== undefined) query.isActive = isActive;
    
    const skip = (page - 1) * limit;
    
    const [instruments, total] = await Promise.all([
      Instrument.find(query).sort({ instrumentName: 1 }).skip(skip).limit(limit),
      Instrument.countDocuments(query),
    ]);
    
    return {
      instruments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getInstrumentByISIN(isin) {
    return Instrument.findOne({ isin: isin.toUpperCase() });
  },

  async createInstrument(instrumentData) {
    const existing = await Instrument.findOne({ isin: instrumentData.isin.toUpperCase() });
    if (existing) {
      throw new Error('Instrument with this ISIN already exists');
    }
    
    const instrument = new Instrument({
      ...instrumentData,
      isin: instrumentData.isin.toUpperCase(),
      currentPrice: instrumentData.currentPrice || 0,
    });
    
    // Fetch initial price if source is set
    if (instrument.priceSource && instrument.priceSource !== 'manual') {
      try {
        instrument.currentPrice = await fetchPriceFromSource(instrument);
        instrument.lastPriceUpdate = new Date();
      } catch (error) {
        logger.warn('Failed to fetch initial price:', error);
      }
    }
    
    await instrument.save();
    
    logger.info('Instrument created', { isin: instrument.isin, name: instrument.instrumentName });
    
    return instrument;
  },

  async refreshPrice(isin) {
    const instrument = await Instrument.findOne({ isin: isin.toUpperCase() });
    if (!instrument) {
      throw new Error('Instrument not found');
    }
    
    if (instrument.priceSource === 'manual') {
      throw new Error('Cannot refresh price for manually managed instrument');
    }
    
    const newPrice = await fetchPriceFromSource(instrument);
    
    // Add to price history
    instrument.priceHistory.push({
      price: instrument.currentPrice,
      date: instrument.lastPriceUpdate || new Date(),
      source: instrument.priceSource,
    });
    
    // Update current price
    instrument.currentPrice = newPrice;
    instrument.lastPriceUpdate = new Date();
    
    await instrument.save();
    
    logger.info('Price refreshed', { isin, oldPrice: instrument.priceHistory[instrument.priceHistory.length - 1]?.price, newPrice });
    
    return instrument;
  },

  async refreshAllPrices() {
    const instruments = await Instrument.find({ 
      isActive: true,
      priceSource: { $ne: 'manual' },
    });
    
    const results = {
      total: instruments.length,
      refreshed: 0,
      failed: 0,
      errors: [],
    };
    
    for (const instrument of instruments) {
      try {
        await this.refreshPrice(instrument.isin);
        results.refreshed++;
      } catch (error) {
        results.failed++;
        results.errors.push({ isin: instrument.isin, error: error.message });
        logger.error('Failed to refresh price', { isin: instrument.isin, error: error.message });
      }
    }
    
    logger.info('Bulk price refresh completed', results);
    
    return results;
  },

  async updateInstrument(isin, updates, userId) {
    const instrument = await Instrument.findOne({ isin: isin.toUpperCase() });
    if (!instrument) {
      throw new Error('Instrument not found');
    }
    
    // Don't allow updating ISIN
    delete updates.isin;
    
    Object.assign(instrument, updates);
    instrument.updatedAt = new Date();
    
    await instrument.save();
    
    logger.info('Instrument updated', { isin, userId });
    
    return instrument;
  },
};

module.exports = instrumentService;

