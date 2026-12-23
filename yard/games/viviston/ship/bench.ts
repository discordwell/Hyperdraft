// The bench: she alone on a page, to look at and to time. ?n= parts, ?still, ?from=, ?kind= for one part alone, ?part= to look at one.
import { pace } from './watch.ts';
import type { Part, Ship, View } from './index.ts';
import { FOLK } from './folk.ts';
import { KINDS, createShip } from './index.ts';
import { THINGS } from './things.ts';
import { partsOf } from '../client/her.ts';
import { STARTER_BODY } from '../client/start.ts';
import type { ByHand } from './manner.ts';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const q = new URLSearchParams(location.search), still = q.has('still');
if (still) document.body.className = 'still';
const names = Object.keys(KINDS);

/** The parts of a run in the order they might be taken: a little of everything, more of what is violent as it goes on. */
export function journey(n: number, level = 0): Part[] {
  const out: Part[] = [], first = ['arm', 'rib', 'gun', 'eye', 'gland', 'spine', 'tendril', 'plate', 'claw', 'mast', 'lung', 'maw', 'sail', 'battery', 'nerve', 'engine'], all = [...first, ...names.filter((k) => !first.includes(k) && k !== 'container')];
  for (let i = 0; i < n; i++) { const k = i < first.length ? first[i]! : all[(i * 7 + ((i / all.length) | 0) * 3) % all.length]!; out.push({ id: `p${i}`, kind: k, size: 0.85 + ((i * 37) % 10) / 20, level: Math.max(level, i % 9 === 4 ? 1 : 0) }); }
  return out;
}
/** A run as the game's own pages tell it: what she set out with, her working arms, her containers, and `n` that joined on the way. */
export function run(n: number, crates = Math.max(0, Math.min(9, 16 - n)), arms = n > 11 ? 7 : n > 5 ? 6 : 5): Part[] {
  const start = ['arm', 'gland', 'plate', 'rib', 'tendril', 'eye', 'nerve', 'plate', 'gland', 'mast'], joined = ['gun', 'spine', 'claw', 'battery', 'sail', 'lung', 'maw', 'plate', 'eye', 'gun', 'engine', 'tendril', 'rib', 'battery', 'claw', 'spine', ...names.slice(16)], along = (k: number) => 0.83 - (0.66 * (k + 0.5)) / 16;
  return [
    ...Array.from({ length: crates }, (_, i): Part => ({ id: `box:${i}`, kind: 'container', origin: 'cargo', at: along(i), around: 0 })),
    ...start.map((k, i): Part => ({ id: `card:s${i}`, kind: k, size: 0.85 })),
    ...Array.from({ length: n }, (_, i): Part => ({ id: `card:j${i}`, kind: joined[i % joined.length]!, size: [1, 1.2, 1, 1.5, 1.2][i % 5]!, level: i % 4 === 3 ? 1 : 0, at: along(15 - (i % 16)) })),
    ...Array.from({ length: arms }, (_, i): Part => ({ id: `arm:${i}`, kind: i === 5 ? 'claw' : 'arm', at: 0.2 + (0.6 * (i + 0.5)) / Math.max(4, arms), around: i % 2 ? -1.45 : 1.45, size: 1.3 })),
    ...['nerve', 'lung', 'eye'].slice(0, Math.ceil(n / 5)).map((k, i): Part => ({ id: `person:${i}`, kind: k, size: 0.8 })),
  ];
}
/** Drawn by hand instead of lit: ?manner=pen|chalk|atlas|oil|gouged|line, &at= seconds, &alive= 0..1, &drawing= */
const byHand: ByHand | null = q.has('manner') ? { how: q.get('manner') as ByHand['how'], drawing: Number(q.get('drawing') ?? 0), alive: Number(q.get('alive') ?? 0), per: Number(q.get('per') ?? 2), ...(q.has('at') ? { at: Number(q.get('at')) } : {}) } : null;
const ship: Ship = createShip($('ship'), { still, bare: q.has('bare') || q.has('deck'), quality: q.get('q') === 'low' ? 'low' : 'high', ...(byHand ? { manner: byHand } : {}) });
/** Six things at a time in the bays, or people in their places: ?things=0 .., ?folk=tam,lunt */
const things = (page: number): Part[] => Object.keys(THINGS).slice(page * 8, page * 8 + 8).map((what, i): Part => ({ id: `t${i}`, kind: 'gland', what, at: 0.17 + (0.66 * (2 * i + (THINGS[what]!.up ? 0 : i % 2) + 0.5)) / 16, ...(q.has('way') ? { way: q.get('way') as 'own' | 'metal', level: 1 } : {}) }));
const folk = (list: string): Part[] => (list === 'all' ? Object.keys(FOLK).slice(0, 28) : list.split(',')).map((what, i): Part => ({ id: `person:${what}`, kind: 'nerve', what, size: 0.8, ...(what in ARM ? { id: `arm:${i}`, at: 0.2 + 0.1 * i, around: 1.45, size: 1.3 } : {}) }));
const ARM: Record<string, 1> = { davit: 1, shyOne: 1, nightWatch: 1, backDoor: 1, redArm: 1, crane: 1 };
/** Her as the game has her with these cards joined, the first of them nearest the bow: ?deck=nip,frontDoor-metal */
const deck = (list: string): Part[] => { const joined = list.split(',').filter(Boolean).map((c, i) => { const [id, way] = c.split('-'); return { uid: `j${i}`, id: id!, level: way ? 1 : 0, way: way ?? null, from: 'found' }; }); return partsOf({ ...STARTER_BODY, containers: Math.min(STARTER_BODY.containers, 16 - joined.length), deck: [...STARTER_BODY.deck, ...joined] as typeof STARTER_BODY.deck }); };
let parts: Part[] = q.has('start') ? partsOf(STARTER_BODY).map((p) => (p.id.startsWith('arm:') ? { ...p, size: Number(q.get('start') || 1.3) } : p)) : q.has('deck') ? deck(q.get('deck')!) : q.has('things') ? things(Number(q.get('things'))) : q.has('folk') ? folk(q.get('folk')!) : q.has('what') ? [{ id: 'one', kind: 'gland', what: q.get('what')!, at: Number(q.get('place') ?? 0.42), ...(q.has('way') ? { way: q.get('way') as 'own' | 'metal', level: 1 } : {}) }] : q.has('kind') ? [{ id: 'one', kind: q.get('kind')!, at: Number(q.get('at') ?? 0.42), around: Number(q.get('around') ?? 1), size: Number(q.get('size') ?? 1), level: Number(q.get('level') ?? 0) }] : q.has('run') ? run(Number(q.get('run'))) : journey(Number(q.get('n') ?? 0));
const v: View = { from: (q.get('from') ?? 'side') as NonNullable<View['from']>, zoom: Number(q.get('zoom') ?? 1), turn: Number(q.get('turn') ?? 0), x: Number(q.get('x') ?? 0), y: Number(q.get('y') ?? 0) };
if (q.has('part')) v.part = q.get('part')!;
if (q.has('fight')) parts = parts.filter((p) => p.what !== 'greatArm');
ship.view(v);
if (q.has('wound')) q.get('wound')!.split(',').forEach((w, i) => ship.wound(i, Number(w)));
if (q.has('fold')) ship.arms(false);
if (q.has('hold')) ship.reach(q.get('hold')!.split(',').map((h) => h.split(':').map(Number)).map(([arm, x, y]) => ({ arm: arm!, x: x!, y: y! })));
const done = ship.set(parts).then(() => { if (q.has('lift')) void ship.set(parts.map((p) => (q.get('lift')!.split(',').includes(p.id) ? { ...p, hurt: 0.97 } : p))); if (q.has('age')) for (const a of q.get('age')!.split(',')) { const [id, k] = a.split('@'); ship.age(id!, Number(k)); } });
/** One whole fight in one hand: ?fight&manner=pen */
const scene = byHand && q.has('fight') ? import('./fight-still.ts').then((m) => done.then(() => m.fight(ship, byHand))) : null;
Object.assign(window, { ship, byHand, scene, pace, deck, partsOf, KINDS, THINGS, FOLK, ARMS_OF_HER: Object.keys(ARM), journey, run, start: partsOf(STARTER_BODY), ready: (scene ?? done).then(() => true) });

const far = $<HTMLInputElement>('far'); far.value = String(parts.length); $('n').textContent = far.value;
far.oninput = () => { $('n').textContent = far.value; };
far.onchange = () => { parts = journey(Number(far.value), Number($<HTMLInputElement>('level').value)); void ship.set(parts); };
$('level').onchange = far.onchange;
$('turn').oninput = () => ship.view({ turn: Number($<HTMLInputElement>('turn').value) }); $('zoom').oninput = () => ship.view({ zoom: Number($<HTMLInputElement>('zoom').value) });
$('wire').onchange = () => ship.wire($<HTMLInputElement>('wire').checked);
const button = (box: string, label: string, f: () => void) => { const b = document.createElement('button'); b.textContent = label; b.onclick = f; $(box).append(b); return b; };
for (const f of ['side', 'bow', 'stern', 'above'] as const) button('views', f, () => ship.view({ from: f }));
button('views', 'close', () => { const p = parts[parts.length - 1]; if (p) ship.view({ from: 'close', part: p.id }); });
let made = 0;
for (const k of names) button('kinds', k, () => { parts = [...parts, { id: `b${made++}`, kind: k, level: Number($<HTMLInputElement>('level').value) }]; $('n').textContent = String(parts.length); void ship.set(parts); }).title = KINDS[k]!.about;
for (const a of ['fire', 'reach', 'bite', 'flinch', 'glow'] as const) button('acts', a, () => { const p = parts[parts.length - 1]; if (p) void ship.act(p.id, a, { x: innerWidth * 0.95, y: innerHeight * 0.4 }); });
button('acts', 'hit', () => ship.hit({ x: innerWidth * 0.5, y: innerHeight * 0.5 }, 1));
button('acts', 'hurt', () => { parts = parts.map((p, i) => (i === parts.length - 1 ? { ...p, hurt: Math.min(1, (p.hurt ?? 0) + 0.34) } : p)); void ship.set(parts); });
if (!still) {
  let n = 0, t = performance.now();
  const tick = () => { n++; const now = performance.now(); if (now - t > 1000) { const f = ship.facts; $('facts').textContent = `${Math.round((n * 1000) / (now - t))} fps, ${f.triangles.toLocaleString()} triangles, ${f.crates} containers. Built ${f.rebuilt} of ${f.blocks} blocks in ${Math.round(f.build)} ms.`; n = 0; t = now; } requestAnimationFrame(tick); };
  tick();
}
