<template>
  <div :class="darkMode ? 'min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-4 py-14' : 'min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-100 px-4 py-14'">
    <div :class="darkMode ? 'mx-auto max-w-md rounded-[2rem] border border-gray-700 bg-gray-800 p-8 shadow-lg shadow-gray-900/30' : 'mx-auto max-w-md rounded-[2rem] border border-indigo-200 bg-white/95 p-8 shadow-lg shadow-indigo-200/30'">
      <div class="mb-8 text-center">
        <p :class="darkMode ? 'text-sm uppercase tracking-[0.3em] text-gray-400' : 'text-sm uppercase tracking-[0.3em] text-indigo-600'">Bienvenido de nuevo</p>
        <h2 :class="darkMode ? 'mt-4 text-3xl font-semibold text-white' : 'mt-4 text-3xl font-semibold text-blue-950'">Iniciar sesión</h2>
        <p :class="darkMode ? 'mt-2 text-sm text-gray-400' : 'mt-2 text-sm text-blue-800'">Accede al panel de administración del condominio.</p>
      </div>

      <form @submit.prevent="submit" class="space-y-5">
        <div>
          <label :class="darkMode ? 'block text-sm font-medium text-gray-200' : 'block text-sm font-medium text-blue-900'">Correo</label>
          <input v-model="form.email" type="email" required :class="darkMode ? 'mt-2 block w-full rounded-2xl border border-gray-700 bg-gray-700 px-4 py-3 text-white placeholder-gray-500 focus:border-gray-600 focus:ring-gray-600/25' : 'mt-2 block w-full rounded-2xl border border-indigo-200 bg-blue-50 px-4 py-3 text-blue-950 placeholder-blue-400 focus:border-indigo-400 focus:ring-indigo-400/25'" :disabled="loading" />
        </div>
        <div>
          <label :class="darkMode ? 'block text-sm font-medium text-gray-200' : 'block text-sm font-medium text-blue-900'">Contraseña</label>
          <input v-model="form.password" type="password" required :class="darkMode ? 'mt-2 block w-full rounded-2xl border border-gray-700 bg-gray-700 px-4 py-3 text-white placeholder-gray-500 focus:border-gray-600 focus:ring-gray-600/25' : 'mt-2 block w-full rounded-2xl border border-indigo-200 bg-blue-50 px-4 py-3 text-blue-950 placeholder-blue-400 focus:border-indigo-400 focus:ring-indigo-400/25'" :disabled="loading" />
        </div>
        <button type="submit" :disabled="loading" :class="darkMode ? 'w-full rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60' : 'w-full rounded-2xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60'">
          <span v-if="loading">Cargando...</span>
          <span v-else>Entrar</span>
        </button>
      </form>

      <p :class="darkMode ? 'mt-6 text-center text-sm text-gray-400' : 'mt-6 text-center text-sm text-blue-700'">Si aún no tienes acceso, contacta al administrador del condominio.</p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

defineProps({ darkMode: { type: Boolean, default: false } });

const router = useRouter();
const form = reactive({ email: '', password: '' });
const loading = ref(false);

const submit = async () => {
  loading.value = true;
  try {
    await axios.get('/sanctum/csrf-cookie', { withCredentials: true });
    console.log('csrf cookies:', document.cookie);
    const xsrfToken = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith('XSRF-TOKEN='))
      ?.split('=')[1];

    const res =     // Use session-based login (web route) after obtaining CSRF cookie so the browser
    // receives an auth session cookie and subsequent /api/* requests succeed via Sanctum.
    await axios.post('/login', form, {
      withCredentials: true,
      headers: xsrfToken ? { 'X-XSRF-TOKEN': decodeURIComponent(xsrfToken) } : {},
    });

    // Clear any stored token (we're using cookie-based auth in the SPA)
    try { localStorage.removeItem('condo_token'); } catch (e) {}

    localStorage.setItem('condo_user', 'authenticated');
    router.push('/dashboard');
  } catch (error) {
    console.error('Login error:', error);
    alert('Error de autenticación');
  } finally {
    loading.value = false;
  }
};
</script>
