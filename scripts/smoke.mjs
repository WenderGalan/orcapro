import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()

const requiredFiles = [
  'src/main.js',
  'src/App.vue',
  'src/router/index.js',
  'src/services/firebase.js',
  'tailwind.config.js',
  'postcss.config.js'
]

const missing = requiredFiles.filter((file) => !fs.existsSync(path.join(root, file)))

if (missing.length) {
  console.error('Smoke test failed. Missing files:')
  for (const file of missing) {
    console.error(`- ${file}`)
  }
  process.exit(1)
}

console.log('Smoke test passed.')

