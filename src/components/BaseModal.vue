<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '' },
  widthClass: { type: String, default: 'max-w-2xl' },
  hideHeader: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue'])

const open = computed(() => props.modelValue)

const close = () => emit('update:modelValue', false)
</script>

<template>
  <teleport to="body">
    <transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 dark:bg-slate-900/60 px-4 py-10"
        @click.self="close"
      >
        <transition name="slide">
          <div :class="['w-full rounded-3xl bg-white dark:bg-slate-900 shadow-2xl', widthClass]">
            <header v-if="!hideHeader" class="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4">
              <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">{{ title }}</h2>
              <button
                type="button"
                class="rounded-full p-2 text-slate-400 dark:text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-300"
                @click="close"
              >
                ✕
              </button>
            </header>

            <div class="max-h-[80vh] overflow-y-auto px-6 py-6">
              <slot />
            </div>
          </div>
        </transition>
      </div>
    </transition>
  </teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style>

