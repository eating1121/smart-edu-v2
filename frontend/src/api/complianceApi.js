import client from './client';

const complianceApi = {
  /**
   * GET /api/v1/admin/compliance/ai-content
   */
  getAIContentReviews(params = {}) {
    return client.get('/admin/compliance/ai-content', { params });
  },

  /**
   * PUT /api/v1/admin/compliance/ai-content/{reviewId}
   */
  reviewAIContent(reviewId, data) {
    return client.put(`/admin/compliance/ai-content/${reviewId}`, data);
  },

  /**
   * GET /api/v1/admin/compliance/anomaly-reports
   */
  getAnomalyReports(params = {}) {
    return client.get('/admin/compliance/anomaly-reports', { params });
  },

  /**
   * PUT /api/v1/admin/compliance/anomaly-reports/{reportId}/handle
   */
  handleAnomaly(reportId) {
    return client.put(`/admin/compliance/anomaly-reports/${reportId}/handle`);
  },

  /**
   * GET /api/v1/admin/compliance/bias-reports
   */
  getBiasReports(params = {}) {
    return client.get('/admin/compliance/bias-reports', { params });
  },

  /**
   * GET /api/v1/admin/compliance/bias-reports/{reportId}
   */
  getBiasReportDetail(reportId) {
    return client.get(`/admin/compliance/bias-reports/${reportId}`);
  },

  /**
   * GET /api/v1/admin/compliance/policy-documents
   */
  getPolicyDocuments(params = {}) {
    return client.get('/admin/compliance/policy-documents', { params });
  },

  /**
   * POST /api/v1/admin/compliance/policy-documents/upload
   */
  uploadPolicyDocument(formData) {
    return client.post('/admin/compliance/policy-documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default complianceApi;
