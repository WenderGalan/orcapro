<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import StatusBadge from '../components/StatusBadge.vue'
import DoughnutChart from '../components/DoughnutChart.vue'
import BarChart from '../components/BarChart.vue'
import { useClientsStore } from '../stores/clients'
import { useOrcamentosStore } from '../stores/orcamentos'
import { useAgendamentosStore } from '../stores/agendamentos'
import { formatCurrency, formatDateTime } from '../utils/formatters'

const clientsStore = useClientsStore()
const orcamentosStore = useOrcamentosStore()
const agendamentosStore = useAgendamentosStore()
const router = useRouter()

// Navigation functions for metric cards
const navigateToClients = () => router.push('/app/clientes')
const navigateToOrcamentos = () => router.push('/app/orcamentos')

const totalClientes = computed(() => clientsStore.clients.length)

const orcamentosPendentes = computed(() =>
  orcamentosStore.orcamentos.filter((orcamento) => orcamento.status === 'Pendente').length
)

const totalOrcamentos = computed(() => orcamentosStore.orcamentos.length)

const totalAprovado = computed(() =>
  orcamentosStore.orcamentos
    .filter((orcamento) => orcamento.status === 'Aprovado')
    .reduce((acc, item) => acc + (item.valorTotal || 0), 0)
)

const proximosAgendamentos = computed(() => {
  const now = new Date().toISOString().split('T')[0]
  return agendamentosStore.agendamentos
    .filter((item) => item.data >= now && item.status !== 'Cancelado')
    .sort((a, b) => a.data.localeCompare(b.data))
    .slice(0, 4)
})

const recentesOrcamentos = computed(() =>
  [...orcamentosStore.orcamentos]
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
    .slice(0, 5)
)

// Chart data for orçamentos by status
const statusChartData = computed(() => {
  const statusCounts = orcamentosStore.orcamentos.reduce((acc, orcamento) => {
    acc[orcamento.status] = (acc[orcamento.status] || 0) + 1
    return acc
  }, {})

  return {
    labels: Object.keys(statusCounts),
    datasets: [{
      data: Object.values(statusCounts),
      backgroundColor: ['#f59e0b', '#10b981', '#ef4444', '#6b7280'],
      borderWidth: 2,
      borderColor: '#ffffff'
    }]
  }
})

const statusChartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        padding: 20,
        usePointStyle: true
      }
    }
  }
}))

// Chart data for orçamentos by month
const monthlyChartData = computed(() => {
  const monthlyData = {}
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

  // Initialize with zeros
  months.forEach(month => monthlyData[month] = 0)

  orcamentosStore.orcamentos.forEach(orcamento => {
    if (orcamento.createdAt?.toDate) {
      const date = orcamento.createdAt.toDate()
      const monthName = months[date.getMonth()]
      monthlyData[monthName]++
    }
  })

  return {
    labels: months,
    datasets: [{
      label: 'Orçamentos Criados',
      data: Object.values(monthlyData),
      backgroundColor: '#6366f1',
      borderRadius: 8
    }]
  }
})

const monthlyChartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        stepSize: 1
      }
    }
  }
}))
</script>

<template>
  <div class="space-y-6">
    <!-- Metrics Cards - Responsive Grid -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article
        @click="navigateToClients"
        class="cursor-pointer rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-5 shadow-sm transition-all hover:shadow-md"
      >
        <p class="text-sm font-semibold text-slate-500 dark:text-slate-400">Clientes</p>
        <p class="mt-4 text-3xl font-semibold text-slate-900 dark:text-slate-100">{{ totalClientes }}</p>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Cadastrados</p>
      </article>

      <article
        @click="navigateToOrcamentos"
        class="cursor-pointer rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-5 shadow-sm transition-all hover:shadow-md"
      >
        <p class="text-sm font-semibold text-slate-500 dark:text-slate-400">Total orçamentos</p>
        <p class="mt-4 text-3xl font-semibold text-slate-900 dark:text-slate-100">{{ totalOrcamentos }}</p>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Registrados</p>
      </article>

      <article class="rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-5 shadow-sm">
        <p class="text-sm font-semibold text-slate-500 dark:text-slate-400">Valor aprovado</p>
        <p class="mt-4 text-3xl font-semibold text-brand-700 dark:text-brand-400">{{ formatCurrency(totalAprovado) }}</p>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Total faturado</p>
      </article>

      <article class="rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-5 shadow-sm">
        <p class="text-sm font-semibold text-slate-500 dark:text-slate-400">Pendentes</p>
        <p class="mt-4 text-3xl font-semibold text-amber-600 dark:text-amber-400">{{ orcamentosPendentes }}</p>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Aguardando</p>
      </article>
    </section>

    <!-- Charts Section - Responsive Grid -->
    <section class="grid gap-6 lg:grid-cols-2">
      <div class="rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-6 shadow-sm">
        <div class="mb-4">
          <p class="text-lg font-semibold text-slate-900 dark:text-slate-100">Orçamentos por status</p>
          <p class="text-sm text-slate-500 dark:text-slate-400">Distribuição dos orçamentos cadastrados</p>
        </div>

        <div v-if="statusChartData.labels?.length" class="h-64">
          <DoughnutChart :chart-data="statusChartData" :chart-options="statusChartOptions" />
        </div>
        <div v-else class="flex h-64 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          Sem dados para exibir
        </div>
      </div>

      <div class="rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-6 shadow-sm">
        <div class="mb-4">
          <p class="text-lg font-semibold text-slate-900 dark:text-slate-100">Orçamentos por mês</p>
          <p class="text-sm text-slate-500 dark:text-slate-400">Quantidade criada mensalmente</p>
        </div>

        <div v-if="monthlyChartData.datasets?.[0]?.data?.some(val => val > 0)" class="h-64">
          <BarChart :chart-data="monthlyChartData" :chart-options="monthlyChartOptions" />
        </div>
        <div v-else class="flex h-64 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          Sem dados para exibir
        </div>
      </div>
    </section>

    <!-- Recent Data Section - Responsive Layout -->
    <section class="grid gap-6 lg:grid-cols-2">
      <div class="rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-6 shadow-sm">
        <div class="mb-4">
          <p class="text-lg font-semibold text-slate-900 dark:text-slate-100">Próximos agendamentos</p>
          <p class="text-sm text-slate-500 dark:text-slate-400">Seus próximos compromissos</p>
        </div>

        <div v-if="!proximosAgendamentos.length" class="flex h-32 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          Nenhum agendamento futuro.
        </div>

        <ul v-else class="space-y-3">
          <li
            v-for="item in proximosAgendamentos"
            :key="item.id"
            class="flex flex-col gap-2 rounded-2xl border border-slate-100 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div class="min-w-0 flex-1">
              <p class="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {{ clientsStore.getById(item.clienteId)?.nome || 'Cliente' }}
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                {{ formatDateTime(`${item.data}T${item.horarioInicio}`) }} — {{ item.turno }}
              </p>
            </div>
            <StatusBadge :value="item.status" />
          </li>
        </ul>
      </div>

      <div class="rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-6 shadow-sm">
        <div class="mb-4">
          <p class="text-lg font-semibold text-slate-900 dark:text-slate-100">Últimos orçamentos</p>
          <p class="text-sm text-slate-500 dark:text-slate-400">Propostas mais recentes</p>
        </div>

        <div v-if="!recentesOrcamentos.length" class="flex h-32 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          Nenhum orçamento registrado.
        </div>

        <ul v-else class="space-y-3">
          <li
            v-for="orc in recentesOrcamentos"
            :key="orc.id"
            class="flex flex-col gap-2 rounded-2xl border border-slate-100 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div class="min-w-0 flex-1">
              <p class="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                Nº {{ orc.numero }} — {{ clientsStore.getById(orc.clienteId)?.nome || 'Cliente' }}
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400 truncate">{{ orc.descricao }}</p>
            </div>
            <div class="flex flex-col items-end gap-1 sm:text-right">
              <p class="text-sm font-semibold text-slate-900 dark:text-slate-100">{{ formatCurrency(orc.valorTotal) }}</p>
              <StatusBadge :value="orc.status" />
            </div>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

