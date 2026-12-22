import { open } from '~/tools/browse.mjs'
import http from 'node:http'
const [, , size, port, dir] = process.argv
const b = await open({ size, delay: 60, dir })
const { page, shot, problems, context } = b
const wait = (ms) => new Promise(r => setTimeout(r, ms))
const G = { base: 'http://127.0.0.1:8403' }
const AF = Object.getPrototypeOf(async function () {}).constructor
http.createServer((q, s) => { let t = ''; q.on('data', d => t += d); q.on('end', async () => {
  try { const r = await Promise.race([new AF('page', 'shot', 'problems', 'context', 'wait', 'G', t)(page, shot, problems, context, wait, G), wait(110000).then(() => 'TIMEOUT')]); s.end((typeof r === 'string' ? r : JSON.stringify(r, null, 1)) + '\n') } catch (e) { s.end('ERR ' + String(e.stack).slice(0, 900) + '\n') } }) }).listen(+port, '127.0.0.1')
