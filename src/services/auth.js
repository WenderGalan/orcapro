import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from './firebase'
import { useAuthStore } from '../stores/auth'

let resolveAuthReady
export const authReady = new Promise((resolve) => {
  resolveAuthReady = resolve
})

export const initAuthListener = () => {
  const authStore = useAuthStore()

  onAuthStateChanged(auth, (user) => {
    authStore.setUser(user)
    authStore.setReady(true)
    resolveAuthReady?.(true)
  })
}

export const loginWithEmail = async (email, password) => {
  const credential = await signInWithEmailAndPassword(auth, email, password)
  return credential.user
}

export const logout = async () => {
  await signOut(auth)
}

