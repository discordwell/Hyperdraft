// What the slice draws in code where the art run has no picture (T7 r1, the look unit, 2026-12-14; brought to the kept
// look `vigil` by T7 r5's look unit, 2026-12-20, LN518, LN527: no flat picture is painted, the finals are the look's own
// renders): every figure, plate and picture with no final, in the stand-in inks of the skin (skin.tsx `FIGURE_INKS`),
// the same for a key and pose every time.
//
// - A figure is its party's silhouette and prop (packet-vigil.md section 5, the glance table of the twelve plain
//   parties; the bible's `parties` glance), drawn as a dark silhouette: a near-black line round dark dyes, the shade side
//   one flat shape of a deeper dye, faces and hands a dim cold skin, and a thin rim of the war's rose along its back edge
//   (`figureSvg`). Foes face screen-left, Scuff screen-right. Each has its idle, attack and hit; a boss adds contact (its
//   second blow) and defeat. No cue of another game's design (LN266, LN281, the packet's "Belongs to one work"): the
//   knights carry no round shoulder plates, back unit, skull, eagle, wing or heraldry; no party carries a skull as an
//   ornament; what a figure holds is a weapon of its kind (LN520: the Attendants a staff with a lit blade).
// - A plate is its act's place over the dark ground; a picture is the act's place with Scuff in it; the intro's zine and
//   road are pages of the zine; a card is its trick; a board part is its part; the map is the zine's dark double page
//   (B5.27-run-page; packet section 7).
//
// `standIn(art, pose)` returns an SVG with a view box and no size: art.tsx sizes it for the stage or the page.

import { hashId } from "../../../packages/shell/src/art/seed.ts";
import { gods, story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import type { PartyId, StandIn } from "./shape.tsx";
import { FIGURE_INKS as P } from "./skin.tsx";
import { symbols } from "./skin/signs.ts";

// ---- the kit --------------------------------------------------------------------------------------------------------

/** A figure's poses: the three every figure has, and a boss's two more. */
export const FIGURE_POSES = ["idle", "attack", "hit"] as const;
export const BOSS_POSES = ["idle", "attack", "contact", "hit", "defeat"] as const;
export type Pose = (typeof BOSS_POSES)[number];
const isPose = (p: string): p is Pose => (BOSS_POSES as readonly string[]).includes(p);

const n = (v: number): string => String(Math.round(v * 100) / 100);
const K = P.key;
/** The key line's weight in a figure's units (a figure stands about 200 units tall). */
const LW = 3.4;

const pts = (xs: readonly (readonly [number, number])[]): string => xs.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
const poly = (xs: readonly (readonly [number, number])[], fill: string, w = LW): string => `<polygon points="${pts(xs)}" fill="${fill}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round"/>`;
const path = (d: string, fill: string, w = LW, extra = ""): string => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
const circle = (cx: number, cy: number, r: number, fill: string, w = LW): string => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" stroke="${K}" stroke-width="${w}"/>`;
const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, w = LW): string => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${K}" stroke-width="${w}"/>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, lw = LW, r = 0): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}" stroke="${K}" stroke-width="${lw}" stroke-linejoin="round"/>`;
/** A flat area with no line round it (a shade, a light). */
const flat = (xs: readonly (readonly [number, number])[], fill: string): string => `<polygon points="${pts(xs)}" fill="${fill}"/>`;
/** A limb or a pole: the key line round a thick stroke of its ink. */
function limb(xs: readonly (readonly [number, number])[], ink: string, w: number): string {
  const d = `M${xs.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}`;
  return `<path d="${d}" fill="none" stroke="${K}" stroke-width="${n(w + 2 * LW)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${ink}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const stroke = (d: string, ink: string, w: number): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rot = (a: number, x: number, y: number, body: string): string => (a === 0 ? body : `<g transform="rotate(${n(a)} ${n(x)} ${n(y)})">${body}</g>`);
const at = (x: number, y: number, a: number, body: string, s = 1): string => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})${s === 1 ? "" : ` scale(${n(s)})`}">${body}</g>`;
const DEG = Math.PI / 180;
/** The point `len` from (x, y) along an arm at angle `a` (0 hangs down, 90 reaches forward, 180 up), for a figure facing `face` (-1 left, 1 right). */
const reach = (x: number, y: number, a: number, len: number, face: -1 | 1): readonly [number, number] => [x + face * Math.sin(a * DEG) * len, y + Math.cos(a * DEG) * len];

/** A drawing in a view box, standing on its bottom edge: art.tsx gives it its size. */
/**
 * A figure's drawing: its body over a copy of itself in the war's rose, a little toward its back (`face` is the way it
 * faces: -1 screen-left, a foe; 1 screen-right, Scuff), so a thin rim of the light behind it runs along its back edge
 * (packet section 1: "on every figure a thin rose rim along its back edge").
 */
const RIM = 2.4;
const figureSvg = (w: number, body: string, face: -1 | 1 = -1): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 240" preserveAspectRatio="xMidYMax meet"><style>.rim *{fill:${P.rose};stroke:${P.rose}}</style><g class="rim" transform="translate(${n(-face * RIM)} ${n(-RIM * 0.4)})">${body}</g>${body}</svg>`;
const pictureSvg = (w: number, h: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

// ---- a person ---------------------------------------------------------------------------------------------------------

/** Where a person's parts are, for the party's own drawing over them. */
type Frame = {
  readonly fx: number;
  readonly fy: number;
  readonly h: number;
  readonly face: -1 | 1;
  readonly pose: Pose;
  /** The head's centre and radius. */
  readonly head: readonly [number, number];
  readonly hr: number;
  readonly hip: readonly [number, number];
  readonly shoulder: number;
  /** Each hand, and its arm's angle. */
  readonly front: readonly [number, number];
  readonly frontA: number;
  readonly back: readonly [number, number];
  readonly backA: number;
};

type Person = {
  /** Height to the crown of the head, in units (Scuff's would be about 170). */
  readonly h: number;
  /** Half the shoulders' width and half the hem's, as shares of `h`. */
  readonly wide: number;
  readonly hem: number;
  /** The hem's height above the ground, as a share of `h` (0 for a robe to the ground). */
  readonly hemAt: number;
  readonly coat: string;
  readonly shade: string;
  readonly legs: string;
  readonly feet: string;
  /** The face's and the hands' ink: paper, silver for the metal dead, green for a brute. */
  readonly skin: string;
  readonly hands?: string;
  /** The head as its party draws it, over the plain head (or in its place). */
  readonly head?: (f: Frame) => string;
  /** Instead of the plain head. */
  readonly ownHead?: boolean;
  /** What each hand holds, drawn with the hand. */
  readonly holdFront?: (f: Frame) => string;
  readonly holdBack?: (f: Frame) => string;
  /** Drawn over the coat (a sack, a bib, buttons, a crack). */
  readonly over?: (f: Frame) => string;
  /** Drawn behind everything (a cart, a shrine on the back). */
  readonly under?: (f: Frame) => string;
  /** Leans from the feet, all in one piece (the Unbending). */
  readonly stiff?: boolean;
  /** How the arms stand in each pose, if not as most people's. */
  readonly arms?: Partial<Record<Pose, readonly [number, number]>>;
  /** Feet's own drawing in place of boots (hooves, wheels, a board). */
  readonly feetDraw?: (f: Frame, front: readonly [number, number], back: readonly [number, number]) => string;
};

/** How a body stands in each pose: lean (degrees, - toward the foe), the front and back arm's angle, the stride. */
const STANCE: Readonly<Record<Pose, { readonly lean: number; readonly front: number; readonly back: number; readonly stride: number }>> = {
  idle: { lean: 0, front: 28, back: -12, stride: 7 },
  attack: { lean: -13, front: 92, back: -38, stride: 22 },
  hit: { lean: 12, front: -36, back: -78, stride: -9 },
  contact: { lean: -19, front: 150, back: 120, stride: 26 },
  defeat: { lean: 0, front: 10, back: 10, stride: 0 },
};

/** A person facing `face`, feet at (fx, 236), in `pose`. A defeat lies them on their back. */
function person(p: Person, pose: Pose, fx: number, face: -1 | 1 = -1): string {
  const fy = 236;
  const st = STANCE[pose];
  const h = p.h;
  const lean = (pose === "defeat" ? 0 : st.lean) * -face;
  const hipY = fy - h * 0.46;
  const shY = fy - h * 0.8;
  const hr = h * 0.078;
  const headC: readonly [number, number] = [fx + face * h * 0.01, fy - h * 0.9];
  const wide = h * p.wide;
  const hem = h * p.hem;
  const hemY = fy - h * p.hemAt;
  const [fa, ba] = p.arms?.[pose] ?? [st.front, st.back];
  const armLen = h * 0.34;
  const shF: readonly [number, number] = [fx + face * wide * 0.55, shY + h * 0.03];
  const shB: readonly [number, number] = [fx - face * wide * 0.55, shY + h * 0.03];
  const elbow = (s: readonly [number, number], a: number): readonly [number, number] => reach(s[0], s[1], a * 0.8, armLen * 0.5, face);
  const handF = reach(elbow(shF, fa)[0], elbow(shF, fa)[1], fa, armLen * 0.5, face);
  const handB = reach(elbow(shB, ba)[0], elbow(shB, ba)[1], ba, armLen * 0.5, face);
  const f: Frame = { fx, fy, h, face, pose, head: headC, hr, hip: [fx, hipY], shoulder: shY, front: handF, frontA: fa, back: handB, backA: ba };
  const stride = st.stride;
  const footF: readonly [number, number] = [fx + face * stride, fy - 4];
  const footB: readonly [number, number] = [fx - face * stride * 0.6, fy - 4];
  const legW = h * 0.082;
  const legs =
    limb([[fx - face * h * 0.035, hipY], [(fx + footB[0]) / 2, (hipY + fy) / 2 + 4], footB], p.legs, legW) +
    limb([[fx + face * h * 0.035, hipY], [(fx + footF[0]) / 2 + face * 2, (hipY + fy) / 2], footF], p.legs, legW);
  const feet = p.feetDraw?.(f, footF, footB) ?? ellipse(footB[0] + face * 5, fy - 4, h * 0.06, h * 0.026, p.feet) + ellipse(footF[0] + face * 5, fy - 4, h * 0.06, h * 0.026, p.feet);
  // The coat: shoulders to hem, a little wider at the hem; its front half in shade (the light is behind them).
  const coatPts: readonly (readonly [number, number])[] = [
    [fx - wide, shY + h * 0.02],
    [fx - wide * 0.55, shY - h * 0.015],
    [fx + wide * 0.55, shY - h * 0.015],
    [fx + wide, shY + h * 0.02],
    [fx + hem, hemY],
    [fx - hem, hemY],
  ];
  const shadePts: readonly (readonly [number, number])[] = [
    [fx + face * wide * 0.95, shY + h * 0.03],
    [fx + face * wide * 0.2, shY + h * 0.03],
    [fx + face * hem * 0.15, hemY - 1.5],
    [fx + face * hem * 0.95, hemY - 1.5],
  ];
  const coat = poly(coatPts, p.coat) + flat(shadePts, p.shade) + poly(coatPts, "none");
  const hand = p.hands ?? p.skin;
  const armB = limb([shB, elbow(shB, ba), handB], p.coat, h * 0.088) + circle(handB[0], handB[1], h * 0.036, hand, 2.4);
  const armF = limb([shF, elbow(shF, fa), handF], p.coat, h * 0.088) + circle(handF[0], handF[1], h * 0.036, hand, 2.4);
  const plainHead =
    p.ownHead === true
      ? ""
      : limb([[fx, shY], [headC[0], headC[1] + hr * 0.6]], p.skin, h * 0.04) +
        circle(headC[0], headC[1], hr, p.skin) +
        // the nose toward the way it faces, and an eye
        path(`M${n(headC[0] + face * hr * 0.92)} ${n(headC[1] - hr * 0.2)}l${n(face * hr * 0.32)} ${n(hr * 0.38)}l${n(-face * hr * 0.3)} ${n(hr * 0.08)}`, p.skin, 2.2) +
        `<circle cx="${n(headC[0] + face * hr * 0.45)}" cy="${n(headC[1] - hr * 0.15)}" r="${n(hr * 0.12)}" fill="${K}"/>`;
  const upper = (p.holdBack?.(f) ?? "") + armB + coat + (p.over?.(f) ?? "") + plainHead + (p.head?.(f) ?? "") + armF + (p.holdFront?.(f) ?? "");
  const body = p.stiff === true ? rot(lean, fx, fy, (p.under?.(f) ?? "") + legs + feet + upper) : (p.under?.(f) ?? "") + legs + feet + rot(lean, fx, hipY, upper);
  // A beaten boss lies on its back, its feet toward the foe, the middle of its length where it stood.
  return pose === "defeat" ? `<g transform="translate(${n(face * 0.49 * h)} 0)">${rot(-face * 78, fx, fy - 2, body)}</g>` : body;
}

// ---- the props --------------------------------------------------------------------------------------------------------

/** A prop held at a hand, lying along `a` degrees (0 points down, 90 forward), `len` long. */
const along = (f: Frame, hand: readonly [number, number], a: number, len: number, back: number): readonly [readonly [number, number], readonly [number, number]] => [
  reach(hand[0], hand[1], a + 180, back, f.face),
  reach(hand[0], hand[1], a, len - back, f.face),
];

/** The Levy's long rifle with its long bayonet: upright at rest, thrust out in a lunge, flung up when hit. */
function rifle(f: Frame): string {
  const a = f.pose === "attack" || f.pose === "contact" ? 96 : f.pose === "hit" ? 160 : 170;
  const [b, t] = along(f, f.front, a, f.h * 0.7, f.h * 0.28);
  const [bx, by] = reach(t[0], t[1], a, f.h * 0.16, f.face);
  return limb([b, t], P.pencil, f.h * 0.028) + stroke(`M${n(t[0])} ${n(t[1])}L${n(bx)} ${n(by)}`, K, 3.2) + stroke(`M${n(t[0])} ${n(t[1])}L${n(bx)} ${n(by)}`, P.paper, 1.4);
}

/** An empty sack tied at the hip: what the Levy want her loot in. */
const sack = (f: Frame): string => {
  const x = f.hip[0] - f.face * f.h * 0.12;
  const y = f.hip[1] + f.h * 0.02;
  return path(`M${n(x - 8)} ${n(y)}q-3 18 2 26h14q5 -8 2 -26z`, P.paper, 2.4) + stroke(`M${n(x - 6)} ${n(y + 3)}h12`, K, 2);
};

/** A round pot helmet with a brim, a little too big. */
const potHelmet = (f: Frame, ink: string = P.concrete): string => {
  const [x, y] = f.head;
  const r = f.hr * 1.25;
  return path(`M${n(x - r)} ${n(y - f.hr * 0.05)}a${n(r)} ${n(r * 0.95)} 0 0 1 ${n(2 * r)} 0z`, ink) + limb([[x - r * 1.25, y - f.hr * 0.02], [x + r * 1.25, y - f.hr * 0.02]], ink, 3);
};

/** A plain peaked cap (no badge, no death's-head). */
const peakedCap = (f: Frame, ink: string, band: string = ink): string => {
  const [x, y] = f.head;
  const r = f.hr;
  return path(`M${n(x - r * 1.05)} ${n(y - r * 0.35)}q${n(r * 0.2)} ${n(-r * 1.15)} ${n(r * 1.15)} ${n(-r * 1.05)}q${n(r * 0.9)} 0 ${n(r * 0.95)} ${n(r * 1.05)}z`, ink) + rect(x - r * 1.05, y - r * 0.55, r * 2.1, r * 0.3, band, 2) + path(`M${n(x + f.face * r * 0.9)} ${n(y - r * 0.3)}l${n(f.face * r * 0.75)} ${n(r * 0.15)}l${n(-f.face * r * 0.7)} ${n(r * 0.12)}z`, K, 1.5);
};

/** A whistle on a chain: at the lips when it is blown (an attack), else on the chest. */
const whistle = (f: Frame): string => {
  const blown = f.pose === "attack" || f.pose === "contact";
  const [x, y] = blown ? [f.head[0] + f.face * f.hr * 1.2, f.head[1] + f.hr * 0.45] : [f.hip[0] + f.face * f.h * 0.04, f.shoulder + f.h * 0.12];
  const puff = blown ? circle(x + f.face * 12, y - 4, 3.5, P.paper, 1.8) + circle(x + f.face * 20, y - 9, 2.5, P.paper, 1.6) : "";
  return stroke(`M${n(f.hip[0] - 4)} ${n(f.shoulder + 2)}Q${n((x + f.hip[0]) / 2)} ${n(y + 6)} ${n(x)} ${n(y)}`, P.pencil, 1.4) + rect(x - 6, y - 3, 12, 6, P.lemon, 2, 2) + puff;
};

/** A bell on a short handle, verdigris. */
const handBell = (x: number, y: number, s = 1): string => at(x, y, 0, path("M-9 10q0 -16 9 -16q9 0 9 16z", P.verdigris, 2.6) + limb([[0, -6], [0, -13]], P.pencil, 3) + circle(0, 12, 2.6, K, 1.5), s);

/**
 * The Attendants' staff (LN520, LN524; packet section 5): a tall staff ending in a long blade whose core is lit cold
 * white, a conduit up the staff, never a household thing.
 */
function glaive(f: Frame, a: number): string {
  const [b, t] = along(f, f.front, a, f.h * 0.78, f.h * 0.3);
  const [hx, hy] = t;
  const blade = path("M-5 0L0 -44L5 0L2 6h-4z", P.silverDeep, 2.2) + stroke("M0 -38V-2", P.ice, 2.2);
  return limb([b, t], P.pencil, f.h * 0.02) + stroke(`M${n(b[0])} ${n(b[1])}L${n(hx)} ${n(hy)}`, P.ice, 0.8) + at(hx, hy, -f.face * a + 180, blade);
}

/** A velvet rope on a short lemon post. */
const ropePost = (x: number, y: number): string => rect(x - 3, y - 34, 6, 34, P.lemon, 2.2) + circle(x, y - 36, 5, P.lemon, 2.2) + rect(x - 9, y - 3, 18, 4, P.lemon, 2);

/** The metal dead's skull: polished plates with a seam and rivets, round dark sockets, square teeth, a bolted jaw. */
function metalSkull(f: Frame, capped: boolean, ink: string = P.plum): string {
  const [x, y] = f.head;
  const r = f.hr * 1.05;
  const s = f.face;
  const skull = path(`M${n(x - r)} ${n(y + r * 0.1)}q0 ${n(-r * 1.15)} ${n(r)} ${n(-r * 1.15)}q${n(r)} 0 ${n(r)} ${n(r * 1.15)}l${n(-r * 0.2)} ${n(r * 0.55)}h${n(-r * 1.6)}z`, P.silver);
  const shine = flat([[x - s * r * 0.05, y - r * 0.95], [x - s * r * 0.6, y - r * 0.7], [x - s * r * 0.75, y - r * 0.2], [x - s * r * 0.45, y - r * 0.45]], P.paper);
  const sockets = `<circle cx="${n(x + s * r * 0.42)}" cy="${n(y - r * 0.05)}" r="${n(r * 0.26)}" fill="${K}"/><circle cx="${n(x - s * r * 0.12)}" cy="${n(y - r * 0.05)}" r="${n(r * 0.22)}" fill="${K}"/>`;
  const seam = stroke(`M${n(x)} ${n(y - r * 1.12)}V${n(y - r * 0.45)}`, K, 1.4) + [0.95, 0.75, 0.55].map((k) => `<circle cx="${n(x + 2.4)}" cy="${n(y - r * k)}" r="1.1" fill="${K}"/>`).join("");
  const jaw = rect(x - r * 0.7 + s * r * 0.1, y + r * 0.62, r * 1.3, r * 0.42, P.silverDeep, 2, 1.5) + stroke(`M${n(x - r * 0.4 + s * r * 0.1)} ${n(y + r * 0.66)}v${n(r * 0.34)}M${n(x + s * r * 0.1)} ${n(y + r * 0.66)}v${n(r * 0.34)}M${n(x + r * 0.4 + s * r * 0.1)} ${n(y + r * 0.66)}v${n(r * 0.34)}`, K, 1.2) + `<circle cx="${n(x - s * r * 0.75)}" cy="${n(y + r * 0.7)}" r="1.6" fill="${K}"/>`;
  const cap = capped ? peakedCap({ ...f, head: [x, y - r * 0.15], hr: r }, ink, P.lemon) : "";
  return limb([[x, y + r * 0.9], [x, f.shoulder]], P.silverDeep, f.h * 0.03) + skull + shine + sockets + seam + jaw + cap;
}

/** Lemon buttons down a coat's front. */
const buttons = (f: Frame, k = 4): string => Array.from({ length: k }, (_, i) => `<circle cx="${n(f.fx + f.face * f.h * 0.02)}" cy="${n(f.shoulder + f.h * (0.06 + i * 0.08))}" r="2" fill="${P.lemon}" stroke="${K}" stroke-width="1"/>`).join("");

/** A crack of the key ink with ultraviolet at its edges: the dark gods' light (packet section 1). */
function crack(x0: number, y0: number, x1: number, y1: number, seed: string, w = 1): string {
  const h = hashId(seed);
  const k = 5;
  const p: [number, number][] = [[x0, y0]];
  for (let i = 1; i < k; i++) {
    const t = i / k;
    p.push([x0 + (x1 - x0) * t + (((h >>> (i * 3)) % 9) - 4) * w, y0 + (y1 - y0) * t + (((h >>> (i * 5)) % 7) - 3) * w]);
  }
  p.push([x1, y1]);
  const d = `M${p.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}`;
  return stroke(d, P.uv, 5 * w) + stroke(d, K, 2 * w);
}

// ---- the parties ------------------------------------------------------------------------------------------------------

/** The common shape of a party's person: who it is drawn as, by the content's enemy id. */
type FigureSpec = { readonly w: number; readonly draw: (pose: Pose) => string };

const LEVY = (o: { readonly h: number; readonly extra?: (f: Frame) => string; readonly hold?: (f: Frame) => string; readonly lean?: number }): Person => ({
  h: o.h,
  wide: 0.15,
  hem: 0.19,
  hemAt: 0.16,
  coat: P.olive,
  shade: P.oliveDeep,
  legs: P.paper3,
  feet: K,
  skin: P.paper,
  head: (f) => potHelmet(f),
  holdFront: o.hold ?? rifle,
  over: (f) => sack(f) + (o.extra?.(f) ?? ""),
});

/** The sergeant: the order he reads out, on paper, in his back hand; three stripes on his sleeve's cuff. */
const orderPaper = (f: Frame): string => at(f.back[0], f.back[1], f.face * 10, rect(-7, -20, 14, 20, P.paper, 2) + stroke("M-4 -15h8M-4 -10h8M-4 -5h6", P.pencil, 1.2));
const stripes = (f: Frame): string => stroke(`M${n(f.fx - f.face * f.h * 0.14)} ${n(f.shoulder + f.h * 0.12)}l5 -4l5 4M${n(f.fx - f.face * f.h * 0.14)} ${n(f.shoulder + f.h * 0.16)}l5 -4l5 4`, P.paper, 1.8);
/** A rolled blanket over the shoulder (the front's men), and mud up the hem. */
const blanket = (f: Frame): string => ellipse(f.fx - f.face * f.h * 0.05, f.shoulder + f.h * 0.02, f.h * 0.15, f.h * 0.03, P.concrete2, 2.4) + flat([[f.fx - f.h * 0.19, f.fy - f.h * 0.16], [f.fx + f.h * 0.19, f.fy - f.h * 0.16], [f.fx + f.h * 0.18, f.fy - f.h * 0.22], [f.fx - f.h * 0.18, f.fy - f.h * 0.2]], P.oliveDeep);
/** The footsore: a stick to lean on, cloth round the feet. */
const crutch = (f: Frame): string => limb([[f.front[0], f.front[1] - 6], [f.front[0] + f.face * 6, f.fy - 2]], P.concrete2, 4);

const PROVOST = (h: number, cape: boolean): Person => ({
  h,
  wide: 0.15,
  hem: 0.2,
  hemAt: 0.12,
  coat: P.slate,
  shade: P.pencil,
  legs: P.pencil,
  feet: K,
  skin: P.paper,
  head: (f) => peakedCap(f, P.pencil),
  over: (f) => whistle(f) + (cape ? flat([[f.fx - f.face * f.h * 0.15, f.shoulder], [f.fx - f.face * f.h * 0.3, f.fy - f.h * 0.15], [f.fx - f.face * f.h * 0.12, f.fy - f.h * 0.15]], P.pencil) : ""),
  // A baton in the front hand; the officer's arm up, pointing the whistle's way.
  holdFront: (f) => {
    const [b, t] = along(f, f.front, f.pose === "attack" || f.pose === "contact" ? 110 : 150, f.h * 0.22, f.h * 0.04);
    return limb([b, t], K, f.h * 0.022);
  },
  arms: { idle: [40, -10], attack: [120, -30] },
});

const SISTER: Person = {
  h: 200,
  wide: 0.14,
  hem: 0.21,
  hemAt: 0.01,
  coat: P.pencil,
  shade: P.key,
  legs: P.pencil,
  feet: K,
  skin: P.paper,
  // A tall starched headdress, plain: a white cornette whose two stiff wings stand out wide and up, over a white wimple.
  head: (f) => {
    const [x, y] = f.head;
    const r = f.hr;
    const wimple = path(`M${n(x - r * 1.15)} ${n(y + r * 1.1)}q0 ${n(-r * 1.7)} ${n(r * 1.15)} ${n(-r * 1.7)}q${n(r * 1.15)} 0 ${n(r * 1.15)} ${n(r * 1.7)}`, P.paper, 2.6);
    const wings = `M${n(x - r * 1.1)} ${n(y - r * 0.45)}Q${n(x - r * 2.1)} ${n(y - r * 0.8)} ${n(x - r * 3)} ${n(y - r * 2.2)}Q${n(x - r * 1.4)} ${n(y - r * 2.1)} ${n(x)} ${n(y - r * 1.7)}Q${n(x + r * 1.4)} ${n(y - r * 2.1)} ${n(x + r * 3)} ${n(y - r * 2.2)}Q${n(x + r * 2.1)} ${n(y - r * 0.8)} ${n(x + r * 1.1)} ${n(y - r * 0.45)}Z`;
    return wimple + path(wings, P.paper, 2.6) + flat([[x - f.face * r * 2.6, y - r * 2.05], [x - f.face * r * 1.2, y - r * 1.85], [x - f.face * r * 1.1, y - r * 0.6], [x - f.face * r * 1.9, y - r * 0.95]], P.paper2) + path(wings, "none", 2.6);
  },
  // A breastplate over the habit.
  over: (f) => path(`M${n(f.fx - f.h * 0.11)} ${n(f.shoulder + 3)}h${n(f.h * 0.22)}l-4 ${n(f.h * 0.2)}q${n(-f.h * 0.07)} 8 ${n(-f.h * 0.14)} 0z`, P.concrete, 2.4),
  // A door for a shield, in the back hand; a hand bell in the front.
  holdBack: (f) => at(f.back[0] - f.face * 8, f.back[1] - 30, f.pose === "hit" ? f.face * 14 : 0, path("M-16 50v-56q16 -14 32 0v56z", P.concrete2, 2.8) + stroke("M-9 46v-48M0 46v-52M9 46v-48", K, 1.3) + rect(-17, 8, 7, 4, P.verdigris, 1.6) + rect(-17, 32, 7, 4, P.verdigris, 1.6)),
  holdFront: (f) => handBell(f.front[0], f.front[1] - 10, 1.1),
  arms: { idle: [70, -10], attack: [150, 10], hit: [-20, -60] },
};

const WRIGHT = (h: number): Person => ({
  h,
  wide: 0.14,
  hem: 0.2,
  hemAt: 0.01,
  // Hooded robes of soot-grey wool over iron bodies, brass hands (packet section 5's glance table; no rust red).
  coat: P.concrete2,
  shade: P.pencil,
  legs: P.keyDeep,
  feet: K,
  skin: P.paper,
  hands: P.lemon,
  // A plain pointed hood over the face, which shows as a shadow.
  head: (f) => {
    const [x, y] = f.head;
    const r = f.hr;
    return path(`M${n(x - r * 1.25)} ${n(y + r * 1.4)}q${n(-r * 0.2)} ${n(-r * 1.7)} ${n(r * 0.6)} ${n(-r * 3)}q${n(r * 1.6)} ${n(r * 0.9)} ${n(r * 1.9)} ${n(r * 3)}z`, P.verdigris) + path(`M${n(x + f.face * r * 0.95)} ${n(y + r * 0.95)}q${n(-f.face * r * 0.1)} ${n(-r * 1.3)} ${n(-f.face * r * 0.9)} ${n(-r * 1.4)}q${n(-f.face * r * 0.3)} ${n(r * 0.8)} 0 ${n(r * 1.4)}z`, K, 1.5);
  },
  // A censer swinging on its chain, smoking paper; a shrine of hung wheels on a pole in the back hand.
  holdFront: (f) => {
    const a = f.pose === "attack" || f.pose === "contact" ? 120 : f.pose === "hit" ? -30 : 20;
    const [cx, cy] = reach(f.front[0], f.front[1], a, f.h * 0.2, f.face);
    return stroke(`M${n(f.front[0])} ${n(f.front[1])}L${n(cx)} ${n(cy)}`, K, 1.6) + path(`M${n(cx - 7)} ${n(cy)}q7 14 14 0z`, P.lemon, 2.2) + path(`M${n(cx - 7)} ${n(cy)}q7 -8 14 0`, P.lemon, 2) + circle(cx - f.face * 6, cy - 12, 4, P.paper, 1.6) + circle(cx - f.face * 2, cy - 20, 3, P.paper, 1.4);
  },
  holdBack: (f) => {
    const top: readonly [number, number] = [f.back[0], f.back[1] - f.h * 0.42];
    return limb([[f.back[0], f.back[1] + f.h * 0.08], top], P.concrete2, 3.5) + limb([[top[0] - 14, top[1] + 4], [top[0] + 14, top[1] + 4]], P.concrete2, 3) + circle(top[0] - 12, top[1] + 16, 6, P.concrete, 2) + circle(top[0] + 12, top[1] + 16, 6, P.concrete, 2) + circle(top[0], top[1] + 22, 7, P.concrete, 2);
  },
});

const UNBENDING = (h: number, captain: boolean): Person => ({
  h,
  wide: 0.15,
  hem: 0.17,
  hemAt: captain ? 0.2 : 0.26,
  coat: P.concrete,
  shade: P.concrete2,
  legs: P.concrete,
  feet: P.concrete,
  skin: P.concrete,
  ownHead: true,
  stiff: true,
  // A knight of plate under a bell, as the painted Unbending stands (char.unbending): a smooth bell helm with no face and
  // its loop on top, a long tabard over the plate, the bell-headed hammer planted at its feet (LN281: no rounded
  // shoulder plates, no grille, no backpack). The stand-in held its hammer head up over its helm, which read as a
  // lampshade over a slab (the T7 verifier's finding 10, 2026-12-15).
  head: (f) => {
    const [x, y] = f.head;
    const r = f.hr * 1.15;
    const ring = circle(x, y - r * 1.5, r * (captain ? 0.32 : 0.24), "none", 2.6);
    return ring + path(`M${n(x - r * 1.05)} ${n(y + r * 0.9)}q${n(r * 0.1)} ${n(-r * 0.3)} ${n(r * 0.18)} ${n(-r * 1)}q0 ${n(-r * 1.2)} ${n(r * 0.87)} ${n(-r * 1.2)}q${n(r * 0.87)} 0 ${n(r * 0.87)} ${n(r * 1.2)}q${n(r * 0.08)} ${n(r * 0.7)} ${n(r * 0.18)} ${n(r * 1)}z`, P.concrete) + flat([[x + f.face * r * 0.95, y + r * 0.85], [x + f.face * r * 0.2, y + r * 0.85], [x + f.face * r * 0.3, y - r * 0.6], [x + f.face * r * 0.75, y - r * 0.4]], P.concrete2);
  },
  // The tabard from the collar to below the knee, its folds; the plate's seams on the legs and the knee cops.
  over: (f) => {
    const x = f.fx;
    const y0 = f.shoulder - f.h * 0.01;
    const hem = f.fy - f.h * (captain ? 0.16 : 0.2);
    const tabard = path(`M${n(x - f.h * 0.1)} ${n(y0)}h${n(f.h * 0.2)}l${n(f.h * 0.04)} ${n(hem - y0)}h${n(-f.h * 0.28)}z`, P.pencil, 2.6) + stroke(`M${n(x - f.h * 0.03)} ${n(y0 + f.h * 0.2)}l${n(-f.h * 0.02)} ${n(hem - y0 - f.h * 0.2)}M${n(x + f.h * 0.05)} ${n(y0 + f.h * 0.24)}l${n(f.h * 0.015)} ${n(hem - y0 - f.h * 0.24)}`, K, 1.4);
    const knees = [-1, 1].map((s) => rect(x + s * f.h * 0.05 - f.h * 0.035, f.fy - f.h * 0.17, f.h * 0.07, f.h * 0.05, P.concrete2, 2)).join("");
    return tabard + knees;
  },
  // The bell-headed hammer, two hands on its pommel: planted head down at rest, swung over and brought down in the attack.
  holdFront: (f) => {
    const a = f.pose === "attack" ? 120 : f.pose === "contact" ? 175 : f.pose === "hit" ? 200 : 2;
    const [b, t] = along(f, f.front, a, f.h * 0.62, f.h * 0.12);
    const head = at(t[0], t[1], -f.face * a, path("M-12 -2q0 -18 12 -18q12 0 12 18l3 8h-30z", P.verdigris, 2.6) + circle(0, 9, 3, K, 1.4), captain ? 1.25 : 1);
    return limb([b, t], P.concrete2, f.h * 0.022) + head;
  },
  arms: { idle: [22, 16], attack: [110, 100], hit: [-30, -20], contact: [160, 150], defeat: [10, 10] },
});

const ATTENDANT = (h: number, hold: (f: Frame) => string, capped = true): Person => ({
  h,
  wide: 0.12,
  hem: 0.15,
  hemAt: 0.17,
  coat: P.plum,
  shade: P.plumDeep,
  legs: P.silverDeep,
  feet: P.silver,
  skin: P.silver,
  hands: P.paper,
  ownHead: true,
  head: (f) => metalSkull(f, capped),
  over: (f) => buttons(f),
  holdFront: hold,
  // The other gloved hand up, palm out: stop.
  arms: { idle: [30, 120], attack: [80, 60], hit: [-30, 150] },
});

const LORD: Person = {
  h: 210,
  wide: 0.12,
  hem: 0.15,
  hemAt: 0.1,
  coat: P.plum,
  shade: P.plumDeep,
  legs: P.key,
  feet: P.silver,
  skin: P.silver,
  hands: P.paper,
  ownHead: true,
  // Bare-headed silver; a high stiff collar and a white cravat.
  head: (f) => metalSkull(f, false) + path(`M${n(f.fx - f.h * 0.08)} ${n(f.shoulder + 2)}l${n(-f.h * 0.02)} ${n(-f.h * 0.07)}h${n(f.h * 0.2)}l${n(-f.h * 0.02)} ${n(f.h * 0.07)}z`, P.plum, 2.2),
  over: (f) => path(`M${n(f.fx - 6)} ${n(f.shoulder + 1)}h12l-6 ${n(f.h * 0.09)}z`, P.paper, 2) + buttons(f, 3),
  // A small round lens on a fine chain, held up to one eyehole; in a blow, a handful of sand thrown.
  holdFront: (f) => {
    if (f.pose === "attack" || f.pose === "contact")
      return [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${n(f.front[0] + f.face * (10 + i * 7))}" cy="${n(f.front[1] - 4 + ((i * 7) % 11) - 5)}" r="2" fill="${P.paper3}" stroke="${K}" stroke-width="1"/>`).join("");
    return circle(f.front[0] + f.face * 2, f.front[1] - 6, 6, P.haze, 2) + stroke(`M${n(f.front[0])} ${n(f.front[1])}q4 20 ${n(-f.face * 10)} 30`, P.silverDeep, 1.2);
  },
  arms: { idle: [160, 20], attack: [95, -20], hit: [-40, 140], contact: [120, 80], defeat: [10, 10] },
};

/** The Greedyguts' wide round body, a letterbox jaw of square teeth, a bib. `cook`: the toque and the ladle. */
function brute(pose: Pose, cook: boolean): string {
  const fx = 160;
  const fy = 236;
  const face = -1;
  const st = STANCE[pose];
  const h = cook ? 215 : 190;
  const lean = pose === "defeat" ? 0 : st.lean;
  const bodyC: readonly [number, number] = [fx, fy - h * 0.42];
  const rx = h * 0.36;
  const ry = h * 0.36;
  const legs = limb([[fx - 24, fy - h * 0.2], [fx - 28 - st.stride, fy - 6]], P.acid, 22) + limb([[fx + 24, fy - h * 0.2], [fx + 26 + st.stride * 0.5, fy - 6]], P.acid, 22) + ellipse(fx - 34 - st.stride, fy - 5, 15, 6, P.acid) + ellipse(fx + 22 + st.stride * 0.5, fy - 5, 15, 6, P.acid);
  const belly = ellipse(bodyC[0], bodyC[1], rx, ry, P.acid) + flat([[bodyC[0] - rx * 0.92, bodyC[1] - ry * 0.25], [bodyC[0] - rx * 0.2, bodyC[1] - ry * 0.85], [bodyC[0] - rx * 0.05, bodyC[1] + ry * 0.9], [bodyC[0] - rx * 0.75, bodyC[1] + ry * 0.55]], P.acidDeep) + ellipse(bodyC[0], bodyC[1], rx, ry, "none");
  const bib = path(`M${n(bodyC[0] - rx * 0.55)} ${n(bodyC[1] - ry * 0.55)}h${n(rx * 1.1)}l${n(-rx * 0.1)} ${n(ry * 1.05)}q${n(-rx * 0.45)} 12 ${n(-rx * 0.9)} 0z`, P.paper, 2.6);
  const hy = bodyC[1] - ry * 0.98;
  const hx = bodyC[0] - rx * 0.18;
  const bite = pose === "contact" || pose === "attack";
  const jawOpen = bite ? 14 : 5;
  const head = ellipse(hx, hy, h * 0.11, h * 0.09, P.acid) + rect(hx - h * 0.12, hy + 2, h * 0.17, jawOpen + 6, K, 2.4, 2) + stroke(`M${n(hx - h * 0.1)} ${n(hy + 4)}h${n(h * 0.13)}M${n(hx - h * 0.1)} ${n(hy + jawOpen + 6)}h${n(h * 0.13)}`, P.paper, 3.4) + `<circle cx="${n(hx - h * 0.06)}" cy="${n(hy - h * 0.035)}" r="2.6" fill="${K}"/>`;
  const toque = cook ? path(`M${n(hx - 16)} ${n(hy - h * 0.06)}q-14 -26 2 -36q4 -14 14 -10q10 -6 14 8q16 8 0 38z`, P.paper, 2.6) : "";
  // Arms: scrap plates roped to the forearms; the fork, or the cook's ladle.
  const shF: readonly [number, number] = [bodyC[0] - rx * 0.75, bodyC[1] - ry * 0.45];
  const shB: readonly [number, number] = [bodyC[0] + rx * 0.7, bodyC[1] - ry * 0.45];
  const fa = st.front;
  const ba = st.back;
  const handF = reach(shF[0], shF[1], fa, h * 0.3, face);
  const handB = reach(shB[0], shB[1], ba, h * 0.26, face);
  const armB = limb([shB, handB], P.acid, 20) + circle(handB[0], handB[1], 9, P.acid);
  const tool = cook
    ? (() => {
        const [b, t] = [reach(handF[0], handF[1], fa + 180, 20, face), reach(handF[0], handF[1], fa, h * 0.45, face)];
        return limb([b, t], P.concrete2, 5) + at(t[0], t[1], -face * fa + 180, ellipse(0, 10, 16, 11, P.concrete, 2.6));
      })()
    : (() => {
        const a = pose === "attack" ? 110 : pose === "hit" ? 160 : 175;
        const [b, t] = [reach(handF[0], handF[1], a + 180, 40, face), reach(handF[0], handF[1], a, h * 0.55, face)];
        return limb([b, t], P.concrete2, 5) + at(t[0], t[1], -face * a + 180, stroke("M-10 0v18M0 0v22M10 0v18M-12 0h24", K, 3));
      })();
  const armF = limb([shF, handF], P.acid, 22) + rect(shF[0] + (handF[0] - shF[0]) * 0.45 - 9, shF[1] + (handF[1] - shF[1]) * 0.45 - 9, 18, 18, P.concrete, 2.2) + tool + circle(handF[0], handF[1], 10, P.acid);
  const body = legs + rot(lean, fx, fy - h * 0.2, armB + belly + bib + head + toque + armF);
  return figureSvg(320, pose === "defeat" ? `<g transform="translate(0 30) rotate(18 ${fx} ${fy})">${body}</g>` : body);
}

/**
 * The Teeming: a heap of small pale crawling things that eat the ground, about as tall as it is wide, so it reads at a
 * foe's height. `gorged`: one swollen thing rearing out of the heap.
 */
function teeming(pose: Pose, gorged: boolean, seed: string): string {
  const fx = 160;
  const fy = 236;
  const shift = pose === "attack" ? -22 : pose === "hit" ? 16 : 0;
  const h = hashId(seed);
  const bug = (x: number, y: number, s: number, a: number): string =>
    at(x, y, a, stroke("M-7 -2l-6 -5M-7 3l-6 4M0 -3l-2 -8M0 3l-2 8M7 -2l6 -5M7 3l6 4", K, 1.8) + ellipse(0, 0, 11, 6.5, P.paper3, 2.4) + ellipse(-9.5, 0, 4.4, 4, P.concrete2, 2), s);
  let body = "";
  if (gorged) {
    // A grub rearing up out of the heap, its segments climbing to a head that leans toward her.
    const lean = pose === "attack" ? -16 : pose === "hit" ? 12 : 0;
    const segs = [0, 1, 2, 3, 4].map((i) => {
      const t = i / 4;
      return ellipse(fx + 26 - t * 40 + lean * t + shift * 0.5, fy - 30 - t * 120, 34 - i * 3, 24 - i * 1.5, i % 2 === 0 ? P.paper3 : P.concrete, 3);
    });
    const head = fx - 18 + lean + shift * 0.5;
    body += segs.join("") + `<circle cx="${n(head - 18)}" cy="${n(fy - 154)}" r="3.6" fill="${K}"/>` + stroke(`M${n(head - 30)} ${n(fy - 142)}q-8 4 -14 0`, K, 2.6);
  }
  // Rows of crawlers piled in a mound: wide at the foot, narrow at the top.
  const rows = gorged ? [5, 3] : [6, 5, 4, 3, 2];
  rows.forEach((k, row) => {
    for (let i = 0; i < k; i++) {
      const x = fx - (k - 1) * 11 + i * 22 + (((h >>> (row * 4 + i)) % 7) - 3) + shift * (1 - row * 0.15);
      const y = fy - 8 - row * 17 - ((h >>> (row + i * 2)) % 5);
      const a = ((h >>> (row * 3 + i)) % 50) - 25 + (pose === "hit" ? 25 : 0);
      body += bug(x, y, 1 - row * 0.04, a);
    }
  });
  if (pose === "attack") body += bug(fx - 84, fy - 36, 1.1, -30) + bug(fx - 70, fy - 58, 1, -50);
  if (pose === "hit") body += bug(fx + 70, fy - 70, 0.9, 120) + bug(fx + 58, fy - 96, 0.85, 160);
  return figureSvg(320, body);
}

/** The Owing Skater: a skater the gods' price landed on, who cannot stop, riding a board a hand above the ground. */
const OWING: Person = {
  h: 190,
  wide: 0.13,
  hem: 0.15,
  hemAt: 0.36,
  coat: P.concrete2,
  shade: P.slate,
  legs: P.pencil,
  feet: P.paper,
  skin: P.paper,
  over: (f) => crack(f.fx + f.h * 0.08, f.shoulder + 4, f.fx - f.h * 0.06, f.fy - f.h * 0.4, "owing", 0.9) + crack(f.head[0] - f.hr * 0.2, f.head[1] - f.hr, f.head[0] + f.hr * 0.3, f.head[1] + f.hr * 0.6, "owing-face", 0.6),
  arms: { idle: [70, -60], attack: [100, -70], hit: [-40, 150] },
  // Her board, a hand above the ground, its line of light under it violet; speed lines behind.
  feetDraw: (f, front, back) => {
    const y = f.fy - 20;
    const lines = f.pose === "hit" ? "" : stroke(`M${n(back[0] - f.face * 22)} ${n(y - 18)}h${n(-f.face * 26)}M${n(back[0] - f.face * 26)} ${n(y - 6)}h${n(-f.face * 30)}`, P.paper3, 2.2);
    return lines + stroke(`M${n(front[0] + f.face * 30)} ${n(f.fy - 4)}H${n(back[0] - f.face * 30)}`, P.uv, 3) + path(`M${n(front[0] + f.face * 26)} ${n(y)}H${n(back[0] - f.face * 26)}q${n(-f.face * 8)} -2 ${n(-f.face * 10)} -6`, P.pencil, 2.6) + circle(front[0] + f.face * 16, y + 6, 4, P.paper, 1.8) + circle(back[0] - f.face * 16, y + 6, 4, P.paper, 1.8);
  },
};

const PRIVATEER: Person = {
  h: 200,
  wide: 0.15,
  hem: 0.2,
  hemAt: 0.14,
  coat: P.pencil,
  shade: P.key,
  legs: P.concrete2,
  feet: K,
  skin: P.paper,
  // A wide plain hat; a seal on a ribbon at the chest.
  head: (f) => path(`M${n(f.head[0] - f.hr * 2)} ${n(f.head[1] - f.hr * 0.5)}q${n(f.hr * 2)} ${n(-f.hr * 1.1)} ${n(f.hr * 4)} 0q${n(-f.hr * 0.7)} ${n(-f.hr * 1.6)} ${n(-f.hr * 2)} ${n(-f.hr * 1.6)}q${n(-f.hr * 1.3)} 0 ${n(-f.hr * 2)} ${n(f.hr * 1.6)}z`, P.pencil, 2.4),
  over: (f) => stroke(`M${n(f.fx - 10)} ${n(f.shoulder + 2)}L${n(f.fx + f.face * 4)} ${n(f.shoulder + f.h * 0.15)}L${n(f.fx + 12)} ${n(f.shoulder + 2)}`, P.verdigris, 3) + circle(f.fx + f.face * 4, f.shoulder + f.h * 0.16, 6, P.lemon, 2.2),
  // The licence, a paper he waves before every blow; a cutlass in the other hand.
  holdFront: (f) => at(f.front[0], f.front[1], f.pose === "attack" ? f.face * 30 : f.face * 8, rect(-10, -26, 20, 26, P.paper, 2.2) + stroke("M-6 -20h12M-6 -14h12M-6 -8h8", P.pencil, 1.2) + circle(4, -4, 3.4, P.lemon, 1.4)),
  holdBack: (f) => {
    const [b, t] = along(f, f.back, f.pose === "attack" ? 60 : -10, f.h * 0.3, f.h * 0.04);
    return limb([b, t], P.concrete, 4);
  },
  arms: { idle: [70, 10], attack: [150, 70], hit: [-30, -60] },
};

const HUNTSMAN: Person = {
  h: 215,
  wide: 0.14,
  hem: 0.18,
  hemAt: 0.12,
  coat: P.concrete2,
  shade: P.slate,
  legs: P.pencil,
  feet: K,
  skin: P.paper,
  ownHead: true,
  // A tall mask, longer than a face; a collar of rough fur.
  head: (f) => {
    const [x, y] = f.head;
    const r = f.hr;
    return limb([[x, y + r], [x, f.shoulder]], P.paper, f.h * 0.03) + path(`M${n(x - r * 0.9)} ${n(y + r * 1.1)}q${n(-r * 0.2)} ${n(-r * 2.6)} ${n(r * 0.9)} ${n(-r * 3.2)}q${n(r * 1.1)} ${n(r * 0.6)} ${n(r * 0.9)} ${n(r * 3.2)}z`, P.paper) + `<path d="M${n(x + f.face * r * 0.5)} ${n(y - r * 0.6)}h${n(-f.face * r * 0.4)}" stroke="${K}" stroke-width="3" stroke-linecap="round"/>` + path(`M${n(x - r * 1.6)} ${n(f.shoulder + 6)}q${n(r * 1.6)} ${n(-r * 1.4)} ${n(r * 3.2)} 0l${n(-r * 0.4)} ${n(r * 0.8)}h${n(-r * 2.4)}z`, P.paper3, 2.4);
  },
  // A belt of trophies, one hook empty.
  over: (f) => {
    const y = f.hip[1] - 4;
    return rect(f.fx - f.h * 0.16, y - 3, f.h * 0.32, 6, K, 1.5) + circle(f.fx - 20, y + 10, 5, P.concrete, 1.8) + path(`M${n(f.fx - 4)} ${n(y + 4)}q-6 10 0 14q6 -4 0 -14z`, P.verdigris, 1.6) + rect(f.fx + 6, y + 4, 8, 10, P.paper3, 1.6) + stroke(`M${n(f.fx + 22)} ${n(y + 3)}q4 8 -2 10`, K, 1.8);
  },
  // A net: a mesh thrown wide in the attack, gathered in the hand at rest.
  holdFront: (f) => {
    const open = f.pose === "attack" || f.pose === "contact";
    const [x, y] = f.front;
    const w = open ? 46 : 18;
    const d = open ? f.face * 30 : 0;
    let mesh = "";
    for (let i = 0; i <= 4; i++) mesh += `M${n(x)} ${n(y)}L${n(x + d + f.face * (i / 4) * w * 0.4 - w / 2 + (i / 4) * w)} ${n(y + 40)}`;
    for (let j = 1; j <= 3; j++) mesh += `M${n(x + d * (j / 3) - (w / 2) * (j / 3))} ${n(y + (40 * j) / 3)}h${n(w * (j / 3))}`;
    return stroke(mesh, K, 3.4) + stroke(mesh, P.paper3, 1.4);
  },
  arms: { idle: [40, -15], attack: [120, -40], hit: [-40, -70] },
};

const MUMMER: Person = {
  h: 190,
  wide: 0.15,
  hem: 0.2,
  hemAt: 0.2,
  coat: P.lemon,
  shade: P.verdigris,
  legs: P.verdigris,
  feet: K,
  skin: P.paper,
  ownHead: true,
  // A ragged painted mask with a wide grin, and a cap of points with a bell at each.
  head: (f) => {
    const [x, y] = f.head;
    const r = f.hr * 1.1;
    const cap = path(`M${n(x - r)} ${n(y - r * 0.3)}l${n(-r * 1.1)} ${n(-r * 1.1)}l${n(r * 1.2)} ${n(-r * 0.1)}l${n(r * 0.9)} ${n(-r * 1)}l${n(r * 0.9)} ${n(r * 1)}l${n(r * 1.2)} ${n(r * 0.1)}l${n(-r * 1.1)} ${n(r * 1.1)}z`, P.verdigris, 2.4);
    const bells = circle(x - r * 2.1, y - r * 1.4, 3.4, P.lemon, 1.6) + circle(x, y - r * 1.55, 3.4, P.lemon, 1.6) + circle(x + r * 2.1, y - r * 1.4, 3.4, P.lemon, 1.6);
    const mask = path(`M${n(x - r)} ${n(y - r * 0.4)}h${n(2 * r)}l${n(-r * 0.15)} ${n(r * 1.3)}l${n(-r * 0.5)} ${n(r * 0.2)}l${n(-r * 0.35)} ${n(-r * 0.25)}l${n(-r * 0.35)} ${n(r * 0.25)}l${n(-r * 0.5)} ${n(-r * 0.2)}z`, P.paper);
    const paint = `<circle cx="${n(x + f.face * r * 0.45)}" cy="${n(y)}" r="2.6" fill="${K}"/><circle cx="${n(x - f.face * r * 0.2)}" cy="${n(y)}" r="2.6" fill="${K}"/>` + stroke(`M${n(x - r * 0.55)} ${n(y + r * 0.45)}q${n(r * 0.55)} ${n(r * 0.4)} ${n(r * 1.1)} 0`, K, 2) + flat([[x + f.face * r * 0.75, y + r * 0.1], [x + f.face * r * 0.55, y + r * 0.35], [x + f.face * r * 0.75, y + r * 0.6], [x + f.face * r * 0.95, y + r * 0.35]], P.verdigris);
    return limb([[x, y + r], [x, f.shoulder]], P.paper, f.h * 0.03) + cap + bells + mask + paint;
  },
  // Patches on the tunic: diamonds of the other ink.
  over: (f) => [0, 1, 2].map((i) => flat([[f.fx - 8 + i * 9, f.shoulder + 14 + (i % 2) * 18], [f.fx - 3 + i * 9, f.shoulder + 22 + (i % 2) * 18], [f.fx - 8 + i * 9, f.shoulder + 30 + (i % 2) * 18], [f.fx - 13 + i * 9, f.shoulder + 22 + (i % 2) * 18]], P.verdigris)).join(""),
  // A slapstick: two flat laths that clap.
  holdFront: (f) => {
    const a = f.pose === "attack" ? 120 : f.pose === "hit" ? 170 : 30;
    const [b, t] = along(f, f.front, a, f.h * 0.34, f.h * 0.05);
    return limb([b, t], P.paper3, 7) + stroke(`M${n(b[0])} ${n(b[1])}L${n(t[0])} ${n(t[1])}`, K, 1.4);
  },
  arms: { idle: [40, 70], attack: [130, -40], hit: [-30, 160] },
};

/** The Mummers' critic: a mourner's coat, a stovepipe hat, a mask that is nearly all nose, and a pencil as long as he is. */
const CRITIC: Person = {
  ...MUMMER,
  h: 188,
  wide: 0.11,
  hem: 0.14,
  coat: P.slate,
  shade: P.key,
  legs: P.key,
  head: (f) => {
    const [x, y] = f.head;
    const r = f.hr;
    const hat = path(`M${n(x - r * 0.9)} ${n(y - r * 0.6)}l${n(-r * 0.1)} ${n(-r * 2)}h${n(r * 2)}l${n(-r * 0.1)} ${n(r * 2)}z`, P.key, 2.2) + limb([[x - r * 1.7, y - r * 0.6], [x + r * 1.7, y - r * 0.6]], P.key, 4) + stroke(`M${n(x - r * 0.9)} ${n(y - r)}h${n(r * 1.8)}`, P.lemon, 4);
    const mask = path(`M${n(x - r * 0.9)} ${n(y - r * 0.5)}h${n(r * 1.8)}l${n(-r * 0.4)} ${n(r * 1.6)}h${n(-r)}z`, P.paper, 2);
    const nose = path(`M${n(x + f.face * r * 0.3)} ${n(y - r * 0.2)}L${n(x + f.face * r * 2.7)} ${n(y + r * 0.9)}L${n(x + f.face * r * 0.3)} ${n(y + r * 0.6)}z`, P.paper, 2);
    return limb([[x, y + r], [x, f.shoulder]], P.paper, f.h * 0.03) + hat + mask + nose + circle(x + f.face * r * 0.2, y - r * 0.1, 2.4, K, 0);
  },
  over: (f) => buttons(f, 3),
  holdFront: (f) => {
    const [b, t] = along(f, f.front, f.pose === "attack" ? 100 : f.pose === "hit" ? 200 : 170, f.h * 0.3, f.h * 0.22);
    return limb([b, t], P.lemon, 6) + stroke(`M${n(b[0])} ${n(b[1])}L${n(t[0])} ${n(t[1])}`, K, 1.2);
  },
};

const OATHLESS: Person = {
  h: 225,
  wide: 0.15,
  hem: 0.17,
  hemAt: 0.18,
  coat: P.slate,
  shade: P.pencil,
  legs: P.slate,
  feet: P.slate,
  skin: P.slate,
  ownHead: true,
  // A knight's great helm, plain and flat-topped, split down its middle with the gods' light in the split.
  head: (f) => {
    const [x, y] = f.head;
    const r = f.hr * 1.15;
    return path(`M${n(x - r)} ${n(y + r * 1.1)}V${n(y - r * 0.4)}q0 ${n(-r * 0.9)} ${n(r)} ${n(-r * 0.9)}q${n(r)} 0 ${n(r)} ${n(r * 0.9)}V${n(y + r * 1.1)}z`, P.slate) + stroke(`M${n(x + f.face * r * 0.2)} ${n(y - r * 0.1)}h${n(f.face * r * 0.8)}`, K, 3) + crack(x, y - r * 1.2, x - f.face * r * 0.2, y + r * 1.1, "oath-helm", 0.6);
  },
  // Plate split by cracks of dark light.
  over: (f) => path(`M${n(f.fx - f.h * 0.13)} ${n(f.shoulder)}h${n(f.h * 0.26)}l-3 ${n(f.h * 0.28)}h${n(-f.h * 0.2)}z`, P.slate, 2.6) + crack(f.fx - f.h * 0.06, f.shoulder + 2, f.fx + f.h * 0.04, f.shoulder + f.h * 0.27, "oath-plate", 0.9) + crack(f.fx + f.h * 0.1, f.hip[1] + 6, f.fx + f.h * 0.02, f.fy - f.h * 0.2, "oath-skirt", 0.7),
  // A long sword, its blade cracked through.
  holdFront: (f) => {
    const a = f.pose === "attack" ? 105 : f.pose === "contact" ? 170 : f.pose === "hit" ? 200 : 175;
    const [b, t] = along(f, f.front, a, f.h * 0.6, f.h * 0.1);
    return limb([b, t], P.concrete, 5) + crack(b[0] + (t[0] - b[0]) * 0.5, b[1] + (t[1] - b[1]) * 0.5, t[0], t[1], "oath-blade", 0.4) + limb([reach(f.front[0], f.front[1], a + 90, 10, f.face), reach(f.front[0], f.front[1], a - 90, 10, f.face)], P.slate, 4);
  },
  arms: { idle: [8, 8], attack: [100, 90], hit: [-30, -20], contact: [160, 150] },
};

const SEER: Person = {
  h: 215,
  wide: 0.11,
  hem: 0.16,
  hemAt: 0.01,
  coat: P.concrete,
  shade: P.concrete2,
  legs: P.concrete2,
  feet: K,
  skin: P.paper,
  ownHead: true,
  // A long mask whose eyeholes sit too high, near its top.
  head: (f) => {
    const [x, y] = f.head;
    const r = f.hr;
    return limb([[x, y + r], [x, f.shoulder]], P.paper, f.h * 0.03) + path(`M${n(x - r * 0.75)} ${n(y + r * 1.5)}q${n(-r * 0.15)} ${n(-r * 2.4)} ${n(r * 0.75)} ${n(-r * 3.4)}q${n(r * 0.9)} ${n(r * 1)} ${n(r * 0.75)} ${n(r * 3.4)}z`, P.paper) + `<ellipse cx="${n(x + f.face * r * 0.35)}" cy="${n(y - r * 1.25)}" rx="2" ry="3.4" fill="${K}"/><ellipse cx="${n(x - f.face * r * 0.15)}" cy="${n(y - r * 1.25)}" rx="2" ry="3.4" fill="${K}"/>`;
  },
  // A long finger pointing at where she will fall.
  holdFront: (f) => {
    const [x, y] = f.front;
    const [tx, ty] = reach(x, y, f.frontA, 14, f.face);
    return stroke(`M${n(x)} ${n(y)}L${n(tx)} ${n(ty)}`, K, 5.4) + stroke(`M${n(x)} ${n(y)}L${n(tx)} ${n(ty)}`, P.paper, 2.4);
  },
  arms: { idle: [110, -5], attack: [80, -40], hit: [-30, -70] },
};

const BAILIFF: Person = {
  h: 205,
  wide: 0.15,
  hem: 0.2,
  hemAt: 0.2,
  coat: P.pencil,
  shade: P.key,
  legs: P.uvLight,
  feet: K,
  skin: P.uvLight,
  // Curled horns; a list in one hand and a hook in the other, glinting the gods' violet.
  head: (f) => {
    const [x, y] = f.head;
    const r = f.hr;
    return path(`M${n(x - r * 0.5)} ${n(y - r * 0.8)}q${n(-r * 1.6)} ${n(-r * 0.6)} ${n(-r * 1.4)} ${n(r * 0.9)}q${n(r * 0.2)} ${n(-r * 0.7)} ${n(r * 0.8)} ${n(-r * 0.4)}z`, P.paper3, 2.2) + path(`M${n(x + r * 0.5)} ${n(y - r * 0.8)}q${n(r * 1.6)} ${n(-r * 0.6)} ${n(r * 1.4)} ${n(r * 0.9)}q${n(-r * 0.2)} ${n(-r * 0.7)} ${n(-r * 0.8)} ${n(-r * 0.4)}z`, P.paper3, 2.2);
  },
  holdFront: (f) => {
    const a = f.pose === "attack" ? 100 : f.pose === "hit" ? 170 : 60;
    const [b, t] = along(f, f.front, a, f.h * 0.22, f.h * 0.02);
    return limb([b, t], P.concrete2, 4) + at(t[0], t[1], -f.face * a + 180, stroke("M0 0v10q0 10 10 10q8 0 8 -8", P.uv, 7) + stroke("M0 0v10q0 10 10 10q8 0 8 -8", P.concrete, 3.4));
  },
  holdBack: (f) => at(f.back[0], f.back[1], 0, rect(-6, -4, 12, 30, P.paper, 2) + stroke("M-3 2h6M-3 8h6M-3 14h6M-3 20h4", P.pencil, 1.2)),
  // Hooves under the coat.
  feetDraw: (f, front, back) => path(`M${n(front[0] - 7)} ${n(f.fy)}l3 -10h8l3 10z`, K, 2) + path(`M${n(back[0] - 7)} ${n(f.fy)}l3 -10h8l3 10z`, K, 2),
};

/** The Walking Cathedral: a shrine with a spire on robed bearers' legs, hung with wheels and censers. */
function shrineWalker(pose: Pose): string {
  const fx = 160;
  const fy = 236;
  const st = STANCE[pose];
  const lean = st.lean * 0.6;
  const legs = [-40, -14, 14, 40].map((dx, i) => limb([[fx + dx, fy - 70], [fx + dx + (i % 2 === 0 ? -st.stride : st.stride) * 0.4, fy - 6]], P.verdigrisDeep, 12) + ellipse(fx + dx + (i % 2 === 0 ? -st.stride : st.stride) * 0.4 - 4, fy - 5, 9, 4, K)).join("");
  const hem = path(`M${n(fx - 62)} ${n(fy - 60)}h124l-8 -34h-108z`, P.verdigris);
  const chapel = rect(fx - 52, fy - 170, 104, 78, P.concrete) + flat([[fx - 50, fy - 168], [fx - 20, fy - 168], [fx - 20, fy - 94], [fx - 50, fy - 94]], P.concrete2) + rect(fx - 52, fy - 170, 104, 78, "none");
  const windows = [-30, 0, 30].map((dx) => path(`M${n(fx + dx - 7)} ${n(fy - 104)}v-34q7 -10 14 0v34z`, P.lemon, 2.2)).join("");
  const roof = poly([[fx - 60, fy - 168], [fx, fy - 214], [fx + 60, fy - 168]], P.verdigris) + poly([[fx - 8, fy - 205], [fx, fy - 230], [fx + 8, fy - 205]], P.verdigris);
  const swing = pose === "attack" ? -22 : pose === "hit" ? 18 : 0;
  const wheel = (x: number, y: number): string => stroke(`M${n(x)} ${n(fy - 168)}V${n(y - 9)}`, K, 1.4) + circle(x, y, 9, P.concrete, 2.2) + circle(x, y, 2.5, K, 1);
  const hung = wheel(fx - 66 + swing * 0.3, fy - 140) + wheel(fx + 66 + swing * 0.3, fy - 132) + stroke(`M${n(fx - 54)} ${n(fy - 120)}l${n(-20 + swing)} 34`, K, 1.6) + path(`M${n(fx - 81 + swing)} ${n(fy - 86)}q7 12 14 0z`, P.lemon, 2) + circle(fx - 80 + swing, fy - 96, 4, P.paper, 1.4);
  return figureSvg(320, legs + rot(lean, fx, fy - 60, hem + hung + chapel + windows + roof));
}

/** The Pay Wagon: an armoured wagon on spoked wheels, its cannon toward her, its strongbox on top, the gods' glow in its seams. */
function payWagon(pose: Pose): string {
  const fx = 160;
  const fy = 236;
  const recoil = pose === "attack" ? 14 : pose === "hit" ? 10 : 0;
  const tilt = pose === "hit" ? 5 : pose === "contact" ? -3 : 0;
  const wrecked = pose === "defeat";
  const wheel = (x: number, r: number, off: number): string => circle(x, fy - r, r, P.concrete2) + [0, 45, 90, 135].map((a) => stroke(`M${n(x - Math.cos((a + off) * DEG) * r)} ${n(fy - r - Math.sin((a + off) * DEG) * r)}L${n(x + Math.cos((a + off) * DEG) * r)} ${n(fy - r + Math.sin((a + off) * DEG) * r)}`, K, 2.4)).join("") + circle(x, fy - r, r * 0.22, P.paper, 2);
  const hull = poly([[fx - 120, fy - 50], [fx - 104, fy - 140], [fx + 110, fy - 140], [fx + 128, fy - 50]], P.concrete) + flat([[fx - 116, fy - 54], [fx - 102, fy - 136], [fx - 40, fy - 136], [fx - 44, fy - 54]], P.concrete2) + poly([[fx - 120, fy - 50], [fx - 104, fy - 140], [fx + 110, fy - 140], [fx + 128, fy - 50]], "none");
  const rivets = [-80, -40, 0, 40, 80].map((dx) => `<circle cx="${n(fx + dx)}" cy="${n(fy - 128)}" r="2.2" fill="${K}"/><circle cx="${n(fx + dx)}" cy="${n(fy - 62)}" r="2.2" fill="${K}"/>`).join("");
  const glow = crack(fx + 10, fy - 136, fx + 30, fy - 56, "wagon-seam", 1.2) + crack(fx + 70, fy - 136, fx + 60, fy - 80, "wagon-seam-2", 0.9);
  const box = pose === "contact" ? rect(fx + 6, fy - 186, 64, 40, P.concrete, 3, 3) + path(`M${n(fx + 6)} ${n(fy - 186)}l-8 -22h64l8 22z`, P.concrete2, 3) + rect(fx + 30, fy - 172, 16, 14, P.lemon, 2) : rect(fx + 6, fy - 180, 64, 40, P.concrete, 3, 3) + stroke(`M${n(fx + 6)} ${n(fy - 166)}h64M${n(fx + 6)} ${n(fy - 152)}h64`, K, 2) + rect(fx + 30, fy - 170, 16, 14, P.lemon, 2);
  const droop = wrecked ? 24 : 0;
  const barrel = at(fx - 60 + recoil, fy - 158, -droop, rect(-110, -12, 120, 24, P.slate, 3, 4) + rect(-120, -15, 16, 30, P.slate, 3, 3) + rect(-10, -24, 46, 48, P.concrete2, 3, 6));
  const puff = pose === "attack" ? circle(fx - 196, fy - 160, 18, P.paper, 2.4) + circle(fx - 214, fy - 176, 12, P.paper, 2.2) + circle(fx - 212, fy - 142, 10, P.paper, 2) : "";
  const wheels = wrecked ? wheel(fx - 76, 46, 20) + at(fx + 120, fy - 18, 70, `<g transform="translate(${n(-fx - 76)} ${n(-fy + 46)})">${wheel(fx + 76, 46, 0)}</g>`) : wheel(fx - 76, 46, recoil) + wheel(fx + 76, 46, recoil);
  // The Levy's war wagon, not a box on wheels (the T7 verifier's finding 10, 2026-12-15): two poles with the Levy's
  // pennants, a stack smoking paper, a ram of iron spikes toward her, the pay chests chained on its flank.
  const pole = (x: number, ink: string): string => limb([[x, fy - 140], [x, fy - 224]], P.pencil, 3) + poly([[x, fy - 224], [x - 30, fy - 214], [x, fy - 204]], ink, 2.2);
  const flags = pole(fx + 92, P.cobalt) + pole(fx + 112, P.lemon);
  const stack = rect(fx - 30, fy - 176, 16, 38, P.slate, 2.6) + (wrecked ? "" : circle(fx - 22, fy - 186, 8, P.paper, 2) + circle(fx - 14, fy - 200, 6, P.paper, 1.8));
  const ram = poly([[fx - 120, fy - 50], [fx - 146, fy - 40], [fx - 120, fy - 30]], P.concrete2, 2.4) + poly([[fx - 112, fy - 76], [fx - 138, fy - 66], [fx - 114, fy - 58]], P.concrete2, 2.4);
  const chests = rect(fx + 20, fy - 104, 30, 22, P.lemon, 2.2, 2) + rect(fx + 56, fy - 104, 30, 22, P.lemon, 2.2, 2) + stroke(`M${n(fx + 14)} ${n(fy - 96)}h78`, P.pencil, 2.4);
  const body = rot(tilt + (wrecked ? 8 : 0), fx + 100, fy - 10, flags + stack + barrel + hull + rivets + glow + chests + ram + box) + wheels + puff;
  return figureSvg(400, `<g transform="translate(60 0)">${body}</g>`);
}

/** Scuff, if her finals were missing: a small, slight woman in her twenties in a verdigris parka on her board, facing right. */
const SCUFF: Person = {
  h: 170,
  wide: 0.14,
  hem: 0.17,
  hemAt: 0.4,
  coat: P.verdigris,
  shade: P.verdigrisDeep,
  legs: P.pencil,
  feet: P.paper,
  skin: P.paper,
  head: (f) => path(`M${n(f.head[0] - f.hr * 1.1)} ${n(f.head[1])}q0 ${n(-f.hr * 1.3)} ${n(f.hr * 1.1)} ${n(-f.hr * 1.2)}q${n(f.hr * 1.2)} 0 ${n(f.hr * 1.1)} ${n(f.hr * 1.1)}l${n(-f.hr * 0.4)} ${n(-f.hr * 0.3)}z`, K, 2.2),
  feetDraw: (f, front, back) => path(`M${n(back[0] - 18)} ${n(f.fy - 10)}H${n(front[0] + 18)}q8 -2 10 -8`, P.paper, 2.6) + circle(back[0] - 6, f.fy - 4, 4, P.paper, 1.8) + circle(front[0] + 6, f.fy - 4, 4, P.paper, 1.8),
};

const WHEELS: Person = {
  h: 165,
  wide: 0.14,
  hem: 0.15,
  hemAt: 0.36,
  coat: P.olive,
  shade: P.oliveDeep,
  legs: P.concrete2,
  feet: P.paper,
  skin: P.paper,
  over: (f) => path(`M${n(f.fx - 14)} ${n(f.shoulder - 2)}q14 10 28 0l-2 8q-12 6 -24 0z`, P.lemon, 2.2),
  feetDraw: (f, front, back) => circle(front[0] - 6, f.fy - 6, 6, P.paper, 2) + circle(front[0] + 6, f.fy - 6, 6, P.paper, 2) + circle(back[0] - 6, f.fy - 6, 6, P.paper, 2) + circle(back[0] + 6, f.fy - 6, 6, P.paper, 2),
};

const VELVET: Person = {
  h: 215,
  wide: 0.12,
  hem: 0.16,
  hemAt: 0.08,
  coat: P.pencil,
  shade: P.key,
  legs: P.pencil,
  feet: K,
  skin: P.paper,
  over: (f) => stroke(`M${n(f.fx - f.h * 0.1)} ${n(f.shoulder + 8)}q4 30 0 60`, P.uvLight, 2.4),
  feetDraw: (f, front, back) => stroke(`M${n(front[0] + f.face * 26)} ${n(f.fy)}H${n(back[0] - f.face * 26)}`, P.uv, 3) + path(`M${n(front[0] + f.face * 24)} ${n(f.fy - 12)}H${n(back[0] - f.face * 24)}`, K, 4),
};

/**
 * A person's box: wide enough for what each holds out toward her at rest. At 160 the Provosts', the Sisters', the Owing's,
 * the Licensed's, the Mummers', the Forewarned's and the Bailiff's props ran past its edge and the stage drew them cut
 * (art/spans/measure.mjs, T7 r1 fixer, 2026-12-15).
 */
const PERSON_W = 220;

/** Every figure the client may stand, by its art key's id (`enemy/<id>`, or `hero`, `player`, `mentor`, `villain`). */
const FIGURES: Readonly<Record<string, FigureSpec>> = {
  // ---- the Levy (conscripts) ----
  trooper: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(LEVY({ h: 192 }), p, PERSON_W / 2)) },
  sergeant: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person({ ...LEVY({ h: 205, extra: stripes }), holdBack: orderPaper }, p, PERSON_W / 2)) },
  front_trooper: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(LEVY({ h: 192, extra: blanket }), p, PERSON_W / 2)) },
  deep_trooper: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person({ ...LEVY({ h: 186, hold: crutch }), arms: { idle: [20, -10], attack: [70, -30] } }, p, PERSON_W / 2)) },
  // ---- the Provosts (officers) ----
  provost: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(PROVOST(200, false), p, PERSON_W / 2)) },
  marshal: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(PROVOST(222, true), p, PERSON_W / 2)) },
  // ---- the Sisters of the Stair (nuns) ----
  sister: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(SISTER, p, PERSON_W / 2)) },
  // ---- the Wrights (priests) ----
  wright: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(WRIGHT(196), p, PERSON_W / 2)) },
  shrine_walker: { w: 320, draw: shrineWalker },
  // ---- the Unbending (knights) ----
  knight: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(UNBENDING(198, false), p, PERSON_W / 2)) },
  knight_captain: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(UNBENDING(206, true), p, PERSON_W / 2)) },
  // ---- the Attendants (keepers) ----
  attendant: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(ATTENDANT(214, (f) => glaive(f, f.pose === "attack" ? 120 : f.pose === "hit" ? 200 : 178)), p, PERSON_W / 2)) },
  crater_attendant: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(ATTENDANT(214, (f) => ropePost(f.front[0], f.front[1] + 26) + stroke(`M${n(f.front[0])} ${n(f.front[1] - 8)}q${n(-f.face * 30)} 24 ${n(-f.face * 50)} 10`, P.plum, 6)), p, PERSON_W / 2)) },
  deep_attendant: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(ATTENDANT(220, (f) => at(f.front[0], f.front[1], 0, path("M-8 0q8 -14 16 0v14q-8 6 -16 0z", P.paper, 2.2))), p, PERSON_W / 2)) },
  framer: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(ATTENDANT(214, (f) => { const [x, y] = f.front; return stroke(`M${n(x - 26)} ${n(y - 34)}h52v68h-52z`, P.lemon, 8) + stroke(`M${n(x - 21)} ${n(y - 29)}h42v58h-42z`, K, 1.4); }), p, PERSON_W / 2)) },
  lord: { w: 280, draw: (p) => figureSvg(280, person(LORD, p, 140)) },
  // ---- the Greedyguts (brutes) ----
  brute: { w: 320, draw: (p) => brute(p, false) },
  cook: { w: 320, draw: (p) => brute(p, true) },
  // ---- the Teeming (swarm) ----
  crawler: { w: 320, draw: (p) => teeming(p, false, "crawler") },
  swarm_mother: { w: 320, draw: (p) => teeming(p, true, "swarm_mother") },
  // ---- the Bought (debtors), the Licensed, the Huntsman, the Mummers, the Oathless, the Forewarned, the Bailiffs ----
  bought: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(OWING, p, PERSON_W / 2)) },
  privateer: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(PRIVATEER, p, PERSON_W / 2)) },
  huntsman: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(HUNTSMAN, p, PERSON_W / 2)) },
  mummer: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(MUMMER, p, PERSON_W / 2)) },
  critic: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(CRITIC, p, PERSON_W / 2)) },
  oathless: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(OATHLESS, p, PERSON_W / 2)) },
  seer: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(SEER, p, PERSON_W / 2)) },
  bailiff: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(BAILIFF, p, PERSON_W / 2)) },
  // T4 r4 (2026-12-20): one Bailiff a god (LN617) and the rails' Bailiffs on Velvet's account (LN633) draw as the Bailiff;
  // Velvet at the Last Park as she is drawn in the story's scenes; the Receiver who stands up out of her as the Bailiff
  // until the look draws him (the 3D look's own figure is client/skin/receiver.ts).
  bailiff_spin: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(BAILIFF, p, PERSON_W / 2)) },
  bailiff_grind: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(BAILIFF, p, PERSON_W / 2)) },
  bailiff_hands: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(BAILIFF, p, PERSON_W / 2)) },
  bailiff_flip: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(BAILIFF, p, PERSON_W / 2)) },
  rails_bailiff: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(BAILIFF, p, PERSON_W / 2)) },
  velvet: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(VELVET, p, PERSON_W / 2)) },
  receiver: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(BAILIFF, p, PERSON_W / 2)) },
  // ---- the bosses' own ----
  pay_wagon: { w: 400, draw: payWagon },
  // ---- her side, if their finals were missing ----
  player: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(SCUFF, p, PERSON_W / 2, 1), 1) },
  mentor: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(WHEELS, p, PERSON_W / 2, 1), 1) },
  villain: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(VELVET, p, PERSON_W / 2)) },
  // The armoured knights' painted id, drawn as the Sentry if its final were missing.
  unbending: { w: PERSON_W, draw: (p) => figureSvg(PERSON_W, person(UNBENDING(198, false), p, PERSON_W / 2)) },
};

/** The figure an art key names (`hero`, `player`, `player~<gods>`, `enemy/<id>`, `person/<id>`, `char/<id>`), or null. */
export function figureId(art: string): string | null {
  // Scuff's keys: `hero`, `player`, and `player~<gods>` with the gods whose blessings she holds (shape.tsx `heroArt`).
  if (art === "hero" || /^(?:hero|player)~/.test(art)) return "player";
  const m = /^(?:enemy|person|char)\/([a-z0-9_]+)$/.exec(art);
  if (m !== null) return m[1]!;
  return art in FIGURES ? art : null;
}

/** The ids drawn as figures here (every foe of the pack among them: look.test.tsx). */
export const FIGURE_IDS: readonly string[] = Object.keys(FIGURES);

/** A figure's poses as the stage takes them: a boss's five, everyone else's three, idle first. */
export function posesOf(id: string): readonly Pose[] {
  const role = (game.content.enemies as Readonly<Record<string, { readonly role?: string }>>)[id]?.role;
  return role === "boss" ? BOSS_POSES : FIGURE_POSES;
}

// ---- the places ---------------------------------------------------------------------------------------------------------

/** An act's place, drawn across the top of a w by h page (`top` its foot), in the act's own inks. */
function skyline(act: number, w: number, top: number, seed: string): string {
  const h = hashId(seed);
  let out = "";
  if (act === 2) {
    // The front: a low cloud lit cold from beneath (packet section 4), signal smoke, a broken flyover, wire, a wreck, the far pot.
    out += `<rect width="${w}" height="${n(top)}" fill="${P.haze}"/>`;
    out += path(`M${n(w * 0.3)} ${n(top * 0.35)}q${n(w * 0.06)} ${n(-top * 0.25)} ${n(w * 0.14)} ${n(-top * 0.12)}q${n(w * 0.08)} ${n(-top * 0.2)} ${n(w * 0.16)} 0q${n(w * 0.08)} ${n(top * 0.05)} ${n(w * 0.06)} ${n(top * 0.2)}q${n(-w * 0.18)} ${n(top * 0.12)} ${n(-w * 0.36)} ${n(-top * 0.08)}z`, P.lemon, 2);
    out += rect(w * 0.04, top * 0.42, w * 0.3, top * 0.1, P.concrete2, 3) + rect(w * 0.08, top * 0.52, w * 0.03, top * 0.48, P.concrete2, 3) + rect(w * 0.24, top * 0.52, w * 0.03, top * 0.48, P.concrete2, 3);
    out += path(`M${n(w * 0.58)} ${n(top * 0.98)}l${n(w * 0.03)} ${n(-top * 0.22)}h${n(w * 0.16)}l${n(w * 0.04)} ${n(top * 0.22)}z`, P.verdigris, 3) + rect(w * 0.64, top * 0.66, w * 0.07, top * 0.1, P.verdigris, 3) + stroke(`M${n(w * 0.64)} ${n(top * 0.7)}h${n(-w * 0.08)}`, K, 5);
    out += path(`M${n(w * 0.84)} ${n(top * 0.9)}q0 ${n(-top * 0.4)} ${n(w * 0.06)} ${n(-top * 0.4)}q${n(w * 0.06)} 0 ${n(w * 0.06)} ${n(top * 0.4)}z`, P.slate, 3);
    for (let i = 0; i < 6; i++) out += circle(w * (0.36 + i * 0.035), top * 0.92, top * 0.04, "none", 2);
    out += `<rect y="${n(top * 0.98)}" width="${w}" height="${n(top * 0.04)}" fill="${K}"/>`;
  } else if (act === 3) {
    // The dome: pale ribs, slivers of azure noon, exhibits on plinths, a plum rope on lemon posts.
    out += `<rect width="${w}" height="${n(top)}" fill="${P.concrete}"/>`;
    for (let i = 0; i < 5; i++) out += rect(w * (0.08 + i * 0.2), 0, w * 0.04, top * 0.7, P.azure, 0);
    out += stroke(`M0 ${n(top * 0.72)}H${w}`, K, 3);
    out += path(`M${n(w * 0.06)} ${n(top * 0.92)}v${n(-top * 0.16)}h${n(w * 0.05)}v${n(-top * 0.06)}h${n(w * 0.05)}v${n(-top * 0.06)}h${n(w * 0.05)}v${n(top * 0.28)}z`, P.concrete2, 3);
    out += rect(w * 0.6, top * 0.74, w * 0.22, top * 0.18, P.cyan, 3);
    for (let i = 0; i < 9; i++) out += rect(w * (0.05 + i * 0.11), top * 0.8, w * 0.012, top * 0.18, P.lemon, 2);
    out += stroke(Array.from({ length: 8 }, (_, i) => `M${n(w * (0.056 + i * 0.11))} ${n(top * 0.82)}q${n(w * 0.055)} ${n(top * 0.1)} ${n(w * 0.11)} 0`).join(""), P.plum, 5);
  } else if (act >= 4) {
    // The Last Park in the dark: the dust sheet's folds over it, a ramp, a stair set and a bowl in white concrete nobody
    // has touched, and the four gods' signs lit in dark light, one over each.
    out += `<rect width="${w}" height="${n(top)}" fill="${P.key}"/>`;
    const folds = 14;
    for (let i = 0; i < folds; i++) out += flat([[(w * i) / folds, 0], [(w * (i + 0.62)) / folds, 0], [(w * (i + 0.5)) / folds, top * (0.5 + 0.1 * ((h >>> i) % 3))], [(w * (i + 0.12)) / folds, top * 0.46]], P.slate);
    out += path(`M${n(w * 0.04)} ${n(top * 0.96)}q${n(w * 0.16)} 0 ${n(w * 0.17)} ${n(-top * 0.5)}h${n(w * 0.05)}v${n(top * 0.5)}z`, P.concrete, 3);
    out += path(`M${n(w * 0.34)} ${n(top * 0.96)}v${n(-top * 0.36)}h${n(w * 0.05)}v${n(top * 0.12)}h${n(w * 0.03)}v${n(top * 0.12)}h${n(w * 0.03)}v${n(top * 0.12)}z`, P.concrete2, 3) + stroke(`M${n(w * 0.36)} ${n(top * 0.42)}l${n(w * 0.12)} ${n(top * 0.36)}`, P.paper, 5);
    out += path(`M${n(w * 0.56)} ${n(top * 0.6)}h${n(w * 0.38)}q${n(-w * 0.02)} ${n(top * 0.36)} ${n(-w * 0.19)} ${n(top * 0.36)}t${n(-w * 0.19)} ${n(-top * 0.36)}z`, P.concrete, 3);
    const lit = (k: keyof typeof symbols, x: number): string => at(w * x, top * 0.26, 0, `<path fill-rule="evenodd" d="${symbols[k]}" fill="${P.uv}" transform="scale(${n(top / 90)})"/>`);
    out += lit("spin", 0.13) + lit("grind", 0.4) + lit("flip", 0.62) + lit("hands", 0.86);
    out += `<rect y="${n(top * 0.96)}" width="${w}" height="${n(top * 0.04)}" fill="${K}"/>`;
  } else out += cathedralCity(w, top, h);
  return out;
}

/**
 * Act 1's place, the cathedral city (LN314 finding 3): a cold cobalt haze and a paper searchlight over a crowd of slender
 * spires in pale stone, each with its tall verdigris needle, and the cathedral in their middle, its two towers either
 * side of a rose window over a pointed door; two bell towers with lemon windows; the old wall along the foot. The
 * squat towers it was drawn with before read as a row of houses once the run page's band flattened them (the T7
 * verifier's finding 12, 2026-12-15). Drawn at its own height, never scaled flat.
 */
function cathedralCity(w: number, top: number, seed: number): string {
  let out = `<rect width="${w}" height="${n(top)}" fill="${P.cobalt}"/>`;
  out += flat([[w * 0.55, 0], [w * 0.6, 0], [w * 0.24, top * 0.7], [w * 0.2, top * 0.64]], P.paper);
  const foot = top * 0.86;
  // A spire: a slender stone shaft, a lemon lancet, a verdigris needle three widths tall.
  const spire = (cx: number, sw: number, sh: number): string =>
    rect(cx - sw / 2, foot - sh, sw, sh, P.concrete, 2.4) + poly([[cx - sw / 2 - 1, foot - sh], [cx, foot - sh - sw * 3.2], [cx + sw / 2 + 1, foot - sh]], P.verdigris, 2.4) + path(`M${n(cx - sw * 0.18)} ${n(foot - sh * 0.45)}v${n(-sh * 0.22)}q${n(sw * 0.18)} ${n(-sw * 0.4)} ${n(sw * 0.36)} 0v${n(sh * 0.22)}z`, P.lemon, 1.6);
  const count = Math.max(10, Math.round(w / 70));
  for (let i = 0; i < count; i++) {
    const cx = w * ((i + 0.5) / count) + (((seed >>> i % 24) % 9) - 4) * w * 0.002;
    if (Math.abs(cx - w * 0.5) < w * 0.11) continue;
    const sw = Math.max(8, w * (0.011 + ((seed >>> (i + 3) % 24) % 4) * 0.003));
    out += spire(cx, sw, top * (0.3 + ((seed >>> (i + 7) % 24) % 5) * 0.06));
  }
  // Two bell towers, square, a dome of verdigris each.
  for (const x of [0.3, 0.71]) {
    const bw = w * 0.034;
    const bh = top * 0.5;
    const cx = w * x;
    out += rect(cx - bw / 2, foot - bh, bw, bh, P.concrete2, 2.4) + path(`M${n(cx - bw / 2)} ${n(foot - bh)}q${n(bw / 2)} ${n(-bw * 0.9)} ${n(bw)} 0z`, P.verdigris, 2.4) + path(`M${n(cx - bw * 0.22)} ${n(foot - bh * 0.6)}v${n(-bh * 0.22)}q${n(bw * 0.22)} ${n(-bw * 0.3)} ${n(bw * 0.44)} 0v${n(bh * 0.22)}z`, P.lemon, 1.6);
  }
  // The cathedral: two towers either side of the nave's gable, its rose window and its door.
  const c = w * 0.5;
  const nave = w * 0.12;
  const tw = w * 0.024;
  const rose = Math.min(nave * 0.2, top * 0.12);
  out += spire(c - nave / 2 - tw / 2, tw, top * 0.74) + spire(c + nave / 2 + tw / 2, tw, top * 0.74);
  out += poly([[c - nave / 2, foot], [c - nave / 2, foot - top * 0.42], [c, foot - top * 0.66], [c + nave / 2, foot - top * 0.42], [c + nave / 2, foot]], P.concrete, 2.6);
  out += circle(c, foot - top * 0.4, rose, P.lemon, 2.4) + stroke(`M${n(c - rose)} ${n(foot - top * 0.4)}h${n(2 * rose)}M${n(c)} ${n(foot - top * 0.4 - rose)}v${n(2 * rose)}`, K, 1.6);
  out += path(`M${n(c - nave * 0.1)} ${n(foot)}v${n(-top * 0.12)}q${n(nave * 0.1)} ${n(-top * 0.1)} ${n(nave * 0.2)} 0v${n(top * 0.12)}z`, P.keyDeep, 2);
  // The old wall along the foot, its battlements.
  out += rect(0, foot, w, top - foot, P.concrete2, 2.4);
  const merlons = Math.max(12, Math.round(w / 64));
  for (let i = 0; i < merlons; i++) out += rect((i + 0.2) * (w / merlons), foot - top * 0.04, (w / merlons) * 0.5, top * 0.04, P.concrete2, 1.6);
  return out;
}

/** A plate: the place in its top four tenths, the dark ground under it (LN314), a long level line where the figures stand. */
function plate(act: number, seed: string): string {
  const w = 1600;
  const h = 900;
  const top = h * 0.4;
  return pictureSvg(w, h, skyline(act, w, top, seed) + `<rect y="${n(top)}" width="${w}" height="${n(h - top)}" fill="${P.key}"/>` + stroke(`M0 ${n(h * 0.72)}H${w}`, P.pencil, 3));
}

/**
 * Who stands for a speaker of the story's cast in a scene's picture: the figure drawn for that person or party here.
 * The dark gods are never drawn (they speak from the dark). A cast member with no figure is left out.
 */
export const CAST_FIGURE: Readonly<Record<string, string>> = {
  mentor: "mentor",
  villain: "villain",
  // Nibs, the young Greedygut who wants a go on her board (T7 r2, looker-screen 5: he said eight lines and was never drawn).
  tagalong: "brute",
  floater: "villain",
  chaser: "sergeant",
  "boss-1": "marshal",
  "boss-2": "cook",
  "boss-3": "lord",
  sweeper: "attendant",
  ranker: "trooper",
  priest: "wright",
  nun: "sister",
  marshal: "marshal",
  deputy: "provost",
  plated: "knight",
  scout: "brute",
  raider: "privateer",
  restless: "bought",
  hunter: "huntsman",
  clown: "mummer",
  reviewer: "critic",
  hanger: "framer",
  turncoat: "oathless",
  seer: "seer",
  taker: "bailiff",
};

/** The figures who speak in a scene of the story, by its key, in the order they first speak: at most three. */
export function sceneSpeakers(key: string): readonly string[] {
  const scene = story.scenes.find((x) => x.key === key);
  if (scene === undefined) return [];
  const lines = [...(scene.opening === undefined ? [] : [scene.opening]), ...(scene.lines ?? []), ...(scene.close === undefined ? [] : [scene.close])];
  const ids = lines.filter((l) => l.text !== "").flatMap((l) => (CAST_FIGURE[l.by] === undefined ? [] : [CAST_FIGURE[l.by]!]));
  return [...new Set(ids)].slice(0, 3);
}

/** A figure drawn into a picture with its feet at (x, feet), `h` tall: its own drawing, faced as its stand-in faces. */
function figureAt(id: string, x: number, feet: number, h: number): string {
  const f = FIGURES[id];
  if (f === undefined) return "";
  const w = (f.w * h) / 240;
  return f.draw("idle").replace(/^<svg xmlns="[^"]*"/, `<svg x="${n(x - w / 2)}" y="${n(feet - h)}" width="${n(w)}" height="${n(h)}"`);
}

/**
 * A picture of a scene: the act's place, the dark ground, Scuff on it, and each one who speaks in it standing across
 * from her (T7 r1 p1 fixer, 2026-12-15; the lookers' found 5, 7 and 9: a1-home's Velvet and Wheels, a1-mid's Attendant
 * and Lord Alabaster were named and never drawn). The dark gods speak from the dark and are not drawn.
 */
function scenePicture(act: number, seed: string): string {
  const w = 1600;
  const h = 900;
  const feet = h * 0.72;
  const key = seed.startsWith("scene/") ? seed.slice("scene/".length) : "";
  const who = sceneSpeakers(key);
  const x = who.length === 0 ? 300 + (hashId(seed) % 900) : 360;
  const people = who.map((id, i) => figureAt(id, 760 + i * 320, feet, 330)).join("");
  return pictureSvg(w, h, skyline(act, w, h * 0.45, seed) + `<rect y="${n(h * 0.45)}" width="${w}" height="${n(h * 0.55)}" fill="${P.key}"/>` + at(x, feet - 236 * 1.3, 0, person(SCUFF, "idle", 0, 1), 1.3) + people);
}

/** A page of the zine: paper, its gutter, old pencil lines. */
function zinePage(w: number, h: number, seed: string, body: string): string {
  const s = hashId(seed);
  let pencil = "";
  for (let i = 0; i < 7; i++) {
    const y = h * (0.3 + i * 0.09) + (((s >>> i) % 9) - 4);
    pencil += `M${n(w * 0.04)} ${n(y)}Q${n(w * 0.3)} ${n(y + (((s >>> (i + 4)) % 15) - 7))} ${n(w * 0.47)} ${n(y + 3)}M${n(w * 0.53)} ${n(y - 2)}Q${n(w * 0.7)} ${n(y + (((s >>> (i + 9)) % 15) - 7))} ${n(w * 0.96)} ${n(y + 1)}`;
  }
  // Soot-dark and water-stained, burnt at its edges (packet section 7: "never a bright sheet"), with a few small stains
  // in its corners, clear of the stops.
  const stains = [0.08, 0.91].flatMap((x, i) => [0.18, 0.86].map((y, j) => `<ellipse cx="${n(w * x)}" cy="${n(h * y)}" rx="${n(w * (0.035 + (((s >>> (i * 2 + j)) % 5) * 0.006)))}" ry="${n(h * 0.04)}" fill="${P.stain}" opacity="0.7"/>`)).join("");
  const burnt = `<rect x="${n(w * 0.006)}" y="${n(h * 0.01)}" width="${n(w * 0.988)}" height="${n(h * 0.98)}" fill="none" stroke="${P.burn}" stroke-width="${n(Math.min(w, h) * 0.03)}" stroke-linejoin="round" opacity="0.85"/>`;
  return pictureSvg(w, h, `<rect width="${w}" height="${h}" fill="${P.page}"/>` + flat([[w * 0.47, 0], [w * 0.5, 0], [w * 0.5, h], [w * 0.47, h]], P.page2) + flat([[w * 0.5, 0], [w * 0.515, 0], [w * 0.515, h], [w * 0.5, h]], P.burn) + stains + stroke(pencil, P.paper3, 2) + body + burnt);
}

/**
 * The intro's second picture (the bible's `a1-intro`, its `when`): her shop, the zine held open on a hand-drawn pool
 * with 720 scrawled up its wall. The digits are the story's (VOICE.md: "the digits are painted on the pool's wall").
 */
function introZine(): string {
  const w = 1600;
  const h = 900;
  const shelf = rect(0, 0, w, h * 0.3, P.pencil, 0) + [0, 1, 2, 3, 4, 5, 6].map((i) => path(`M${n(120 + i * 200)} ${n(h * 0.28)}v${n(-h * 0.22)}q30 -20 60 0v${n(h * 0.22)}z`, i % 2 === 0 ? P.concrete2 : P.paper3, 4)).join("");
  const counter = rect(0, h * 0.86, w, h * 0.14, P.slate, 4);
  // Its two soot-darkened pages (the art tables' `intro_zine`), lit by the one caged work lamp.
  const pages = path(`M${n(w * 0.2)} ${n(h * 0.86)}l${n(w * 0.04)} ${n(-h * 0.56)}h${n(w * 0.27)}q${n(w * 0.02)} 10 ${n(w * 0.04)} 0h${n(w * 0.27)}l${n(w * 0.04)} ${n(h * 0.56)}z`, P.paper2, 5) + stroke(`M${n(w * 0.5)} ${n(h * 0.31)}V${n(h * 0.86)}`, P.page2, 4);
  const lamp = `<circle cx="${n(w * 0.62)}" cy="${n(h * 0.1)}" r="${n(h * 0.03)}" fill="${P.lemon}"/>`;
  const pool = path(`M${n(w * 0.56)} ${n(h * 0.45)}q${n(w * 0.01)} ${n(h * 0.3)} ${n(w * 0.13)} ${n(h * 0.3)}q${n(w * 0.12)} 0 ${n(w * 0.13)} ${n(-h * 0.3)}`, "none", 5) + stroke(`M${n(w * 0.54)} ${n(h * 0.45)}H${n(w * 0.84)}`, K, 6);
  const digits = `<text x="${n(w * 0.785)}" y="${n(h * 0.66)}" transform="rotate(-62 ${n(w * 0.785)} ${n(h * 0.66)})" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-size="${n(h * 0.09)}" fill="${P.chalk}">720</text>`;
  const notes = stroke(`M${n(w * 0.27)} ${n(h * 0.4)}h${n(w * 0.18)}M${n(w * 0.27)} ${n(h * 0.46)}h${n(w * 0.15)}M${n(w * 0.27)} ${n(h * 0.52)}h${n(w * 0.17)}M${n(w * 0.27)} ${n(h * 0.58)}h${n(w * 0.12)}`, P.pencil, 3);
  const hands = ellipse(w * 0.2, h * 0.72, 36, 22, P.paper) + ellipse(w * 0.8, h * 0.72, 36, 22, P.paper);
  // Wheels, who speaks over it, behind her counter at the right (the rules looker's found 5: she was first drawn at the stash).
  const wheels = figureAt("mentor", w * 0.9, h * 0.9, h * 0.62);
  return pictureSvg(w, h, `<rect width="${w}" height="${h}" fill="${P.key}"/>` + shelf + lamp + wheels + counter + pages + pool + digits + notes + hands);
}

/**
 * The intro's third picture (the bible's `a1-intro`, its third `when`): the whole road as a page of the zine, with four
 * blots of black ink in its margins, each in the shape of one kind of trick's sign (the look's own symbol, LN617, LN624),
 * DON'T written over it and its god's name beside it in an old skater's hand.
 */
function introRoad(): string {
  const w = 1600;
  const h = 900;
  const road = stroke(`M${n(w * 0.08)} ${n(h * 0.86)}C${n(w * 0.3)} ${n(h * 0.7)} ${n(w * 0.2)} ${n(h * 0.4)} ${n(w * 0.45)} ${n(h * 0.45)}S${n(w * 0.7)} ${n(h * 0.75)} ${n(w * 0.88)} ${n(h * 0.2)}`, P.pencil, 6) + stroke(`M${n(w * 0.08)} ${n(h * 0.86)}C${n(w * 0.3)} ${n(h * 0.7)} ${n(w * 0.2)} ${n(h * 0.4)} ${n(w * 0.45)} ${n(h * 0.45)}`, P.pen, 6);
  const pool = ellipse(w * 0.88, h * 0.16, 60, 26, P.cyan, 4);
  const lettering = (x: number, y: number, size: number, text: string): string => `<text x="${n(x)}" y="${n(y)}" text-anchor="middle" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" font-size="${n(size)}" fill="${P.chalk}">${text}</text>`;
  const blot = (kind: keyof typeof symbols, x: number, y: number, s: number): string =>
    at(x, y, 0, `<path fill-rule="evenodd" d="${symbols[kind]}" fill="${P.key}" stroke="${P.uv}" stroke-width="1.4" transform="scale(4)"/>` + lettering(0, 10, 24, "DON'T") + lettering(0, 84, 22, gods[kind].name), s);
  const city = at(w * 0.08, h * 0.86, 0, rect(-20, -60, 18, 60, P.concrete, 3) + poly([[-22, -60], [-11, -84], [0, -60]], P.verdigris, 3) + rect(4, -44, 16, 44, P.concrete, 3) + poly([[2, -44], [12, -64], [22, -44]], P.verdigris, 3));
  const blots = blot("spin", w * 0.1, h * 0.2, 1.1) + blot("grind", w * 0.62, h * 0.13, 0.95) + blot("flip", w * 0.9, h * 0.72, 1.05) + blot("hands", w * 0.38, h * 0.78, 0.95);
  return zinePage(w, h, "intro-road", road + pool + city + blots);
}

/**
 * A word scrawled in chalk across a picture `w` by `h` (DON'T on the gods' gift, offer.tsx): lettering that is the
 * picture's, drawn into it, so no reader takes it for words on the page. Regression (T7 r5, the cold read: the gift's
 * DON'T read as words, three readers of three would cut it, and ran into the tile's words, "DON'Tthe Kick More").
 */
export function scrawl(text: string, w: number, h: number): string {
  return pictureSvg(w, h, `<text x="${n(w * 0.12)}" y="${n(h * 0.74)}" transform="rotate(-9 ${n(w * 0.12)} ${n(h * 0.74)})" font-family="Arial Narrow, Arial, sans-serif" font-weight="700" letter-spacing="1" font-size="${n(h * 0.2)}" fill="${P.chalk}" opacity="0.85">${text.replace(/'/g, "&#39;")}</text>`);
}

/** The share of the map's page its skyline's band takes, over the stops (grid.tsx keeps its stops under it). */
export const MAP_SKY = 0.15;

/**
 * The zine's double page an act is travelled on (RunMap's backdrop), drawn at the page's own size: the act's skyline
 * along the top at its own height, old pencil streets under it. Drawn at a fixed size and sliced to the page's shape,
 * the band was cut off a wide page (the map over the gods' offer) and flattened on the rest (the T7 verifier's finding
 * 12, 2026-12-15).
 */
export function mapPage(act: number, w = 1600, h = 1000): string {
  // The skyline is the act's place seen through the night's soot: a dim silhouette, never the page's brightest part (T7
  // r6, looker-screen 5 and first-timer 5: at full strength its pale spires and green needles read as a flat cartoon).
  return zinePage(w, h, `map-${act}`, `<g opacity="0.42">${skyline(act, w, h * MAP_SKY, `map-${act}`)}</g><rect width="${w}" height="${n(h * MAP_SKY)}" fill="${P.burn}" opacity="0.25"/>`);
}

/** A card's picture: Scuff doing the trick's kind over the act's inks. */
function cardPicture(id: string): string {
  const w = 400;
  const h = 200;
  const line = (game.content.cards as Readonly<Record<string, { readonly mech?: { readonly line?: { readonly kind?: string | null; readonly symbols?: readonly [Readonly<Record<string, number>>, unknown] } } }>>)[id]?.mech?.line;
  const kind = line?.kind ?? null;
  const half = line?.symbols?.[0]["spin"] ?? 0;
  const sky = `<rect width="${w}" height="${h}" fill="${P.cobalt}"/><rect y="${h * 0.7}" width="${w}" height="${h * 0.3}" fill="${P.key}"/>`;
  const her = at(w * 0.5, h * 0.7 - 236 * 0.36, kind === "spin" ? -20 : 0, person(SCUFF, kind === "hands" ? "attack" : "idle", 0, 1), 0.36);
  let mark = "";
  if (kind === "grind") mark = limb([[w * 0.15, h * 0.66], [w * 0.85, h * 0.6]], P.concrete, 5);
  else if (kind === "flip") mark = stroke(`M${n(w * 0.38)} ${n(h * 0.75)}q${n(w * 0.12)} 24 ${n(w * 0.24)} 0`, P.paper, 4) + stroke(`M${n(w * 0.6)} ${n(h * 0.68)}l8 8l-10 4`, P.paper, 4);
  else if (kind === "spin") for (let i = 0; i < Math.max(1, half); i++) mark += stroke(`M${n(w * 0.5 - 50 - i * 12)} ${n(h * 0.4)}a${n(54 + i * 12)} ${n(26 + i * 6)} 0 0 0 ${n(108 + i * 24)} 0`, P.paper, 3);
  else if (kind === null && line !== undefined) mark = path(`M${n(w * 0.2)} ${n(h * 0.92)}v-20h40v-20h40v-20h40v60z`, P.concrete2, 3);
  else mark = circle(w * 0.78, h * 0.3, 26, P.paper, 3);
  return pictureSvg(w, h, sky + mark + her);
}

/** A board part by what its name says: bearings, wheels, trucks, grip tape, a deck or a kicktail, pads, a receipt. */
/**
 * What a part is made of, by the first word of its name, drawn on its class's shape: two bearings, two decks, two
 * of anything were one picture (T7 r1 p1 fixer, 2026-12-15; the screen looker's found 9: Marble and Bell-Metal Bearings
 * offered side by side as twins).
 */
function material(id: string): { readonly ink: string; readonly mark: string } {
  if (id.startsWith("marble")) return { ink: P.paper, mark: stroke("M30 36q10 8 6 18t10 16M58 30q-4 12 8 20", P.pencil, 2) };
  if (id.startsWith("bell")) return { ink: P.lemon, mark: path("M42 40h16l-2 -3v-6a6 6 0 0 0 -12 0v6z", P.lemon, 2) };
  if (id.startsWith("hook")) return { ink: P.concrete, mark: stroke("M50 30v16a8 8 0 1 1 -8 8", K, 3) };
  if (id.startsWith("shrine")) return { ink: P.verdigris, mark: path("M44 52v-8a6 6 0 0 1 12 0v8z", P.paper, 2) };
  if (id.startsWith("patchwork")) return { ink: P.concrete, mark: rect(26, 42, 14, 10, P.lemon, 1.5) + rect(52, 44, 16, 9, P.cobaltLight, 1.5) };
  if (id.startsWith("cracked")) return { ink: P.concrete2, mark: "" };
  // T4 r4's parts (2026-12-20): the gods' wheels in their violet, the night's dark, the trench's mud.
  if (id.startsWith("gods")) return { ink: P.uv, mark: "" };
  if (id.startsWith("night")) return { ink: P.keyDeep, mark: "" };
  if (id.startsWith("trench")) return { ink: P.olive, mark: "" };
  return { ink: P.silver, mark: "" };
}

function partPicture(id: string): string {
  const s = 100;
  const m = material(id);
  let body: string;
  if (/bearings/.test(id)) body = circle(50, 50, 34, m.ink) + circle(50, 50, 16, P.paper3) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => circle(50 + Math.cos((i * 45) * DEG) * 25, 50 + Math.sin((i * 45) * DEG) * 25, 5, P.paper, 2)).join("") + m.mark;
  else if (/wheels/.test(id)) body = circle(36, 52, 24, P.paper3) + circle(36, 52, 8, P.concrete2) + circle(66, 48, 24, m.ink === P.silver ? P.paper : m.ink) + circle(66, 48, 8, P.concrete2);
  else if (/trucks/.test(id)) body = path("M14 46h72l-8 12h-56z", P.concrete) + rect(42, 30, 16, 18, P.concrete2) + circle(16, 64, 10, P.paper) + circle(84, 64, 10, P.paper);
  else if (/grip|tape/.test(id)) body = path("M18 22h64v56h-64z", P.slate) + Array.from({ length: 12 }, (_, i) => `<circle cx="${26 + (i % 4) * 16}" cy="${32 + Math.floor(i / 4) * 16}" r="1.8" fill="${P.paper3}"/>`).join("");
  else if (/deck|kicktail|nose/.test(id)) body = path("M10 60q0 -20 20 -20h40q20 0 20 20z", /brass/.test(id) ? P.lemon : m.ink) + crack(30, 44, 70, 58, id, /cracked/.test(id) ? 0.8 : 0) + m.mark;
  else if (/pads/.test(id)) body = path("M30 20h40q8 30 0 60h-40q-8 -30 0 -60z", P.concrete) + stroke("M30 40h40M30 60h40", K, 2);
  // A pair of steel toe caps.
  else if (/caps/.test(id)) body = path("M14 66q0 -26 22 -26h4v26z", P.silver) + path("M52 66q0 -26 22 -26h4v26z", P.silver) + stroke("M18 58h20M56 58h20", K, 2);
  else if (/receipt/.test(id)) body = path("M30 14h40v72l-6 -5l-7 5l-7 -5l-7 5l-7 -5l-6 5z", P.paper) + stroke("M38 28h24M38 38h24M38 48h18", P.pencil, 2) + crack(52, 58, 64, 74, id, 0.5);
  else body = circle(50, 50, 30, P.concrete);
  return pictureSvg(s, s, body);
}

/** Anything else: a framed paper box with a diagonal, so a missing picture is plain to see. */
const missing = (): string => pictureSvg(160, 90, rect(2, 2, 156, 86, P.paper2, 2) + stroke("M2 2L158 88", K, 1.5));

/** A key's act: a plate's place, a case's act, the act a key names (`act2`, `a3-`), else 1. */
function actOf(key: string): number {
  if (key.startsWith("bg/front")) return 2;
  if (key.startsWith("bg/dome")) return 3;
  const c = /^bg\/case\/([a-z0-9_]+)$/.exec(key);
  if (c !== null) return (game.content.cases as Readonly<Record<string, { readonly act: number }>>)[c[1]!]?.act ?? 1;
  const m = /(?:act|a)([1-4])(?![0-9])/.exec(key);
  return m === null ? 1 : Number(m[1]);
}

/** The drawing for an art key in a pose: a figure in its pose; any other key ignores the pose. Null for a key it does not draw. */
export const standIn: StandIn = (art, pose) => {
  const id = figureId(art);
  if (id !== null) {
    const f = FIGURES[id];
    if (f === undefined) return null;
    return f.draw(isPose(pose) ? pose : "idle");
  }
  if (art.startsWith("bg/")) return plate(actOf(art), art);
  if (art === "panel/intro_zine") return introZine();
  if (art === "panel/intro_road") return introRoad();
  if (art.startsWith("panel/") || art.startsWith("scene/")) return scenePicture(actOf(art), art);
  const map = /^map\/act([0-9]+)$/.exec(art);
  if (map !== null) return mapPage(Number(map[1]));
  if (art.startsWith("card/")) return cardPicture(art.slice("card/".length));
  if (art.startsWith("relic/")) return partPicture(art.slice("relic/".length));
  return null;
};

/** The drawing for any key: its stand-in, else the missing box. */
export const standInOrMissing = (art: string, pose = "idle"): string => standIn(art, pose) ?? missing();

/** The party a foe belongs to (its line data, `mech.line.party`), for a test that holds every party to its own drawing. */
export function partyOfFoe(enemy: string): PartyId | null {
  const d = (game.content.enemies as Readonly<Record<string, { readonly mech?: { readonly line?: { readonly party?: string } } }>>)[enemy]?.mech?.line;
  return (d?.party ?? null) as PartyId | null;
}
