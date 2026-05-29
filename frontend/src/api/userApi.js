import client from './client';

const userApi = {
  /**
   * GET /api/v1/users
   */
  getUsers(params = {}) {
    return client.get('/users', { params });
  },

  /**
   * POST /api/v1/users
   */
  createUser(data) {
    return client.post('/users', data);
  },

  /**
   * PUT /api/v1/users/{userId}
   */
  updateUser(userId, data) {
    return client.put(`/users/${userId}`, data);
  },

  /**
   * DELETE /api/v1/users/{userId}
   */
  deleteUser(userId) {
    return client.delete(`/users/${userId}`);
  },

  /**
   * PATCH /api/v1/users/{userId}/status
   */
  toggleUserStatus(userId, enabled) {
    return client.patch(`/users/${userId}/status`, { enabled });
  },

  /**
   * POST /api/v1/users/import
   * Batch import users (multipart/form-data)
   */
  importUsers(formData) {
    return client.post('/users/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    });
  },

  /**
   * GET /api/v1/users/{userId}
   */
  getUser(userId) {
    return client.get(`/users/${userId}`);
  },

  // ===== Student-specific =====

  /**
   * GET /api/v1/students/{studentId}/dashboard
   */
  getStudentDashboard(studentId) {
    return client.get(`/students/${studentId}/dashboard`);
  },

  /**
   * GET /api/v1/students/{studentId}/grade-analysis
   */
  getGradeAnalysis(studentId) {
    return client.get(`/students/${studentId}/grade-analysis`);
  },

  /**
   * GET /api/v1/students/{studentId}/courses
   */
  getStudentCourses(studentId, params = {}) {
    return client.get(`/students/${studentId}/courses`, { params });
  },

  /**
   * GET /api/v1/students/{studentId}/exams
   */
  getStudentExams(studentId, params = {}) {
    return client.get(`/students/${studentId}/exams`, { params });
  },

  // ===== Teacher-specific =====

  /**
   * GET /api/v1/teachers/students
   */
  getMyStudents(params = {}) {
    return client.get('/teachers/students', { params });
  },
};

export default userApi;
