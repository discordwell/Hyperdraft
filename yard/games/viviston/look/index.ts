// The new look on trial, behind the seam: she is a whale who carries her cargo behind her ribs. On in this branch; `?her=old` shows the body before it.
import type { Painting } from './softly.ts';
import { pictured } from '../client/first/stands.ts';
import type { Her, HerBody, Loosens, Told } from '../client/ship.ts';
import type { Arms } from '../client/fight/arms-types.ts';
import type { Way } from '../client/fight/blows.ts';
import type { Hulls } from '../client/fight/hulls-types.ts';
import type { Covers } from '../ship-painted/covers.ts';
import { FLANK, SITS } from './flank.ts';
import { atWork } from './gaze.ts';
import { toolOf } from './grips.ts';
import { isGreat, isPainted, shipOf, wreckage, frameOf, heftIn, waysIn } from './ships.ts';
import { theArms, theCovers, theShips, theWhale } from './late.ts';
import { chip, SHEET, splinter, STONE } from './splinter.ts';
import { allHere } from '../client/settled.ts';
import { wanted } from './wanted.ts';

export const whale: HerBody = {
  high: 0.40,
  grasps: true,
  rests: true,
  stacks: FLANK.bays !== undefined,
  tool: toolOf,
  sits: SITS,
  rise: () => 0,
  async prepare() { /* a few pictures, and nothing to make */ },
  make(host, how) {
    let it: Her | null = null;
    const made = theWhale().then(async (m) => (it = await m.makeHer(host, how)));
    // Her arms are wanted as soon as she is there: they are sent for with her. While her picture stands for her she comes first (measured 2026-12-24).
    void (pictured() ? made.then((her) => her.whole?.()) : Promise.resolve()).then(() => theArms()).then((m) => m.brings()).catch(() => undefined);
    return {
      coming: () => it === null || it.coming(), place: (id, level) => it?.place(id, level) ?? null, under: (x) => it?.under(x) ?? null, pick: (x, y) => it?.pick(x, y) ?? null, paint: (box) => it?.paint(box) ?? null, canvas: () => it?.canvas() ?? null, /* before she is there no door of hers has fallen */ falls: () => it?.falls() ?? 0, grown: (x) => it?.grown(x) ?? 1, haul: async (what) => (await (await made).haul?.(what)) ?? null, cranes: () => it?.cranes?.() ?? null,
      tell: async (what: Told) => { await (await made).tell(what); }, whole: async () => { await (await made).whole?.(); },
    };
  },
  shard(g, n, long, of) {
    /* a tether is all strands: hands that haul on it break nothing off */ if (of === 'cable') return true;
    const spars = of !== undefined && shipOf(of, 0)?.glass !== undefined, /* no metal comes off stone, and not much of it (asked for so, 2026-12-24) */ stone = of !== undefined && shipOf(of, 0)?.stiff === true; if (stone && n > 2) return true; const name = stone ? STONE : spars ? SHEET : 'splinters', im = pieces.get(name);
    if (im === undefined) { pieces.set(name, null); void import('./art.ts').then(async (m) => { pieces.set(name, await m.picture(name)); }); } if (im == null) return /* before their picture is there no plates fly off stone in their stead */ stone;
    if (stone) { chip(g, im, n, 0.5 * long); return true; }
    if (spars) { /* where it breaks its own long ones fly already (parting.ts) */ if (n < 4) splinter(g, im, n, 1.25 * long); return true; }
    const [x, y, w, h] = SPLINTERS[n % SPLINTERS.length]!, k = long / w, /* the ink dress has them finer */ f = im.width / 532; g.drawImage(im, x * f, y * f, w * f, h * f, (-w * k) / 2, (-h * k) / 2, w * k, h * k); return true;
  },
  loosens(of, phone, won) {
    let it: Loosens | null = null; const made = Promise.all([import('./limbs.ts'), import('./floats.ts')]).then(([{ leaving }, { floating }]) => (it = leaving(won, (keeps) => floating(of, phone, won, keeps).map((a) => a.float))));
    return { goes: (from) => void made.then((l) => l.goes(from)), at: (n) => it?.at(n) ?? null, stands: () => it?.stands() ?? false };
  },
  arms: (host) => armsIn(host),
};
/** Her arms, on every page the same: those of a body with uprights stand on them as cranes (asked for so, 2026-12-23). On two canvases of their own: behind what lies in `host`, and before it. */
/** All that her arms can be asked: `along` was not handed on, and on no page did a number find the place further down an arm (2026-12-24). */
function armsIn(host: HTMLElement): Required<Arms> {
  const behind = canvas(), front = canvas(); /* what lies behind a held thing lies behind all things of the fight */ host.prepend(behind); host.append(front);
  let it: Arms | null = null, size: Parameters<Arms['size']> | null = null, last: Parameters<Arms['draw']> | null = null, gone = false;
  // The shields are nobody's body: they are drawn as before, over the arms, and only a page that has one takes their drawing; that is made ready on the chart, for it holds the page up (needs.ts). Null: there is no WebGL here.
  let shields: Covers | null = null, asked = false;
  const cover = async (): Promise<void> => {
    if (asked) return; asked = true;
    try { const { coversOpen, takeCovers } = await theCovers(); if (!coversOpen()) await allHere(); if (gone) return; shields = takeCovers(host, 'hff-arms'); /* before what was laid over the arms since */ front.after(host.lastElementChild!); if (size !== null) shields.size(...size); if (last !== null) shields.draw(last[3] ?? [], last[1], last[2]); } catch (e) { console.warn('no shield can be drawn here', e); }
  };
  void theArms().then(async (m) => { it = await m.armsOn(behind, front); if (gone) return it.dispose(); if (size !== null) it.size(...size); /* a page that stands still asks only once */ if (last !== null) it.draw(...last); front.dataset['arms'] = 'there'; }, (e: unknown) => console.warn('her arms did not come', e));
  return {
    draw(arms, now, calm, over) { last = [arms, now, calm, over]; atWork.arms = arms; it?.draw(arms, now, calm); if (over !== undefined && over.length > 0) void cover(); shields?.draw(over ?? [], now, calm); },
    there: () => it !== null, web: (id) => it?.web?.(id) ?? null, heel: (id) => it?.heel?.(id) ?? null, plus: (id, far) => it?.plus?.(id, far) ?? null, along: (id, far) => it?.along?.(id, far) ?? null, ends: (id) => it?.ends?.(id) ?? null, off: (id, at) => it?.off?.(id, at) ?? null, spans: (...asks) => it?.spans?.(...asks) ?? null, feet: () => it?.feet?.() ?? null,
    size(...all) { size = all; it?.size(...all); shields?.size(...all); },
    dispose() { gone = true; if (atWork.arms === last?.[0]) atWork.arms = []; behind.remove(); front.remove(); it?.dispose(); shields?.dispose(); },
  };
}
/** Where each piece lies in the sheet of them: four torn plates, the two halves of a bow, an engine, a strip. */
const SPLINTERS = [[9, 41, 134, 78], [140, 28, 116, 95], [269, 30, 125, 94], [399, 39, 123, 82], [23, 152, 192, 45], [23, 199, 193, 44], [261, 163, 100, 71], [381, 154, 140, 87]] as const;
/** The sheets that pieces are cut from, by name; null: on its way. */
const pieces = new Map<string, Painting | null>();
/** One over the other wherever they are put: only the fight's own page lays its canvases so. */
const canvas = (): HTMLCanvasElement => { const c = Object.assign(document.createElement('canvas'), { className: 'hff-look' }); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; return c; };

/** How a ship of this kind moves as it strikes; null: it is not painted in this look. */
export const wayOf = (kind: string): Way | null => (wanted ? (shipOf(kind, 0)?.way ?? null) : null);

/** The ships of the Melk are corvettes; the others, and all that is no picture, as before. */
/** Every call is passed on, or the types say which is not: one that was forgotten was answered with nothing, and nobody heard of it (2026-12-24). The board has never had `plates` from here: with it her hands would lie elsewhere on every ship, which has to be seen first. */
export function withCorvettes(host: HTMLElement, hulls: Hulls): Required<Omit<Hulls, "long" | "plates">> & Pick<Hulls, "long" | "plates"> {
  const over = canvas(); over.dataset['fleet'] = ''; host.append(over); let it: Hulls | null = null, size: Parameters<Hulls['size']> | null = null, last: Parameters<Hulls['draw']> | null = null, late = true;
  /* it is told whose ships these are, and that is known with the first picture */ let told = (): void => undefined; const first = new Promise<void>((done) => (told = done));
  void Promise.all([theShips(), first]).then(async ([m]) => { it = await m.corvettesOn(over, hulls, [...new Set(last?.[0].map((q) => q.kind))]); if (size !== null) it.size(...size); if (last !== null) it.draw(...last); }, (e: unknown) => { late = false; console.warn('the corvettes did not come', e); }).finally(() => { over.dataset['ships'] = 'there'; });
  const now = (): Hulls => it ?? hulls;
  return {
    // Until they are there nothing is seen in their places: not for a moment those of the old look.
    draw: (...a) => { last = a; told(); const [all, ...how] = a; if (it === null && late) hulls.draw(all.map((q) => (isPainted(q.kind) && q.ghost !== true ? { ...q, alpha: 0.005 } : q)), ...how); else now().draw(...a); }, falls: (...a) => now().falls?.(...a), breaks: (...a) => now().breaks(...a), struck: (...a) => now().struck?.(...a) ?? false, shields: () => now().shields?.() ?? [], gun: (id) => now().gun(id), there: (kind) => now().there?.(kind) ?? true, way: wayOf, pushed: (id) => now().pushed?.(id) ?? [], great: (kind) => isGreat(kind) || (hulls.great?.(kind) ?? false), goesOff: (id) => now().goesOff?.(id) ?? false, hides: (at, but) => now().hides?.(at, but) ?? false, shoves: () => now().shoves?.() ?? [], covers: (c) => now().covers?.(c) ?? 0, along: (id) => now().along?.(id) ?? [], bears: (id) => now().bears?.(id) ?? [], panes: (id) => now().panes?.(id) ?? [], off: (id, at) => now().off?.(id, at) ?? null, slim: (kind, along) => now().slim?.(kind, along) ?? false, tall: (kind) => now().tall?.(kind) ?? false, level: (kind) => shipOf(kind, 0)?.level === true, frame: frameOf, heft: heftIn, ways: waysIn, block: (id) => now().block?.(id) ?? null, hollow: (id, wreck) => now().hollow?.(id, wreck) ?? null, portrait: (id) => now().portrait?.(id) ?? null, landed: () => now().landed?.() ?? [], outline: (kind) => now().outline?.(kind) ?? null, before: (id, g) => { now().before?.(id, g); }, shoots: (id, g) => now().shoots?.(id, g) ?? false, ...(hulls.long === undefined ? {} : { /* known before their pictures are here: they were given their places by it, and slid aside a moment later */ long: (kind) => (it !== null || late ? shipOf(kind, 0)?.long.far : undefined) ?? (now().long ?? hulls.long)?.(kind) as number }),
    size(...a) { size = a; now().size(...a); }, dispose() { over.remove(); now().dispose(); },
  };
}

/** What is left of a ship of this kind, as a picture of this size; null: it is not painted in this look. */
export async function broken(kind: string, w: number, h: number): Promise<string | null> {
  const all = shipOf(kind, 0); if (all === null) return null; const s = all.half ?? all;
  const { picture } = await import('./art.ts'), names = wreckage(s), got = new Map(await Promise.all(names.map(async (n) => [n, await picture(n)] as const))), { paintWreck } = await import('./hull.ts');
  /** Painted `long` from end to end, `x`, `y` out of the middle of a sheet. */
  const sheet = (wide: number, high: number, long: number, x: number, y: number): CanvasRenderingContext2D => { const g = Object.assign(document.createElement('canvas'), { width: Math.round(wide), height: Math.round(high) }).getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'; g.translate(wide / 2 + x, high / 2 + y); g.rotate(/* what is left of a level ship lies level as well (asked for so, 2026-12-24) */ s.level === true ? 0 : -0.22); paintWreck(g, (name) => got.get(name)!, s, long); return g; };
  // All of it is in the picture, with its own torn edge: first it is seen how much room it takes (asked for so, 2026-12-23).
  const L = 200, dots = sheet(2 * L, 2 * L, L, 0, 0).getImageData(0, 0, 2 * L, 2 * L).data, seen = [2 * L, 0, 2 * L, 0] as [number, number, number, number];
  for (let y = 0, i = 3; y < 2 * L; y++) for (let x = 0; x < 2 * L; x++, i += 4) if (dots[i]! > 12) { seen[0] = Math.min(seen[0], x); seen[1] = Math.max(seen[1], x + 1); seen[2] = Math.min(seen[2], y); seen[3] = Math.max(seen[3], y + 1); }
  const [left, right, top, foot] = seen, k = Math.min((w - 4) / (right - left), (h - 4) / (foot - top)); return sheet(w, h, L * k, k * (L - (left + right) / 2), k * (L - (top + foot) / 2)).canvas.toDataURL();
}
