import client from './client';

const knowledgeApi = {
  /**
   * POST /api/v1/courses/{courseId}/knowledge-base/upload
   */
  uploadKnowledgeFiles(courseId, formData) {
    return client.post(`/courses/${courseId}/knowledge-base/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 180000,
    });
  },

  /**
   * GET /api/v1/courses/{courseId}/knowledge-base/documents
   */
  getKnowledgeDocuments(courseId, params = {}) {
    return client.get(`/courses/${courseId}/knowledge-base/documents`, { params });
  },

  /**
   * DELETE /api/v1/courses/{courseId}/knowledge-base/documents/{docId}
   */
  deleteKnowledgeDocument(courseId, docId) {
    return client.delete(`/courses/${courseId}/knowledge-base/documents/${docId}`);
  },

  /**
   * POST /api/v1/courses/{courseId}/knowledge-base/build
   */
  buildKnowledgeBase(courseId) {
    return client.post(`/courses/${courseId}/knowledge-base/build`);
  },

  /**
   * GET /api/v1/courses/{courseId}/knowledge-base/status
   */
  getKnowledgeBaseStatus(courseId) {
    return client.get(`/courses/${courseId}/knowledge-base/status`);
  },

  /**
   * GET /api/v1/courses/{courseId}/knowledge-base/graph
   */
  getKnowledgeGraph(courseId) {
    return client.get(`/courses/${courseId}/knowledge-base/graph`);
  },
};

export default knowledgeApi;
