<template>
  <div class="space-y-6">
    <section class="grid gap-6 lg:grid-cols-3">
      <div class="rounded-[2rem] bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-700 p-7 text-white shadow-lg shadow-indigo-500/20">
        <p class="text-sm uppercase tracking-[0.3em] text-indigo-100">Bienvenido</p>
        <h2 class="mt-5 text-4xl font-semibold">CondominiosLAN</h2>
        <p class="mt-3 text-indigo-50">Una vista rápida de las métricas más importantes del condominio.</p>
      </div>

      <div class="rounded-[2rem] bg-white p-7 shadow-lg shadow-indigo-200/30 border border-indigo-200">
        <p class="text-sm uppercase tracking-[0.3em] text-indigo-600">Departamentos</p>
        <p class="mt-5 text-4xl font-semibold text-blue-950">{{ stats.departamentos }}</p>
        <p class="mt-3 text-sm text-blue-700">Departamentos registrados</p>
      </div>

      <div class="rounded-[2rem] bg-white p-7 shadow-lg shadow-indigo-200/30 border border-indigo-200">
        <p class="text-sm uppercase tracking-[0.3em] text-indigo-600">Mensajes</p>
        <p class="mt-5 text-4xl font-semibold text-blue-950">{{ stats.mensajes }}</p>
        <p class="mt-3 text-sm text-blue-700">Interacciones recientes</p>
      </div>
    </section>

    <section class="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
      <div class="rounded-[2rem] bg-white p-7 shadow-lg shadow-indigo-200/30 border border-indigo-200">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold text-blue-950">Alertas recientes</h2>
          <span class="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">Actualizado</span>
        </div>
        <div class="mt-6 space-y-4">
          <template v-if="loading">
            <div class="space-y-4">
              <div class="h-28 rounded-3xl bg-blue-100 animate-pulse"></div>
              <div class="h-28 rounded-3xl bg-blue-100 animate-pulse"></div>
            </div>
          </template>
          <template v-else>
            <div v-for="alert in alerts" :key="alert.id" class="rounded-3xl border border-indigo-200 bg-blue-50 p-4">
              <div class="flex items-center justify-between gap-3 text-sm text-blue-900">
                <span class="font-semibold text-blue-950">{{ alert.title }}</span>
                <span class="rounded-full bg-indigo-100 px-2 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">{{ alert.level }}</span>
              </div>
              <p class="mt-2 text-sm leading-6 text-blue-800">{{ alert.body }}</p>
            </div>
            <div v-if="alerts.length === 0" class="rounded-3xl border border-dashed border-indigo-200 bg-blue-50 p-6 text-center text-sm text-blue-700">
              No hay alertas nuevas.
            </div>
          </template>
        </div>
      </div>

      <div class="rounded-[2rem] bg-white p-7 shadow-lg shadow-indigo-200/30 border border-indigo-200">
        <h2 class="text-xl font-semibold text-blue-950">Accesos rápidos</h2>
        <div class="mt-6 grid gap-4">
          <router-link class="rounded-3xl border border-indigo-200 bg-blue-50 px-5 py-4 text-blue-900 transition hover:border-indigo-400 hover:bg-blue-100" to="/departamentos">Administrar departamentos</router-link>
          <router-link class="rounded-3xl border border-indigo-200 bg-blue-50 px-5 py-4 text-blue-900 transition hover:border-indigo-400 hover:bg-blue-100" to="/mensajes">Ver chat</router-link>
          <router-link class="rounded-3xl border border-indigo-200 bg-blue-50 px-5 py-4 text-blue-900 transition hover:border-indigo-400 hover:bg-blue-100" to="/pagos">Revisar pagos</router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const stats = ref({ departamentos: 0, mensajes: 0 });
const alerts = ref([]);
const loading = ref(true);

async function loadData() {
  try {
    const [depas, mensajes, alertResponse] = await Promise.all([
      axios.get('/api/departamentos'),
      axios.get('/api/mensajes'),
      axios.get('/api/alerts'),
    ]);
    stats.value.departamentos = depas.data.length;
    stats.value.mensajes = mensajes.data.length;
    alerts.value = alertResponse.data.alerts;
  } catch (error) {
    console.warn(error);
  } finally {
    loading.value = false;
  }
}

onMounted(loadData);
</script>
