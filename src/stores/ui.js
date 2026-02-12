import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', {
  state: () => ({
    sidebarOpen: false,
    darkMode: false
  }),
  actions: {
    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen
    },
    closeSidebar() {
      this.sidebarOpen = false
    },
    toggleDarkMode() {
      this.darkMode = !this.darkMode
      this.applyDarkMode()
      this.saveDarkMode()
    },
    applyDarkMode() {
      if (this.darkMode) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    },
    initDarkMode() {
      const stored = localStorage.getItem('orcapro-dark-mode')
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
      this.darkMode = stored ? JSON.parse(stored) : prefersDark
      this.applyDarkMode()
    },
    saveDarkMode() {
      localStorage.setItem('orcapro-dark-mode', JSON.stringify(this.darkMode))
    }
  }
})
