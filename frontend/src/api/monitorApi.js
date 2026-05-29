import client from './client';

const monitorApi = {
  /**
   * GET /api/v1/monitor/metrics
   */
  getMetrics() {
    return client.get('/monitor/metrics');
  },

  /**
   * GET /api/v1/audit/logs
   */
  getAuditLogs(params = {}) {
    return client.get('/audit/logs', { params });
  },

  /**
   * POST /api/v1/audit/logs/export
   */
  exportLogs(data) {
    return client.post('/audit/logs/export', data, {
      responseType: 'blob',
    });
  },

  /**
   * GET /api/v1/admin/dashboard
   */
  getAdminDashboard() {
    return client.get('/admin/dashboard');
  },

  /**
   * GET /api/v1/system/model/version
   */
  getModelVersion() {
    return client.get('/system/model/version');
  },
};

export default monitorApi;
