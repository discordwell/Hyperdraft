/** Magic's table at a desk and on a phone: everybody can be seen and told apart, and nobody moves without a reason. */
import { expect, it } from 'vitest';
import { covered, type Box } from '../../kit/clear';
import { fit } from '../../magic/fit';
import { goesOn, makesRoom, swept } from '../../magic/held';
import type { MagicBoard } from '../../magic';
import { abreast, amid, drawnUp, joins, layout, line, outside, rows, under, type Body, type Layout, type Spot } from './layout';

const DESK = layout(1728, 894), PHONE = layout(390, 800);
const body = (id: string, more: Partial<Body> = {}): Body => ({ ids: [id], w: 190, h: 190, tag: 90, bare: 78, ...more });
const bodies = (n: number, more: Partial<Body> = {}) => Array.from({ length: n }, (_, i) => body(`c${i}`, more));
/** Every third one flies, and is larger. */
const crowd = (n: number, l: Layout): Body[] => Array.from({ length: n }, (_, i) => (i % 3 === 1 ? body(`c${i}`, { w: 215, h: 260, air: l.phone ? 14 : 28, tag: l.phone ? 73 : 128, bare: l.phone ? 44 : 78 }) : body(`c${i}`, { ...(i % 3 ? { w: 143, h: 150 } : { w: 200, h: 140 }), tag: l.phone ? 52 : 98, bare: l.phone ? 44 : 78 })));
/** How much of its picture is not behind another one's. */
const seen = (all: Body[], at: ReadonlyMap<string, Spot>, id: string) => {
  const box = (b: Body) => { const s = at.get(b.ids[0])!; return { x0: s.x - (b.w * s.k) / 2, x1: s.x + (b.w * s.k) / 2, y0: s.y - (b.air ?? 0) - (b.h - (b.air ?? 0)) * s.k, y1: s.y - (b.air ?? 0), z: s.z }; };
  const own = box(all.find((b) => b.ids[0] === id)!), over = all.filter((b) => b.ids[0] !== id).map(box).filter((b) => b.z > own.z);
  const net = Array.from({ length: 400 }, (_, i) => [own.x0 + ((i % 20) + 0.5) * (own.x1 - own.x0) / 20, own.y0 + (Math.floor(i / 20) + 0.5) * (own.y1 - own.y0) / 20]);
  return net.filter(([x, y]) => !over.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1)).length / net.length;
};
const BOTH: [string, Layout][] = [['a desk', DESK], ['a phone', PHONE]];

// 2026-12-23: after twenty turns on a phone eight creatures were a row of numbers with nobody over them. 2026-12-24: of nine on a side one saw no longer who they are.
it.each(BOTH)('on %s twelve on a side are all seen, and their numbers stand apart', (_, l) => {
  for (const who of ['you', 'foe'] as const) {
    const all = crowd(12, l), at = new Map(rows(all, l.row[who], 0));
    for (const b of all) {
      const s = at.get(b.ids[0])!;
      expect(seen(all, at, b.ids[0])).toBeGreaterThan(0.6);
      for (const [o, t] of at) if (o !== b.ids[0] && t.y === s.y) expect(Math.abs(t.x - s.x)).toBeGreaterThanOrEqual(l.phone ? 36 : 78);
      expect(s.y - (b.air ?? 0) - (b.h - (b.air ?? 0)) * s.k).toBeGreaterThan(0);
    }
  }
  const size = (tag: number) => line(bodies(8, { tag, bare: 44 }), l.aside.you, 10, 0).k;
  if (l.phone) expect(size(94)).toBeCloseTo(size(10), 1); // however much is written under them
});

// 2026-12-23: of 21 cards in two graveyards, all in one row, five and more could not be reached.
it.each([[484, 688, 132, 56], [350, 560, 92, 44]])('two full graveyards laid out in %i by %i are all in view, and none is smaller than a finger', (wide, high, most, least) => {
  for (const groups of [[3, 2], [10, 11], [12, 14]]) {
    const { card, across } = fit(groups, wide, high, { most, least, gap: 8, head: 27 });
    expect(across * (card + 8) - 8).toBeLessThanOrEqual(wide);
    expect(groups.reduce((sum, n) => sum + Math.ceil(n / across) * (card * 1.4 + 8) + 27, 0)).toBeLessThanOrEqual(high);
    expect(card).toBeGreaterThanOrEqual(least);
  }
});

// The promise (2026-12-24): nobody moves when one more comes and there is room. The critic, the same day: a dragon of 4/5 flew in half as large as the goblin of 1/1 it flew over.
it.each(BOTH)('on %s nobody moves when one more comes that has room, or one goes, and who is brought back stands where it stood', (_, l) => {
  for (const n of [1, 3, 6, 11]) {
    const row = l.row.you, all = crowd(n, l), was = drawnUp(all, row, 0, null), one = { ...crowd(1, l)[0], ids: ['new'] }, now = drawnUp([...all, one], row, 0, was), less = drawnUp([...all.slice(1), one], row, 0, now);
    // Three players, 2026-12-28: it lay over those who stood there, with the meadow empty beside them. Where it finds no place of its own they all move up.
    // And one of 29 December: the arm of the first of three lay under both others.
    if (n < 11) for (const b of [...all, one]) expect(seen([...all, one], now, b.ids[0])).toBeGreaterThan(n > 3 ? 0.7 : 0.9);
    if (n === 3 || n === 6 || (l.phone && n === 1)) continue;
    for (const b of all) expect(now.get(b.ids[0])).toMatchObject({ x: was.get(b.ids[0])!.x, y: was.get(b.ids[0])!.y, k: was.get(b.ids[0])!.k });
    for (const b of all) if (now.get(b.ids[0])!.y === now.get('new')!.y) expect(Math.abs(now.get(b.ids[0])!.x - now.get('new')!.x)).toBeGreaterThan(40);
    for (const b of all.slice(1)) expect(less.get(b.ids[0])!.x).toBe(was.get(b.ids[0])!.x);
    expect(joins(one, all.map((b) => [b, was.get(b.ids[0])!] as const), row)!.x).toBe(now.get('new')!.x); // held over the table it is shown where it will stand
    if (n > 1) expect(drawnUp([...all, one], row, 0, less).get('c0')!.x).toBe(was.get('c0')!.x);
  }
  const all = bodies(3, { w: 200, h: 140, tag: 52, bare: 44 }), was = drawnUp(all, l.row.you, 0, null), flies = drawnUp([...all, body('new', { w: 310, h: 219, air: 14 })], l.row.you, 0, was).get('new')!;
  if (l.phone) expect(flies.k * 310).toBeGreaterThanOrEqual(was.get('c0')!.k * 200);
});

// The promise (2026-12-23): a fight at a desk is no smaller than the peace before it.
it('in a fight at a desk whoever stays out of it keeps its size, beside the banners and never on one', () => {
  const besides = (n: number, widths: number[]) => { const lanes = abreast(DESK, widths), last = lanes[lanes.length - 1]; return outside(bodies(n), DESK.row.you, DESK.wide!, lanes[0].x - lanes[0].w / 2, last.x + last.w / 2, DESK.aside.you.k * 1.15); };
  const calm = line(bodies(2), DESK.row.you, 10, 0).spots[0][1].k;
  for (const [, { x, k }] of besides(2, [250])!) {
    expect(k).toBe(calm);
    expect(Math.abs(x - DESK.W / 2) - (190 * k) / 2).toBeGreaterThan(125);
  }
  expect(besides(7, [250, 250, 250])).toBeNull(); // no room for that: they stand somewhere else
  const many = abreast(DESK, Array(8).fill(250));
  expect(many[0].x - many[0].w / 2).toBeGreaterThan(DESK.lane.from);
  expect(many[7].x + many[7].w / 2).toBeLessThan(DESK.lane.to);
});

// 2026-12-23: what they hold up to be read lay over a creature of theirs and one of yours, in both dresses.
it('a card they hold up lies on nobody, and moves nobody who is not under it', () => {
  const five = bodies(5), heads = (of: Layout) => {
    const least = (who: 'you' | 'foe') => rows(five, of.row[who], 0).reduce((to, [, s]) => ({ left: Math.min(to.left, s.x - (190 * s.k) / 2), right: Math.max(to.right, s.x + (190 * s.k) / 2), top: Math.min(to.top, s.y - 190 * s.k) }), { left: Infinity, right: -Infinity, top: Infinity });
    return { you: least('you'), foe: least('foe') };
  };
  const at = { left: 238, right: 560, top: 20, foot: 560 }, clear = heads(under(DESK, at, heads(DESK)));
  expect(Math.min(clear.you.left, clear.foe.left)).toBeGreaterThan(at.right);
  expect(under(DESK, { ...at, right: 300 }, heads(DESK)).row).toEqual(DESK.row);
  // A player, 2026-12-28: a card held up in the right half of the table drove both sides into a heap at its right edge.
  const wide = layout(844, 350), low = heads(under(wide, { left: 1010, right: 1920, top: 240, foot: 650 }, heads(wide)));
  expect(Math.max(low.you.right, low.foe.right)).toBeLessThan(1015);
  expect(heads(under(DESK, { left: 500, right: 1250, top: 20, foot: 560 }, heads(DESK)))).toEqual(heads(DESK)); // no side has room: it lies over somebody for a moment
  const was = heads(PHONE), top = { left: 8, right: 384, top: 8, foot: was.foe.top + 40 }, down = under(PHONE, top, was);
  expect(heads(down).foe.top).toBeGreaterThan(top.foot);
  expect([down.row.foe.y < was.you.top, down.row.you]).toEqual([true, PHONE.row.you]);
  // The draft's rows are boxes: who is under it steps aside, and stays in the window.
  const stand = (n: number): Box[] => Array.from({ length: n }, (_, i) => ({ left: (1728 - n * 262 + 18) / 2 + i * 262, top: 160, width: 244, height: 170 })), card: Box = { left: 1472, top: 150, width: 244, height: 436 };
  expect(makesRoom(stand(4), card, 1728)).toBeNull();
  for (const [left, drifts] of [[1472, -58], [12, 58]]) {
    const over = swept({ ...card, left }, { x: 0, y: 0 }, { x: drifts, y: -12 }), aside = makesRoom(stand(6), over, 1728)!;
    const after = stand(6).map((r, i) => { const w = r.width * aside[i].scale, h = r.height * aside[i].scale; return { left: r.left + r.width / 2 + aside[i].x - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h }; });
    expect([covered(over, stand(6)) > 0, covered(over, after)]).toEqual([true, 0]);
    expect(after.every((r) => r.left >= 0 && r.left + r.width <= 1728)).toBe(true);
  }
});

// 2026-12-23: Shoot the Sheriff lay on Hexing Squelcher, whom it had nothing to do with; and a spell that goes on after it was read lay over a creature.
it('a spell that waits lies on nobody while there is room, and never over whom it is aimed at', () => {
  const lanes = (y: number) => [69, 195, 321].map((x) => ({ x0: x - 50, x1: x + 50, y0: y - 100, y1: y + 34, counts: 1 }));
  for (const [full, foot] of [[true, PHONE.lane.you], [false, PHONE.lane.short[2]]] as const) {
    const { y, k } = amid(PHONE, full, lanes(foot));
    expect(y - 109 * k).toBeGreaterThanOrEqual(foot + 34);
  }
  const home = { x0: 6, x1: 384, y0: PHONE.aside.you.y - 90, y1: PHONE.aside.you.y + 34, counts: 1 }, aimed = { ...lanes(PHONE.lane.you)[2], counts: 4 }, { x, y, k } = amid(PHONE, true, [aimed, ...lanes(PHONE.lane.you).slice(0, 2), home]);
  expect(x + 80 * k <= aimed.x0 || y - 109 * k >= aimed.y1).toBe(true);
  const el = (b: Box) => { const e = document.createElement('div'); e.getBoundingClientRect = () => new DOMRect(b.left, b.top, b.width, b.height); Object.defineProperty(e, 'offsetWidth', { value: b.width }); return e; };
  const read: Box = { left: 298, top: 82, width: 250, height: 340 }, them: Box = { left: 580, top: 60, width: 150, height: 240 }, it = el(read), went: number[][] = [];
  it.animate = (frames) => { went.push(String((frames as Keyframe[])[1].transform).match(/-?[\d.e-]+(?=px)/g)!.map(Number)); return {} as Animation; };
  goesOn(it, { x: 864, y: 180 }, { board: { you: { id: 'p1', creatures: ['c'], others: [] }, foe: { id: 'p2', creatures: [], others: [] } } as unknown as MagicBoard, el: (key) => (key === 'thing:c' ? el(them) : null) });
  expect(covered({ ...read, left: read.left + went[0][0], top: read.top + went[0][1] }, [them])).toBe(0);
});

// 2026-12-23: the first picture of every match had its sentence across the cards and the first card on your flag. 2026-12-29: the buttons stood under a card. The strip over the table is not in these heights.
it.each([[1728, 894], [1440, 860], [1500, 771], [1280, 680], [844, 350], [667, 335], [390, 800], [360, 596]])('the first hand, %i by %i: whole in the window, the sentence over it, the answers free under it', (w, h) => {
  const { first, life, W, H } = layout(w, h), [cols, rows] = { row: [7, 1], four: [4, 2], two: [2, 4] }[first.lies], foot = H - first.foot, head = foot - first.h - first.down * (rows - 1), answers = { row: 84, four: 44 * (H / h), two: 68 }[first.lies];
  expect(first.says).toBeGreaterThan(0);
  expect(head).toBeGreaterThan(first.says);
  expect(first.answers).toBeGreaterThan(foot);
  expect(first.answers + answers).toBeLessThan(H);
  const left = (W - first.across * (cols - 1) - first.w) / 2;
  expect(left).toBeGreaterThan(first.lies === 'row' ? life.you.x + 200 * life.you.s : 0);
  expect([first.across > first.w, rows === 1 || first.down > first.h]).toEqual([true, true]);
});

// 2026-12-29: `--down` was the red of this cloth and how far a card of the hand sinks in a fight: wherever no rule said how far, the whole hand fell into one heap in the middle.
it('the names of the colours stand for colours only', async () => {
  const { readFileSync } = await import('node:fs' as string), read = (name: string): string => readFileSync(new URL(name, import.meta.url).pathname, 'utf8');
  const names = '--(?:ink|cream|gold|up|down)', said = ['./tapestry.css', './first.css', './cord.css'].map(read).flatMap((css) => [...css.matchAll(new RegExp(`(${names}):\\s*([^;}]+)|var\\((${names}), *([^)]+)\\)`, 'g'))]).map((m) => m[2] ?? m[4]);
  expect(said.length).toBeGreaterThan(4);
  expect(said.filter((value) => !/^(#|rgb|color-mix)/.test(value.trim()))).toEqual([]);
});
