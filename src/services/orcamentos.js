import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where
} from 'firebase/firestore'
import { db } from './firebase'

const COLLECTION = 'orcamentos'
const COUNTERS_COLLECTION = 'counters'

const normalizeItems = (items = []) => {
  const normalized = items.map((item) => {
    const quantidade = Number(item.quantidade) || 0
    const valorUnitario = Number(item.valorUnitario) || 0
    return {
      descricao: item.descricao || '',
      quantidade,
      valorUnitario,
      valorTotal: Number((quantidade * valorUnitario).toFixed(2))
    }
  })

  const valorTotal = normalized.reduce((acc, item) => acc + item.valorTotal, 0)
  return { items: normalized, valorTotal: Number(valorTotal.toFixed(2)) }
}

const getCounterRef = (userId) => doc(db, COUNTERS_COLLECTION, `orcamentos_${userId}`)

const getNextOrcamentoNumber = (userId) =>
  runTransaction(db, async (transaction) => {
    const counterRef = getCounterRef(userId)
    const snapshot = await transaction.get(counterRef)
    const current = snapshot.exists() ? snapshot.data().value : 0
    const nextValue = current + 1
    transaction.set(counterRef, { value: nextValue, userId }, { merge: true })
    return String(nextValue).padStart(4, '0')
  })

export const subscribeToOrcamentos = (userId, callback) => {
  const q = query(
    collection(db, COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  )

  return onSnapshot(q, callback)
}

export const createOrcamento = async (userId, payload) => {
  const numero = await getNextOrcamentoNumber(userId)
  const { items, valorTotal } = normalizeItems(payload.itens)

  return addDoc(collection(db, COLLECTION), {
    ...payload,
    itens: items,
    valorTotal,
    userId,
    numero,
    status: 'Pendente',
    createdAt: serverTimestamp()
  })
}

export const updateOrcamento = async (id, payload) => {
  const { items, valorTotal } = normalizeItems(payload.itens)
  const ref = doc(db, COLLECTION, id)

  await updateDoc(ref, {
    ...payload,
    itens: items,
    valorTotal,
    updatedAt: serverTimestamp()
  })
}

export const updateOrcamentoStatus = async (id, status) => {
  const ref = doc(db, COLLECTION, id)
  await updateDoc(ref, {
    status,
    updatedAt: serverTimestamp()
  })
}

