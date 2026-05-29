import client from './client';

const promptApi = {
  /**
   * GET /api/v1/admin/prompt-templates
   */
  getTemplates(params = {}) {
    return client.get('/admin/prompt-templates', { params });
  },

  /**
   * GET /api/v1/admin/prompt-templates/{templateId}
   */
  getTemplate(templateId) {
    return client.get(`/admin/prompt-templates/${templateId}`);
  },

  /**
   * POST /api/v1/admin/prompt-templates
   */
  createTemplate(data) {
    return client.post('/admin/prompt-templates', data);
  },

  /**
   * PUT /api/v1/admin/prompt-templates/{templateId}
   */
  updateTemplate(templateId, data) {
    return client.put(`/admin/prompt-templates/${templateId}`, data);
  },

  /**
   * POST /api/v1/admin/prompt-templates/{templateId}/rollback
   */
  rollbackTemplate(templateId, targetVersion, forceConfirm = false) {
    return client.post(`/admin/prompt-templates/${templateId}/rollback`, {
      targetVersion,
      forceConfirm,
    });
  },

  /**
   * GET /api/v1/admin/prompt-templates/{templateId}/versions
   */
  getTemplateVersions(templateId) {
    return client.get(`/admin/prompt-templates/${templateId}/versions`);
  },

  /**
   * POST /api/v1/admin/prompt-templates/{templateId}/evaluate
   */
  evaluateTemplate(templateId) {
    return client.post(`/admin/prompt-templates/${templateId}/evaluate`);
  },
};

export default promptApi;
