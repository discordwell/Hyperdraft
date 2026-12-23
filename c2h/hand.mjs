// a page held open; commands come over http on a local port: POST js text, `page`,`shot`,`problems`,`wait`,`drag`,`burst` in scope
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
import http from 'node:http'
const [,, port, size='desk', dir='/tmp/c2h/shots'] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 40, dir }); await listenIn(page)
const wait = (ms) => new Promise(r => setTimeout(r, ms))
const box = async (sel) => page.evaluate(s => { const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height} }, sel)
const drag = async (a, b, { hold = 0, steps = 12, name } = {}) => { await page.mouse.move(a.x,a.y); await wait(250); await page.mouse.down(); for (let i=1;i<=steps;i++){ await page.mouse.move(a.x+(b.x-a.x)*i/steps, a.y+(b.y-a.y)*i/steps); await wait(16) } await wait(hold); if (name) await shot(name); await page.mouse.up() }
const burst = async (name, n, gap) => { const t0=Date.now(), out=[]; for (let i=0;i<n;i++){ await page.screenshot({path:`${dir}/${name}-${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:70}); out.push(Date.now()-t0); await wait(gap) } return out }
const state = async () => page.evaluate(async () => { const id = location.pathname.split('/').pop(); const p = await (await fetch(`/api/table/${id}?since=999999`)).json(); return { turn:p.turn, over:p.over, moves:p.moves.map(m=>[m.kind,m.label,m.source,m.targets,m.placement,m.why_not].filter(x=>x!==null&&x!==undefined)) , watching: document.querySelector('.t-play')?.hasAttribute('data-watching') } })
const heard = () => page.evaluate(() => (window.__film?.log.splice(0) ?? []).map(s=>`${s.name}@${Math.round(s.ms%1e6)} g${s.gain}`))
const S = {}; const AF = Object.getPrototypeOf(async function(){}).constructor
http.createServer(async (q, r) => { let b=''; for await (const c of q) b+=c; try { const f = new AF('page','shot','problems','wait','drag','burst','box','state','heard','close','film','S', b); const v = await f(page,shot,problems,wait,drag,burst,box,state,heard,close,film,S); r.end((typeof v==='string'?v:JSON.stringify(v,null,0)??'ok')+'\n') } catch(e){ r.end('ERR '+String(e).slice(0,600)+'\n') } }).listen(+port,'127.0.0.1')
console.log('up')
