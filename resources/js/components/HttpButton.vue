<template>
  <button :disabled="loading" @click="handleClick" class="btn inline-flex items-center gap-2">
    <span v-if="!loading"><slot>Enviar</slot></span>
    <span v-else class="flex items-center gap-2"><LoadingSpinner /> Procesando...</span>
  </button>
</template>

<script setup>
import { ref, inject } from 'vue';
import LoadingSpinner from './LoadingSpinner.vue';
const props = defineProps({
  action: { type: Function, required: true },
  successMessage: { type: String, default: 'Operación completada' },
  errorMessage: { type: String, default: 'Ocurrió un error' },
});

const loading = ref(false);
const toast = inject('toast');

const handleClick = async () => {
  loading.value = true;
  try {
    const res = await props.action();
    if (toast?.value?.addAlert) {
      toast.value.addAlert(props.successMessage, 'Éxito', 'success');
    } else {
      window.dispatchEvent(new CustomEvent('show-alert', { detail: { message: props.successMessage, type: 'success' } }));
    }
    return res;
  } catch (e) {
    if (toast?.value?.addAlert) {
      toast.value.addAlert(props.errorMessage, 'Error', 'error');
    } else {
      window.dispatchEvent(new CustomEvent('show-alert', { detail: { message: props.errorMessage, type: 'error' } }));
    }
    throw e;
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.btn { @apply inline-flex items-center justify-center rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition; }
</style>