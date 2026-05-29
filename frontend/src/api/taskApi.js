import client from './client';

const taskApi = {
  /**
   * GET /api/v1/tasks/{taskId}
   * Supports If-Modified-Since header for conditional polling
   */
  getTaskStatus(taskId, lastModified) {
    const config = {};
    if (lastModified) {
      config.headers = { 'If-Modified-Since': lastModified };
    }
    return client.get(`/tasks/${taskId}`, config);
  },
};

export default taskApi;
