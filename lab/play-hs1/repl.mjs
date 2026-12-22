import { open } from './browse-video.mjs'
import http from 'node:http'
const S = {}, base='http://127.0.0.1:8401'
const wait = (ms) => new Promise(r => setTimeout(r, ms))
async function fresh(size){ if (S.close) await S.close(); Object.assign(S, await open({size, delay:60, dir:'~/lab/play-hs1/shots'})) ; S.page.on('dialog', d=>{console.log('dialog',d.message()); d.accept()}) }
await fresh(process.argv[2] ?? 'desk')
const AF = Object.getPrototypeOf(async function(){}).constructor
http.createServer(async (q, r) => { let b=''; for await (const c of q) b+=c
  try { const out = await new AF('S','page','shot','wait','base','fresh','M', b)(S, S.page, S.shot, wait, base, fresh, globalThis.M ??= {}); r.end(typeof out==='string'?out:JSON.stringify(out,null,1)??'ok') }
  catch(e){ r.end('ERR '+(e.stack??e).toString().slice(0,1500)) } }).listen(18477,'127.0.0.1')
