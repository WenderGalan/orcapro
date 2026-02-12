import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { initAuthListener } from './services/auth'

const app = createApp(App)

const pinia = createPinia()
app.use(pinia)
app.use(router)

// Initialize UI store for dark mode after Pinia is available
import { useUIStore } from './stores/ui'
const uiStore = useUIStore()
uiStore.initDarkMode()

initAuthListener()

app.mount('#app')
