// What the fight's page and its stage read off the model: where the page's parts stand in the design box, for the desk and
// for a phone held on its side (`layoutOf`, shape.tsx `FightLayout`); the water between them, whose own places are
// board/measure.ts's; each foe's intent; and the hand as the replay has folded it.
//
// The water is the page's whole width, the hand flat along its foot, and what ends the turn at the lower right: the
// sources, the ink, UNDO over END TURN, and between them what this turn comes to when it wins or kills. On a phone the
// same stand in one band a finger high, each a finger's size, and the hand rests as its cards' heads.

import type { CardFaceView, EncounterView, EnemyView, IntentView, Observation, PartView, Statuses } from "../../../packages/core/src/index.ts";
import type { DesignBox, Intent, IntentChip, Rect, StageFigure, StageScene, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import type { HandSlot } from "../../../packages/shell/src/ui/hand.ts";
import { handRow } from "../../../packages/shell/src/ui/hand.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { game } from "../content/index.ts";
import { TERM, terms } from "../content/terms.ts";
import { foeOf } from "../mechanics/fall/data.ts";
import { EAT_GONE, eatShown } from "../mechanics/fall/words.ts";
import { figureOf } from "./art.tsx";
import { BAR_H, barHeight } from "./bar.tsx";
import { boardOf } from "./board/board.ts";
import { measureOf } from "./board/measure.ts";
import { restOf } from "./board/stand.ts";
import type { Depth, FightLayout, Model, StrikeRef } from "./shape.tsx";
import { ART, DEPTH_OF_ACT, mechOf, pageObs } from "./shape.tsx";

export { TERM };

// ---- the layout ---------------------------------------------------------------------------------------------------------

/** The parts' sizes by form, in design px. `end` is END TURN's shell (L61). */
const SIZES = {
  desk: { band: 200, left: 100, right: 352, card: { w: 120, h: 170 }, gap: 10, least: 5, toggle: 56, end: { w: 132, h: 120 }, undo: { w: 100, h: 40 }, math: { w: 84, h: 34 } },
  phone: { band: 60, left: 104, right: 252, card: { w: 104, h: 50 }, gap: 4, least: 3, toggle: 54, end: { w: 104, h: 50 }, undo: { w: 72, h: 50 }, math: { w: 60, h: PHONE.tap } },
} as const;

/**
 * Each letter's width at the title's least size (11 px), in px, as the face draws a name (its display face, bold capitals):
 * the widths a sans-serif bold capital takes, held to the words the slice's fixer measured on the page ("Bosun" and
 * "Moray", 41 px each). One width for every letter (8.4 px, the widest's) read a narrow name as wide as a wide one (the
 * slice's p1 fixer, 2026-12-20). A fanned spine's step is still narrower than a cost and a long name: Rockfish shows no
 * name there, on a phone or a desk (open in the p1 fixer's report).
 */
const LETTER_EM: Readonly<Record<string, number>> = {
  I: 0.3, J: 0.55, F: 0.62, L: 0.6, T: 0.66, E: 0.65, S: 0.67, Z: 0.65, P: 0.7, B: 0.7, R: 0.72, K: 0.72, X: 0.7, Y: 0.68,
  A: 0.72, C: 0.72, V: 0.7, G: 0.77, D: 0.77, H: 0.77, N: 0.78, O: 0.79, Q: 0.79, U: 0.76, M: 0.92, W: 1.0, "'": 0.25, "-": 0.4,
};
/** A word's width at the title's least size, with a twentieth to spare; a letter the table lacks takes the widest's room. */
export function wordWidth(word: string): number {
  return 1.05 * 11 * [...word.toUpperCase()].reduce((a, ch) => a + (LETTER_EM[ch] ?? 0.76), 0);
}
/** A face's edge as the shell's Card pads it: narrower under 136 px (Card.tsx `NARROW_UNDER`). */
const facePad = (w: number): number => (w < 136 ? 5 : 7);

/**
 * How much of a spine to keep its name in sight across (the shell's Card `inSight`): all it shows where its widest word
 * fits there beside the cost at the title's least size, else none, the name left to the peek (the slice's fixer,
 * 2026-12-20: "Rockfish" was cut on fanned spines at 1024 by 768 and on every phone face).
 */
export function nameInSight(title: string, costW: number, inSight: number, w: number): number {
  const widest = Math.max(...title.split(/\s+/).map(wordWidth));
  const room = inSight - facePad(w) - (costW > 0 ? costW + 5 : 0) - 4;
  return widest + 2 <= room ? inSight : 0;
}

/** The form a box is laid out for. */
export const formOf = (box: DesignBox): "desk" | "phone" => (box.form === "phone" ? "phone" : "desk");

/** The sizes the layout of a box uses: the cards', the controls'. */
export const sizesOf = (box: DesignBox) => SIZES[formOf(box)];

/**
 * The fight's layout for a box. `opts.window` is the part of the box the page stands in (a dressed frame's window); absent,
 * the whole box under the bar, `opts.top` high (the run bar's height, bar.tsx `barHeight`; the plain bar's by default).
 */
export function layoutOf(box: DesignBox, opts: { readonly window?: Rect; readonly top?: number } = {}): FightLayout {
  const form = formOf(box);
  const z = sizesOf(box);
  const { w: W, h: H } = box.size;
  const top = opts.top ?? (form === "phone" ? PHONE.bar : BAR_H);
  const win: Rect = opts.window ?? { x: 0, y: top, w: W, h: H - top };
  const bandTop = win.y + win.h - z.band;
  const stage: Rect = { x: win.x, y: win.y, w: win.w, h: bandTop - win.y };
  const math: Rect = { x: stage.x + (form === "phone" ? 6 : 12), y: stage.y + (form === "phone" ? 6 : 10), ...z.math };
  const right = win.x + win.w;
  if (form === "phone") {
    const y = bandTop + 5;
    const endTurn: Rect = { x: right - 6 - z.end.w, y, ...z.end };
    const undo: Rect = { x: endTurn.x - 6 - z.undo.w, y, ...z.undo };
    const ink: Rect = { x: undo.x - 6 - z.toggle, y, w: z.toggle, h: 50 };
    const handX = win.x + z.left + 6;
    return { stage, bandTop, math, verdict: null, endTurn, undo, ink, piles: null, sources: { x: win.x + 4, y, w: z.left - 4, h: 50 }, hand: { x: handX, y, w: ink.x - 8 - handX, h: z.card.h } };
  }
  const x0 = right - z.right;
  const pad = 12;
  const endTurn: Rect = { x: right - pad - z.end.w, y: bandTop + z.band - pad - z.end.h, ...z.end };
  const undo: Rect = { x: right - pad - z.undo.w, y: bandTop + pad, ...z.undo };
  const verdict: Rect = { x: x0 + pad, y: bandTop + pad, w: undo.x - 8 - (x0 + pad), h: z.undo.h };
  const ink: Rect = { x: endTurn.x - pad - z.toggle, y: undo.y + undo.h + pad, w: z.toggle, h: z.toggle };
  const sources: Rect = { x: x0 + pad, y: undo.y + undo.h + pad, w: ink.x - pad - (x0 + pad), h: bandTop + z.band - pad - (undo.y + undo.h + pad) };
  return { stage, bandTop, math, verdict, endTurn, undo, ink, sources, piles: { x: win.x + 12, y: bandTop + 16, w: z.left - 24, h: z.band - 32 }, hand: { x: win.x + z.left, y: bandTop + 16, w: win.w - z.right - z.left, h: z.card.h } };
}

/** The layout of a fight page, or null off one. */
export function layoutFor(m: Pick<Model, "obs" | "shown">, box: DesignBox, window?: Rect): FightLayout | null {
  const o = pageObs(m);
  return o === null || mechOf(o) === null ? null : layoutOf(box, { ...(window === undefined ? {} : { window }), top: barHeight(box, o) });
}

/**
 * The hand's rule past its cards' size: never side by side smaller (the shell's rule 2), straight to the fan. Rule 2 lays
 * the cards at 80 px down to where they no longer fit, then the fan draws them at full size again, so widening the
 * window past that point shrank seven cards from 118 to 81 px in one step and the resize sweep failed the fight (the
 * slice's integrator, 2026-12-20, B5.13-resize). Fanned at its step, a desk hand keeps each name in sight down to the
 * narrowest box (`NAME_IN_SIGHT`), and a phone's cards are at the least that reads already.
 */
const ROW_RULE = { wholeMost: 0 } as const;

/**
 * The hand's slots for `n` cards inside the layout's hand (the shell's `handRow`: side by side while they fit, else
 * fanned). The row keeps `least` slots, so the cards keep their places as they are played and as the window is
 * resized; a card no card of the hand lies over, or only over its frame and its edge (two `facePad`s), rests whole: a
 * hand of three at 1024x768 rested as three spines 113 px apart, no picture and no rule on any, though nothing hid them
 * (T7 r2's looker-screen). Fewer slots where fewer fit moved every card 64 px as the window crossed that width (the
 * resize sweep).
 */
export function slotsOf(box: DesignBox, l: Pick<FightLayout, "hand">, n: number): readonly HandSlot[] {
  const z = sizesOf(box);
  // On a phone the cards rest side by side, as wide as leaves each its picture and its cost, never less than a tap: past
  // that the hand scrolls along (fight.tsx).
  if (formOf(box) === "phone") {
    const w = Math.max(PHONE.tap + 6, Math.min(z.card.w, Math.floor((l.hand.w - z.gap * (n - 1)) / Math.max(1, n))));
    return Array.from({ length: n }, (_, i) => ({ x: i * (w + z.gap), y: 0, w, h: z.card.h, spine: false, inSight: w }));
  }
  const laid = handRow(n, l.hand.w, z.card, z.gap, z.least, ROW_RULE);
  const row = laid.map((s, i) => {
    const next = i + 1 < n ? laid[i + 1] : undefined;
    const under = next === undefined ? 0 : s.x + s.w - next.x;
    return s.spine && under <= 2 * facePad(s.w) ? { ...s, spine: false, inSight: s.w } : s;
  });
  return row;
}

// ---- the foes ---------------------------------------------------------------------------------------------------------

/** Whether a foe is a boss (core EnemyDef.role). */
export const isBoss = (e: Pick<EnemyView, "enemy">): boolean => game.content.enemies[e.enemy]?.role === "boss";

/** Whether a foe is the hunt's hunter (its fall data's role), not a kin. */
export const isHunter = (e: Pick<EnemyView, "enemy">): boolean => foeOf(game, e.enemy)?.role === "hunter";

/** The shown strike a guard stands against, by the foe that makes it: the hunter's `h`, else the kin's uid. */
export const strikeOf = (e: Pick<EnemyView, "enemy" | "uid">): StrikeRef => (isHunter(e) ? "h" : (e.uid as number));

/** The foes standing, the hunter first, then each kin in the order the engine lists them. */
export function foesInOrder(enemies: readonly EnemyView[]): readonly EnemyView[] {
  return [...enemies.filter(isHunter), ...enemies.filter((e) => !isHunter(e))];
}

/** The encounter of an observation, or null off a fight. */
export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

/** The foes the page draws: the presented observation's, each one the replay still shows standing, the hunter first. */
export function standingFoes(m: Pick<Model, "obs" | "shown" | "view">): readonly EnemyView[] {
  const enc = encounterOf(pageObs(m));
  const v = m.view?.encounter ?? null;
  if (enc === null || v === null) return [];
  return foesInOrder(enc.enemies.filter((e) => v.enemies.some((x) => x.uid === e.uid)));
}

/** How heavy a foe moves, by its role. */
export function weightOf(enemy: string): Weight {
  const role = game.content.enemies[enemy as keyof typeof game.content.enemies]?.role;
  return role === "boss" ? "boss" : role === "elite" ? "heavy" : "medium";
}

/** A status's line for its tooltip: the game's own note (content statuses), else its name. */
export const statusLine = (id: string): string => (game.statuses ?? []).find((d) => d.id === id)?.note ?? (game.statuses ?? []).find((d) => d.id === id)?.name ?? id;

/** The statuses a figure holds, each with its count (`screen.glyphs`): Grown, Dazzled, Grabbed, Inked, Away. */
export function statusChips(s: Statuses): StatusChip[] {
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n === undefined || n <= 0) return [];
    const shown = game.words?.statusCounts?.[k as string];
    return [{ glyph: k as string, n, tip: statusLine(k as string), ...(shown === undefined ? {} : { shown }) }];
  });
}

/** A term's popout sentence (the game's terms, LN2087), by its id: the one place a mark's meaning is said. */
export function termShort(id: string): string {
  const t = terms.terms.find((x) => x.id === id);
  if (t === undefined) throw new Error(`client/table.tsx: the game's terms have no ${id}`);
  return t.short;
}

/**
 * A hit's words on the strike (core AttackOp flags) as the glyphs that mark it, each line its term's own (LN2087): the
 * client's own lines said Through "passes every guard" and Beckon "pulls your biggest follower", where the rules let what
 * the guards do not stop go on and pull the smallest free follower (the slice's p1 fixer, 2026-12-20). A chip with no
 * number is labelled by its glyph's word and then its line (IntentChips `said`).
 */
export const FLAG_GLYPH: Readonly<Record<string, { readonly glyph: string; readonly term: string }>> = {
  through: { glyph: "through", term: TERM.through },
  beckon: { glyph: "beckon", term: TERM.beckon },
  gape: { glyph: "gape", term: TERM.gape },
  atGlow: { glyph: "at-glow", term: TERM.atGlow },
};

/** One part of a foe's intent as chips, each with its own words (a glyph and the engine's number). */
function chipsOf(p: PartView, i: IntentView): IntentChip[] {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit": {
      const strike: IntentChip = { glyph: "strike", n: p.perHit, times: p.hits, tip: said(p.hits > 1 ? `it strikes ${p.hits} times, for ${p.perHit} each` : `it strikes for ${p.perHit}`) };
      const marks = (p.flags ?? []).flatMap((f) => {
        const g = FLAG_GLYPH[f.split(":")[0]!];
        return g === undefined ? [] : [{ glyph: g.glyph, n: null, times: 1, tip: termShort(g.term) }];
      });
      return [strike, ...(p.hits > 1 ? [{ glyph: "twice", n: null, times: 1, tip: p.hits === 2 ? termShort(TERM.twice) : `It strikes ${p.hits} times.` }] : []), ...marks];
    }
    case "mech":
      if (p.ev === "eat") return [{ glyph: "eat", n: p.n, times: 1, tip: `${said(p.text)} ${eatShown("It")} ${EAT_GONE}` }];
      if (p.ev === "grow") return [{ glyph: "grow", n: p.n, times: 1, tip: said(p.text) }];
      // A kin that waits has her followers' own mark for a wait (one mark a thing, LN2088), its line the term's.
      if (p.ev === "wait") return [{ glyph: "wait", n: null, times: 1, tip: termShort(TERM.waitIntent) }];
      return [{ glyph: "hidden", n: null, times: 1, tip: said(p.text) }];
    case "arrives":
    case "call":
      return [{ glyph: "call", n: p.arrivals.reduce((s, a) => s + a.count, 0), times: 1, tip: said(`${p.arrivals.map((a) => `${a.count} ${a.name}`).join(", ")} ${p.arrivals.reduce((s, a) => s + a.count, 0) === 1 ? "joins" : "join"} the hunt`) }];
    case "status":
      return [{ glyph: p.status as string, n: p.stacks, times: 1, tip: said(`${p.stacks} ${p.status as string}${p.on === "you" ? " on you" : p.on === "self" ? " on itself" : " on its side"}`) }];
    default:
      return [{ glyph: "hidden", n: null, times: 1, tip: i.text }];
  }
}

/**
 * A foe's intent as chips over its head (L74: a symbol and a number; its words in a tooltip): a strike's number and
 * its marks (Through, Beckon, Gape, Twice, At glow), an Eat, a Grow, a Wait, a Call. A dark foe's strike while the
 * floor does not glow is the unread stamp (the module's `intentHidden`, promise 24). The facts read the same function.
 */
export function foeIntent(e: EnemyView): Intent | null {
  if (e.intentHidden === true) return { chips: [], unread: true };
  const i = e.intent;
  if (i === null || i.hesitate) return null;
  return { chips: i.parts.flatMap((p) => chipsOf(p, i)), unread: false };
}

/** What the water draws of a hunter's move beside its strike, which is its lane: an Eat, a Grow, a Call, a Wait. A kin's is where it stands. */
export function besideLanes(e: EnemyView): readonly IntentChip[] {
  const i = isHunter(e) ? foeIntent(e) : null;
  return i === null || i.unread ? [] : i.chips.filter((c) => ["eat", "grow", "call", "wait", "hidden"].includes(c.glyph));
}

// ---- the hand ---------------------------------------------------------------------------------------------------------

/** A card in the hand as the page draws it: its face, its uid, and whether it can be played now. */
export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean; readonly why: string | null };

/**
 * The hand and its piles as the replay has folded them (the presented view): a card leaves the hand when its play folds
 * and a drawn card comes in when its draw folds. A card is faced from the newest observation, else the page's, else the
 * deck; it can be played only as the newest observation says. Before the fight's first turn has folded in, nothing is
 * dealt and the piles' counts are not known (null, never 0).
 */
export function presentedHand(m: Pick<Model, "obs" | "shown" | "view">): { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null } | null {
  const page = encounterOf(pageObs(m));
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const v = m.view?.encounter ?? null;
  const faces = new Map<number, CardFaceView>();
  for (const c of (m.obs ?? m.shown)!.run.deck) faces.set(c.uid as number, c);
  for (const h of page.hand) faces.set(h.uid as number, h);
  for (const h of newest?.hand ?? []) faces.set(h.uid as number, h);
  const now = new Map((newest?.hand ?? []).map((h) => [h.uid as number, h] as const));
  const uids = v === null ? [] : v.hand.map((h) => h.uid as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    const n = now.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: n?.playable ?? false, why: n?.why ?? null }];
  });
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null };
  return { hand, draw: v.unseen.length + v.window.length, discard: v.discard.length };
}

// ---- the stage ----------------------------------------------------------------------------------------------------------

/** The bible's turn on the Bottom: from its map row on, a fight there stands among the whale's ribs (skin/places.ts `bottomPlate`). */
function pastTheTurn(o: Observation): boolean {
  const map = o.run.map;
  const at = map?.at ?? null;
  const row = map?.stops.find((s) => s.id === at)?.row ?? 0;
  const rows = map === undefined ? 0 : Math.max(0, ...map.stops.map((s) => s.row ?? 0));
  return rows > 0 && row >= Math.ceil(rows / 2);
}

/**
 * The fight's backdrop key (shape.tsx `ART.backdrop`): the act's depth, and its place: a boss's own (its figure's key,
 * which the stage and the skin read as a boss's place), the whale's ribs on the Bottom's lower half, else the depth's
 * fight.
 */
export function backdropOf(o: Observation, foes: readonly EnemyView[]): string {
  const depth: Depth = DEPTH_OF_ACT[o.run.act] ?? "blue";
  const hunter = foes.find(isHunter) ?? null;
  if (hunter !== null && isBoss(hunter)) return ART.backdrop(depth, figureOf("foe", hunter.enemy as string));
  return ART.backdrop(depth, depth === "bottom" && pastTheTurn(o) ? "ribs" : "fight");
}

/**
 * What the stage stands on a fight page (Views.stage): the water and its place; and everyone at their place at rest, by
 * their shape.tsx `FIG` ids, for the shell's readers. The stage itself draws the board the page shows (board/live.ts).
 * Null off a fight.
 */
export function sceneOf(m: Model, box: DesignBox, window?: Rect): StageScene | null {
  const l = layoutFor(m, box, window);
  const o = pageObs(m);
  const board = boardOf(m);
  if (l === null || o === null || board === null) return null;
  const u = measureOf(l.stage, formOf(box) === "phone");
  const rest = restOf(board, u, new Map());
  const art = new Map<string, string>([["hero", ART.hero], ...board.fish.map((f) => [f.fig, f.art] as const), ...board.kin.map((k) => [k.fig, k.art] as const), ...(board.hunter === null ? [] : [[board.hunter.fig, board.hunter.art] as const])]);
  const figures = [...rest.figures].map(([id, p]): StageFigure => ({ id, art: art.get(id) ?? ART.hero, faces: id.startsWith("e") ? "left" : "right", feet: { x: p.x * u.k, y: (p.y + p.h / 2) * u.k }, height: p.h * u.k, weight: id === "hero" ? "medium" : id === board.hunter?.fig ? weightOf(board.hunter.foe.enemy as string) : "small", kind: "fighter", dark: false }));
  return { rect: l.stage, backdrop: backdropOf(o, encounterOf(o)?.enemies ?? []), figures, acting: null, bandTop: l.bandTop };
}
