import client from './client';

const announcementApi = {
  /**
   * GET /api/v1/announcements/course/{courseId}
   */
  getAnnouncements(courseId, params = {}) {
    return client.get(`/announcements/course/${courseId}`, { params });
  },

  /**
   * POST /api/v1/announcements
   */
  createAnnouncement(courseId, data) {
    return client.post('/announcements', { ...data, courseId });
  },

  /**
   * PUT /api/v1/announcements/{announcementId}
   */
  updateAnnouncement(announcementId, data) {
    return client.put(`/announcements/${announcementId}`, data);
  },

  /**
   * DELETE /api/v1/announcements/{announcementId}
   */
  deleteAnnouncement(announcementId) {
    return client.delete(`/announcements/${announcementId}`);
  },

  /**
   * GET /api/v1/announcements
   * Get all announcements (for student)
   */
  getMyAnnouncements(params = {}) {
    return client.get('/announcements', { params });
  },

  /**
   * POST /api/v1/announcements/{announcementId}/read
   */
  markAsRead(announcementId) {
    return client.post(`/announcements/${announcementId}/read`);
  },
};

export default announcementApi;
