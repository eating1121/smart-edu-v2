import client from './client';

const knowledgeApi = {
  /**
   * POST /api/v1/knowledge/courses/{courseId}/documents
   */
  uploadKnowledgeFiles(courseId, formData) {
    return client.post(`/knowledge/courses/${courseId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 180000,
    });
  },

  /**
   * GET /api/v1/knowledge/courses/{courseId}/documents
   */
  getKnowledgeDocuments(courseId, params = {}) {
    return client.get(`/knowledge/courses/${courseId}/documents`, { params });
  },

  /**
   * DELETE /api/v1/knowledge/documents/{docId}
   */
  deleteKnowledgeDocument(_courseId, docId) {
    return client.delete(`/knowledge/documents/${docId}`);
  },

  /**
   * POST /api/v1/knowledge/courses/{courseId}/build
   */
  buildKnowledgeBase(courseId) {
    return client.post(`/knowledge/courses/${courseId}/build`);
  },

  /**
   * GET /api/v1/knowledge/courses/{courseId}/status
   */
  getKnowledgeBaseStatus(courseId) {
    return client.get(`/knowledge/courses/${courseId}/status`);
  },

  /**
   * GET /api/v1/knowledge/courses/{courseId}/overview
   */
  getKnowledgeOverview(courseId) {
    return client.get(`/knowledge/courses/${courseId}/overview`);
  },

  /**
   * GET /api/v1/courses/{courseId}/knowledge-base/graph
   */
  getKnowledgeGraph(courseId) {
    return client.get(`/courses/${courseId}/knowledge-base/graph`);
  },
};

export default knowledgeApi;
