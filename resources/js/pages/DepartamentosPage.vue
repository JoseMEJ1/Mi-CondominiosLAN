<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 rounded-[2rem] border shadow-lg transition-colors duration-300 p-6 sm:flex-row sm:items-center sm:justify-between" :class="darkMode ? 'border-gray-700 bg-gray-800 shadow-gray-900/50' : 'border-indigo-200 bg-white/95 shadow-indigo-200/30'">
      <div>
        <h2 :class="darkMode ? 'text-2xl font-semibold text-white' : 'text-2xl font-semibold text-blue-950'">Departamentos</h2>
        <p :class="darkMode ? 'mt-1 text-gray-400' : 'mt-1 text-blue-700'">Administra los departamentos y su estado de morosidad.</p>
      </div>
      <button @click="toggleForm" class="btn">{{ showForm ? 'Cancelar' : 'Agregar Departamento' }}</button>
    </div>

    <div v-if="showForm" class="rounded-[2rem] p-6 shadow-lg shadow-indigo-200/30 border transition-colors duration-300" :class="darkMode ? 'border-gray-700 bg-gray-800' : 'border-indigo-200 bg-white/95'">
      <form @submit.prevent="save" class="grid gap-4">
        <div>
          <label :class="darkMode ? 'mb-2 block text-sm font-semibold text-white' : 'mb-2 block text-sm font-semibold text-blue-950'">Número o nombre</label>
          <input v-model="form.depa" placeholder="Ej: Apt. 101" class="w-full rounded-2xl border px-4 py-3 text-sm transition-colors duration-300" :class="darkMode ? 'border-gray-600 bg-gray-700 text-white placeholder-gray-500 focus:border-indigo-400 focus:ring-indigo-400/25' : 'border-indigo-200 bg-blue-50 text-blue-950 placeholder-blue-400 focus:border-indigo-400 focus:ring-indigo-400/25'" required />
          <p v-if="errors.depa" class="mt-1 text-sm text-red-600">{{ errors.depa }}</p>
        </div>
        <div>
          <label :class="darkMode ? 'mb-2 block text-sm font-semibold text-white' : 'mb-2 block text-sm font-semibold text-blue-950'">Código</label>
          <input v-model="form.codigo" placeholder="Ej: A-101" class="w-full rounded-2xl border px-4 py-3 text-sm transition-colors duration-300" :class="darkMode ? 'border-gray-600 bg-gray-700 text-white placeholder-gray-500 focus:border-indigo-400 focus:ring-indigo-400/25' : 'border-indigo-200 bg-blue-50 text-blue-950 placeholder-blue-400 focus:border-indigo-400 focus:ring-indigo-400/25'" required />
          <p v-if="errors.codigo" class="mt-1 text-sm text-red-600">{{ errors.codigo }}</p>
        </div>
        <label class="inline-flex items-center gap-3 rounded-2xl border px-4 py-3 transition-colors duration-300" :class="darkMode ? 'border-gray-600 bg-gray-700' : 'border-indigo-200 bg-blue-50'">
          <input type="checkbox" v-model="form.moroso" class="h-4 w-4 rounded text-indigo-600" />
          <span :class="darkMode ? 'text-gray-300' : 'text-blue-900'">Marcar como moroso</span>
        </label>
        <button type="submit" :disabled="loading" class="btn w-full" :class="{ 'opacity-50 cursor-not-allowed': loading }">
          {{ loading ? 'Guardando...' : 'Guardar Departamento' }}
        </button>
      </form>
    </div>

    <div class="overflow-x-auto rounded-[2rem] p-6 shadow-lg border transition-colors duration-300" :class="darkMode ? 'border-gray-700 bg-gray-800 shadow-gray-900/50' : 'border-indigo-200 bg-white/95 shadow-indigo-200/30'">
      <table class="min-w-full text-left text-sm">
        <thead class="rounded-3xl border-b" :class="darkMode ? 'border-gray-700 bg-gray-700 text-gray-300' : 'border-indigo-200 bg-blue-100 text-blue-900'">
          <tr>
            <th class="py-4 px-4 font-semibold">Departamento</th>
            <th class="py-4 px-4 font-semibold">Código</th>
            <th class="py-4 px-4 font-semibold">Estado</th>
          </tr>
        </thead>
        <tbody class="divide-y" :class="darkMode ? 'divide-gray-700' : 'divide-indigo-200'">
          <tr v-for="depa in departamentos" :key="depa.id" :class="darkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-blue-50 text-blue-900'">
            <td class="py-4 px-4">{{ depa.depa }}</td>
            <td class="py-4 px-4">{{ depa.codigo }}</td>
            <td class="py-4 px-4">
              <span :class="depa.moroso ? 'rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-600' : 'rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-600'">
                {{ depa.moroso ? '⚠ Moroso' : '✓ Al día' }}
              </span>
            </td>
          </tr>
          <tr v-if="departamentos.length === 0">
            <td colspan="3" :class="darkMode ? 'py-8 px-4 text-center text-gray-500' : 'py-8 px-4 text-center text-blue-700'">
              No hay departamentos registrados
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, inject } from 'vue';
import axios from 'axios';

defineProps({
  darkMode: {
    type: Boolean,
    default: false,
  },
});

const toast = inject('toast');
const departamentos = ref([]);
const showForm = ref(false);
const loading = ref(false);
const errors = ref({});
const form = ref({ depa: '', codigo: '', moroso: false });

const toggleForm = () => {
  showForm.value = !showForm.value;
  if (!showForm.value) {
    form.value = { depa: '', codigo: '', moroso: false };
    errors.value = {};
  }
};

const load = async () => {
  try {
    const response = await axios.get('/api/departamentos');
    departamentos.value = response.data;
  } catch (error) {
    toast?.value?.addAlert('No se pudo cargar los departamentos', 'Error', 'error');
  }
};

const save = async () => {
  loading.value = true;
  errors.value = {};

  try {
    await axios.post('/api/departamentos', form.value);
    toast?.value?.addAlert('Departamento agregado exitosamente', 'Éxito', 'success');
    form.value = { depa: '', codigo: '', moroso: false };
    showForm.value = false;
    await load();
  } catch (error) {
    if (error.response?.data?.errors) {
      errors.value = error.response.data.errors;
      toast?.value?.addAlert('Por favor revisa los campos requeridos', 'Error en validación', 'error');
    } else {
      toast?.value?.addAlert('No se pudo guardar el departamento', 'Error', 'error');
    }
  } finally {
    loading.value = false;
  }
};

onMounted(load);
</script>
