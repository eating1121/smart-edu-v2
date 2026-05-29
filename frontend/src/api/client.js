import axios from 'axios';
import { message } from 'antd';
import { tokenUtil } from '../utils/token';

const client = axios.create({
  baseURL: '/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
client.interceptors.request.use(
  (config) => {
    const token = tokenUtil.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
client.interceptors.response.use(
  (response) => {
    const { data } = response;
    // Handle unified response wrapper
    if (data && data.code !== undefined && data.code !== 200 && data.code !== 201 && data.code !== 202) {
      const errorMsg = data.message || '请求失败';
      message.error(errorMsg);
      return Promise.reject(new Error(errorMsg));
    }
    return data;
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response;

      switch (status) {
        case 401:
          tokenUtil.clear();
          message.error('登录已过期，请重新登录');
          // Redirect to login page
          window.location.href = '/login';
          break;
        case 403:
          message.error(data?.message || '没有权限执行此操作');
          break;
        case 404:
          message.error(data?.message || '请求的资源不存在');
          break;
        case 429:
          message.error(data?.message || '请求频率超过限制，请稍后再试');
          break;
        case 500:
        case 502:
        case 503:
          message.error(data?.message || '服务器繁忙，请稍后重试');
          break;
        default:
          message.error(data?.message || `请求失败 (${status})`);
      }
    } else if (error.request) {
      message.error('网络连接失败，请检查网络');
    }
    return Promise.reject(error);
  }
);

export default client;
