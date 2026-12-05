<script setup lang="ts">
import AppIcon from "./AppIcon.vue";

defineProps<{
  message: string;
}>();

defineEmits<{
  (e: "dismiss"): void;
}>();
</script>

<template>
  <Transition name="toast-fade">
    <div v-if="message" class="toast-container" role="status" aria-live="polite">
      <div class="toast-card">
        <span class="icon-inline">
          <AppIcon name="check-circle" :size="16" />
          <span>{{ message }}</span>
        </span>
        <button
          type="button"
          class="toast-close-btn"
          title="关闭提示"
          aria-label="关闭提示"
          @click="$emit('dismiss')"
        >
          <AppIcon name="x" :size="14" />
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}
</style>
