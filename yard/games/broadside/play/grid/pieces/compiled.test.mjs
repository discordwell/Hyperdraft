// node --test grid/pieces/compiled.test.mjs, from play/
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compiled } from './compiled.js'

// Regression (24 December 2026): the title or her last page went while its shaders were being made. The library's own way asked a thing that was gone, stopped with an error in the page, and never answered.
test('a thing that is thrown away while its shaders are made is not waited for', async () => {
  let asked = 0; const thing = {}, kept = new Map([[thing, { currentProgram: { isReady: () => false } }]])
  const all = compiled({ compile: () => new Set([thing]), properties: { get: (m) => { assert.ok(asked++ < 50, 'it asks for ever'); return kept.get(m) ?? {} } }, info: { programs: [] } })
  kept.clear(); await all
})
