// Delve's pictures and drawings (the T7 unit "look", 2026-12-09), in the print (docs/yard/delve/style/packet.md).
//
// - `art`: the art table. It names every final of the art run's kept style (`art-runs/yard-delve/final/print`) by its
//   file name, draws a figure by its content id or its final's id, and stands in for a figure with no final by an
//   organic silhouette in the packet's inks, never a figure built from boxes (LN9).
// - `stage`: each figure's poses (Wren and Stowe have a painted contact frame), its hit (a flash toward pale sky) and its
//   defeat (packet section 8: stone for the risen stones, the print lifting out of register for people, ink for
//   beasts), and each place's room drawn in code for the stage's size.
// - `look`: the course's blocks, what a fight builds on them, the noise as rings, and the art key of each figure, place
//   and card.
//
// Every ink is the skin's (skin.tsx); nothing here is a literal colour (the colour lint).

import type { ArtTable, DefeatLook, Drawn, Size, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId } from "../../../packages/shell/src/art/seed.ts";
import type { BlockLook, BuiltLook, Look, Material, Place } from "./shape.tsx";
import type { GroundInks } from "./skin.tsx";
import { GROUND, GROUND_MORE, INK } from "./skin.tsx";

// ---- the finals ---------------------------------------------------------------------------------------------------

/**
 * Every final of the kept style, by its name in the art run, each the URL of its file as the build serves it. A new final
 * is one more line here (G4.wire.md): the client's test fails while the art run keeps a final this table does not name.
 */
const FINALS: Readonly<Record<string, string>> = {
  "bg.fell.ground": new URL("../../../../art-runs/yard-delve/final/print/bg.fell.ground.png", import.meta.url).href,
  "bg.noon.ground": new URL("../../../../art-runs/yard-delve/final/print/bg.noon.ground.png", import.meta.url).href,
  "bg.salt.ground": new URL("../../../../art-runs/yard-delve/final/print/bg.salt.ground.png", import.meta.url).href,
  "card.bluesilver_pick": new URL("../../../../art-runs/yard-delve/final/print/card.bluesilver_pick.png", import.meta.url).href,
  "card.lampstone": new URL("../../../../art-runs/yard-delve/final/print/card.lampstone.png", import.meta.url).href,
  "card.roots_edge": new URL("../../../../art-runs/yard-delve/final/print/card.roots_edge.png", import.meta.url).href,
  "card.salt_wall": new URL("../../../../art-runs/yard-delve/final/print/card.salt_wall.png", import.meta.url).href,
  "char.delve_wolf.attack": new URL("../../../../art-runs/yard-delve/final/print/char.delve_wolf.attack.png", import.meta.url).href,
  "char.delve_wolf.hit": new URL("../../../../art-runs/yard-delve/final/print/char.delve_wolf.hit.png", import.meta.url).href,
  "char.delve_wolf.idle": new URL("../../../../art-runs/yard-delve/final/print/char.delve_wolf.idle.png", import.meta.url).href,
  "char.heat_hungry.attack": new URL("../../../../art-runs/yard-delve/final/print/char.heat_hungry.attack.png", import.meta.url).href,
  "char.heat_hungry.hit": new URL("../../../../art-runs/yard-delve/final/print/char.heat_hungry.hit.png", import.meta.url).href,
  "char.heat_hungry.idle": new URL("../../../../art-runs/yard-delve/final/print/char.heat_hungry.idle.png", import.meta.url).href,
  "char.player.attack": new URL("../../../../art-runs/yard-delve/final/print/char.player.attack.png", import.meta.url).href,
  "char.player.contact": new URL("../../../../art-runs/yard-delve/final/print/char.player.contact.png", import.meta.url).href,
  "char.player.hit": new URL("../../../../art-runs/yard-delve/final/print/char.player.hit.png", import.meta.url).href,
  "char.player.idle": new URL("../../../../art-runs/yard-delve/final/print/char.player.idle.png", import.meta.url).href,
  "char.risen_stone.attack": new URL("../../../../art-runs/yard-delve/final/print/char.risen_stone.attack.png", import.meta.url).href,
  "char.risen_stone.hit": new URL("../../../../art-runs/yard-delve/final/print/char.risen_stone.hit.png", import.meta.url).href,
  "char.risen_stone.idle": new URL("../../../../art-runs/yard-delve/final/print/char.risen_stone.idle.png", import.meta.url).href,
  "char.salt_eel.attack": new URL("../../../../art-runs/yard-delve/final/print/char.salt_eel.attack.png", import.meta.url).href,
  "char.salt_eel.hit": new URL("../../../../art-runs/yard-delve/final/print/char.salt_eel.hit.png", import.meta.url).href,
  "char.salt_eel.idle": new URL("../../../../art-runs/yard-delve/final/print/char.salt_eel.idle.png", import.meta.url).href,
  "char.villain.attack": new URL("../../../../art-runs/yard-delve/final/print/char.villain.attack.png", import.meta.url).href,
  "char.villain.contact": new URL("../../../../art-runs/yard-delve/final/print/char.villain.contact.png", import.meta.url).href,
  "char.villain.hit": new URL("../../../../art-runs/yard-delve/final/print/char.villain.hit.png", import.meta.url).href,
  "char.villain.idle": new URL("../../../../art-runs/yard-delve/final/print/char.villain.idle.png", import.meta.url).href,
  "panel.down_the_throat": new URL("../../../../art-runs/yard-delve/final/print/panel.down_the_throat.png", import.meta.url).href,
  "panel.intro_well": new URL("../../../../art-runs/yard-delve/final/print/panel.intro_well.png", import.meta.url).href,
  "person.smith": new URL("../../../../art-runs/yard-delve/final/print/person.smith.png", import.meta.url).href,
  "relic.moss_lamp": new URL("../../../../art-runs/yard-delve/final/print/relic.moss_lamp.png", import.meta.url).href,
  "relic.shell_pearl": new URL("../../../../art-runs/yard-delve/final/print/relic.shell_pearl.png", import.meta.url).href,
  "sheet.player": new URL("../../../../art-runs/yard-delve/final/print/sheet.player.png", import.meta.url).href,
  "sheet.villain": new URL("../../../../art-runs/yard-delve/final/print/sheet.villain.png", import.meta.url).href,
};

/** The finals this client names, by their names in the art run. */
export const FINAL_NAMES: readonly string[] = Object.keys(FINALS);

/** The art run's id of Wren's figure: her finals are `char.player.<pose>`. */
export const HERO_ART = "player";

/**
 * The style stage's figures, kept under the names it painted them by, for the content ids they are (architect's
 * table). A content id not here is its own final id (`delve_wolf` is `char.delve_wolf.<pose>`).
 */
const FIGURE_FINAL: Readonly<Record<string, string>> = {
  delve_stone: "risen_stone",
  delve_eel: "salt_eel",
  delve_hungry: "heat_hungry",
  delve_stowe: "villain",
};

/** A card's picture, by its content id: the style stage's four card pictures, each for the card it shows. */
const CARD_FINAL: Readonly<Record<string, string>> = {
  delve_pick: "bluesilver_pick",
  delve_lamp: "lampstone",
  // A chisel of roots-metal laid on gem-rock.
  delve_chisel: "roots_edge",
  // A drystone wall of salt blocks.
  delve_wall: "salt_wall",
};

/** The final id a figure key draws: `hero` is Wren's, `enemy/<id>` its content id's or its final's own. */
function finalOf(key: string): string | null {
  if (key === "hero") return HERO_ART;
  if (!key.startsWith("enemy/")) return null;
  const id = key.slice("enemy/".length);
  return FIGURE_FINAL[id] ?? id;
}

const figureUrl = (key: string, pose: string): string | null => {
  const id = finalOf(key);
  return id === null ? null : (FINALS[`char.${id}.${pose}`] ?? null);
};

// ---- the drawing kit: flat inks a hair off a carved keyline (style/draft-1's print_kit) ------------------------------

type Pt = readonly [number, number];

const n = (v: number): string => String(Math.round(v * 10) / 10);
const pathOf = (pts: readonly Pt[], close = true): string => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}${close ? "Z" : ""}`;

function svg(size: Size, body: string, box = `0 0 ${n(size.w)} ${n(size.h)}`, aspect = "xMidYMax meet"): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, Math.round(size.w))}" height="${Math.max(1, Math.round(size.h))}" viewBox="${box}" preserveAspectRatio="${aspect}">${body}</svg>`;
}

/** A seeded stream in [0, 1) (mulberry32): a drawing is the same for its key every time. */
function stream(seed: string): () => number {
  let a = hashId(seed);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shape printed as two blocks register: its flat ink a hair off, its keyline on the mark. */
function inked(d: string, fill: string | null, key: string | null, width: number, off: Pt = [1.2, 0.8]): string {
  const f = fill === null ? "" : `<path d="${d}" fill="${fill}"${off[0] === 0 && off[1] === 0 ? "" : ` transform="translate(${n(off[0])} ${n(off[1])})"`}/>`;
  const k = key === null || width <= 0 ? "" : `<path d="${d}" fill="none" stroke="${key}" stroke-width="${n(width)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  return f + k;
}

const stroke = (pts: readonly Pt[], ink: string, width: number): string => `<path d="${pathOf(pts, false)}" fill="none" stroke="${ink}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ellipse = (cx: number, cy: number, rx: number, ry: number): string => `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`;
const rect = (x: number, y: number, w: number, h: number): string => pathOf([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

// ---- blocks (packet section 6): a carved, inked face seen straight on, its material read at a glance -----------------

type FaceInks = Pick<GroundInks, "face" | "face2" | "cut">;

/** A material's own inks in its place's light. */
const MATERIAL_INKS: { readonly [M in Material]: FaceInks } = {
  slate: GROUND.fell.moon,
  bluesilver: GROUND.fell.moon,
  lampstone: { face: INK.lamp, face2: INK.litFace, cut: INK.litRing },
  salt: GROUND.salt.moon,
  "salt-iron": GROUND.salt.moon,
  stone: GROUND.hall.moon,
  "gem-rock": { face: INK.gem, face2: INK.gemFace, cut: INK.gemCut },
  "roots-metal": { face: INK.gemDark, face2: INK.gem, cut: INK.gem },
};

/** What each place's ground is cut from. */
export const PLACE_MATERIAL: { readonly [P in Place]: Material } = { fell: "slate", salt: "salt", hall: "stone" };

/** The block a seam's metal is dug from, by its tier (2 bluesilver, 3 salt-iron, 4 roots-metal; mechanics/types.ts `TIER_NAMES`). */
export function materialOfMetal(metal: number): Material {
  return metal >= 4 ? "roots-metal" : metal === 3 ? "salt-iron" : metal === 2 ? "bluesilver" : "slate";
}

type BlockOpts = {
  readonly course: number;
  readonly rnd: () => number;
  /** The keyline's ink, or null for a ground's calm block whose cut is its edge. */
  readonly key: string | null;
  readonly marks: boolean;
  /** The face inks of the light it is printed in, when not its material's own. */
  readonly inks?: FaceInks;
};

/** One block at (x, y), w by h: a carved face, corners cut a little, printed a hair off its keyline, with its material's marks. */
function carved(x: number, y: number, w: number, h: number, mat: Material, o: BlockOpts): string {
  // What can be dug for keeps its keyline in a calm ground, so it reads at a glance.
  const ore = mat === "bluesilver" || mat === "lampstone" || mat === "salt-iron" || mat === "roots-metal";
  const ink = o.inks ?? MATERIAL_INKS[mat];
  const s = Math.min(w, h);
  const c = s * 0.07;
  const j = (): number => (o.rnd() - 0.5) * s * 0.024;
  const pts: Pt[] = [
    [x + c + j(), y + j()], [x + w - c + j(), y + j()], [x + w + j(), y + c + j()], [x + w + j(), y + h - c + j()],
    [x + w - c + j(), y + h + j()], [x + c + j(), y + h + j()], [x + j(), y + h - c + j()], [x + j(), y + c + j()],
  ];
  const key = o.key ?? (ore ? INK.key : ink.cut);
  let out = inked(pathOf(pts), o.course % 2 === 0 ? ink.face : ink.face2, key, Math.max(1, s * (o.key === null && !ore ? 0.025 : 0.032)), [s * 0.018, s * 0.012]);
  if (!o.marks) return out;
  const u = (a: number, b: number): Pt => [x + w * a, y + h * b];
  const r = o.rnd;
  if ((mat === "slate" || mat === "bluesilver") && r() < 0.7) {
    // a gouge along the bedding: one tapered cut
    const yy = 0.3 + r() * 0.45;
    const x0 = 0.12 + r() * 0.23;
    const x1 = x0 + 0.3 + r() * 0.15;
    out += inked(pathOf([u(x0, yy), u(x1, yy - 0.025), u(x1 + 0.04, yy + 0.01), u(x0 + 0.05, yy + 0.04)]), ink.cut, null, 0, [0, 0]);
  }
  if (mat === "bluesilver") {
    // the ore: two lenses of azure, each with a pale sky edge (rime on the metal)
    for (const [cx, cy, rx, ry] of [[0.44, 0.36, 0.3, 0.13], [0.6, 0.7, 0.24, 0.1]] as const) {
      const ccx = cx + (r() - 0.5) * 0.1;
      out += inked(ellipse(x + w * ccx, y + h * cy, w * rx, h * ry), INK.azure, INK.key, s * 0.025, [s * 0.012, s * 0.008]);
      out += stroke([u(ccx - rx * 0.5, cy - ry * 0.3), u(ccx + rx * 0.3, cy - ry * 0.55)], INK.sky, s * 0.03);
    }
  } else if (mat === "lampstone") {
    // ripened quartz that keeps a little light: three carved rays and a moss heart
    for (const a of [-0.9, 0.2, 1.4]) out += stroke([u(0.5, 0.5), u(0.5 + 0.32 * Math.cos(a), 0.5 + 0.32 * Math.sin(a))], ink.cut, s * 0.05);
    out += inked(ellipse(x + w * 0.5, y + h * 0.5, s * 0.12, s * 0.12), INK.moss, null, 0, [0, 0]);
  } else if (mat === "salt" || mat === "salt-iron") {
    if (r() < 0.6) out += stroke([u(0.2, 0.32), u(0.32, 0.2), u(0.44, 0.32)], ink.cut, s * 0.03);
    if (mat === "salt-iron") {
      // the Salt's metal: a lens of madder in the salt, as bluesilver sits in slate
      out += inked(ellipse(x + w * 0.5, y + h * 0.52, w * 0.32, h * 0.16), INK.rose, INK.key, s * 0.025, [s * 0.012, s * 0.008]);
      out += stroke([u(0.3, 0.46), u(0.56, 0.41)], INK.roseLight, s * 0.035);
    }
  } else if (mat === "gem-rock") {
    if (o.course % 5 === 0) out += inked(pathOf([u(0.3, 0.25), u(0.62, 0.2), u(0.72, 0.5), u(0.48, 0.7), u(0.26, 0.55)]), INK.gemLight, INK.key, s * 0.025, [s * 0.01, s * 0.007]);
    else out += stroke([u(0.2, 0.4 + r() * 0.3), u(0.62, 0.4 + r() * 0.3)], INK.gemCut, s * 0.04);
  } else if (mat === "roots-metal") {
    // the last tier: a vein of the noon's white metal through dark gem-rock
    out += stroke([u(0.08, 0.4), u(0.4, 0.52), u(0.6, 0.38), u(0.92, 0.5)], INK.noon, s * 0.12);
    out += stroke([u(0.4, 0.52), u(0.46, 0.8)], INK.noon, s * 0.08);
  } else if (mat === "stone" && r() < 0.4) {
    out += stroke([u(0.2, 0.7), u(0.7, 0.62)], ink.cut, s * 0.03);
  }
  return out;
}

/** Rime on a block: a frost cap printed along its top and a six-armed frost star (packet: frost light in pale sky). */
function rime(x: number, y: number, w: number, h: number, rnd: () => number): string {
  const teeth: Pt[] = [[x + w * 0.03, y + h * 0.04], [x + w * 0.97, y + h * 0.04]];
  const k = 6;
  for (let i = k; i >= 0; i--) teeth.push([x + w * (0.03 + (0.94 * i) / k), y + h * (i % 2 === 0 ? 0.2 : 0.3 + rnd() * 0.06)]);
  let out = inked(pathOf(teeth), INK.frost, INK.key, Math.max(1, Math.min(w, h) * 0.022), [0, 0]);
  const cx = x + w * 0.62;
  const cy = y + h * 0.62;
  const rr = Math.min(w, h) * 0.2;
  for (let i = 0; i < 3; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 2;
    const p: Pt = [cx - rr * Math.cos(a), cy - rr * Math.sin(a)];
    const q: Pt = [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
    out += stroke([p, q], INK.key, Math.min(w, h) * 0.075) + stroke([p, q], INK.sky, Math.min(w, h) * 0.045);
  }
  return out;
}

// ---- what a fight builds: stacked blocks (packet section 6, "Built in a fight") ---------------------------------------

/** A built thing in a 100 by 100 box standing on its bottom edge. */
function builtBody(kind: BuiltLook, place: Place): string {
  const mat = PLACE_MATERIAL[place];
  const rnd = stream(`built:${kind}:${place}`);
  const b = (x: number, y: number, w: number, h: number, m: Material, course: number): string => carved(x, y, w, h, m, { course, rnd, key: INK.key, marks: true });
  switch (kind) {
    case "wall": {
      // a drystone wall: the place's blocks laid without mortar, three courses in a bond
      const lower = place === "salt" ? "salt" : mat;
      return b(4, 70, 45, 28, lower, 0) + b(51, 70, 45, 28, lower, 1) + b(16, 41, 34, 28, mat, 1) + b(52, 41, 34, 28, place === "salt" ? "salt-iron" : mat, 0) + b(30, 13, 40, 27, mat, 0);
    }
    case "wall-flat":
      // the wall knocked flat: its blocks lie in one low course
      return b(2, 76, 32, 22, mat, 0) + b(35, 79, 30, 19, mat, 1) + b(66, 75, 32, 23, mat, 0);
    case "lamp": {
      // lampstone set down: a block of it on the floor, its green rings printed round it
      const rings = inked(ellipse(50, 92, 48, 7), null, INK.litRing, 3, [0, 0]) + inked(ellipse(50, 92, 34, 5), null, INK.litRing, 2.4, [0, 0]);
      return rings + b(28, 46, 44, 46, "lampstone", 0);
    }
    case "spike": {
      // a spike: a shard of gem-rock that grows and has no top, carved on a block of the place
      const shard = inked(pathOf([[30, 74], [46, 8], [58, 14], [72, 74]]), INK.gem, INK.key, 2.6) + inked(pathOf([[46, 8], [58, 14], [56, 46], [48, 40]]), INK.gemLight, null, 0, [0, 0]);
      return shard + b(22, 72, 56, 26, mat, 0);
    }
    case "stands":
      // any other built thing: a prop, a slate block on a slate post
      return inked(pathOf([[42, 46], [58, 46], [57, 98], [43, 98]]), GROUND.fell.moon.face2, INK.key, 2.4) + b(26, 12, 48, 36, "slate", 0);
  }
}

// ---- figures with no final: organic single silhouettes (packet sections 1 and 8; LN9) ---------------------------------

type Family = "person" | "beast" | "bear" | "serpent" | "shell" | "crawler" | "thaw" | "stone";
type Kin = "person" | "beast" | "stone";
type FigureLook = { readonly family: Family; readonly kin: Kin; readonly main: string; readonly second: string; readonly accent: string; readonly heft?: number; readonly tool?: "pick" | "spear" | "club" | "hook" | "none" };

const WREN: FigureLook = { family: "person", kin: "person", main: INK.azure, second: INK.prussian, accent: INK.flesh, tool: "pick" };

/**
 * Each foe of the pack by its content id: its silhouette, its kin (what its defeat looks like) and its inks. The cast
 * takes inks its ground does not (LN16 (2)), and a creature is drawn by its outline, never by boxes.
 */
const FOE_LOOK: Readonly<Record<string, FigureLook>> = {
  // The Fell
  delve_wolf: { family: "beast", kin: "beast", main: INK.lilac, second: INK.violet, accent: INK.sky, heft: 0 },
  delve_stone: { family: "stone", kin: "stone", main: INK.slate, second: INK.slateLight, accent: INK.moss },
  delve_noonman: { family: "person", kin: "person", main: INK.noon, second: INK.gem, accent: INK.flesh, tool: "pick" },
  delve_bear: { family: "bear", kin: "beast", main: INK.prussian, second: INK.azure, accent: INK.sky, heft: 1 },
  delve_thaw: { family: "thaw", kin: "beast", main: INK.sky, second: INK.brine, accent: INK.azure },
  delve_tor: { family: "stone", kin: "stone", main: INK.slateDark, second: INK.slateLight, accent: INK.moss, heft: 1 },
  // The Salt
  delve_eel: { family: "serpent", kin: "beast", main: INK.noon, second: INK.lilac, accent: INK.crust },
  delve_shell: { family: "shell", kin: "beast", main: INK.saltShade, second: INK.violet, accent: INK.seaglass },
  delve_crawler: { family: "crawler", kin: "beast", main: INK.crust, second: INK.prussian, accent: INK.lamp },
  delve_watch: { family: "person", kin: "person", main: INK.prussian, second: INK.rose, accent: INK.flesh, tool: "club" },
  delve_serpent: { family: "serpent", kin: "beast", main: INK.seaglass, second: INK.prussian, accent: INK.rose, heft: 1 },
  delve_maren: { family: "person", kin: "person", main: INK.violet, second: INK.rose, accent: INK.flesh, tool: "spear" },
  // The Noon Hall
  // The households Stowe took below wear the village's sea-glass, an ink the Hall's white and violet do not hold (LN16 (2)).
  delve_household: { family: "person", kin: "person", main: INK.seaglass, second: INK.prussian, accent: INK.flesh, tool: "none" },
  delve_tender: { family: "person", kin: "person", main: INK.rose, second: INK.slateDark, accent: INK.flesh, tool: "hook" },
  delve_tender2: { family: "person", kin: "person", main: INK.rose, second: INK.violetDark, accent: INK.flesh, tool: "hook" },
  delve_hungry: { family: "beast", kin: "beast", main: INK.gem, second: INK.lilac, accent: INK.roseLight, heft: 1 },
  delve_stowe: { family: "person", kin: "person", main: INK.violet, second: INK.lilac, accent: INK.flesh, tool: "pick" },
};

/** A figure's look by its key: Wren's, a foe's by its content id (or its final's id), else a figure of its key's hash. */
function lookOf(key: string): FigureLook {
  if (key === "hero") return WREN;
  const id = key.startsWith("enemy/") ? key.slice("enemy/".length) : key;
  const own = FOE_LOOK[id] ?? Object.entries(FIGURE_FINAL).flatMap(([content, fin]) => (fin === id ? [FOE_LOOK[content]!] : []))[0];
  if (own !== undefined) return own;
  const families: readonly Family[] = ["beast", "person", "serpent", "crawler", "thaw"];
  const inks = [INK.lilac, INK.seaglass, INK.azure, INK.gem, INK.rose];
  const h = hashId(id);
  const family = families[h % families.length]!;
  return { family, kin: family === "person" ? "person" : "beast", main: inks[(h >>> 4) % inks.length]!, second: INK.violetDark, accent: INK.sky };
}

const KEYW = 2.6;

/** A person standing, facing right, in a 100 by 200 box, feet at the bottom: legs, a coat, an arm, a head, a tool. */
function person(l: FigureLook, rnd: () => number): { readonly box: string; readonly body: string } {
  const flare = 2 + rnd() * 6;
  const legs = inked("M40 138C40 160 39 178 38 190L32 196Q38 199 47 197L48 190C49 176 49 158 50 138Z", l.second, INK.key, KEYW) + inked("M52 138C53 158 55 176 57 190L57 197Q65 199 70 195L63 190C62 176 61 158 61 138Z", l.second, INK.key, KEYW);
  const coat = inked(`M38 50C30 54 27 62 28 74C29 96 29 118 ${n(28 - flare)} 144C40 149 60 149 ${n(72 + flare)} 144C71 118 71 96 72 74C73 62 70 54 62 50C57 47 43 47 38 50Z`, l.main, INK.key, KEYW);
  const arm = inked("M60 56C70 64 74 80 72 98L66 100C66 86 63 72 56 62Z", l.main, INK.key, KEYW) + inked(ellipse(69, 101, 4.5, 4.5), l.accent, INK.key, 2);
  const head = inked(ellipse(51, 32, 11, 13), l.accent, INK.key, KEYW) + inked("M39 30C39 18 47 14 53 14C61 14 65 20 64 28C58 24 46 24 39 30Z", l.second, INK.key, KEYW);
  let tool = "";
  if (l.tool === "pick") tool = stroke([[69, 104], [80, 62]], INK.key, 4.5) + stroke([[69, 104], [80, 62]], INK.slateLight, 2.4) + inked("M64 62C72 54 86 52 96 58C88 58 80 60 74 66Z", INK.slateLight, INK.key, 2.2);
  else if (l.tool === "spear") tool = stroke([[70, 196], [74, 18]], INK.key, 4.5) + stroke([[70, 196], [74, 18]], INK.slateLight, 2.4) + inked("M74 6L79 22L74 28L69 22Z", INK.quartz, INK.key, 2);
  else if (l.tool === "club") tool = inked("M66 104C68 92 72 80 78 70C84 66 90 70 88 76C84 86 76 96 72 106Z", INK.slateLight, INK.key, 2.2);
  else if (l.tool === "hook") tool = stroke([[69, 104], [72, 140], [80, 146], [84, 138]], INK.key, 4.5) + stroke([[69, 104], [72, 140], [80, 146], [84, 138]], INK.slateLight, 2.4);
  return { box: "0 0 100 200", body: legs + coat + tool + arm + head };
}

/** A four-legged beast facing left, in a 160 by 130 box: lean and rake-thin at heft 0, heavy and humped at 1. */
function beast(l: FigureLook, rnd: () => number): { readonly box: string; readonly body: string } {
  const hf = l.heft ?? 0;
  const back = 44 - hf * 14;
  const belly = 74 + hf * 8;
  // A leg tapers from the body to a paw that points the way the beast faces, bent a little at the knee.
  const leg = (x: number, w: number, lean: number): string =>
    inked(`M${n(x)} ${n(belly - 8)}C${n(x - 1)} ${n(belly + 14)} ${n(x + lean)} 104 ${n(x + lean + w * 0.15)} 120L${n(x + lean + w * 0.78)} 120C${n(x + lean + w * 0.85)} 104 ${n(x + w + 1)} ${n(belly + 14)} ${n(x + w)} ${n(belly - 10)}Z`, l.main, INK.key, KEYW) +
    inked(ellipse(x + lean + w * 0.3, 121.5, w * 0.62, 3.6), l.main, INK.key, 2);
  const lw = 8 + hf * 8;
  const legs = leg(124 - hf * 2, lw, 4) + leg(50, lw, -4) + leg(110 - hf * 4, lw, 2) + leg(64 + hf * 4, lw, -2);
  const body = inked(`M40 ${n(back + 10)}C56 ${n(back)} 100 ${n(back - 2 + rnd() * 4)} 122 ${n(back + 6)}C134 ${n(back + 10)} 138 ${n(belly - 14)} 130 ${n(belly - 2)}C110 ${n(belly + 4)} 70 ${n(belly + 4)} 50 ${n(belly)}C40 ${n(belly - 4)} 34 ${n(back + 22)} 40 ${n(back + 10)}Z`, l.main, INK.key, KEYW);
  const shade = inked(`M52 ${n(back + 8)}C70 ${n(back + 2)} 104 ${n(back + 2)} 122 ${n(back + 10)}C112 ${n(back + 14)} 74 ${n(back + 16)} 52 ${n(back + 8)}Z`, l.second, null, 0, [0, 0]);
  const head = inked(`M46 ${n(back + 14)}C38 ${n(back + 2)} 30 ${n(back - 6)} 22 ${n(back - 6)}L6 ${n(back + 2)}C4 ${n(back + 8)} 10 ${n(back + 10)} 16 ${n(back + 10)}L24 ${n(back + 12)}C30 ${n(back + 20)} 38 ${n(back + 26)} 50 ${n(back + 30)}Z`, l.main, INK.key, KEYW);
  const ear = inked(`M24 ${n(back - 4)}L30 ${n(back - 16)}L34 ${n(back - 2)}Z`, l.second, INK.key, 2);
  const eye = inked(ellipse(22, back - 1, 2.4, 1.8), l.accent, null, 0, [0, 0]);
  const tail = inked(`M128 ${n(back + 10)}C142 ${n(back + 12)} 152 ${n(back + 26)} 154 ${n(back + 42)}C146 ${n(back + 34)} 138 ${n(back + 24)} 126 ${n(back + 18)}Z`, l.second, INK.key, 2.2);
  return { box: "0 0 160 130", body: tail + legs + body + shade + head + ear + eye };
}

/**
 * A bear facing left, in a 160 by 130 box: one rounded mass with a hump over the shoulders, a low round head with small
 * round ears and a short snout, four short thick legs, no tail to speak of. An organic silhouette, never a slab on four
 * posts (T7 r2 fixer, 2026-12-09, looker-rules 10, looker-first-timer F6: the Woken Bear's stand-in was the wolf's
 * beast at heft 1, a slab on straight legs with a long tail and a pointed ear, read as a horse or a dog; LN9).
 */
function bear(l: FigureLook): { readonly box: string; readonly body: string } {
  // A leg swells from under the body, narrows at the wrist and ends in a broad round paw, toes toward the way it faces.
  const leg = (x: number, w: number): string =>
    inked(`M${x - 3} 78C${x - 6} 96 ${x + 1} 108 ${x - 1} 116C${x - 3} 121 ${x + w * 0.4} 123 ${x + w * 0.75} 121C${x + w + 1} 118 ${x + w - 1} 106 ${x + w + 3} 92C${x + w + 5} 84 ${x + w + 4} 78 ${x + w + 2} 74Z`, l.main, INK.key, KEYW);
  const far = leg(48, 18) + leg(120, 18);
  const near = leg(32, 21) + leg(104, 22);
  const body = inked("M34 58C36 38 52 24 72 26C96 20 124 28 140 46C154 60 154 84 144 96C120 104 76 104 46 98C34 92 30 74 34 58Z", l.main, INK.key, KEYW);
  const hump = inked("M50 36C62 26 84 24 100 30C88 32 70 36 56 46Z", l.second, null, 0, [0, 0]);
  const head = inked("M48 52C40 42 24 40 14 48C8 52 3 58 4 63C7 68 16 70 22 70C32 76 44 72 48 64Z", l.main, INK.key, KEYW);
  const ears = inked(ellipse(22, 44, 5, 5), l.second, INK.key, 2) + inked(ellipse(35, 42, 5, 5), l.second, INK.key, 2);
  const face = inked(ellipse(5, 62, 3, 2.4), INK.key, null, 0, [0, 0]) + inked(ellipse(20, 54, 2.2, 1.8), l.accent, null, 0, [0, 0]);
  return { box: "0 0 160 130", body: far + near + body + hump + ears + head + face };
}

/** A sea-thing coiled in an S, facing left, in a 142 by 176 box, its fin along its back. */
function serpent(l: FigureLook): { readonly box: string; readonly body: string } {
  const w = 20 + (l.heft ?? 0) * 6;
  const d = "M34 36C10 38 8 68 34 72C72 78 104 86 100 116C96 146 56 150 30 158L112 166";
  const fin = inked("M44 70C60 60 80 66 96 82C104 92 108 100 108 108C96 92 80 82 60 78Z", l.accent, INK.key, 2.2);
  const coil = `<path d="${d}" fill="none" stroke="${INK.key}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${l.main}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const patches = inked(ellipse(62, 76, 7, 4), l.second, null, 0, [0, 0]) + inked(ellipse(98, 112, 5, 8), l.second, null, 0, [0, 0]) + inked(ellipse(58, 150, 8, 4), l.second, null, 0, [0, 0]);
  const head = inked("M36 22C24 20 10 28 6 38C14 42 24 46 36 48C44 46 46 26 36 22Z", l.main, INK.key, KEYW) + inked(ellipse(20, 32, 2.6, 2), INK.key, null, 0, [0, 0]);
  return { box: "0 0 142 176", body: fin + coil + patches + head };
}

/** A coiled shell-beast, facing left, in a 150 by 120 box: a great spiral shell on a low body, spines along it. */
function shell(l: FigureLook): { readonly box: string; readonly body: string } {
  const body = inked("M14 96C20 80 40 74 70 76C110 78 140 86 144 104C144 114 120 118 70 118C36 118 10 112 14 96Z", l.second, INK.key, KEYW);
  const head = inked("M30 82C20 72 8 74 4 84C6 92 16 96 28 96Z", l.second, INK.key, KEYW) + inked(ellipse(13, 84, 2.2, 1.8), l.accent, null, 0, [0, 0]);
  const spines = [40, 58, 76, 94, 112].map((x, i) => inked(`M${x - 6} ${40 - (i % 2) * 6}L${x} ${22 - (i % 2) * 8}L${x + 6} ${40 - (i % 2) * 6}Z`, l.accent, INK.key, 2)).join("");
  const sh = inked("M34 84C30 50 56 30 84 32C112 34 128 56 124 80C120 98 100 104 80 102C60 100 38 98 34 84Z", l.main, INK.key, KEYW);
  const spiral = stroke([[80, 70], [86, 66], [88, 58], [82, 52], [72, 52], [64, 60], [64, 72], [72, 82], [86, 86], [100, 82], [110, 70], [110, 54]], l.second, 3);
  return { box: "0 0 150 120", body: spines + body + head + sh + spiral };
}

/** A low many-legged crawler, facing left, in a 160 by 90 box. */
function crawler(l: FigureLook): { readonly box: string; readonly body: string } {
  const legs = [36, 56, 76, 96, 116, 134].map((x, i) => stroke([[x, 56], [x - 8 + (i % 2) * 4, 72], [x - 12, 88]], INK.key, 5) + stroke([[x, 56], [x - 8 + (i % 2) * 4, 72], [x - 12, 88]], l.second, 2.6)).join("");
  const body = inked("M22 52C30 34 70 28 110 32C140 36 156 46 152 60C146 70 110 72 70 70C40 70 18 66 22 52Z", l.main, INK.key, KEYW);
  const bands = [52, 76, 100, 124].map((x) => stroke([[x, 34], [x - 2, 68]], l.second, 2.4)).join("");
  const head = inked("M30 44C20 38 8 42 6 52C10 60 22 62 32 58Z", l.main, INK.key, KEYW) + stroke([[12, 44], [2, 30]], INK.key, 2) + stroke([[18, 42], [14, 26]], INK.key, 2) + inked(ellipse(14, 50, 2.2, 2), l.accent, null, 0, [0, 0]);
  return { box: "0 0 160 90", body: legs + body + bands + head };
}

/** A mass of rime that has thawed into a shape, facing left, in a 120 by 170 box: facets, and drips at its foot. */
function thaw(l: FigureLook): { readonly box: string; readonly body: string } {
  const mass = inked("M24 168C14 130 16 80 32 50C46 24 80 16 96 40C110 62 112 110 104 168L94 160L86 170L76 158L66 170L56 160L46 170L36 158Z", l.main, INK.key, KEYW);
  const facets = inked("M44 56C56 44 74 42 86 54C76 64 60 70 44 56Z", l.second, null, 0, [0, 0]) + inked("M40 104C52 96 66 98 74 110C62 118 50 116 40 104Z", l.second, null, 0, [0, 0]) + stroke([[60, 70], [70, 96], [62, 130]], l.accent, 3);
  const eyes = inked(ellipse(42, 74, 3, 2.4), INK.key, null, 0, [0, 0]) + inked(ellipse(56, 72, 3, 2.4), INK.key, null, 0, [0, 0]);
  return { box: "0 0 120 170", body: mass + facets + eyes };
}

/** A standing stone that leans like a worn tooth, in a 120 by 200 box: a crag of a face, moss on it, a crack. */
function stone(l: FigureLook): { readonly box: string; readonly body: string } {
  const big = l.heft ?? 0;
  const mass = inked(`M${28 - big * 8} 198C${18 - big * 8} 150 22 90 34 52C44 20 76 12 88 40C${100 + big * 8} 72 ${98 + big * 8} 140 ${92 + big * 8} 198Z`, l.main, INK.key, KEYW);
  const arm = inked("M30 96C18 110 14 136 18 160L26 158C26 138 30 118 38 106Z", l.main, INK.key, KEYW);
  const brow = stroke([[34, 64], [48, 60], [56, 66]], INK.key, 3) + inked(ellipse(46, 72, 3, 2.4), l.second, null, 0, [0, 0]);
  const moss = inked("M58 40C68 36 80 42 82 54C72 56 62 52 58 40Z", l.accent, null, 0, [0, 0]) + inked("M66 120C76 116 86 122 86 134C76 136 68 130 66 120Z", l.accent, null, 0, [0, 0]);
  const crack = stroke([[64, 60], [58, 92], [66, 120], [60, 160]], l.second, 2.6);
  return { box: "0 0 120 200", body: arm + mass + moss + crack + brow };
}

/** The family a figure's stand-in is drawn from (`person`, `beast`, `bear`...), for the tests. */
export const standInFamily = (key: string): string => lookOf(key).family;

/** The drawing that stands in for a figure with no final: the same for its key every time, in every pose. */
function silhouette(key: string): Drawn {
  const l = lookOf(key);
  const rnd = stream(`figure:${key}`);
  const drawn = l.family === "person" ? person(l, rnd) : l.family === "beast" ? beast(l, rnd) : l.family === "bear" ? bear(l) : l.family === "serpent" ? serpent(l) : l.family === "shell" ? shell(l) : l.family === "crawler" ? crawler(l) : l.family === "thaw" ? thaw(l) : stone(l);
  // People are drawn facing right; Wren faces the foes, and every foe faces her (packet section 5).
  const [, , bw] = drawn.box.split(" ").map(Number) as [number, number, number, number];
  const faceLeft = l.family === "person" && key !== "hero";
  const body = faceLeft ? `<g transform="translate(${bw} 0) scale(-1 1)">${drawn.body}</g>` : drawn.body;
  return (size) => svg(size, body, drawn.box);
}

/** A kept final's idle, width over height of its alpha box, measured on the art run's file (the idle at half alpha). */
const FINAL_ASPECT: Readonly<Record<string, number>> = { player: 0.35, delve_wolf: 2.0, heat_hungry: 2.53, risen_stone: 0.5, salt_eel: 0.91, villain: 0.41 };

/** A stand-in's, width over height of its drawing's box. */
const FAMILY_ASPECT: Readonly<Record<Family, number>> = { person: 100 / 200, beast: 160 / 130, bear: 160 / 130, serpent: 142 / 176, shell: 150 / 120, crawler: 160 / 90, thaw: 120 / 170, stone: 120 / 200 };

/**
 * How wide a figure's idle stands for its height, so the fight sizes a foe to the room it has (T7 integrator,
 * 2026-12-09: two wolves given a person's height stood twice as wide as their places and read as one beast). A kept
 * final's is its idle's; a stand-in's is its drawing's.
 */
export function figureAspect(key: string): number {
  const fin = finalOf(key);
  if (fin !== null && FINALS[`char.${fin}.idle`] !== undefined) return FINAL_ASPECT[fin] ?? 1;
  return FAMILY_ASPECT[lookOf(key).family];
}

/** The kept finals' measured aspects, for the test that every kept figure has one. */
export const FINAL_ASPECTS = FINAL_ASPECT;

/** A card's picture when the art run has none: its material's block in a slate window. */
function cardStandIn(key: string): Drawn {
  const mats: readonly Material[] = ["slate", "bluesilver", "lampstone", "salt", "gem-rock"];
  const m = mats[hashId(key) % mats.length]!;
  return (size) => {
    const s = Math.min(size.w, size.h) * 0.6;
    return svg(size, inked(rect(0, 0, size.w, size.h), INK.slateLight, null, 0, [0, 0]) + carved((size.w - s) / 2, (size.h - s) / 2, s, s, m, { course: 0, rnd: stream(key), key: INK.key, marks: true }));
  };
}

/** Anything else: a framed box with a diagonal, so a missing picture is plain to see. */
const missing: Drawn = (size) => svg(size, inked(rect(1, 1, size.w - 2, size.h - 2), INK.slateLight, INK.key, 2, [0, 0]) + stroke([[0, 0], [size.w, size.h]], INK.key, 1));

// ---- the rooms: each place's ground, dug out block by block (packet sections 3 and 6) -------------------------------

/**
 * The floor's height at the stage's foot, in design px: its top is the carved line the figures stand on. The fight
 * stands their feet this far above the stage's bottom edge (table.tsx: the stage ends 8 under the feet).
 */
export const FLOOR_PX = 8;

/** Blocks a stage's height holds: a block's size is the stage's height over this, so a resize scales and never jumps. */
const ROWS = 7.5;

/** What a light prints a field in: a ground's inks for the room's back wall, its solid courses, and its floor. */
type Light = { readonly solid: FaceInks; readonly back: GroundInks; readonly floor: FaceInks };

const lightOf = (g: GroundInks): Light => ({ solid: g, back: g, floor: { face: g.floor, face2: g.floor, cut: g.cut } });

/**
 * One place's room at a size: solid courses above, the room's back wall one step back and darker, its joints near its
 * value, a floor at its foot; the place's dark at the room's sides and its own light. Columns are counted from the
 * middle and courses from the floor, each block's marks seeded by its place in the grid, so a wider stage shows more
 * blocks at its sides and a taller one larger blocks: the drawing scales with the window and never jumps.
 */
function room(place: Place): Drawn {
  return (size) => {
    const { w, h } = size;
    const s = h / ROWS;
    const floorH = FLOOR_PX;
    const yF = h - floorH;
    const K = Math.ceil(w / 2 / s) + 1;
    const colX = (k: number): number => w / 2 + (k - 0.5) * s;
    // Courses above the floor: 0 is the lowest. The roof is the top `roof` courses (more at the sides: a stepped roof).
    const courses = Math.ceil(yF / s) + 1;
    const top = place === "fell" ? Math.round(s * 1.25) : 0;
    const roofAt = (k: number): number => {
      const edge = Math.abs(k) / K;
      const base = place === "hall" ? 0 : 1;
      return base + (edge > 0.78 ? 1 : 0) + (place === "salt" && edge > 0.9 ? 1 : 0);
    };
    const rowY = (r: number): number => yF - (r + 1) * s;
    /** The course nearest the stage's top edge. */
    const rTop = Math.round(yF / s - 1);
    // A block is the roof's when its middle is above the roof's line at its column.
    const isRoof = (k: number, r: number): boolean => place !== "hall" && rowY(r) + s / 2 < top + s * roofAt(k);
    const ores = (k: number, r: number): Material | null => {
      if (hashId(`${place}:${k}:${r}`) % 9 !== 0) return null;
      return place === "fell" ? "bluesilver" : place === "salt" ? "salt-iron" : null;
    };
    const mat = PLACE_MATERIAL[place];

    // A field printed in one light: `moon` the place's own, with its marks and its ore; `lit` inside a light's rings,
    // marked; `dark` past the light, unread (no mark of a material shows).
    const field = (light: Light, mode: "moon" | "lit" | "dark"): string => {
      const marks = mode !== "dark";
      let out = "";
      for (let r = 0; r < courses; r++) {
        for (let k = -K; k <= K; k++) {
          const x = colX(k);
          const y = rowY(r);
          const rnd = stream(`${place}:${k}:${r}`);
          if (isRoof(k, r)) {
            const ore = marks ? ores(k, r) : null;
            out += carved(x, y, s, s, ore ?? mat, { course: r + k, rnd, key: null, marks, ...(ore === null ? { inks: light.solid } : {}) });
            if (place === "salt" && marks && ore === null && (r + k) % 3 === 0) {
              // the old sea's crust: the block's lower third sea-green, under one carved line
              out += inked(pathOf([[x + s * 0.02, y + s * 0.64], [x + s * 0.5, y + s * 0.6], [x + s * 0.98, y + s * 0.64], [x + s * 0.98, y + s * 0.95], [x + s * 0.02, y + s * 0.95]]), INK.crust, null, 0, [0, 0]) + stroke([[x + s * 0.06, y + s * 0.7], [x + s * 0.5, y + s * 0.67], [x + s * 0.94, y + s * 0.7]], INK.crustLight, s * 0.04);
            }
          } else {
            // the back wall: the same grid one step back, soft-jointed; the hall's laid in running bond
            const bx = place === "hall" && r % 2 === 1 ? x - s / 2 : x;
            const b = light.back;
            const i = s * 0.05;
            out += inked(rect(bx, y, s, s), b.joint, null, 0, [0, 0]) + inked(rect(bx + i, y + i, s - 2 * i, s - 2 * i), (r + k) % 2 === 0 ? b.back : b.back2, null, 0, [0, 0]);
            if (marks) {
              const yy = y + s * (0.35 + rnd() * 0.3);
              out += stroke([[bx + s * (0.15 + rnd() * 0.2), yy], [bx + s * (0.55 + rnd() * 0.25), yy]], b.joint, s * 0.03);
            }
          }
        }
      }
      // the floor: one course of the place's ground, its top a carved cut in the floor's own ink (not a keyline)
      const fl = place === "salt" ? GROUND_MORE.saltCrust : light.floor;
      out += inked(rect(0, yF, w, floorH), fl.face, null, 0, [0, 0]) + stroke([[0, yF], [w, yF]], fl.cut, Math.max(1.5, s * 0.04));
      return out;
    };

    let defs = "";
    let body = field(lightOf(GROUND[place].moon), "moon");

    if (place !== "hall") {
      // the place's dark, closing in from the room's sides (the Fell's night violet; the Salt's narrow lilac)
      const reach = place === "fell" ? 0.1 : 0.06;
      const wave = (x0: number, dir: number): string => {
        const xs = (t: number): number => x0 + dir * w * reach * (0.75 + 0.25 * Math.sin(t * 5.2 + (dir > 0 ? 0.6 : 2.1)));
        const pts: Pt[] = [];
        for (let i = 0; i <= 12; i++) pts.push([xs(i / 12), (h * i) / 12]);
        return pathOf([[x0, 0], ...pts, [x0, h]]);
      };
      defs += `<clipPath id="dark"><path d="${wave(0, 1)}"/><path d="${wave(w, -1)}"/></clipPath>`;
      body += `<g clip-path="url(#dark)">${field(lightOf(GROUND[place].dark), "dark")}</g>`;
    }

    if (place === "salt") {
      // the brine pool's light: cyan rings, and inside them the salt prints in the brine's cyan
      const cx = w * 0.5;
      const rx = Math.min(w * 0.3, s * 3.6);
      const ry = Math.min(yF * 0.92, s * 4.4);
      defs += `<clipPath id="lit"><path d="${ellipse(cx, yF, rx, ry)}"/></clipPath><clipPath id="glow"><path d="${ellipse(cx, yF, rx * 0.62, ry * 0.62)}"/></clipPath>`;
      body += `<g clip-path="url(#lit)">${field(lightOf(GROUND.salt.lit), "lit")}</g><g clip-path="url(#glow)">${field(lightOf(GROUND.salt.glow), "lit")}</g>`;
      body += inked(ellipse(cx, yF - s * 0.12, rx * 0.5, s * 0.14), null, INK.brineRing, Math.max(1.5, s * 0.05), [0, 0]);
    }

    if (place === "fell") {
      // The splinter's light round Wren where she stands (table.tsx fightLayout: 13% in, or her plate's half from the
      // edge): the Fell's ground printed lit inside it, so her keyline reads on it (T7 integrator, 2026-12-09: on the
      // bare night's ground her outline fell under the art check's line).
      const cx = Math.max(w * 0.13, HERO_X_MIN);
      const rx = Math.min(w * 0.16, s * 2.4);
      const ry = Math.min(yF * 0.9, s * 3.6);
      defs += `<clipPath id="splinter"><path d="${ellipse(cx, yF, rx, ry)}"/></clipPath>`;
      body += `<g clip-path="url(#splinter)">${field(lightOf(GROUND.fell.lit), "lit")}</g>`;
      body += inked(ellipse(cx, yF, rx, ry), null, INK.litRing, Math.max(1.5, s * 0.04), [0, 0]);
    }

    if (place === "fell") {
      // the night: the sky's green curtains and the moon over the turf, the heather in rose along it
      const turf = Math.round(s * 0.32);
      const skyH = top - turf;
      let sky = inked(rect(0, 0, w, skyH), INK.night, null, 0, [0, 0]);
      const curtain = (y0: number, amp: number, ph: number, ink: string, th: number): string => {
        const up: Pt[] = [];
        const down: Pt[] = [];
        for (let i = 0; i <= 16; i++) {
          const x = (w * i) / 16;
          const y = y0 + amp * Math.sin((x / s) * 0.55 + ph);
          up.push([x, y]);
          down.unshift([x, y + th * (0.6 + 0.4 * Math.sin((x / s) * 0.9 + ph))]);
        }
        return inked(pathOf([...up, ...down]), ink, null, 0, [0, 0]);
      };
      sky += curtain(skyH * 0.28, skyH * 0.12, 0.4, INK.seaglass, skyH * 0.22) + curtain(skyH * 0.5, skyH * 0.1, 2.2, INK.moss, skyH * 0.12);
      sky += inked(ellipse(w * 0.66, skyH * 0.5, skyH * 0.24, skyH * 0.24), INK.paper, INK.key, Math.max(1.5, s * 0.03));
      let heather = inked(rect(0, skyH, w, turf), INK.frost, null, 0, [0, 0]) + stroke([[0, skyH + turf], [w, skyH + turf]], INK.key, Math.max(1.5, s * 0.03));
      for (let k = -K; k <= K; k += 1) {
        const hx = colX(k) + s * 0.5 * (hashId(`heather:${k}`) % 2);
        const hw = s * 0.28;
        heather += inked(`M${n(hx - hw)} ${n(skyH + turf * 0.15)}C${n(hx - hw)} ${n(skyH - turf * 0.9)} ${n(hx + hw)} ${n(skyH - turf * 0.9)} ${n(hx + hw)} ${n(skyH + turf * 0.15)}Z`, INK.rose, INK.key, Math.max(1, s * 0.025), [0, 0]);
      }
      body += sky + heather;
      // a seam of white quartz through the roof's course, one carved band
      const qy = top + s * 0.55;
      const q: Pt[] = [];
      for (let k = -K; k <= K + 1; k += 2) q.push([colX(k), qy + s * 0.18 * Math.sin(k * 1.3)]);
      body += stroke(q, INK.key, Math.max(3, s * 0.11)) + stroke(q, INK.quartz, Math.max(1.5, s * 0.06));
    }

    if (place === "hall") {
      // gem-rock in violet only at the corners, its shadows; the caged sun hung high on two chains
      // Counted from the stage's own edges, so the corners stay corners at any width.
      const edgeCols = Math.ceil(w / s);
      const at = (i: number): number => (i < edgeCols / 2 ? i * s : w - (edgeCols - i) * s);
      for (let i = 0; i < edgeCols; i++) {
        const fromEdge = Math.min(i, edgeCols - 1 - i);
        if (fromEdge >= 4) continue;
        const x = at(i);
        for (const r of [rTop + 1, rTop]) body += carved(x, rowY(r), s, s, fromEdge === 0 && r === rTop ? "roots-metal" : "gem-rock", { course: r + i, rnd: stream(`gem:${fromEdge}:${r}:${i < edgeCols / 2}`), key: INK.key, marks: true });
        if (fromEdge < 2) body += carved(x, rowY(rTop - 1), s, s, "gem-rock", { course: rTop + i + 1, rnd: stream(`gem:${fromEdge}:low:${i < edgeCols / 2}`), key: INK.key, marks: true });
      }
      const { cx, cy, r: cr } = hallSun({ w, h });
      body += stroke([[cx - cr * 0.45, 0], [cx - cr * 0.45, cy - cr * 0.95]], INK.violet, Math.max(1.5, s * 0.04)) + stroke([[cx + cr * 0.45, 0], [cx + cr * 0.45, cy - cr * 0.95]], INK.violet, Math.max(1.5, s * 0.04));
      body += inked(ellipse(cx, cy, cr * 0.7, cr * 0.7), INK.sunRing, null, 0, [0, 0]) + inked(ellipse(cx, cy, cr * 0.48, cr * 0.48), INK.noon, null, 0, [0, 0]) + inked(ellipse(cx, cy, cr * 0.22, cr * 0.22), INK.sun, INK.key, Math.max(1, s * 0.02), [0, 0]);
      const cage = [1, 0.62, 0.22].map((f) => inked(ellipse(cx, cy, cr * f, cr), null, INK.violet, Math.max(1.5, s * 0.045), [0, 0])).join("");
      body += cage + stroke([[cx - cr, cy], [cx + cr, cy]], INK.violet, Math.max(1.5, s * 0.045)) + stroke([[cx, cy - cr], [cx, cy + cr]], INK.violet, Math.max(1.5, s * 0.045));
    }

    return svg(size, `<defs>${defs}</defs>${body}`, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

/**
 * Where the Noon Hall's caged sun hangs on a stage of a size: high over the floor between Wren and the foes, where no
 * figure stands and no intent is drawn (T7 r3 fixer, 2026-12-09, looker-screen 5: hung at 56% of the width, it stood
 * behind the first foe's intent at 1024 by 768). Its centre and its cage's radius, in the stage's px.
 */
export function hallSun(size: { readonly w: number; readonly h: number }): { readonly cx: number; readonly cy: number; readonly r: number } {
  const s = size.h / ROWS;
  return { cx: size.w * 0.29, cy: s * 1.75, r: s * 0.95 };
}

/** Wren's feet stand no nearer the stage's left edge than this (table.tsx: the page's edge and her plate's half). */
const HERO_X_MIN = 16 + 214 / 2;

/** A room's key on the stage, by place. */
const ROOM_KEY = "room/";
const placeOfKey = (key: string): Place | null => {
  const p = key.slice(ROOM_KEY.length);
  return key.startsWith(ROOM_KEY) && (p === "fell" || p === "salt" || p === "hall") ? p : null;
};

// ---- the tables -----------------------------------------------------------------------------------------------------

export const art: ArtTable = {
  picture: (key) => FINALS[key.replaceAll("/", ".")] ?? null,
  figure: figureUrl,
  hero: HERO_ART,
  standIn: (key) => {
    if (key === "hero" || key.startsWith("enemy/")) return silhouette(key);
    const place = placeOfKey(key);
    if (place !== null) return room(place);
    if (key.startsWith("card/")) return cardStandIn(key);
    return missing;
  },
};

/** How each kin goes down (packet section 8): stone again, the print lifting out of register, ink draining away. */
const DEFEAT: { readonly [K in Kin]: DefeatLook } = { stone: "stone", person: "split", beast: "ink" };

export const stage: StageTable = {
  // Idle first; a painted contact frame where the art run has one (Wren's and Stowe's).
  poses: (key) => (figureUrl(key, "contact") !== null ? ["idle", "attack", "contact", "hit"] : ["idle", "attack", "hit"]),
  looks: (key) => ({ hit: "flash", defeat: DEFEAT[lookOf(key).kin] }),
  backdrop: (key) => ({ drawn: room(placeOfKey(key) ?? "fell") }),
  pool: "rings",
};

export const look: Look = {
  block: (b: BlockLook) => (size) => {
    const mat = b.face ?? PLACE_MATERIAL[b.place];
    const rnd = stream(`block:${b.place}:${mat}`);
    const m = Math.max(1, Math.min(size.w, size.h) * 0.04);
    const body = carved(m, m, size.w - 2.5 * m, size.h - 2.5 * m, mat, { course: 0, rnd, key: INK.key, marks: true });
    return svg(size, body + (b.frozen ? rime(m, m, size.w - 2.5 * m, size.h - 2.5 * m, rnd) : ""), `0 0 ${n(size.w)} ${n(size.h)}`, "none");
  },
  built: (kind, place) => (size) => svg(size, builtBody(kind, place), "0 0 100 100"),
  rings: (lit, of, place) => (size) => {
    const R = Math.min(size.w, size.h) / 2 - 2;
    const cx = size.w / 2;
    const cy = size.h / 2;
    const faint = place === "fell" ? INK.sky : INK.key;
    let body = "";
    for (let i = Math.max(0, of); i >= 1; i--) {
      const r = (R * i) / of;
      body += i <= lit ? inked(ellipse(cx, cy, r, r), null, INK.rose, Math.max(1.5, R * 0.1), [0, 0]) : `<path d="${ellipse(cx, cy, r, r)}" fill="none" stroke="${faint}" stroke-width="${n(Math.max(1, R * 0.04))}" stroke-dasharray="${n(Math.max(2, R * 0.12))} ${n(Math.max(2, R * 0.1))}"/>`;
    }
    return svg(size, body, `0 0 ${n(size.w)} ${n(size.h)}`, "none");
  },
  figureArt: (enemy) => `enemy/${enemy}`,
  backdrop: (place) => `${ROOM_KEY}${place}`,
  cardArt: (card) => {
    const fin = CARD_FINAL[card];
    return fin === undefined ? null : `card/${fin}`;
  },
};
