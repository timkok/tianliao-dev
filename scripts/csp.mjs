// Keep the static, self-contained page compatible with its strict inline script policy.
// Run with --write only after reviewing intentional changes to all nine modules.
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'

const file = new URL('../index.html', import.meta.url)
const html = await readFile(file, 'utf8')
const modules = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)]
assert.equal(modules.length, 9, 'Unexpected module count')
assert.equal(html.match(/<script\b/g)?.length, modules.length, 'Unexpected script')
const hashes = modules.map(([,code]) =>
  "'sha256-" + createHash('sha256').update(code.replace(/\r\n?/g, '\n')).digest('base64') + "'")
const policy = html.match(/script-src (?:'sha256-[\w+/=]+' ?)+;/)?.[0]
assert(policy, 'Missing hash-only script policy')
const expected = 'script-src ' + hashes.join(' ') + ';'
if (process.argv.includes('--write') && policy !== expected) {
  await writeFile(file, html.replace(policy, expected))
} else {
  assert.equal(policy, expected, 'Review changes and run node scripts/csp.mjs --write')
}
console.log('Verified ' + modules.length + ' script hashes')
