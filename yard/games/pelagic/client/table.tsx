// What the fight's page and its stage read off the model: where the page's parts stand in the design box, for the desk and
// for a phone held on its side (`layoutOf`, shape.tsx `FightLayout`); the water between them, whose own places are
// board/measure.ts's; each foe's intent; and the hand as the replay has folded it.
//
// The water is the page's whole width, the hand flat along its foot, and what ends the turn at the lower right: the
// sources, the ink, UNDO over END TURN, and between them what this turn comes to when it wins or kills. On a phone the
// same stand in one band a finger high, each a finger's size, and the hand's cards are pictures with their cost, name and numbers.

import type { CardFaceView, EncounterView, EnemyView, IntentView, Observation, PartView, Statuses } from "../../../packages/core/src/index.ts";
import type { DesignBox, Intent, IntentChip, Rect, StageFigure, StageScene, StatusChip } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { TIGHT } from "../../../packages/shell/src/ui/hand/row.ts";
import { NARROW_UNDER } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import { hitsYou, meantOf } from "../../../packages/wiki/src/meant.ts";
import type { Meant } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { TERM } from "../content/term-ids.ts";
import type { HandView } from "../mechanics/fall/observe.ts";
import { figureOf } from "../skin/roster.ts";
import { LINE_W } from "./frame.ts";
import { boardOf } from "./board/board.ts";
import { measureOf } from "./board/measure.ts";
import { tallOf } from "./board/size.ts";
import { restOf } from "./board/stand.ts";
import { isBoss, isHunter, statusLine, termShort, weightOf } from "./foes.ts";
import type { FightLayout, Model, PgObs } from "./shape.tsx";
import { ART, depthOf, mechOf, pageObs, placeOf } from "./shape.tsx";

export { TERM, isBoss, isHunter, statusLine, termShort, weightOf };

// ---- the layout ---------------------------------------------------------------------------------------------------------

/** The parts' sizes by form, in design px. `end` is END TURN's shell (L61). */
const SIZES = {
  desk: { band: 200, left: 72, right: 352, card: { w: 140, h: 170 }, gap: 10, least: 5, end: { w: 132, h: 120 }, undo: { w: 132, h: 46 }, math: { w: 84, h: 34 } },
  phone: { band: 60, left: 104, right: 252, card: { w: 104, h: 56 }, gap: 4, least: 3, end: { w: 104, h: 50 }, undo: { w: 72, h: 50 }, math: { w: 52, h: 44 } },
} as const;

/**
 * The least size a card's words are drawn at on a desk, whatever it costs its picture, in design px. 2026-12-23, the lead:
 * nothing one has to read stands under 16 at 1728 wide, in the hand too.
 */
export const HAND_WORDS = 16;

/** The form a box is laid out for. */
export const formOf = (box: DesignBox): "desk" | "phone" => (box.form === "phone" ? "phone" : "desk");

/** The least a desk's page is high for a taller hand, and how high it has all of it: the player's own window, whose px are 1.038 of the page's. */
const TALL = { from: 800, to: 900 } as const;

/**
 * The sizes the layout of a box uses: the cards', the controls'. A desk's hand grows with the window: at 170 high a card
 * with four lines of words had a strip of 14 for its picture, while the water had room to spare (seen 2026-12-22). With
 * the height for UNDO to stand under what END TURN comes to, and in a narrow window, the bowl gives the cards some width.
 */
export function sizesOf(box: DesignBox) {
  if (formOf(box) === "phone") return SIZES.phone;
  const more = Math.min(1, Math.max(0, (box.size.h - TALL.from) / (TALL.to - TALL.from)));
  const narrow = 1 - Math.min(1, Math.max(0, (box.size.w - 1024) / 256));
  const grown = (least: number, by: number): number => Math.round(least + by * more);
  const { band, card, right, undo, ...rest } = SIZES.desk;
  return { ...rest, band: grown(band, 64), right: Math.round(right - 50 * Math.max(more, narrow)), card: { w: grown(card.w, 48), h: grown(card.h, 64) }, undo: { w: undo.w, h: grown(undo.h, 10) } };
}

/**
 * The fight's layout for a box. `opts.window` is the part of the box the page stands in (a dressed frame's window); absent,
 * the whole box.
 */
export function layoutOf(box: DesignBox, opts: { readonly window?: Rect } = {}): FightLayout {
  const form = formOf(box);
  const z = sizesOf(box);
  const { w: W, h: H } = box.size;
  const win: Rect = opts.window ?? { x: 0, y: 0, w: W, h: H };
  const bandTop = win.y + win.h - z.band;
  const stage: Rect = { x: win.x, y: win.y, w: win.w, h: bandTop - win.y };
  const right = win.x + win.w;
  if (form === "phone") {
    const y = bandTop + 5;
    const endTurn: Rect = { x: right - 6 - z.end.w, y, ...z.end };
    const undo: Rect = { x: endTurn.x - 6 - z.undo.w, y, ...z.undo };
    const handX = win.x + z.left + 6;
    // Between where hers strike and the hunter: by the line it lay over the heads of the first of her fish and the guests on it.
    const { zone, k } = measureOf(stage, true);
    const math: Rect = { x: stage.x + Math.round(zone.r * k) + 4, y: stage.y, ...z.math };
    return { stage, bandTop, math, verdict: null, endTurn, undo, piles: null, sources: { x: win.x + 4, y, w: z.left - 4, h: 50 }, hand: { x: handX, y: bandTop + 2, w: undo.x - 8 - handX, h: z.card.h } };
  }
  const math: Rect = { x: stage.x + LINE_W + 6, y: stage.y + 10, ...z.math };
  const x0 = right - z.right;
  const pad = 12;
  const endTurn: Rect = { x: right - pad - z.end.w, y: bandTop + z.band - pad - z.end.h, ...z.end };
  const undo: Rect = { x: right - pad - z.undo.w, y: endTurn.y - pad - z.undo.h, ...z.undo };
  const over = { x: x0 + pad, y: bandTop + pad, h: 46 };
  const verdict: Rect = { ...over, w: (undo.y >= over.y + over.h ? right - pad : undo.x - 8) - over.x };
  const cupTop = verdict.y + verdict.h + pad;
  const sources: Rect = { x: x0 + pad, y: cupTop, w: endTurn.x - pad - (x0 + pad), h: bandTop + z.band - pad - cupTop };
  return { stage, bandTop, math, verdict, endTurn, undo, sources, piles: { x: win.x + 12, y: bandTop + 16, w: z.left - 12, h: z.band - 32 }, hand: { x: win.x + z.left, y: bandTop + 16, w: win.w - z.right - z.left, h: z.card.h } };
}

/** The layout of a fight page, or null off one. */
export function layoutFor(m: Pick<Model, "obs" | "shown">, box: DesignBox, window?: Rect): FightLayout | null {
  const o = pageObs(m);
  return o === null || mechOf(o) === null ? null : layoutOf(box, window === undefined ? {} : { window });
}

/** The narrowest a card is drawn whole: past it its rules are read in the look; and the narrowest it is drawn, a finger's width. */
const WHOLE = 118;
const SLOT_LEAST = PHONE.tap;
/** A card of a desk's hand raised (raised.tsx): how large, the least wide it is where the others need the room, and how high it is where the hand itself is low. */
const RAISED = { w: 236, h: 330, least: 188, low: 290 } as const;
/**
 * How large a card of this hand comes up, where it has the room. The same however many she holds, for the yard's hand lays
 * its row anew with another, whatever the pointer is on. `under`: how far over the row it may reach, where something is asked there.
 */
export function raisedSize(hand: Pick<Rect, "h">, under = Number.POSITIVE_INFINITY): { readonly w: number; readonly h: number } {
  const h = Math.min(hand.h + under, Math.max(RAISED.low, Math.min(RAISED.h, Math.round(hand.h * 1.41))));
  return { w: Math.round((RAISED.w * h) / RAISED.h), h };
}

/**
 * The least size the words of a card so large are drawn at: 14 where it is narrow, for which the shell has no name in
 * larger letters (its name.ts), and in a low window, where 16 left most cards no picture and the longest rules at 9.
 */
export const wordsAt = (card: { readonly w: number; readonly h: number } | undefined): number => (card === undefined || card.w < NARROW_UNDER || card.h < LOW_CARD ? 14 : HAND_WORDS);
const LOW_CARD = 200;

/**
 * The hand's slots for `n` cards inside the layout's hand: side by side, as wide as leaves each its room, so every card
 * shows its picture and a fish its numbers however many are held (Pelagic's screen, 2026-12-22: past eight on a desk the
 * row was laid as a fan, and all but the last card were white strips). None lies over another: a desk's cards leave free
 * what one of them needs to come up among them (the owner, 2026-12-23), and past that they are drawn with no words, which
 * the raised card says. A desk's row keeps `least` slots' places, so a card played moves few of the others. Past a finger's width each, the
 * row scrolls along, and says so.
 */
export function slotsOf(box: DesignBox, l: Pick<FightLayout, "hand">, n: number): readonly HandSpot[] {
  const z = sizesOf(box);
  const phone = formOf(box) === "phone";
  const k = phone ? Math.max(1, n) : Math.max(1, n, z.least);
  /** As wide as `cards` of the `k` are, close to one another, where `free` px more are left. */
  const fit = (cards: number, free = 0): number => Math.floor((l.hand.w - free - TIGHT * (k - 1)) / cards);
  const beside = phone || k < 2 ? fit(k) : Math.min(fit(k), Math.max(fit(k - 1, RAISED.w), Math.min(WHOLE, fit(k - 1, RAISED.least))));
  const w = Math.min(z.card.w, Math.max(beside, SLOT_LEAST));
  const between = k < 2 ? 0 : Math.max(TIGHT, Math.min(z.gap, (l.hand.w - w * k) / (k - 1)));
  const x0 = phone ? 0 : Math.max(0, (l.hand.w - w * k - between * (k - 1)) / 2);
  return Array.from({ length: n }, (_, i) => ({ x: Math.round(x0 + i * (w + between)), y: 0, w, h: z.card.h, narrow: phone || w < WHOLE, inSight: w }));
}

// ---- the foes ---------------------------------------------------------------------------------------------------------

/** The foes standing, the hunter first, then each kin in the order the engine lists them. */
export function foesInOrder(enemies: readonly EnemyView[]): readonly EnemyView[] {
  return [...enemies.filter(isHunter), ...enemies.filter((e) => !isHunter(e))];
}

/** The encounter of an observation, or null off a fight. */
export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

/** The statuses a figure holds, each with its count (`screen.glyphs`): Grown, Stung, Dazzled. */
export function statusChips(s: Statuses): StatusChip[] {
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n === undefined || n <= 0) return [];
    const shown = game.words?.statusCounts?.[k as string];
    return [{ glyph: k as string, n, tip: statusLine(k as string), ...(shown === undefined ? {} : { shown }) }];
  });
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
      return [strike, ...marks];
    }
    case "mech":
      if (p.ev === "eat") return [{ glyph: "eat", n: p.n, times: 1, tip: `${said(p.text)} With the food gone by then, it does nothing in its place.` }];
      if (p.ev === "grow") return [{ glyph: "grow", n: p.n, times: 1, tip: said(p.text) }];
      // A kin that waits has her followers' own mark for a wait (one mark a thing, LN2088), its line the term's.
      if (p.ev === "wait") return [{ glyph: "wait", n: null, times: 1, tip: termShort(TERM.waitIntent) }];
      if (p.ev === "air") return [{ glyph: "air", n: null, times: 1, tip: said(p.text) }];
      // A hunter's quiet turn, by its own word ("Dive"): the mark is a wait's, for nothing comes of either.
      if (p.ev === "rest") return [{ glyph: "wait", n: null, times: 1, tip: said(p.text) }];
      if (p.ev === "swallow") return [{ glyph: "swallow", n: null, times: 1, tip: said(p.text) }];
      if (p.ev === "stir") return [{ glyph: "fall", n: p.n, times: 1, tip: said(p.text) }];
      if (p.ev === "tail") return [{ glyph: "tail", n: null, times: 1, tip: said(p.text) }];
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
 * its marks (Through, Beckon, Gape), an Eat, a Grow, a Wait, a Call. A dark foe's strike while the
 * floor does not glow is the unread stamp (the module's `intentHidden`, promise 24). The facts read the same function.
 */
export function foeIntent(e: EnemyView): Intent | null {
  if (e.intentHidden === true) return { chips: [], unread: true };
  const i = e.intent;
  if (i === null || i.hesitate) return null;
  return { chips: i.parts.flatMap((p) => chipsOf(p, i)), unread: false };
}

/**
 * The signs of a foe's next move, each with its sentence without the move's name: a row of the wiki's table of turns (shell
 * `WikiParts.meant`). A strike is said as every game's wiki says a hit, and one that is spent before it lands (Carmine eats
 * the kin first) as none. None while it is dark.
 */
export function meantBy(o: Observation, foe: number): readonly Meant[] | null {
  const e = encounterOf(o)?.enemies.find((x) => (x.uid as unknown as number) === foe);
  const shown = e === undefined ? null : foeIntent(e);
  return shown === null || shown.unread ? null : meantOf(shown.chips, e!.intent!.name, (c) => (c.glyph !== "strike" ? {} : c.n === 0 ? { say: "It takes nothing off you." } : { hurts: "you", tone: "hurts", say: hitsYou(c.n!, c.times) }));
}

/** What the water draws of a hunter's move beside its strike, which is its lane: an Eat, a Grow, a Call, a Wait, food it stirs up. A kin's is where it stands. */
export function besideLanes(e: EnemyView): readonly IntentChip[] {
  const i = isHunter(e) ? foeIntent(e) : null;
  return i === null || i.unread ? [] : i.chips.filter((c) => ["eat", "grow", "tail", "swallow", "air", "call", "wait", "fall", "hidden"].includes(c.glyph));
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

/** The hand's row: what stands in Maren's arms has left it. */
export const handRow = (m: Pick<Model, "obs" | "shown" | "view" | "local">): readonly HandCard[] => (presentedHand(m)?.hand ?? []).filter((x) => !m.local.arms.some((a) => a.card === x.uid));

/**
 * What the page knows of a card of her hand: its body, its cost, what it may name. One that came back while a step still
 * plays is not in the hand the page shows yet, and is what it is once the step is over. Regression (2026-12-22): a follower
 * let go over the hand lay there for a moment at its old price.
 */
export function handViewOf(m: Pick<Model, "obs" | "shown">, card: number): HandView | null {
  for (const o of [pageObs(m), m.obs]) {
    const view = (o === null ? null : mechOf(o))?.fall.hand.find((x) => x.card === card);
    if (view !== undefined) return view;
  }
  return null;
}

// ---- the stage ----------------------------------------------------------------------------------------------------------

/**
 * The fight's backdrop key (shape.tsx `ART.backdrop`): the act's depth, and its place: a boss's own (its figure's key,
 * which the stage and the skin read as a boss's place), the whale's ribs on the Bottom's lower half, else the depth's
 * fight.
 */
export function backdropOf(o: Observation, foes: readonly EnemyView[]): string {
  const hunter = foes.find(isHunter) ?? null;
  return hunter !== null && isBoss(hunter) ? ART.backdrop(depthOf(o), figureOf("foe", hunter.enemy as string)) : placeOf(o);
}

/** The next hunt's water, as far as the slope says: the boss's own where the way to the one at its foot is open. */
export const nextWater = (o: PgObs, toFoot: boolean): string => (toFoot ? ART.backdrop(depthOf(o), figureOf("foe", `hunter_${o.foot.replace("-", "_")}`)) : placeOf(o));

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
  const u = measureOf(l.stage, formOf(box) === "phone", tallOf(board.hunter));
  const rest = restOf(board, u, new Map());
  const art = new Map<string, string>([["hero", ART.hero], ...board.fish.map((f) => [f.fig, f.art] as const), ...board.kin.map((k) => [k.fig, k.art] as const), ...(board.hunter === null ? [] : [[board.hunter.fig, board.hunter.art] as const])]);
  const figures = [...rest.figures].map(([id, p]): StageFigure => ({ id, art: art.get(id) ?? ART.hero, faces: id.startsWith("e") ? "left" : "right", feet: { x: p.x * u.k, y: (p.y + p.h / 2) * u.k }, height: p.h * u.k, weight: id === "hero" ? "medium" : id === board.hunter?.fig ? weightOf(board.hunter.foe.enemy as string) : "small", kind: "fighter", dark: false }));
  return { rect: l.stage, backdrop: backdropOf(o, encounterOf(o)?.enemies ?? []), figures, acting: null, bandTop: l.bandTop };
}
