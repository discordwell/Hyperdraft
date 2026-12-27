/**
 * The signs a cat's power is told in, and a house's rule: things of this room, small and thick, each cut out with a cream edge
 * like the patch on a coat. A sentence of the rules names them where it needs them, "{rosette}When she wins, {plate:+4}4 points":
 * their names are not words of the rules, which the page looks for in every sentence. One sign is one thing in the whole game.
 *
 * WHEN  rosette: it wins. torn: it loses. nap: it lies down. arrow: it leads, or you lead. behind: while you are behind.
 * WHERE sofa, sun, dish: the three places. quilt: the hand. `to`: it goes there. `also`: it counts there too. `none`: helps nobody.
 * WHAT  plate: points. brass: how strong. gift: how strong the next cat is. room: how many the bowl holds. `each`: for each cat.
 *       head: a cat of yours, or so many. friend: one comes out of the basket. off: runs off. on: runs on to the next place.
 *       signpost: you say where. swap: that place is traded. steal: one of theirs comes over. peek: you see their hand, and with `quilt` they see yours. secret: nobody
 *       knows the place. both: in both houses. hushed: the other's power is nothing. home: stays with its owner.
 * TABLE high, low: which number wins. `head:?`: you still choose something.
 * `theirs` puts the hedge before it: the house beyond, whoever of the two reads it.
 * The wiki tells every one of them (`signs` in `src/wiki/cats.py`), and those of `AsOnTable.tsx`.
 */
import { INK } from './coats';
import { PAL, couch, rr } from './room';
import { PATCH, basket, bowl, coin, patch, rosette, sun } from './signs';
import { TAU, brushOf, canvas, curve, ell, furry, gouache, mix, num, pathOf, rng, type Brush, type Pt, type Sheet } from './tools';

const CREAM = '#fff4dc', GOLD = '#f5cd55', GOLD_DARK = '#9a6420', RED = '#d8395c', GINGER = '#e8924a', GREY = '#7d86a8'; // ginger is yours, grey is theirs

export interface Mark { name: string; n: string | null; also: ReadonlySet<string> }

/** "plate:+2 each" */
export function markOf(of: string): Mark {
  const [name, rest = ''] = of.split(':'), words = rest.split(' ').filter(Boolean);
  const n = words.find((w) => /\d|^[=?]$/.test(w)) ?? null;
  return { name, n, also: new Set(words.filter((w) => w !== n)) };
}

/** Its box round the origin, in its own units: all are 100 high, and a number with much to say is wider. */
export function markBox(of: string): readonly [number, number, number, number] {
  const { name, n, also } = markOf(of);
  const w = name === 'plate' ? 84 + 24 * Math.max(0, (n?.length ?? 0) - 1) + (also.has('each') ? 34 : 0) : name === 'brass' && also.has('each') ? 132 : 100;
  return [-w / 2, -50, w, 100];
}

const line = (g: Brush, p: Pt[], colour: string, w: number, smooth = false) => {
  g.strokeStyle = colour;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.stroke(pathOf(smooth ? curve(p, false) : p, false));
};
const fill = (g: Brush, p: Pt[], colour: string) => {
  g.fillStyle = colour;
  g.fill(pathOf(p));
};
const at = (g: Brush, x: number, y: number, s: number, draw: () => void, turn = 0) => {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(s, s);
  draw();
  g.restore();
};

/** A cat's face from the front, `r` half as wide. `plain`: too small for more than its shape and eyes. */
function face(g: Brush, x: number, y: number, r: number, coat = GINGER, plain = false) {
  at(g, x, y, r / 40, () => {
    for (const S of [-1, 1]) {
      fill(g, [[S * 38, 4], [S * 37, -44], [S * 8, -24]], coat);
      if (!plain) fill(g, [[S * 31, -10], [S * 31, -32], [S * 16, -20]], '#f3b7a6');
    }
    const head = ell(0, 4, 40, 32, 0, 50);
    if (plain) fill(g, head, coat);
    else gouache(g, pathOf(furry(head, 3, 9, rng(4), 0.4)), coat, { tex: 0.35 });
    if (!plain) {
      for (const X of [-11, 0, 11]) line(g, [[X, -25], [X * 0.8, -13]], mix(coat, '#5a2414', 0.55), 5);
      fill(g, ell(0, 20, 18, 12), '#fbeedb');
      fill(g, [[-5, 12], [5, 12], [0, 18]], '#c4475f');
    }
    for (const S of [-1, 1]) {
      if (!plain) fill(g, ell(S * 17, 3, 9.5, 10), '#fff8e2');
      fill(g, ell(S * 17, 3, plain ? 6 : 5, plain ? 9 : 9), INK);
    }
  });
}

/** A cat at full stretch, running to the right. */
function runs(g: Brush, x: number, y: number, s: number, coat = GINGER) {
  at(g, x, y, s, () => {
    const dark = mix(coat, '#4a1c14', 0.35);
    line(g, [[-24, -2], [-40, -10], [-46, -26]], coat, 9, true);
    line(g, [[-18, 6], [-34, 20], [-44, 20]], dark, 10, true);
    line(g, [[18, 8], [32, 20], [44, 17]], dark, 10, true);
    line(g, [[-14, 8], [-24, 26], [-34, 32]], coat, 10, true);
    line(g, [[14, 10], [22, 27], [34, 30]], coat, 10, true);
    fill(g, curve([[-28, -4], [-10, -14], [14, -12], [26, 0], [16, 14], [-8, 13], [-24, 12]]), coat);
    face(g, 28, -13, 19, coat, true);
  });
}

function puffs(g: Brush, spots: [number, number, number][]) {
  for (const [x, y, r] of spots) fill(g, ell(x, y, r, r * 0.86), '#e9dcc3');
}

/** The hedge between the houses, at the foot of what lies beyond it. */
function hedge(g: Brush, w: number) {
  const R = rng(9);
  for (const [y, r, tone] of [[36, 12, '#3c7565'], [40, 11, '#5f9c58'], [45, 8, '#a5c660']] as const) {
    for (let x = -w / 2 + 6; x <= w / 2 - 6; x += r * 1.15) fill(g, furry(ell(x, y + (R() - 0.5) * 3, r, r * 0.85), 2.4, 6, R, 0.4), tone);
  }
}

/** The quilt of a hand, from `top` down to the foot of the sign. */
function wool(g: Brush, top: number) {
  const R = rng(6), cloth = pathOf(curve([[-44, top + 4], [-20, top - 2], [6, top + 4], [44, top], [44, 34], [40, 41], [10, 37], [-14, 42], [-43, 38]]));
  gouache(g, cloth, PAL.knit, { tex: 0.3 });
  g.save();
  g.clip(cloth);
  for (const [y, c] of [[top + 5, PAL.knitPale], [top + 13, PAL.knitRed], [top + 21, PAL.knitPale]] as const) line(g, [[-50, y + 2], [-18, y - 3], [6, y + 2], [50, y - 1]], c, 7.5, true);
  for (let y = top + 32; y < 44; y += 9) for (let x = -44; x < 46; x += 11) {
    const c = R() > 0.75 ? '#93a5df' : '#6f86d0';
    line(g, [[x, y], [x + 4, y + 5]], c, 3.4);
    line(g, [[x + 8.5, y], [x + 4.5, y + 5]], c, 3.4);
  }
  g.restore();
}

/** A hop that comes down on what stands under it. */
function hop(g: Brush, from: Pt, over: Pt, onto: Pt, colour = GOLD) {
  const arc = curve([from, over, onto], false, 12), [ax, ay] = arc[arc.length - 4], a = Math.atan2(onto[1] - ay, onto[0] - ax);
  const tip = (r: number) => [0, 2.35, -2.35].map((t) => [onto[0] + Math.cos(a + t) * r, onto[1] + Math.sin(a + t) * r]);
  for (const [c, w] of [[GOLD_DARK, 15], [colour, 8.5]] as const) {
    line(g, arc, c, w);
    fill(g, tip(w === 15 ? 21 : 15), c);
  }
}

function crossed(g: Brush, r: number) {
  for (const [c, w] of [['#6d1230', 19], [RED, 12]] as const) for (const S of [-1, 1]) line(g, [[-r * S, -r], [r * S, r]], c, w);
}

/** Many of them: the small face at the corner of a number. */
const each = (g: Brush, x: number, y: number) => {
  for (const [r, c] of [[1.32, CREAM], [1, '#b04a2a']] as const) {
    at(g, x, y, r * 0.52, () => {
      for (const S of [-1, 1]) fill(g, [[S * 38, 4], [S * 36, -42], [S * 8, -24]], c);
      fill(g, ell(0, 4, 40, 32, 0, 40), c);
    });
  }
  for (const S of [-1, 1]) fill(g, ell(x + S * 8, y + 2, 3.6, 5), CREAM);
};

function plate(g: Brush, w: number, n: string, many: boolean) {
  const right = w / 2 - (many ? 32 : 4), left = -w / 2 + 4, mid = (left + right) / 2, slab = rr(left, -39, right - left, 78, 14);
  gouache(g, slab, PAL.enamel, { tex: 0.25 });
  g.save();
  g.clip(slab);
  fill(g, [[left, -39], [mid + 14, -39], [mid - 18, 39], [left, 39]], 'rgba(255,255,255,.17)');
  g.restore();
  g.strokeStyle = '#f6f5ee';
  g.lineWidth = 4.5;
  g.stroke(rr(left + 3.5, -35.5, right - left - 7, 71, 11));
  num(g, n, mid - (many ? 2 : 0), 0, 62, '#ffffff');
  if (many) each(g, w / 2 - 25, 22);
}

function brass(g: Brush, x: number, y: number, r: number, n: string) {
  fill(g, ell(x, y, r, r, 0, 60), PAL.brassDark);
  const q = g.createRadialGradient(x - r * 0.36, y - r * 0.48, r * 0.1, x, y, r);
  for (const [t, c] of [[0, '#fff2b8'], [0.5, PAL.brass], [1, '#e0ad3c']] as const) q.addColorStop(t, c);
  g.fillStyle = q;
  g.fill(pathOf(ell(x, y, r * 0.88, r * 0.88, 0, 60)));
  num(g, n, x, y, r * (n.length > 2 ? 0.94 : n.length > 1 ? 1.24 : 1.5), INK);
}

function bow(g: Brush, x: number, y: number, s: number) {
  at(g, x, y, s, () => {
    for (const S of [-1, 1]) {
      fill(g, curve([[0, 0], [S * 12, -15], [S * 31, -17], [S * 32, 3], [S * 26, 13], [S * 10, 7]]), '#e04b72');
      fill(g, curve([[S * 6, -1], [S * 16, -8], [S * 24, -6], [S * 22, 4]]), '#a92c55');
    }
    fill(g, ell(0, -1, 8, 8.5), '#f08fa9');
  });
}

const DRAW: Record<string, (g: Brush, m: Mark, w: number) => void> = {
  rosette: (g) => rosette(g, 0, -8, 30, false),
  torn: (g) => rosette(g, 0, -6, 30, true),
  nap: (g) => {
    fill(g, ell(-2, 34, 44, 8), 'rgba(40,20,60,.35)');
    gouache(g, pathOf(furry(ell(-2, 17, 42, 22, 0, 60), 3, 9, rng(8), 0.5)), GINGER, { tex: 0.35 });
    for (const X of [-6, 7, 20]) line(g, [[X, -3], [X + 5, 9]], '#b05a28', 5.5);
    line(g, [[36, 26], [12, 37], [-14, 33]], '#c96f34', 10, true); // the tail comes round to the nose
    for (const S of [-1, 1]) fill(g, [[-23 + S * 17, 6], [-23 + S * 19, -19], [-23 + S * 2, -8]], GINGER);
    fill(g, ell(-23, 11, 20, 16), GINGER);
    for (const S of [-1, 1]) line(g, [[-23 + S * 13, 9], [-23 + S * 8.5, 13], [-23 + S * 4, 9]], INK, 4, true);
    for (const [x, y, s] of [[13, -22, 1], [34, -36, 0.72]] as const) at(g, x, y, s, () => {
      line(g, [[-10, -11], [10, -11], [-10, 11], [10, 11]], '#35417c', 15);
      line(g, [[-10, -11], [10, -11], [-10, 11], [10, 11]], CREAM, 7);
    });
  },
  arrow: (g) => {
    const head = [[4, -34], [44, 0], [4, 34]], shaft = [[-38, 0], [12, 0]];
    line(g, shaft, GOLD_DARK, 32);
    line(g, [...head, head[0]], GOLD_DARK, 12);
    line(g, shaft, GOLD, 21);
    fill(g, [[6, -29], [40, 0], [6, 29]], GOLD);
    line(g, [[-36, -5], [10, -5]], '#fff0b4', 5);
  },
  behind: (g, { also }) => { // the plate beyond the hedge is theirs
    const far = also.has('theirs') ? 3 : 9, near = 12 - far;
    for (const [x, y, w, h, n] of [[16, -14, 56, 62, far], [-25, 23, 42, 42, near]] as const) {
      fill(g, [[x - w / 2 - 5, y - h / 2 - 5], [x + w / 2 + 5, y - h / 2 - 5], [x + w / 2 + 5, y + h / 2 + 5], [x - w / 2 - 5, y + h / 2 + 5]], CREAM);
      gouache(g, rr(x - w / 2, y - h / 2, w, h, 7), n === near ? PAL.enamel : '#5b75ba', { tex: 0.25 });
      if (n === far) {
        g.save();
        g.translate(16, -23);
        g.scale(0.6, 1);
        hedge(g, 100);
        g.restore();
      }
      num(g, n, x, n === far ? y - 7 : y, h * 0.76, '#ffffff');
    }
  },
  sofa: (g, { also }) => {
    const far = also.has('theirs'), low = also.has('to') || also.has('also');
    couch(g, low ? -43 : -47, far ? 30 : low ? 42 : 27, low ? 86 : 94, far ? PAL.theirs : PAL.couch);
    if (also.has('to')) hop(g, [-36, -22], [-14, -42], [4, 2]);
  },
  sun: (g, { also }) => {
    const to = also.has('to');
    sun(g, to ? 6 : 0, to ? 12 : also.has('theirs') ? -8 : 0, to ? 36 : also.has('theirs') ? 40 : 47);
    if (to) hop(g, [-42, 10], [-30, -36], [0, -6]);
  },
  dish: (g, { also }) => {
    const to = also.has('to');
    bowl(g, -3, to ? 32 : also.has('theirs') ? 26 : 30, to ? 76 : 86, 0.75, false);
    if (to) hop(g, [-40, -16], [-20, -44], [4, -6]);
  },
  quilt: (g, { also }) => {
    const to = also.has('to');
    wool(g, to ? -4 : -22);
    if (to) hop(g, [-40, -16], [-18, -44], [6, -6]);
    else face(g, 0, -24, 17, GINGER, true);
  },
  plate: (g, { n, also }, w) => plate(g, w, n ?? '', also.has('each')),
  brass: (g, { n, also }, w) => {
    const many = also.has('each');
    brass(g, many ? -w / 2 + 46 : 0, also.has('theirs') ? -8 : 0, also.has('theirs') ? 38 : 43, n ?? '');
    if (many) each(g, w / 2 - 25, 22);
  },
  gift: (g, { n }) => {
    brass(g, 0, 8, 41, n ?? '');
    bow(g, 0, -35, 0.9);
  },
  room: (g, { n, also }) => {
    const up = also.has('theirs') ? 4 : 0;
    bowl(g, 0, 10 - up, 96, 0.85, false);
    // The number itself before the bowl, and no dark plate round it: that with the food on top was taken for a pot with its lid on (the owner, 2026-12-24: no teakettles).
    const at = 20 - up, high = 50;
    for (const [dx, dy] of ell(0, 0, 6, 6, 0, 12)) num(g, n ?? '', dx, at + dy, high, '#231940');
    num(g, n ?? '', 0, at, high, '#fff6e0');
  },
  head: (g, { n, also }) => {
    const up = also.has('theirs') ? 14 : 0;
    face(g, n ? -8 : 0, (n ? -8 : 0) - up / 2, n ? 35 : up ? 38 : 43, up ? GREY : GINGER);
    if (!n) return;
    fill(g, ell(23, 22 - up, 26, 26), CREAM);
    fill(g, ell(23, 22 - up, 22, 22), '#7a3a22');
    num(g, n, 23, 22 - up, 38, CREAM);
  },
  friend: (g, { also }) => {
    basket(g, -6, 42, 80, false);
    face(g, -8, -8, 23, also.has('theirs') ? GREY : GINGER);
    fill(g, [[-42, 14], [28, 14], [24, 24], [-38, 24]], '#c79a62');
    line(g, [[-42, 13], [-8, 19], [28, 13]], '#e6c391', 6, true);
    hop(g, [8, -36], [30, -40], [37, -4]);
  },
  off: (g, { also }) => {
    if (also.has('all')) {
      puffs(g, [[-38, 34, 9], [-26, 40, 7], [-42, -2, 7]]);
      runs(g, -4, -18, 0.78, GREY);
      runs(g, 6, 16, 0.86);
      return;
    }
    const up = also.has('theirs') ? -8 : 0, coat = up ? GREY : GINGER;
    puffs(g, [[-36, 26 + up, 11], [-22, 34 + up, 9], [-42, 8 + up, 7]]);
    runs(g, 3, -2 + up, 1, coat);
  },
  on: (g) => { // three places in a ring, and on it goes
    for (const [x, y, c, d] of [[0, -28, PAL.couch.base, '#7a1f42'], [28, 20, '#ffd447', '#b26f1e'], [-28, 20, PAL.enamel, PAL.enamelDark]] as const) {
      fill(g, ell(x, y, 15, 15), d);
      fill(g, ell(x, y, 11.5, 11.5), c);
    }
    for (const a of [-0.62, 1.47, 3.57]) {
      const p = (t: number, r = 33) => [Math.cos(t) * r, Math.sin(t) * r + 3], [x, y] = p(a + 0.42), t = a + 0.42 + Math.PI / 2;
      for (const [c, w, r] of [[GOLD_DARK, 13, 16], [GOLD, 7, 11]] as const) {
        line(g, [p(a - 0.16), p(a + 0.1), p(a + 0.36)], c, w, true);
        fill(g, [0, 2.4, -2.4].map((k) => [x + Math.cos(t + k) * r, y + Math.sin(t + k) * r]), c);
      }
    }
  },
  signpost: (g) => {
    line(g, [[-2, -38], [-2, 44]], '#5b3524', 13);
    line(g, [[-4, -36], [-4, 42]], '#a8703f', 6);
    for (const [y, S, c] of [[-29, 1, PAL.couch.base], [-4, -1, '#f2b632'], [21, 1, PAL.enamel]] as const) {
      const board = [[-S * 26, y - 11], [S * 26, y - 11], [S * 43, y], [S * 26, y + 11], [-S * 26, y + 11]];
      line(g, [...board, board[0]], mix(c, '#1d1030', 0.45), 5);
      gouache(g, pathOf(board), c, { tex: 0.35 });
    }
  },
  swap: (g) => {
    for (const [S, c, d] of [[1, PAL.couch.base, '#701c3e'], [-1, PAL.theirs.base, '#24407a']] as const) {
      const arc = curve([[-34 * S, 4 * S], [-24 * S, -24 * S], [2 * S, -33 * S], [24 * S, -20 * S]], false, 10);
      const tip = (r: number) => [0.75, 0.75 + 2.3, 0.75 - 2.3].map((a) => [28 * S + Math.cos(a) * r * S, -13 * S + Math.sin(a) * r * S]);
      for (const [k, w, r] of [[d, 23, 28], [c, 14, 20]] as const) {
        line(g, arc, k, w);
        fill(g, tip(r), k);
      }
    }
  },
  steal: (g, { also }) => {
    if (also.has('theirs')) { // one of yours, over the hedge and away
      hedge(g, 96);
      face(g, -16, 14, 27);
      hop(g, [-20, -24], [12, -46], [31, 0]);
      return;
    }
    face(g, 13, 4, 27, GREY);
    hedge(g, 96);
    hop(g, [26, -36], [-16, -40], [-33, 6]);
  },
  peek: (g, { also }) => {
    const eye = curve([[-42, -8], [-22, -30], [0, -36], [22, -30], [42, -8], [20, 12], [0, 17], [-20, 12]]);
    line(g, [...eye, eye[0]], '#3a2350', 9);
    fill(g, eye, '#fff8e2');
    fill(g, ell(0, -10, 20, 21), '#8fbf3f');
    fill(g, ell(0, -10, 7.5, 19), INK);
    fill(g, ell(-7, -18, 4.5, 5), '#ffffff');
    if (also.has('quilt')) wool(g, 17);
    else hedge(g, 96);
  },
  secret: (g) => {
    const cloth = pathOf(curve([[-42, 38], [-40, -4], [-28, -36], [0, -42], [28, -36], [40, -4], [42, 38], [20, 33], [0, 39], [-20, 33]]));
    gouache(g, cloth, '#e8dcc2', { tex: 0.35 });
    g.save();
    g.clip(cloth);
    for (const [y, c] of [[-36, RED], [22, PAL.knit], [35, RED]] as const) line(g, [[-50, y + 5], [0, y], [50, y + 5]], c, 8, true);
    g.restore();
    num(g, '?', 0, -6, 58, '#3a2350');
  },
  both: (g) => {
    face(g, 17, -21, 23);
    hedge2(g);
    face(g, -15, 21, 25);
  },
  hushed: (g) => {
    const star = Array.from({ length: 10 }, (_, i) => [Math.sin((i * TAU) / 10) * (i % 2 ? 21 : 44), 2 - Math.cos((i * TAU) / 10) * (i % 2 ? 21 : 44)]);
    line(g, [...star, star[0]], GOLD_DARK, 7);
    fill(g, star, GOLD);
    for (const [c, w] of [['#6d1230', 17], [RED, 10]] as const) line(g, [[-33, -33], [33, 33]], c, w);
  },
  home: (g) => patch(g, 'fluffy'),
  low: (g) => patch(g, 'scrappy'),
  high: (g) => {
    fill(g, ell(0, 0, 1, 1), PATCH.sleek);
    coin(g, 11, -8, 26, 5, true);
    coin(g, -27, 24, 16, 1, false);
  },
};

/** The hedge aslant between two cats. */
function hedge2(g: Brush) {
  const R = rng(12);
  for (const [d, r, c] of [[-3, 10, '#3c7565'], [1, 9, '#5f9c58'], [4, 6, '#a5c660']] as const) for (let x = -44; x <= 44; x += r) fill(g, furry(ell(x, 2 + x * 0.18 + d, r, r * 0.8), 2, 6, R, 0.4), c);
}

/** What stands at a corner or before the sign, over all of it. */
function over(g: Brush, { also, name }: Mark, w: number) {
  if (also.has('theirs') && name !== 'behind' && name !== 'steal') hedge(g, w); // those two have it among them
  if (also.has('none')) at(g, 0, -4, 1, () => crossed(g, 27));
  if (also.has('also') && name !== 'gift') {
    fill(g, ell(26, -26, 19, 19), GOLD_DARK);
    fill(g, ell(26, -26, 15.5, 15.5), GOLD);
    for (const p of [[[17, -26], [35, -26]], [[26, -35], [26, -17]]]) line(g, p, INK, 6.5);
  }
}

/** The names of all signs, for who shows them side by side. */
export const MARKS = Object.keys(DRAW);

/** A sign cut out with a cream edge, its shadow under it. */
export function paintMark(of: string, px: number): Sheet {
  const mark = markOf(of), [x, y, w, h] = markBox(of), own = canvas(w * px, h * px), g = brushOf(own);
  g.scale(px, px);
  g.translate(-x, -y);
  if (!(mark.name in DRAW)) throw new Error(`no such sign: ${of}`);
  at(g, 0, 0, 0.93, () => {
    DRAW[mark.name](g, mark, w);
    over(g, mark, w);
  });
  const out = canvas(w * px, h * px), o = brushOf(out);
  const shape = (colour: string) => { // the same cut out of one colour
    const c = canvas(w * px, h * px), b = brushOf(c);
    b.drawImage(own, 0, 0);
    b.globalCompositeOperation = 'source-in';
    b.fillStyle = colour;
    b.fillRect(0, 0, c.width, c.height);
    return c;
  };
  const edge = shape(CREAM), under = shape('#1d1238'), r = 3.6 * px;
  o.globalAlpha = 0.12;
  for (let i = 0; i < 8; i++) o.drawImage(under, Math.cos((i / 8) * TAU) * r + px, Math.sin((i / 8) * TAU) * r + 3 * px);
  o.globalAlpha = 1;
  for (let i = 0; i < 20; i++) o.drawImage(edge, Math.cos((i / 20) * TAU) * r, Math.sin((i / 20) * TAU) * r);
  o.drawImage(own, 0, 0);
  return out;
}
