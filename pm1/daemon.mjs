// persistent browser; POST js code to run with page in scope
import { open } from '~/tools/browse.mjs'
import http from 'node:http'
const [, , size, port] = process.argv
const b = await open({ size, delay: 60, dir: '~/wt/play-minecraft-1/shots' })
const { page, shot, problems, context } = b
const wait = (ms) => new Promise(r => setTimeout(r, ms)), S = {}
const AF = Object.getPrototypeOf(async function () {}).constructor
http.createServer((q, r) => { let d = ''; q.on('data', x => d += x); q.on('end', async () => {
  if (d === 'QUIT') { r.end('bye'); await b.close(); process.exit() }
  try { const v = await new AF('page', 'shot', 'problems', 'wait', 'S', 'context', 'B', d)(page, shot, problems, wait, S, context, 'http://127.0.0.1:8416'); r.end(typeof v === 'string' ? v : JSON.stringify(v, null, 1) ?? 'ok') }
  catch (e) { r.end('ERR ' + e.stack.slice(0, 900)) } }) }).listen(Number(port), '127.0.0.1')
