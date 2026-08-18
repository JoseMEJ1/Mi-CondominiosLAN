<template>
  <div class="flex min-h-screen transition-colors duration-300" :class="darkMode ? 'bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950' : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-100'">
    <!-- Splash loader -->
    <SplashLoader ref="splashLoader" />

    <!-- Sidebar -->
    <div v-if="showHeader" :class="darkMode ? 'fixed left-0 top-0 h-screen w-64 border-r border-gray-700 bg-gray-900 shadow-lg' : 'fixed left-0 top-0 h-screen w-64 border-r border-indigo-200 bg-white shadow-lg'">
      <!-- Logo -->
      <div :class="darkMode ? 'border-b border-gray-700 px-6 py-8' : 'border-b border-indigo-200 px-6 py-8'">
        <p :class="darkMode ? 'text-xs uppercase tracking-[0.3em] text-indigo-400 font-semibold' : 'text-xs uppercase tracking-[0.3em] text-indigo-600 font-semibold'">Administración</p>
        <h1 :class="darkMode ? 'mt-2 text-2xl font-bold text-white' : 'mt-2 text-2xl font-bold text-blue-950'">CondominiosLAN</h1>
      </div>

      <!-- Navigation -->
      <nav class="flex flex-col gap-1 px-4 py-6">
        <router-link 
          v-for="item in navItems" 
          :key="item.path"
          :to="item.path"
          class="rounded-lg px-4 py-3 text-sm font-medium transition"
          :class="route.path === item.path 
            ? (darkMode ? 'bg-indigo-600 text-white shadow-md' : 'bg-indigo-600 text-white shadow-md')
            : (darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-blue-900 hover:bg-blue-50')"
        >
          {{ item.label }}
        </router-link>
      </nav>

      <!-- Theme Toggle - Hidden since always dark -->
      <div style="display: none;">
        <button 
          @click="toggleDarkMode" 
          class="w-full rounded-lg px-4 py-2 text-sm font-medium transition flex items-center justify-center gap-2"
          :class="darkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-blue-100 text-blue-900 hover:bg-blue-200'"
        >
          <span v-if="darkMode">🌙 Oscuro</span>
          <span v-else>☀️ Claro</span>
        </button>
      </div>

      <!-- User Info -->
      <div :class="darkMode ? 'border-t border-gray-700 px-4 py-4 absolute bottom-0 w-full' : 'border-t border-indigo-200 px-4 py-4 absolute bottom-0 w-full'">
        <div :class="darkMode ? 'rounded-lg bg-gray-800 px-4 py-3 mb-3' : 'rounded-lg bg-blue-50 px-4 py-3 mb-3'">
          <p :class="darkMode ? 'text-xs uppercase tracking-[0.2em] text-indigo-400' : 'text-xs uppercase tracking-[0.2em] text-indigo-600'">Usuario</p>
          <p :class="darkMode ? 'mt-1 text-sm font-semibold text-white' : 'mt-1 text-sm font-semibold text-blue-950'">{{ userName }}</p>
        </div>
        <button @click="logout" class="btn w-full text-sm">Salir</button>
      </div>
    </div>

    <!-- Main Content -->
    <div :class="showHeader ? 'ml-64 w-[calc(100%-16rem)]' : 'w-full'">
      <div class="relative min-h-screen overflow-hidden">
        <div :class="darkMode ? 'pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-indigo-900/20 via-gray-900/10 to-transparent opacity-60' : 'pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-indigo-400/20 via-blue-50/10 to-transparent opacity-60'"></div>
        
        <!-- Top bar with alerts -->
        <div v-if="showHeader" :class="darkMode ? 'relative z-10 border-b border-gray-700 bg-gray-900/95 px-8 py-4 shadow-sm' : 'relative z-10 border-b border-indigo-200 bg-white/95 px-8 py-4 shadow-sm'">
          <div class="flex items-center justify-between">
            <h2 :class="darkMode ? 'text-lg font-semibold text-white' : 'text-lg font-semibold text-blue-950'">{{ getPageTitle() }}</h2>
            <NotificationButton />
          </div>
        </div>

        <main class="relative z-10 px-8 py-8">
          <router-view :darkMode="darkMode" />
        </main>
      </div>
    </div>

    <!-- Toast alerts -->
    <AlertToast ref="toast" :darkMode="darkMode" />
  </div>
</template>

<script setup>
import { computed, ref, onMounted, provide } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';
import LoadingSpinner from './components/LoadingSpinner.vue';
import SplashLoader from './components/SplashLoader.vue';
import AlertToast from './components/AlertToast.vue';
import NotificationButton from './components/NotificationButton.vue';

const router = useRouter();
const route = useRoute();
const splashLoader = ref(null);
const toast = ref(null);
const unseenAlerts = ref(0);
const userName = ref('Usuario');
const darkMode = ref(true);

const hideHeaderPaths = ['/login'];
const showHeader = computed(() => !hideHeaderPaths.includes(route.path));

const navItems = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/departamentos', label: 'Departamentos' },
  { path: '/mensajes', label: 'Mensajes' },
  { path: '/pagos', label: 'Pagos' },
  { path: '/alerts', label: 'Notificaciones' },
];

const getPageTitle = () => {
  const titles = {
    '/dashboard': 'Dashboard',
    '/departamentos': 'Administrar Departamentos',
    '/mensajes': 'Sistema de Mensajes',
    '/pagos': 'Gestión de Pagos',
    '/alerts': 'Notificaciones',
  };
  return titles[route.path] || 'CondominiosLAN';
};

const loadAlerts = async () => {
  try {
    const response = await axios.get('/api/alerts');
    unseenAlerts.value = response.data.alerts.filter((a) => !a.read_at).length;
  } catch (error) {
    // Silenciar errores (no loguear nada)
  }
};

const loadUserName = async () => {
  try {
    const response = await axios.get('/api/user');
    userName.value = response.data.name;
  } catch (error) {
    // Silenciar errores (no loguear nada)
  }
};

const toggleDarkMode = () => {
  darkMode.value = !darkMode.value;
  localStorage.setItem('darkMode', darkMode.value ? '1' : '0');
};

onMounted(async () => {
  // Dark mode always ON
  darkMode.value = true;

  try {
    // Only load alerts and user if NOT on login page
    if (!hideHeaderPaths.includes(route.path)) {
      await loadAlerts();
      await loadUserName();

      if (window.Echo) {
        window.Echo.channel('notificaciones').listen('NotificacionCreada', () => {
          unseenAlerts.value += 1;
        });
      }
    }
  } finally {
    // Complete splash screen after 2 seconds
    setTimeout(() => {
      if (splashLoader.value) {
        splashLoader.value.finishLoading();
      }
      setTimeout(() => {
        splashLoader.value = null;
      }, 600);
    }, 2000);
  }
});

const logout = async () => {
  try {
    await axios.post('/api/logout');
  } catch (error) {
    console.warn(error);
  }
  localStorage.removeItem('condo_user');
  router.push('/login');
};

// Provide toast to child components
provide('toast', toast);
</script>

<script>
export default {
  name: 'App',
};
</script>

<style>
.btn {
  @apply inline-flex items-center justify-center rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition duration-200 ease-out hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40;
}

.btn-secondary {
  @apply bg-blue-100 text-blue-900 hover:bg-blue-200 shadow-sm shadow-blue-200/40;
}
</style>

