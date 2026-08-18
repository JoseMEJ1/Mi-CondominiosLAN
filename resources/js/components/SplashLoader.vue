<template>
  <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
    <div class="flex flex-col items-center gap-4">
      <!-- Pure Car Loader -->
      <div class="relative w-56 h-20 bg-transparent flex items-center justify-center">
        <!-- Road -->
        <div class="absolute bottom-0 left-0 right-0 h-4 bg-gray-800 rounded-full border-t border-indigo-600"></div>

        <!-- Car (moving) -->
        <div class="absolute bottom-4" :style="{ left: `${progressPos}%`, transition: 'left 0.35s linear' }">
          <div class="relative w-14 h-8 bg-indigo-500 rounded-lg shadow-2xl flex items-center justify-center">
            <div class="absolute w-6 h-3 bg-blue-200 rounded-sm left-2"></div>
            <div class="absolute w-3 h-3 bg-blue-100 rounded-sm right-2"></div>
          </div>
          <div class="flex justify-between mt-1">
            <div class="w-3 h-3 bg-gray-700 rounded-full animate-spin-slow mr-3"></div>
            <div class="w-3 h-3 bg-gray-700 rounded-full animate-spin-slow"></div>
          </div>
        </div>
      </div>

      <!-- Small progress text -->
      <div class="text-center">
        <p class="text-sm text-indigo-300">Cargando CondominiosLAN</p>
        <p class="text-xs text-gray-400">{{ progress }}%</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';

const visible = ref(true);
const progress = ref(0);
const progressPos = ref(5); // percentage left position of car
let interval;
let maxTimer;

const startProgress = () => {
  let current = 0;
  interval = setInterval(() => {
    if (current < 95) {
      current += 5 + Math.random() * 8; // increments 5-13
      if (current > 95) current = 95;
      progress.value = Math.floor(current);
      progressPos.value = 5 + progress.value * 0.9; // map to left % (5% to ~95%)
    }
  }, 300);

  // Safety: force complete after 7 seconds
  maxTimer = setTimeout(() => {
    completeAndHide();
  }, 7000);
};

const completeAndHide = () => {
  progress.value = 100;
  progressPos.value = 98;
  clearInterval(interval);
  clearTimeout(maxTimer);
  setTimeout(() => {
    visible.value = false;
    // emit event in case parent listens
    // (can't use defineEmits in script-setup with defineExpose already used)
  }, 400);
};

onMounted(() => {
  startProgress();
});

onBeforeUnmount(() => {
  clearInterval(interval);
  clearTimeout(maxTimer);
});

// Expose finishLoading to parent
defineExpose({
  finishLoading: () => {
    completeAndHide();
  }
});
</script>

<style>
@keyframes spin-slow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.animate-spin-slow {
  animation: spin-slow 0.9s linear infinite;
}
</style>
