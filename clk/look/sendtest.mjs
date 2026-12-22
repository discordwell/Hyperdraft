import { open } from '~/tools/browse.mjs'
const base='http://127.0.0.1:8241', { page, shot, close } = await open({ size:'desk', delay: 30 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/clankers`)
const api = (path, body) => page.evaluate(async ([p, b]) => (await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : {})).json(), [path, body])
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
const { id } = await api('/api/table', { game: 'clankers', level: 'regular', deck:'forge', foe_deck: 'bulwark', seed: 11 })
const order = ['build','weld', 'yard', 'fight','hold', 'keep', 'end']
let last=0; const state = async () => { for (let i = 0; i < 200; i++) { const p = await api(`/api/table/${id}?since=${last}`); last = p.last; if (p.turn === 'you' || p.over) return p; await wait(80) } }
let p = await state()
while (!p.moves.some((m)=>m.kind==='send'&&!m.why_not)) { const ok=p.moves.filter((m)=>!m.why_not), m=order.flatMap((k)=>ok.filter((o)=>o.kind===k))[0]??ok[0]; await api(`/api/table/${id}/move`,{move:m.id,at:p.last}); p=await state() }
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(2500)
const m=p.moves.find((m)=>m.kind==='send'&&!m.why_not); console.log(m.label, JSON.stringify(p.moves.filter((o)=>o.source===m.source)))
const f=await page.evaluate((i)=>{const e=document.querySelector(`.t-board [data-thing="${i}"]`),r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}},m.source)
const S=()=>page.evaluate(()=>[...document.querySelectorAll('.t-note,.t-choice,.t-asked')].map(e=>e.className+':'+e.textContent).join('|')+' hold:'+(document.querySelector('[data-held]')?.dataset.held??'-'))
page.on('request',(r)=>{ if(/move|preview/.test(r.url())) console.log('->',r.url().slice(-30), r.postData()) })
await page.mouse.move(f.x,f.y); await page.mouse.down(); for(let i=1;i<=8;i++){await page.mouse.move(f.x+(518-f.x)*i/8,f.y+(560-f.y)*i/8);await wait(14)}
await wait(400); console.log('held',await S(), await page.evaluate(()=>document.elementsFromPoint(518,560).map((e)=>(e.className.baseVal??e.className)+(e.dataset?.hand!==undefined?'[HAND]':'')+(e.dataset?.side??'')).join(' < '))); console.log(await page.evaluate(()=>{let e=document.elementFromPoint(518,560),o=[];while(e){o.push((e.className.baseVal??e.className)+JSON.stringify({...e.dataset}));e=e.parentElement}return o.join('\n')})); await page.mouse.up(); await wait(60); console.log('up',await S()); await wait(900); console.log('after',await S())
await close()
