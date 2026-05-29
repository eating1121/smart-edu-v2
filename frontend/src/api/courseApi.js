import client from './client';

const courseApi = {
  /**
   * GET /api/v1/courses
   */
  getCourses(params = {}) {
    return client.get('/courses', { params });
  },

  /**
   * GET /api/v1/courses/{courseId}
   */
  getCourse(courseId) {
    return client.get(`/courses/${courseId}`);
  },

  /**
   * POST /api/v1/courses
   */
  createCourse(data) {
    return client.post('/courses', data);
  },

  /**
   * PUT /api/v1/courses/{courseId}
   */
  updateCourse(courseId, data) {
    return client.put(`/courses/${courseId}`, data);
  },

  /**
   * DELETE /api/v1/courses/{courseId}
   */
  deleteCourse(courseId) {
    return client.delete(`/courses/${courseId}`);
  },

  /**
   * GET /api/v1/courses/{courseId}/materials
   */
  getMaterials(courseId, params = {}) {
    return client.get(`/courses/${courseId}/materials`, { params });
  },

  /**
   * POST /api/v1/courses/{courseId}/materials/upload
   */
  uploadMaterial(courseId, formData) {
    return client.post(`/courses/${courseId}/materials/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /**
   * DELETE /api/v1/courses/{courseId}/materials/{materialId}
   */
  deleteMaterial(courseId, materialId) {
    return client.delete(`/courses/${courseId}/materials/${materialId}`);
  },

  /**
   * GET /api/v1/courses/{courseId}/knowledge-graph
   */
  getKnowledgeGraph(courseId) {
    return client.get(`/courses/${courseId}/knowledge-graph`);
  },

  /**
   * POST /api/v1/courses/{courseId}/join
   */
  joinCourse(courseId) {
    return client.post(`/courses/${courseId}/join`);
  },

  /**
   * POST /api/v1/courses/{courseId}/leave
   */
  leaveCourse(courseId) {
    return client.post(`/courses/${courseId}/leave`);
  },

  // ===== Teacher dashboard =====

  /**
   * GET /api/v1/teachers/dashboard
   */
  getTeacherDashboard() {
    return client.get('/teachers/dashboard');
  },

  /**
   * GET /api/v1/teachers/courses
   */
  getMyCourses(params = {}) {
    return client.get('/teachers/courses', { params });
  },
};

export default courseApi;
