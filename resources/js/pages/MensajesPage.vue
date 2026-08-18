<template>
  <div class="space-y-6">
    <div :class="darkMode ? 'rounded-[2rem] border border-gray-700 bg-gray-800 p-6 shadow-lg shadow-gray-900/30' : 'rounded-[2rem] border border-indigo-200 bg-white/95 p-6 shadow-lg shadow-indigo-200/30'">
      <div>
        <h2 :class="darkMode ? 'text-2xl font-semibold text-white' : 'text-2xl font-semibold text-blue-950'">Mensajes</h2>
        <p :class="darkMode ? 'mt-1 text-gray-400' : 'mt-1 text-blue-700'">Envía mensajes entre departamentos y residentes o publica un aviso al chat general.</p>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
      <div :class="darkMode ? 'rounded-[2rem] bg-gray-800 p-6 shadow-lg shadow-gray-900/30 border border-gray-700' : 'rounded-[2rem] bg-white/95 p-6 shadow-lg shadow-indigo-200/30 border border-indigo-200'">
        <div class="space-y-4">
         <div v-for="message in mensajes" :key="message.id" :class="darkMode ? 'rounded-3xl border border-gray-700 bg-gray-700 p-4 transition hover:border-gray-600' : 'rounded-3xl border border-indigo-200 bg-blue-50 p-4 transition hover:border-indigo-400'">
           <div :class="darkMode ? 'flex items-center justify-between text-xs uppercase tracking-[0.2em] text-gray-400' : 'flex items-center justify-between text-xs uppercase tracking-[0.2em] text-blue-700'">
              <span class="font-semibold">{{ getUserName(message.id_remitente) }}</span>
              <span>{{ formatDate(message.created_at) }}</span>
            </div>
           <p :class="darkMode ? 'mt-3 text-gray-100' : 'mt-3 text-blue-900'">{{ message.mensaje }}</p>
            <div class="mt-2 flex items-center gap-2">
              <span v-if="message.id_destinatario === null" class="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-700">Chat general</span>
             <span v-else :class="darkMode ? 'text-xs text-gray-400' : 'text-xs text-blue-700'">→ {{ getUserName(message.id_destinatario) }}</span>
            </div>
          </div>
         <div v-if="mensajes.length === 0" :class="darkMode ? 'rounded-3xl border border-dashed border-gray-700 bg-gray-700 p-6 text-center text-sm text-gray-400' : 'rounded-3xl border border-dashed border-indigo-200 bg-blue-50 p-6 text-center text-sm text-blue-700'">
            No hay mensajes disponibles.
          </div>
        </div>
      </div>

      <div :class="darkMode ? 'rounded-[2rem] bg-gray-800 p-6 shadow-lg shadow-gray-900/30 border border-gray-700' : 'rounded-[2rem] bg-white/95 p-6 shadow-lg shadow-indigo-200/30 border border-indigo-200'">
        <h3 :class="darkMode ? 'mb-4 text-lg font-semibold text-white' : 'mb-4 text-lg font-semibold text-blue-950'">Enviar mensaje</h3>
        <form @submit.prevent="send" class="space-y-4">
          <div v-if="isAdmin">
           <label :class="darkMode ? 'flex items-center gap-3 rounded-2xl border border-gray-700 bg-gray-700 px-4 py-3 text-sm text-gray-100' : 'flex items-center gap-3 rounded-2xl border border-indigo-200 bg-blue-50 px-4 py-3 text-sm text-blue-900'">
              <input type="checkbox" v-model="form.is_general" class="h-4 w-4 rounded text-indigo-600" />
              <span>Enviar al chat general (solo administrador)</span>
            </label>
          </div>

          <div v-if="!form.is_general">
           <label :class="darkMode ? 'mb-2 block text-xs uppercase tracking-[0.2em] text-gray-400 font-semibold' : 'mb-2 block text-xs uppercase tracking-[0.2em] text-indigo-600 font-semibold'">Para:</label>
           <select v-model="form.id_destinatario" :class="darkMode ? 'w-full rounded-2xl border border-gray-700 bg-gray-700 px-4 py-3 text-gray-100 focus:border-gray-600 focus:ring-gray-600/25' : 'w-full rounded-2xl border border-indigo-200 bg-blue-50 px-4 py-3 text-blue-950 focus:border-indigo-400 focus:ring-indigo-400/25'">
              <option value="">Seleccionar destinatario</option>
              <option v-for="user in users" :key="user.id" :value="user.id">
                {{ user.name }}
              </option>
            </select>
          </div>

          <div>
           <label :class="darkMode ? 'mb-2 block text-xs uppercase tracking-[0.2em] text-gray-400 font-semibold' : 'mb-2 block text-xs uppercase tracking-[0.2em] text-indigo-600 font-semibold'">Mensaje:</label>
           <textarea v-model="form.mensaje" rows="5" placeholder="Escribe tu mensaje aquí..." :class="darkMode ? 'w-full rounded-2xl border border-gray-700 bg-gray-700 px-4 py-3 text-gray-100 placeholder-gray-500 focus:border-gray-600 focus:ring-gray-600/25' : 'w-full rounded-2xl border border-indigo-200 bg-blue-50 px-4 py-3 text-blue-950 placeholder-blue-400 focus:border-indigo-400 focus:ring-indigo-400/25'"></textarea>
            <p v-if="errors.mensaje" class="mt-1 text-sm text-red-600">{{ errors.mensaje }}</p>
          </div>
          <button type="submit" :disabled="loading" class="btn w-full" :class="{ 'opacity-50 cursor-not-allowed': loading }">
            {{ loading ? 'Enviando...' : 'Enviar' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, inject } from 'vue';
import axios from 'axios';

defineProps({ darkMode: { type: Boolean, default: false } });

const toast = inject('toast');
const mensajes = ref([]);
const users = ref([]);
const currentUser = ref(null);
const loading = ref(false);
const errors = ref({});
const form = ref({ id_destinatario: '', mensaje: '', is_general: false });

const isAdmin = computed(() => currentUser.value?.role === 'admin');

const loadMessages = async () => {
  try {
    const response = await axios.get('/api/mensajes');
    mensajes.value = response.data;
  } catch (error) {
    toast?.value?.addAlert('No se pudo cargar los mensajes', 'Error', 'error');
  }
};

const loadUsers = async () => {
  try {
    const response = await axios.get('/api/users');
    users.value = response.data;
  } catch (error) {
    toast?.value?.addAlert('No se pudo cargar los usuarios', 'Error', 'error');
  }
};

const loadCurrentUser = async () => {
  try {
    const response = await axios.get('/api/user');
    currentUser.value = response.data;
  } catch (error) {
    console.warn(error);
  }
};

const getUserName = (userId) => {
  if (!userId) return 'Chat general';
  const user = users.value.find((u) => u.id === userId);
  return user ? user.name : `Usuario ${userId}`;
};

const formatDate = (value) => {
  if (!value) return '';
  return new Date(value).toLocaleString('es-ES', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const send = async () => {
  loading.value = true;
  errors.value = {};

  try {
    if (!form.value.is_general && !form.value.id_destinatario) {
      toast?.value?.addAlert('Selecciona un destinatario o marca el chat general', 'Advertencia', 'warning');
      return;
    }

    if (!form.value.mensaje.trim()) {
      toast?.value?.addAlert('El mensaje no puede estar vacío', 'Advertencia', 'warning');
      return;
    }

    await axios.post('/api/mensajes', {
      mensaje: form.value.mensaje,
      id_destinatario: form.value.is_general ? null : form.value.id_destinatario,
      is_general: form.value.is_general,
    });

    const messageType = form.value.is_general ? 'Chat general' : 'Mensaje privado';
    toast?.value?.addAlert(`${messageType} enviado exitosamente`, 'Éxito', 'success');
    form.value = { id_destinatario: '', mensaje: '', is_general: false };
    await loadMessages();
  } catch (error) {
    if (error.response?.data?.errors) {
      errors.value = error.response.data.errors;
      toast?.value?.addAlert('Por favor revisa el mensaje', 'Error en validación', 'error');
    } else {
      toast?.value?.addAlert('No se pudo enviar el mensaje', 'Error', 'error');
    }
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadMessages();
  loadUsers();
  loadCurrentUser();

  if (window.Echo) {
    window.Echo.channel('mensajes').listen('MensajeEnviado', (e) => {
      const newMsg = e.mensaje ?? e?.data?.mensaje ?? e;
      // normalize created_at
      if (newMsg) {
        mensajes.value.push(newMsg);
      }
    });
  }
});
</script>
