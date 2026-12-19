// Only Skating's client contract: the types, names and small pure helpers every part of the client is written against
// (T7 r1, the architect, 2026-12-14; the report that explains it is run/results/T7/r1/p0/architect.md). A unit that
// needs a change here writes it in its report and works against this file as it stands; the integrator makes the change.
//
// The shape in one paragraph. The client's state, actions, events and presented view are the pack's own, unwrapped: the
// line is the pack's (`mech.line`), so a landing and a ride are the pack's own ends of the turn, `endTurn:land:<uid>` and
// `endTurn:ride`, and a sim player plays this engine as it is. The engine keeps those payload ends (the client
// template's `legal` drops them) and adds two readings to the pack's observation: `turn`, every end of the turn open
// now priced by the engine's own step on a copy (what a landing takes off each foe, what their turn then takes off
// her, whether a ride bails or spends a Hold, whether a 720 lets a debt go); and `owed`, the run's debts and gifts,
// which the pack's observation does not carry between fights. The page draws the line under Scuff's feet; a landing is
// the line dragged onto a foe (or a click on that foe's landing mark), a ride is the kicktail sticker, which says
// "Ride on" while a line is open and "End turn" while it is empty. The gods' offer (`screen.hub`) is drawn wherever it
// is legal. The stage moves by beats alone (LN329, LN331): Scuff is figure `hero`, art `player`; a foe is `e<uid>`, one
// id while it stands; a trick played and a landing each set a `pose` beat whose pose is a card's art slug before the
// attack.

import type { Action, CardFaceView, EndTurnPlan, GameEvent, GameState, HubView, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, FigureId, Legal, Point, Rect, Send, ShellState, StageScene } from "../../../packages/shell/src/game.ts";
import type { DebtView } from "../mechanics/debt/observe.ts";
import type { LineView, TrickView } from "../mechanics/line/observe.ts";
import type { Debt, Gift, SpotShape, TrickKind } from "../mechanics/types.ts";
import { GIFTS } from "../mechanics/types.ts";
import type { PartyId } from "../bible/story.ts";
import { parties } from "../bible/story.ts";

export type { DebtView, Debt, Gift, LineView, PartyId, SpotShape, TrickKind, TrickView };
export { GIFTS };

// ---- keys ---------------------------------------------------------------------------------------------------------------

/** The pack's ends of the turn (mechanics/line/payload.ts): a landing on a foe, a ride, and the end of a turn with an empty line. */
export const END = {
  land: (uid: number): ActionKey => `endTurn:land:${uid}` as ActionKey,
  ride: "endTurn:ride" as ActionKey,
  empty: "endTurn:" as ActionKey,
} as const;

export type EndKind = "land" | "ride" | "empty";

/** An end of the turn read back from its key, or null for any other key. */
export function readEnd(key: string): { readonly t: "land"; readonly foe: number } | { readonly t: "ride" } | { readonly t: "empty" } | null {
  if (key === END.ride) return { t: "ride" };
  if (key === END.empty) return { t: "empty" };
  const m = /^endTurn:land:([1-9][0-9]*)$/.exec(key);
  return m === null ? null : { t: "land", foe: Number(m[1]) };
}

/** The gods' offer's acts (mechanics/debt/hub.ts): take a gift shown, or walk on. */
export const HUB = {
  take: (gift: Gift): ActionKey => `mech:debt:take:${gift}` as ActionKey,
  walk: "mech:debt:walk" as ActionKey,
} as const;

/** An act of the gods' offer read back from its key, or null. */
export function readHub(key: string): { readonly t: "take"; readonly gift: Gift } | { readonly t: "walk" } | null {
  if (key === HUB.walk) return { t: "walk" };
  const m = /^mech:debt:take:([a-z]+)$/.exec(key);
  return m !== null && (GIFTS as readonly string[]).includes(m[1]!) ? { t: "take", gift: m[1] as Gift } : null;
}

// ---- what a player may see --------------------------------------------------------------------------------------------

/**
 * What a foe is down when her next turn starts (the step's own `hp` events up to then: the landing, and a mend in their
 * turn), in the order the step first hits it: the foe landed on, then each it carries on to.
 */
export type Took = { readonly uid: number; readonly hp: number; readonly falls: boolean };

/**
 * One end of the turn open now, priced by stepping a copy of the state with its key and reading the step's own log up
 * to her next turn (turn.tsx). Nothing here is a rule of the page's: each number is what the engine's step did on the
 * copy, so the page's claims (`data-says`) hold when the sweep takes the action (B5.29-page-says).
 */
export type End = {
  readonly key: ActionKey;
  readonly kind: EndKind;
  /** The foe a landing names; null for a ride or an empty end. */
  readonly foe: number | null;
  /** Its name, the pack's (`Observation.endTurnNames`): "Land on Trooper 2 for 12", "Ride on", "End turn". */
  readonly name: string;
  /** A landing: what it deals before any foe's Block (the line's `landed` event), and its half turns (`spun`, 0 for none). */
  readonly deals: number | null;
  readonly half: number;
  /** A landing: what each foe it reaches is down by her next turn (a mend in their turn counted). Empty for a ride or an empty end. */
  readonly took: readonly Took[];
  /** A landing of 720 or more while she owes: the debt it lets go (its gift, null for a bare one); null otherwise. */
  readonly letsGo: { readonly gift: Gift | null } | null;
  /**
   * Their turn after this end: the health she is down by her next turn (the step's `hp` events on her), the coin a loot takes, and
   * what a riding line meets (a bail at whose hit, a Hold spent, Marble Bearings' save). Null when an intent their turn
   * holds is hidden (the Forewarned on a ride): the page says it cannot know, and reveals nothing.
   */
  readonly after: {
    readonly takes: number;
    readonly coin: number;
    readonly meets: { readonly what: "bail" | "hold" | "save"; readonly by: number | null } | null;
  } | null;
};

/** The fight's turn as the page draws it: null off a fight's player turn and while a choice is pending. */
export type LineTurn = {
  /** Every end open now, in the pack's order of legal actions. */
  readonly ends: readonly End[];
  /** The end the kicktail sticker carries: the ride while a line is open, the empty end while it is empty; null while neither is legal. */
  readonly sticker: ActionKey | null;
  /** Why she cannot ride now, in a person's words ("The Greedygut has you: land on him."), or null. */
  readonly noRide: string | null;
};

/** The run's debts as the run bar shows them on every page (`run.mech.debt` of the state, which no observation carries between fights). */
export type Owed = {
  /** Every debt owed, oldest first: its gift, or null for a bare one. */
  readonly owed: readonly Debt[];
  /** Gifts a 720 let go of, hers for good. */
  readonly free: readonly Gift[];
};

/** The pack's observation, untouched, with the turn priced and the run's debts beside it. */
export type SkateObs = Observation & { readonly turn: LineTurn | null; readonly owed: Owed };

/** The line and the debt as a fight's observation holds them (`screen.mech`); null off a fight. */
export type FightMech = { readonly line: LineView; readonly debt: DebtView };

// ---- the views' own state -------------------------------------------------------------------------------------------------

/**
 * A moment of the gods' debt said over the stage while a step replays (slice.tsx `onCue`; T7 r1 p1 fixer, 2026-12-15):
 * a 720 letting a debt go (the owner's line, LN264), a Bailiff told, a debt paid. `n` is the event's own (the debt's id).
 */
export type Said = { readonly ev: "letOff" | "told" | "paid"; readonly n: number };

/** What the gods answer when the last act on their offer took a gift or walked on (the bible's `gods/taken`, `gods/refused`). */
export type Answer = "taken" | "refused";

/** One picture of a scene played over the page (the shell's `ScenePicture`): its art key, and its lines by who says them. */
export type SeamPicture = { readonly picture: string | null; readonly lines: readonly { readonly by: string | null; readonly text: string }[] };

/**
 * `aim`: a card picked up by a click, waiting for its foe (Pressure Flip, Carve). `rest`: a Rest just taken, what it
 * healed, shown on its own page until the next step. `scene`: the pictures of the scenes the run plays now that the
 * player has gone on from (views.tsx `over`). `said`: the debt's moment said over the stage now, until the light moves
 * on or the page cuts. `answer`: the gods' answer to the step just taken on their offer, until the next step. `seam`:
 * the pictures of the seam between two acts the step just played (the act's closing, the next act's card and its
 * opening; slice.tsx `seamOf`), until the player has gone on from the last: core keeps a seam in the step's log alone.
 * `owes`: she owed a debt as the step began, so a bail in it tells a Bailiff. `lost`: the line bailed in the replay under
 * way, so the line is drawn lost from that blow on, not as the step's first observation holds it. `won`: the coin the
 * fight the step won paid, said on its reward until the next step.
 */
export type Local = { readonly aim: number | null; readonly rest: { readonly heal: number } | null; readonly scene: number; readonly said: Said | null; readonly answer: Answer | null; readonly seam?: readonly SeamPicture[] | null; readonly owes?: boolean; readonly lost?: boolean; readonly won?: number | null };
export type Msg = { readonly t: "aim"; readonly card: number } | { readonly t: "drop" } | { readonly t: "rested"; readonly heal: number } | { readonly t: "restSeen" } | { readonly t: "scene" } | { readonly t: "seamOf"; readonly act: number };

export type Model = {
  /** The newest observation, and the one of the page presented now (a step's first, until a cut). */
  readonly obs: SkateObs | null;
  readonly shown: SkateObs | null;
  /** The presented view: the numbers as the replay has folded them so far. */
  readonly view: View | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly rest: { readonly heal: number } | null;
  readonly scene: number;
  readonly said?: Said | null;
  readonly answer?: Answer | null;
  readonly seam?: readonly SeamPicture[] | null;
  readonly lost?: boolean;
  readonly won?: number | null;
  readonly shell: ShellState;
};

export type Shape = {
  readonly state: GameState;
  readonly obs: SkateObs;
  readonly action: Action;
  readonly event: GameEvent;
  readonly view: View;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  /** A stop of the act's map by its id: the run is travelled on the map, so the run layer's places are the map's (`RunLayer.map`). */
  readonly place: string;
};

/** The page's observation: the one presented (a step's first, until a cut), else the newest. */
export const pageObs = (m: Pick<Model, "obs" | "shown">): SkateObs | null => m.shown ?? m.obs;

/** A fight's line and debt, read off an observation; null off a fight. */
export function mechOf(o: Observation | null): FightMech | null {
  const s = o?.screen;
  if (s === undefined || s.view !== "encounter") return null;
  const mech = (s as { readonly mech?: Readonly<Record<string, unknown>> }).mech;
  return mech === undefined ? null : { line: mech["line"] as LineView, debt: mech["debt"] as DebtView };
}

/** The gods' offer on a page between fights (`screen.hub` of the reward, the opening stash and the board), or none. */
export function offerOf(o: Observation | null): readonly HubView[] {
  const s = o?.screen as { readonly hub?: readonly HubView[] } | undefined;
  return (s?.hub ?? []).filter((h) => readHub(h.key as string) !== null);
}

// ---- the stage's figures, the page's zones, drops, controls and numbers -----------------------------------------------

/** Figure ids: one per figure, stable while it stands (LN331). A Bailiff who comes in mid-fight has the uid the pack gives him. */
export const FIG = {
  hero: "hero" as FigureId,
  foe: (uid: number): FigureId => `e${uid}`,
} as const;

/** The foe a figure id names, or null. */
export const foeOfFigure = (id: FigureId): number | null => (/^e([1-9][0-9]*)$/.exec(id) === null ? null : Number(id.slice(1)));

/**
 * Art keys a figure is drawn by (`StageFigure.art`; the art table draws `hero` and `player` alike): Scuff `player`
 * (LN331), a foe `enemy/<id>` by its content id, except where the art run painted that very foe under another id
 * (look's `figureArt`: the Unbending Sentry is `enemy/unbending`). A foe with no final is a stand-in drawn in code.
 */
export const ART = {
  hero: "player",
  foe: (enemy: string): string => `enemy/${enemy}`,
  card: (card: string): string => `card/${card}`,
  part: (relic: string): string => `relic/${relic}`,
  /** The plate a fight stands on: the act's (`bg/city/stair`, `bg/front/trench`, `bg/dome/plinth`) until its case has its own. */
  plate: (act: number): string => (act <= 1 ? "bg/city/stair" : act === 2 ? "bg/front/trench" : "bg/dome/plinth"),
  /** The stash under the rail, Act 1's home. */
  home: "bg/city/rail",
  /** The zine's page an act is travelled on (RunMap's backdrop), drawn in code. */
  map: (act: number): string => `map/act${act}`,
} as const;

/**
 * A card's art slug (its picture's key without `card/`): the pose a `pose` beat names for it (LN331). A landing's pose is
 * `SEVEN_TWENTY` when it lands a 720 or more, else the slug of the line's last trick.
 */
export const cardSlug = (card: string): string => card;
export const SEVEN_TWENTY = "seven_twenty";

/** Card zones (`data-zone` on a pile's element, `data-card-zone` on a card drawn in it). A trick played flies to `line`. */
export const ZONE = {
  hand: "hand",
  draw: "draw",
  discard: "discard",
  exhausted: "exhausted",
  deck: "deck",
  reward: "reward",
  shop: "shop",
  remove: "remove",
  fix: "study",
  line: "line",
} as const;

/** Drop targets (`data-drop`): a play with no foe, a foe (an aimed card, and the line to land). */
export const DROP = {
  stage: "stage",
  foe: (uid: number): string => `e${uid}`,
} as const;

/** Named controls (`data-control`). `line` is the line under her feet: the drag that lands it starts there. */
export const CONTROL = {
  endTurn: "end-turn",
  line: "line",
  deck: "deck",
  map: "map",
  toTitle: "to-title",
  newRun: "new-run",
  continueRun: "continue",
  settings: "settings",
  credits: "credits",
} as const;

/** The selectors the gesture table and the tests find a thing by. */
export const SEL = {
  handCard: (uid: number): string => `[data-card-zone="${ZONE.hand}"][data-card-uid="${uid}"]`,
  drop: (name: string): string => `[data-drop="${name}"]`,
  action: (key: string): string => `[data-action-key="${key}"]`,
  control: (name: string): string => `[data-control="${name}"]`,
} as const;

/**
 * The fields a number on the page shows (`data-value-of`), beside the shell's `valueField` for a figure's plate. Each
 * is one `FactsTable.truth` gives (facts.tsx). `lands` is the line's landing on one foe, `lands:e<uid>`.
 */
export const VALUE = {
  gold: "gold",
  deck: "deck",
  energy: "energy",
  draw: "draw",
  discard: "discard",
  line: "line",
  spin: "spin",
  ridden: "ridden",
  hold: "hold",
  sand: "sand",
  debts: "debts",
  restHeal: "rest-heal",
  lands: (uid: number): string => `lands:e${uid}`,
} as const;

/**
 * The glyphs the client draws (glyphs.tsx gives every one, in the packet's line; no part draws a name not here). The
 * shell's plates draw a status by its id, so the pack's status ids are here (content/keys.ts `STATUS`: `rattled`,
 * `slowed`, `closing`, `strongbox`, `dues`), and her marks (`grabbed`, `roped`, `whistled`, `winded`).
 */
export const GLYPHS = [
  // the run bar, the piles and the shell's parts
  "health", "gold", "deck", "map", "energy", "draw", "discard", "relic", "guard", "hit", "arrive", "flee", "junk", "act", "upgrade", "rest", "prize", "last", "unknown", "elite",
  // the line
  "line", "spin", "ridden", "hold", "land", "ride", "bail", "sand", "seized",
  // the gods: a debt is a crack, each gift its own mark
  "debt", "speed", "air", "grip", "nerve", "luck",
  // statuses on a foe, and her marks
  "rattled", "slowed", "closing", "strongbox", "dues", "grabbed", "roped", "whistled", "winded",
  // intents, by the parties' wants (packet section 4) and their acts
  "sack", "jaw", "broom", "bell", "burst", "whistle", "wheel", "hammer", "armour", "mend", "cue", "fee", "net", "sign", "heave", "wages",
  // a card that is no trick and gives no Block, by what it does: a look at the draw pile (Wind Up spins, Ask Them opens a debt)
  "scout",
  // a hit by the party's want, each titled "Hit": a loot keeps the sack, a polish the broom, the penance the bell
  "sack_hit", "broom_hit", "bell_hit",
  // the map: each kind of stop, and each spot's shape
  "fight", "hard", "stash", "shop", "boss", "stairs", "rail", "ledges", "bowl", "ramp", "gap", "floor",
] as const;
export type GlyphName = (typeof GLYPHS)[number];

/** A spot's shape as its glyph (every `SpotShape` is a glyph name). */
export const spotGlyph = (s: SpotShape): GlyphName => s;

/** A gift as its glyph (every `Gift` is a glyph name). */
export const giftGlyph = (g: Gift): GlyphName => g;

/**
 * A party's face (packet section 5: each fight on the map is its party's face in an inked ring over its spot's shape),
 * one glyph a party of the bible (`parties`), beside `GLYPHS`: glyphs.tsx draws one for every key `PARTY_FACES` lists.
 */
export const partyGlyph = (p: PartyId): string => `face-${p}`;
export const PARTY_FACES: readonly string[] = (Object.keys(parties) as PartyId[]).map(partyGlyph);

/** The party a stop's or a case's first mark names ("The Levy"), by the bible's name for it; null for none. */
export function partyOfMark(mark: string | undefined): PartyId | null {
  if (mark === undefined) return null;
  const hit = (Object.entries(parties) as [PartyId, { readonly name: string }][]).find(([, p]) => p.name.toLowerCase() === mark.toLowerCase());
  return hit === undefined ? null : hit[0];
}

// ---- frames the screens tool photographs ---------------------------------------------------------------------------------

/**
 * The composed screens (`art.screens`; L57): frames tagged `compose:<name>` (facts.tsx), each photographed at every size
 * of the grid into the art run's `final/hot-rose/screens/<name>-<W>x<H>.png` by `art/screens.ts`. Exactly one frame
 * carries each tag.
 *   fight  the cold open on the Holy Stair: three troopers of the Levy, a line of three tricks open, a landing marked
 *   hard   the Unbending Captain on the stair (LN281: the knights at full size)
 *   boss   the Pay Wagon with a Bailiff standing, the plan's example turn 3 (a 720 to land)
 *   run    Act 1's zine page, three rows walked
 *   home   the stash under the rail with the gods' wrapped gift (LN314 finding 5: under the busy line at 1024 by 768)
 */
export const COMPOSED = ["fight", "hard", "boss", "run", "home"] as const;
export type Composed = (typeof COMPOSED)[number];
export const composeTag = (name: Composed): string => `compose:${name}`;

// ---- what each file exports (index.tsx wires these names) ----------------------------------------------------------------
//
// engine.tsx    `engine: Engine<Shape>`; re-exports `Shape`, `Model`, `Local`, `Msg` from here for the template's files
// turn.tsx      `turnOf: TurnOf`, `owedOf: OwedOf`
// slice.tsx     `slice: Slice<Shape>`, `cancel`
// table.tsx     `sceneOf: SceneOf`, `layoutOf: LayoutOf`, `intentOf` (the intent chips facts.tsx holds) and the fight's plates
// line.tsx      `Line` (the line under her feet), `LandMark` (a foe's landing), `Sticker` (the kicktail: Ride on / End turn)
// fight.tsx     `Fight: View<Shape>`, `fightKeys: Keys`
// gestures.tsx  `gestures: Gestures<Shape>`, the gesture table in its header
// grid.tsx      `layerOf`, `mapGlyphs`, `stopsOpen` and the zine page's marks
// bar.tsx       `RunBar` (RunBarProps): health, coin, parts, debts, deck, map, on every page of a run
// offer.tsx     `Offer` (OfferProps): the gods' gifts and Walk on, wherever `screen.hub` holds them
// views.tsx     `viewsOf(dress)`, `route`
// behind.ts     what a route left behind, on the map's stops
// beats.tsx     `cues: CueTable<Shape>`
// art.tsx       `art: ArtTable`, `stage: StageTable` (its `renderer` slot left open: LN343, LN369), `look: Look`
// standins.tsx  `standIn(art, pose)`: every figure, plate and picture with no final, drawn in code in the packet's inks
// skin.tsx      `skins: SkinSet`, `PALETTE` (the packet's inks, in one place, so the owner's finish pick is one swap)
// glyphs.tsx    `glyphs: Record<GlyphName, { svg: string; title: string }>`
// facts.tsx     `facts: FactsTable<Shape>`, `frames: FrameSource<Shape>`
// intro.ts      `INTRO`: the pack's (content `intro`), pictured screens
// dress.tsx     `DRESS`: null (no owner row dresses this game's window)
// index.tsx     the client: `defineGame<Shape>(clientWith(DRESS))`, with `words`

/** The fight's turn of a state: null off a fight's player turn (turn.tsx). Reads the state; writes nothing. */
export type TurnOf = (state: GameState) => LineTurn | null;

/** The run's debts of a state (turn.tsx). */
export type OwedOf = (state: GameState) => Owed;

/** What the stage stands now (`Views.stage`): Scuff and each foe the presented view still shows, at the table's places. */
export type SceneOf = (m: Model, box: DesignBox) => StageScene | null;

/** A key the page takes (`Views.keys`' part for a page). */
export type Keys = (e: KeyboardEvent, m: Model, send: Send<Shape>) => boolean;

/** Where a fight's parts stand in the design box (table.tsx `layoutOf`). Pure: the same box and foes give the same layout. */
export type FightLayout = {
  /** The stage's rect, the figures' band within it and the bottom band's top (`StageScene.bandTop`). */
  readonly stage: Rect;
  readonly bandTop: number;
  /** Scuff: her feet, idle height, plate. */
  readonly hero: { readonly feet: Point; readonly height: number; readonly plate: Rect };
  /** Each foe in board order: its feet, height, plate, its intent's anchor and its landing mark's. */
  readonly foes: readonly { readonly uid: number; readonly feet: Point; readonly height: number; readonly plate: Rect; readonly intent: Point; readonly land: Point }[];
  /** The line under her feet: its trick chips, its count, spin, Ridden and Hold. Whole inside the box at every size. */
  readonly line: Rect;
  /** The hand's band, the piles and Energy at its left, UNDO and the sticker at its right. */
  readonly hand: Rect;
  readonly counters: Rect;
  readonly endColumn: Rect;
};
export type LayoutOf = (box: DesignBox, foes: readonly { readonly uid: number; readonly enemy: string }[]) => FightLayout;

/** The run bar's place on a page (bar.tsx). */
export type RunBarProps = { readonly model: Model; readonly send: Send<Shape>; readonly rect: Rect };

/** The gods' offer on a page (offer.tsx): the acts legal now, each its own control in its own place, Walk on apart. */
export type OfferProps = { readonly offer: readonly HubView[]; readonly owed: Owed; readonly rect: Rect };

/** A drawing made in code for an art key with no final (standins.tsx); null when the key is not one it draws. */
export type StandIn = (art: string, pose: string) => string | null;

/** The look's readings the fight and the stage draw with (art.tsx `look`). */
export type Look = {
  /** `StageFigure.art` of a foe by its content id. */
  figureArt(enemy: string): string;
  /** `StageScene.backdrop` of a fight: its case's plate where the art run has one, else its act's. */
  backdrop(caseId: string, act: number): string;
  /** `CardFace.art` of a card by its content id, or null when the art run has no picture for it (the frame draws its glyph). */
  cardArt(card: string): string | null;
};

/** A reward or shop card's face as the shell's frame draws it (table.tsx `faceOf`). */
export type FaceOf = (c: CardFaceView & { readonly uid?: number }, uid?: number) => CardFace;

/** The plan a priced end is read beside (core `endTurnPlan`): whether any intent of their turn is hidden. */
export const planHides = (p: EndTurnPlan | null): boolean => p !== null && p.unknown.length > 0;
