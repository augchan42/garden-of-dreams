import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const read = (file) => readFileSync(join(root, file), 'utf8')
const index = read('docs/README.md')
const guides = readdirSync(join(root, 'docs/areas')).filter((f) => f.endsWith('.md'))

test('each opening choice has one indexed area guide with the current label', () => {
  const buttons = read('index.html').match(/<div id="routes">([\s\S]*?)<\/div>/)[1]
  const routes = [...buttons.matchAll(/<button\b([^>]*)>([^<]+)<\/button>/g)]
  assert.ok(routes.length)
  const expected = routes.map(([, attrs, text]) => {
    const id = attrs.match(/data-world="([\w-]+)"/)?.[1]
    assert.ok(id, 'Missing data-world for ' + text)
    const file = id + '.md'
    const rows = index.split('\n').filter((line) => line.includes('](areas/' + file + ')'))
    assert.equal(rows.length, 1, 'Index ' + file + ' exactly once')
    const label = text.trim().replace(/\s*→$/, '')
    assert.equal(rows[0].split('|')[2]?.trim(), label, 'Update the opening label for ' + file)
    assert.ok(read('docs/areas/' + file).includes('**' + label + '**'), 'Update ' + file)
    return file
  })
  assert.deepEqual(guides.sort(), expected.sort())
})

test('agents can reach every web guide from the index and follow its local links', () => {
  const seen = new Set()
  function visit(file) {
    if (seen.has(file)) return
    seen.add(file)
    for (const [, href] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(?:https?:|#)/.test(href)) continue
      const target = join(dirname(file), decodeURIComponent(href.split('#')[0]))
      assert.ok(existsSync(resolve(root, target)), file + ' has a broken link to ' + href)
      if (target.startsWith('docs/') && target.endsWith('.md')) visit(target)
    }
  }
  visit('docs/README.md')
  for (const path of readdirSync(join(root, 'docs'), { recursive: true })) {
    if (path.endsWith('.md')) assert.ok(seen.has(join('docs', path)), 'Unlinked doc ' + path)
  }
  for (const entry of ['../README.md', '../AGENTS.md', 'README.md']) {
    const target = entry.startsWith('../') ? 'twilight/docs/README.md' : 'docs/README.md'
    assert.ok(
      read(entry).includes('](' + target + ')'),
      entry + ' needs a link to the web game index',
    )
  }
})
