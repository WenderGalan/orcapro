<script setup>
import { computed, ref } from 'vue'
import { useClientsStore } from '../stores/clients'
import ClientForm from '../components/ClientForm.vue'
import BaseModal from '../components/BaseModal.vue'
import EmptyState from '../components/EmptyState.vue'

const clientsStore = useClientsStore()

const showForm = ref(false)
const formLoading = ref(false)
const editingClient = ref(null)
const search = ref('')

const filteredClients = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) return clientsStore.clients
  return clientsStore.clients.filter((client) => {
    const label = `${client.nome} ${client.cpf_cnpj}`.toLowerCase()
    return label.includes(term)
  })
})

const openCreate = () => {
  editingClient.value = null
  showForm.value = true
}

const openEdit = (client) => {
  editingClient.value = client
  showForm.value = true
}

const handleSubmit = async (payload) => {
  formLoading.value = true
  try {
    if (editingClient.value) {
      await clientsStore.update(editingClient.value.id, payload)
    } else {
      await clientsStore.create(payload)
    }
    showForm.value = false
    editingClient.value = null
  } finally {
    formLoading.value = false
  }
}

const removeClient = async (client) => {
  if (!confirm(`Remover o cliente ${client.nome || client.razaoSocial}?`)) return
  await clientsStore.remove(client.id)
}
</script>

<template>
  <div class="w-full max-w-full space-y-6 overflow-hidden">
    <header class="flex flex-col gap-4 rounded-3xl border border-slate-100 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 p-4 shadow-sm sm:p-6">
      <div>
        <p class="text-xl font-semibold text-slate-900 dark:text-slate-100">Clientes</p>
        <p class="text-sm text-slate-500 dark:text-slate-400">Gerencie pessoas físicas e jurídicas</p>
      </div>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          v-model="search"
          type="search"
          placeholder="Buscar..."
          class="flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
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
    </header>

    <section class="w-full">
      <div v-if="!filteredClients.length" class="mt-6">
        <EmptyState
          title="Nenhum cliente cadastrado"
          description="Comece adicionando clientes para vincular aos orçamentos."
          cta-label="Adicionar cliente"
          @cta="openCreate"
        />
      </div>

      <div v-else>
        <!-- Mobile Cards -->
        <div class="grid gap-4 sm:hidden">
          <div
            v-for="client in filteredClients"
            :key="client.id"
            class="rounded-3xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-sm"
          >
            <div class="flex items-start justify-between">
              <div class="min-w-0 flex-1">
                <h3 class="font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {{ client.nome || client.razaoSocial }}
                </h3>
                <p class="text-sm text-slate-500 dark:text-slate-400 truncate">
                  {{ client.email || 'Sem email' }}
                </p>
                <div class="mt-2 flex flex-wrap gap-2">
                  <span class="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-700 px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {{ client.tipo }}
                  </span>
                  <span class="text-xs text-slate-500 dark:text-slate-400">
                    {{ client.cpf_cnpj }}
                  </span>
                </div>
                <div class="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  <p>{{ client.telefone || 'Sem telefone' }}</p>
                  <p class="truncate">{{ client.endereco?.cidade }} - {{ client.endereco?.estado }}</p>
                </div>
              </div>
            </div>
            <div class="mt-4 flex gap-2">
              <button
                type="button"
                class="flex-1 rounded-lg border border-slate-200 dark:border-slate-600 px-3 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-200 hover:text-brand-700"
                @click="openEdit(client)"
              >
                Editar
              </button>
              <button
                type="button"
                class="flex-1 rounded-lg border border-rose-200 dark:border-rose-800 px-3 py-2 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950"
                @click="removeClient(client)"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>

        <!-- Desktop Table -->
        <div class="hidden sm:block overflow-hidden rounded-3xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900">
          <table class="w-full divide-y divide-slate-100 dark:divide-slate-700">
            <thead class="bg-slate-50/70 dark:bg-slate-800/70 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <tr>
                <th class="px-6 py-4">Cliente</th>
                <th class="px-6 py-4">Documento</th>
                <th class="px-6 py-4">Contato</th>
                <th class="px-6 py-4">Tipo</th>
                <th class="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-700 text-sm text-slate-700 dark:text-slate-300">
              <tr v-for="client in filteredClients" :key="client.id" class="hover:bg-slate-50/40 dark:hover:bg-slate-800/40">
                <td class="px-6 py-4">
                  <p class="font-medium text-slate-900 dark:text-slate-100">{{ client.nome || client.razaoSocial }}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">{{ client.email }}</p>
                </td>
                <td class="px-6 py-4">{{ client.cpf_cnpj }}</td>
                <td class="px-6 py-4">
                  <p>{{ client.telefone }}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">{{ client.endereco?.cidade }} - {{ client.endereco?.estado }}</p>
                </td>
                <td class="px-6 py-4">
                  <span class="rounded-full bg-slate-100 dark:bg-slate-700 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {{ client.tipo }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button
                      type="button"
                      class="rounded-lg border border-slate-200 dark:border-slate-600 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-brand-200 hover:text-brand-700 hover:cursor-pointer"
                      @click="openEdit(client)"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      class="rounded-lg border border-rose-200 dark:border-rose-800 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950 hover:cursor-pointer"
                      @click="removeClient(client)"
                    >
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <BaseModal v-model="showForm" title="Cliente" width-class="max-w-3xl">
      <ClientForm :initial-value="editingClient" :loading="formLoading" @submit="handleSubmit" />
    </BaseModal>
  </div>
</template>

