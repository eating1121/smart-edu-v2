import client from './client';

const resourceApi = {
  /**
   * GET /api/v1/admin/resources
   */
  getResources(params = {}) {
    return client.get('/admin/resources', { params });
  },

  /**
   * POST /api/v1/admin/resources/upload
   */
  uploadResource(formData) {
    return client.post('/admin/resources/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /**
   * PUT /api/v1/admin/resources/{resourceId}
   */
  updateResource(resourceId, data) {
    return client.put(`/admin/resources/${resourceId}`, data);
  },

  /**
   * DELETE /api/v1/admin/resources/{resourceId}
   */
  deleteResource(resourceId) {
    return client.delete(`/admin/resources/${resourceId}`);
  },

  /**
   * POST /api/v1/admin/resources/{resourceId}/review
   */
  reviewResource(resourceId, data) {
    return client.post(`/admin/resources/${resourceId}/review`, data);
  },

  /**
   * GET /api/v1/admin/resources/categories
   */
  getCategories() {
    return client.get('/admin/resources/categories');
  },

  /**
   * POST /api/v1/admin/resources/categories
   */
  createCategory(data) {
    return client.post('/admin/resources/categories', data);
  },
};

export default resourceApi;
