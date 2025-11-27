import api from './api';

export const reportService = {
  async getReportTypes() {
    const response = await api.get('/api/reports/types');
    return response.data;
  },

  async generateReport(reportType, filters, format = 'json') {
    const response = await api.post('/api/reports/generate', {
      reportType,
      filters,
      format,
    });
    return response.data;
  },

  async getStatements(clientId, params = {}) {
    const response = await api.get(`/api/reports/statements/${clientId}`, { params });
    return response.data;
  },

  async downloadStatement(statementId, format = 'pdf') {
    const response = await api.get(`/api/reports/statements/${statementId}/download`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  },

  async getKPIs(type) {
    const response = await api.get('/api/reports/kpis', { params: { type } });
    return response.data;
  },
};

