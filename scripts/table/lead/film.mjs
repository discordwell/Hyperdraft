// A camera for a page: every picture the browser draws with its time, and every sound it starts with its name, its time and how loud it is.
//   await listenIn(page)               before the page is opened, or the sounds have no names
//   const reel = await film(page, './shots/film-x'); reel.mark('attack Bear'); ... await reel.end()
// Writes film.json { frames: [[ms, file]], sounds: [{ ms, name, seconds, gain, pan }], marks: [{ ms, say }], moments: [{ ms, is, id, by, heavy }] (is: t-lands, t-blow; held and goes: a card of theirs is held up, with so many words, and is taken down), heard: ms } and the pictures,
// and sound.webm: what left the page's loudspeaker, from `heard` on, music and all.
// `python scripts/table/lead/sheet.py ./shots/film-x` lays it out. What the other side does begins a mark of its own, and so does each change of turns.
import { mkdirSync, writeFileSync } from 'node:fs'

const hook = () => {
  if (window.__film) return
  const began = performance.timeOrigin, names = new WeakMap(), sounds = [], marks = [], moments = []
  const now = () => began + performance.now(), round = (n) => Math.round(n * 1000) / 1000
  let tap = null, tape = null, from = 0
  const parts = []
  window.__film = {
    take: () => [sounds.splice(0), marks.splice(0), moments.splice(0)],
    heard: async () => {
      if (!tape) return null
      await new Promise((done) => { tape.onstop = done; tape.stop() })
      const bytes = new Uint8Array(await new Blob(parts).arrayBuffer())
      let text = ''
      for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
      return { ms: from, data: btoa(text) }
    },
  }
  // The frame says itself when a thing touches the table and when a blow lands.
  for (const is of ['t-lands', 't-blow'])
    document.addEventListener(is, ({ detail: d }) => moments.push({ ms: now(), is, id: d.id ?? d.at, by: d.by, heavy: round(d.heavy) }), true)
  document.addEventListener('t-turn', ({ detail: d }) => marks.push({ ms: now(), say: `the turn goes to ${d.to}` }), true)
  let was = '', held = null // the card of theirs that is held up to be read
  setInterval(() => {
    const said = document.querySelector('.t-play[data-watching]') ? document.querySelector('.t-strip-said')?.textContent ?? '' : ''
    if (said !== was && said) marks.push({ ms: now(), say: `they: ${said}` })
    was = said
    const card = document.querySelector('.t-announce-card'), up = card?.dataset.card ?? null
    if (up === held) return
    if (held) moments.push({ ms: now(), is: 'goes', id: held })
    if (up) moments.push({ ms: now(), is: 'held', id: up, words: (card.querySelector('.t-announce-words')?.textContent ?? '').split(/\s+/).filter(Boolean).length })
    held = up
  }, 40)
  // The name of a sound goes with it from the file to the moment it starts.
  const read = Response.prototype.arrayBuffer, decode = BaseAudioContext.prototype.decodeAudioData, connect = AudioNode.prototype.connect
  Response.prototype.arrayBuffer = async function () {
    const bytes = await read.call(this)
    if (this.url) names.set(bytes, this.url.startsWith('data:') ? `${bytes.byteLength} bytes` : this.url.split('/').pop().replace(/[-.][A-Za-z0-9_-]{8}(?=\.)/, ''))
    return bytes
  }
  BaseAudioContext.prototype.decodeAudioData = function (bytes, ...rest) {
    const name = names.get(bytes), done = decode.call(this, bytes, ...rest)
    done?.then?.((buffer) => { if (name) buffer.__name = name }, () => {})
    return done
  }
  AudioNode.prototype.connect = function (to, ...rest) {
    if (to instanceof AudioNode) this.__to = to
    if (to instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext) && (!tap || tap.context === this.context)) {
      if (!tap) {
        tap = this.context.createMediaStreamDestination()
        tape = new MediaRecorder(tap.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 160000 })
        tape.ondataavailable = ({ data }) => parts.push(data)
        tape.onstart = () => { from = now() }
        tape.start(1000)
      }
      connect.call(this, tap)
    }
    return connect.call(this, to, ...rest)
  }
  const along = (node) => { const all = []; for (let n = node; n && all.length < 12; n = n.__to) all.push(n); return all }
  const note = (node, when, name, seconds) => {
    const at = node.context, way = along(node)
    if (at instanceof OfflineAudioContext) return
    const gain = way.reduce((g, n) => (n.gain instanceof AudioParam ? g * n.gain.value : g), 1), pan = way.find((n) => n.pan instanceof AudioParam)?.pan.value ?? 0
    sounds.push({ ms: now() + (when ? Math.max(0, when - at.currentTime) * 1000 : 0), name, seconds: round(seconds), gain: round(gain), pan: round(pan), state: at.state })
  }
  const sample = AudioBufferSourceNode.prototype.start, tone = OscillatorNode.prototype.start, play = HTMLMediaElement.prototype.play
  AudioBufferSourceNode.prototype.start = function (when, from) {
    const b = this.buffer
    note(this, when, b?.__name ?? `${b?.duration.toFixed(3)} s`, (b?.duration ?? 0) - (from ?? 0))
    return sample.apply(this, arguments)
  }
  OscillatorNode.prototype.start = function (when) { note(this, when, `tone ${Math.round(this.frequency.value)}`, 0); return tone.apply(this, arguments) }
  HTMLMediaElement.prototype.play = function () {
    sounds.push({ ms: now(), name: `file ${String(this.currentSrc || this.src).split('/').pop()}`, seconds: this.duration || 0, gain: this.volume, pan: 0, state: 'file' })
    return play.apply(this, arguments)
  }
}
export const listenIn = (page) => page.addInitScript(hook)

export async function film(page, dir, { width = 864 } = {}) {
  mkdirSync(`${dir}/frames`, { recursive: true })
  const camera = await page.context().newCDPSession(page), frames = [], sounds = [], marks = [], moments = []
  camera.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const file = `frames/${String(frames.length).padStart(5, '0')}.jpg`
    frames.push([Math.round(metadata.timestamp * 1000), file]); writeFileSync(`${dir}/${file}`, Buffer.from(data, 'base64'))
    camera.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
  })
  await camera.send('Page.startScreencast', { format: 'jpeg', quality: 62, maxWidth: width, maxHeight: 940, everyNthFrame: 1 })
  const hear = async () => {
    const [s, m, t] = await page.evaluate(() => window.__film?.take() ?? [[], [], []]).catch(() => [[], [], []]) // it is on its way to another page
    sounds.push(...s); marks.push(...m); moments.push(...t)
  }
  const timer = setInterval(hear, 400)
  return {
    mark: (say) => marks.push({ ms: Date.now(), say }),
    end: async () => {
      clearInterval(timer); await hear()
      const heard = await page.evaluate(() => window.__film?.heard() ?? null).catch(() => null)
      if (heard) writeFileSync(`${dir}/sound.webm`, Buffer.from(heard.data, 'base64'))
      await camera.send('Page.stopScreencast').catch(() => {})
      const zero = Math.min(frames[0]?.[0] ?? Infinity, marks[0]?.ms ?? Infinity)
      const from0 = (list) => list.map((o) => ({ ...o, ms: Math.round(o.ms - zero) })).sort((a, b) => a.ms - b.ms)
      writeFileSync(`${dir}/film.json`, JSON.stringify({ frames: frames.map(([t, f]) => [Math.round(t - zero), f]), sounds: from0(sounds), marks: from0(marks), moments: from0(moments), heard: heard && Math.round(heard.ms - zero) }))
      return { frames: frames.length, sounds: sounds.length, marks: marks.length }
    },
  }
}
