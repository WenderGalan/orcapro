export const deepClone = (value) => {
  if (value === undefined || value === null) return value ?? null
  return JSON.parse(JSON.stringify(value))
}

