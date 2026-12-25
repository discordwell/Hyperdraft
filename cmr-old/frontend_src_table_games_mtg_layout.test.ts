import { describe, expect, it } from 'vitest';
import { abreast, amid, drawnUp, joins, layout, line, outside, rows, under, type Body, type Layout, type Spot } from './layout';

const l = layout(1728, 894), wide = l.wide!, body = (id: string, w = 190, h = 190): Body => ({ ids: [id], w, h, tag: 90, bare: 78 });
const besides = (n: number, banners: { x: number; w: number }[]) => {
  const last = banners[banners.length - 1];
  return outside(Array.from({ length: n }, (_, i) => body(`c${i}`)), l.row.you, wide, banners[0].x - banners[0].w / 2, last.x + last.w / 2, l.aside.you.k * 1.15);
};

// On 2026-12-23 a match of twenty turns on a phone showed eight creatures and more as a row of numbers with nobody over them: what is written had made them small.
describe('many creatures on a phone', () => {
  const p = layout(390, 800), many = (n: number, tag: number): Body[] => Array.from({ length: n }, (_, i) => ({ ids: [`c${i}`], w: 190, h: 190, tag, bare: 44 }));
  it('are as large as their pictures have room, however much is written under them', () => {
    const k = (tag: number) => line(many(8, tag), p.aside.you, 10, 0).k;
    expect(k(94)).toBeCloseTo(k(10), 1);
    expect(k(94) * 190).toBeGreaterThan(44);
  });
  it('twelve stand in two ranks behind the banners, and no number lies on another', () => {
    const spots = rows(many(12, 94), p.aside.you, 0).map(([, s]) => s), feet = [...new Set(spots.map((s) => s.y))];
    expect(feet).toHaveLength(2);
    expect(Math.min(...feet) - 190 * spots[0].k).toBeGreaterThan(p.lane.deep!.foot - 20);
    for (const y of feet) for (const [i, s] of spots.filter((o) => o.y === y).slice(1).entries()) expect(s.x - spots.filter((o) => o.y === y)[i].x).toBeGreaterThanOrEqual(44);
  });
});

// The critic, 2026-12-24: of nine on a side one looked at the numbers and no longer at who they are; an elf behind a tall flyer was no more than its plate.
describe('nine and more on a side', () => {
  const small = (id: string, more: Partial<Body> = {}): Body => ({ ids: [id], w: 200, h: 140, tag: 98, bare: 78, ...more }), flyer = (id: string): Body => ({ ...small(id), w: 215, h: 260, air: 28, tag: 128 });
  const crowd = (n: number, p = false): Body[] => Array.from({ length: n }, (_, i) => { const b = i % 3 === 1 ? flyer(`c${i}`) : small(`c${i}`, i % 3 ? { w: 143, h: 150 } : {}); return p ? { ...b, air: b.air && 14, tag: b.air ? 73 : 52, bare: 44 } : b; });
  /** How much of its picture is not behind another one's: of a net of points, those that no box with a higher `z` has. */
  const seen = (all: Body[], at: ReadonlyMap<string, Spot>, id: string) => {
    const box = (b: Body) => { const s = at.get(b.ids[0])!; return { x0: s.x - (b.w * s.k) / 2, x1: s.x + (b.w * s.k) / 2, y0: s.y - (b.air ?? 0) - (b.h - (b.air ?? 0)) * s.k, y1: s.y - (b.air ?? 0), z: s.z }; };
    const own = box(all.find((b) => b.ids[0] === id)!), over = all.filter((b) => b.ids[0] !== id).map(box).filter((b) => b.z > own.z);
    const net = Array.from({ length: 400 }, (_, i) => [own.x0 + ((i % 20) + 0.5) * (own.x1 - own.x0) / 20, own.y0 + (Math.floor(i / 20) + 0.5) * (own.y1 - own.y0) / 20]);
    return net.filter(([x, y]) => !over.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1)).length / net.length;
  };
  const size: [string, Layout, number][] = [['a desk', layout(1728, 894), 78], ['a phone', layout(390, 800), 36]];
  it.each(size.flatMap(([on, l, least]) => ([9, 12, 14] as const).flatMap((n) => (['you', 'foe'] as const).map((who) => [on, l, least, n, who] as const))))('on %s all of everybody is seen and the numbers stand apart', (_, l, least, n, who) => {
    const all = crowd(n, l.phone), row = l.row[who], at = new Map(rows(all, row, 0));
    for (const b of all) {
      expect(seen(all, at, b.ids[0])).toBeGreaterThan(b.air ? 0.6 : 0.8);
      const s = at.get(b.ids[0])!;
      if (n < 14 || !l.phone) for (const [o, t] of at) if (o !== b.ids[0] && t.y === s.y) expect(Math.abs(t.x - s.x)).toBeGreaterThanOrEqual(least);
      expect(s.y - (b.air ?? 0) - (b.h - (b.air ?? 0)) * s.k).toBeGreaterThan(0);
      expect(s.x - least / 2).toBeGreaterThanOrEqual(row.x0 - 1);
    }
    for (const b of all) if (b.air) expect(at.get(b.ids[0])!.y).toBeLessThan(row.y);
  });
  it.each(size)('on %s nobody moves when one more comes or one goes, and who is brought back stands where it stood', (_, l) => {
    for (const n of [1, 2, 3, 4, 6, 9, 11]) for (const who of ['you', 'foe'] as const) {
      const all = crowd(n, l.phone), row = l.row[who], was = drawnUp(all, row, 0, null), one = { ...small('new'), ...(l.phone && { tag: 52, bare: 44 }) }, now = drawnUp([...all, one], row, 0, was), s = now.get('new')!;
      for (const b of all) expect(now.get(b.ids[0])).toMatchObject({ x: was.get(b.ids[0])!.x, y: was.get(b.ids[0])!.y, k: was.get(b.ids[0])!.k });
      for (const b of all) if (now.get(b.ids[0])!.y === s.y) expect(Math.abs(now.get(b.ids[0])!.x - s.x)).toBeGreaterThanOrEqual(((s.bare ? one.bare : one.tag) + (now.get(b.ids[0])!.bare ? b.bare : b.tag)) / 2);
      const less = drawnUp(all.slice(1).concat(one), row, 0, now);
      for (const b of all.slice(1)) expect(less.get(b.ids[0])).toMatchObject({ x: was.get(b.ids[0])!.x });
      if (n > 1) expect(drawnUp([...all, one], row, 0, less).get('c0')).toMatchObject({ x: was.get('c0')!.x });
    }
  });
  it('one that steps out of a pile finds a place of its own, and the pile stays', () => {
    const row = layout(1728, 894).row.you, pile = (ids: string[]): Body => ({ ids, w: 190, h: 190, tag: 98, bare: 78 }), was = drawnUp([pile(['a', 'b', 'c']), small('d')], row, 0, null), now = drawnUp([pile(['a']), pile(['b', 'c']), small('d')], row, 0, was);
    expect(now.get('c')).toMatchObject({ x: was.get('c')!.x, y: was.get('c')!.y });
    for (const o of ['c', 'd']) expect(Math.abs(now.get('a')!.x - now.get(o)!.x)).toBeGreaterThan(90);
  });
  // The critic, 2026-12-24: on the phone a dragon of 4/5 flew in half as large as the goblin of 1/1 it flew over.
  it('on a phone whoever flies in over a full row is as large as the largest in it', () => {
    const row = layout(390, 800).row.you, one = (id: string, w: number, h: number): Body => ({ ids: [id], w, h, tag: 52, bare: 44 }), all = [one('c0', 200, 140), one('c1', 218, 185), one('c2', 200, 140)];
    const was = drawnUp(all, row, 0, null), at = drawnUp([...all, { ...one('new', 310, 219), air: 14, tag: 94 }], row, 0, was).get('new')!;
    expect(at.y).toBeLessThan(row.y);
    expect(at.k * 310).toBeGreaterThanOrEqual(Math.max(...all.map((b) => was.get(b.ids[0])!.k * b.w)));
  });
  it('what a card in the hand would bring is shown where it then stands', () => {
    const row = layout(1728, 894).row.you, all = crowd(4), was = drawnUp(all, row, 0, null);
    expect(joins(small('new'), all.map((b) => [b, was.get(b.ids[0])!] as const), row)).toMatchObject({ x: drawnUp([...all, small('new')], row, 0, was).get('new')!.x });
  });
});

describe('a fight at a desk is no smaller than the peace before it', () => {
  it('whoever stays out of it keeps the size and the ground it had, left and right of the banners', () => {
    const calm = line([body('c0'), body('c1')], l.row.you, 10, 0).spots, spots = besides(2, abreast(l, [250]))!;
    for (const [i, [, spot]] of spots.entries()) expect(spot).toMatchObject({ k: calm[i][1].k, y: calm[i][1].y });
    const [a, b] = spots.map(([, s]) => s.x);
    expect(a).toBeLessThan(l.W / 2 - 125);
    expect(b).toBeGreaterThan(l.W / 2 + 125);
  });
  it('nobody stands on a banner, and where there is no room beside them for that they stand somewhere else', () => {
    const banners = abreast(l, [250, 250]);
    for (const [, { x, k }] of besides(3, banners)!) expect(Math.abs(x - l.W / 2) - (190 * k) / 2).toBeGreaterThan(250);
    expect(besides(7, abreast(l, [250, 250, 250]))).toBeNull();
  });
  it('twelve who stay behind a fight can all be read, and stand clear of the buttons', () => {
    const spots = rows(Array.from({ length: 12 }, (_, i) => body(`c${i}`)), l.aside.you, 0).map(([, s]) => s.x);
    for (const [i, x] of spots.slice(1).entries()) expect(x - spots[i]).toBeGreaterThanOrEqual(90);
    expect(spots[11] + 45).toBeLessThan(l.W - 316);
  });
  it('the head of one that flies stays on the board, in the back rank too', () => {
    for (const h of [120, 234, 260]) for (const [, { y, k }] of line([{ ...body('bat', 100, h + 28), air: 28 }], { ...l.row.foe, y: l.row.foe.y - l.row.foe.rise }, 8, 0).spots) expect(y - 28 - h * k).toBeGreaterThanOrEqual(8);
  });
  it('banners are as wide as who fights on them, and keep to the middle however many they are', () => {
    expect(abreast(l, [250, 180]).map((b) => b.w)).toEqual([250, 180]);
    const many = abreast(l, Array(8).fill(250));
    expect(many[0].x - many[0].w / 2).toBeGreaterThan(l.lane.from);
    expect(many[7].x + many[7].w / 2).toBeLessThan(l.lane.to);
  });
});

// The fourth critic, 2026-12-23: what they hold up to be read lay over a creature of theirs and one of yours.
describe('a card they hold up', () => {
  const five = Array.from({ length: 5 }, (_, i) => body(`c${i}`));
  const heads = (of: ReturnType<typeof layout>) => {
    const least = (who: 'you' | 'foe') => rows(five, of.row[who], 0).reduce((to, [, s]) => ({ left: Math.min(to.left, s.x - (190 * s.k) / 2), top: Math.min(to.top, s.y - 190 * s.k) }), { left: Infinity, top: Infinity });
    return { you: least('you'), foe: least('foe') };
  };
  it('has nobody under it at a desk, and nobody gets smaller for it', () => {
    const over = { left: 238, right: 560, top: 20, foot: 560 }, clear = under(l, over, heads(l)), k = (of: typeof l) => rows(five, of.row.foe, 0)[0][1].k;
    for (const who of ['you', 'foe'] as const) expect(heads(clear)[who].left).toBeGreaterThan(over.right);
    expect(k(clear)).toBeCloseTo(k(l), 2);
  });
  it('moves nobody on a phone where it lies across your hand', () => {
    const p = layout(390, 800);
    expect(under(p, { left: 18, right: 372, top: 583, foot: 744 }, { you: { left: 90, top: 400 }, foe: { left: 40, top: 60 } })).toBe(p);
  });
  it('has their row come down from under it on a phone, and not onto yours', () => {
    const p = layout(390, 800), was = heads(p), over = { left: 8, right: 384, top: 8, foot: was.foe.top + 40 }, clear = under(p, over, was);
    expect(heads(clear).foe.top).toBeGreaterThan(over.foot);
    expect(clear.row.foe.y).toBeLessThan(was.you.top);
    expect(clear.row.you).toEqual(p.row.you);
  });
  it('moves nobody who does not stand under it', () => {
    const over = { left: 238, right: 300, top: 20, foot: 560 };
    expect(under(l, over, heads(l)).row).toEqual(l.row);
  });
});

// On 2026-12-23 the first picture of every match had its sentence across the cards and the first card on your flag.
describe('the first hand', () => {
  it.each([[1728, 894], [1440, 860], [1920, 1040], [390, 800], [430, 888], [360, 596]])('%i by %i: the sentence over the cards, the answers under them, your flag whole beside them', (w, h) => {
    const { first, life, hem, phone, W, H } = layout(w, h), foot = H - first.foot, head = foot - first.card * 1.36 - (phone ? 130 : 0), half = phone ? 10 : 17;
    expect(first.says - half).toBeGreaterThan(hem.foe.y + hem.foe.hang);
    expect(first.says + half).toBeLessThan(head - 4);
    expect(first.answers).toBeGreaterThan(foot + 8);
    expect(first.answers + (phone ? 68 : 84)).toBeLessThan(H - 20);
    const left = phone ? W / 2 - 94 * (first.aside ? 0.5 : 1) - 45 : (W - first.wide) / 2;
    expect(left > life.you.x + 200 * life.you.s || foot < life.you.y + 14).toBe(true);
  });
});

// Shoot the Sheriff lay on Hexing Squelcher in the third lane, whom it had nothing to do with, while the cloth under the banners was empty (2026-12-23).
describe('a spell that waits for your answer in a fight on a phone', () => {
  const p = layout(390, 800), lanes = (y: number) => [69, 195, 321].map((x) => ({ x0: x - 50, x1: x + 50, y0: y - 100, y1: y + 34, counts: 1 }));
  it.each([['fought', true], ['laid out', false]])('lies on nobody while there is room under the banners (%s)', (_, full) => {
    const foot = full ? p.lane.you : p.lane.short[2], { y, k } = amid(p, full as boolean, lanes(foot));
    expect(y - 109 * k).toBeGreaterThanOrEqual(foot + 34);
    expect(y + 109 * k).toBeLessThan(p.life.you.y + 40);
  });
  it('lies over the least where some stayed at home, and never over whom it is aimed at', () => {
    const home = { x0: 6, x1: 384, y0: p.aside.you.y - 90, y1: p.aside.you.y + 34, counts: 1 }, all = [{ ...lanes(p.lane.you)[2], counts: 4 }, ...lanes(p.lane.you).slice(0, 2), home];
    const { x, y, k } = amid(p, true, all);
    expect(x + 80 * k <= all[0].x0 || y - 109 * k >= all[0].y1).toBe(true);
  });
});
