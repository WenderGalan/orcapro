<script setup>
import { computed, reactive, watch } from 'vue'
import { useClientsStore } from '../stores/clients'
import { formatCurrency } from '../utils/formatters'
import { deepClone } from '../utils/clone'

const props = defineProps({
  initialValue: { type: Object, default: () => ({}) },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['submit'])

const clientsStore = useClientsStore()

const blankItem = () => ({ descricao: '', quantidade: 1, valorUnitario: 0, valorTotal: 0 })

const form = reactive({
  clienteId: '',
  descricao: '',
  itens: [blankItem()],
  observacoes: ''
})

const recalc = () => {
  form.itens = form.itens.map((item) => {
    const quantidade = Number(item.quantidade) || 0
    const valorUnitario = Number(item.valorUnitario) || 0
    return {
      ...item,
      quantidade,
      valorUnitario,
      valorTotal: Number((quantidade * valorUnitario).toFixed(2))
    }
  })
}

watch(
  () => props.initialValue,
  (value) => {
    const cloned = deepClone(value || {})
    Object.assign(form, {
      clienteId: cloned.clienteId || '',
      descricao: cloned.descricao || '',
      itens: cloned.itens?.length ? cloned.itens : [blankItem()],
      observacoes: cloned.observacoes || ''
    })
    recalc()
  },
  { immediate: true }
)

const total = computed(() => form.itens.reduce((acc, item) => acc + (item.valorTotal || 0), 0))

const addItem = () => {
  form.itens.push(blankItem())
}

const removeItem = (index) => {
  if (form.itens.length === 1) return
  form.itens.splice(index, 1)
}

const submit = () => {
  recalc()
  emit('submit', deepClone(form))
}
</script>

<template>
  <form class="space-y-6" @submit.prevent="submit">
    <div>
      <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Cliente</label>
      <select
        v-model="form.clienteId"
        class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        required
      >
        <option value="" disabled>Selecione um cliente</option>
        <option v-for="client in clientsStore.clients" :key="client.id" :value="client.id">
          {{ client.nome || client.razaoSocial }}
        </option>
      </select>
    </div>

    <div>
      <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Descrição geral</label>
      <textarea
        v-model="form.descricao"
        rows="3"
        class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        placeholder="Descreva o escopo do serviço"
        required
      />
    </div>

    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <p class="text-sm font-semibold text-slate-700 dark:text-slate-300">Itens do orçamento</p>
        <button
          type="button"
          class="rounded-full border border-brand-200 dark:border-brand-700 bg-brand-50 dark:bg-brand-950 px-4 py-2 text-xs font-semibold text-brand-700 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900"
          @click="addItem"
        >
          + Adicionar item
        </button>
      </div>

      <div class="space-y-4">
        <div
          v-for="(item, index) in form.itens"
          :key="index"
          class="grid gap-3 rounded-2xl border border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 p-4 md:grid-cols-12"
        >
          <div class="md:col-span-5">
            <label class="text-xs font-medium text-slate-500 dark:text-slate-400">Descrição</label>
            <input
              v-model="item.descricao"
              type="text"
              class="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              required
            >
          </div>
          <div class="md:col-span-2">
            <label class="text-xs font-medium text-slate-500 dark:text-slate-400">Quantidade</label>
            <input
              v-model.number="item.quantidade"
              type="number"
              min="0"
              step="1"
              class="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              @input="recalc"
            >
          </div>
          <div class="md:col-span-2">
            <label class="text-xs font-medium text-slate-500 dark:text-slate-400">Valor unitário</label>
            <input
              v-model.number="item.valorUnitario"
              type="number"
              min="0"
              step="0.01"
              class="mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              @input="recalc"
            >
          </div>
          <div class="md:col-span-2">
            <label class="text-xs font-medium text-slate-500 dark:text-slate-400">Total</label>
            <div class="mt-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              {{ formatCurrency(item.valorTotal || 0) }}
            </div>
          </div>
          <div class="flex items-end justify-end md:col-span-1">
            <button
              type="button"
              class="rounded-xl border border-rose-100 dark:border-rose-800 bg-rose-50 dark:bg-rose-950 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900 hover:cursor-pointer"
              @click="removeItem(index)"
            >
              Remover
            </button>
          </div>
        </div>
      </div>
    </div>

    <div>
      <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Observações</label>
      <textarea
        v-model="form.observacoes"
        rows="3"
        class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        placeholder="Detalhes adicionais"
      />
    </div>

    <div class="flex items-center justify-between rounded-2xl border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3">
      <p class="text-sm font-semibold text-slate-500 dark:text-slate-400">Valor total</p>
      <p class="text-lg font-semibold text-brand-700 dark:text-brand-400">{{ formatCurrency(total) }}</p>
    </div>

    <div class="flex items-center justify-end">
      <button
        type="submit"
        class="flex items-center gap-2 rounded-2xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700 disabled:opacity-60"
        :disabled="loading"
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6 2h9l5 5v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm0 2v18h12V8h-5V4H6Zm6 10a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
        </svg>
        <span>{{ loading ? 'Salvando...' : 'Salvar' }}</span>
      </button>
    </div>
  </form>
</template>

