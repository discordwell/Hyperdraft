import { describe, expect, it } from 'vitest';
import { abreast, amid, layout, line, outside, rows, under, type Body } from './layout';

const l = layout(1728, 894), wide = l.wide!, body = (id: string, w = 190, h = 190, might = 4): Body => ({ ids: [id], w, h, tag: 90, bare: 78, might });
const besides = (n: number, banners: { x: number; w: number }[]) => {
  const last = banners[banners.length - 1];
  return outside(Array.from({ length: n }, (_, i) => body(`c${i}`)), l.row.you, wide, banners[0].x - banners[0].w / 2, last.x + last.w / 2, l.aside.you.k * 1.15);
};

// On 2026-12-23 a match of twenty turns on a phone showed eight creatures and more as a row of numbers with nobody over them: what is written had made them small.
describe('many creatures on a phone', () => {
  const p = layout(390, 800), many = (n: number, tag: number): Body[] => Array.from({ length: n }, (_, i) => ({ ids: [`c${i}`], w: 190, h: 190, tag, bare: 44, might: 4 }));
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
  it('of two ranks the strong stand in front and larger, and each behind looks out between two of them', () => {
    // Reported 2026-12-24 (the critic): Marang River Regent, 6/7, was drawn half as large as the Badgermole Cub before it.
    const row = l.row.foe, all = [body('elf', 200, 170, 2), body('regent', 300, 240, 13), body('land', 190, 190, 1), body('riddler', 260, 230, 10), body('cub', 210, 190, 4), body('cub2', 210, 190, 4), body('land2', 190, 190, 3), body('elf2', 200, 170, 2)];
    const at = new Map(rows(all, row, 0)), front = [...at].filter(([, s]) => s.y === row.y).map(([id]) => id);
    expect(front).toEqual(['regent', 'riddler', 'cub', 'cub2']);
    expect(at.get('regent')!.k * 240).toBeGreaterThan(at.get('elf')!.k * 170 * 1.4);
    for (const [id, s] of at) if (!front.includes(id)) expect(Math.min(...front.map((f) => Math.abs(at.get(f)!.x - s.x)))).toBeGreaterThan(40);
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
