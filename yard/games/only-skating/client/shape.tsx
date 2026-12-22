// Only Skating's client contract: the types, names and small pure helpers every part of the client is written against
// (T7 r1, the architect, 2026-12-14; brought to the T4 r4 rules by unit client, 2026-12-20: the line of four kinds and
// the gods' eight places, mechanics/types.ts `LineView` and `DebtView`). A unit that needs a change here writes it in its
// report and works against this file as it stands; the integrator makes the change.
//
// The shape in one paragraph. The client's state, actions, events and presented view are the pack's own, unwrapped: the
// line is the pack's (`mech.line`), so a landing, a ride and the Last Park's skate are the pack's own ends of the turn,
// `endTurn:land:<uid>`, `endTurn:ride` and `endTurn:skate:<uid>` (with nothing in the line she can only stay on, which
// is the ride: the line's `none`), and a sim player plays this engine as it is. The engine keeps those payload ends and
// adds three readings to the pack's observation: `turn`, every end of the turn open now, each priced by the engine's own
// step on a copy (what a landing takes off each foe, what their turn then takes off her, the Grip, the wipe-out and what
// Dead Hang holds) beside the line's own words for it (`LineView.lands`, `LineView.ride`); `gods`, the run's blessings
// and debts, which the pack's observation carries only inside a fight; and `seized`, the tricks the Wrights hold. The
// page draws the line under Scuff's feet: the bar of four kinds with Grip beside it and the counter under it. A landing
// is the line dragged onto a foe (or a click on that foe's landing mark), a ride is the kicktail sticker. The gods' offer
// (`screen.hub`) is drawn wherever it is legal. The stage moves by beats alone (LN329, LN331): Scuff is figure `hero`,
// art `player`; a foe is `e<uid>`, one id while it stands; a trick played and a landing each set a `pose` beat whose pose
// is a card's art slug before the attack.

import type { Action, CardFaceView, EndTurnPlan, GameEvent, GameState, HubView, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, FigureId, Legal, Point, Rect, Send, ShellState, StageScene } from "../../../packages/shell/src/game.ts";
import type { BarRead, BlessingId, Debt, DebtView, EndPrice, Kind, LandPrice, LineView, SpotShape } from "../mechanics/types.ts";
import { BLESSINGS_OF, KINDS, parsePayload } from "../mechanics/types.ts";
import type { PartyId } from "../bible/story.ts";
import { parties } from "../bible/story.ts";

export type { BarRead, BlessingId, Debt, DebtView, EndPrice, Kind, LandPrice, LineView, PartyId, SpotShape };
export { KINDS };

// ---- keys ---------------------------------------------------------------------------------------------------------------

/** The pack's ends of the turn (mechanics/line/payload.ts): a landing on a foe, a ride (an empty line's too), a skate with Velvet. */
export const END = {
  land: (uid: number): ActionKey => `endTurn:land:${uid}` as ActionKey,
  ride: "endTurn:ride" as ActionKey,
  skate: (uid: number): ActionKey => `endTurn:skate:${uid}` as ActionKey,
} as const;

export type EndKind = "land" | "ride" | "skate";

/** An end of the turn read back from its key (types.ts `parsePayload`), or null for any other key. */
export function readEnd(key: string): { readonly t: "land" | "skate"; readonly foe: number } | { readonly t: "ride" } | null {
  if (!key.startsWith("endTurn:")) return null;
  return parsePayload(key.slice("endTurn:".length));
}

/** Every blessing id of both arms (types.ts `BLESSINGS_OF`): what a take key may name. */
const BLESSING_IDS: ReadonlySet<string> = new Set([...BLESSINGS_OF.session, ...BLESSINGS_OF.codex]);

/** The gods' offer's acts (mechanics/debt/hub.ts): take a blessing shown, or walk on (LN597). */
export const HUB = {
  take: (id: BlessingId): ActionKey => `mech:debt:take:${id}` as ActionKey,
  walk: "mech:debt:walk" as ActionKey,
} as const;

/**
 * An act of the gods' offer read back from its key: a blessing taken, Walk on, or another act of theirs (the session
 * arm's handing back at a Rest), which the page draws by the hub's own name and price; null for a key no act of theirs.
 */
export function readHub(key: string): { readonly t: "take"; readonly id: BlessingId } | { readonly t: "walk" } | { readonly t: "other" } | null {
  if (key === HUB.walk) return { t: "walk" };
  if (!key.startsWith("mech:debt:")) return null;
  const m = /^mech:debt:take:([A-Za-z]+)$/.exec(key);
  return m !== null && BLESSING_IDS.has(m[1]!) ? { t: "take", id: m[1] as BlessingId } : { t: "other" };
}

// ---- what a player may see --------------------------------------------------------------------------------------------

/**
 * What a foe is down by the end of the step (the step's own `hp` events: the landing, and a mend in their turn), in the
 * order the step first hits it: the foe landed on, then each it carries on to.
 */
export type Took = { readonly uid: number; readonly hp: number; readonly falls: boolean };

/**
 * One end of the turn open now. Its numbers are what stepping a copy of the state with its key did (turn.tsx), so the
 * page's claims (`data-says`) hold when the sweep takes the action (B5.29-page-says); its words are the line's own price
 * of it (`LineView.lands`, `LineView.ride`: promises 3 and 4), which the line's tests hold to the same step.
 */
export type End = {
  readonly key: ActionKey;
  readonly kind: EndKind;
  /** The foe a landing or a skate names; null for a ride. */
  readonly foe: number | null;
  /** Its name, the pack's (`Observation.endTurnNames`). */
  readonly name: string;
  /** The line's words for it: the landing's items and what it lets go, or the ride's whole price (LN502). */
  readonly words: string;
  /** A landing: what it deals before any foe's Block (`LandPrice.landing.deals`); null for a ride or a skate. */
  readonly deals: number | null;
  /** A landing: each kind it lands four or more of, an Ultimate (LN509), in `KINDS` order. */
  readonly ultimates: readonly Kind[];
  /** A landing: the debts its feats let go (`LandPrice.letsGo`). */
  readonly letsGo: number;
  /** What each foe it reaches is down by the step's end (a mend in their turn counted). Empty for a ride with no foe hit. */
  readonly took: readonly Took[];
  /**
   * Their turn after this end, as the step went: the health she is down (their hits, the closing-in hit, a wipe-out), the
   * coin a loot or a fee takes, the Grip she spends, whether she wipes out and what Dead Hang holds after it. Null when an
   * intent their turn holds is hidden (the Forewarned on a ride): the page says it cannot know, and reveals nothing.
   */
  readonly after: {
    readonly takes: number;
    readonly coin: number;
    readonly grip: number;
    readonly wipeOut: boolean;
    readonly held: number;
  } | null;
};

/** The fight's turn as the page draws it: null off a fight's player turn and while a choice is pending. */
export type LineTurn = {
  /** Every end open now, in the pack's order of legal actions. */
  readonly ends: readonly End[];
  /** The end the kicktail sticker carries: the ride, while it is legal; null while she cannot ride (Whistled, Grabbed). */
  readonly sticker: ActionKey | null;
  /** Why she cannot ride now, in a person's words ("The Greedygut has you: land on him."), or null. */
  readonly noRide: string | null;
};

/**
 * The run's gods as the run bar draws them on every page (`DebtView`'s shape): in a fight the observation's own
 * (`mech.debt`), between fights read from the run's state, which no observation carries between fights (turn.tsx `godsOf`).
 */
export type Gods = DebtView;

/** A trick a Wright holds out of her discard pile: the Wright's uid and the card's name (the line's state; ask the line for its view). */
export type Seized = { readonly by: number; readonly card: string };

/** The pack's observation, untouched, with the turn priced, the run's gods and the seized tricks beside it. */
export type SkateObs = Observation & { readonly turn: LineTurn | null; readonly gods: Gods; readonly seized: readonly Seized[] };

/** The line and the debt as a fight's observation holds them (`screen.mech`); null off a fight. */
export type FightMech = { readonly line: LineView; readonly debt: DebtView };

// ---- the views' own state -------------------------------------------------------------------------------------------------

/**
 * A moment of the gods said over the stage while a step replays (slice.tsx `onCue`): a feat letting a debt go (the
 * owner's line, LN264), a feat the gods have seen (`gods/seen`, LN569), a Bailiff come in for a debt, most health cut
 * for a debt left unpaid. `n` is the event's own (a debt's id, or the health cut).
 */
export type Said = { readonly ev: "letGo" | "seen" | "bailiff" | "cut"; readonly n: number };

/** What the gods answer when the last act on their offer took a blessing (by its god: `gods/taken/<kind>`) or walked on (`gods/refused/act-<n>`). */
export type Answer = { readonly t: "taken"; readonly god: Kind } | { readonly t: "refused" };

/** One picture of a scene played over the page (the shell's `ScenePicture`): its art key, and its lines by who says them. */
export type SeamPicture = { readonly picture: string | null; readonly lines: readonly { readonly by: string | null; readonly text: string }[] };

/**
 * `aim`: a card picked up by a click, waiting for its foe (Pressure Flip, Carve). `rest`: a Rest just taken, what it
 * healed, shown on its own page until the next step. `scene`: the pictures of the scenes the run plays now that the
 * player has gone on from (views.tsx `over`). `said`: the gods' moment said over the stage now, until the light moves
 * on or the page cuts. `answer`: the gods' answer to the step just taken on their offer, until the next step. `seam`:
 * the pictures of the seam between two acts the step just played (slice.tsx `seamOf`), until the player has gone on
 * from the last: core keeps a seam in the step's log alone. `won`: the coin the fight the step won paid, said on its
 * reward until the next step.
 */
export type Local = { readonly aim: number | null; readonly rest: { readonly heal: number } | null; readonly scene: number; readonly said: Said | null; readonly answer: Answer | null; readonly seam?: readonly SeamPicture[] | null; readonly won?: number | null };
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
  return mech === undefined || mech["line"] === undefined || mech["debt"] === undefined ? null : { line: mech["line"] as LineView, debt: mech["debt"] as DebtView };
}

/** The gods' offer on a page between fights (`screen.hub` of the reward, the opening stash and the board), or none. */
export function offerOf(o: Observation | null): readonly HubView[] {
  const s = o?.screen as { readonly hub?: readonly HubView[] } | undefined;
  return (s?.hub ?? []).filter((h) => readHub(h.key as string) !== null);
}

/** The kinds a bar holds four or more of: each an Ultimate as it lands (LN509), in `KINDS` order. */
export const ultimatesOn = (bar: BarRead, at = 4): Kind[] => KINDS.filter((k) => bar[k] >= at);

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
  /** The plate a fight stands on: the act's (`bg/city/stair`, `bg/front/trench`, `bg/dome/plinth`; the Last Park the dome's) until its case has its own. */
  plate: (act: number): string => (act <= 1 ? "bg/city/stair" : act === 2 ? "bg/front/trench" : "bg/dome/plinth"),
  /** The stash under the rail, Act 1's home. */
  home: "bg/city/rail",
  /** The zine's page an act is travelled on (RunMap's backdrop), drawn in code. */
  map: (act: number): string => `map/act${act}`,
} as const;

/**
 * A card's art slug (its picture's key without `card/`): the pose a `pose` beat names for it (LN331). A landing's pose is
 * `SEVEN_TWENTY` when it lands the 720 (four spins on the bar), else the slug of the line's last trick.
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
 * is one `FactsTable.truth` gives (facts.tsx). `line` is the line's points (its tricks' and its plain cards'), `bar:<kind>`
 * the symbols of a kind on the bar, `closing` the next closing-in hit, `held` what Dead Hang holds, `lands:e<uid>` the
 * line's landing on one foe, `blessings` the blessings she holds.
 */
export const VALUE = {
  gold: "gold",
  deck: "deck",
  energy: "energy",
  draw: "draw",
  discard: "discard",
  line: "line",
  bar: (k: Kind): string => `bar:${k}`,
  grip: "grip",
  closing: "closing",
  held: "held",
  sand: "sand",
  debts: "debts",
  blessings: "blessings",
  restHeal: "rest-heal",
  lands: (uid: number): string => `lands:e${uid}`,
} as const;

/**
 * The glyphs the client draws (glyphs.tsx gives every one, in the packet's line; no part draws a name not here). The
 * shell's plates draw a status by its id, so the pack's status ids are here (content/keys.ts `STATUS`: `dues`; line/foes.ts
 * `FOE_STATUS`: `strongbox`, `lantern`, `oath`, `cue`), and her marks (`grabbed`, `roped`, `whistled`, `marked`). Each kind of trick has one symbol everywhere it is shown (LN617): on a
 * card, on the bar, on a spot, on its god's blessings and its Bailiff (`god-<kind>`, the kind's symbol cut as the gods'
 * crack).
 */
export const GLYPHS = [
  // the run bar, the piles and the shell's parts
  "health", "gold", "deck", "map", "energy", "draw", "discard", "relic", "guard", "hit", "arrive", "flee", "junk", "act", "upgrade", "rest", "prize", "last", "unknown", "elite",
  // the line: the four kinds and a card of none, Grip, the closing-in hit, what Dead Hang holds, decay, a wipe-out, an Ultimate
  "line", "spin", "grind", "hands", "flip", "plain", "grip", "closing", "held", "decay", "wipeout", "ultimate", "land", "ride", "skate", "sand", "seized",
  // the gods: a debt is a crack, a blessing its god's mark
  "debt", "god-spin", "god-grind", "god-hands", "god-flip",
  // statuses on a foe, and her marks
  "strongbox", "dues", "lantern", "oath", "grabbed", "roped", "whistled", "marked",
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

/** A kind as its glyph (every `Kind` is a glyph name). */
export const kindGlyph = (k: Kind | null): GlyphName => (k === null ? "plain" : k);

/** A god's mark, by its kind: its blessings and its Bailiff wear it (LN624). */
export const godGlyph = (k: Kind): GlyphName => `god-${k}`;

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
 *   boss   the Pay Wagon with a Bailiff standing for a debt, a 720 on the bar to land
 *   run    Act 1's zine page, three rows walked
 *   home   the stash under the rail with the gods' first offer beside the three parts (LN545, LN551)
 */
export const COMPOSED = ["fight", "hard", "boss", "run", "home"] as const;
export type Composed = (typeof COMPOSED)[number];
export const composeTag = (name: Composed): string => `compose:${name}`;

// ---- what each file exports (index.tsx wires these names) ----------------------------------------------------------------
//
// engine.tsx    `engine: Engine<Shape>`; re-exports `Shape`, `Model`, `Local`, `Msg` from here for the template's files
// turn.tsx      `turnOf: TurnOf`, `godsOf: GodsOf`, `seizedOf`
// slice.tsx     `slice: Slice<Shape>`, `cancel`
// table.tsx     `sceneOf: SceneOf`, `layoutOf: LayoutOf`, `intentOf` (the intent chips facts.tsx holds) and the fight's plates
// line.tsx      `Line` (the line under her feet: the bar, Grip, the counter), `LandMark` (a foe's landing), `SkateMark`, `Sticker`
// fight.tsx     `Fight: View<Shape>`, `fightKeys: Keys`
// gestures.tsx  `gestures: Gestures<Shape>`, the gesture table in its header
// grid.tsx      `layerOf`, `mapGlyphs`, `stopsOpen` and the zine page's marks
// bar.tsx       `RunBar` (RunBarProps): health, coin, parts, the gods' eight places and the debts, deck, map, on every page of a run
// offer.tsx     `Offer` (OfferProps): the gods' blessings and Walk on, wherever `screen.hub` holds them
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

/** The run's gods of a state (turn.tsx). */
export type GodsOf = (state: GameState) => Gods;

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
  /** The line under her feet: its trick chips, its points, the bar of four kinds, Grip, the closing-in hit. Whole inside the box at every size. */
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
export type OfferProps = { readonly offer: readonly HubView[]; readonly gods: Gods; readonly rect: Rect };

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
