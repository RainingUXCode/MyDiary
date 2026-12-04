// Fronteiras entre camadas (CLAUDE.md, "Princípios SOLID"), conferidas pelos imports de src/.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const OUTER_LAYERS = ['application', 'persistence', 'ui', 'audio', 'music', 'sfx', 'pwa']

/** Dívida conhecida, item (c) de docs/divida-arquitetural.md. A lista só deve diminuir. */
const KNOWN_APPLICATION_TO_PERSISTENCE = new Set([
  'application/app-core.ts -> persistence/database',
  'application/app-core.ts -> persistence/documents',
  'application/app-core.ts -> persistence/errors',
  'application/app-core.ts -> persistence/types',
  'application/app-core.ts -> persistence/write-queue',
  'application/little-notes-service.ts -> persistence/documents',
  'application/little-notes-service.ts -> persistence/errors',
])

/** Especificadores relativos de import/export estáticos (inclusive de tipos) e de import() dinâmico. */
function relativeImports(source: string): string[] {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  const statements = /\b(?:import|export)\b(?:[\w$*{},\s]*?\bfrom\b)?\s*['"](\.[^'"]*)['"]/g
  const dynamic = /\bimport\s*\(\s*['"](\.[^'"]*)['"]/g
  return [...code.matchAll(statements), ...code.matchAll(dynamic)].map(match => match[1] as string)
}

const src = path.resolve(process.cwd(), 'src')
const files = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .map(file => file.split(path.sep).join('/'))
  .filter(file => /\.(ts|tsx|js)$/.test(file))

const dependencies = files.flatMap(file => relativeImports(readFileSync(path.join(src, file), 'utf8')).map(specifier => {
  const target = path.posix.join(path.posix.dirname(file), specifier).replace(/\.(ts|tsx|js)$/, '')
  return { file, target, from: file.split('/')[0] as string, to: target.split('/')[0] as string, edge: `${file} -> ${target}` }
}))

describe('fronteiras entre camadas', () => {
  it('reconhece as formas de importação', () => {
    const sample = [
      "import { a } from './a'", "import type { B } from '../b'", "import './c'", "export * from './d'",
      "export type {\n  E,\n  F,\n} from './e'", "const g = await import('./g')", "// import { x } from './comentado'",
    ].join('\n')
    expect(relativeImports(sample)).toEqual(['./a', '../b', './c', './d', './e', './g'])
  })

  it('domain/ e observer/ não importam camadas externas', () => {
    expect(files.some(file => file.startsWith('domain/'))).toBe(true)
    expect(files.some(file => file.startsWith('observer/'))).toBe(true)
    const violations = dependencies.filter(d => (d.from === 'domain' || d.from === 'observer') && OUTER_LAYERS.includes(d.to))
    expect(violations.map(d => d.edge)).toEqual([])
  })

  it('application/ não ganha dependência nova de persistence/ (dívida conhecida: item (c))', () => {
    const found = dependencies.filter(d => d.from === 'application' && d.to === 'persistence' && !/\.test\.tsx?$/.test(d.file))
    expect(found.length).toBeGreaterThan(0)
    expect(found.map(d => d.edge).filter(edge => !KNOWN_APPLICATION_TO_PERSISTENCE.has(edge))).toEqual([])
  })
})
