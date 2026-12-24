// node --test grid/pieces/compiled.test.mjs, from play/
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compiled } from './compiled.js'

/** A stand-in for three's renderer: every thing has a program that is ready after so many questions. */
function stage(...takes) {
  const kept = new Map(takes.map((n) => [{}, { currentProgram: { isReady: () => n-- <= 0 } }]))
  return { kept, R: { compile: () => new Set(kept.keys()), properties: { get: (m) => kept.get(m) ?? {} }, info: { programs: [] } } }
}

test('it answers when every shader is made', async () => {
  const { kept, R } = stage(0, 3); let done = false
  const all = compiled(R).then(() => (done = true)); await new Promise((go) => setTimeout(go)); assert.equal(done, false); await all
  assert.ok([...kept.values()].every((p) => p.currentProgram.isReady()))
})

// Regression (24 December 2026): the title or her last page went while its shaders were being made. The library's own way asked a thing that was gone, stopped with an error in the page, and never answered.
test('a thing that is thrown away meanwhile is not waited for', async () => {
  const { kept, R } = stage(0, Infinity), all = compiled(R); kept.clear(); await all
})
