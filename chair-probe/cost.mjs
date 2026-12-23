import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk', delay: 0 })
console.log(await page.evaluate(async () => {
  const out = {}, time = (n, f) => { const t = performance.now(); const r = f(); (out[n] ??= []).push(+(performance.now() - t).toFixed(2)); return r }
  for (let k = 0; k < 4; k++) {
    const c = time('context 1ch .7s', () => new OfflineAudioContext(1, 33600, 48000))
    const b = c.createBuffer(1, 28800, 48000), d = b.getChannelData(0)
    time('fill .6 s random', () => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 })
    const v = c.createConvolver(); v.normalize = false
    time('convolver.buffer .6 s', () => { v.buffer = b })
    time('200 osc+gain+env', () => { for (let i = 0; i < 200; i++) { const o = c.createOscillator(), g = c.createGain(); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(1, .1); g.gain.setTargetAtTime(0, .1, .1); o.connect(g).connect(c.destination); o.start(0); o.stop(.2) } })
    const r = time('room context 2ch 35 s', () => new OfflineAudioContext(2, 35 * 32000, 32000))
    const rb = r.createBuffer(1, 7 * 32000, 32000), rd = rb.getChannelData(0)
    time('fill 7 s', () => { for (let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1 })
    const eb = r.createBuffer(2, 3 * 32000, 32000), rv = r.createConvolver(); rv.normalize = false
    time('room convolver 3 s 2ch', () => { rv.buffer = eb })
    time('startRendering call', () => { r.startRendering() })
    await new Promise((g) => setTimeout(g, 100))
  }
  return out
}))
await close()
