import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please check your connection and retry.'
        : 'Unable to reach the server. Please try again.');
    const enriched = new Error(message);
    enriched.status = error.response?.status;
    enriched.details = error.response?.data?.details;
    enriched.original = error;
    return Promise.reject(enriched);
  }
);

export default api;
