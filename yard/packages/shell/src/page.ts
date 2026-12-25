// The page's side of the shell's contract (docs/yard/harness/X5-shell.md): what a page drawn on the shell shows the
// frames runner, the facts walker and the screen checks. The shell's components write these attributes and hooks; the
// loops and the harness read them. It imports nothing, so Node reads it with no DOM and no React.
//
// A walker reads only what is written here, never a game's observation: whatever the game, a fight page says it is a
// fight, a card says its zone, and a number says which of the engine's values it shows.

export type Point = { readonly x: number; readonly y: number };
export type Size = { readonly w: number; readonly h: number };
export type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** The kinds of page the shell routes to. A panel pressed anywhere to go on is drawn over a page, not a kind of its own. */
export const PAGE_KINDS = ["title", "newRun", "run", "fight", "reward", "service", "rest", "ending"] as const;
export type PageKind = (typeof PAGE_KINDS)[number];

export const isPageKind = (s: string): s is PageKind => (PAGE_KINDS as readonly string[]).includes(s);

/** Where a run of words counts (the word counter of DESIGN 7.4): `[data-words=<kind>]`, a tooltip, a card, or the page. */
export const WORD_KINDS = ["screen", "cards", "rules", "line", "tooltip", "prompt", "story"] as const;
export type WordKind = (typeof WORD_KINDS)[number];

/** The attributes a shell page writes. A name here is the whole contract: no reader looks for another. */
export const ATTR = {
  /** On `<body>`: the PageKind of the page drawn now. */
  pageKind: "data-page-kind",
  /**
   * On `<body>`: what is drawn over the page, so the page under it is not at rest: a panel pressed anywhere to go on, by
   * the game's name for it, or an open drawer, as `drawer:<name>`; absent with none.
   */
  pageOver: "data-page-over",
  /** On `<body>`: the pending choice, by the game's name for it; absent with none. */
  pending: "data-pending",
  /** On `<body>`: "true" while a replay plays, and "true" for the moment after one the player did not start. */
  busy: "data-busy",
  inert: "data-inert",
  /** A named part of the page: `app` is the design box, `stage` the fight's stage, `landscape` the ask to turn. */
  region: "data-region",
  /** A control by its name, a control that takes an action by the action's key, a control that moves the game on. */
  control: "data-control",
  actionKey: "data-action-key",
  /** On the button that pays or gives something up; and on a thing it is asked for, by the same action's key: a press on the thing itself sends nothing (ui/CardList.tsx `useTaken`). */
  pays: "data-pays",
  goods: "data-goods",
  /** On what takes no press now: why, in a word or two ("9 short"), said where it is pressed (ui/refused.ts). A press on it opens nothing. */
  whyNot: "data-why-not",
  moveOn: "data-move-on",
  /**
   * The edge of a button that is no box, for the lines the page draws round one (theme/css.ts): `round` on a round button,
   * whose lines are round; `own` on one that answers the pointer in its own way, where none is drawn for it; `here` on the
   * thing in a button that is what one sees of it, a shell, a coin: none for the pointer, and the keys' goes round that thing.
   */
  outline: "data-outline",
  /** A thing that answers a pointer over it, whether or not it takes a press, by a figure's id: it is heard (audio/touch.ts), and the figure looks at it (cinema/stage.tsx). */
  points: "data-points",
  /** A card: its uid and the zone it is drawn in (the game's word: `hand`, `bench:2`, `reward`). */
  cardUid: "data-card-uid",
  cardZone: "data-card-zone",
  /** The next page's faces, set in their sizes ahead of it where nobody sees them (ui/card/FacesAhead.tsx): no cards of this page. */
  facesAhead: "data-faces-ahead",
  /** The element a zone's cards are drawn in, by the zone's name: where a card's flight starts or lands. */
  zone: "data-zone",
  /** A card dragged: the copy under the pointer. A drop target, by the game's name for it. */
  dragGhost: "data-drag-ghost",
  /** The arrow of a card that is aimed from its place, by the card's uid: there is no copy under the pointer then. `data-holds` on it: it is over a place that takes the card (ui/AimLayer.tsx). */
  arrow: "data-arrow",
  drop: "data-drop",
  /** On a drop target that goes by the pointer ("pointer"), and not by the middle of what is held over it (ui/drag.ts). */
  dropBy: "data-drop-by",
  /** Dims cards on purpose during a choice: what stands under it is not covered. */
  veil: "data-veil",
  /** A number shown, by the field of `ShellHooks.facts().truth` it shows: its text's first whole number is the value. */
  valueOf: "data-value-of",
  /** Round numbers that keep saying what they said until this mark goes, and count then (ui/numbers.ts): money that starts with the first coin. */
  valueWaits: "data-value-waits",
  /** Round numbers the page has said before they came true (what a held card would do): they stand at once and count from nothing (ui/numbers.ts). */
  valueSaid: "data-value-said",
  /** The plate under a figure, by the figure's id: its statuses are drawn under it. */
  plateOf: "data-plate-of",
  /** Where the numbers that rise from a figure are born, by the figure's id: over the top edge of this element. A figure with none has them over its plate. */
  numbersOf: "data-numbers-of",
  /** Where on a figure a blow's number stands, by the figure's id: its middle on this element's, and no wider than it. A figure with none has it as its other numbers. */
  blowsOn: "data-blows-on",
  /** A figure's intent, by the figure's id; each chip inside it is a glyph, with the engine's number and how many times. */
  intentOf: "data-intent-of",
  /** Anything else of a game's own that goes with a figure on its way to a new place, by the figure's id, as its plate and its intent do (ui/presence.ts `useAlong`). */
  goesWith: "data-goes-with",
  /** What goes along with a figure that steps out of its place to strike, and home again with it, by the figure's id (ui/presence.ts `carryParts`). */
  stepsWith: "data-steps-with",
  chipGlyph: "data-chip-glyph",
  chipN: "data-chip-n",
  chipTimes: "data-chip-times",
  /** A status chip, by its owner's figure id and its glyph; its count is its text. */
  statusOf: "data-status-of",
  status: "data-status",
  /**
   * On a status chip, how its count is drawn (game.ts `StatusChip.shown`, as the game's words `statusCounts` state it):
   * `none`, a state on or off, its glyph alone; `adds`, a hit's bonus, what it adds; absent, its count. `screen.glyphs`
   * passes a chip of `none` with no count (asks beast T7-onoff-starstruck, only-skating T7-onoff-count).
   */
  statusCount: "data-status-count",
  /** Where a run of words counts (WordKind); `[role=tooltip]` counts as `tooltip`, anything in `[data-card]` as `cards`. */
  words: "data-words",
  card: "data-card",
  /** An element whose tooltip opens on hover, focus or a long press, by the tooltip's key. */
  tip: "data-tip",
  /** On the same element: the tooltip's line under its title (ask T7-tip-every-control: what the control does). */
  tipLine: "data-tip-line",
  /** A card's title, the words its name stands in (ask T7-name-break: read for a word broken across lines). */
  cardName: "data-card-name",
  /** Never written: a turn number on screen is a clock (the owner, BRIEF 5.4). The checks fail any element that has it. */
  turn: "data-turn",
  /** A stop of the run's map (`MapFacts`), by its id, on the element that draws it; its kind, by the game's id for it. */
  stop: "data-stop",
  stopKind: "data-stop-kind",
  /** A path of the run's map, as "<from>><to>" by the stops' ids, on the element that draws it. */
  path: "data-path",
  /** A road of the map a party has closed (`MapFacts.shut`), as "<from>><to>", on the mark drawn across it. */
  pathShut: "data-path-shut",
  /** A stop taken off the map (`MapStopFacts.lifted`), on the element that draws it, with `ATTR.stop`. */
  stopLifted: "data-stop-lifted",
  /**
   * A mark drawn on a stop of the run's map (`MapStopFacts.left`, `.waits`), by what it marks (`left`, `waits`), on the
   * element that draws it; `ATTR.markOf` names the stop, and `ATTR.markN` the count a `waits` mark shows.
   */
  stopMark: "data-stop-mark",
  markOf: "data-mark-of",
  markN: "data-mark-n",
  /**
   * A part of the frame's dress (game.ts `BarDress`), by its part (`DRESS_PARTS`): neither a resource nor a control, and
   * never drawn as one. `screen.dress` fails one that is or holds a control, or looks pressable, and a word in it the
   * counter does not count at rest.
   */
  dress: "data-dress",
  /** A line said over the stage (game.ts `Caption`): `screen.dress` fails one over an intent, a status, a plate, a card or a control. */
  caption: "data-caption",
  /** The window a stage and a scene stand in (game.ts `Frame`), on the element that draws its line. */
  frameWindow: "data-frame-window",
  /**
   * What the page says an action will do (`Says`), on the element that shows it: a cost mark, a forecast's words, a
   * tooltip's claim of what stays or leaves. `ATTR.says` is the verb (`SAYS`), `ATTR.saysOf` what it is said of,
   * `ATTR.saysN` its number and `ATTR.saysOn` the action keys it is said of (`saysOnValue`). The generated sweep
   * (node/sweep.tsx) takes each of those actions with the engine's own step and holds the claim to what it did.
   */
  says: "data-says",
  saysOf: "data-says-of",
  saysN: "data-says-n",
  saysOn: "data-says-on",
  /**
   * A card one tier better, drawn beside the card it is of (its uid) on a right click or a hold, by a game that shows its
   * upgrades so and not in the card's held explanation (ui/Tip.tsx `CardSection`).
   */
  raisedOf: "data-raised-of",
  /** What the effects overlay draws in motion (a card in flight, a stamp, a pop): not at rest, so no words of the screen. */
  fx: "data-fx",
} as const;

/**
 * What a claim says an action will do (WHY.md ask 7, the second game's light that the page said would leave its block and
 * the engine kept there): `stays` and `leaves`, of a thing by the id `FactsTable.where` gives it, are read from where it
 * is before and after the action; `costs`, `hits` and `gains`, of a field of `FactsTable.truth`, from that field before
 * and after: `costs` and `hits` say it falls by `n`, `gains` that it rises by `n`.
 */
export const SAYS = ["stays", "leaves", "costs", "hits", "gains"] as const;
export type SaysVerb = (typeof SAYS)[number];

/** One claim of the page's, as its attributes say it. */
export type Says = { readonly what: SaysVerb; readonly of: string; readonly n: number | null; readonly on: readonly string[] };

/** `ATTR.saysOn`'s value for these keys: each key URI-encoded, the keys apart by a space. */
export const saysOnValue = (keys: readonly string[]): string => keys.map((k) => encodeURIComponent(k)).join(" ");

/** The keys an `ATTR.saysOn` value names. */
export const saysOnKeys = (value: string): string[] =>
  value
    .split(" ")
    .filter((k) => k !== "")
    .map((k) => decodeURIComponent(k));

/** A claim's attributes, to spread onto the element that shows it. */
export function saysAttrs(s: Says): Readonly<Record<string, string>> {
  return { [ATTR.says]: s.what, [ATTR.saysOf]: s.of, ...(s.n === null ? {} : { [ATTR.saysN]: String(s.n) }), [ATTR.saysOn]: saysOnValue(s.on) };
}

/** The parts of the frame's dress, as `ATTR.dress` names them: the picture at the bar's left, a dress item, the progress line. */
export const DRESS_PARTS = ["face", "item", "progress"] as const;
export type DressPart = (typeof DRESS_PARTS)[number];

/** The most words a line said over the stage holds (game.ts `Caption`): the first game's line bubble's (its rule 175, lint 20). */
export const CAPTION_WORDS = 12;

/** A CSS selector for an attribute with a value, the value quoted. */
export function attrIs(name: string, value: string): string {
  return `[${name}="${value.replace(/["\\]/g, (c) => `\\${c}`)}"]`;
}

/** Selectors a gesture names (game.ts Gesture): a control that takes an action, a card, a drop target, a named control. */
export const sel = {
  action: (key: string): string => attrIs(ATTR.actionKey, key),
  goods: (key: string): string => attrIs(ATTR.goods, key),
  card: (uid: number): string => attrIs(ATTR.cardUid, String(uid)),
  drop: (target: string): string => attrIs(ATTR.drop, target),
  control: (name: string): string => attrIs(ATTR.control, name),
} as const;

/**
 * How a player makes a legal action, as selectors from `sel`: the input tests and the lockstep driver read it. A click's
 * `via` (delve's ADDENDUM-12, 2026-12-19; LN539: the trader's deck opens for her removal only on a press of her offer):
 * the game's own controls pressed first, in order, while the page does not draw the click's control, each opening the
 * way to the next; the first is the one the page draws until then (`firstControl`).
 */
export type Gesture =
  | { readonly kind: "click"; readonly at: string; readonly via?: readonly string[] }
  | { readonly kind: "drag"; readonly from: string; readonly to: string }
  | { readonly kind: "key"; readonly key: string }
  /** Several gestures in turn, the action made by the last: the shared look's cards sorted, then DONE (ui/sort.ts `sortGesture`). */
  | { readonly kind: "steps"; readonly steps: readonly Gesture[] };

/**
 * The control a player presses first to make `g` on the page as it is drawn now (`drawn`: whether the page holds an
 * element a selector names): a click's own while the page draws it, else the first of its `via`; a drag's card; none for
 * a key. The frames runner holds the page to draw it (gfx/run.ts `controlsMissing`, which runs this rule in the page).
 */
export function firstControl(g: Gesture, drawn: (at: string) => boolean): string | null {
  if (g.kind === "steps") return g.steps.length === 0 ? null : firstControl(g.steps[0]!, drawn);
  if (g.kind === "drag") return g.from;
  if (g.kind === "key") return null;
  return g.via === undefined || g.via.length === 0 || drawn(g.at) ? g.at : g.via[0]!;
}

/** The clicks that make a click's gesture on the page as it is drawn now, in order: its `via` while its own is not drawn, then its own. */
export function clicksOf(g: Extract<Gesture, { readonly kind: "click" }>, drawn: (at: string) => boolean): readonly string[] {
  return g.via === undefined || drawn(g.at) ? [g.at] : [...g.via, g.at];
}

/**
 * One frame the graphics loop draws: an id, its tags, and a state as the game's engine writes it and the session loads
 * it; a null save is the page as it opens, before any run (the title), which its tags may move (`page:newRun`).
 */
export type FrameRecord = { readonly id: string; readonly tags: readonly string[]; readonly save: unknown };

/**
 * The way back out of what a control of a click's `via` opens (`Gesture` above): a control marked
 * `data-control="back"` (`sel.control(WAY_BACK)`). What the harness holds a `via` to, a control at a time, as a player
 * meets it (gfx/controls.ts, gfx/drive.ts):
 * - The page draws the click's own control, or a control of its `via`: in the page, with a box, shown, and not cut away
 *   or put out of reach. The last of `via` it draws is where the way starts now, so a page with a part of it open goes
 *   on from there (not the first, as `firstControl` above reads it: the harness does not call it).
 * - Each is pressed in turn and the next waited for. A press of one takes no action, then or within 1.5 s, and puts
 *   nothing that acts where it was pressed, from the press for 500 ms (a double click's time) or once the page is still.
 *   Every element of each that is drawn is pressed so.
 * - What each opens has a way back of its own that a player can press, and pressing it takes no action. Either its
 *   press draws, shows or marks one (not there before it, as an element nor in its place), which closes what that press
 *   opened (a step back, or more); or, past the first part, the way back of the part under it stays, as it was, made
 *   anew in its place or moved, or drawn over it (a drawer's one BACK; a stack of screens, each BACK in one spot), and
 *   pressing it is a step back to that press's control. A press that only picks its own control, which stays marked
 *   `data-selected="true"` (a card of an opened deck), opened nothing: the way back of the part it stands in may leave
 *   that part whole. The proof backs out of each in turn, through every element of
 *   each control that is drawn: a list two presses away has two ways back.
 * - Of several gestures in turn (`steps`), the first made is held to these rules, as `firstControl` reads it; a later
 *   click's `via` is pressed in turn as `clicksOf` reads it.
 */
// The owner, 2026-12-19 (ledger row LN539), on a shop's card removal: "should only show your deck when you click and
// should allow you to back out". So an action's control may stand behind a click, and the harness holds the way back.
export const WAY_BACK = "back";

/**
 * The tag a frame of an encounter carries: `case:<id>`, the encounter's id in the game's content (the first game's frame
 * vocabulary, kept). Every encounter of the acts a stage holds built has at least one frame so tagged; the wiring check
 * (`screen.wired`) reads the tags the facts recorded, on the build the frames were drawn on.
 */
export const encounterTag = (id: string): string => `case:${id}`;

/**
 * The tag of a frame of the run's introduction (game.ts `Intro`): the shell draws the introduction over the page, as a
 * new run opens it.
 */
export const INTRO_TAG = "intro";

/** The tag of a frame drawn with the game's deals laid out, as for a player who has won on Hard (engine.ts `DealTable`). */
export const DEALS_TAG = "deals";
/** The tag of a lost ending's frame drawn as for a player whose first deal this very run laid out (engine.ts `DealTable.fresh`). */
export const FRESH_DEAL_TAG = "deal-fresh";
/** How a frame's tags have the deals drawn (`Store.openDeals`). */
export const dealsDrawn = (tags: readonly string[]): boolean | "lost" => (tags.includes(FRESH_DEAL_TAG) ? "lost" : tags.includes(DEALS_TAG));

/**
 * `intro-screen:<n>`: on a frame tagged `intro`, the screen of an introduction of screens drawn, from 1 (absent: the
 * first). A game scripts one frame of each screen, in order (asks T2-intro-pictures).
 */
export const INTRO_SCREEN_TAG = "intro-screen";

/** The screen a frame's tags draw, from 0. */
export const introScreenOf = (tags: readonly string[]): number => {
  const n = Number(tags.find((t) => t.startsWith(`${INTRO_SCREEN_TAG}:`))?.slice(INTRO_SCREEN_TAG.length + 1) ?? "1");
  return Number.isInteger(n) && n >= 1 ? n - 1 : 0;
};

/**
 * While the run's introduction is drawn: what a newcomer should say after reading it (game.ts `Intro`), and for an
 * introduction of screens, every screen as the game declares it and the one drawn now: which, and whether its picture
 * is the game's or its stand-in (the game has no picture under the key yet).
 */
export type IntroFacts = {
  readonly who: string;
  readonly doing: string;
  readonly screens?: readonly { readonly picture: string; readonly lines: readonly { readonly by: string | null; readonly text: string }[] }[];
  readonly at?: number;
  readonly standIn?: boolean;
};

/**
 * A figure as the state holds it, by the id its plate, status chips and intent row carry: every status by its glyph id
 * (`data-status`) with its count (0 is not held), and its intent's chips (glyph, number, times), or `unread` when the
 * intent is hidden. The screen truth check holds what the page draws to it.
 */
export type FigureFacts = {
  readonly figure: string;
  readonly statuses: Readonly<Record<string, number>>;
  readonly intent: { readonly unread: boolean; readonly chips: readonly { readonly glyph: string; readonly n: number | null; readonly times: number }[] } | null;
};

/**
 * What the page's game says about the page drawn now that the DOM does not: the words-at-rest budget for its kind (null
 * for a fight: the owner's, from the targets), the card zones a pending choice must leave drawn and uncovered, and every
 * number the screen may show, by field, as the engine says it.
 */
export type GamePageFacts = {
  readonly budget: number | null;
  /** The words of the game's turn clock (game.ts `FactsTable.clockWords`); absent, the reader's own: `heat`. */
  readonly clockWords?: readonly string[];
  readonly reach: readonly string[];
  readonly truth: Readonly<Record<string, number>>;
  /** While the run's introduction is drawn: what it says, and the screen drawn (`IntroFacts`). */
  readonly intro?: IntroFacts;
  /** On a fight of a game that declares its cast: who acts, on whom, who stands by (game.ts `Staging`). */
  readonly staging?: { readonly actor: string; readonly on: readonly string[]; readonly by: readonly string[] };
  /** On a fight of a game that states them: each figure's statuses and intent as the state holds them (`FigureFacts`). */
  readonly figures?: readonly FigureFacts[];
  /** On the run page of a game whose run is travelled on a map of branching paths: the act's map (`MapFacts`). */
  readonly map?: MapFacts;
  /** The scenes the run plays now, as the state holds them (game.ts `FactsTable.scenes`); absent when none plays. */
  readonly scenes?: readonly SceneFacts[];
  /**
   * On a fight of a game that states it: where each thing the page can name is, as the state holds it (game.ts
   * `FactsTable.where`: `card:<uid>` at "hand", "discard", "board", "car:3"). `screen.installed-card-seen` holds that a
   * card a module stands on its board is drawn there (LN222).
   */
  readonly where?: Readonly<Record<string, string>>;
  /**
   * On the run page of a run on the lead board: what lies ahead in the act (`AheadFacts`, game.ts `RunLayer.ahead`), as
   * the board's view holds it. `screen.map-shows-ahead` holds that each of its days is drawn by name.
   */
  readonly ahead?: AheadFacts;
};

/**
 * What lies ahead of a lead board's day (BRIEF 5.27, the owner's golden rule; core observe.ts `AheadView`, handed over
 * as is): today, the act's last day, and each day to come whose fight the rules fix, the boss's last, each by its kind
 * and the name the run gives its fight.
 */
export type AheadFacts = { readonly day: number; readonly lastDay: number; readonly days: readonly { readonly day: number; readonly kind: string; readonly name: string }[] };

/**
 * A scene the run plays as it comes to a row of its map (core content `MapRules.scenes`), whatever page the step left:
 * its id and every line said in it, in order. The page draws it over itself in a scene panel (`SCENE_OVER`), its
 * pictures and its lines, until the player goes on; `screen.scene-shown` holds that it does.
 */
export type SceneFacts = { readonly id: string; readonly lines: readonly string[] };

/**
 * The name of the panel a scene is drawn in over the page (game.ts `Views.over`), then `:<n>`, its picture drawn now
 * from 1: the body's `data-page-over` says it, so each picture of a scene is a page of its own.
 */
export const SCENE_OVER = "scene";

/**
 * The act's map, where a run is travelled on a map of branching paths, as the game's run layer holds it (game.ts
 * `RunLayer.map`). The owner's golden rule for such a map (BRIEF 5.27): "you can see roughly what's ahead ... normal
 * encounter, elite encounter, shop?, whatever your encounter types are ... and you can see the paths in advance so you
 * can basically plot your way out through the act". The run page draws every stop (`ATTR.stop`, its kind in
 * `ATTR.stopKind`) and every path (`ATTR.path`); `screen.map-shows-ahead` holds that each one ahead is drawn, seen, and
 * says its kind.
 */
export type MapFacts = {
  /** Every stop of the act's map, each by its id and the game's id for its kind ("fight", "elite", "shop"). */
  readonly stops: readonly MapStopFacts[];
  /** Every path, from a stop to the next, by the stops' ids. */
  readonly paths: readonly (readonly [string, string])[];
  /** The game's word for each kind of stop, as a player reads it in the stop's label or tooltip ("Elite fight"). */
  readonly kinds: Readonly<Record<string, string>>;
  /** The stop the player stands at, or null before the act's first: everything reached from it is ahead. */
  readonly at: string | null;
  /** The stops the player may go to next, where the run says (a map open over a fight draws them too). */
  readonly next?: readonly string[];
  /** The stops open once the choice of the stop the player stands at is made, while it waits on that (core `MapView.after`): for a map only looked at. */
  readonly after?: readonly string[];
  /**
   * The roads closed this act (a party across a road; ask only-skating T6-map-shut): each by its two stops, the word
   * drawn across it, and what it means in the game's words, its tooltip. The map draws the mark on the road, and the
   * road as one no route takes. Absent: none.
   */
  readonly shut?: readonly MapShut[];
  /** Who waits at the end of the acts to come that the game tells ahead, nearest first (core `MapView.bosses`). */
  readonly bosses?: readonly { readonly act: number; readonly case: string; readonly name: string }[];
};

/** A road of the map closed (`MapFacts.shut`): its stops, the word drawn across it ("BUST"), and what it means. */
export type MapShut = { readonly from: string; readonly to: string; readonly mark: string; readonly says: string };

/**
 * The kind a stop hidden on purpose shows until it is reached (core content.ts `UNKNOWN_STOP`): the one kind a map may
 * show in place of a stop's own, which `screen.map-shows-ahead` counts and holds the game to hiding on purpose.
 */
export const UNKNOWN_KIND = "unknown";

/**
 * A stop of the act's map. The core's own map (core run/map.ts `MapView`) is one of these as it stands, so a run layer
 * hands it over with no adapter; the parts past `kind` are what the shell's `RunMap` draws where a game gives them.
 */
export type MapStopFacts = {
  readonly id: string;
  readonly kind: string;
  /** Its row from the act's first (0), and its place in the row from the left; absent, it is laid out by its paths. */
  readonly row?: number;
  readonly col?: number;
  /** Taken: the player stood on it. Passed: walked past, its row behind the player. Absent: ahead. */
  readonly been?: "taken" | "passed";
  /** What is behind it, by name, where the game names it. */
  readonly name?: string;
  /** The case of the act's last fight, where the game tells who waits there (core `MapStopView.case`): one name may stand for two fights. */
  readonly case?: string;
  /** What it holds and pays, in the game's words: its tooltip says it with its kind. */
  readonly says?: string;
  /** What a fight there pays, as data (core run/leads.ts `LeadPay`): the harder way's check reads it. */
  readonly pays?: { readonly gold: number; readonly relic: boolean; readonly card: boolean; readonly takes: readonly unknown[] };
  /**
   * What the game's modules pay for a fight there in their own run resource (core mechanic.ts `ModulePay`, the core's
   * `MapStopView.modules`): what it is, how many, and the words the module gives it ("3 bluesilver ore"). The harder
   * way's check counts it as the stop's own pay (ask A1-map-module-pay). Absent: none.
   */
  readonly modules?: readonly { readonly what: string; readonly n: number; readonly words: string }[];
  /**
   * Walked past, it left something a later fight reads (core content `MapRules.passed`: the flag its case sets when its
   * stop is walked past, which a later fight's enemies wait on): what, in the game's words. The map marks the stop as
   * such (`ATTR.stopMark` `left`), so a route is planned knowing what it leaves behind (BRIEF 5.27).
   */
  readonly left?: { readonly says: string };
  /**
   * A later fight here holds what the stops walked past left: how many more there are, and who, in the game's words. The
   * map marks the stop with the count (`ATTR.stopMark` `waits`).
   */
  readonly waits?: { readonly n: number; readonly says: string };
  /**
   * Taken off the map (a stop a lord has lifted; ask only-skating T6-map-shut): drawn as a hole where it stood, never
   * pressed, its tooltip saying what became of it in the game's words. Absent: it stands.
   */
  readonly lifted?: { readonly says: string };
};

/** The tag of a frame whose staging the staging question asks (game.ts `FactsTable.staging`). */
export const STAGING_TAG = "staging";

/**
 * A frame held at a step's moment of action (the HE report, 2026-12-09: frames taken at rest show nobody acting, so the
 * staging question had nothing to read). `moment:<key>`: the shell presses the legal action of that key on the frame's
 * save, then moves the held clock until a figure takes the blow (a hit, a stagger or a guard pose): the actor has
 * stepped in and the target reacts. A frame tagged `staging` should be one of these.
 */
export const MOMENT_TAG = "moment";

/** `motion:<off|light|lively>`: the motion level a frame is drawn at (stage/level.ts), for this frame alone. */
export const MOTION_TAG = "motion";

/**
 * `names:on`: the frame is drawn with Names on (game.ts `Settings.labels`, each glyph's name printed with it), for this
 * frame alone. The facts step records one such frame of each kind of page at each size, which `screen.text-size` reads
 * beside the frames drawn as a player first sees them (the second game's slice, 2026-12-10: a name on a card face was
 * drawn under the floor, and no recorded frame showed it).
 */
export const NAMES_TAG = "names";

/** The poses a figure takes a blow in: what the moment of action waits for. */
export const STRUCK_POSES: readonly string[] = ["hit", "stagger", "guard"];

/** What the stage shows now, for the motion tests (the stage's own `probe`): figures, poses, where each is drawn. */
export type StageProbe = {
  /** Stage time now, in ms. */
  readonly t: number;
  /** Who stands in the light: the figure acting, or null. */
  readonly acting: string | null;
  readonly figures: readonly {
    readonly id: string;
    readonly pose: string;
    /** Where its feet are drawn now, on the canvas, and its lean and turn in radians. */
    readonly x: number;
    readonly y: number;
    readonly skew: number;
    readonly rotation: number;
    /** How far its breath lifts its chest now, in px: idle motion. */
    readonly rise: number;
    readonly flash: boolean;
    readonly alpha: number;
    /** Its box as drawn now, or null until its drawing loads. */
    readonly box: Rect | null;
    /** The move of its own it is in the middle of, and how far through (stage/director.ts `Act`), on a stage that has it. */
    readonly act?: { readonly name: string; readonly at: number };
    /** Where its place is across the canvas now, whatever its own act does there, on a stage that has such acts. */
    readonly place?: number;
  }[];
  /** Whether a move other than the idles is under way. */
  readonly moving: boolean;
  readonly renders: number;
};

/** A cue the stage was given (game.ts `StageCue`), as the page's hooks keep it. */
export type StageCueRecord = {
  readonly beats: readonly { readonly beat: string; readonly who?: string | null; readonly at?: readonly string[]; readonly pose?: string; readonly as?: string }[];
  readonly at: number;
  readonly dur: number;
  readonly snap: boolean;
  readonly replay: number;
};

/** What became of a sound a cue asked for (packages/shell/src/audio/player.ts). */
export type SoundOutcome =
  | "played"
  /** Skipped, or at Instant: a step shown at its end makes no sound. */
  | "snap"
  /** Before the player's first press: no page may start sound before one. */
  | "locked"
  /** Sound is off in the settings, or its bus's volume is 0. */
  | "off"
  /** The table names no such sound, or every take of it drew silence. */
  | "missing"
  /** The same sound started within 40 ms. */
  | "deduped"
  /** Its take was drawn too late to land on its moment. */
  | "late";

/** A sound a cue asked for: by the table's id, which rule named it, its bus, and what became of it. */
export type SoundLog = {
  readonly sound: string;
  readonly from: "event" | "beat" | "page" | "touch" | "far";
  readonly outcome: SoundOutcome;
  readonly bus: "effects" | "ui" | null;
  readonly replay: number;
  readonly seq: number;
  /** How it was played, where it was asked for otherwise than as drawn (game.ts `SoundAsk`). */
  readonly rate?: number;
  readonly gain?: number;
};

/** What the page's sound is doing (`ShellHooks.audio`), read by a test, never by ear. */
export type AudioProbe = {
  /** The page's audio context: "none" until the player's first press. */
  readonly context: "none" | "suspended" | "running" | "closed" | "interrupted";
  /** The bed the page wants now, by the table's id, or null; the first, where it wants several. */
  readonly wants: string | null;
  /** The bed sounding: its id, whether it plays, and why not. The first wanted, where several sound. */
  readonly bed: { readonly id: string; readonly playing: boolean; readonly error: string | null } | null;
  /** Every bed sounding, those on their way out left out. */
  readonly beds: readonly { readonly id: string; readonly playing: boolean; readonly error: string | null }[];
  /** Every sound asked for since the last probe, and what became of it. */
  readonly log: readonly SoundLog[];
  readonly errors: readonly string[];
};

/**
 * `window.__yard` on a shell page opened with `?hooks=1` (with `&frozen=1`, time held until a test moves it). Version 2:
 * the first game's own client keeps version 1. Every hook returns public data only, never the engine's state.
 */
export type ShellHooks = {
  readonly version: 2;
  /** The manifest's id of the game the page draws. */
  readonly gameId: string;
  /** Resolves once the fonts and the first page are drawn and nothing plays. */
  ready(): Promise<void>;
  /** The game's scripted frames (game.ts FrameSource): the graphics loop asks the page, so no game module runs in Node. */
  frames(): readonly FrameRecord[];
  /** Opens a frame's save as a fixture with every cue landed (null: the title, no run); errors are counted from here. */
  loadSave(save: unknown): Promise<void>;
  /**
   * Moves the page to a frame's moment past its save (a drawer open, a cursor, a step held at its moment of action), as
   * its tags say.
   */
  place(tags: readonly string[]): Promise<void>;
  /** Resolves once the fonts, the page's images and the stage's drawings have landed and the frame after them is drawn. */
  settled(): Promise<void>;
  facts(): GamePageFacts;
  legal(): readonly { readonly key: string; readonly name: string }[];
  /** How a player makes a legal action now, by the game's gestures (game.ts `Gestures`), or null when it is not legal. */
  gesture(key: string): Gesture | null;
  /**
   * Each legal action as it would end, taken from here, without taking it: the kind of page it leads to, a fingerprint
   * of what the player would see then (`state`, equal for equal observations), whether it commits (no legal action
   * from there leads back here: a place and a lift undo each other, a card played does not), and how many legal
   * actions there are then. A spec finds by it the action that leads to a page (gfx/input/start.spec.ts).
   */
  ahead(): readonly { readonly key: string; readonly page: PageKind; readonly state: string; readonly commits: boolean; readonly options: number }[];
  /** The fingerprint of what the player sees now (as `ahead`'s `state`), or null with no run. */
  here(): string | null;
  /**
   * What the player may see now, the engine's observation as the page holds it, or null with no run: the whole-game
   * test (loops/whole.ts) holds it equal to a headless copy's after every action.
   */
  observation(): unknown;
  /** How many steps and undos the page's run has taken: a gesture the page took moves it, one it refused does not. */
  revision(): number;
  act(key: string): Promise<{ readonly ok: true } | { readonly ok: false; readonly reason: string }>;
  /**
   * Presses a legal action and returns once it is taken, its replay left to play on the page's clock: on a held clock
   * (`&frozen=1`) each `clock.advance` plays it that far, the same every time, as a step held at its moment of action
   * does (MOMENT_TAG). Held time lapses first, so what the stage keeps of earlier moments is gone.
   */
  press(key: string): Promise<{ readonly ok: true } | { readonly ok: false; readonly reason: string }>;
  idle(): boolean;
  /**
   * Whether every control that moves the game takes a press now: a game may have one settle for a moment after it comes
   * into the open (`GameClient.settleMs`), and a press made sooner goes nowhere, as does the second of two quick presses in
   * one place (ui/click.ts `swallowAgain`). With `at`, a point of the window: whether what is drawn there does, which a
   * card of a hand always does; only so is the place told where a press has just taken a step. Absent on a page of before
   * these rules, and one of the first of them asks of every control.
   */
  pressable?(at?: { readonly x: number; readonly y: number }): boolean;
  /**
   * Where the pointer has to be for what it holds to lie over `to`, both points of the window: a thing is put where its own
   * middle is, not where it was taken (ui/drag.ts). `to` itself with nothing in the air. Absent on a page of before this rule,
   * where the pointer tells the place: a script that drags asks through gfx/holding.ts.
   */
  holding?(to: { readonly x: number; readonly y: number }): { readonly x: number; readonly y: number };
  /** Plays what is playing to its end at once. */
  settle(): Promise<void>;
  setSpeed(speed: "normal" | "fast" | "instant"): void;
  readonly clock: { freeze(): void; advance(ms: number): Promise<void>; release(): void };
  /** Every `[data-region]`'s box. */
  layout(): Readonly<Record<string, Rect>>;
  /** Console errors, uncaught errors, refused folds and art that would not load, since the last `loadSave`. */
  errors(): readonly string[];
  /** What the stage shows now, or null with no stage on the page. */
  stage(): StageProbe | null;
  /**
   * The cues the replay has delivered since the last `loadSave`, as a stage is given them (their beats and their place on
   * the replay's clock, never the game's event; game.ts `StageCue`): a spec holds a stage's moves to them
   * (gfx/input/stage-contract.spec.ts).
   */
  cues(): readonly StageCueRecord[];
  /** What the page's sound is doing, its log drained; null for a game the shell does not hear (no table it can play). */
  audio(): AudioProbe | null;
  /** The game's own hooks (game.ts GameHooks), apart so they never shadow the shell's. */
  readonly game: Readonly<Record<string, unknown>>;
};
