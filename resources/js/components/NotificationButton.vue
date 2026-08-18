<template>
  <div class="relative">
    <button @click="toggleOpen" class="relative inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition">
      <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0 1 18 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0a3 3 0 11-6 0h6z"></path></svg>
      <span class="sr-only">Notificaciones</span>
      <transition name="badge-pulse">
        <span v-if="count > 0" class="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1.5 text-[0.65rem] font-semibold">{{ count }}</span>
      </transition>
    </button>

    <transition name="fade-scale">
      <div v-if="open" class="absolute right-0 mt-2 w-80 rounded-lg bg-white shadow-lg border p-3 z-50">
        <div class="flex items-center justify-between mb-2">
          <h3 class="font-semibold">Notificaciones</h3>
          <button class="text-sm text-gray-500" @click="markAllRead">Marcar todas</button>
        </div>
        <div class="max-h-64 overflow-y-auto">
          <div v-for="n in notifications" :key="n.id" class="py-2 border-b last:border-b-0">
            <a :href="n.data.route || '#'" @click.prevent="openNotification(n)">
              <div class="text-sm font-medium">{{ n.data.title }}</div>
              <div class="text-xs text-gray-500">{{ n.data.body }}</div>
            </a>
          </div>
          <div v-if="notifications.length === 0" class="text-sm text-gray-500">No hay notificaciones</div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, inject } from 'vue';
import axios from 'axios';

const toast = inject('toast');
const count = ref(0);
const notifications = ref([]);
const open = ref(false);

const load = async () => {
  try {
    const res = await axios.get('/api/notifications');
    notifications.value = res.data.notifications || res.data.alerts || [];
    count.value = notifications.value.length;
  } catch (e) {
    // ignore
  }
};

onMounted(() => {
  load();
  if (window.Echo) {
    window.Echo.channel('notificaciones').listen('NotificacionCreada', (e) => {
      // push basic structure; backend broadcasts generic payload
      const payload = e?.data ?? e?.notification ?? { title: 'Nueva notificación', body: '' };
      const item = {
        id: Date.now(),
        data: payload,
      };
      notifications.value.unshift(item);
      count.value = notifications.value.length;
      // show small toast
      if (toast?.value?.addAlert) {
        toast.value.addAlert(payload.body || payload.title || 'Tienes una nueva notificación');
      } else {
        window.dispatchEvent(new CustomEvent('show-alert', { detail: { message: payload.body || payload.title } }));
      }
    });
  }
});

const toggleOpen = () => (open.value = !open.value);

const markAllRead = () => {
  count.value = 0;
};

const openNotification = (n) => {
  // Navigate to details using route in payload
  if (n.data.route) {
    window.location.href = n.data.route;
  } else {
    if (toast?.value?.addAlert) toast.value.addAlert(n.data.body || 'Abrir notificación', n.data.title || 'Notificación', 'info');
  }
  // Optionally mark as read
};
</script>

<style scoped>
.badge-pulse-enter-active {
  transition: transform .25s ease, opacity .25s ease;
}
.badge-pulse-enter-from { transform: scale(0.6); opacity: 0; }
.fade-scale-enter-active { transition: all .18s ease; }
.fade-scale-enter-from { transform: scale(0.96); opacity: 0; }
</style>