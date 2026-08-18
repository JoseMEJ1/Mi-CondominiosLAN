<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 px-4 py-14">
    <div class="mx-auto max-w-md rounded-[2rem] border border-blue-900 bg-slate-900/95 p-8 shadow-2xl shadow-slate-950/40">
      <div class="mb-8 text-center">
        <p class="text-sm uppercase tracking-[0.3em] text-blue-300">Comienza ahora</p>
        <h2 class="mt-4 text-3xl font-semibold text-white">Registro</h2>
        <p class="mt-2 text-sm text-slate-300">Crea una cuenta para administrar tu condominio fácilmente.</p>
      </div>

      <form @submit.prevent="submit" class="space-y-5">
        <div>
          <label class="block text-sm font-medium text-slate-300">Nombre completo</label>
          <input v-model="form.name" required class="mt-2 block w-full rounded-2xl border border-blue-800 bg-slate-800/80 px-4 py-3 text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:ring-blue-500/25" :disabled="loading" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-300">Correo</label>
          <input v-model="form.email" type="email" required class="mt-2 block w-full rounded-2xl border border-blue-800 bg-slate-800/80 px-4 py-3 text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:ring-blue-500/25" :disabled="loading" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-300">Contraseña</label>
          <input v-model="form.password" type="password" required class="mt-2 block w-full rounded-2xl border border-blue-800 bg-slate-800/80 px-4 py-3 text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:ring-blue-500/25" :disabled="loading" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-300">Confirmar contraseña</label>
          <input v-model="form.password_confirmation" type="password" required class="mt-2 block w-full rounded-2xl border border-blue-800 bg-slate-800/80 px-4 py-3 text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:ring-blue-500/25" :disabled="loading" />
        </div>
        <button type="submit" :disabled="loading" class="w-full rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
          <span v-if="loading">Registrando...</span>
          <span v-else>Registrar</span>
        </button>
      </form>

      <p class="mt-6 text-center text-sm text-slate-400">¿Ya tienes cuenta? <router-link to="/login" class="font-semibold text-blue-300 hover:text-blue-400">Iniciar sesión</router-link></p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const form = reactive({ name: '', email: '', password: '', password_confirmation: '' });
const loading = ref(false);

const submit = async () => {
  loading.value = true;
  try {
    await axios.get('/sanctum/csrf-cookie');
    await axios.post('/api/register', form);
    localStorage.setItem('condo_user', 'authenticated');
    router.push('/dashboard');
  } catch (error) {
    alert('Error al registrar');
  } finally {
    loading.value = false;
  }
};
</script>
