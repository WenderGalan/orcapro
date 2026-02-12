<script setup>
import { reactive, watch, ref } from 'vue'
import { deepClone } from '../utils/clone'
import { formatCpfCnpj, stripNonDigits } from '../utils/masks'

const props = defineProps({
  initialValue: {
    type: Object,
    default: () => ({})
  },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['submit'])

const blankAddress = {
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  estado: '',
  cep: ''
}

const blankForm = {
  tipo: 'PF',
  nome: '',
  razaoSocial: '',
  nomeFantasia: '',
  cpf_cnpj: '',
  telefone: '',
  email: '',
  endereco: { ...blankAddress }
}

const form = reactive(deepClone(blankForm))
const cepLoading = ref(false)
const cepMessage = ref('')
const cepError = ref('')

const applyCpfMask = () => {
  form.cpf_cnpj = formatCpfCnpj(stripNonDigits(form.cpf_cnpj), form.tipo)
}

const handleCpfInput = (event) => {
  form.cpf_cnpj = formatCpfCnpj(stripNonDigits(event.target.value), form.tipo)
}

const handleCepInput = async () => {
  cepMessage.value = ''
  cepError.value = ''
  const digits = stripNonDigits(form.endereco.cep).slice(0, 8)
  form.endereco.cep = digits.replace(/(\d{5})(\d)/, '$1-$2')

  if (digits.length !== 8) return

  try {
    cepLoading.value = true
    const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`)
    if (!response.ok) throw new Error('Falha na consulta do CEP')
    const data = await response.json()
    if (data.erro) throw new Error('CEP não encontrado')

    form.endereco.logradouro = data.logradouro || ''
    form.endereco.bairro = data.bairro || ''
    form.endereco.cidade = data.localidade || ''
    form.endereco.estado = data.uf || ''
    cepMessage.value = 'Endereço preenchido automaticamente.'
  } catch (error) {
    cepError.value = error.message || 'Não foi possível buscar o CEP.'
  } finally {
    cepLoading.value = false
  }
}

watch(
  () => props.initialValue,
  (value) => {
    Object.assign(form, deepClone(blankForm), deepClone(value || {}))
    form.endereco = { ...blankAddress, ...(value?.endereco || {}) }
    applyCpfMask()
  },
  { immediate: true }
)

watch(
  () => form.tipo,
  () => {
    applyCpfMask()
  }
)

const submit = () => {
  const payload = deepClone(form)
  payload.cpf_cnpj = stripNonDigits(payload.cpf_cnpj)
  payload.endereco.cep = stripNonDigits(payload.endereco.cep)
  emit('submit', payload)
}
</script>

<template>
  <form class="space-y-6" @submit.prevent="submit">
    <div class="grid gap-4 md:grid-cols-2">
      <div>
        <label class="text-sm font-medium text-slate-600 dark:text-slate-300">Tipo de cliente</label>
        <div class="mt-2 flex gap-3">
          <button
            type="button"
            class="flex-1 rounded-2xl border px-4 py-3 text-sm font-semibold transition"
            :class="form.tipo === 'PF' ? 'border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500' : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'"
            @click="form.tipo = 'PF'"
          >
            Pessoa Física
          </button>
          <button
            type="button"
            class="flex-1 rounded-2xl border px-4 py-3 text-sm font-semibold transition"
            :class="form.tipo === 'PJ' ? 'border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500' : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'"
            @click="form.tipo = 'PJ'"
          >
            Pessoa Jurídica
          </button>
        </div>
      </div>

      <div>
        <label class="text-sm font-medium text-slate-600 dark:text-slate-300">
          {{ form.tipo === 'PF' ? 'Nome completo' : 'Nome fantasia' }}
        </label>
        <input
          v-model="form.nome"
          type="text"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          required
        >
      </div>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <div>
        <label class="text-sm font-medium text-slate-600 dark:text-slate-300">
          {{ form.tipo === 'PF' ? 'CPF' : 'CNPJ' }}
        </label>
        <input
          v-model="form.cpf_cnpj"
          @input="handleCpfInput"
          type="text"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          required
        >
      </div>

      <div>
        <label class="text-sm font-medium text-slate-600 dark:text-slate-300">Telefone</label>
        <input
          v-model="form.telefone"
          type="text"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
      </div>
    </div>

    <div>
      <label class="text-sm font-medium text-slate-600 dark:text-slate-300">E-mail</label>
      <input
        v-model="form.email"
        type="email"
        class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
      >
    </div>

    <div>
      <label class="text-sm font-medium text-slate-600 dark:text-slate-300">CEP</label>
      <div class="mt-2 flex flex-col gap-2 md:flex-row md:items-center">
        <input
          v-model="form.endereco.cep"
          @input="handleCepInput"
          type="text"
          class="flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          placeholder="00000-000"
        >
        <span v-if="cepLoading" class="text-xs font-semibold text-slate-500 dark:text-slate-400">Consultando...</span>
      </div>
      <p v-if="cepMessage" class="mt-2 text-xs text-emerald-600 dark:text-emerald-400">{{ cepMessage }}</p>
      <p v-if="cepError" class="mt-2 text-xs text-rose-600 dark:text-rose-400">{{ cepError }}</p>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <div>
        <label class="text-sm font-medium text-slate-600 dark:text-slate-300">Logradouro</label>
        <input
          v-model="form.endereco.logradouro"
          type="text"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
      </div>
      <div>
        <label class="text-sm font-medium text-slate-600 dark:text-slate-300">Número</label>
        <input
          v-model="form.endereco.numero"
          type="text"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
      </div>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <div>
        <label class="text-sm font-medium text-slate-600 dark:text-slate-300">Complemento</label>
        <input
          v-model="form.endereco.complemento"
          type="text"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
      </div>
      <div>
        <label class="text-sm font-medium text-slate-600 dark:text-slate-300">Bairro</label>
        <input
          v-model="form.endereco.bairro"
          type="text"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
      </div>
      <div>
        <label class="text-sm font-medium text-slate-600 dark:text-slate-300">Cidade</label>
        <input
          v-model="form.endereco.cidade"
          type="text"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
      </div>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <div>
        <label class="text-sm font-medium text-slate-600 dark:text-slate-300">Estado</label>
        <input
          v-model="form.endereco.estado"
          type="text"
          class="mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
      </div>
    </div>

    <div class="flex items-center justify-end gap-3">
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

