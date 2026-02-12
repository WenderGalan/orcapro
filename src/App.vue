<script setup>
import { useAuthStore } from './stores/auth'

const authStore = useAuthStore()
</script>

<template>
  <div v-if="!authStore.ready" class="flex min-h-screen items-center justify-center bg-slate-50">
    <div class="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm text-slate-600 shadow-soft">
      Carregando sessão...
    </div>
  </div>

  <router-view v-else />
</template>
