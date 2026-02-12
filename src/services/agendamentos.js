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

const COLLECTION = 'agendamentos'
const orcamentosCollection = 'orcamentos'

const agendamentosCollection = () => collection(db, COLLECTION)

export const subscribeToAgendamentos = (userId, callback) => {
  const q = query(
    agendamentosCollection(),
    where('userId', '==', userId),
    orderBy('data', 'asc')
  )

  return onSnapshot(q, callback)
}

export const createAgendamento = async (userId, payload) => {
  return addDoc(agendamentosCollection(), {
    ...payload,
    userId,
    createdAt: serverTimestamp()
  })
}

export const updateAgendamento = async (id, payload) => {
  const ref = doc(db, COLLECTION, id)
  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp()
  })
}

export const cancelAgendamento = async (id) => {
  const ref = doc(db, COLLECTION, id)
  await updateDoc(ref, {
    status: 'Cancelado',
    updatedAt: serverTimestamp()
  })
}

export const createAgendamentoFromOrcamento = async (userId, orcamentoId, payload) => {
  const agendamentoRef = doc(agendamentosCollection())
  const orcamentoRef = doc(db, orcamentosCollection, orcamentoId)

  return runTransaction(db, async (transaction) => {
    const orcamentoSnap = await transaction.get(orcamentoRef)

    if (!orcamentoSnap.exists()) {
      throw new Error('Orçamento não encontrado')
    }

    const data = orcamentoSnap.data()

    if (data.userId !== userId) {
      throw new Error('Sem permissão')
    }

    if (data.status === 'Cancelado') {
      throw new Error('Orçamento cancelado')
    }

    transaction.set(agendamentoRef, {
      ...payload,
      userId,
      clienteId: data.clienteId,
      orcamentoId,
      createdAt: serverTimestamp()
    })

    transaction.update(orcamentoRef, {
      status: 'Aprovado',
      agendamentoId: agendamentoRef.id,
      updatedAt: serverTimestamp()
    })

    return { agendamentoId: agendamentoRef.id }
  })
}

