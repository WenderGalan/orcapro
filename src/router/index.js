import { createRouter, createWebHistory } from 'vue-router'
import { authReady } from '../services/auth'
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { layout: 'auth' }
  },
  {
    path: '/',
    redirect: '/app/dashboard'
  },
  {
    path: '/app',
    component: () => import('../views/AppShell.vue'),
    meta: { requiresAuth: true, layout: 'app' },
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('../views/DashboardView.vue')
      },
      {
        path: 'clientes',
        name: 'clientes',
        component: () => import('../views/ClientesView.vue')
      },
      {
        path: 'orcamentos',
        name: 'orcamentos',
        component: () => import('../views/OrcamentosView.vue')
      },
      {
        path: 'agenda',
        name: 'agenda',
        component: () => import('../views/AgendaView.vue')
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/app/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  if (!to.meta.requiresAuth) {
    if (to.path === '/login') {
      await authReady
      return authStore.user ? '/app/dashboard' : true
    }
    return true
  }

  await authReady

  if (!authStore.user) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  return true
})

export default router

