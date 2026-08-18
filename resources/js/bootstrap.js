import axios from 'axios';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.axios = axios;
window.axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000';
window.axios.defaults.withCredentials = true;
window.axios.defaults.xsrfCookieName = 'XSRF-TOKEN';
window.axios.defaults.xsrfHeaderName = 'X-XSRF-TOKEN';
window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
window.axios.defaults.headers.common['Accept'] = 'application/json';

// If a token was previously stored, attach it to axios default headers
try {
    const storedToken = localStorage.getItem('condo_token');
    if (storedToken) {
        window.axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
} catch (e) {
    // localStorage not available in some contexts
}

// Interceptor para silenciar errores 401
window.axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Marcar como silenciado
      error.silenced = true;
      return Promise.reject(error);
    }
    return Promise.reject(error);
  }
);

window.Pusher = Pusher;

const pusherKey = import.meta.env.VITE_PUSHER_APP_KEY || 'local';
const pusherCluster = import.meta.env.VITE_PUSHER_APP_CLUSTER || 'mt1';
const pusherHost = import.meta.env.VITE_PUSHER_HOST ?? window.location.hostname;
const pusherPort = Number(import.meta.env.VITE_PUSHER_PORT ?? 6001);
const forceTLS = (import.meta.env.VITE_PUSHER_SCHEME ?? 'http') === 'https';

window.Echo = new Echo({
    broadcaster: 'pusher',
    key: pusherKey,
    cluster: pusherCluster,
    wsHost: pusherHost,
    wsPort: pusherPort,
    wssPort: pusherPort,
    forceTLS,
    enabledTransports: ['ws', 'wss'],
    disableStats: true,
});
