<script setup>
import { computed, onBeforeUnmount, watch } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useUIStore } from '../stores/ui'
import { useRoute, useRouter } from 'vue-router'
import { useClientsStore } from '../stores/clients'
import { useOrcamentosStore } from '../stores/orcamentos'
import { useAgendamentosStore } from '../stores/agendamentos'
import logoUrl from '../assets/logo.png'

const authStore = useAuthStore()
const uiStore = useUIStore()
const route = useRoute()
const router = useRouter()
const clientsStore = useClientsStore()
const orcamentosStore = useOrcamentosStore()
const agendamentosStore = useAgendamentosStore()

const dataStores = [clientsStore, orcamentosStore, agendamentosStore]

const bootstrapStores = (hasUser) => {
  if (hasUser) {
    dataStores.forEach((store) => store.init?.())
  } else {
    dataStores.forEach((store) => store.reset?.())
  }
}

bootstrapStores(Boolean(authStore.user))

watch(
  () => authStore.user?.uid,
  (uid) => {
    bootstrapStores(Boolean(uid))
  }
)

onBeforeUnmount(() => bootstrapStores(false))

const navigation = [
  { name: 'Dashboard', to: '/app/dashboard', icon: 'chart' },
  { name: 'Clientes', to: '/app/clientes', icon: 'users' },
  { name: 'Orçamentos', to: '/app/orcamentos', icon: 'file' },
  { name: 'Agenda', to: '/app/agenda', icon: 'calendar' }
]

const activePath = computed(() => route.path)

const iconMap = {
  chart: 'M3 13h4v8H3v-8Zm7-6h4v14h-4V7Zm7-4h4v18h-4V3Z',
  users:
    'M7 20a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v1H7v-1Zm10.5-9a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7ZM6.5 11a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z',
  file: 'M6 2h7l5 5v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1.5V8h4.5L13 3.5Z',
  calendar:
    'M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V3a1 1 0 0 1 1-1Zm12 8H5v9h14v-9Z',
  menu: 'M3 12h18M3 6h18M3 18h18',
  close: 'M18 6L6 18M6 6l12 12',
  sun: 'M12 7c2.76 0 5 2.24 5 5s-2.24 5-5 5-5-2.24-5-5 2.24-5 5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm16 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 16v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z',
  moon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'
}

const handleLogout = async () => {
  try {
    await authStore.logout()
    await router.push('/login')
  } catch (error) {
    console.error('Logout error:', error)
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950 app-gradient">
    <!-- Mobile Sidebar Overlay -->
    <div
      v-if="uiStore.sidebarOpen"
      class="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
      @click="uiStore.closeSidebar"
    />

    <div class="flex min-h-screen">
      <!-- Desktop Sidebar -->
      <aside
        class="fixed left-0 top-0 hidden h-screen w-72 flex-col border-r border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-6 py-8 backdrop-blur lg:flex"
      >
        <div class="flex items-center justify-center">
          <img :src="logoUrl" alt="OrçaPro" class="h-24 w-auto max-w-full object-contain" />
        </div>

        <nav class="mt-10 flex-1 overflow-y-auto">
          <div class="flex flex-col gap-2">
            <router-link
              v-for="item in navigation"
              :key="item.to"
              :to="item.to"
              class="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition"
              :class="
                activePath.startsWith(item.to)
                  ? 'bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              "
            >
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path :d="iconMap[item.icon]" />
              </svg>
              {{ item.name }}
            </router-link>
          </div>
        </nav>

        <!-- Fixed Footer with User Info -->
        <div class="mt-auto flex-shrink-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4">
          <div class="flex items-center justify-between">
            <div class="min-w-0 flex-1">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Usuário logado</p>
              <p class="mt-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">{{ authStore.user?.email }}</p>
            </div>
            <button
              type="button"
              class="ml-3 rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-300"
              @click="handleLogout"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <!-- Mobile Sidebar -->
      <aside
        :class="[
          'fixed inset-y-0 left-0 z-50 w-72 flex-col border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-8 transition-transform duration-300 lg:hidden',
          uiStore.sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        ]"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center justify-center">
            <img :src="logoUrl" alt="OrçaPro" class="h-24 w-auto max-w-[240px] object-contain" />
          </div>
          <button
            type="button"
            class="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            @click="uiStore.closeSidebar"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path :d="iconMap.close" />
            </svg>
          </button>
        </div>

        <nav class="mt-10 flex flex-1 flex-col gap-2">
          <router-link
            v-for="item in navigation"
            :key="item.to"
            :to="item.to"
            class="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition"
            :class="
              activePath.startsWith(item.to)
                ? 'bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            "
            @click="uiStore.closeSidebar"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path :d="iconMap[item.icon]" />
            </svg>
            {{ item.name }}
          </router-link>
        </nav>

        <div class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4">
          <div class="flex items-center justify-between">
            <div class="min-w-0 flex-1">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Usuário logado</p>
              <p class="mt-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">{{ authStore.user?.email }}</p>
            </div>
            <button
              type="button"
              class="ml-3 rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-300"
              @click="handleLogout"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <div class="flex min-h-screen flex-1 flex-col lg:ml-72">
        <header class="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-4 py-4 backdrop-blur sm:px-6">
          <!-- Mobile Menu Button & Welcome -->
          <div class="flex items-center gap-4">
            <button
              type="button"
              class="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
              @click="uiStore.toggleSidebar"
            >
              <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path :d="iconMap.menu" />
              </svg>
            </button>
            <div class="hidden sm:block">
              <p class="text-sm text-slate-500 dark:text-slate-400">Bem-vindo</p>
              <p class="text-lg font-semibold text-slate-900 dark:text-slate-100">{{ authStore.user?.email }}</p>
            </div>
          </div>

          <!-- Theme Toggle -->
          <div class="flex items-center">
            <button
              type="button"
              class="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              @click="uiStore.toggleDarkMode"
            >
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                <path :d="uiStore.darkMode ? iconMap.sun : iconMap.moon" />
              </svg>
            </button>
          </div>
        </header>

        <main class="flex-1 overflow-hidden p-4 sm:px-6 sm:py-8">
          <div class="h-full w-full overflow-x-hidden">
            <router-view />
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

