import { Window } from 'happy-dom'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
const M = '$LEAD/looks/scp/opus/make/', { LAYOUTS } = await import(M + 'layout.mjs'), main = readFileSync(M + 'main.js', 'utf8'), page = readFileSync(M + 'page.html', 'utf8').replace(/<script>[\s\S]*<\/script>/, '')
for (const phone of [0, 1]) for (const m of [1, 2, 3, 4, 5]) {
  const w = new Window({ url: 'http://x/?m=' + m, width: phone ? 390 : 1728, height: phone ? 844 : 934 }); w.document.write(page)
  w.HTMLCanvasElement.prototype.getContext = (k) => k === '2d' ? { createImageData: (a, b) => ({ data: new Uint8ClampedArray(a * b * 4) }), putImageData() {}, drawImage() {} } : null
  w.requestAnimationFrame = () => 0; w.HTMLElement.prototype.animate = () => {}
  const g = { document: w.document, location: w.location, URLSearchParams, innerWidth: phone ? 390 : 1728, innerHeight: phone ? 844 : 934, devicePixelRatio: 1, performance, Image: class { async decode() {} }, addEventListener() {}, requestAnimationFrame() {}, setTimeout: (f) => { g.q.push(f); return 1 }, clearTimeout() {}, console, Math, Promise, Float32Array, Uint8Array, q: [], LAYOUTS, BAKED: Object.fromEntries(Object.values(LAYOUTS).map((L) => [L.name, { meta: { max: [1, 1, 1, 1, 1, 1, 1, 1], depth: 1 }, img: Array(10).fill('') }])) }
  vm.createContext(g); const run = (s) => vm.runInContext(s, g), step = (n) => { for (let i = 0; i < n && g.q.length; i++) g.q.shift()() }
  try {
    run(main + `;globalThis.T={go,endTurn,act,look,render,undo,breakIn,get S(){return S},get m(){return moment},door,leave}`)
    if (m === 1) { // play a little of everything
      for (const id of ['purse', 'cash', 'deck', 'hq', 'lab', 'arc', 0, 1, 2, 3]) run(`show(look({match:1},${JSON.stringify(id)}),${JSON.stringify(id)})`)
      run(`act({match:1,p:look({match:1},'purse')})`); console.log(' gain', run('S.purse'), run('S.matches')); run('undo()'); console.log(' undo', run('S.purse'), run('S.matches'))
      run(`act({card:'hex',i:0,p:look({card:'hex'},'play')})`); console.log(' crew', run('S.crew.join()'), run('S.purse'))
      run('endTurn()'); step(12); console.log(' guards', run('JSON.stringify([S.foe,S.foeHand,S.locked,S.vault,S.turn,S.matches,moment])'))
      run('go(1)'); run('breakIn(1)'); step(1); console.log(' run', run('JSON.stringify([moment,run.k,run.foe,S.purse])')); w.document.querySelector('.tape').click ; run(`hall.querySelector('.tape').onclick()`); step(9); console.log(' free', run('JSON.stringify([S.purse,S.score,S.breach,S.foe])')); run('leave()')
      run('breakIn(2)'); step(9); console.log(' post', run(`hall.querySelectorAll('.tape').length`)); run(`hall.querySelector('.tape').onclick()`); step(9); console.log(' past', run('JSON.stringify([S.crew,S.score])')) }
    console.log(phone ? 'phone' : 'desk', m, 'ok')
  } catch (e) { console.log(phone ? 'phone' : 'desk', m, e.stack.split('\n').slice(0, 4).join('\n')) }
  w.close?.()
}
