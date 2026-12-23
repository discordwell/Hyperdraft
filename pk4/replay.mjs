// replay.mjs <port> <backend port>: before a real server; matches called rec~<name>~<from>~<to> are played again out of rec/<name>.json
import http from 'node:http'; import fs from 'node:fs'
const [, , port, back] = process.argv
let go = 0, waits = []
const recs = new Map(), rec = (n) => { if (!recs.has(n)) recs.set(n, JSON.parse(fs.readFileSync(`/tmp/pk4/rec/${n}.json`))); return recs.get(n) }
http.createServer(async (q, a) => {
  if (q.url === '/api/go') { go = 1; waits.splice(0).forEach((f) => f()); a.writeHead(200); a.end('go'); return }
  if (q.url === '/api/hold') { go = 0; a.writeHead(200); a.end('hold'); return }
  const u = new URL(q.url, 'http://x'), m = /^\/api\/table\/(rec~[^/]+)(\/\w+)?$/.exec(decodeURIComponent(u.pathname))
  if (!m) { const r = http.request({ host: '127.0.0.1', port: back, path: q.url, method: q.method, headers: q.headers }, (s) => { a.writeHead(s.statusCode, s.headers); s.pipe(a) }); r.on('error', () => { a.writeHead(502); a.end() }); q.pipe(r); return }
  let body = ''; for await (const c of q) body += c
  const [, name, from, to] = m[1].split('~'), R = rec(name), F = +from, T = +to
  const page = (last, since) => { const known = R.pages[last]; return { ...(known ?? R.pages[Math.max(...Object.keys(R.pages).map(Number))]), id: m[1], last, steps: R.steps.slice(since + 1, last + 1), ...(!known && { turn: 'foe', moves: [], ask: null, over: null }) } }
  let out
  if (m[2] === '/preview') { const { move } = JSON.parse(body); out = R.previews[`${F} ${move}`] ?? { ok: false, reason: 'unknown' } }
  else if (m[2] === '/move') out = page(T, F)
  else { const since = +(u.searchParams.get('since') ?? -1); if (since < 0) out = page(F, -1); else { await (since >= T ? new Promise((ok) => setTimeout(ok, 15000)) : go ? 0 : new Promise((ok) => waits.push(ok))); out = page(T, since) } }
  a.writeHead(200, { 'Content-Type': 'application/json' }); a.end(JSON.stringify(out))
}).listen(+port, '127.0.0.1', () => console.log('replay on', port))
