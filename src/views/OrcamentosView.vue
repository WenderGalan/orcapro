<script setup>
import { computed, ref } from 'vue'
import { useOrcamentosStore } from '../stores/orcamentos'
import { useClientsStore } from '../stores/clients'
import OrcamentoForm from '../components/OrcamentoForm.vue'
import AgendamentoForm from '../components/AgendamentoForm.vue'
import BaseModal from '../components/BaseModal.vue'
import StatusBadge from '../components/StatusBadge.vue'
import EmptyState from '../components/EmptyState.vue'
import { formatCurrency, formatDate } from '../utils/formatters'

const orcamentosStore = useOrcamentosStore()
const clientsStore = useClientsStore()

const showForm = ref(false)
const showAgendamento = ref(false)
const formLoading = ref(false)
const scheduleLoading = ref(false)
const editingOrcamento = ref(null)
const selectedOrcamento = ref(null)
const search = ref('')
const statusFilter = ref('Todos')

const filteredOrcamentos = computed(() => {
  const term = search.value.trim().toLowerCase()
  return orcamentosStore.orcamentos.filter((orcamento) => {
    const matchesStatus = statusFilter.value === 'Todos' || orcamento.status === statusFilter.value
    const label = `${orcamento.numero} ${orcamento.descricao} ${clientsStore.getById(orcamento.clienteId)?.nome || ''}`.toLowerCase()
    const matchesSearch = !term || label.includes(term)
    return matchesStatus && matchesSearch
  })
})

const openCreate = () => {
  editingOrcamento.value = null
  showForm.value = true
}

const openEdit = (orcamento) => {
  editingOrcamento.value = orcamento
  showForm.value = true
}

const handleSubmit = async (payload) => {
  formLoading.value = true
  try {
    if (editingOrcamento.value) {
      await orcamentosStore.update(editingOrcamento.value.id, payload)
    } else {
      await orcamentosStore.create(payload)
    }
    showForm.value = false
    editingOrcamento.value = null
  } finally {
    formLoading.value = false
  }
}

const openSchedule = (orcamento) => {
  selectedOrcamento.value = orcamento
  showAgendamento.value = true
}

const handleSchedule = async (payload) => {
  if (!selectedOrcamento.value) return
  scheduleLoading.value = true
  try {
    await orcamentosStore.approveAndSchedule(selectedOrcamento.value.id, {
      ...payload,
      clienteId: selectedOrcamento.value.clienteId,
      orcamentoId: selectedOrcamento.value.id
    })
    showAgendamento.value = false
    selectedOrcamento.value = null
  } finally {
    scheduleLoading.value = false
  }
}

const downloadPdf = (orcamento) => orcamentosStore.downloadPdf(orcamento.id)

const canEdit = (orcamento) => orcamento.status === 'Pendente'

const changeStatus = async (orcamento, status) => {
  await orcamentosStore.changeStatus(orcamento.id, status)
}
</script>

<template>
  <div class="w-full max-w-full space-y-6 overflow-hidden">
    <header class="flex flex-col gap-4 rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-4 shadow-sm sm:p-6">
      <div>
        <p class="text-xl font-semibold text-slate-900 dark:text-slate-100">Orçamentos</p>
        <p class="text-sm text-slate-500 dark:text-slate-400">Controle seus orçamentos e gere PDFs</p>
      </div>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          v-model="search"
          type="search"
          placeholder="Buscar..."
          class="flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
        <div class="flex gap-2">
          <select
            v-model="statusFilter"
            class="flex-shrink-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-3 text-sm text-slate-600 dark:text-slate-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          >
            <option value="Todos">Todos</option>
            <option value="Pendente">Pendente</option>
            <option value="Aprovado">Aprovado</option>
            <option value="Recusado">Recusado</option>
            <option value="Cancelado">Cancelado</option>
          </select>
          <button
            type="button"
            class="flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700 sm:px-6"
            @click="openCreate"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 4a1 1 0 0 1 1 1v6h6a1 1 0 1 1 0 2h-6v6a1 1 0 1 1-2 0v-6H5a1 1 0 1 1 0-2h6V5a1 1 0 0 1 1-1Z" />
            </svg>
            <span class="hidden sm:inline">Novo</span>
          </button>
        </div>
      </div>
    </header>

    <section class="w-full">
      <div v-if="!filteredOrcamentos.length" class="mt-6">
        <EmptyState
          title="Nenhum orçamento"
          description="Cadastre orçamentos para gerar PDFs e aprovações."
          cta-label="Novo orçamento"
          @cta="openCreate"
        />
      </div>

      <div v-else>
        <!-- Mobile Cards -->
        <div class="grid gap-4 sm:hidden">
        <div
          v-for="orcamento in filteredOrcamentos"
          :key="orcamento.id"
          class="rounded-3xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-sm"
        >
          <div class="flex items-start justify-between mb-3">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 mb-2">
                <h3 class="font-semibold text-slate-900 dark:text-slate-100">
                  #{{ orcamento.numero }}
                </h3>
                <StatusBadge :value="orcamento.status" />
              </div>
              <p class="text-sm text-slate-600 dark:text-slate-300 truncate">
                {{ clientsStore.getById(orcamento.clienteId)?.nome || 'Cliente' }}
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {{ orcamento.descricao }}
              </p>
            </div>
          </div>

          <div class="flex items-center justify-between mb-3">
            <div class="text-sm">
              <span class="text-slate-500 dark:text-slate-400">Valor:</span>
              <span class="ml-1 font-semibold text-slate-900 dark:text-slate-100">
                {{ formatCurrency(orcamento.valorTotal) }}
              </span>
            </div>
            <div class="text-xs text-slate-500 dark:text-slate-400">
              {{ formatDate(orcamento.createdAt?.toDate?.()) }}
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class="flex-1 rounded-lg border border-slate-200 dark:border-slate-600 px-3 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-200 hover:text-brand-700 disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="!canEdit(orcamento)"
              @click="openEdit(orcamento)"
            >
              Editar
            </button>
            <button
              type="button"
              class="flex-1 rounded-lg border border-slate-200 dark:border-slate-600 px-3 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-200 hover:text-brand-700"
              @click="downloadPdf(orcamento)"
            >
              PDF
            </button>
          </div>

          <div v-if="orcamento.status === 'Pendente'" class="mt-2 flex gap-2">
            <button
              type="button"
              class="flex-1 rounded-lg border border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950 px-3 py-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900"
              @click="openSchedule(orcamento)"
            >
              Agendar
            </button>
            <select
              class="flex-1 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 focus:border-brand-500 focus:outline-none"
              @change="changeStatus(orcamento, $event.target.value)"
            >
              <option value="">Status</option>
              <option value="Recusado">Recusar</option>
              <option value="Cancelado">Cancelar</option>
            </select>
          </div>
        </div>
        </div>

        <!-- Desktop Table -->
        <div class="hidden sm:block overflow-hidden rounded-3xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900">
        <table class="w-full divide-y divide-slate-100 dark:divide-slate-700">
          <thead class="bg-slate-50/70 dark:bg-slate-800/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <tr>
              <th class="px-6 py-4">Número</th>
              <th class="px-6 py-4">Cliente</th>
              <th class="px-6 py-4">Descrição</th>
              <th class="px-6 py-4">Valor</th>
              <th class="px-6 py-4">Status</th>
              <th class="px-6 py-4">Data</th>
              <th class="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-700 text-sm text-slate-700 dark:text-slate-300">
            <tr v-for="orcamento in filteredOrcamentos" :key="orcamento.id" class="hover:bg-slate-50/40 dark:hover:bg-slate-800/40">
              <td class="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">#{{ orcamento.numero }}</td>
              <td class="px-6 py-4">{{ clientsStore.getById(orcamento.clienteId)?.nome || 'Cliente' }}</td>
              <td class="px-6 py-4">{{ orcamento.descricao }}</td>
              <td class="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">{{ formatCurrency(orcamento.valorTotal) }}</td>
              <td class="px-6 py-4"><StatusBadge :value="orcamento.status" /></td>
              <td class="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">{{ formatDate(orcamento.createdAt?.toDate?.()) }}</td>
              <td class="px-6 py-4">
                <div class="flex justify-end gap-2">
                  <button
                    type="button"
                    class="rounded-lg border border-slate-200 dark:border-slate-600 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-200 hover:text-brand-700 hover:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    :disabled="!canEdit(orcamento)"
                    @click="openEdit(orcamento)"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    class="rounded-lg border border-slate-200 dark:border-slate-600 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-200 hover:text-brand-700 hover:cursor-pointer"
                    @click="downloadPdf(orcamento)"
                  >
                    PDF
                  </button>
                  <button
                    v-if="orcamento.status === 'Pendente'"
                    type="button"
                    class="rounded-lg border border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900 hover:cursor-pointer"
                    @click="openSchedule(orcamento)"
                  >
                    Agendar
                  </button>
                  <select
                    v-if="orcamento.status === 'Pendente'"
                    class="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:cursor-pointer focus:border-brand-500 focus:outline-none"
                    @change="changeStatus(orcamento, $event.target.value)"
                  >
                    <option value="">Status</option>
                    <option value="Recusado">Recusar</option>
                    <option value="Cancelado">Cancelar</option>
                  </select>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        </div>
      </div>
    </section>

    <BaseModal v-model="showForm" title="Orçamento" width-class="max-w-5xl">
      <OrcamentoForm :initial-value="editingOrcamento" :loading="formLoading" @submit="handleSubmit" />
    </BaseModal>

    <BaseModal v-model="showAgendamento" title="Criar agendamento" width-class="max-w-3xl">
      <AgendamentoForm
        :initial-value="{
          clienteId: selectedOrcamento?.clienteId,
          orcamentoId: selectedOrcamento?.id,
          status: 'Confirmado'
        }"
        :lock-cliente="true"
        :lock-orcamento="true"
        :loading="scheduleLoading"
        @submit="handleSchedule"
      />
    </BaseModal>
  </div>
</template>

