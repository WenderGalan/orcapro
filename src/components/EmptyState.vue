<script setup>
const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  ctaLabel: { type: String, default: '' }
})

const emit = defineEmits(['cta'])
</script>

<template>
  <div class="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-8 py-16 text-center">
    <div class="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
      ✨
    </div>
    <p class="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">{{ title }}</p>
    <p class="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
      {{ description }}
    </p>
    <button
      v-if="props.ctaLabel"
      type="button"
      class="mt-6 rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
      @click="emit('cta')"
    >
      {{ props.ctaLabel }}
    </button>
  </div>
</template>
