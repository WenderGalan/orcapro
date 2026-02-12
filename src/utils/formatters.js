const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
})

export const formatCurrency = (value) => {
  const number = Number(value) || 0
  return currencyFormatter.format(number)
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
})

export const formatDate = (date) => {
  if (!date) return ''
  const asDate = date instanceof Date ? date : new Date(date)
  return dateFormatter.format(asDate)
}

export const formatDateTime = (date) => {
  if (!date) return ''
  const asDate = date instanceof Date ? date : new Date(date)
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(asDate)
}

