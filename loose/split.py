import re, pathlib
d = pathlib.Path('.')
s = (d/'cat.ts').read_text()
i = s.index('export const HEADBOX')
w = s.index('  // what it wears\n  if (wears ===')
fur, body = s[s.index('/** A sheet that is painted'):i], s[i:w] + "  wear(L, s, R);\n}\n"
fur = fur.replace('function part(', 'export function part(').replace('const edge =', 'export const edge =').replace('function stripe(', 'export function stripe(').replace('function blob(', 'export function blob(').replace('interface Leaf', 'export interface Leaf')
(d/'fur.ts').write_text("/** How fur is laid on: one part of a cat at a time, each a flat colour with its pattern, its hairs and the light of the window. */\nimport type { Coat } from './coats';\nimport { TAU, brushOf, canvas, curve, furry, limb, lum, pathOf, rgba, type Box, type Brush, type Poly, type Rand, type Sheet } from './tools';\n\n" + fur)
R = lambda a, b, n=1: (body.count(a) == n or print('!!', body.count(a), a[:70])) and None or body.replace(a, b)
body = R("rng(s.n + 'body')", "rng(s.id + 'body')"); body = R("rng(s.n + 'tail')", "rng(s.id + 'tail')"); body = R("rng(s.n + 'head')", "rng(s.id + 'head')")
j = body.index("  const wears = s.wear;"); k = body.index("  // ears\n")
body = body[:j] + "  wearBehind(L, s, R);\n" + body[k:]
body = body.replace("s: Coat, P: Pose", "s: Drawn, P: Pose").replace("paintHead(L: Leaf, s: Coat", "paintHead(L: Leaf, s: Drawn")
# collapse the ragged calls
body = re.sub(r'\n\s*pathOf\(\n\s*furry\((.*), \), \)\);', r'pathOf(furry(\1)));', body)
body = body.replace("(s.wink && S > 0)", "((s.wink || s.wear === 'patch') && S > 0)")
body = body.replace("eyes === 'wide' ? 0 :", "wide ? 0 :").replace("if (eyes === 'wide') {", "if (wide) {").replace("s.angry && eyes !== 'wide'", "s.angry && !wide").replace("const pw = eyes === 'wide' ?", "const pw = wide ?")
body = R("      happy = eyes === 'happy';", "      happy = eyes === 'happy',\n      wide = eyes === 'wide' || (eyes === 'open' && !!s.startled);")
body = R("      if (s.stripe) {\n        const M", """      if (s.split) {
        c.fillStyle = s.split;
        c.fill(pathOf(furry(curve([[0, -30], [1.5, -8], [-1, 6], [1, 30], [40, 30], [40, -30]]), 1.2, 2.2, R)));
      }
      if (s.stripe) {
        const M""")
body = R("      if (sick) {\n        const q", """      if (s.mask) {
        c.fillStyle = s.mask;
        c.fill(pathOf(furry(curve([[-27, -7], [-12, -9.5], [0, -5], [12, -9.5], [27, -7], [26, 5], [12, 7.5], [0, 3], [-12, 7.5], [-26, 5]]), 0.7, 2, R)));
      }
      if (sick) {
        const q""")
body = R("  if (s.stripe && o.stripes)", """  if (s.split && o.body) {
    g.fillStyle = s.split;
    const at = box[0] + box[2] * 0.5;
    g.fill(f(furry(curve([[at, box[1] - 20], [at + 3, box[1] + box[3] * 0.4], [at - 3, box[1] + box[3] * 0.7], [at + 2, box[1] + box[3] + 20], [box[0] + box[2] + 30, box[1] + box[3] + 20], [box[0] + box[2] + 30, box[1] - 20]]), 1.6, 2.6, R)));
  }
  if (s.stripe && o.stripes)""")
body = R("  const s0 = 0", "") if "  const s0 = 0" in body else body
head = """/** One cat from its coat and its pose: a body, a tail and a face, each on a sheet of its own so that they can move. */
import { CREAM, coatOf, type Coat } from './coats';
import { blob, edge, leaf, part, stripe, type Leaf } from './fur';
import { POSE, type Limbs, type Marks, type Pose, type PoseName } from './poses';
import { TAU, curve, ell, furry, limb, lerp, lum, mirror, mix, pathOf, rgba, rng, type Box, type Brush, type Poly, type Pt, type Rand, type Sheet } from './tools';
import { wear, wearBehind } from './wear';

/** A coat with its cat's own seed: the same cat has the same hairs in every pose. */
export type Drawn = Coat & { id: string };

"""
tail = """
/** How it feels, which is all the choice there is: ears up, ears back (it loses), or sick. */
export type Mood = 'up' | 'back' | 'sick';

export interface Painted {
  /** What the body and the tail show, in the cat's own units; the head shows `HEADBOX` around `head`. */
  box: Box;
  body: Sheet;
  tail: Sheet;
  open: Sheet;
  shut: Sheet;
}

/** Where everything of a drawn cat is, in its own units: what the page needs to put the sheets together and to move them. */
export interface Frame {
  box: Box;
  head: number[];
  tail: { x: number; y: number; front: boolean; still: boolean };
  tag: number[] | null;
  shadow: number[] | null;
  /** The pose itself keeps the eyes as they are: it does not blink. */
  blinks: boolean;
  size: number;
  pose: Pose;
}

export function frameOf(key: string, name: PoseName, mood: Mood = 'up'): Frame {
  const s = coatOf(key), P = POSE[name], w = s.w ?? 1, h = P.hang ? 1 : s.h ?? 1;
  return {
    box: [P.box[0] * w - 4, P.box[1] - 8, P.box[2] * w + 8, P.box[3] + 12],
    head: [P.head[0] * w, P.head[1] * h, P.head[2], P.head[3] * (s.hs ?? 1)],
    tail: { x: P.tail.base[0] * (P.hang ? 1 : w), y: P.tail.base[1], front: !!P.tail.front, still: !!P.tail.still },
    tag: P.tag ? [P.tag[0] * w, P.tag[1] * h] : null,
    shadow: P.shadow ? [P.shadow[0] * w, P.shadow[1], P.shadow[2] * w, P.shadow[3]] : null,
    blinks: mood !== 'sick' && !P.sleep && !P.down && !P.happy,
    size: s.size ?? 1,
    pose: P,
  };
}

/** The sheets of a cat, `px` pixels to a unit. */
export function paintCat(key: string, name: PoseName, px: number, mood: Mood = 'up'): Painted {
  const s: Drawn = { ...coatOf(key), id: key }, P = POSE[name], { box } = frameOf(key, name, mood);
  const body = leaf(box, px), tail = leaf(box, px);
  paintBody(body, s, P);
  paintTail(tail, s, P);
  const face = (o: Mien) => {
    const L = leaf(HEADBOX, px);
    paintHead(L, s, o);
    return L.c;
  };
  const sick = mood === 'sick', ears = mood === 'up' ? 'up' : 'back';
  const open = face({ eyes: sick ? 'dizzy' : P.wide ? 'wide' : P.half ? 'half' : P.happy ? 'happy' : P.sleep || P.down ? 'shut' : 'open', ears, sick });
  const shut = P.sleep || sick || P.down || P.happy ? open : face({ eyes: 'shut', ears });
  return { box, body: body.c, tail: tail.c, open, shut };
}
"""
(d/'cat.ts').write_text(head + body + tail)
