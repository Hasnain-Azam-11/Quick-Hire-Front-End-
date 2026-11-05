import axios from 'axios';
import { getToken } from './token';

// In development this is "/backend" (proxied to Django by Vite, see vite.config.js),
// or override via VITE_API_URL / VITE_API_BASE_URL (e.g. "http://127.0.0.1:8000").
const baseURL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  '/backend'
).replace(/\/+$/, '');

const client = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// The backend uses DRF token auth: `Authorization: Token <key>`.
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Token ${token}`;
  return config;
});

export default client;
