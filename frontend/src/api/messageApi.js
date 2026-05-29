import client from './client';

const messageApi = {
  /**
   * POST /api/v1/messages/send
   */
  sendMessage(data) {
    return client.post('/messages/send', data);
  },

  /**
   * GET /api/v1/messages?courseId={courseId}&receiverId={receiverId}
   */
  getMessages(courseId, receiverId, params = {}) {
    return client.get('/messages', { params: { courseId, receiverId, ...params } });
  },
};

export default messageApi;
