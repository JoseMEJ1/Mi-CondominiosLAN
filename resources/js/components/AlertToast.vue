<template>
  <Teleport to="body">
    <div class="fixed right-4 top-4 z-50 flex flex-col gap-2 pointer-events-none">
      <Transition
        v-for="alert in alerts"
        :key="alert.id"
        name="slide-fade"
        @enter="onEnter"
        @leave="onLeave"
      >
        <div
          v-if="alert.visible"
          class="pointer-events-auto flex items-start gap-3 rounded-2xl border px-5 py-4 shadow-lg backdrop-blur-xl"
          :class="alertClasses(alert.type)"
        >
          <div class="mt-1 text-xl">
            {{ alertIcon(alert.type) }}
          </div>
          <div class="flex-1">
            <h3 class="font-semibold">{{ alert.title }}</h3>
            <p class="mt-1 text-sm opacity-90">{{ alert.message }}</p>
          </div>
          <button
            @click="removeAlert(alert.id)"
            class="mt-1 text-lg opacity-60 hover:opacity-100 transition"
          >
            ✕
          </button>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  darkMode: {
    type: Boolean,
    default: false,
  },
});

const alerts = ref([]);
let alertId = 0;

const alertClasses = (type) => {
  const baseClasses = 'border animate-in fade-in slide-in-from-top-4 duration-300';
  const typeClasses = {
    light: {
      success: 'bg-green-50/90 border-green-200 text-green-900',
      error: 'bg-red-50/90 border-red-200 text-red-900',
      warning: 'bg-yellow-50/90 border-yellow-200 text-yellow-900',
      info: 'bg-blue-50/90 border-blue-200 text-blue-900',
    },
    dark: {
      success: 'bg-green-900/90 border-green-700 text-green-100',
      error: 'bg-red-900/90 border-red-700 text-red-100',
      warning: 'bg-yellow-900/90 border-yellow-700 text-yellow-100',
      info: 'bg-blue-900/90 border-blue-700 text-blue-100',
    },
  };
  
  const theme = typeof darkMode !== 'undefined' && darkMode ? 'dark' : 'light';
  return `${baseClasses} ${typeClasses[theme][type] || typeClasses[theme].info}`;
};

const alertIcon = (type) => {
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  };
  return icons[type] || icons.info;
};

const addAlert = (message, title = '', type = 'info', duration = 4000) => {
  const id = ++alertId;
  const alert = {
    id,
    message,
    title: title || (type === 'success' ? 'Éxito' : type === 'error' ? 'Error' : 'Notificación'),
    type,
    visible: true,
  };

  alerts.value.push(alert);

  if (duration > 0) {
    setTimeout(() => removeAlert(id), duration);
  }

  return id;
};

const removeAlert = (id) => {
  const alert = alerts.value.find((a) => a.id === id);
  if (alert) {
    alert.visible = false;
    setTimeout(() => {
      alerts.value = alerts.value.filter((a) => a.id !== id);
    }, 300);
  }
};

const onEnter = (el) => {
  el.offsetHeight;
};

const onLeave = (el) => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(-10px)';
};

defineExpose({
  addAlert,
  removeAlert,
});
</script>

<style scoped>
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from {
  transform: translateX(10px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateX(10px);
  opacity: 0;
}
</style>
