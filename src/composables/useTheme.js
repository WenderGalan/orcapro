import { ref, watchEffect } from 'vue'

const STORAGE_KEY = 'orcapro-theme'
const prefersDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches

const theme = ref('light')

export const initTheme = () => {
  const stored = localStorage.getItem(STORAGE_KEY)
  theme.value = stored || (prefersDark() ? 'dark' : 'light')
  applyTheme()
}

const applyTheme = () => {
  const root = document.documentElement
  if (theme.value === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
  localStorage.setItem(STORAGE_KEY, theme.value)
}

watchEffect(applyTheme)

export const useTheme = () => {
  const toggleTheme = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  return { theme, toggleTheme }
}

