import { open as opened } from '~/tools/browse.mjs'
const DUR = {}
export async function open(o) {
  const it = await opened(o), heard = []
  await it.page.exposeBinding('__heard', (_s, x) => { heard.push(x) })
  await it.page.addInitScript(() => {
    const decode = BaseAudioContext.prototype.decodeAudioData, names = new WeakMap(), byLength = new Map(), f = window.fetch
    window.fetch = async (...a) => { const r = await f(...a); const m = /\/(\w+)(?:-[\w-]+)?\.mp3/.exec(String(a[0])); if (m) { const b = r.arrayBuffer.bind(r); r.arrayBuffer = async () => { const x = await b(); byLength.set(x.byteLength, m[1]); return x } } return r }
    BaseAudioContext.prototype.decodeAudioData = async function (b) { const name = byLength.get(b.byteLength) ?? ({1536:'blocked',1416:'block',2232:'draw',1680:'end',2472:'fall',2016:'hit',3312:'loss',1512:'play',6792:'win'})[b.byteLength]; const out = await decode.call(this, b); names.set(out, name); return out }
    const connect = AudioNode.prototype.connect, to = new WeakMap(); AudioNode.prototype.connect = function (x, ...r) { to.set(this, x); return connect.call(this, x, ...r) }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...a) { window.__heard([names.get(this.buffer), to.get(this)?.gain?.value < 0.9 ? 'foe' : 'you', Math.round(performance.now()), document.querySelector('.t-said')?.textContent?.slice(0,70) ?? '']); return start.apply(this, a) }
  })
  return { ...it, heard }
}
