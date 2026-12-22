// do.mjs <file.js>...   runs each with {D (desk), P (phone), B, S, wait}; pictures land in ./shots
import { readFileSync } from 'node:fs'
import { open } from '~/tools/browse.mjs'
const B = process.env.BASE ?? 'http://127.0.0.1:8101', S = {}, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const D = await open({ size: 'desk', delay: 60 }), P = await open({ size: 'phone', delay: 60 })
const F = Object.getPrototypeOf(async () => {}).constructor
for (const f of process.argv.slice(2)) { try { const v = await new F('D', 'P', 'B', 'S', 'wait', readFileSync(f, 'utf8'))(D, P, B, S, wait); console.log(f.split('/').pop(), JSON.stringify(v)) } catch (e) { console.log(f, 'ERR', String(e.stack ?? e).slice(0, 700)) } }
await D.close(); await P.close()
