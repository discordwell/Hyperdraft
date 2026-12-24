// The characters drawn in code until their art exists (SPEC §10): Augie's
// eight poses and one figure per enemy kind, each built from simple shapes
// after the look the story gives it (story §2 and §10), so every kind reads
// apart at stage size. Packet A's rules: flat ink, paper cut lines, paper
// faces and hands, and one small accent of the act's spot on an enemy; Augie
// carries no colour. Enemies face screen-left and Augie faces screen-right.
// The feet stand on the bottom edge, and the stage crops to the figure.

import type { Inks, Pt } from "./ink.ts";
import { at, circle, cut, ellipse, inksFor, limb, line, path, poly, rect, rot, svgDoc } from "./ink.ts";
import { ART_OF } from "../shared/assets/catalog.ts";

export type Drawn = { readonly w: number; readonly h: number; readonly body: string };

export type Face = 1 | -1;
type Pose = "idle" | "attack" | "hit" | "attack1" | "attack2" | "defeat" | "boot" | "force" | "lens" | "look" | "lips" | "key" | "book" | "drink" | "hurt";

// ---------------------------------------------------------------------------
// Parts

const S = 1.5; // a paper cut line

function hand(p: Pt, r: number, k: Inks): string {
  return circle(p, r, k.paper, ` stroke="${k.ink}" stroke-width="${S}"`);
}

/** A head in profile: an ink skull, a paper face on the lit side, an ink eye. */
export function head(c: Pt, r: number, f: Face, k: Inks, o: { readonly mouth?: "open" | "laugh" | undefined; readonly beard?: boolean; readonly specs?: boolean; readonly mask?: boolean; readonly tilt?: number } = {}): string {
  const [x, y] = c;
  const X = (u: number): number => x + f * u * r;
  const Y = (v: number): number => y + v * r;
  const faceP: Pt[] = [
    [X(0.05), Y(-0.45)],
    [X(0.95), Y(-0.4)],
    [X(1.02), Y(-0.05)],
    [X(1.32), Y(0.22)],
    [X(1.0), Y(0.38)],
    [X(1.02), Y(0.62)],
    [X(0.78), Y(0.95)],
    [X(0.25), Y(0.88)],
    [X(0.35), Y(0.3)],
  ];
  const parts = [circle(c, r, k.ink), poly(faceP, k.paper)];
  parts.push(ellipse([X(0.62), Y(-0.08)], r * 0.13, r * 0.11, k.ink));
  parts.push(poly([[X(0.3), Y(-0.28)], [X(0.95), Y(-0.3)], [X(0.9), Y(-0.18)], [X(0.35), Y(-0.16)]], k.ink));
  parts.push(poly([[X(0.25), Y(0.55)], [X(0.7), Y(0.95)], [X(0.25), Y(0.9)]], k.ink));
  if (o.mouth === "open") parts.push(ellipse([X(0.9), Y(0.6)], r * 0.16, r * 0.14, k.ink));
  if (o.mouth === "laugh") parts.push(poly([[X(0.6), Y(0.45)], [X(1.1), Y(0.42)], [X(0.85), Y(0.82)]], k.ink));
  if (o.beard === true) {
    parts.push(poly([[X(0.2), Y(0.2)], [X(0.95), Y(0.45)], [X(1.0), Y(0.9)], [X(0.7), Y(1.55)], [X(0.4), Y(1.25)], [X(0.05), Y(1.4)], [X(-0.2), Y(0.6)]], k.ink));
    parts.push(cut([[X(0.75), Y(0.8)], [X(0.62), Y(1.3)]], k), cut([[X(0.4), Y(0.75)], [X(0.3), Y(1.15)]], k));
  }
  if (o.specs === true) parts.push(circle([X(0.66), Y(-0.08)], r * 0.24, "none", ` stroke="${k.ink}" stroke-width="${S}"`));
  if (o.mask === true) parts.push(poly([[X(0.15), Y(-0.6)], [X(1.0), Y(-0.55)], [X(1.08), Y(0.7)], [X(0.4), Y(0.98)], [X(0.1), Y(0.5)]], k.paper), ellipse([X(0.66), Y(-0.05)], r * 0.18, r * 0.07, k.ink));
  return rot(o.tilt ?? 0, c, parts.join(""));
}

export type Hat = "fedora" | "crushed" | "flat" | "newsboy" | "knit" | "cloche" | "peaked" | "watch" | "mortar" | "topper" | "slick" | "shapeless" | "hood";

/** A hat sitting on a head of radius r centred at c. `band` carries the spot when given. */
export function hat(kind: Hat, c: Pt, r: number, f: Face, k: Inks, band?: string): string {
  const [x, y] = c;
  const X = (u: number): number => x + f * u * r;
  const Y = (v: number): number => y + v * r;
  switch (kind) {
    case "fedora":
    case "crushed": {
      const crown: Pt[] =
        kind === "fedora"
          ? [[X(-0.85), Y(-0.45)], [X(-0.75), Y(-1.45)], [X(-0.1), Y(-1.3)], [X(0.2), Y(-1.55)], [X(0.85), Y(-1.35)], [X(0.9), Y(-0.45)]]
          : [[X(-0.9), Y(-0.45)], [X(-0.85), Y(-1.25)], [X(-0.3), Y(-1.5)], [X(0.1), Y(-1.15)], [X(0.6), Y(-1.45)], [X(0.95), Y(-1.1)], [X(0.92), Y(-0.45)]];
      return [
        poly(crown, k.ink),
        line([[X(-0.85), Y(-0.62)], [X(0.9), Y(-0.62)]], 2.4, band ?? k.paper, "butt"),
        poly([[X(-1.55), Y(-0.32)], [X(-0.6), Y(-0.6)], [X(0.9), Y(-0.6)], [X(1.75), Y(-0.28)], [X(0.9), Y(-0.38)], [X(-0.6), Y(-0.38)]], k.ink),
      ].join("");
    }
    case "flat":
      return [
        poly([[X(-1.0), Y(-0.35)], [X(-0.85), Y(-1.05)], [X(0.6), Y(-1.12)], [X(1.65), Y(-0.55)], [X(1.0), Y(-0.38)]], k.ink),
        band !== undefined ? line([[X(-0.95), Y(-0.48)], [X(1.0), Y(-0.5)]], 3, band, "butt") : "",
      ].join("");
    case "newsboy":
      return [
        path(`M${X(-1.05)} ${Y(-0.3)} C ${X(-1.4)} ${Y(-1.5)} ${X(1.2)} ${Y(-1.7)} ${X(1.1)} ${Y(-0.45)} Z`, k.ink),
        poly([[X(0.6), Y(-0.5)], [X(1.7), Y(-0.3)], [X(0.9), Y(-0.25)]], k.ink),
        circle([X(0.05), Y(-1.32)], r * 0.14, k.paper),
      ].join("");
    case "knit":
      return [
        path(`M${X(-0.98)} ${Y(-0.2)} C ${X(-1.1)} ${Y(-1.6)} ${X(1.1)} ${Y(-1.6)} ${X(1.0)} ${Y(-0.2)} Z`, k.ink),
        cut([[X(-0.95), Y(-0.48)], [X(0.98), Y(-0.48)]], k, 2),
        cut([[X(-0.2), Y(-0.9)], [X(-0.25), Y(-0.55)]], k),
        cut([[X(0.3), Y(-0.95)], [X(0.28), Y(-0.55)]], k),
      ].join("");
    case "cloche":
      return [
        path(`M${X(-1.15)} ${Y(0.05)} C ${X(-1.35)} ${Y(-1.55)} ${X(1.3)} ${Y(-1.6)} ${X(1.25)} ${Y(-0.15)} L ${X(0.8)} ${Y(-0.22)} L ${X(-0.4)} ${Y(-0.1)} Z`, k.ink),
        line([[X(-1.0), Y(-0.55)], [X(1.18), Y(-0.6)]], 2.2, k.paper, "butt"),
      ].join("");
    case "peaked":
      return [
        rect(Math.min(X(-0.85), X(0.85)), Y(-1.35), 1.7 * r, 0.95 * r, k.ink),
        poly([[X(0.4), Y(-0.45)], [X(1.6), Y(-0.25)], [X(0.9), Y(-0.38)]], k.ink),
        rect(Math.min(X(-0.85), X(0.85)), Y(-0.65), 1.7 * r, 0.18 * r, k.paper),
        circle([X(0.55), Y(-1.0)], r * 0.16, k.paper),
      ].join("");
    case "watch":
      return [
        path(`M${X(-0.95)} ${Y(-0.35)} C ${X(-1.0)} ${Y(-1.45)} ${X(1.0)} ${Y(-1.45)} ${X(0.98)} ${Y(-0.35)} Z`, band ?? k.ink),
        rect(Math.min(X(-1.0), X(1.02)), Y(-0.62), 2.02 * r, 0.32 * r, k.ink),
      ].join("");
    case "mortar":
      return [
        path(`M${X(-0.85)} ${Y(-0.35)} C ${X(-0.9)} ${Y(-1.25)} ${X(0.9)} ${Y(-1.25)} ${X(0.85)} ${Y(-0.35)} Z`, k.ink),
        poly([[X(-1.6), Y(-1.05)], [X(0.0), Y(-1.45)], [X(1.6), Y(-1.12)], [X(0.0), Y(-0.78)]], k.ink),
        line([[X(-1.3), Y(-1.05)], [X(-1.45), Y(-0.2)]], 1.6, k.ink),
        circle([X(-1.45), Y(-0.15)], r * 0.2, band ?? k.ink),
      ].join("");
    case "topper":
      return [
        poly([[X(-0.75), Y(-0.5)], [X(-0.85), Y(-2.1)], [X(0.55), Y(-2.25)], [X(0.85), Y(-0.5)]], k.ink),
        cut([[X(-0.1), Y(-2.0)], [X(0.15), Y(-1.4)], [X(-0.05), Y(-0.9)]], k),
        poly([[X(-1.3), Y(-0.35)], [X(-0.6), Y(-0.62)], [X(1.2), Y(-0.6)], [X(1.45), Y(-0.3)], [X(0.8), Y(-0.42)]], k.ink),
      ].join("");
    case "slick":
      return [
        path(`M${X(-1.0)} ${Y(0.15)} C ${X(-1.15)} ${Y(-1.25)} ${X(0.4)} ${Y(-1.45)} ${X(1.05)} ${Y(-0.55)} L ${X(0.7)} ${Y(-0.38)} L ${X(-0.4)} ${Y(-0.3)} Z`, k.ink),
        path(`M${X(-0.6)} ${Y(-0.75)} Q ${X(0.1)} ${Y(-1.15)} ${X(0.75)} ${Y(-0.72)}`, "none", ` stroke="${k.paper}" stroke-width="${S}"`),
      ].join("");
    case "shapeless":
      return path(`M${X(-1.4)} ${Y(-0.25)} Q ${X(-1.0)} ${Y(-1.5)} ${X(0.1)} ${Y(-1.35)} Q ${X(1.0)} ${Y(-1.4)} ${X(1.6)} ${Y(-0.15)} Q ${X(0.4)} ${Y(-0.5)} ${X(-1.4)} ${Y(-0.25)} Z`, k.ink);
    case "hood":
      return path(`M${X(-1.3)} ${Y(1.2)} C ${X(-1.6)} ${Y(-1.9)} ${X(1.2)} ${Y(-2.0)} ${X(1.35)} ${Y(0.2)} L ${X(1.2)} ${Y(1.3)} Z`, k.ink);
  }
}

/** Two legs from a hip, each a thick ink line, with shoes pointing the way the figure faces. */
function legs(hip: Pt, feet: readonly [Pt, Pt], w: number, f: Face, k: Inks, shoe = 1): string {
  const [hx, hy] = hip;
  const out: string[] = [];
  for (const [i, ft] of feet.entries()) {
    const top: Pt = [hx + (i === 0 ? -1 : 1) * w * 0.35, hy];
    const knee: Pt = [(top[0] + ft[0]) / 2 + f * 2, (top[1] + ft[1]) / 2];
    out.push(line([top, knee, [ft[0], ft[1] - 3]], w, k.ink));
    out.push(ellipse([ft[0] + f * 4 * shoe, ft[1] - 3], 8 * shoe, 3.6 * shoe, k.ink));
  }
  return out.join("");
}

/** An arm as an ink line from the shoulder, with a paper hand. Returns the hand point too. */
function arm(sh: Pt, a1: number, l1: number, a2: number, l2: number, w: number, k: Inks, handR = 4.2): { readonly svg: string; readonly hand: Pt; readonly elbow: Pt } {
  const l = limb(sh, a1, l1, a2, l2);
  return { svg: line(l.all.slice(0), w + 2.6, k.paper) + line(l.all, w, k.ink) + hand(l.end, handR, k), hand: l.end, elbow: l.mid };
}

/** The forward angle (degrees) for a figure facing f: 180 is screen-left, 0 screen-right. */
const fwd = (f: Face, deg: number): number => (f === 1 ? deg : 180 - deg);

/** Leans the upper body about the hip: positive leans toward the way the figure faces. */
const lean = (f: Face, deg: number, hip: Pt, body: string): string => rot(f * deg, hip, body);

const isAttack = (p: Pose): boolean => p === "attack" || p === "attack1" || p === "attack2";

// ---------------------------------------------------------------------------
// The enemies of Act 1 (story §10), and the Act 3 sample

type Figure = (pose: Pose, k: Inks) => Drawn;

/** Fat wet rat, low and wide. Accent: its eye. */
const sewerRat: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const dx = a ? -10 : h ? 8 : 0;
  const body = [
    path(`M${172 + dx} 92 C ${215 + dx} 92 ${222 + dx} 50 ${196 + dx} 44 C ${214 + dx} ${h ? 20 : 60} ${232 + dx} ${h ? 30 : 72} ${236 + dx} ${h ? 26 : 92}`, "none", ` stroke="${k.ink}" stroke-width="5" stroke-linecap="round"`),
    ellipse([118 + dx, 76 + (h ? 4 : 0)], 62, h ? 30 : 34, k.ink),
    poly([[70 + dx, a ? 70 : 54], [a ? 10 + dx : 18 + dx, a ? 86 : 80], [62 + dx, 98]], k.ink),
    circle([72 + dx, a ? 54 : 46], 13, k.ink),
    circle([72 + dx, a ? 54 : 46], 6, k.paper),
    circle([44 + dx, a ? 76 : 70], 3.6, k.spot),
    cut([[96 + dx, 52], [120 + dx, 46], [146 + dx, 50]], k),
    cut([[110 + dx, 62], [134 + dx, 58]], k),
    line([[a ? 18 + dx : 24 + dx, a ? 84 : 78], [2 + dx, a ? 76 : 70]], 1.2, k.paper),
    line([[a ? 18 + dx : 24 + dx, a ? 86 : 80], [0 + dx, a ? 88 : 82]], 1.2, k.paper),
    a ? poly([[22 + dx, 90], [30 + dx, 98], [36 + dx, 90]], k.paper) + poly([[38 + dx, 92], [44 + dx, 99], [48 + dx, 92]], k.paper) : "",
    ellipse([78 + dx, 104], 9, 5, k.ink),
    ellipse([150 + dx, 104], 9, 5, k.ink),
  ].join("");
  return { w: 250, h: 110, body: pose === "defeat" ? rot(180, [118, 75], body) : body };
};

/** Wiry young man in a newsboy cap and a too-long coat, one arm reaching: a diagonal. Accent: a lifted watch on its chain. */
const pickpocket: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [64, 116];
  const tilt = a ? 30 : h ? -12 : 20;
  const reach = arm([58, 64], fwd(f, a ? 15 : 35), 30, fwd(f, a ? 5 : 25), 28, 7, k, 4.6);
  const back = arm([70, 64], h ? -120 : 110, 26, h ? -100 : 60, 22, 7, k);
  const upper = [
    back.svg,
    line([back.hand, [back.hand[0] + 4, back.hand[1] + 12]], 1.2, k.ink),
    circle([back.hand[0] + 4, back.hand[1] + 16], 4.2, k.spot, ` stroke="${k.ink}" stroke-width="1.2"`),
    poly([[50, 58], [80, 58], [86, 116], [92, 168], [74, 162], [56, 168], [40, 164], [46, 116]], k.ink),
    cut([[60, 62], [56, 100], [54, 150]], k),
    cut([[70, 62], [76, 92]], k),
    head([62, 42], 11, f, k),
    hat("newsboy", [62, 42], 11, f, k),
    reach.svg,
  ].join("");
  return { w: 130, h: 200, body: legs(hip, [[a ? 36 : 44, 200], [92, 200]], 7, f, k) + lean(f, tilt, hip, upper) };
};

/** Knit cap, hunched, lead pipe raised high. Accent: a knotted neckerchief. */
const mugger: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [70, 118];
  const pipeArm = arm([76, 66], a ? fwd(f, 200) : -100, 30, a ? fwd(f, 140) : -70, 26, 10, k, 5);
  const pipeEnd = at(pipeArm.hand, a ? fwd(f, 120) : -60, 46);
  const front = arm([58, 70], fwd(f, 45), 28, fwd(f, h ? -40 : 20), 24, 10, k, 5);
  const upper = [
    line([pipeArm.hand, pipeEnd], 6, k.ink, "butt"),
    cut([at(pipeArm.hand, a ? fwd(f, 120) : -60, 8), at(pipeArm.hand, a ? fwd(f, 120) : -60, 40)], k, 1.2),
    pipeArm.svg,
    path(`M44 74 C 40 50 70 44 92 56 C 104 70 102 100 96 122 L 46 124 Z`, k.ink),
    cut([[64, 60], [58, 96], [62, 120]], k),
    poly([[46, 66], [58, 62], [60, 74], [52, 82]], k.spot),
    head([48, 56], 12, f, k, { tilt: -10 }),
    hat("knit", [48, 56], 12, f, k),
    front.svg,
  ].join("");
  return { w: 140, h: 200, body: legs(hip, [[a ? 38 : 46, 200], [98, 200]], 11, f, k) + lean(f, a ? 22 : h ? -14 : 12, hip, upper) };
};

/** Flat cap, upright wide stance, fists on hips: a triangle. Accent: the cap's band. */
const goon: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [70, 122];
  const left = a ? arm([34, 62], fwd(f, 10), 32, fwd(f, 0), 26, 12, k, 6.5) : arm([34, 62], fwd(f, 120), 26, fwd(f, 240), 0.1, 12, k, 0.1);
  const leftFist = a ? "" : arm([34, 62], fwd(f, 120), 26, fwd(f, 50), 26, 12, k, 6).svg;
  const right = arm([106, 62], fwd(f, 60), 26, fwd(f, 130), 26, 12, k, 6);
  const upper = [
    a ? "" : leftFist,
    h ? arm([106, 62], -60, 26, -100, 22, 12, k, 6).svg : right.svg,
    poly([[30, 56], [110, 56], [96, 126], [44, 126]], k.ink),
    cut([[70, 64], [70, 118]], k),
    cut([[56, 58], [64, 84]], k),
    cut([[84, 58], [76, 84]], k),
    rect(44, 112, 52, 6, k.ink),
    circle([70, 115], 3, k.paper),
    head([70, 38], 13, f, k),
    hat("flat", [70, 38], 13, f, k, k.spot),
    a ? left.svg : "",
  ].join("");
  return { w: 140, h: 200, body: legs(hip, [[30, 200], [112, 200]], 13, f, k) + lean(f, a ? 16 : h ? -12 : 0, hip, upper) };
};

/** Fox stole, cloche, cigarette held high. Accent: the cigarette's ember. */
const nightbird: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [62, 120];
  const high = a ? arm([54, 64], fwd(f, 70), 22, fwd(f, 140), 20, 6, k, 3.6) : arm([54, 64], -120, 24, -80, 22, 6, k, 3.6);
  const cig = a ? "" : line([high.hand, at(high.hand, -60, 14)], 2.2, k.paper) + circle(at(high.hand, -60, 15), 2.6, k.spot);
  const ember = a ? circle([high.hand[0] - 6, high.hand[1] - 2], 2.6, k.spot) : "";
  const hipHand = arm([72, 66], 70, 24, 160, 18, 6, k, 3.6);
  const upper = [
    high.svg,
    cig,
    ember,
    path(`M50 60 L 76 60 L 72 118 L 52 118 Z`, k.ink),
    hipHand.svg,
    path(`M40 66 C 44 52 84 50 90 64 C 92 72 84 76 80 70 C 70 62 54 64 46 74 Z`, k.paper, ` stroke="${k.ink}" stroke-width="${S}"`),
    poly([[38, 70], [30, 60], [36, 76], [44, 80]], k.paper, ` stroke="${k.ink}" stroke-width="${S}"`),
    circle([36, 70], 1.6, k.ink),
    head([60, 40], 11, f, k, { mouth: a ? "open" : undefined }),
    hat("cloche", [60, 40], 11, f, k),
  ].join("");
  const skirt = path(`M50 116 L 76 116 L 84 176 L 42 176 Z`, k.ink) + cut([[62, 122], [58, 172]], k);
  const shins = line([[54, 174], [52, 196]], 4, k.ink) + line([[72, 174], [76, 196]], 4, k.ink) + poly([[44, 200], [56, 194], [56, 200]], k.ink) + poly([[70, 200], [80, 194], [82, 200]], k.ink);
  return { w: 120, h: 200, body: shins + lean(f, h ? -12 : a ? 8 : 0, hip, skirt + upper) };
};

/** Pinstripes, pomade, razor held low, one shoulder forward. Accent: the razor's blade. */
const mack: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [66, 118];
  const razorArm = a ? arm([50, 62], fwd(f, 10), 28, fwd(f, -35), 26, 8, k) : arm([50, 62], fwd(f, 75), 30, fwd(f, 105), 26, 8, k);
  const blade = poly([razorArm.hand, at(razorArm.hand, a ? fwd(f, -30) : fwd(f, 150), 16), at(razorArm.hand, a ? fwd(f, -44) : fwd(f, 136), 14)], k.spot, ` stroke="${k.ink}" stroke-width="1"`);
  const back = arm([80, 60], h ? -110 : 100, 28, h ? -80 : 80, 24, 8, k);
  const upper = [
    back.svg,
    poly([[44, 54], [86, 58], [84, 122], [48, 124]], k.ink),
    ...[54, 62, 70, 78].map((x) => cut([[x, 66], [x - 1, 120]], k, 1.1)),
    poly([[50, 54], [62, 54], [58, 84]], k.paper),
    line([[56, 56], [58, 80]], 2.2, k.ink),
    head([60, 38], 11, f, k),
    hat("slick", [60, 38], 11, f, k),
    razorArm.svg,
    blade,
  ].join("");
  const trousers = legs(hip, [[a ? 40 : 46, 200], [86, 200]], 9, f, k) + cut([[56, 124], [48, 194]], k, 1.1) + cut([[76, 124], [84, 194]], k, 1.1);
  return { w: 130, h: 200, body: trousers + lean(f, a ? 18 : h ? -14 : 6, hip, upper) };
};

/** Bearded heap of rags, broken bottle, crouched. Accent: the bottle's glass. */
const jungleBuzzard: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [74, 150];
  const bottleArm = a ? arm([56, 104], fwd(f, 5), 30, fwd(f, -10), 26, 11, k, 5) : arm([56, 104], fwd(f, 60), 26, fwd(f, 10), 22, 11, k, 5);
  const bot = bottleArm.hand;
  const ang = a ? fwd(f, -10) : fwd(f, 10);
  const neck = at(bot, ang, 6);
  const tip = at(bot, ang, 22);
  const bottle = poly([at(neck, ang - 90, 5), at(tip, ang - 90, 6), at(tip, ang - 60, 9), at(tip, ang - 20, 4), at(tip, ang + 30, 8), at(tip, ang + 90, 6), at(neck, ang + 90, 5)], k.spot, ` stroke="${k.ink}" stroke-width="1.6"`);
  const upper = [
    path(`M30 196 L 34 150 C 28 120 40 92 66 86 C 96 80 122 100 122 140 L 126 196 L 116 186 L 108 198 L 96 186 L 84 198 L 72 186 L 60 198 L 48 186 L 40 198 Z`, k.ink),
    cut([[50, 110], [62, 140], [56, 176]], k),
    cut([[92, 100], [104, 130]], k),
    cut([[80, 150], [96, 170]], k),
    poly([[96, 96], [116, 104], [104, 120]], k.ink, ` stroke="${k.paper}" stroke-width="${S}"`),
    head([54, 82], 13, f, k, { beard: true, tilt: -6 }),
    hat("shapeless", [54, 82], 13, f, k),
    bottleArm.svg,
    bottle,
  ].join("");
  return { w: 150, h: 200, body: lean(f, a ? 14 : h ? -12 : 0, hip, upper) };
};

/** Long slicker, lantern in one hand, club in the other. Accent: the lantern's light. */
const yardBull: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [66, 120];
  const lantArm = arm([46, 60], fwd(f, 70), 28, fwd(f, 95), 24, 10, k, 5);
  const lp = lantArm.hand;
  const lantern = [
    line([lp, [lp[0], lp[1] + 6]], 1.6, k.ink),
    rect(lp[0] - 8, lp[1] + 6, 16, 22, k.ink),
    rect(lp[0] - 5, lp[1] + 10, 10, 13, k.spot),
    poly([[lp[0] - 9, lp[1] + 6], [lp[0], lp[1] + 1], [lp[0] + 9, lp[1] + 6]], k.ink),
  ].join("");
  const clubArm = a ? arm([84, 58], fwd(f, 210), 26, fwd(f, 160), 22, 10, k, 5) : arm([84, 58], -110, 26, -70, 22, 10, k, 5);
  const clubEnd = at(clubArm.hand, a ? fwd(f, 150) : -80, 34);
  const upper = [
    line([clubArm.hand, clubEnd], 7, k.ink),
    clubArm.svg,
    path(`M40 54 L 90 54 L 106 190 L 26 190 Z`, k.ink),
    cut([[66, 62], [62, 186]], k),
    cut([[48, 58], [40, 120]], k),
    cut([[82, 58], [92, 120]], k),
    rect(32, 112, 70, 4, k.ink),
    head([64, 36], 12, f, k),
    hat("peaked", [64, 36], 12, f, k),
    lantArm.svg,
    lantern,
  ].join("");
  const boots = ellipse([46, 196], 10, 4.5, k.ink) + ellipse([86, 196], 10, 4.5, k.ink) + rect(38, 186, 14, 10, k.ink) + rect(78, 186, 14, 10, k.ink);
  return { w: 130, h: 200, body: boots + lean(f, a ? 10 : h ? -12 : 0, hip, upper) };
};

/** Stooped under a bulging sack, hooked pole: a hump and a hook. Accent: a patch on the sack. */
const ragpicker: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [78, 130];
  const poleArm = arm([60, 84], fwd(f, 70), 24, fwd(f, a ? 20 : 60), 20, 9, k, 4.6);
  const pb = poleArm.hand;
  const poleAng = a ? fwd(f, 40) : -100;
  const top = at(pb, poleAng, a ? 80 : 74);
  const bottom = at(pb, poleAng + 180, a ? 30 : 46);
  const hook = path(`M${top[0]} ${top[1]} C ${top[0] + (a ? -18 : -16)} ${top[1] - (a ? -4 : 14)} ${top[0] - 24} ${top[1] + 8} ${top[0] - 12} ${top[1] + 16}`, "none", ` stroke="${k.ink}" stroke-width="4" stroke-linecap="round"`);
  const upper = [
    line([bottom, top], 4, k.ink),
    hook,
    ellipse([110, 70], 36, 42, k.ink),
    cut([[90, 44], [104, 60], [96, 84]], k),
    cut([[122, 40], [128, 70]], k),
    rect(110, 74, 14, 12, k.spot, ` transform="rotate(12 117 80)"`),
    poly([[56, 80], [94, 66], [104, 134], [52, 136]], k.ink),
    cut([[70, 84], [66, 130]], k),
    head([50, 74], 11, f, k, { tilt: -14 }),
    hat("shapeless", [50, 74], 11, f, k),
    poleArm.svg,
  ].join("");
  return { w: 150, h: 200, body: legs(hip, [[56, 200], [98, 200]], 9, f, k) + lean(f, a ? 12 : h ? -10 : 4, hip, upper) };
};

/** Tall, white-gloved, a tray of papers held toward a hearth. Accent: one burning page. */
const butler: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [64, 116];
  const trayArm = arm([54, 56], fwd(f, 30), 26, fwd(f, a ? -10 : 0), 26, 7, k, 5);
  const t = trayArm.hand;
  const tilt = a ? -16 : 0;
  const tray = rot(f * tilt, t, [
    rect(t[0] - 30, t[1] - 3, 34, 3, k.ink),
    rect(t[0] - 26, t[1] - 9, 22, 6, k.paper, ` stroke="${k.ink}" stroke-width="1"`),
    poly([[t[0] - 26, t[1] - 9], [t[0] - 30, t[1] - 18], [t[0] - 22, t[1] - 12], [t[0] - 20, t[1] - 20], [t[0] - 16, t[1] - 9]], k.spot),
  ].join(""));
  const back = arm([74, 56], h ? -120 : 95, 28, h ? -90 : 85, 24, 7, k, 5);
  const upper = [
    back.svg,
    poly([[48, 50], [80, 50], [82, 112], [94, 160], [80, 132], [70, 118], [48, 118]], k.ink),
    poly([[54, 52], [64, 52], [62, 96]], k.paper),
    line([[58, 54], [60, 58]], 3, k.ink),
    cut([[66, 54], [66, 116]], k),
    head([62, 32], 10.5, f, k),
    hat("slick", [62, 32], 10.5, f, k),
    trayArm.svg,
    tray,
  ].join("");
  return { w: 130, h: 200, body: legs(hip, [[52, 200], [76, 200]], 8, f, k) + lean(f, a ? 12 : h ? -12 : 2, hip, upper) };
};

/** The Ragman's runner in Sorkin's back room (encounter v2, 2026-12-04): a Pickpocket's build with the message he carries. */
const runner: Figure = (pose, k) => {
  const b = pickpocket(pose, k);
  return { ...b, body: b.body + rect(96, 150, 14, 9, k.paper, ` stroke="${k.ink}" stroke-width="1" transform="rotate(12 103 154)"`) };
};

/** A gaunt, bareheaded man in a coat too big, shoving, a debt tag round his neck (story §10: Debtor). Accent: the tag. */
const debtor: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [66, 120];
  const reach = (y: number, d: number) => arm([62, y], fwd(f, a ? 0 : 25), 28, fwd(f, a ? -5 : 10), 24, 7, k, 5.4 + d);
  const upper = [
    reach(66, 0).svg,
    path(`M46 58 L 86 58 L 94 170 L 74 160 L 56 172 L 38 162 Z`, k.ink),
    cut([[60, 62], [54, 160]], k),
    line([[56, 60], [52, 86]], 1, k.paper),
    line([[62, 60], [52, 86]], 1, k.paper),
    rect(44, 84, 16, 11, k.spot, ` stroke="${k.ink}" stroke-width="1" transform="rotate(-8 52 90)"`),
    head([62, 42], 11, f, k, { tilt: -8, mouth: "open" }),
    path(`M54 34 Q 62 28 72 34`, "none", ` stroke="${k.paper}" stroke-width="${S}"`),
    reach(74, 0.2).svg,
  ].join("");
  return { w: 130, h: 200, body: legs(hip, [[48, 200], [84, 200]], 8, f, k) + lean(f, a ? 22 : h ? -14 : 10, hip, upper) };
};

/** Big Sal, loan shark: huge, camel coat over his shoulders. Accent: his tie. */
const bigSal: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [84, 128];
  const fist = a ? arm([56, 74], fwd(f, 10), 30, fwd(f, 0), 22, 15, k, 8) : arm([56, 74], fwd(f, 70), 26, fwd(f, 140), 20, 15, k, 8);
  const upper = [
    path(`M40 130 C 30 96 44 66 84 64 C 124 66 138 96 128 130 Z`, k.ink),
    poly([[76, 66], [92, 66], [88, 104]], k.paper),
    poly([[82, 70], [88, 70], [90, 98], [85, 104], [80, 98]], k.spot),
    path(`M28 176 L 36 76 C 44 56 124 56 132 76 L 142 178 L 118 168 L 116 96 L 110 168 L 56 168 L 52 96 L 50 168 Z`, k.paper, ` stroke="${k.ink}" stroke-width="2.4"`),
    cut([[84, 66], [84, 166]], { ...k, paper: k.ink }, 1.4),
    head([84, 44], 16, f, k, { mouth: a ? "open" : undefined }),
    hat("fedora", [84, 44], 16, f, k),
    fist.svg,
  ].join("");
  return { w: 170, h: 200, body: legs(hip, [[60, 200], [110, 200]], 16, f, k, 1.3) + lean(f, a ? 10 : h ? -8 : 0, hip, upper) };
};

/** The Peacoat: a laughing sailor half again Augie's height. Accent: his watch cap. */
const peacoat: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [78, 118];
  const left = a ? arm([48, 56], fwd(f, 0), 32, fwd(f, -10), 26, 14, k, 8) : arm([48, 56], fwd(f, 75), 32, fwd(f, 110), 26, 14, k, 8);
  const right = a ? arm([108, 56], fwd(f, 20), 34, fwd(f, 10), 26, 14, k, 8) : arm([108, 56], 100, 32, 75, 26, 14, k, 8);
  const upper = [
    right.svg,
    poly([[42, 50], [114, 50], [110, 124], [46, 124]], k.ink),
    ...[62, 74].flatMap((x) => [70, 86, 102].map((y) => circle([x, y], 2.6, k.paper))),
    poly([[54, 50], [78, 50], [66, 76]], k.ink, ` stroke="${k.paper}" stroke-width="${S}"`),
    poly([[78, 50], [100, 50], [88, 74]], k.ink, ` stroke="${k.paper}" stroke-width="${S}"`),
    head([76, 30], 14, f, k, { mouth: "laugh", tilt: h ? 12 : -18 }),
    hat("watch", [76, 30], 14, f, k, k.spot),
    left.svg,
  ].join("");
  const bells = poly([[50, 118], [76, 118], [74, 196], [42, 196]], k.ink) + poly([[80, 118], [108, 118], [116, 196], [84, 196]], k.ink) + cut([[78, 124], [78, 150]], k);
  return { w: 160, h: 200, body: bells + lean(f, a ? 12 : h ? -12 : -4, hip, upper) };
};

/** The Professor: frail, in a mortarboard and moth-eaten gown, pointer raised. Accent: the tassel. */
const professor: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [64, 120];
  const ptrArm = a ? arm([50, 62], fwd(f, 30), 24, fwd(f, 10), 22, 6, k, 3.6) : arm([50, 62], -150, 22, -110, 22, 6, k, 3.6);
  const ptrEnd = at(ptrArm.hand, a ? fwd(f, 0) : -120, 52);
  const upper = [
    line([ptrArm.hand, ptrEnd], 2.4, k.ink),
    path(`M44 58 C 52 50 76 50 84 58 L 98 182 L 86 172 L 78 184 L 66 172 L 56 186 L 44 174 L 32 184 Z`, k.ink),
    circle([58, 110], 3.4, k.paper),
    circle([76, 140], 2.6, k.paper),
    circle([54, 160], 3, k.paper),
    circle([84, 92], 2.2, k.paper),
    cut([[64, 62], [62, 170]], k),
    arm([76, 62], 95, 24, 120, 20, 6, k, 3.6).svg,
    head([60, 42], 10.5, f, k, { specs: true, mouth: a ? "open" : undefined, tilt: 6 }),
    hat("mortar", [60, 42], 10.5, f, k, k.spot),
    ptrArm.svg,
  ].join("");
  const feet = ellipse([52, 197], 7, 3, k.ink) + ellipse([76, 197], 7, 3, k.ink);
  return { w: 130, h: 200, body: feet + lean(f, a ? 10 : h ? -12 : 6, hip, upper) };
};

/** The Ragman: a coat of fifty coats, wider than tall, a ledger chained to his wrist. Accent: the ledger. */
const ragman: Figure = (pose, k) => {
  const f: Face = -1;
  const p = pose;
  const hooked = p === "attack1";
  const ledgerUp = p === "attack2";
  const h = p === "hit";
  const hip: Pt = [120, 150];
  const poleArm = arm([78, 92], fwd(f, hooked ? 10 : 60), 32, fwd(f, hooked ? -10 : 90), 26, 14, k, 7);
  const pb = poleArm.hand;
  const pa = hooked ? fwd(f, 20) : -96;
  const ptop = at(pb, pa, 96);
  const pbot = at(pb, pa + 180, hooked ? 20 : 40);
  const hook = path(`M${ptop[0]} ${ptop[1]} c -16 -10 -28 6 -14 18`, "none", ` stroke="${k.ink}" stroke-width="5" stroke-linecap="round"`);
  const ledgerArm = ledgerUp ? arm([160, 86], -70, 32, -100, 28, 14, k, 7) : arm([160, 92], 70, 30, 100, 26, 14, k, 7);
  const lh = ledgerArm.hand;
  const book: Pt = ledgerUp ? [lh[0] - 4, lh[1] - 24] : [lh[0] + 8, lh[1] + 26];
  const chain = line([lh, book], 1.6, k.ink) + [0.25, 0.5, 0.75].map((t) => circle([lh[0] + (book[0] - lh[0]) * t, lh[1] + (book[1] - lh[1]) * t], 2.2, "none", ` stroke="${k.ink}" stroke-width="1.4"`)).join("");
  const ledger = rect(book[0] - 12, book[1] - 9, 24, 18, k.spot, ` stroke="${k.ink}" stroke-width="2.2"`) + line([[book[0] - 9, book[1] - 4], [book[0] + 9, book[1] - 4]], 1.2, k.ink);
  const coats = [
    path(`M14 200 C 10 140 30 84 70 70 C 100 58 150 58 180 70 C 218 86 236 140 230 200 Z`, k.ink),
    path(`M36 200 L 52 118 L 74 196 Z`, k.ink, ` stroke="${k.paper}" stroke-width="${S}"`),
    path(`M88 200 L 104 112 L 126 198 Z`, k.ink, ` stroke="${k.paper}" stroke-width="${S}"`),
    path(`M150 200 L 170 120 L 196 196 Z`, k.ink, ` stroke="${k.paper}" stroke-width="${S}"`),
    cut([[60, 86], [40, 150]], k),
    cut([[118, 74], [112, 120], [132, 160]], k),
    cut([[190, 92], [212, 150]], k),
    cut([[80, 140], [96, 176]], k),
    cut([[160, 140], [150, 180]], k),
    line([[32, 140], [20, 186]], 9, k.ink),
    line([[214, 132], [228, 186]], 9, k.ink),
    poly([[96, 66], [116, 54], [138, 56], [158, 70]], k.ink, ` stroke="${k.paper}" stroke-width="${S}"`),
  ].join("");
  const upper = [
    line([pbot, ptop], 5, k.ink),
    hook,
    coats,
    head([118, 46], 13, f, k, { tilt: -8, mouth: hooked || ledgerUp ? "open" : undefined }),
    hat("topper", [118, 46], 13, f, k),
    poleArm.svg,
    ledgerArm.svg,
    chain,
    ledger,
  ].join("");
  if (p === "defeat") {
    return { w: 250, h: 200, body: [path(`M10 200 C 20 160 60 140 120 142 C 180 140 228 160 240 200 Z`, k.ink), cut([[50, 186], [80, 160]], k), cut([[150, 160], [190, 186]], k), rot(-60, [70, 176], head([70, 176], 13, f, k)), rect(170, 176, 24, 18, k.spot, ` stroke="${k.ink}" stroke-width="2.2"`)].join("") };
  }
  return { w: 250, h: 200, body: lean(f, hooked ? 8 : h ? -8 : 0, hip, upper) };
};

/** Chorister (Act 3): white surplice, open mouth, hymnal high: a pale column. Accent: the sigil on the hymnal. */
const chorister: Figure = (pose, k) => {
  const f: Face = -1;
  const a = isAttack(pose);
  const h = pose === "hit";
  const hip: Pt = [62, 120];
  const bookArm = a ? arm([52, 64], fwd(f, 10), 26, fwd(f, 0), 22, 7, k) : arm([52, 64], -140, 24, -100, 24, 7, k);
  const b = bookArm.hand;
  const book = rect(b[0] - 13, b[1] - 18, 22, 16, k.ink) + circle([b[0] - 2, b[1] - 10], 3.4, k.spot);
  const upper = [
    path(`M42 60 C 50 50 76 50 84 60 L 92 170 L 34 170 Z`, k.paper, ` stroke="${k.ink}" stroke-width="2.6"`),
    cut([[62, 62], [60, 168]], { ...k, paper: k.ink }, 1.2),
    cut([[48, 120], [76, 120]], { ...k, paper: k.ink }, 1.2),
    poly([[54, 56], [70, 56], [62, 66]], k.ink),
    head([62, 40], 11, f, k, { mouth: "open", tilt: -14 }),
    hat("slick", [62, 40], 11, f, k),
    bookArm.svg,
    book,
  ].join("");
  const cassock = rect(38, 168, 50, 32, k.ink);
  return { w: 120, h: 200, body: cassock + lean(f, a ? 10 : h ? -12 : 0, hip, upper) };
};

// ---------------------------------------------------------------------------
// Acts 2 and 3 (yard-acts, 2026-12-06): drawn until their art is on disk, from one build each told apart by its hat,
// its head, its width, its coat and the thing in its hand (tools/art/acts.ts ACT_FIGURES gives the looks). The painted
// art covers every one of them; these keep a figure on screen without it.

type Prop = "crate" | "gun" | "shovel" | "sign" | "club" | "pad" | "fists" | "ledger" | "trowel" | "envelope" | "pole" | "mask" | "none" | "candle" | "claws" | "glass" | "gavel" | "fan" | "quill" | "sash";
type Build = { readonly hat: Hat | null; readonly prop: Prop; readonly wide: number; readonly coat: boolean; readonly head?: Parameters<typeof head>[4]; readonly tall?: number; readonly spot?: "hat" | "chest" | "prop" };

function propOf(kind: Prop, h: Pt, k: Inks): string {
  const [x, y] = h;
  switch (kind) {
    case "crate":
      return rect(x - 22, y - 30, 30, 26, k.paper, ` stroke="${k.ink}" stroke-width="2.4"`) + line([[x - 22, y - 17], [x + 8, y - 17]], 2, k.ink);
    case "gun":
      return rect(x - 30, y - 5, 34, 7, k.ink) + circle([x - 14, y + 6], 6, k.ink, ` stroke="${k.paper}" stroke-width="1.4"`);
    case "shovel":
      return line([[x, y], [x - 6, y + 56]], 3, k.ink) + poly([[x - 14, y + 54], [x + 2, y + 54], [x - 6, y + 72]], k.ink);
    case "sign":
      return line([[x, y], [x, y - 50]], 3, k.ink) + rect(x - 20, y - 74, 40, 26, k.paper, ` stroke="${k.ink}" stroke-width="2"`);
    case "club":
      return line([[x, y], [x - 26, y - 22]], 6, k.ink);
    case "pad":
      return rect(x - 10, y - 16, 14, 18, k.paper, ` stroke="${k.ink}" stroke-width="1.6"`);
    case "fists":
      return circle([x, y], 7, k.ink);
    case "ledger":
      return rect(x - 18, y - 22, 22, 28, k.ink, ` stroke="${k.paper}" stroke-width="1.6"`);
    case "trowel":
      return poly([[x, y], [x - 20, y - 6], [x - 4, y - 14]], k.paper, ` stroke="${k.ink}" stroke-width="1.6"`);
    case "envelope":
      return rect(x - 14, y - 8, 18, 12, k.paper, ` stroke="${k.ink}" stroke-width="1.4"`) + poly([[x - 14, y - 8], [x - 5, y - 1], [x + 4, y - 8]], "none", ` stroke="${k.ink}" stroke-width="1.2"`);
    case "pole":
      return line([[x, y + 20], [x, y - 70]], 3, k.ink) + circle([x, y - 72], 4, k.paper);
    case "mask":
      return ellipse([x - 4, y - 8], 8, 10, k.paper, ` stroke="${k.ink}" stroke-width="1.4"`);
    case "candle":
      return rect(x - 3, y - 18, 6, 18, k.paper) + path(`M${x} ${y - 30} q 4 6 0 10 q -4 -4 0 -10 z`, k.paper);
    case "claws":
      return [-6, 0, 6].map((d) => line([[x + d, y], [x + d - 8, y + 12]], 2.2, k.paper)).join("");
    case "glass":
      return poly([[x - 6, y - 14], [x + 6, y - 14], [x + 2, y], [x - 2, y]], k.paper, ` stroke="${k.ink}" stroke-width="1.2"`);
    case "gavel":
      return line([[x, y], [x - 14, y - 18]], 3, k.ink) + rect(x - 22, y - 26, 16, 9, k.ink);
    case "fan":
      return path(`M${x} ${y} l -18 -16 q 10 -8 20 -2 z`, k.paper, ` stroke="${k.ink}" stroke-width="1.4"`);
    case "quill":
      return line([[x, y], [x - 10, y - 24]], 2, k.paper);
    case "sash":
    case "none":
      return "";
  }
}

function townsman(b: Build): Figure {
  return (pose, k) => {
    const f: Face = -1;
    const a = isAttack(pose);
    const h = pose === "hit";
    const down = pose === "defeat";
    const t = b.tall ?? 1;
    const w = b.wide;
    const top = 200 - 140 * t;
    const hip: Pt = [70, top + 64 * t];
    const shoulderY = top + 8;
    const reach = arm([70 - 22 * w, shoulderY], fwd(f, a ? (pose === "attack2" ? -20 : 8) : 70), 26, fwd(f, a ? 0 : -90), 24, 9 * w, k, 5);
    const back = arm([70 + 22 * w, shoulderY], fwd(f, h ? -70 : 100), 26, fwd(f, h ? -120 : 80), 24, 9 * w, k, 5);
    const coatBottom = b.coat ? hip[1] + 30 : hip[1] + 4;
    const spot = b.spot ?? "chest";
    const upper = [
      back.svg,
      poly([[70 - 24 * w, shoulderY - 4], [70 + 24 * w, shoulderY - 4], [70 + 20 * w + (b.coat ? 6 : 0), coatBottom], [70 - 20 * w - (b.coat ? 6 : 0), coatBottom]], k.ink),
      cut([[70, shoulderY], [70, coatBottom - 6]], k),
      spot === "chest" ? circle([70 - 8 * w, shoulderY + 14], 3.2, k.spot) : "",
      head([70, shoulderY - 18], 12, f, k, { ...b.head, ...(h ? { mouth: "open", tilt: 16 } : {}) }),
      b.hat === null ? "" : hat(b.hat, [70, shoulderY - 18], 12, f, k, spot === "hat" ? k.spot : undefined),
      reach.svg,
      propOf(b.prop, reach.hand, spot === "prop" ? { ...k, paper: k.spot } : k),
    ].join("");
    const feet: readonly [Pt, Pt] = a ? [[40, 200], [104, 200]] : [[52, 200], [90, 200]];
    const body = legs(hip, feet, 11 * w, f, k) + lean(f, a ? 14 : h ? -14 : down ? -30 : 0, hip, upper);
    return { w: 140, h: 200, body };
  };
}

const ACT_BUILDS: Readonly<Record<string, Build>> = {
  bootlegger: { hat: "flat", prop: "crate", wide: 1.15, coat: false },
  torpedo: { hat: "fedora", prop: "gun", wide: 0.9, coat: false, spot: "hat" },
  sandhog: { hat: "watch", prop: "shovel", wide: 1.2, coat: false, head: { beard: true } },
  picket_captain: { hat: "newsboy", prop: "sign", wide: 1, coat: true },
  flatfoot: { hat: "peaked", prop: "club", wide: 1.1, coat: true },
  precinct_dick: { hat: "crushed", prop: "pad", wide: 1, coat: true, spot: "prop" },
  bouncer: { hat: null, prop: "fists", wide: 1.4, coat: false },
  bookkeeper: { hat: null, prop: "ledger", wide: 0.85, coat: false, head: { specs: true } },
  coyle: { hat: "topper", prop: "envelope", wide: 1.05, coat: true, spot: "hat" },
  gus: { hat: "flat", prop: "trowel", wide: 1.35, coat: false, head: { beard: true } },
  benny_lusk: { hat: "peaked", prop: "envelope", wide: 1.3, coat: false, spot: "prop" },
  dunne: { hat: "fedora", prop: "fists", wide: 1.25, coat: true, tall: 1.08 },
  lamplighter: { hat: "topper", prop: "pole", wide: 0.95, coat: true, spot: "prop" },
  masked_guest: { hat: null, prop: "glass", wide: 0.95, coat: true, head: { mask: true } },
  usher: { hat: "peaked", prop: "candle", wide: 1.1, coat: true },
  hollow_man: { hat: "shapeless", prop: "none", wide: 0.8, coat: true, tall: 1.1 },
  guest_from_below: { hat: "hood", prop: "claws", wide: 1, coat: true },
  pale_crawler: { hat: "hood", prop: "claws", wide: 1.3, coat: false, tall: 0.7 },
  ashworth: { hat: "topper", prop: "quill", wide: 1.1, coat: true, head: { specs: true } },
  vail: { hat: "cloche", prop: "fan", wide: 0.9, coat: true },
  penhallow: { hat: "mortar", prop: "pad", wide: 0.95, coat: true, head: { beard: true } },
  hale: { hat: null, prop: "gavel", wide: 1.15, coat: true, tall: 1.05 },
  // Act 2's (Her Mark 4b): the deep shift with his pick, the company diver in his dress and helmet. Act 2's Hale and
  // Pale Crawler, Act 3's Graves and Ashworth's Reflection are drawn as the kinds whose art they wear (catalog.ts ART_OF),
  // below. Hale's Shadow went with Act 3's old boss (Her Mark 4c, C10).
  deep_shift: { hat: "watch", prop: "shovel", wide: 1.05, coat: false, tall: 1.02, spot: "hat" },
  diver: { hat: "hood", prop: "fists", wide: 1.45, coat: false, tall: 1.06 },
};

// ---------------------------------------------------------------------------
// Augie (story §2): tall and badly stooped, long arms, big raw hands with the
// left knuckles taped, a crushed fedora, an overcoat a size too big worn open,
// one mismatched button. Faces screen-right. No colour.

const augie: Figure = (pose, k) => {
  const f: Face = 1;
  const p = pose;
  const crouch = p === "lens" || p === "key";
  const hurt = p === "hurt";
  const hip: Pt = [60, crouch ? 136 : 116];
  const tilt = p === "boot" ? 16 : p === "force" ? 30 : p === "lips" ? 14 : crouch ? 34 : p === "book" ? 10 : p === "drink" ? -10 : hurt ? 40 : 8;
  const R = 11;
  const headC: Pt = [62, 40];
  // Arms: the near (left) arm carries the taped knuckles; the right throws the boot.
  let right: { readonly svg: string; readonly hand: Pt };
  let left: { readonly svg: string; readonly hand: Pt };
  let prop = "";
  switch (p) {
    case "boot":
      right = arm([66, 62], fwd(f, 5), 32, fwd(f, 0), 30, 9, k, 6);
      left = arm([56, 62], fwd(f, 60), 22, fwd(f, -60), 22, 9, k, 5.5);
      break;
    case "force":
      // His shoulder driven into a door (the maintainer's ruling 4, 2026-12-04): the near arm tucked, the far one braced.
      right = arm([66, 62], fwd(f, 100), 20, fwd(f, 10), 22, 9, k, 5.5);
      left = arm([56, 62], fwd(f, 30), 30, fwd(f, 20), 26, 9, k, 5.5);
      break;
    case "lens":
      left = arm([60, 62], fwd(f, 75), 30, fwd(f, 60), 26, 9, k, 5);
      right = arm([64, 62], fwd(f, 80), 28, fwd(f, 100), 24, 9, k, 5);
      prop = line([left.hand, at(left.hand, -80, 10)], 1.8, k.paper) + path(`M${left.hand[0]} ${left.hand[1] - 18} q 4 6 0 9 q -4 -3 0 -9 z`, k.paper);
      break;
    case "lips":
      right = arm([66, 62], fwd(f, 40), 26, fwd(f, -20), 24, 9, k, 5.5);
      left = arm([56, 62], 95, 30, 85, 26, 9, k, 5.5);
      break;
    case "key":
      right = arm([66, 62], fwd(f, 40), 28, fwd(f, 20), 24, 9, k, 5);
      left = arm([58, 62], fwd(f, 60), 28, fwd(f, 10), 22, 9, k, 5);
      prop = line([right.hand, at(right.hand, fwd(f, 0), 14)], 1.6, k.paper);
      break;
    case "book":
      right = arm([66, 62], fwd(f, 70), 26, fwd(f, -40), 22, 9, k, 5);
      left = arm([56, 62], fwd(f, 80), 26, fwd(f, -30), 22, 9, k, 5);
      prop = rect(right.hand[0] - 6, right.hand[1] - 16, 15, 20, k.paper, ` stroke="${k.ink}" stroke-width="2" transform="rotate(-14 ${right.hand[0]} ${right.hand[1]})"`) + line([[right.hand[0] - 6, right.hand[1] - 8], [right.hand[0] + 9, right.hand[1] - 10]], 1.4, k.ink);
      break;
    case "look":
      // Standing, watching across the room (art top-up 3): the near hand at his chin, the far one in his coat pocket.
      right = arm([66, 62], fwd(f, 80), 26, fwd(f, -105), 22, 9, k, 5.5);
      left = arm([56, 62], fwd(f, 95), 30, fwd(f, 80), 18, 9, k, 5.5);
      break;
    case "drink":
      right = arm([66, 62], -40, 24, fwd(f, 200), 22, 9, k, 5.5);
      left = arm([56, 62], 95, 30, 85, 26, 9, k, 5.5);
      prop = rect(right.hand[0] - 2, right.hand[1] - 16, 9, 16, k.ink, ` stroke="${k.paper}" stroke-width="1.4" transform="rotate(-50 ${right.hand[0]} ${right.hand[1]})"`);
      break;
    case "hurt":
      right = arm([66, 62], fwd(f, 120), 22, fwd(f, 200), 22, 9, k, 5.5);
      left = arm([56, 62], fwd(f, 100), 28, fwd(f, 80), 26, 9, k, 5.5);
      break;
    default:
      // idle: cupping a match at his chin
      right = arm([66, 62], fwd(f, 70), 26, fwd(f, -100), 24, 9, k, 5.5);
      left = arm([56, 62], fwd(f, 80), 26, fwd(f, -95), 22, 9, k, 5.5);
      prop = path(`M${right.hand[0] + 2} ${right.hand[1] - 12} q 4 6 0 9 q -4 -3 0 -9 z`, k.paper);
  }
  const tape = line([[left.hand[0] - 4, left.hand[1] - 1], [left.hand[0] + 4, left.hand[1] + 1]], 2.6, k.ink);
  const upper = [
    left.svg,
    tape,
    poly([[44, 54], [84, 54], [94, 164], [70, 158], [62, 168], [32, 164]], k.ink),
    poly([[62, 56], [74, 56], [70, 118], [64, 118]], k.paper),
    poly([[66, 58], [70, 58], [72, 96], [68, 102], [65, 96]], k.ink),
    poly([[58, 54], [66, 56], [62, 100], [56, 150]], k.ink, ` stroke="${k.paper}" stroke-width="${S}"`),
    poly([[76, 54], [86, 58], [90, 150], [72, 118]], k.ink, ` stroke="${k.paper}" stroke-width="${S}"`),
    circle([80, 96], 2.4, k.paper),
    head(headC, R, f, k, { tilt: p === "drink" ? -24 : hurt ? 20 : 0 }),
    hat("crushed", headC, R, f, k),
    right.svg,
    prop,
  ].join("");
  const feet: readonly [Pt, Pt] = p === "boot" || p === "force" ? [[40, 200], [96, 200]] : crouch ? [[44, 200], [92, 200]] : [[46, 200], [80, 200]];
  return { w: 130, h: 200, body: legs(hip, feet, 10, f, k) + lean(f, tilt, hip, upper) };
};

// ---------------------------------------------------------------------------

const OWN_FIGURES: Readonly<Record<string, Figure>> = {
  augie,
  sewer_rat: sewerRat,
  pickpocket,
  runner,
  mugger,
  goon,
  nightbird,
  mack,
  jungle_buzzard: jungleBuzzard,
  yard_bull: yardBull,
  ragpicker,
  butler,
  debtor,
  big_sal: bigSal,
  peacoat,
  professor,
  ragman,
  chorister,
  ...Object.fromEntries(Object.entries(ACT_BUILDS).map(([id, b]) => [id, townsman(b)])),
};

/** Whose drawing a kind painted as another's has: that one's, who may borrow it in turn (Haig is Royce, and Royce the Flatfoot). */
const drawnAs = (id: string): string => (id in OWN_FIGURES || ART_OF[id] === undefined ? id : drawnAs(ART_OF[id]!));

/** Every drawn figure: each kind's own, and a kind painted as another's drawn as that one (catalog.ts ART_OF). */
const FIGURES: Readonly<Record<string, Figure>> = {
  ...OWN_FIGURES,
  ...Object.fromEntries(Object.entries(ART_OF).map(([id, art]) => [id, OWN_FIGURES[drawnAs(art)]!])),
};

/** Every character id with its own drawing. A test fails when content has an enemy missing here. */
export const DRAWN_CHARACTERS: readonly string[] = Object.keys(FIGURES);

/** A stand-in for any character not drawn yet: a hatted figure whose height and width come from its role. */
const byRole: (role: string) => Figure = (role) => (pose, k) => {
  const wide = role === "boss" || role === "elite" ? 1.3 : role === "swarm" ? 1.6 : 1;
  const base = goon(pose, k);
  return { w: base.w * wide, h: base.h, body: `<g transform="scale(${wide} 1)">${base.body}</g>` };
};

/** A character drawn in code, as SVG text, in the act's spot. */
export function figureSvg(id: string, role: string, pose: string, act: number): string {
  const fig = FIGURES[id] ?? byRole(role);
  const d = fig(pose as Pose, inksFor(act));
  return svgDoc(d.w, d.h, d.body);
}
