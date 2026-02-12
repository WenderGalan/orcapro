import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where
} from 'firebase/firestore'
import { db } from './firebase'

const COLLECTION = 'clientes'

const clientsCollection = () => collection(db, COLLECTION)

export const subscribeToClients = (userId, callback) => {
  const q = query(
    clientsCollection(),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  )

  return onSnapshot(q, callback)
}

export const createClient = async (userId, payload) => {
  return addDoc(clientsCollection(), {
    ...payload,
    userId,
    createdAt: serverTimestamp()
  })
}

export const updateClient = async (id, payload) => {
  const docRef = doc(db, COLLECTION, id)
  await updateDoc(docRef, {
    ...payload,
    updatedAt: serverTimestamp()
  })
}

export const deleteClient = async (id) => {
  const docRef = doc(db, COLLECTION, id)
  await deleteDoc(docRef)
}

