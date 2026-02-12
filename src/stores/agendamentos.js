import { defineStore } from 'pinia'
import {
  subscribeToAgendamentos,
  createAgendamento,
  updateAgendamento,
  cancelAgendamento
} from '../services/agendamentos'
import { useAuthStore } from './auth'

export const useAgendamentosStore = defineStore('agendamentos', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
    listener: null
  }),
  getters: {
    agendamentos: (state) => state.items,
    getByDate: (state) => (date) =>
      state.items.filter((agendamento) => agendamento.data === date)
  },
  actions: {
    reset() {
      this.items = []
      this.loading = false
      this.error = null
      this.listener?.()
      this.listener = null
    },
    async init() {
      const authStore = useAuthStore()
      if (!authStore.user) {
        this.reset()
        return
      }

      this.loading = true
      this.error = null

      try {
        this.listener?.()
        this.listener = subscribeToAgendamentos(authStore.user.uid, (snapshot) => {
          this.items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
          this.loading = false
        })
      } catch (error) {
        this.error = error
        this.loading = false
      }
    },
    async create(payload) {
      const authStore = useAuthStore()
      if (!authStore.user) throw new Error('Usuário não autenticado')
      return createAgendamento(authStore.user.uid, payload)
    },
    async update(id, payload) {
      return updateAgendamento(id, payload)
    },
    async cancel(id) {
      return cancelAgendamento(id)
    }
  }
})

