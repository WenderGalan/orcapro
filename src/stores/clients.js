import { defineStore } from 'pinia'
import {
  subscribeToClients,
  createClient,
  updateClient,
  deleteClient
} from '../services/clients'
import { useAuthStore } from './auth'

export const useClientsStore = defineStore('clients', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
    listener: null
  }),
  getters: {
    clients: (state) => state.items,
    getById: (state) => (id) => state.items.find((client) => client.id === id)
  },
  actions: {
    reset() {
      this.items = []
      this.loading = false
      this.error = null
      if (this.listener) {
        this.listener()
        this.listener = null
      }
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
        this.listener = subscribeToClients(authStore.user.uid, (snapshot) => {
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
      return createClient(authStore.user.uid, payload)
    },
    async update(id, payload) {
      return updateClient(id, payload)
    },
    async remove(id) {
      return deleteClient(id)
    }
  }
})

