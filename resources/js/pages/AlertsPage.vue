<template>
  <div class="space-y-6">
    <div class="rounded-[2rem] border border-indigo-200 bg-white/95 p-6 shadow-lg shadow-indigo-200/30">
      <div>
        <h2 class="text-2xl font-semibold text-blue-950">Notificaciones</h2>
        <p class="mt-1 text-blue-700">Revisa tus avisos recientes en tiempo real.</p>
      </div>
    </div>

    <div class="rounded-[2rem] bg-white/95 p-6 shadow-lg shadow-indigo-200/30 border border-indigo-200">
      <div v-if="loading" class="space-y-4">
        <div class="h-20 rounded-3xl bg-blue-100 animate-pulse"></div>
        <div class="h-20 rounded-3xl bg-blue-100 animate-pulse"></div>
      </div>
      <div v-else>
        <div v-if="alerts.length === 0" class="rounded-3xl border border-dashed border-indigo-200 bg-blue-50 p-6 text-center text-sm text-blue-700">
          No hay notificaciones nuevas.
        </div>
        <div v-for="alert in alerts" :key="alert.id" class="rounded-3xl border border-indigo-200 bg-blue-50 p-4 mb-4">
          <div class="flex items-center justify-between gap-3 text-sm text-blue-900">
            <span class="font-semibold text-blue-950">{{ alert.title }}</span>
            <span class="rounded-full bg-indigo-100 px-2 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">{{ alert.level }}</span>
          </div>
          <p class="mt-2 text-sm leading-6 text-blue-800">{{ alert.body }}</p>
          <p class="mt-3 text-xs uppercase tracking-[0.2em] text-blue-700">{{ formatDate(alert.created_at) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const alerts = ref([]);
const loading = ref(true);

const loadAlerts = async () => {
  try {
    const response = await axios.get('/api/alerts');
    alerts.value = response.data.alerts;
  } catch (error) {
    console.warn(error);
  } finally {
    loading.value = false;
  }
};

const formatDate = (value) => {
  return new Date(value).toLocaleString();
};

onMounted(loadAlerts);
</script>
