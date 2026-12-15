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
import { cardLineOf } from "../mechanics/line/data.ts";
import { lineHitWords } from "../mechanics/line/foes.ts";
import type { FaceOf, FightLayout, FightMech, GlyphName, LayoutOf, Owed, PartyId, SceneOf, TrickKind } from "./shape.tsx";
import { ART, FIG, giftGlyph, pageObs } from "./shape.tsx";
import { LIFTS, look } from "./art.tsx";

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
/** The line under the plates: its chips and counts in one row. */
const LINE_H = 44;
/** The gaps under the feet: to the plates, to the line, and from the line to the band. */
const UNDER = { plate: 8, line: 8, band: 8 } as const;

// ---- the foes as the story draws them ---------------------------------------------------------------------------------

/** A foe's party (content/keys.ts `FOES`), or null for a foe the pack does not key. */
export function partyOf(enemy: string): PartyId | null {
  return (FOES as Readonly<Record<string, { readonly party: PartyId }>>)[enemy]?.party ?? null;
}

const kindOfFoe = (enemy: string): string | null => (FOES as Readonly<Record<string, { readonly kind: string }>>)[enemy]?.kind ?? null;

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

/** The fight's layout for a box and the foes standing now, in board order (shape.tsx `FightLayout`). Pure. */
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
  const n = Math.max(1, foes.length);
  const from = Math.round(W * FOES_FROM);
  const to = W - EDGE;
  const slot = (to - from) / n;
  const plateW = Math.min(PLATE_W, slot - GAP);
  return {
    stage,
    bandTop,
    hero: { feet: { x: heroX, y: ground }, height: Math.round(unit), plate: { x: Math.round(heroX - heroPlateW / 2), y: plateY, w: Math.round(heroPlateW), h: PLATE_H } },
    foes: foes.map((f, i) => {
      const x = Math.round(from + slot * (i + 0.5));
      const height = Math.round(Math.min(room, unit * scaleOf(f.enemy)));
      return {
        uid: f.uid,
        feet: { x, y: ground },
        height,
        plate: { x: Math.round(x - plateW / 2), y: plateY, w: Math.round(plateW), h: PLATE_H },
        intent: { x, y: ground - height - 6 },
        land: { x, y: ground - 26 },
      };
    }),
    line: { x: EDGE, y: plateY + PLATE_H + UNDER.line, w: Math.round(W * LINE_TO) - EDGE, h: LINE_H },
    hand: { x: COUNTERS_W, y: bandTop + 14, w: W - COUNTERS_W - END_W, h: SLOT.h + 8 },
    counters: { x: 0, y: bandTop, w: COUNTERS_W, h: BAND_H },
    endColumn: { x: W - END_W, y: bandTop, w: END_W, h: BAND_H },
  } satisfies FightLayout;
};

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
  const enc = encounterOf(o);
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

/** A trick's kind as its glyph: a flip the stairs, a grind the rail, a grab Hold, a spin the spin; a plain trick the line. */
export const KIND_GLYPH: Readonly<Record<TrickKind, GlyphName>> = { flip: "stairs", grind: "rail", grab: "hold", spin: "spin" };
export const kindGlyph = (k: TrickKind | null): GlyphName => (k === null ? "line" : KIND_GLYPH[k]);

/** A card's glyph on its face: a trick's kind, a card that is not a trick the guard, Junk its own. */
function cardGlyph(c: CardFaceView): GlyphName {
  if (c.type === "junk") return "junk";
  const def = game.content.cards[c.card as keyof typeof game.content.cards];
  const line = def === undefined ? null : cardLineOf(game, def);
  return line === null || !line.trick ? "guard" : kindGlyph(line.kind);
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
    kind: c.type,
    rarity: c.rarity,
    art: look.cardArt(c.card as string),
    glyph: cardGlyph(c),
    cost: c.cost,
    upgraded: plus > 0,
  } satisfies CardFace;
};

// ---- statuses and plates ------------------------------------------------------------------------------------------------

/** The game's statuses as chips under their owner: the status table's own sentence behind the hover, its count as the game's words say. */
export function statusChips(s: Statuses): StatusChip[] {
  const table = game.statuses ?? [];
  return (Object.keys(s) as (keyof Statuses)[]).flatMap((k) => {
    const n = s[k];
    if (n <= 0) return [];
    const def = table.find((d) => d.id === k);
    const shown = game.words?.statusCounts?.[k];
    return [{ glyph: k, n, tip: def?.note ?? def?.name ?? String(k), ...(shown === undefined ? {} : { shown }) }];
  });
}

/** The debts as her plate's chip: one crack, edged violet, with the count (the packet's section 4). */
export function debtChip(owed: Owed): StatusChip | null {
  const n = owed.owed.length;
  if (n === 0) return null;
  return { glyph: "debt", n, tip: `You owe the gods ${n === 1 ? "a debt" : `${n} debts`}. A bail sends a Bailiff for the oldest, and at the boss every one comes. A 720 lets the oldest go.` };
}

/** Her marks as chips under her plate: Grabbed, Roped, Whistled (the line's), Winded (the debt's). */
export function markChips(mech: FightMech | null): StatusChip[] {
  if (mech === null) return [];
  const { line, debt } = mech;
  const on = (glyph: GlyphName, tip: string): StatusChip => ({ glyph, n: 1, tip, shown: "none" });
  return [
    ...(line.grabbedBy === null ? [] : [on("grabbed", `${line.grabbedBy} has you. You can't ride, and you can land only on him.`)]),
    ...(line.roped ? [on("roped", "Roped: you can't play grinds this turn.")] : []),
    ...(line.whistled ? [on("whistled", "Whistled: you can't ride this turn.")] : []),
    ...(debt.winded ? [on("winded", "Winded: you draw one card fewer this turn.")] : []),
  ];
}

/** Her plate: health, Block, the game's statuses, her marks and the debts she owes. */
export function heroPlate(o: Observation, enc: EncounterView, v: View | null, mech: FightMech | null, owed: Owed): PlateModel {
  const p = v?.encounter ?? null;
  const debt = debtChip(owed);
  return {
    figure: FIG.hero,
    hp: v?.hp ?? o.run.hp,
    maxHp: o.run.maxHp,
    block: p?.block ?? enc.block,
    owner: "hero",
    statuses: [...statusChips(p?.statuses ?? enc.statuses), ...markChips(mech), ...(debt === null ? [] : [debt])],
    intent: null,
    tip: `Health ${v?.hp ?? o.run.hp} of ${o.run.maxHp}. At 0 the run is over.`,
  };
}

/** What a foe holds of hers, as chips under its plate: a trick seized from her discard pile, and a Bailiff's gift. */
function holdsChips(e: EnemyView, mech: FightMech | null): StatusChip[] {
  if (mech === null) return [];
  const name = mech.line.foes[String(e.uid)];
  const seized = name === undefined ? [] : mech.line.seized.filter((x) => x.by === name);
  const owed = mech.debt.owed.find((d) => d.foe === (e.uid as number)) ?? null;
  return [
    ...(seized.length === 0 ? [] : [{ glyph: "seized", n: seized.length, tip: `Holds ${seized.map((x) => x.card).join(", ")} from your discard pile until it falls.` }]),
    ...(owed === null
      ? []
      : [
          {
            glyph: owed.gift === null ? "debt" : giftGlyph(owed.gift),
            n: 1,
            shown: "none" as const,
            tip: owed.gift === null ? "He came for a debt. Beat him to pay it, or land a 720 to send him off." : `He holds your gift: it does not work while he stands. Beat him and it goes with him; land a 720 and he walks off without it.`,
          },
        ]),
  ];
}

// ---- intents ------------------------------------------------------------------------------------------------------------

/** A hit's glyph by the party's want (the packet's section 4): an empty sack, a jaw, a broom, a bell; the Unbending's hammer; else a burst. */
const WANT: Readonly<Partial<Record<PartyId, GlyphName>>> = { conscripts: "sack", brutes: "jaw", keepers: "broom", nuns: "bell", knights: "hammer" };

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
};
/** The words whose number a player reads on the chip: how much, how many tricks, the net's mark. The rest are a glyph alone. */
const MECH_NUMBERED: ReadonlySet<string> = new Set(["polish", "heave", "mark", "fee", "sand", "penance", "load", "squeeze"]);

/** A hit's own words: its damage, and each word on it the line reads ("takes as much of your coin as gets past your Block"). */
function hitLine(p: Extract<PartView, { readonly part: "hit" }>): string {
  const dmg = p.hits > 1 ? `${p.hits} hits of ${p.perHit}` : `${p.perHit} damage`;
  const words = (p.flags ?? []).flatMap((f) => lineHitWords(game, f) ?? []);
  return words.length === 0 ? dmg : `${dmg}; ${words.join("; ")}`;
}

/** One part of an intent as a chip, with its own words: the action's name and what this part does, never the others'. */
function chipOf(p: PartView, i: IntentView, party: PartyId | null): IntentChip {
  const said = (line: string) => `${i.name}: ${line}.`;
  switch (p.part) {
    case "hit": {
      const flags = p.flags ?? [];
      const glyph: GlyphName = flags.includes("cue") ? "cue" : flags.includes("loot") ? "sack" : ((party === null ? undefined : WANT[party]) ?? "burst");
      return { glyph, n: p.perHit, times: p.hits, tip: said(hitLine(p)) };
    }
    case "block":
      return { glyph: "armour", n: p.amount, times: 1, tip: said("name" in p ? `gives ${p.amount} Block to ${p.name}` : p.to === "self" ? `gains ${p.amount} Block` : `gives ${p.amount} Block to the one on its left`) };
    case "mend":
      return { glyph: "mend", n: p.amount, times: 1, tip: said(p.who === "self" ? `mends ${p.amount}` : `mends ${p.name} ${p.amount}`) };
    case "heal":
      return { glyph: "mend", n: p.amount, times: 1, tip: said(`mends ${p.amount}`) };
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
  return { chips: i.parts.map((p) => chipOf(p, i, party)), unread: false };
}

/** A foe's plate: its numbers as presented, its statuses and what it holds of hers, its intent, and its next move behind the hover. */
export function foePlate(e: EnemyView, enc: EncounterView, v: View | null, mech: FightMech | null): PlateModel {
  const p = v?.encounter?.enemies.find((x) => x.uid === e.uid);
  const hp = p?.hp ?? e.hp;
  const intent = intentOf(e, enc);
  const next = e.intent === null ? "" : intent?.unread === true ? " Its next move is hidden." : ` Next: ${e.intent.text}.`;
  return {
    figure: FIG.foe(e.uid as number),
    hp,
    maxHp: e.maxHp,
    block: p?.block ?? e.block,
    owner: "enemy",
    statuses: [...statusChips(p?.statuses ?? e.statuses), ...holdsChips(e, mech)],
    intent,
    tip: `Health ${hp} of ${e.maxHp}.${next}`,
  };
}

