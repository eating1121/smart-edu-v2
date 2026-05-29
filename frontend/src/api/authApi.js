import client from './client';

const authApi = {
  /**
   * POST /api/v1/auth/login
   */
  login(username, password) {
    return client.post('/auth/login', { username, password });
  },

  /**
   * POST /api/v1/auth/register
   */
  register(data) {
    return client.post('/auth/register', data);
  },
};

export default authApi;
