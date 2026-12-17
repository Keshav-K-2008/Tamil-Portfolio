import axios from 'axios';

const api = axios.create({
  baseURL: __APP_API_URL__ || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000
});

export function apiMessage(error) {
  return error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';
}

export default api;
