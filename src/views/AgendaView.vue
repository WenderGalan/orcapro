<script setup>
import { computed, ref } from 'vue'
import { useAgendamentosStore } from '../stores/agendamentos'
import { useClientsStore } from '../stores/clients'
import AgendamentoForm from '../components/AgendamentoForm.vue'
import BaseModal from '../components/BaseModal.vue'
import EmptyState from '../components/EmptyState.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { formatDate } from '../utils/formatters'

const agendamentosStore = useAgendamentosStore()
const clientsStore = useClientsStore()

const currentMonth = ref(new Date())
const showForm = ref(false)
const editingEvent = ref(null)
const selectedDate = ref(null)
const formLoading = ref(false)

const monthLabel = computed(() =>
  currentMonth.value.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
)

const resetMonth = () => {
  currentMonth.value = new Date()
}

const dateKey = (date) => date.toISOString().split('T')[0]

const calendarDays = computed(() => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()
  const startOfMonth = new Date(year, month, 1)
  const weekday = startOfMonth.getDay()
  const mondayIndex = weekday === 0 ? 6 : weekday - 1
  const gridStart = new Date(startOfMonth)
  gridStart.setDate(startOfMonth.getDate() - mondayIndex)

  const days = []
  for (let i = 0; i < 42; i += 1) {
    const day = new Date(gridStart)
    day.setDate(gridStart.getDate() + i)
    days.push({
      date: day,
      key: dateKey(day),
      isCurrentMonth: day.getMonth() === month,
      isToday: dateKey(day) === dateKey(new Date())
    })
  }

  return days
})

const eventsByDate = computed(() => {
  return agendamentosStore.agendamentos.reduce((acc, item) => {
    if (!acc[item.data]) acc[item.data] = []
    acc[item.data].push(item)
    return acc
  }, {})
})

const openCreate = (day) => {
  selectedDate.value = dateKey(day)
  editingEvent.value = null
  showForm.value = true
}

const openEdit = (event) => {
  editingEvent.value = event
  showForm.value = true
}

const closeForm = () => {
  showForm.value = false
  editingEvent.value = null
}

const handleSubmit = async (payload) => {
  formLoading.value = true
  try {
    if (editingEvent.value) {
      await agendamentosStore.update(editingEvent.value.id, payload)
    } else {
      await agendamentosStore.create({ ...payload, data: payload.data || selectedDate.value })
    }
    closeForm()
  } finally {
    formLoading.value = false
  }
}

const cancelEvent = async (event) => {
  if (!confirm('Deseja cancelar este agendamento?')) return
  await agendamentosStore.cancel(event.id)
}

const goToMonth = (offset) => {
  const next = new Date(currentMonth.value)
  next.setMonth(currentMonth.value.getMonth() + offset)
  currentMonth.value = next
}
</script>

<template>
  <div class="w-full max-w-full space-y-6 overflow-hidden">
    <header class="flex flex-col gap-4 rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-4 shadow-sm sm:p-6 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p class="text-xl font-semibold text-slate-900 dark:text-slate-100">Agenda</p>
        <p class="text-sm text-slate-500 dark:text-slate-400">Visualize e organize seus agendamentos</p>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        <button
          type="button"
          class="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:text-brand-700 hover:cursor-pointer"
          @click="goToMonth(-1)"
        >
          ←
        </button>
        <p class="min-w-[140px] text-center text-sm font-semibold text-slate-700 dark:text-slate-300 capitalize">{{ monthLabel }}</p>
        <button
          type="button"
          class="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:text-brand-700 hover:cursor-pointer"
          @click="goToMonth(1)"
        >
          →
        </button>
        <button
          type="button"
          class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-200 hover:text-brand-700 hover:cursor-pointer"
          @click="resetMonth"
        >
          Hoje
        </button>
      </div>
    </header>

    <section class="w-full overflow-hidden rounded-3xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 shadow-sm sm:p-4">
      <div class="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <div class="py-2">Seg</div>
        <div class="py-2">Ter</div>
        <div class="py-2">Qua</div>
        <div class="py-2">Qui</div>
        <div class="py-2">Sex</div>
        <div class="py-2">Sáb</div>
        <div class="py-2">Dom</div>
      </div>

      <div class="mt-2 grid grid-cols-7 gap-1 sm:gap-2 sm:mt-3">
        <button
          v-for="day in calendarDays"
          :key="day.key"
          type="button"
          class="min-h-[70px] rounded-lg border p-1 text-left text-xs transition hover:cursor-pointer sm:min-h-[100px] sm:rounded-xl sm:p-2 md:min-h-[120px] md:rounded-2xl md:p-3"
          :class="[
            day.isCurrentMonth
              ? 'border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60'
              : 'border-transparent bg-transparent text-slate-400 dark:text-slate-600',
            day.isToday ? 'border-brand-200 dark:border-brand-700 bg-brand-50 dark:bg-brand-950 ring-1 ring-brand-200 dark:ring-brand-700 sm:ring-2' : ''
          ]"
          @click="openCreate(day.date)"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold" :class="day.isCurrentMonth ? 'text-slate-600 dark:text-slate-300' : 'text-slate-400 dark:text-slate-600'">
              {{ day.date.getDate() }}
            </span>
            <span v-if="eventsByDate[day.key]?.length" class="rounded-full bg-brand-600 dark:bg-brand-500 px-1 py-0.5 text-[8px] font-semibold text-white sm:px-1.5 sm:text-[9px] md:px-2 md:text-[10px]">
              {{ eventsByDate[day.key].length }}
            </span>
          </div>
          <ul class="mt-1 space-y-0.5 text-xs sm:mt-2 sm:space-y-1">
            <li
              v-for="event in (eventsByDate[day.key] || []).slice(0, 2)"
              :key="event.id"
              class="rounded px-1 py-0.5 text-[8px] font-semibold bg-white/90 dark:bg-slate-700/90 text-slate-600 dark:text-slate-300 hover:cursor-pointer truncate sm:rounded-lg sm:px-1.5 sm:py-0.5 sm:text-[9px] md:rounded-xl md:px-2 md:py-1 md:text-[11px]"
              @click.stop="openEdit(event)"
            >
              <span class="hidden md:inline">{{ event.turno }} · </span>{{ clientsStore.getById(event.clienteId)?.nome?.slice(0, 6) || 'Cliente' }}
            </li>
          </ul>
        </button>
      </div>
    </section>

    <section class="w-full rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-4 shadow-sm sm:p-6">
      <div class="flex items-center justify-between mb-4">
        <div>
          <p class="text-lg font-semibold text-slate-900 dark:text-slate-100">Agendamentos</p>
          <p class="text-sm text-slate-500 dark:text-slate-400">Lista completa com status</p>
        </div>
      </div>

      <div v-if="!agendamentosStore.agendamentos.length" class="mt-6">
        <EmptyState
          title="Agenda vazia"
          description="Converta orçamentos aprovados ou crie agendamentos manualmente."
          cta-label="Novo agendamento"
          @cta="openCreate(new Date())"
        />
      </div>

      <div v-else>
        <!-- Mobile Cards -->
        <div class="grid gap-4 sm:hidden">
          <div
            v-for="event in agendamentosStore.agendamentos"
            :key="event.id"
            class="rounded-3xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-sm"
          >
            <div class="flex items-start justify-between mb-3">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 mb-2">
                  <h3 class="font-semibold text-slate-900 dark:text-slate-100">
                    {{ clientsStore.getById(event.clienteId)?.nome || 'Cliente' }}
                  </h3>
                  <StatusBadge :value="event.status" />
                </div>
                <div class="text-sm text-slate-600 dark:text-slate-300">
                  <p>{{ formatDate(event.data) }} às {{ event.horarioInicio }}</p>
                  <p>{{ event.turno }}</p>
                </div>
                <p v-if="event.observacoes" class="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {{ event.observacoes }}
                </p>
              </div>
            </div>

            <div class="flex gap-2">
              <button
                type="button"
                class="flex-1 rounded-lg border border-slate-200 dark:border-slate-600 px-3 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-200 hover:text-brand-700"
                @click="openEdit(event)"
              >
                Editar
              </button>
              <button
                type="button"
                class="flex-1 rounded-lg border border-rose-200 dark:border-rose-800 px-3 py-2 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950"
                @click="cancelEvent(event)"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>

        <!-- Desktop Table -->
        <div class="hidden sm:block overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-700">
          <table class="w-full divide-y divide-slate-100 dark:divide-slate-700">
            <thead class="bg-slate-50 dark:bg-slate-800 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <tr>
                <th class="px-4 py-3">Data</th>
                <th class="px-4 py-3">Cliente</th>
                <th class="px-4 py-3">Turno</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3">Observações</th>
                <th class="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-700 text-sm text-slate-700 dark:text-slate-300">
              <tr v-for="event in agendamentosStore.agendamentos" :key="event.id" class="hover:bg-slate-50/40 dark:hover:bg-slate-800/40">
                <td class="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                  <div>{{ formatDate(event.data) }}</div>
                  <div class="text-xs text-slate-500 dark:text-slate-400">{{ event.horarioInicio }}</div>
                </td>
                <td class="px-4 py-3">{{ clientsStore.getById(event.clienteId)?.nome || 'Cliente' }}</td>
                <td class="px-4 py-3">{{ event.turno }}</td>
                <td class="px-4 py-3"><StatusBadge :value="event.status" /></td>
                <td class="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">{{ event.observacoes || '-' }}</td>
                <td class="px-4 py-3 text-right">
                  <div class="flex justify-end gap-2">
                    <button
                      type="button"
                      class="rounded-lg border border-slate-200 dark:border-slate-600 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-200 hover:text-brand-700 hover:cursor-pointer"
                      @click="openEdit(event)"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      class="rounded-lg border border-rose-200 dark:border-rose-800 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950 hover:cursor-pointer"
                      @click="cancelEvent(event)"
                    >
                      Cancelar
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <BaseModal v-model="showForm" title="Agendamento" width-class="max-w-3xl">
      <AgendamentoForm
        :initial-value="editingEvent || { data: selectedDate }"
        :loading="formLoading"
        @submit="handleSubmit"
      />
    </BaseModal>
  </div>
</template>


