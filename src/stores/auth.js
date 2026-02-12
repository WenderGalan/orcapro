import { defineStore } from 'pinia'
import { loginWithEmail, logout } from '../services/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    ready: false,
    loading: false,
    error: null
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.user)
  },
  actions: {
    setUser(user) {
      this.user = user
    },
    setReady(value) {
      this.ready = value
    },
    async login(email, password) {
      this.loading = true
      this.error = null

      try {
        const user = await loginWithEmail(email, password)
        this.user = user
        return user
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.loading = false
      }
    },
    async logout() {
      this.loading = true
      this.error = null

      try {
        await logout()
        this.user = null
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.loading = false
      }
    }
  }
})

