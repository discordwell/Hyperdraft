// A camera for a page: every picture the browser draws with its time, and every sound it starts with its name, its time and how loud it is.
//   import { film } from './film.mjs'; const f = await film(page, 'shots/film-x'); f.mark('attack Bear'); ... await f.end()
// Writes <dir>/film.json { frames: [[ms, file]], sounds: [{ ms, name, seconds, gain }], marks: [{ ms, say }] } and the frames as small jpgs;
// `~/venv/bin/python ~/tools/sheet.py <dir>` lays them out: one sheet for each mark, with the sounds written under the picture they are heard at.
import { mkdirSync, writeFileSync } from 'node:fs'
const hook = () => {
  if (window.__film) return; const names = new WeakMap(), log = [], began = performance.timeOrigin
  window.__film = { log }
  window.__film.touched = []; for (const is of ['t-lands', 't-blow']) document.addEventListener(is, ({ detail: d }) => window.__film.touched.push({ ms: began + performance.now(), is, id: d.id ?? d.at, by: d.by, heavy: Math.round(100 * d.heavy) / 100 }), true) // when a thing touches the table and when a blow lands, by the frame: `moments` in film.json
  window.__film.told = []; let was = ''; setInterval(() => { const w = document.querySelector('.t-play[data-watching]') ? document.querySelector('.t-strip-said')?.textContent ?? '' : ''; if (w !== was) { was = w; if (w) window.__film.told.push({ ms: began + performance.now(), say: `they: ${w}` }) } }, 40) // what the page says they do begins a mark of its own
  const old = { 2232: 'draw', 1512: 'play', 2016: 'hit', 1536: 'blocked', 1416: 'block', 2472: 'fall', 1680: 'end', 6792: 'win', 3312: 'loss' } // the nine of 22 December, which a built page holds without their names
  const from = (ab, url) => { if (ab && url) names.set(ab, /^data:/.test(url) ? old[ab.byteLength] ?? `${ab.byteLength} bytes` : String(url).split('/').pop().replace(/[-.][A-Za-z0-9_-]{8}(?=\.)/, '')) }
  const buf = Response.prototype.arrayBuffer; Response.prototype.arrayBuffer = async function () { const ab = await buf.call(this); from(ab, this.url); return ab }
  const dec = BaseAudioContext.prototype.decodeAudioData; BaseAudioContext.prototype.decodeAudioData = function (ab, ...r) { const name = names.get(ab), p = dec.call(this, ab, ...r); if (p?.then) p.then((b) => { if (name) b.__name = name }).catch(() => {}); return p }
  const con = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...r) { if (to instanceof AudioNode) this.__to = to; return con.call(this, to, ...r) }
  const gainOf = (n) => { let g = 1; for (let i = 0; n && i < 12; i++, n = n.__to) if (n.gain instanceof AudioParam) g *= n.gain.value; return Math.round(g * 1000) / 1000 }
  const panOf = (n) => { for (let i = 0; n && i < 12; i++, n = n.__to) if (n.pan instanceof AudioParam) return Math.round(n.pan.value * 100) / 100; return 0 }
  const note = (node, when, name, seconds) => { const c = node.context; if (c instanceof OfflineAudioContext) return
    const wait = Math.max(0, (when ?? 0) - c.currentTime) * 1000; setTimeout(() => {}, 0); log.push({ ms: began + performance.now() + (when ? wait : 0), name, seconds: Math.round(seconds * 1000) / 1000, gain: gainOf(node), pan: panOf(node), state: c.state }) }
  const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (when, off, dur) { const b = this.buffer; note(this, when, this.__name ?? b?.__name ?? b?.name ?? `${b?.duration.toFixed(3)}s`, (b?.duration ?? 0) - (off ?? 0)); return st.apply(this, arguments) }
  const os = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (when) { note(this, when, `tone ${Math.round(this.frequency.value)}`, 0); return os.apply(this, arguments) }
  const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { log.push({ ms: began + performance.now(), name: `file ${String(this.currentSrc || this.src).split('/').pop()}`, seconds: this.duration || 0, gain: this.volume, state: 'file' }); return pl.apply(this, arguments) }
}
/** To be called before the page is opened, or the names of the sounds are lost. */
export const listenIn = (page) => page.addInitScript(hook)
export async function film(page, dir, { width = 864 } = {}) {
  mkdirSync(`${dir}/frames`, { recursive: true }); const c = await page.context().newCDPSession(page), frames = [], marks = [], sounds = [], moments = []
  let n = 0
  c.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { const file = `frames/${String(n++).padStart(5, '0')}.jpg`; frames.push([Math.round(metadata.timestamp * 1000), file]); writeFileSync(`${dir}/${file}`, Buffer.from(data, 'base64')); c.send('Page.screencastFrameAck', { sessionId }).catch(() => {}) })
  await c.send('Page.startScreencast', { format: 'jpeg', quality: 62, maxWidth: width, maxHeight: 940, everyNthFrame: 1 })
  const hear = async () => { try { const [s, m, t] = await page.evaluate(() => [window.__film?.log.splice(0) ?? [], window.__film?.told.splice(0) ?? [], window.__film?.touched?.splice(0) ?? []]); sounds.push(...s); marks.push(...m); moments.push(...t) } catch { /* it is going from page to page */ } }
  const timer = setInterval(hear, 400)
  return {
    mark: (say) => marks.push({ ms: Date.now(), say }),
    end: async () => { clearInterval(timer); await hear(); await c.send('Page.stopScreencast').catch(() => {}); const t0 = Math.min(frames[0]?.[0] ?? Infinity, marks[0]?.ms ?? Infinity)
      const at = (o) => ({ ...o, ms: Math.round(o.ms - t0) }); writeFileSync(`${dir}/film.json`, JSON.stringify({ frames: frames.map(([t, f]) => [t - t0, f]), sounds: sounds.map(at).sort((a, b) => a.ms - b.ms), marks: marks.map(at).sort((a, b) => a.ms - b.ms), moments: moments.map(at) })); return { frames: n, sounds: sounds.length, marks: marks.length } },
  }
}
