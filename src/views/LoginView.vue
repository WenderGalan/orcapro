<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const formError = ref('')

const submit = async () => {
  formError.value = ''

  try {
    await authStore.login(email.value, password.value)
    const redirect = route.query.redirect || '/app/dashboard'
    await router.push(redirect)
  } catch (error) {
    formError.value = 'Não foi possível entrar. Verifique suas credenciais.'
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 app-gradient px-4">
    <div class="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 shadow-soft">
      <div class="text-center">
        <!-- Logo -->
        <div class="mb-6">
          <img
            src="@/assets/logo.png"
            alt="OrçaPro Logo"
            class="h-40 w-auto mx-auto"
          >
        </div>

        <p class="text-2xl font-semibold text-slate-900 dark:text-slate-100">Acesse o OrçaPro</p>
        <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Gerencie orçamentos e agenda em um só lugar.</p>
      </div>

      <form class="mt-8 space-y-4" @submit.prevent="submit">
        <div>
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">E-mail</label>
          <input
            v-model="email"
            type="email"
            class="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            placeholder="voce@email.com"
            required
          >
        </div>

        <div>
          <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Senha</label>
          <input
            v-model="password"
            type="password"
            class="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            placeholder="Sua senha"
            required
          >
        </div>

        <p v-if="formError" class="rounded-xl bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 px-4 py-2 text-sm text-rose-600 dark:text-rose-400">
          {{ formError }}
        </p>

        <button
          type="submit"
          class="flex w-full items-center justify-center rounded-xl bg-brand-600 hover:bg-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-soft transition disabled:cursor-not-allowed disabled:opacity-70"
          :disabled="authStore.loading"
        >
          {{ authStore.loading ? 'Entrando...' : 'Entrar' }}
        </button>
      </form>
    </div>
  </div>
</template>

