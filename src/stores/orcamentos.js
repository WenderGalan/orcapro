import { defineStore } from 'pinia'
import {
  subscribeToOrcamentos,
  createOrcamento,
  updateOrcamento,
  updateOrcamentoStatus
} from '../services/orcamentos'
import { downloadOrcamentoPdf } from '../services/pdf'
import { createAgendamentoFromOrcamento } from '../services/agendamentos'
import { useAuthStore } from './auth'
import { useClientsStore } from './clients'

export const useOrcamentosStore = defineStore('orcamentos', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
    listener: null
  }),
  getters: {
    orcamentos: (state) => state.items,
    getById: (state) => (id) => state.items.find((orcamento) => orcamento.id === id)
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
        this.listener = subscribeToOrcamentos(authStore.user.uid, (snapshot) => {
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
      return createOrcamento(authStore.user.uid, payload)
    },
    async update(id, payload) {
      return updateOrcamento(id, payload)
    },
    async changeStatus(id, status) {
      return updateOrcamentoStatus(id, status)
    },
    async downloadPdf(id) {
      const orcamento = this.getById(id)
      if (!orcamento) return

      const clientsStore = useClientsStore()
      const cliente = clientsStore.getById(orcamento.clienteId) || {}
      downloadOrcamentoPdf(orcamento, cliente)
    },
    async approveAndSchedule(id, agendamentoPayload) {
      const authStore = useAuthStore()
      if (!authStore.user) throw new Error('Usuário não autenticado')

      return createAgendamentoFromOrcamento(
        authStore.user.uid,
        id,
        agendamentoPayload
      )
    }
  }
})

