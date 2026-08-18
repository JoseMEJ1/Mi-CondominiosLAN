<template>
  <div class="space-y-6">
    <div :class="darkMode ? 'rounded-[2rem] border border-gray-700 bg-gray-800 p-6 shadow-lg shadow-gray-900/30' : 'rounded-[2rem] border border-indigo-200 bg-white/95 p-6 shadow-lg shadow-indigo-200/30'">
      <div>
        <h2 :class="darkMode ? 'text-2xl font-semibold text-white' : 'text-2xl font-semibold text-blue-950'">Pagos</h2>
        <p :class="darkMode ? 'mt-1 text-gray-400' : 'mt-1 text-blue-700'">Registra y revisa pagos de los departamentos.</p>
      </div>
    </div>
    <div class="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
      <div :class="darkMode ? 'rounded-[2rem] bg-gray-800 p-6 shadow-lg shadow-gray-900/30 border border-gray-700' : 'rounded-[2rem] bg-white/95 p-6 shadow-lg shadow-indigo-200/30 border border-indigo-200'">
        <div :class="darkMode ? 'overflow-x-auto rounded-[2rem] border border-gray-700 bg-gray-700 p-1' : 'overflow-x-auto rounded-[2rem] border border-indigo-200 bg-blue-50 p-1'">
          <table :class="darkMode ? 'min-w-full divide-y divide-gray-700 text-left text-sm text-gray-300' : 'min-w-full divide-y divide-indigo-200 text-left text-sm text-blue-900'">
            <thead :class="darkMode ? 'rounded-[2rem] bg-gray-600 text-gray-100' : 'rounded-[2rem] bg-blue-100 text-blue-900'">
              <tr>
                <th class="px-4 py-4 font-semibold">Depto</th>
                <th class="px-4 py-4 font-semibold">Monto</th>
                <th class="px-4 py-4 font-semibold">Fecha</th>
                <th class="px-4 py-4 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody :class="darkMode ? 'divide-y divide-gray-700' : 'divide-y divide-indigo-200'">
              <tr v-for="pago in pagos" :key="pago.id" :class="darkMode ? 'hover:bg-gray-700' : 'hover:bg-blue-100'">
                <td class="px-4 py-4">{{ pago.id_depa }}</td>
                <td class="px-4 py-4">${{ Number(pago.monto).toFixed(2) }}</td>
                <td class="px-4 py-4">{{ new Date(pago.fecha).toLocaleDateString() }}</td>
                <td class="px-4 py-4">
                  <span :class="pago.efectuado ? 'rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-600' : 'rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-600'">
                    {{ pago.efectuado ? '✓ Pagado' : '⏳ Pendiente' }}
                  </span>
                </td>
              </tr>
              <tr v-if="pagos.length === 0">
                <td colspan="4" :class="darkMode ? 'px-4 py-6 text-center text-gray-400' : 'px-4 py-6 text-center text-blue-700'">No hay pagos registrados aún.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div :class="darkMode ? 'rounded-[2rem] border border-gray-700 bg-gray-800 p-6 shadow-lg shadow-gray-900/30' : 'rounded-[2rem] border border-indigo-200 bg-white/95 p-6 shadow-lg shadow-indigo-200/30'">
        <h3 :class="darkMode ? 'mb-4 text-lg font-semibold text-white' : 'mb-4 text-lg font-semibold text-blue-950'">Registrar pago</h3>
        <form @submit.prevent="save" class="space-y-4">
          <div>
            <label :class="darkMode ? 'mb-2 block text-sm font-semibold text-gray-200' : 'mb-2 block text-sm font-semibold text-blue-950'">Departamento</label>
            <input v-model="form.id_depa" type="number" placeholder="Ej: 1" :class="darkMode ? 'w-full rounded-2xl border border-gray-700 bg-gray-700 px-4 py-3 text-white placeholder-gray-500 focus:border-gray-600 focus:ring-gray-600/25' : 'w-full rounded-2xl border border-indigo-200 bg-blue-50 px-4 py-3 text-blue-950 placeholder-blue-400 focus:border-indigo-400 focus:ring-indigo-400/25'" required />
            <p v-if="errors.id_depa" class="mt-1 text-sm text-red-600">{{ errors.id_depa }}</p>
          </div>
          <div>
            <label :class="darkMode ? 'mb-2 block text-sm font-semibold text-gray-200' : 'mb-2 block text-sm font-semibold text-blue-950'">Monto</label>
            <input v-model="form.monto" type="number" step="0.01" placeholder="Ej: 150.00" :class="darkMode ? 'w-full rounded-2xl border border-gray-700 bg-gray-700 px-4 py-3 text-white placeholder-gray-500 focus:border-gray-600 focus:ring-gray-600/25' : 'w-full rounded-2xl border border-indigo-200 bg-blue-50 px-4 py-3 text-blue-950 placeholder-blue-400 focus:border-indigo-400 focus:ring-indigo-400/25'" required />
            <p v-if="errors.monto" class="mt-1 text-sm text-red-600">{{ errors.monto }}</p>
          </div>
          <div>
            <label :class="darkMode ? 'mb-2 block text-sm font-semibold text-gray-200' : 'mb-2 block text-sm font-semibold text-blue-950'">Fecha</label>
            <input v-model="form.fecha" type="date" :class="darkMode ? 'w-full rounded-2xl border border-gray-700 bg-gray-700 px-4 py-3 text-white placeholder-gray-500 focus:border-gray-600 focus:ring-gray-600/25' : 'w-full rounded-2xl border border-indigo-200 bg-blue-50 px-4 py-3 text-blue-950 placeholder-blue-400 focus:border-indigo-400 focus:ring-indigo-400/25'" required />
            <p v-if="errors.fecha" class="mt-1 text-sm text-red-600">{{ errors.fecha }}</p>
          </div>
          <label :class="darkMode ? 'inline-flex items-center gap-3 rounded-2xl border border-gray-700 bg-gray-700 px-4 py-3 text-white' : 'inline-flex items-center gap-3 rounded-2xl border border-indigo-200 bg-blue-50 px-4 py-3'">
            <input type="checkbox" v-model="form.efectuado" class="h-4 w-4 rounded text-indigo-600" />
            <span :class="darkMode ? 'text-gray-100' : 'text-blue-900'">Pago efectuado</span>
          </label>
          <button type="submit" :disabled="loading" class="btn w-full" :class="{ 'opacity-50 cursor-not-allowed': loading }">
            {{ loading ? 'Guardando...' : 'Guardar Pago' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, inject } from 'vue';
import axios from 'axios';

defineProps({ darkMode: { type: Boolean, default: false } });

const toast = inject('toast');
const pagos = ref([]);
const form = ref({ id_depa: '', monto: '', fecha: '', efectuado: false });
const loading = ref(false);
const errors = ref({});

const load = async () => {
  try {
    const response = await axios.get('/api/pagos');
    pagos.value = response.data;
  } catch (error) {
    toast?.value?.addAlert('No se pudo cargar los pagos', 'Error', 'error');
  }
};

const save = async () => {
  loading.value = true;
  errors.value = {};

  try {
    await axios.post('/api/pagos', form.value);
    toast?.value?.addAlert('Pago registrado exitosamente', 'Éxito', 'success');
    form.value = { id_depa: '', monto: '', fecha: '', efectuado: false };
    await load();
  } catch (error) {
    if (error.response?.data?.errors) {
      errors.value = error.response.data.errors;
      toast?.value?.addAlert('Por favor revisa los campos requeridos', 'Error en validación', 'error');
    } else {
      toast?.value?.addAlert('No se pudo guardar el pago', 'Error', 'error');
    }
  } finally {
    loading.value = false;
  }
};

onMounted(load);
</script>
