// Runs in every document (iframes too) before the page's own code. It logs every sound that is started, every press,
// and records what reaches the loudspeaker. Every function here is called film$..., so that stacks can leave it out.
(() => {
  if (window.__film) return
  const top0 = (() => { try { return window.top === window } catch { return false } })()
  const tellTo = () => { for (let w = window; ; w = w.parent) { try { if (typeof w.__filmTell === 'function') return w.__filmTell } catch { return null } if (w === w.parent) return null } }
  const later = window.__filmClock?.later ?? setTimeout.bind(window) // what is told goes out at once, however slow the page's own clock (slow.js)
  let queue = [], due = 0
  const film$flush = () => { due = 0; if (!queue.length) return; const t = tellTo(); if (!t) return; const q = queue; queue = []; try { Promise.resolve(t(JSON.stringify(q))).catch(() => {}) } catch {} }
  const film$tell = (o) => { queue.push(o); if (!due) due = later(film$flush, 120) }
  const film$wall = () => performance.timeOrigin + performance.now()
  // ---- where a point of this document lies on the whole page (iframes may be moved and scaled)
  const film$toTop = (x, y) => { try { for (let w = window; w !== w.parent; w = w.parent) { const f = w.frameElement; if (!f) break; const r = f.getBoundingClientRect(), s = f.offsetWidth ? r.width / f.offsetWidth : 1; x = r.left + (x + f.clientLeft) * s; y = r.top + (y + f.clientTop) * s } } catch {} return [Math.round(x), Math.round(y)] }
  // ---- presses
  let lastMove = 0
  const film$input = (e) => {
    if (!e.isTrusted) return
    const type = e.type
    const t = performance.timeOrigin + e.timeStamp
    if (type === 'pointermove') { if (t - lastMove < 12) return; lastMove = t }
    const o = { k: 'input', type, t }
    if (type.startsWith('key')) { if (e.repeat) return; o.key = e.key } else [o.x, o.y] = film$toTop(e.clientX, e.clientY)
    film$tell(o)
  }
  const film$listen = () => { for (const type of ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'keydown', 'keyup', 'wheel']) window.addEventListener(type, film$input, { capture: true, passive: true }) }
  film$listen()
  // document.open() throws away every listener of the window, so they are put back
  for (const f of ['open', 'write', 'writeln']) { const real = Document.prototype[f]; Document.prototype[f] = function film$write() { const r = real.apply(this, arguments); try { this.defaultView?.__film?.listen() } catch {} return r } }
  // ---- the first thing one can press
  const SEL = 'button,a[href],[role=button],[role=link],[role=menuitem],input,select,textarea,summary'
  const film$seen = (el) => { const r = el.getBoundingClientRect(); if (r.width < 14 || r.height < 10 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return false; if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (el.contains(h) || h.contains(el)) }
  let lookAt = 0
  const film$firstPress = () => { const n = performance.now(); if (n - lookAt > 30 && document.body) { lookAt = n; for (const el of document.querySelectorAll(SEL)) if (!el.disabled && film$seen(el)) { film$tell({ k: 'pressable', t: film$wall(), text: (el.innerText || el.getAttribute('aria-label') || el.value || el.tagName).trim().slice(0, 60) }); return } } if (n < 60000) requestAnimationFrame(film$firstPress) }
  requestAnimationFrame(film$firstPress)
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) film$tell({ k: 'paint', name: e.name, t: performance.timeOrigin + e.startTime }) }).observe({ type: 'paint', buffered: true }) } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) film$tell({ k: 'paint', name: 'largest', t: performance.timeOrigin + e.startTime, size: e.size, what: (e.url || e.element?.tagName || '').split('/').pop().slice(0, 60) }) }).observe({ type: 'largest-contentful-paint', buffered: true }) } catch {}
  // ---- frames of the page, only in the outermost document
  const intervals = []; let running = false
  const film$tick = (n) => { if (!running) return; intervals.push(performance.timeOrigin + n); requestAnimationFrame(film$tick) }
  if (top0) try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.duration > 34) film$tell({ k: 'long', t: performance.timeOrigin + e.startTime, ms: Math.round(e.duration), scripts: (e.scripts || []).slice().sort((a, b) => b.duration - a.duration).slice(0, 3).map((s) => ({ ms: Math.round(s.duration), by: s.invoker, at: (s.sourceURL || '').split('/').pop() + ':' + s.sourceCharPosition, fn: s.sourceFunctionName })) }) }).observe({ type: 'long-animation-frame', buffered: true }) } catch {}
  // ---- sounds
  const names = new WeakMap(), levels = new WeakMap(), marks = new WeakMap(), outs = new WeakMap(), begun = new WeakMap(), taps = new WeakMap()
  const db = (v) => (v > 0 ? Math.round(200 * Math.log10(v)) / 10 : -120)
  const film$short = (u) => { u = String(u); if (u.startsWith('data:')) return `data:${u.slice(5, 30)}… (${u.length} long)`; try { const p = new URL(u, location.href); return p.protocol === 'blob:' ? u : p.pathname.split('/').slice(-3).join('/') } catch { return u.slice(0, 120) } }
  const film$stack = () => { const L = Error.stackTraceLimit; Error.stackTraceLimit = 14; const s = new Error().stack || ''; Error.stackTraceLimit = L; return s.split('\n').slice(1).filter((l) => !l.includes('film$')).map((l) => { const m = /at (?:async )?(?:(.*?) \()?(.*?):(\d+):(\d+)\)?$/.exec(l.trim()); return m ? { fn: m[1] || '', url: m[2], line: +m[3], col: +m[4] } : null }).filter(Boolean).slice(0, 5) }
  const film$level = (b, windows) => { let peak = 0, sum = 0, n = 0; const x = new Float32Array(windows ? 1024 : b.length); for (let c = 0; c < Math.min(2, b.numberOfChannels); c++) for (let w = 0; w < (windows || 1); w++) { b.copyFromChannel(x, c, windows ? Math.floor((b.length - 1024) * w / windows) : 0); const step = windows ? 1 : Math.max(1, Math.floor(x.length / 20000)); for (let i = 0; i < x.length; i += step) { const v = Math.abs(x[i]); if (v > peak) peak = v; sum += v * v; n++ } } const l = { rmsDb: db(Math.sqrt(sum / Math.max(1, n))), peakDb: db(peak) }; levels.set(b, l); return l }
  // The games' own machinery, opened with ?hooks=1, says which sound it asked for and what became of it.
  let playingBeds = new Set(), waiting = []
  const film$named = () => { const w = waiting; waiting = []; let p = null; try { p = window.__yard?.audio?.() } catch {} if (!p) return; const played = (p.log || []).filter((e) => e.outcome === 'played'), one = w.filter((o) => !o.loop), beds = (p.beds || []).filter((x) => x.playing).map((x) => x.id), fresh = beds.filter((x) => !playingBeds.has(x)), loops = w.filter((o) => o.loop)
    if (played.length === one.length) one.forEach((o, i) => { o.name = played[i].sound }); else if (played.length) one.forEach((o) => { o.oneOf = played.map((e) => e.sound) })
    if (fresh.length === loops.length) loops.forEach((o, i) => { o.name = 'bed ' + fresh[i] }); playingBeds = new Set(beds)
    for (const e of p.log || []) if (e.outcome !== 'played') film$tell({ k: 'unheard', t: film$wall(), sound: e.sound, why: e.outcome }) }
  // What an AudioParam was told to do: first value, last value, highest value.
  const film$mark = (p, v) => { const m = marks.get(p); if (!m) marks.set(p, { first: v, last: v, max: v }); else { m.last = v; if (v > m.max) m.max = v } }
  if (window.AudioParam) {
    for (const f of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime']) { const real = AudioParam.prototype[f]; AudioParam.prototype[f] = function film$param(v, ...r) { film$mark(this, v); return real.call(this, v, ...r) } }
    const curve = AudioParam.prototype.setValueCurveAtTime; AudioParam.prototype.setValueCurveAtTime = function film$curve(c, ...r) { for (const v of [c[0], Math.max(...c), c[c.length - 1]]) film$mark(this, v); return curve.call(this, c, ...r) }
  }
  const TAP = `registerProcessor('film-tap', class extends AudioWorkletProcessor { constructor() { super(); this.a = new Int16Array(16384); this.n = 0; this.peak = 0; this.at = 0 }
    process(ins) { const i = ins[0], L = i[0], R = i[1] || i[0]; if (this.n === 0) this.at = currentFrame; const a = this.a; let n = this.n, p = this.peak; const len = 128
      for (let k = 0; k < len; k++) { const l = L ? L[k] : 0, r = R ? R[k] : 0; const m = Math.max(Math.abs(l), Math.abs(r)); if (m > p) p = m; a[n++] = Math.max(-32767, Math.min(32767, l * 8191)); a[n++] = Math.max(-32767, Math.min(32767, r * 8191)) }
      this.n = n; this.peak = p
      if (n >= a.length) { const o = { f: this.at, t: Date.now(), n: n / 2, peak: p }; if (p > 0) { o.b = a.buffer; this.port.postMessage(o, [a.buffer]); this.a = new Int16Array(16384) } else this.port.postMessage(o); this.n = 0; this.peak = 0 }
      return true } })`
  let ctxNo = 0
  const b64 = (buf) => { const u = new Uint8Array(buf); if (u.toBase64) return u.toBase64(); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s) }
  const realConnect = window.AudioNode && AudioNode.prototype.connect, realDisconnect = window.AudioNode && AudioNode.prototype.disconnect
  const film$tap = (ctx) => {
    let t = taps.get(ctx); if (t) return t
    t = ctx.createGain(); taps.set(ctx, t); realConnect.call(t, ctx.destination)
    const id = `${Math.random().toString(36).slice(2, 7)}${++ctxNo}`; t.film = id
    film$tell({ k: 'context', t: film$wall(), id, rate: ctx.sampleRate, by: film$stack()[0] })
    const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }))
    ctx.audioWorklet.addModule(url).then(() => { const n = new AudioWorkletNode(ctx, 'film-tap', { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 2, channelCountMode: 'explicit', channelInterpretation: 'speakers' }); t.filmNode = n; n.port.onmessage = (e) => { const d = e.data, tell = tellTo(); if (tell) try { Promise.resolve(tell(JSON.stringify([{ k: 'pcm', id, rate: ctx.sampleRate, f: d.f, t: d.t, n: d.n, peak: d.peak, b: d.b ? b64(d.b) : null }]))).catch(() => {}) } catch {} }; realConnect.call(t, n) }, (e) => film$tell({ k: 'fault', t: film$wall(), text: 'the recorder could not start: ' + e }))
    return t
  }
  const live = (ctx) => window.AudioContext && ctx instanceof AudioContext
  if (window.AudioNode) {
    AudioNode.prototype.connect = function film$connect(to, ...r) { if (!live(this.context)) return realConnect.call(this, to, ...r); let real = to; if (to instanceof AudioNode && to === this.context.destination && live(this.context)) real = film$tap(this.context); if (to instanceof AudioNode) { let s = outs.get(this); if (!s) outs.set(this, (s = new Set())); s.add(real) } realConnect.call(this, real, ...r); return to instanceof AudioNode ? to : undefined }
    AudioNode.prototype.disconnect = function film$disconnect(to, ...r) { if (to === undefined) { outs.delete(this); return realDisconnect.call(this) } if (to instanceof AudioNode && to === this.context.destination && taps.has(this.context)) to = taps.get(this.context); if (to instanceof AudioNode) outs.get(this)?.delete(to); return realDisconnect.call(this, to, ...r) }
  }
  // How loud the way from a sound to the loudspeaker is, by the volumes on it (the highest value each was told to reach).
  const film$way = (node) => { let g = 1, n = node; for (let i = 0; i < 24; i++) { const s = outs.get(n); if (!s || !s.size) return n === node.context.destination || [...taps.has(node.context) ? [taps.get(node.context)] : []].includes(n) ? db(g) : null; n = [...s][0]; if (window.GainNode && n instanceof GainNode && !n.film) { const m = marks.get(n.gain); g *= m ? Math.max(m.max, 0) : n.gain.value } if (n.film) return db(g) } return null }
  let soundNo = 0, bufferNo = 0; const serial = new WeakMap()
  const film$begin = (node, kind, when, more) => {
    const ctx = node.context; if (!live(ctx)) return
    const asked = film$wall(), from = Math.max(when || 0, ctx.currentTime)
    const o = { k: 'sound', id: `${soundNo++}@${Math.round(asked)}`, kind, t: asked + (from - ctx.currentTime) * 1000, asked, state: ctx.state, ...more, stack: film$stack() }
    const b = { o, from, told: false }; begun.set(node, b)
    waiting.push(o)
    later(() => { try { o.wayDb = film$way(node) } catch {} try { if (waiting.length) film$named() } catch {}
      const f = node.buffer; if (f) { const l = levels.get(f); if (l) Object.assign(o, l); else if (f.duration < 6) Object.assign(o, film$level(f)); else later(() => { film$tell({ k: 'level', id: o.id, ...(levels.get(f) || film$level(f, 60)) }) }, 1500) }
      b.told = true; film$tell(o) }, 0)
  }
  const film$end = (node, when) => { const b = begun.get(node); if (!b) return; const ms = Math.max(0, Math.round((Math.max(when || 0, node.context.currentTime) - b.from) * 1000)); if (b.told) film$tell({ k: 'stopped', id: b.o.id, ms }); else b.o.ms = b.o.loop || b.o.ms == null ? ms : Math.min(b.o.ms, ms) }
  if (window.AudioBufferSourceNode) {
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function film$start(when, offset, dur) { const b = this.buffer; try { if (b && live(this.context)) film$begin(this, 'buffer', when, { name: names.get(b) || null, ms: Math.round(1000 * (dur ?? Math.max(0, b.duration - (offset || 0))) / (this.playbackRate.value || 1)), loop: this.loop, rate: Math.round(this.playbackRate.value * 1000) / 1000, buffer: serial.get(b) ?? (serial.set(b, ++bufferNo), bufferNo) }) } catch {} return start.apply(this, arguments) }
    const o0 = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function film$ostart(when) { try { if (!live(this.context)) return o0.apply(this, arguments); const m = marks.get(this.frequency); film$begin(this, 'tone', when, { name: null, wave: this.type, hz: Math.round(m ? m.first : this.frequency.value), toHz: Math.round(m ? m.last : this.frequency.value), ms: null }) } catch {} return o0.apply(this, arguments) }
    const st = AudioScheduledSourceNode.prototype.stop
    AudioScheduledSourceNode.prototype.stop = function film$stop(when) { try { film$end(this, when) } catch {} return st.apply(this, arguments) }
    for (const C of [AudioBufferSourceNode, OscillatorNode]) if (Object.hasOwn(C.prototype, 'stop')) { const s1 = C.prototype.stop; C.prototype.stop = function film$stop1(when) { try { film$end(this, when) } catch {} return s1.apply(this, arguments) } }
  }
  // names of decoded files
  const keep = (thing, name) => { if (thing && typeof thing === 'object' && name) try { names.set(thing, name) } catch {} }
  const rf = window.fetch
  if (rf) window.fetch = function film$fetch(input, init) { const m = String(init?.method || input?.method || 'GET').toUpperCase(); if (m !== 'GET') { film$tell({ k: 'refused', t: film$wall(), text: `${m} ${film$short(input?.url || input)}` }); return Promise.reject(new TypeError('Failed to fetch')) } const u = input?.url || String(input); return rf.apply(this, arguments).then((r) => { keep(r, film$short(r.url || u)); return r }) }
  if (window.Response) for (const f of ['arrayBuffer', 'blob']) { const real = Response.prototype[f]; Response.prototype[f] = function film$body() { const n = names.get(this) || (this.url && film$short(this.url)); return real.call(this).then((v) => { keep(v, n); return v }) } }
  if (window.Blob) { const real = Blob.prototype.arrayBuffer; Blob.prototype.arrayBuffer = function film$blob() { const n = names.get(this); return real.call(this).then((v) => { keep(v, n); return v }) } }
  if (window.XMLHttpRequest) {
    const open = XMLHttpRequest.prototype.open, sendX = XMLHttpRequest.prototype.send
    XMLHttpRequest.prototype.open = function film$open(m, u) { this.film$m = String(m).toUpperCase(); this.film$u = u; return open.apply(this, arguments) }
    XMLHttpRequest.prototype.send = function film$send() { if (this.film$m !== 'GET') { film$tell({ k: 'refused', t: film$wall(), text: `${this.film$m} ${film$short(this.film$u)}` }); this.abort(); return } this.addEventListener('load', () => { try { if (this.response instanceof ArrayBuffer || this.response instanceof Blob) keep(this.response, film$short(this.film$u)) } catch {} }); return sendX.apply(this, arguments) }
  }
  if (navigator.sendBeacon) Navigator.prototype.sendBeacon = function film$beacon(u) { film$tell({ k: 'refused', t: film$wall(), text: `beacon ${film$short(u)}` }); return true }
  // a worker's requests pass the guard of the browser, so its own means are cut before its code runs
  for (const W of ['Worker', 'SharedWorker']) if (window[W]) { const Real = window[W]; window[W] = class extends Real { constructor(u, o) {
    // It runs from a blob: address, and finds what lies beside its own file only with that file's address told to it.
    const cut = `{const at=new URL(${JSON.stringify(new URL(u, document.baseURI).href)}),by=(u)=>typeof u==='string'?new URL(u,at).href:u;Object.defineProperty(self,'location',{value:at});const l=self.importScripts;if(l)self.importScripts=(...u)=>l.apply(self,u.map(by));const f=self.fetch;self.fetch=(i,n)=>String(n?.method||i?.method||'GET').toUpperCase()==='GET'?f(by(i),n):Promise.reject(new TypeError('Failed to fetch'));const o=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u,...r){if(String(m).toUpperCase()!=='GET')throw new Error('refused');return o.call(this,m,by(u),...r)}}`
    const full = new URL(u, document.baseURI).href, type = (typeof o === 'object' && o?.type) || 'classic'
    const file = (text) => URL.createObjectURL(new Blob([text], { type: 'text/javascript' }))
    // Both as imports of the file itself: a worker takes its messages once that has run, and what was sent while an `await import()` was on its way was lost.
    super(file(type === 'module' ? `import ${JSON.stringify(file(cut))}; import ${JSON.stringify(full)}` : `${cut}importScripts(${JSON.stringify(full)})`), o); film$tell({ k: 'worker', t: film$wall(), text: film$short(full) }) } } }
  if (window.BaseAudioContext) {
    const dec = BaseAudioContext.prototype.decodeAudioData
    BaseAudioContext.prototype.decodeAudioData = function film$decode(ab, ok, no) { const n = names.get(ab) || `a file of ${ab?.byteLength} bytes decoded by ${film$stack()[0]?.fn || '?'}`; return dec.call(this, ab, ok ? (b) => { keep(b, n); ok(b) } : undefined, no).then((b) => { keep(b, n); return b }) }
    const cb = BaseAudioContext.prototype.createBuffer
    BaseAudioContext.prototype.createBuffer = function film$make() { const b = cb.apply(this, arguments); if (!live(this)) return b; const s = film$stack()[0]; keep(b, `made in ${s?.fn || 'the page'} (${s ? film$short(s.url) + ':' + s.line + ':' + s.col : '?'})`); return b }
    if (window.AudioBuffer) window.AudioBuffer = new Proxy(window.AudioBuffer, { construct: function film$new(C, args) { const b = new C(...args), s = film$stack()[0]; keep(b, `made in ${s?.fn || 'the page'} (${s ? film$short(s.url) + ':' + s.line + ':' + s.col : '?'})`); return b } })
    if (window.OfflineAudioContext) { const rr = OfflineAudioContext.prototype.startRendering; OfflineAudioContext.prototype.startRendering = function film$render() { const s = film$stack()[0]; return rr.apply(this, arguments).then((b) => { if (b && !names.has(b)) keep(b, `rendered in ${s?.fn || 'the page'}`); return b }) } }
  }
  // media elements: those that go through an AudioContext are in the recording already; the others get a tap of their own
  if (window.HTMLMediaElement) {
    const adopted = new WeakMap(); let own = null
    const cm = window.AudioContext && AudioContext.prototype.createMediaElementSource
    if (cm) AudioContext.prototype.createMediaElementSource = function film$adopt(el) { const mine = adopted.get(el); if (mine && mine !== true) { try { realDisconnect.call(mine) } catch {} } adopted.set(el, true); return cm.call(this, el) }
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function film$play() {
      const el = this, asked = film$wall(), stack = film$stack()
      const p = play.apply(this, arguments)
      if (el.paused === false || p) Promise.resolve(p).then(() => {
        film$tell({ k: 'sound', kind: el instanceof HTMLVideoElement ? 'video' : 'media', t: film$wall(), asked, name: film$short(el.currentSrc || el.src), ms: Number.isFinite(el.duration) ? Math.round((el.duration - el.currentTime) * 1000) : null, loop: el.loop, volume: el.volume, muted: el.muted, viaContext: adopted.get(el) === true, stack })
        if (!adopted.has(el) && el.captureStream) try { own ||= new AudioContext(); const s = el.captureStream(); if (s.getAudioTracks().length) { const src = own.createMediaStreamSource(s), g = own.createGain(); g.gain.value = el.muted ? 0 : el.volume; el.addEventListener('volumechange', () => { g.gain.value = el.muted ? 0 : el.volume }); src.connect(g); realConnect.call(g, film$tap(own)); adopted.set(el, src) } } catch {}
      }, (e) => film$tell({ k: 'fault', t: film$wall(), text: `a sound file did not play: ${film$short(el.currentSrc || el.src)}: ${e.message || e}` }))
      return p
    }
  }
  window.__film = { listen: film$listen, flush: film$flush, frames: (on) => { if (on) { intervals.length = 0; running = true; requestAnimationFrame(film$tick) } else { running = false; return intervals.slice() } }, toTop: film$toTop }
})()
