import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { resolve, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = fileURLToPath(new URL('.', import.meta.url))
const repositoryRoot = resolve(scriptDirectory, '../..')
const sourceRoot = resolve(repositoryRoot, 'src/main/resources/assets')
const copyRoot = resolve(repositoryRoot, 'web/public/assets')

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name)
    if (entry.isDirectory()) return listFiles(path)
    return [path]
  }))
  return nested.flat().sort()
}

async function sha256(path) {
  const contents = await readFile(path)
  return createHash('sha256').update(contents).digest('hex')
}

const sourceFiles = await listFiles(sourceRoot)
const copyFiles = await listFiles(copyRoot)
const sourceHashes = new Map(
  await Promise.all(sourceFiles.map(async (path) => [
    relative(sourceRoot, path).split(sep).join('/'),
    await sha256(path),
  ])),
)
const copyHashes = new Map(
  await Promise.all(copyFiles.map(async (path) => [
    relative(copyRoot, path).split(sep).join('/'),
    await sha256(path),
  ])),
)

const mismatches = []
for (const [path, hash] of sourceHashes) {
  if (copyHashes.get(path) !== hash) mismatches.push(path)
}
for (const path of copyHashes.keys()) {
  if (!sourceHashes.has(path)) mismatches.push(`${path} (extra)`)
}

console.log(`Assets verificados: ${sourceFiles.length}`)
if (mismatches.length > 0) {
  console.error('Divergências SHA-256:')
  for (const path of mismatches) console.error(`- ${path}`)
  process.exitCode = 1
} else {
  console.log('Resultado: todos os SHA-256 coincidem.')
}
