// Where the fight stands in the design box, and what its plates and intents say (T7 r1, the fight unit, 2026-12-14; the
// contract is shape.tsx). One layout for the stage and the page, so a plate always stands under its figure:
//
// - The stage fills the page between the run bar and the hand's band. Every figure stands with its feet on one line,
//   as low as leaves its plate and the line room over the band: 0.57 of the screen down at 1024 by 768 and 0.63 at 1440
//   by 900, as the style's composed fight stands them (0.61; the art tables' `stage`, 0.62 of a plate). Scuff stands at
//   0.17 of the width facing right and the foes share the right part facing left (the art tables' 0.6 and 0.84 for two).
//   A foe stands at its party's scale of her: a trooper a head over her; a brute, an Attendant and one of the Unbending
//   half again her height. The tallest a fight can hold fills the room between the feet and the intents' row, so every
//   fight's tallest figure stands over half the art check's figure band (`screen.figure-size`).
// - Under the feet: each figure's plate; under the plates the line, one row from under Scuff toward them, whole inside
//   the box at every size.
// - The band: the piles and Energy at the left, the hand, UNDO and the sticker at the right.
//
// An intent is a glyph by the party's want or its act and a number; a status a chip under its owner; sentences sit
// behind a hover (L74). Every chip's words are its own part's.

import type { CardFaceView, EncounterView, EnemyView, IntentView, Observation, PartView, Statuses, View } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { CardFace, DesignBox, Intent, IntentChip, PlateModel, Rect, StageFigure, StatusChip, Weight } from "../../../packages/shell/src/game.ts";
import type { HandSlot } from "../../../packages/shell/src/ui/hand.ts";
import { handRow } from "../../../packages/shell/src/ui/hand.ts";
import { game } from "../content/index.ts";
import { FOES } from "../content/keys.ts";
import { debtHitWords } from "../mechanics/debt/observe.ts";
import { DEBT } from "../mechanics/types.ts";
import { cardLineOf } from "../mechanics/line/data.ts";
import { lineHitWords } from "../mechanics/line/foes.ts";
import { debtMeans, godName } from "./offer.tsx";
import type { FaceOf, FightLayout, FightMech, GlyphName, Gods, Kind, LayoutOf, PartyId, SceneOf, Seized } from "./shape.tsx";
import { ART, FIG, godGlyph, kindGlyph, pageObs } from "./shape.tsx";
import { LIFTS, look } from "./art.tsx";
import type { Span } from "./spans.ts";
import { SPANS } from "./spans.ts";
import { figureId } from "./standins.tsx";

// ---- sizes, in design px ------------------------------------------------------------------------------------------------

/** The run bar's height over the fight: bar.tsx's on every other page, so the bar stands still from page to page. */
export const BAR_H = 40;
/** The hand's band along the bottom: a card's height with its margins. */
export const BAND_H = 200;
/** The band's left column (Energy and the piles) and its right column (UNDO and the sticker). */
export const COUNTERS_W = 150;
export const END_W = 236;
/** The slots the hand always lays, and a slot's size: a card's. */
export const SLOTS = 5;
export const SLOT = { w: 120, h: 170, gap: 10 } as const;

/** Room over the tallest head for its intent's row. */
const INTENT_ROOM = 48;
/** The tallest a figure stands, in Scuffs: a brute, an Attendant, one of the Unbending, a boss. */
const TALLEST = 1.5;
/** Scuff's place, the foes' part and the line's end, as shares of the width. */
const HERO_X = 0.17;
const FOES_FROM = 0.44;
const LINE_TO = 0.62;
const EDGE = 16;
const GAP = 12;
const HERO_PLATE_W = 220;
const PLATE_W = 200;
const PLATE_H = 64;
/** The line under the plates: its chips and counts in one row, and the counter's words under it (line.tsx `LINE_ROW_H`). */
const LINE_H = 60;
/** The gaps under the feet: to the plates, to the line, and from the line to the band. */
const UNDER = { plate: 8, line: 8, band: 8 } as const;

// ---- the foes as the story draws them ---------------------------------------------------------------------------------

/** A foe's party (content/keys.ts `FOES`), or null for a foe the pack does not key. */
export function partyOf(enemy: string): PartyId | null {
  return (FOES as Readonly<Record<string, { readonly party: PartyId }>>)[enemy]?.party ?? null;
}

/** A foe's kind (content/keys.ts `FOES`), a boss by the pack's own role too (the Last Park's Velvet and the Receiver). */
const kindOfFoe = (enemy: string): string | null => {
  const role = (game.content.enemies as Readonly<Record<string, { readonly role?: string }>>)[enemy]?.role;
  return role === "boss" ? "boss" : ((FOES as Readonly<Record<string, { readonly kind: string }>>)[enemy]?.kind ?? null);
};

/**
 * Each party's height, in Scuffs (the packet's section 3 and its party table): the Levy a head over her, the Unbending,
 * the Greedyguts and the Attendants half again her height, the Teeming a low heap. A party not here stands a head over.
 */
const PARTY_SCALE: Readonly<Partial<Record<PartyId, number>>> = {
  conscripts: 1.2,
  officers: 1.25,
  nuns: 1.3,
  priests: 1.2,
  knights: 1.5,
  keepers: 1.5,
  brutes: 1.5,
  swarm: 0.6,
  debtors: 1.1,
  privateers: 1.2,
  hunter: 1.4,
  troupe: 1.15,
  turncoats: 1.5,
  seers: 1.45,
  collectors: 1.35,
};

/** A foe's height in Scuffs: a boss the tallest, a swarm's mother over its brood, else its party's. */
export function scaleOf(enemy: string): number {
  const kind = kindOfFoe(enemy);
  if (kind === "boss") return TALLEST;
  const party = partyOf(enemy);
  const s = party === null ? 1.2 : (PARTY_SCALE[party] ?? 1.2);
  return kind === "hard" ? Math.min(TALLEST, s + 0.3) : s;
}

/** How heavy a figure moves: a boss a boss's, a hard fight's or a big one heavy, a swarm small, the rest medium. */
export function weightOf(enemy: string): Weight {
  const kind = kindOfFoe(enemy);
  if (kind === "boss") return "boss";
  const s = scaleOf(enemy);
  return kind === "hard" || s >= 1.45 ? "heavy" : s < 1 ? "small" : "medium";
}

// ---- the layout ---------------------------------------------------------------------------------------------------------

/** A drawing's reach either side of its feet, as shares of its height (spans.ts, measured as the stage measures it). */
const WIDEST: Span = { left: 0.5, right: 0.5 };
export const spanOf = (art: string): Span => SPANS[figureId(art) ?? ""] ?? WIDEST;
/**
 * A fight too wide for its room draws every figure smaller, its tallest down to this share of the box's height (a little
 * over half the figure band `screen.figure-size` reads a fight by); a crowd past that, a swarm that has called its brood
 * in, stands closer than its rooms.
 */
const LEAST_TALLEST = 0.22;
/** Half a landing mark: it stands on its foe's plate. */
const LAND_HALF = 26;

/**
 * The fight's layout for a box and the foes standing now, in board order (shape.tsx `FightLayout`). Pure.
 *
 * Each foe stands in a room as wide as its drawing at its height (its span, spans.ts) and a gap, the rooms side by side
 * across the foes' part. A fight whose drawings are wider than the part draws every figure smaller by one share, Scuff
 * too, so each still stands at its party's scale of her: two Greedyguts ran past the window's edge at 1440 by 900, and
 * the Bailiff stood over the Pay Wagon's wheel (the T7 verifier's finding 1, 2026-12-15).
 */
export const layoutOf: LayoutOf = (box: DesignBox, foes) => {
  const { w: W, h: H } = box.size;
  const bandTop = H - BAND_H;
  const stage: Rect = { x: 0, y: BAR_H, w: W, h: bandTop - BAR_H };
  // The feet stand as low as leaves the plates and the line their room over the band.
  const ground = bandTop - (UNDER.band + LINE_H + UNDER.line + PLATE_H + UNDER.plate);
  // Scuff's height: the tallest a fight holds fills the room between the feet and the intents' row.
  const room = ground - (stage.y + INTENT_ROOM);
  const unit = room / TALLEST;
  const heroX = Math.round(W * HERO_X);
  const heroPlateW = Math.min(HERO_PLATE_W, 2 * (heroX - EDGE));
  const plateY = ground + UNDER.plate;
  const from = Math.round(W * FOES_FROM);
  const to = W - EDGE;
  const part = to - from;
  // Each foe's height at its party's scale, and its drawing's reach either side of its feet.
  const wanted = foes.map((f) => Math.min(room, unit * scaleOf(f.enemy)));
  const spans = foes.map((f) => spanOf(look.figureArt(f.enemy)));
  const wide = wanted.reduce((s, h, i) => s + h * (spans[i]!.left + spans[i]!.right), 0);
  const fits = wide === 0 ? 1 : (part - GAP * foes.length) / wide;
  const least = Math.min(1, (LEAST_TALLEST * H) / Math.max(unit, ...wanted));
  const k = Math.max(least, Math.min(1, fits));
  const heights = wanted.map((h) => h * k);
  const widths = heights.map((h, i) => h * (spans[i]!.left + spans[i]!.right));
  // Rooms side by side, the part's spare shared between them; a crowd past the least size stands closer than its rooms,
  // the first at the part's start and the last at its end.
  const over = part - widths.reduce((s, w) => s + w, 0);
  const spare = over >= 0 ? over / Math.max(1, foes.length) : over / Math.max(1, foes.length - 1);
  const lefts: number[] = [];
  for (let i = 0, x = from + (over >= 0 ? spare / 2 : 0); i < foes.length; i++) {
    lefts.push(x);
    x += widths[i]! + spare;
  }
  const feetX = lefts.map((l, i) => l + heights[i]! * spans[i]!.left);
  // A foe's plate stands under its feet, inside its own part of the line between its neighbours' feet.
  const bounds = feetX.map((x, i) => ({ lo: i === 0 ? from : (feetX[i - 1]! + x) / 2, hi: i === feetX.length - 1 ? to : (x + feetX[i + 1]!) / 2 }));
  return {
    stage,
    bandTop,
    hero: { feet: { x: heroX, y: ground }, height: Math.round(unit * k), plate: { x: Math.round(heroX - heroPlateW / 2), y: plateY, w: Math.round(heroPlateW), h: PLATE_H } },
    foes: foes.map((f, i) => {
      const x = Math.round(feetX[i]!);
      const height = Math.round(heights[i]!);
      const { lo, hi } = bounds[i]!;
      const plateW = Math.round(Math.min(PLATE_W, hi - lo - GAP));
      const plateX = Math.round(Math.min(Math.max(x - plateW / 2, lo + GAP / 2), hi - GAP / 2 - plateW));
      const land = Math.min(Math.max(x, plateX + LAND_HALF), plateX + plateW - LAND_HALF);
      return {
        uid: f.uid,
        feet: { x, y: ground },
        height,
        plate: { x: plateX, y: plateY, w: plateW, h: PLATE_H },
        intent: { x, y: ground - height - 6 },
        land: { x: land, y: ground - LAND_HALF },
      };
    }),
    line: { x: EDGE, y: plateY + PLATE_H + UNDER.line, w: Math.round(W * LINE_TO) - EDGE, h: LINE_H },
    hand: { x: COUNTERS_W, y: bandTop + 14, w: W - COUNTERS_W - END_W, h: SLOT.h + 8 },
    counters: { x: 0, y: bandTop, w: COUNTERS_W, h: BAND_H },
    endColumn: { x: W - END_W, y: bandTop, w: END_W, h: BAND_H },
  } satisfies FightLayout;
};

/**
 * Where a line said over the stage stands (fight.tsx `SaidOver`): the top of the stage over Scuff, from the window's
 * edge to the foes' part, so it covers no intent (every foe stands in the foes' part), plate, card or control, and
 * Scuff, the shortest of the cast, stands under it.
 */
export function saidRect(l: Pick<FightLayout, "stage">, box: DesignBox): Rect {
  const to = Math.round(box.size.w * FOES_FROM) - GAP;
  return { x: EDGE, y: l.stage.y + GAP, w: to - EDGE, h: Math.round(l.stage.h * 0.3) };
}

/**
 * The hand's slots for a hand of `n`, inside the layout's `hand` (at least SLOTS, so the hand stands the same each turn):
 * side by side while they fit, else fanned, each card but the last drawn by its spine (the shell's ui/hand.ts).
 */
export const slotsOf = (l: FightLayout, n: number): readonly HandSlot[] => handRow(n, l.hand.w, SLOT, SLOT.gap, SLOTS);

// ---- what the fight shows now -------------------------------------------------------------------------------------------

/** The encounter a page draws: the observation's, or null off a fight. */
export function encounterOf(o: Observation | null): EncounterView | null {
  return o !== null && o.screen.view === "encounter" ? o.screen : null;
}

/** The foes standing as the replay has folded them: none before the fight's start folds in (the recipe's step 6). */
export function standing(enc: EncounterView, v: View | null): readonly EnemyView[] {
  const shown = v?.encounter ?? null;
  return enc.enemies.filter((e) => shown !== null && shown.enemies.some((x) => x.uid === e.uid));
}

/**
 * The foes a fight's page lays out: every foe of the page's observation, then each foe of the newest one that has come
 * in as the replay folded it (a Bailiff at her turn's start, a called Trooper), from its arrival on. T7 r2 (looker-screen
 * 3): laid out over the page's observation alone, the Bailiff was drawn only as the replay ended, every figure shrinking
 * in one frame and him standing on the third Trooper; from his arrival he walks into a place the others make for him.
 */
export function laidFoes(m: { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null }): EncounterView | null {
  const page = encounterOf(m.shown ?? m.obs);
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const shown = m.view?.encounter?.enemies ?? [];
  const come = (newest?.enemies ?? []).filter((e) => !page.enemies.some((x) => x.uid === e.uid) && shown.some((x) => x.uid === e.uid));
  return come.length === 0 ? page : { ...page, enemies: [...page.enemies, ...come] };
}

/**
 * The fight's layout with a place for every foe of the page's observation, standing yet or not: a foe keeps its place
 * while the next walks in. Laid out over the presented foes alone, the first foe of a fight stood where one foe stands
 * and jumped aside when the second came in, a pop at motion off (the integrator, 2026-12-14; gfx/input/start.spec.ts).
 */
export const layoutFor = (box: DesignBox, enc: EncounterView): FightLayout => layoutOf(box, enc.enemies.map((e) => ({ uid: e.uid as number, enemy: e.enemy as string })));

/** A standing foe's place in a layout. */
export const placeOf = (l: FightLayout, uid: number): FightLayout["foes"][number] => {
  const f = l.foes.find((x) => x.uid === uid);
  if (f === undefined) throw new Error(`the layout has no place for foe ${uid}`);
  return f;
};

/** What the stage stands now (shape.tsx `SceneOf`): Scuff and each foe the presented view still shows, where the layout puts them. */
export const sceneOf: SceneOf = (m, box) => {
  const o = pageObs(m);
  const enc = laidFoes(m);
  if (o === null || enc === null) return null;
  const foes = standing(enc, m.view);
  const l = layoutFor(box, enc);
  const local = (p: { readonly x: number; readonly y: number }) => ({ x: p.x - l.stage.x, y: p.y - l.stage.y });
  const lifts = (art: string) => (LIFTS[art] === undefined ? {} : { lifts: LIFTS[art] });
  const hero: StageFigure = { id: FIG.hero, art: ART.hero, faces: "right", feet: local(l.hero.feet), height: l.hero.height, weight: "small", kind: "fighter", dark: false, ...lifts(ART.hero) };
  return {
    rect: l.stage,
    backdrop: look.backdrop(enc.case.id as string, o.run.act),
    figures: [
      hero,
      ...foes.map((e): StageFigure => {
        const f = placeOf(l, e.uid as number);
        const art = look.figureArt(e.enemy as string);
        return { id: FIG.foe(f.uid), art, faces: "left", feet: local(f.feet), height: f.height, weight: weightOf(e.enemy as string), kind: "fighter", dark: false, ...lifts(art) };
      }),
    ],
    acting: null,
    bandTop: l.bandTop,
  };
};

// ---- the hand -----------------------------------------------------------------------------------------------------------

/** A card in the hand as the page draws it: its face, and whether it can be played now. */
export type HandCard = CardFaceView & { readonly uid: number; readonly playable: boolean };

/**
 * The hand and its piles as the replay has folded them (the presented view): a card leaves the hand when its discard
 * folds and a drawn card comes in when its draw folds. A card is faced from the newest observation, else the page's,
 * else the deck; it can be played only as the newest observation says. Null off a fight.
 */
export function presentedHand(m: { readonly obs: Observation | null; readonly shown: Observation | null; readonly view: View | null }): { readonly hand: readonly HandCard[]; readonly draw: number | null; readonly discard: number | null } | null {
  const page = encounterOf(m.shown ?? m.obs);
  if (page === null) return null;
  const newest = encounterOf(m.obs);
  const v = m.view?.encounter ?? null;
  const faces = new Map<number, CardFaceView & { readonly uid: number }>();
  for (const c of (m.obs ?? m.shown)!.run.deck) faces.set(c.uid as unknown as number, c as CardFaceView & { readonly uid: number });
  for (const h of page.hand) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  for (const h of newest?.hand ?? []) faces.set(h.uid as unknown as number, h as unknown as CardFaceView & { readonly uid: number });
  const playable = new Map((newest?.hand ?? []).map((h) => [h.uid as unknown as number, h.playable]));
  // Until the replay has folded the fight's start in, nothing is dealt.
  const uids = v === null ? [] : v.hand.map((h) => h.uid as unknown as number);
  const hand = uids.flatMap((uid) => {
    const f = faces.get(uid);
    return f === undefined ? [] : [{ ...f, uid, playable: playable.get(uid) ?? false }];
  });
  // Before the fight's first turn has folded in, the piles are not dealt yet: their counts are not known, not 0.
  if (v === null || v.turn === 0) return { hand, draw: null, discard: null };
  return { hand, draw: v.unseen.length, discard: v.discard.length };
}

/** A card's line data, or null where it has none or the line cannot read it yet. */
function lineOf(def: Parameters<typeof cardLineOf>[1]): ReturnType<typeof cardLineOf> {
  try {
    return cardLineOf(game, def);
  } catch {
    return null;
  }
}

/**
 * A card's glyph on its face (LN617: a kind has one symbol everywhere): a trick's kind, the kind its card is filed under;
 * a card of no kind by what it does: the guard where it gives Block, a draw where it draws, the gods' crack where it opens
 * a debt (the codex arm's Call cards, the Oathless's Sign Here), else the plain card's mark; Junk its own. T7 r2
 * (looker-rules 6, first-timer 10): every card that is no trick wore the Block shield, so Sign Here, which leaves the
 * deck once played, looked like Brace, which stays.
 */
export function cardGlyph(c: Pick<CardFaceView, "type" | "card">): GlyphName {
  if (c.type === "junk") return "junk";
  const def = game.content.cards[c.card as keyof typeof game.content.cards];
  if (def === undefined || def.type === "junk") return "guard";
  const line = lineOf(def);
  if (line !== null && line.kind !== null) return kindGlyph(line.kind);
  const ops = [...def.base.effect, ...def.upgraded.effect];
  if (ops.some((o) => o.op === "mech" && (o as { readonly id?: string }).id === DEBT)) return "debt";
  if (ops.some((o) => o.op === "block")) return "guard";
  if (ops.some((o) => o.op === "draw")) return "draw";
  return "plain";
}

/** A card's kind tag on its face: `trick` for a card that prints a symbol, `plain` for one of the line's that prints none, else its type. */
export function faceKind(c: Pick<CardFaceView, "type" | "card">): string {
  if (c.type === "junk") return c.type;
  const def = game.content.cards[c.card as keyof typeof game.content.cards];
  const line = def === undefined ? null : lineOf(def);
  return line === null ? c.type : line.kind !== null ? "trick" : "plain";
}

/**
 * A card's face as the shell's frame draws it; an offered card (no uid) takes the one given. Its tier reads as core's
 * `tierMark` says: by the game's word in the title, or by its "+" marks, the last of them the frame's own mark. Its
 * picture is the art run's where one is painted (look's `cardArt`), else its kind's glyph.
 */
export const faceOf: FaceOf = (c, uid = c.uid ?? 0) => {
  const { word, plus } = c.tierMark;
  return {
    uid,
    title: word !== null ? cardLabel(c) : `${c.name}${"+".repeat(Math.max(0, plus - 1))}`,
    text: c.text,
    kind: faceKind(c),
    rarity: c.rarity,
    art: look.cardArt(c.card as string),
    glyph: cardGlyph(c),
    cost: c.cost,
    upgraded: plus > 0,
  } satisfies CardFace;
};

// ---- statuses and plates ------------------------------------------------------------------------------------------------

/**
 * A status's sentence as its chip's tooltip line: the status table's note, less the name it opens with, since the chip
 * says the name first ("Rattled. Rattled: the next landing ..." did not read cold; T7 r1 fixer, 2026-12-15).
 */
export function noteLine(def: { readonly name: string; readonly note?: string } | undefined, id: string): string {
  if (def === undefined) return id;
  const note = def.note ?? def.name;
  const lead = `${def.name}: `;
  if (!note.startsWith(lead)) return note;
  const rest = note.slice(lead.length);
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

/** The game's statuses as chips under their owner: the status table's own sentence behind the hover, its count as the game's words say. */
export function statusChips(s: Statuses): StatusChip[] {
  const table = game.statuses ?? [];
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n <= 0) return [];
    const def = table.find((d) => d.id === k);
    const shown = game.words?.statusCounts?.[k];
    return [{ glyph: k, n, tip: noteLine(def, String(k)), ...(shown === undefined ? {} : { shown }) }];
  });
}

/** The debts as her plate's chip: one crack, edged violet, with the count (the packet's section 4), and what a debt means in the arm. */
export function debtChip(gods: Gods): StatusChip | null {
  const n = gods.owed.length;
  if (n === 0) return null;
  // The cold read (T7 r1 fixer, 2026-12-15): said as a person says it, each part of it one plain step.
  return { glyph: "debt", n, tip: `You owe the dark gods ${n === 1 ? "one debt" : `${n} debts`}. ${debtMeans(gods.arm)}` };
}

/** A foe's name as the fight shows it, by uid. */
const nameIn = (enc: EncounterView, uid: number): string => enc.enemies.find((e) => (e.uid as number) === uid)?.name ?? "one of them";

/** Her marks as chips under her plate (the line's `marks`): Grabbed, Roped, Whistled, and the Bought's mark on her next landing. */
export function markChips(mech: FightMech | null, enc: EncounterView): StatusChip[] {
  if (mech === null) return [];
  const m = mech.line.marks;
  const on = (glyph: GlyphName, tip: string): StatusChip => ({ glyph, n: 1, tip, shown: "none" });
  return [
    // Each chip says its name first, so its line does not (the cold read: "Whistled. Whistled: ...").
    ...(m.grabbedBy === null ? [] : [on("grabbed", `${nameIn(enc, m.grabbedBy)} has you. You can't ride, and you can land only on him.`)]),
    ...(m.roped ? [on("roped", "You can't play grinds this turn.")] : []),
    ...(m.whistled ? [on("whistled", "You can't ride this turn.")] : []),
    ...(m.marked ? [on("marked", "Your next landing is a fifth smaller.")] : []),
  ];
}

/** Her plate: health, Block, the game's statuses, her marks and the debts she owes. */
export function heroPlate(o: Observation, enc: EncounterView, v: View | null, mech: FightMech | null, gods: Gods): PlateModel {
  const p = v?.encounter ?? null;
  const debt = debtChip(gods);
  return {
    figure: FIG.hero,
    hp: v?.hp ?? o.run.hp,
    maxHp: o.run.maxHp,
    block: p?.block ?? enc.block,
    owner: "hero",
    statuses: [...statusChips(p?.statuses ?? enc.statuses), ...markChips(mech, enc), ...(debt === null ? [] : [debt])],
    intent: null,
    tip: `Health ${v?.hp ?? o.run.hp} of ${o.run.maxHp}. At 0 the run is over.`,
  };
}

/** The god a Bailiff collects for, by his content (`mech.debt.god`, content/gods.ts), or null for a foe who is none. */
export function bailiffGod(enemy: string): Kind | null {
  const def = game.content.enemies[enemy as keyof typeof game.content.enemies] as { readonly mech?: { readonly debt?: { readonly god?: Kind } } } | undefined;
  return def?.mech?.debt?.god ?? null;
}

/** What a foe holds of hers, as chips under its plate: a trick seized from her discard pile, and a Bailiff's god's mark. */
function holdsChips(e: EnemyView, seized: readonly Seized[]): StatusChip[] {
  const held = seized.filter((x) => x.by === (e.uid as number));
  const god = bailiffGod(e.enemy as string);
  return [
    ...(held.length === 0 ? [] : [{ glyph: "seized", n: held.length, tip: `Has taken ${held.map((x) => x.card).join(", ")} from your discard pile. Beat it to get ${held.length === 1 ? "that card" : "them"} back.` }]),
    ...(god === null ? [] : [{ glyph: godGlyph(god), n: 1, shown: "none" as const, tip: `He collects for ${godName(god)}.` }]),
  ];
}

// ---- intents ------------------------------------------------------------------------------------------------------------

/**
 * A hit's glyph by the party's want (the packet's section 4): an empty sack, a jaw, a broom, a bell; the Unbending's
 * hammer; else a burst. Each is titled "Hit" (glyphs.tsx): a chip's tooltip is headed by its glyph's title, and a plain
 * Rifle Butt headed "Takes coin", a Grab "Bite" (T7 r1 p1 fixer, 2026-12-15; the first-timer's found 4). A loot's hit
 * keeps the sack that takes coin.
 */
const WANT: Readonly<Partial<Record<PartyId, GlyphName>>> = { conscripts: "sack_hit", brutes: "jaw", keepers: "broom_hit", nuns: "bell_hit", knights: "hammer" };

/** A foe's word to the line or the debt (an intent's `mech` part) as its glyph. */
const MECH_GLYPH: Readonly<Record<string, GlyphName>> = {
  polish: "broom",
  heave: "heave",
  rope: "roped",
  grab: "grabbed",
  whistle: "whistle",
  mark: "net",
  fee: "fee",
  sand: "sand",
  eat: "floor",
  seize: "wheel",
  penance: "bell",
  load: "strongbox",
  squeeze: "grabbed",
  push: "debt",
  sign: "sign",
  // T7 r2 (looker-rules 3): the Pay Wagon's call, new at T5 r4, drew the unknown glyph between the arrival and the hit.
  wages: "wages",
};
/** The words whose number a player reads on the chip: how much, how many tricks, the net's mark. The rest are a glyph alone. */
const MECH_NUMBERED: ReadonlySet<string> = new Set(["polish", "heave", "mark", "fee", "sand", "penance", "load", "squeeze", "wages"]);

/**
 * What a hit carries by the time it lands, which its number counts: the Ridden a ride would stamp on it (the pack's
 * forecast is of the turn ended now, so a riding line's Ridden is in the first hit that meets it, and none after a bail
 * clears it), or another status it will have by then. One trooper of three read 9 and the others 7 with no word why
 * (T7 r1 p1 fixer, 2026-12-15; the first-timer's found 5).
 */
export function byThenWords(p: Extract<PartView, { readonly part: "hit" }>): string | null {
  const parts = p.byThen.flatMap((b) => {
    if (b.on !== "it" || b.stacks <= 0) return [];
    const name = (game.statuses ?? []).find((d) => d.id === b.status)?.name ?? String(b.status);
    return [`counting the ${b.stacks} ${name} it will have by then`];
  });
  return parts.length === 0 ? null : parts.join(", ");
}

/** A hit word's words, the line's or the debt's (a Bailiff's manner: the Carver's and the Scab's are the debt's), or null. */
function hitWordsOf(flag: string): string | null {
  try {
    return lineHitWords(game, flag) ?? debtHitWords(game, flag);
  } catch {
    return null;
  }
}

/** A hit's own words: its damage, and each word on it the line reads ("takes as much of your coin as gets past your Block"). */
function hitLine(p: Extract<PartView, { readonly part: "hit" }>): string {
  const base = p.hits > 1 ? `${p.perHit} damage, ${p.hits === 2 ? "twice" : `${p.hits} times`}` : `${p.perHit} damage`;
  const by = byThenWords(p);
  const dmg = by === null ? base : `${base}, ${by}`;
  const words = (p.flags ?? []).flatMap((f) => hitWordsOf(f) ?? []);
  return words.length === 0 ? dmg : `${dmg}; ${words.join("; ")}`;
}

/**
 * A foe's traits as a person reads them ("The Levy: its hits are 1 more for each other Trooper standing."), or "" for a
 * foe with none. Core gives each foe its kind's traits from the first turn (rule 188, `EnemyView.traits`), and a hit
 * that grows by one is said nowhere else: T7 r2 (looker-rules 2, first-timer 2) found the Troopers' Bayonet drop from
 * 7 to 5 as a Trooper fell, and the Cook's cleaver grow, with no word on the page why.
 */
export function traitWords(e: Pick<EnemyView, "traits">): string {
  return (e.traits ?? []).map((t) => `${t.name}: ${t.says.charAt(0).toLowerCase()}${t.says.slice(1)}`).join(" ");
}

/** One part of an intent as a chip, with its own words: the action's name and what this part does, never the others'; a hit's with the foe's traits after it. */
function chipOf(p: PartView, i: IntentView, party: PartyId | null, traits = ""): IntentChip {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit": {
      const flags = p.flags ?? [];
      const glyph: GlyphName = flags.includes("cue") ? "cue" : flags.includes("loot") ? "sack" : ((party === null ? undefined : WANT[party]) ?? "burst");
      return { glyph, n: p.perHit, times: p.hits, tip: traits === "" ? said(hitLine(p)) : `${said(hitLine(p))} ${traits}` };
    }
    case "block":
      return { glyph: "armour", n: p.amount, times: 1, tip: said("name" in p ? `gives ${p.amount} Block to ${p.name}` : p.to === "self" ? `gains ${p.amount} Block` : `gives ${p.amount} Block to the one on its left`) };
    case "mend":
      return { glyph: "mend", n: p.amount, times: 1, tip: said(p.who === "self" ? `heals itself for ${p.amount}` : `heals ${p.name} for ${p.amount}`) };
    case "heal":
      return { glyph: "mend", n: p.amount, times: 1, tip: said(`heals itself for ${p.amount}`) };
    case "status": {
      const name = (game.statuses ?? []).find((d) => d.id === p.status)?.name ?? String(p.status);
      return { glyph: p.status, n: p.stacks, times: 1, tip: said(`${name} ${p.on === "you" ? "on you" : p.on === "self" ? "on itself" : "on each of them"}`) };
    }
    case "arrives":
    case "call":
      return { glyph: "arrive", n: p.arrivals.length, times: 1, tip: said(p.arrivals.length === 1 ? "one more comes in" : `${p.arrivals.length} more come in`) };
    case "flees":
      return { glyph: "flee", n: null, times: 1, tip: said("walks off") };
    case "card":
      return { glyph: "sign", n: null, times: 1, tip: said(`puts ${p.name} in your hand`) };
    case "junk":
      return { glyph: "junk", n: null, times: 1, tip: said(`puts ${p.name} in your ${p.to === "discard" ? "discard pile" : "draw pile"}`) };
    case "mech":
      return { glyph: MECH_GLYPH[p.ev] ?? "unknown", n: MECH_NUMBERED.has(p.ev) ? p.n : null, times: 1, tip: said(p.text) };
    default:
      return { glyph: "unknown", n: null, times: 1, tip: i.text };
  }
}

/**
 * A foe's intent as chips, each with its own part's words as its tooltip; the unread stamp while it is hidden (the
 * Forewarned on a ridden line, or every intent hidden). Null for a foe with none. The facts give the same chips as the
 * state's (facts.tsx `figures`), so the held glyph is the drawn one.
 */
export function intentOf(e: EnemyView, enc: Pick<EncounterView, "intentsHidden">): Intent | null {
  if (enc.intentsHidden || e.intentHidden === true) return { chips: [], unread: true };
  if (e.intent === null) return null;
  const party = partyOf(e.enemy as string);
  const i = e.intent;
  const traits = traitWords(e);
  const chips = i.parts.map((p) => chipOf(p, i, party, traits));
  // A foe just in sits out the coming turn (core rule 54): its move shown is the one after. A waiting mark stands first
  // and each chip says so, so it is not read as this turn's hit (T7 r1 p1 fixer, 2026-12-15; the first-timer's found 10).
  if (!e.justIn) return { chips, unread: false };
  return { chips: [WAITS_CHIP, ...chips.map((c) => ({ ...c, tip: `${JUST_IN} ${c.tip}` }))], unread: false };
}

/** A just-in foe's chips open with this: what it does now, before the move it shows. */
export const JUST_IN = "Just in: it waits out their next turn. Then:";

/** The mark a just-in foe's intent opens with: it waits this turn. */
export const WAITS_CHIP: IntentChip = { glyph: "waits", n: null, times: 1, tip: "Just in: it waits out their next turn. The move beside this mark is the one after." };

/** A foe's plate: its numbers as presented, its statuses and what it holds of hers, its intent, and its next move behind the hover. */
export function foePlate(e: EnemyView, enc: EncounterView, v: View | null, mech: FightMech | null, gods: Gods, seized: readonly Seized[] = []): PlateModel {
  const p = v?.encounter?.enemies.find((x) => x.uid === e.uid);
  const hp = p?.hp ?? e.hp;
  const intent = intentOf(e, enc);
  // A foe just in waits out their next turn (T7 r2, first-timer 11: the Bailiff's plate said "Next: Hook 6" under his waiting mark).
  const next = e.intent === null ? "" : intent?.unread === true ? " Its next move is hidden." : e.justIn ? ` Just in: it waits out their next turn. Then: ${e.intent.text}.` : ` Next: ${e.intent.text}.`;
  const traits = traitWords(e);
  return {
    figure: FIG.foe(e.uid as number),
    hp,
    maxHp: e.maxHp,
    block: p?.block ?? e.block,
    owner: "enemy",
    statuses: [...statusChips(p?.statuses ?? e.statuses), ...holdsChips(e, seized)],
    intent,
    tip: `Health ${hp} of ${e.maxHp}.${next}${traits === "" ? "" : ` ${traits}`}`,
  };
}

