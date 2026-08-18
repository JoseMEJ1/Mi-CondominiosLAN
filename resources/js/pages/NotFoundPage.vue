<template>
  <div class="flex items-center justify-center min-h-[calc(100vh-200px)]">
    <div class="text-center px-8">
      <!-- 404 Graphic -->
      <div class="mb-8">
        <div class="text-9xl font-black text-indigo-600 mb-4 animate-bounce">404</div>
        <div class="w-32 h-1 bg-gradient-to-r from-indigo-600 to-indigo-400 mx-auto rounded-full"></div>
      </div>

      <!-- Message -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-white mb-4">
          Página No Encontrada
        </h1>
        <p class="text-lg text-gray-400 mb-6">
          La página que buscas no existe o ha sido movida. No te preocupes, te redirigiremos automáticamente.
        </p>
      </div>

      <!-- Countdown -->
      <div class="mb-8 p-6 bg-gray-800 rounded-xl border border-indigo-600">
        <p class="text-gray-300 mb-3">Redirigiendo en:</p>
        <div class="text-5xl font-bold text-indigo-500 tabular-nums">
          {{ countdown }}s
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-4 justify-center flex-wrap">
        <router-link 
          to="/dashboard" 
          class="px-8 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition shadow-lg hover:shadow-indigo-600/50"
        >
          Ir al Dashboard
        </router-link>
        <button 
          @click="goBack"
          class="px-8 py-3 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 transition"
        >
          Volver Atrás
        </button>
      </div>

      <!-- Suggested Pages -->
      <div class="mt-12 pt-8 border-t border-gray-700">
        <p class="text-gray-400 mb-4">Páginas disponibles:</p>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
          <router-link 
            to="/dashboard" 
            class="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-indigo-400 hover:text-indigo-300 transition text-sm"
          >
            📊 Dashboard
          </router-link>
          <router-link 
            to="/departamentos" 
            class="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-indigo-400 hover:text-indigo-300 transition text-sm"
          >
            🏢 Departamentos
          </router-link>
          <router-link 
            to="/pagos" 
            class="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-indigo-400 hover:text-indigo-300 transition text-sm"
          >
            💳 Pagos
          </router-link>
          <router-link 
            to="/mensajes" 
            class="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-indigo-400 hover:text-indigo-300 transition text-sm"
          >
            💬 Mensajes
          </router-link>
          <router-link 
            to="/alerts" 
            class="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-indigo-400 hover:text-indigo-300 transition text-sm"
          >
            🔔 Notificaciones
          </router-link>
          <button
            @click="logout"
            class="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-indigo-400 hover:text-indigo-300 transition text-sm"
          >
            🚪 Salir
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const router = useRouter();
const countdown = ref(5);
let interval;

onMounted(() => {
  // Countdown timer
  interval = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      router.push('/dashboard');
    }
  }, 1000);
});

onBeforeUnmount(() => {
  clearInterval(interval);
});

const goBack = () => {
  router.back();
};

const logout = async () => {
  try {
    await axios.post('/api/logout');
    router.push('/login');
  } catch (error) {
    router.push('/login');
  }
};
</script>
