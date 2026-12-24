// With the sound off, or before the first press, there is nothing to play anything with. The page asks all the same, and nothing it asks may throw: a count of blows that did stopped the turn it belonged to (2026-12-23).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { voice, hear, loud } from './voice.js'

const SAID = { plays: ['captain', 0.5, 'Full Side'], refit: ['cut', 0.2], welds: [{ cut: 0, falls: 0.25, arc: 0.43, done: 0.69 }], enters: ['Full Side', 1.5], comes: ['Full Side', 0.2], lands: ['yard'], sails: [1.7, 'first'], leaves: ['torpedo', 0], lies: ['gun'], world: [1], loads: [1], aims: [[0, 0.4], 0.5], trains: [[0.5, 0], 0.4, 0.17, 'fires'], locks: [[[0.5, 0.36], [0, 0.53]]], knock: [0, 'gun'], held: [0, 'gun', true], thrown: [0.2, true], bites: [0.2, false], taut: [0.2, 0.8, true], parted: [0.2, false], drawnIn: [0.2, true], fetches: [0.2, 0.8], rises: [4, 5, 0.3], sinks: [0], clears: [5], halved: [0.3, 0.1, 0.9], slides: [0.3, 1.6], goesOff: [0.3, 1.5], fails: [0.3, 1.2], drags: [0.3], paces: [1.7] }
test('whatever the page asks for without sound, nothing throws', () => {
  hear(false); loud(1, 1)
  const threw = Object.keys(voice).filter((name) => { try { voice[name](...(SAID[name] ?? [1, 1, 1])); return false } catch (e) { console.error(name, e.message); return true } })
  voice.paces(1); assert.deepEqual(threw, [])
})
test('without sound a press during the weld has something to hush', () => { hear(false); assert.doesNotThrow(() => voice.welds(...SAID.welds)()) }) // nothing came back from the voice, with sound or without, and the page threw at each such press (2026-12-24)
