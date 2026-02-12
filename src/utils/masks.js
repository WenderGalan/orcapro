export const stripNonDigits = (value = '') => value.replace(/\D+/g, '')

export const formatCpf = (value = '') => {
  const digits = stripNonDigits(value).slice(0, 11)
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export const formatCnpj = (value = '') => {
  const digits = stripNonDigits(value).slice(0, 14)
  return digits
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2')
}

export const formatCpfCnpj = (value = '', type = 'PF') =>
  type === 'PJ' ? formatCnpj(value) : formatCpf(value)

