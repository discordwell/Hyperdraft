// The door to the figures of Make Them Work! Everything is worked out from what is asked for: the same question gives the
// same picture, in a page or in node. Nothing is kept but the last drawing of each canvas, to know whether a new one is due.
import { Raster } from './raster.js'; import { Figure } from './body.js'; import { hero } from './hero.js'; import { GEAR, FOUND } from './gear.js'
import { blank, POSES, ACTS, stand, walk, run } from './pose.js'; import { weight } from './actor.js'; import { First, Last, Tag, Bus, Lost, Pass, inWorkShirt } from './scene.js'; import { drawn, entry, someone, cardsOf } from './who.js'
import { MOW, mowing } from './cast.js'; import { waits, cheers } from './strivers.js'; import { TESS, tessIdle } from './tess.js'; import { greyed, hexRgb, palette, toLab } from './colour.js'; import { THINGS } from './stand.js'; import { hash, clamp, smooth, len, sub } from './math.js'; import { soft } from './soft.js'

export const HERO = 'doug'
export const PLACES = ['head', 'torso', 'pants', 'feet', 'gloves']
/** the fifteen pieces of the game's own list, and a few it does not have */
export const GEAR_DRAWN = FOUND.map(([id, g]) => ({ id, place: g.place, name: g.name })), GEAR_SPARE = Object.entries(GEAR).filter(([, g]) => g.spare).map(([id, g]) => ({ id, place: g.place, name: g.name }))
const said = (l) => Object.entries(l).map(([id, p]) => ({ id, says: p.say, seconds: p.T, kind: p.kind ?? 'act' }))
export const POSES_DRAWN = [{ id: 'idle', says: 'stands, and does what he does on such a day', seconds: Infinity, kind: 'always' }, { id: 'stand', says: 'only stands', seconds: Infinity, kind: 'always' }, { id: 'walk', says: 'walks', seconds: Infinity, kind: 'always' }, { id: 'run', says: 'runs', seconds: Infinity, kind: 'always' }, { id: 'mow', says: 'pushes a mower, for everybody', seconds: Infinity, kind: 'always' }, ...said(POSES), ...said(ACTS)]
export const TESS_POSES = Object.entries(TESS).map(([id, p]) => ({ id, says: p.says, seconds: p.T, kind: 'act' }))
export const WORK_POSES = [{ id: 'work', says: 'at it', seconds: Infinity, kind: 'always' }, { id: 'wait', says: 'sits and cannot sit still', seconds: Infinity, kind: 'always' }, { id: 'signed', says: 'two thumbs up', seconds: Infinity, kind: 'always' }]
/** who is drawn for good; anybody else is stood in for */
export const people = () => [HERO, ...drawn()]

/** The sheet somebody is drawn on at zoom 1, and where their feet are on it (in its middle). With a mower before them it is wider. */
export const SHEET = { w: 132, h: 158, feet: 148 }, MOW_SHEET = { ...SHEET, w: 176 }
/** Behind a mower: a pace of two steps takes so many seconds and has ten drawings, and brings them so far on for one point of their height. */
export const MOW_PACE = { seconds: 0.72, far: 0.3 }
const MOWERS = ['#5a86a8', '#d8a63c', '#7a9a4c', '#a8605a', '#4f8f86', '#c0784a', '#8c6a9a'], mows = (o) => o.pose === 'mow', sheetOf = (o) => (mows(o) ? MOW_SHEET : SHEET).w

const rasters = new Map(), pen = (zoom, wide = SHEET.w) => { const key = zoom.toFixed(3) + '/' + wide; let k = rasters.get(key); if (!k) { if (rasters.size > 12) rasters.delete(rasters.keys().next().value); const w = Math.round(wide * zoom), h = Math.round(SHEET.h * zoom), r = new Raster(w, h, Math.round(SHEET.feet * zoom), { zoom }); rasters.set(key, (k = { f: new Figure(r), r, w, h })) } return k }
// what he does by himself: the time is cut into stretches, and each has its pose, drawn by lot out of what he does on such a day
const STRETCH = 8.6, lot = (seed, n, day, not) => { const l = Object.keys(POSES).filter((p) => POSES[p].kind !== 'end' && p !== not), w = l.map((p) => weight(p, day)); let k = hash(seed * 7 + 3, n) * w.reduce((a, b) => a + b, 0); return l[w.findIndex((x) => (k -= x) <= 0)] ?? l[0] }
function channels(who, o) {
  const { pose = 'idle', t = 0, day = 0, seed = 1, wait = 0.5, yaw = 0 } = o, c = blank(), style = who === HERO ? smooth(day) : 0.7, act = POSES[pose] ?? ACTS[pose], him = who === HERO, one = him ? null : entry(who)
  if (o.sign === false) c.noSign = true // some poses use the hand that would hold it
  if (mows(o)) { walk(c, (Math.floor(t / MOW_PACE.seconds * 10 + seed * 3) % 10) / 10, 0.55); MOW(c); c.yaw += 14 + yaw; c.headYaw -= 26; c.noSign = true; return c } // he puts his sign down for it
  if (who === 'tess' && TESS[pose]) { stand(c, t + 3, 0.55, 0.8); c.hipX = 0; TESS[pose].run(c, Math.min(t, TESS[pose].T - 0.01), TESS[pose].T); c.yaw += yaw; return c }
  if (who === 'tess' && pose === 'idle') { tessIdle(c, t, seed); c.yaw += yaw; return c }
  if (pose === 'run') run(c, (t / 0.62) % 1)
  else if (pose === 'walk') walk(c, (t / (0.95 - 0.17 * style)) % 1, style)
  else if (!him && pose === 'wait') waits(c, t, wait, seed)
  else if (!him && pose === 'signed') (one?.signed ?? cheers)(c, t)
  else { stand(c, t + 20, style, seed * 1.37)
    if (act) act.run(c, Math.min(t, act.T - 0.01), act.T, day)
    else if (!him && pose === 'work' && one?.doing) { c.hipX = 0; one.doing(c, t, seed, o) }
    else if (him && pose === 'idle') { const n = Math.floor(t / STRETCH), p = lot(seed, n, day, lot(seed, n - 1, day)), at = t - n * STRETCH - 1.1 - hash(seed, n * 3) * 0.9; if (at > 0 && at < POSES[p].T) POSES[p].run(c, at, POSES[p].T, day) } }
  c.yaw += yaw; c.headPitch += o.nod ?? 0; if (o.sign === false) c.noSign = true; return c
}
function made(who, o) { // a mower goes grey with whoever pushes it; Bryce brings his own
  if (!mows(o) || who === 'rival') return dressed(who, o)
  const colour = MOWERS[Math.abs(Math.floor(o.seed ?? 1)) % MOWERS.length]; return who === HERO ? mowing(() => dressed(who, o), colour) : greyed(mowing(() => someone(who), colour), o.grey ?? 0)
}
function dressed(who, { day = 0, gear = {}, grey = 0, tag = true, slippers, ribbons = null, lanyards = 0 }) {
  if (who === HERO) { const p = hero(day, gear, grey > 0, slippers, ribbons, cardsOf(lanyards)); if (!tag) p.after = null; return p }
  return greyed(someone(who), grey)
}
const shot = (person, c, k) => { const data = new Uint8ClampedArray(k.w * k.h * 4); k.r.paint(data, k.f.draw(person, c)); return { w: k.w, h: k.h, data, feet: [Math.round(k.w / 2), k.r.ground] } }

/** Somebody from head to foot. */
export function person(who, o = {}) { const k = pen(o.zoom ?? 1, sheetOf(o)), c = channels(who, o); if (o.chair === false) c.chair = false; return shot(made(who, o), c, k) }
/** Head and shoulders, near. */
const MOODS = { calm() {}, glad: (c) => { c.face.mouth = { l: 1, r: 1.2, teeth: true, open: 1 }; c.face.brow = 0.5 }, angry: (c) => { c.face.fury = 1; c.face.lid = 1.8; c.face.browA = 1.4; c.face.mouth = { l: -1, r: -1, w: 0.95 } }, grit: (c) => { MOODS.angry(c); c.face.mouth = { open: 1, teeth: true, grit: true, l: -0.5, r: -0.5 } }, asleep: (c) => { c.face.lid = -1; c.headRoll = -12; c.headPitch = 10; c.face.mouth = { open: 0.8, w: 0.5 } }, startled: (c) => { c.face.lid = 1.4; c.face.brow = 1; c.face.mouth = { w: 0.8 } } }
export const MOODS_DRAWN = Object.keys(MOODS)
export function portrait(who, o = {}) {
  const { zoom = 2.2, mood = 'calm', t = 0, yaw = 0, w = Math.round(34 * zoom), h = Math.round(36 * zoom), workShirt = false } = o, p = made(who, { ...o, tag: false }), r = new Raster(w, h, 0, { zoom, pitch: 2 }), f = new Figure(r), c = blank(); if (workShirt) inWorkShirt(p); p.sign = null; p.bust = true
  c.yaw = -14 + yaw; MOODS[mood]?.(c); if (t % 4.1 > 3.95) c.face.lid = -1; const still = blank(); still.yaw = c.yaw; r.X = 0; const a = f.bones(p.N, still).head.at([0, 8, 0]); r.X = w / 2 - r.sx(a); r.ground = h * 0.5 - r.sy(a); r.X = Math.round(r.X); r.ground = Math.round(r.ground)
  const data = new Uint8ClampedArray(w * h * 4); r.paint(data, f.draw(p, c)); return { w, h, data, feet: [w >> 1, h] }
}
/** A piece by itself, cut to its edge. */
export function piece(id, o = {}) {
  const g = GEAR[id]; if (!g) return { w: 1, h: 1, data: new Uint8ClampedArray(4), feet: [0, 0] }
  const k = pen(o.zoom ?? 1), day = o.day ?? 0.6, c = blank(), bare = hero(day, {}), it = hero(day, { [g.place]: id }); c.noSign = true; c.yaw = g.place === 'head' ? -10 : 0; for (const p of [bare, it]) p.sign = p.after = null
  k.f.draw(bare, c); const had = [...k.f.mats], s = shot(it, c, k), mats = k.f.mats; let x0 = k.w, x1 = 0, y0 = k.h, y1 = 0
  for (let i = 0; i < k.r.idx.length; i++) { const v = k.r.idx[i]; if (v && had.includes(mats[(v - 1) >> 3])) s.data[i * 4 + 3] = 0; if (s.data[i * 4 + 3]) { const x = i % k.w, y = Math.floor(i / k.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, data = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) data.set(s.data.subarray(((y + y0) * k.w + x0) * 4, ((y + y0) * k.w + x0 + w) * 4), y * w * 4); return { w, h, data, feet: [w >> 1, h] }
}
/** A thing of somebody's that stands by itself, or lies there: its middle and its foot are where a person's feet are on their sheet. */
export const THINGS_DRAWN = Object.keys(THINGS)
export function thing(id, o = {}) {
  const T = THINGS[id], S = T.sheet?.(o) ?? T, { zoom = 1, grey = 0 } = o, w = Math.round(S.w * zoom), h = Math.round(S.h * zoom), r = new Raster(w, h, Math.round(S.feet * zoom), { zoom }), f = new Figure(r); r.begin(); f.mats = []; f.after = []; T.draw(f, o); r.resolve(); for (const g of f.after) g()
  const all = palette(greyed({ colours: Object.fromEntries(Object.entries(T.colours).map(([k, v]) => [k, toLab(hexRgb(v))])) }, grey).colours), data = new Uint8ClampedArray(w * h * 4); r.paint(data, f.mats.map((m) => all[m])); return { w, h, data, feet: [w >> 1, Math.round(S.feet * zoom)] }
}
const SCENE = { first: First, last: Last, tag: Tag, bus: Bus, lost: Lost, pass: Pass }
export const SCENES = Object.keys(SCENE), SCENE_SIZE = { w: 375, h: 203 }
/** A whole picture, from the beginning of its little film up to t. */
export function scene(name, o = {}) { const s = new SCENE[name](o), { w, h, t = 0 } = { ...SCENE_SIZE, ...o }; s.tick(1 / 12); for (let q = Math.max(0, t - 0.4); q < t; q += 1 / 12) { if (s.t < q) s.t = q; s.tick(1 / 12) } const c = soft(w, h); s.paint(c, w, h); return { w, h, data: c.data, feet: [w >> 1, h] } }

// ---- onto a canvas. k: how many of the page's points one of ours is wide
const last = new WeakMap()
export function paint(canvas, pic, k) { if (canvas.width !== pic.w) canvas.width = pic.w; if (canvas.height !== pic.h) canvas.height = pic.h; if (k && canvas.style) { canvas.style.width = pic.w * k + 'px'; canvas.style.height = pic.h * k + 'px'; canvas.style.imageRendering = 'pixelated' } canvas.getContext('2d').putImageData(new ImageData(pic.data, pic.w, pic.h), 0, 0) }
const faceOf = (e, N) => [Math.round(clamp(e.lid * N.lid, 0, 1.3) * 4), e.gx, Math.round(e.brow * 3), Math.round(e.browA * 3), JSON.stringify(e.mouth)].join()
/** Draws somebody if a new drawing is due (something went by most of a pixel, or the face changed); says whether it did. */
export function drawPerson(canvas, who, o = {}) {
  const c = channels(who, { ...o, t: Math.floor((o.t ?? 0) * 12) / 12 }), p = made(who, o), k = pen(o.zoom ?? 1, sheetOf(o)), key = JSON.stringify([who, o.day, o.gear, o.pose, o.grey, o.zoom, o.k, o.yaw, o.sign, o.tag, o.ribbons, o.slippers, o.lanyards, o.long, mows(o) ? o.seed : 0]), was = last.get(canvas), pts = k.f.plan(p, c), look = faceOf(c.face, p.N) + !!c.hold + Math.round(c.lie) + (c.coin ? c.coin.y : '')
  const far = !was || was.key !== key || was.pts.some((q, i) => len(sub(q, pts[i])) * k.r.zoom > 0.8); if (!far && was.look === look) return false
  const held = far ? c : { ...was.c, face: c.face, hold: c.hold }; last.set(canvas, { key, pts: far ? pts : was.pts, look, c: held }); paint(canvas, shot(p, held, k), o.k); return true
}
/** Runs a whole picture on a canvas: call it with a growing t. */
export function drawScene(canvas, name, o = {}) {
  const key = name + JSON.stringify([o.day, o.gear, o.strivers, o.lanyards]), { w, h, t = 0 } = { ...SCENE_SIZE, ...o }; let s = last.get(canvas); if (!s || s.key !== key) last.set(canvas, (s = { key, scene: new SCENE[name](o), t: t - 1 / 12, c: soft(w, h) }))
  if (s.c.width !== w || s.c.height !== h) s.c = soft(w, h); else if (t - s.t < 1 / 12 - 0.004 && s.drawn) return false
  s.scene.tick(clamp(t - s.t, 1 / 12, 0.25)); s.t = t; s.drawn = true; s.scene.paint(s.c, w, h); paint(canvas, { w, h, data: s.c.data }, o.k); return true
}
/** How large to draw a standing man so that he is about `high` points of the page high, one of ours being k wide. */
export const fit = (high, k = 4) => high / (k * 98)
