<script setup>
import { reactive, watch } from 'vue'
import { useClientsStore } from '../stores/clients'
import { useOrcamentosStore } from '../stores/orcamentos'
import { deepClone } from '../utils/clone'

const props = defineProps({
  initialValue: { type: Object, default: () => ({}) },
  loading: { type: Boolean, default: false },
  lockCliente: { type: Boolean, default: false },
  lockOrcamento: { type: Boolean, default: false }
})

const emit = defineEmits(['submit'])

const clientsStore = useClientsStore()
const orcamentosStore = useOrcamentosStore()

const blankForm = {
  clienteId: '',
  orcamentoId: '',
  data: '',
  turno: 'Manhã',
  horarioInicio: '',
  horarioFim: '',
  status: 'Confirmado',
  observacoes: ''
}

const form = reactive(deepClone(blankForm))

watch(
  () => props.initialValue,
  (value) => {
    Object.assign(form, deepClone(blankForm), deepClone(value || {}))
  },
  { immediate: true }
)

const submit = () => emit('submit', deepClone(form))
</script>

<template>
  <form class="space-y-6" @submit.prevent="submit">
    <div class="grid gap-4 md:grid-cols-2">
      <div>
        <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Cliente</label>
        <select
          v-model="form.clienteId"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          :disabled="lockCliente"
          required
        >
          <option value="" disabled>Selecione</option>
          <option v-for="client in clientsStore.clients" :key="client.id" :value="client.id">
            {{ client.nome || client.razaoSocial }}
          </option>
        </select>
      </div>
      <div>
        <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Orçamento vinculado</label>
        <select
          v-model="form.orcamentoId"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          :disabled="lockOrcamento"
          required
        >
          <option value="" disabled>Selecione</option>
          <option v-for="orc in orcamentosStore.orcamentos" :key="orc.id" :value="orc.id">
            Nº {{ orc.numero }} - {{ orc.descricao?.slice(0, 30) }}
          </option>
        </select>
      </div>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <div>
        <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Data</label>
        <input
          v-model="form.data"
          type="date"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          required
        >
      </div>
      <div>
        <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Turno</label>
        <select
          v-model="form.turno"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
          <option value="Manhã">Manhã</option>
          <option value="Tarde">Tarde</option>
          <option value="Noite">Noite</option>
        </select>
      </div>
      <div>
        <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Status</label>
        <select
          v-model="form.status"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
          <option value="Confirmado">Confirmado</option>
          <option value="Cancelado">Cancelado</option>
          <option value="Concluído">Concluído</option>
        </select>
      </div>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <div>
        <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Horário inicial</label>
        <input
          v-model="form.horarioInicio"
          type="time"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          required
        >
      </div>
      <div>
        <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Horário final</label>
        <input
          v-model="form.horarioFim"
          type="time"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          required
        >
      </div>
    </div>

    <div>
      <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Observações</label>
      <textarea
        v-model="form.observacoes"
        rows="3"
        class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
      />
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

