// A page kept open: POST code to :8104, it runs with {D (desk), P (phone), B, S, wait} and answers with what it returns.
import http from 'node:http'
import { open } from '~/tools/browse.mjs'
const B = 'http://127.0.0.1:8102', state = {}, have = {}
const at = async (size) => { if (!have[size] || !have[size].browser.isConnected()) have[size] = await open({ size, delay: 60, dir: '/tmp/frame/shots' }); return have[size] }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const server = http.createServer((q, r) => { let b = ''; q.on('data', (c) => b += c); q.on('end', async () => {
  try { const f = new (Object.getPrototypeOf(async () => {}).constructor)('D', 'P', 'B', 'S', 'wait', b); const plain = b.startsWith('const {spawnSync}'); const v = await f(plain ? 0 : await at('desk'), plain ? 0 : await at('phone'), B, state, wait); r.end(typeof v === 'string' ? v : JSON.stringify(v, null, 1) ?? 'ok') }
  catch (e) { r.end('ERR ' + (e.stack || e).toString().slice(0, 1500)) } }) })
// The one before it gives up its slot to this one.
server.on('error', () => { fetch('http://127.0.0.1:8104', { method: 'POST', body: 'const {spawnSync}={}; process.exit(0)' }).catch(() => {}); setTimeout(() => server.listen(8104, '127.0.0.1'), 700) })
server.listen(8104, '127.0.0.1')
setTimeout(() => process.exit(0), 55 * 60e3)
