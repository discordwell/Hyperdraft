// The moments of the game worth filming, each with how to reach it and what the hand does in it: the first minute, the
// fight, what a run meets again and again, the rare things. A new one is a row here; `film.ts --look <moment>` prints what
// of the page as it starts its row can name.

import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Point, View } from "./camera.ts";
import type { Box } from "./reading.ts";
import { atBoss, beforeBoss, bossPaid, devilOnFoot, fightAt } from "./states.ts";

/** A place on the page: the middle of the first element drawn for a selector, or of its `nth`, or a share of the way across and down it; or a point. */
export type Place = string | { readonly on: string; readonly at?: readonly [number, number]; readonly nth?: number } | Point;
/** What the hand does. Every length is in the page's own ms. `says`: what the sheet writes under its frame. */
export type Do =
  | { readonly move: Place; readonly ms?: number; readonly says?: string }
  /** Goes there over `ms`, stands `after`, presses and lets go; `button`: the mouse's other one. */
  | { readonly press: Place; readonly ms?: number; readonly after?: number; readonly button?: "right"; readonly says?: string }
  /** Takes hold there and carries it to a place, or by way of several, each reached over `ms` and stood at for `stay`; `keep`: does not let go. */
  | { readonly drag: Place; readonly to: Place | readonly Place[]; readonly ms?: number; readonly stay?: number; readonly keep?: boolean }
  | { readonly key: string }
  | { readonly wait: number }
  /** Until the page is at rest for `still` ms, at most `rest`. */
  | { readonly rest: number; readonly still?: number };

export type Moment = {
  readonly id: string;
  /** What happens, for whoever judges the film. */
  readonly says: string;
  /** The page as it opens, the title standing, a frame of `__yard.frames()` by its id, or a state of a run made here. */
  readonly from: "load" | "title" | { readonly frame: string } | { readonly state: () => GameState };
  /** What is done off camera from there. */
  readonly first?: readonly Do[];
  /** What is filmed. The film goes on until the page is at rest after it, at most `most` ms. */
  readonly acts: readonly Do[];
  readonly most?: number;
  /** Frames of the page as it stands before the hand does anything: 4 unless said. */
  readonly lead?: number;
  /** The part of the page it is about, laid out closer by itself: in the page's own pixels. */
  readonly near?: Box;
  readonly view?: View;
  readonly speed?: "normal" | "fast";
  /** The seed of a run begun from the title. */
  readonly seed?: number;
};

// ---- places
const control = (c: string): string => `[data-control="${c}"]`;
const act = (key: string, nth = 0): Place => ({ on: `[data-action-key^="${key}"]`, nth });
/** A card of the hand by its place in it, held a little above its middle, where no word of it is. */
const card = (nth: number): Place => ({ on: '[data-zone="hand"] [data-card-uid]', nth, at: [0.5, 0.4] });
const foe = (nth: number): Place => ({ on: '[data-drop^="e"]', nth });
const carriage = (n: number): string => `[data-drop="flatcar:${n}"]`;
const GRIP: Place = { on: "[data-lever-grip]", at: [0.2, 0.5] };
const END = control("end-turn");
const ON = control("scene-continue");
/** Ground under the locomotive, where no card can be dropped but one that needs no foe. */
const NOWHERE: Point = { x: 330, y: 560 };

// ---- parts of the page
const HAND: Box = { x: 350, y: 560, w: 980, h: 374 };
const LEVER: Box = { x: 1420, y: 620, w: 308, h: 314 };
const TRAIN: Box = { x: 160, y: 120, w: 1200, h: 330 };

// ---- fights
/** Two dogs beside the train, a plain hand. */
const dogs = (cars: Parameters<typeof fightAt>[0]["cars"], o: Partial<Parameters<typeof fightAt>[0]> = {}) => (): GameState =>
  fightAt({ fight: "a1_heelers", hand: ["headbutt", "headbutt", "brace", "steam_hammer", "coal_shovel"], ...(cars === undefined ? {} : { cars }), ...o });
/** The Yard Bull, who hits Daisy for 11 on Hard and less on Regular. */
const bull = (o: Partial<Parameters<typeof fightAt>[0]> = {}) => (): GameState => fightAt({ fight: "a1_gate", hand: ["headbutt", "brace", "brace"], ...o });

// ---- the way in
const NEW_RUN: readonly Do[] = [{ press: control("new-run") }, { rest: 4000 }];
const START: readonly Do[] = [...NEW_RUN, { press: control("start") }, { rest: 6000 }];
/** The opening with so many of its pages turned. */
const turned = (n: number): readonly Do[] => [...START, ...Array.from({ length: n }, (): readonly Do[] => [{ press: control("intro-continue") }, { rest: 5000 }]).flat()];
/** Buck's scene, two pages and then his cards, with so many of them gone on from. */
const buck = (n: number): readonly Do[] => [...turned(4), ...Array.from({ length: n }, (): readonly Do[] => [{ press: ON }, { rest: 5000 }]).flat()];
const TURN_PAGE: Do = { press: control("intro-continue") };

const FIRST_MINUTE: readonly Moment[] = [
  { id: "title-stands", says: "The game is opened and its title stands", from: "load", acts: [], lead: 30 },
  { id: "new-run", says: "NEW RUN is pressed on the title", from: "title", acts: [{ press: control("new-run") }] },
  { id: "difficulty", says: "Hard is chosen, then Regular again", from: "title", first: NEW_RUN, acts: [{ press: '[data-setting="difficulty-hard"]' }, { wait: 500 }, { press: '[data-setting="difficulty-regular"]' }] },
  { id: "opening-1", says: "START is pressed and the first page of the opening comes", from: "title", first: NEW_RUN, acts: [{ press: control("start") }] },
  { id: "opening-2", says: "The opening's first page is turned to the second", from: "title", first: turned(0), acts: [TURN_PAGE] },
  { id: "opening-3", says: "The opening's second page is turned to the third", from: "title", first: turned(1), acts: [TURN_PAGE] },
  { id: "opening-4", says: "The opening's third page is turned to the last", from: "title", first: turned(2), acts: [TURN_PAGE] },
  { id: "buck-comes", says: "The opening is left, and Buck's scene stands behind it", from: "title", first: turned(3), acts: [TURN_PAGE] },
  { id: "buck-cards", says: "The last page of Buck's scene is gone on from, and he holds out three cards", from: "title", first: buck(1), acts: [{ press: ON }] },
  { id: "buck-card-taken", says: "One of Buck's three cards is taken, and the run's first fight opens and deals its hand", from: "title", first: buck(2), acts: [{ press: act("mech:train:buck:", 0) }], most: 12000 },
];

const FIGHT: readonly Moment[] = [
  { id: "fight-opens", says: "A stop with a fight is pressed on the chart: she travels, the fight opens and the hand is dealt", from: { frame: "run-travel" }, acts: [{ press: '[data-stop="2b"]' }], most: 12000 },
  {
    id: "along-the-hand",
    says: "The pointer comes onto the first card of the hand, stands, goes along the hand to the last and off it",
    from: { state: dogs(["brace"]) },
    near: HAND,
    acts: [{ move: card(0), says: "comes onto the first card" }, { wait: 500 }, { move: card(4), ms: 900, says: "goes along the hand" }, { wait: 300 }, { move: { x: 900, y: 600 }, says: "goes off it" }],
  },
  { id: "card-let-go", says: "A Headbutt is dragged out over nothing and let go", near: HAND, from: { state: dogs(["brace"]) }, acts: [{ drag: card(0), to: NOWHERE, stay: 200 }] },
  { id: "card-on-foe", says: "A Headbutt is dragged onto the nearer dog and hits it", from: { state: dogs(["brace"]) }, acts: [{ drag: card(0), to: foe(0), stay: 200 }] },
  { id: "block-gained", says: "A Brace is played: Daisy gains Block", from: { state: dogs(["brace"]) }, acts: [{ drag: card(2), to: { x: 640, y: 560 }, stay: 200 }] },
  { id: "card-laid", says: "A Headbutt is laid on the first empty carriage", near: TRAIN, from: { state: dogs(["brace"]) }, acts: [{ drag: card(0), to: carriage(2), stay: 200 }] },
  { id: "undo", says: "A card laid is taken back by UNDO", near: TRAIN, from: { state: dogs(["brace"]) }, first: [{ drag: card(0), to: carriage(2) }, { rest: 4000 }], acts: [{ press: control("undo") }] },
  { id: "lever-in-hand", says: "The lever is taken by its handle, moved over HIGHBALL to WIDE OPEN and back out over the field, and let go: nothing is pulled", near: LEVER, from: { state: dogs(["brace", "headbutt"]) }, acts: [{ drag: GRIP, to: [control("highball"), control("wide-open"), { x: 1180, y: 600 }], ms: 500, stay: 250 }] },
  { id: "carriage-couples", says: "END TURN with a card laid on an empty train: it couples and activates, the foes act, the hand is dealt", near: TRAIN, from: { state: dogs([]) }, first: [{ drag: card(0), to: carriage(1) }, { rest: 4000 }], acts: [{ press: END }], most: 15000 },
  { id: "turn-ends-one", says: "END TURN with one carriage", from: { state: dogs(["headbutt"]) }, acts: [{ press: END }], most: 15000 },
  { id: "turn-ends-three", says: "END TURN with three carriages", near: TRAIN, from: { state: dogs(["headbutt", "brace", "coal_shovel"]) }, acts: [{ press: END }], most: 15000 },
  { id: "turn-ends-six", says: "END TURN with six carriages", from: { state: () => fightAt({ fight: "a2_gang", hand: ["headbutt", "brace", "brace"], cars: ["cowhand", "coal_shovel", "steam_hammer", "buckshot", "brace", "headbutt"], flatcars: 8 }) }, acts: [{ press: END }], most: 18000 },
  { id: "highball", says: "HIGHBALL with three carriages: the train activates once more, then the foes act", near: TRAIN, from: { state: dogs(["headbutt", "brace", "coal_shovel"]) }, acts: [{ press: control("highball") }], most: 18000 },
  { id: "wide-open", says: "WIDE OPEN with three carriages: the train is set alight and activates twice, then the foes act", near: TRAIN, from: { state: dogs(["headbutt", "brace", "coal_shovel"], { foes: [90, 90] }) }, acts: [{ press: control("wide-open") }], most: 20000 },
  { id: "train-burns-up", says: "The turn after WIDE OPEN ends: the carriages alight activate twice more and burn up", near: TRAIN, from: { state: dogs(["headbutt", "brace", "coal_shovel"], { foes: [90, 90] }) }, first: [{ press: control("wide-open") }, { rest: 20000 }], acts: [{ press: END }], most: 20000 },
  { id: "blow-on-her", says: "END TURN with no carriage and no Block: the Yard Bull hits Daisy", from: { state: bull() }, acts: [{ press: END }], most: 12000 },
  { id: "blow-on-block", says: "END TURN behind 20 Block: the Yard Bull's blow is held", from: { state: bull({ block: 20 }) }, acts: [{ press: END }], most: 12000 },
  { id: "blow-on-carriage", says: "END TURN as a dog means to bite the back carriage", from: { state: dogs(["brace", "headbutt"], { until: { foe: 0, means: "Nip the Heels" } }) }, acts: [{ press: END }], most: 15000 },
  { id: "foe-strengthens", says: "END TURN as a Gandy Dancer means to make every foe stronger", from: { state: () => fightAt({ fight: "a1_gap", hand: ["headbutt", "brace"], until: { foe: 0, means: "Pick Up the Tempo" } }) }, acts: [{ press: END }], most: 12000 },
  { id: "foe-boards", says: "END TURN as a Rustler means to jump onto a carriage", from: { state: () => fightAt({ fight: "a1_rustlers", hand: ["headbutt", "brace"], cars: ["brace", "headbutt"] }) }, acts: [{ press: END }], most: 15000 },
  { id: "foe-falls", says: "A Headbutt fells one dog of two", from: { state: dogs(["brace"], { foes: [4, null] }) }, acts: [{ drag: card(0), to: foe(0), stay: 200 }], most: 9000 },
  { id: "last-foe-falls", says: "A Headbutt fells the last foe: the fight ends and the page turns to the reward", from: { state: bull({ foes: [4] }) }, acts: [{ drag: card(0), to: foe(0), stay: 200 }], most: 12000 },
  { id: "train-ends-fight", says: "END TURN: the train's pass fells the last foe, and the page turns to the reward", from: { state: bull({ cars: ["headbutt", "headbutt", "coal_shovel"], foes: [3] }) }, acts: [{ press: END }], most: 15000 },
];

const AGAIN_AND_AGAIN: readonly Moment[] = [
  { id: "reward-card", says: "The pointer goes over the three cards of a reward, one is taken, and the chart comes back", from: { frame: "reward" }, acts: [{ move: act("takeCard:", 0) }, { wait: 400 }, { move: act("takeCard:", 2), ms: 600 }, { wait: 300 }, { press: act("takeCard:", 1) }] },
  { id: "reward-fitting", says: "A fitting is taken from a hard fight's three", from: { frame: "reward-relic" }, acts: [{ press: act("takeRelic:", 1) }] },
  { id: "stop-looked-at", says: "The pointer rests on a stop of the chart ahead, then on another", from: { frame: "run-travel" }, acts: [{ move: '[data-stop="2a"]' }, { wait: 500 }, { move: '[data-stop="2b"]' }, { wait: 500 }] },
  { id: "stop-unknown", says: "An Unknown is pressed on the chart: she travels, and what waits there comes", from: { frame: "run-travel" }, acts: [{ press: '[data-stop="2a"]' }], most: 12000 },
  { id: "unknown-answered", says: "What an Unknown asks is answered by its first way", from: { frame: "run-unknown" }, acts: [{ press: act("mech:train:road:", 0) }] },
  { id: "pick-up", says: "A rider is picked up of two", from: { frame: "run-pickup" }, acts: [{ press: act("mech:train:road:", 0) }] },
  { id: "wreck", says: "The fitting of a Wreck is taken", from: { frame: "run-wreck" }, acts: [{ press: act("mech:train:road:loose") }] },
  { id: "shop-buys", says: "The pointer rests on a card of the shop, and it is bought", from: { frame: "shop" }, acts: [{ move: act("buyCard:", 1) }, { wait: 400 }, { press: act("buyCard:", 1) }] },
  { id: "shop-removes", says: "REMOVE A CARD is pressed at the shop, a card of the deck is picked, and it is taken", from: { frame: "shop" }, acts: [{ press: control("take-out-open") }, { rest: 3000 }, { press: { on: '[data-control^="pick-out"]', nth: 0 } }, { rest: 3000 }, { press: { on: '[data-region="take-out"] [data-action-key^="removeCard"]' } }] },
  { id: "water-heals", says: "WATER TOWER is pressed at the Water: she heals", from: { frame: "run-offDuty" }, acts: [{ press: act("offDuty:rest") }] },
  { id: "shed-upgrades", says: "ENGINE SHED is pressed at the Water, and a card of the deck is upgraded", from: { frame: "run-offDuty" }, acts: [{ press: act("offDuty:study") }, { rest: 3000 }, { press: act("upgrade:", 4) }] },
  { id: "deck-opened", says: "The deck is opened from the bar, and shut", from: { frame: "run-travel" }, acts: [{ press: control("deck") }, { rest: 3000 }, { press: control("drawer-close") }] },
  { id: "wiki-from-term", says: "The pointer rests on a word marked on a card of the hand, its tip comes, a right-click there keeps the card's own open in its place, and WIKI is pressed", from: { state: dogs(["brace"]) }, acts: [{ move: '[data-zone="hand"] [data-term="block"]' }, { wait: 600 }, { press: '[data-zone="hand"] [data-term="block"]', button: "right", says: "right-clicks" }, { wait: 400 }, { press: "[data-tip-wiki]" }] },
  { id: "settings", says: "The settings are opened in a fight, and shut", from: { state: dogs(["brace"]) }, acts: [{ press: control("settings") }, { rest: 3000 }, { press: control("drawer-close") }] },
];

const RARE: readonly Moment[] = [
  { id: "hangman-hooks", says: "END TURN as the Hangman's Hook Car means to take the back carriage", from: { state: () => atBoss(1, { hand: ["headbutt", "brace"], cars: ["brace", "headbutt", "coal_shovel"] }) }, acts: [{ press: END }], most: 18000 },
  { id: "boss-opens", says: "The last stop of Act 1 is pressed: she travels, and the Hangman Express comes", from: { state: () => beforeBoss(1) }, acts: [{ press: '[data-stop-state="open"]' }], most: 15000 },
  { id: "boss-falls", says: "A Headbutt fells the Hangman Express: the fight ends and the page turns to the reward", from: { state: () => atBoss(1, { hand: ["headbutt", "brace"], cars: ["brace"], foes: [4, null] }) }, acts: [{ drag: card(0), to: foe(0), stay: 200 }], most: 15000 },
  { id: "act-ends", says: "The last thing a boss pays is taken, and Act 1's closing picture comes", from: { state: () => bossPaid(1) }, acts: [{ press: act("takeCard:", 0) }], most: 9000 },
  { id: "next-act", says: "The last picture between the acts is gone on from, and Act 2's chart comes", from: { frame: "seam-1-5" }, acts: [{ press: ON }], most: 9000 },
  { id: "defeat", says: "END TURN with 3 health left: the Yard Bull's blow ends the run", from: { state: bull({ health: 3 }) }, acts: [{ press: END }], most: 15000 },
  { id: "devil-on-foot", says: "A Headbutt fells the Devil on his horse, and he comes back on foot", from: { state: () => atBoss(3, { hand: ["headbutt", "brace"], cars: ["brace"], foes: [4] }) }, acts: [{ drag: card(0), to: foe(0), stay: 200 }], most: 18000 },
  { id: "run-won", says: "A Headbutt fells the Devil on foot: the run is won and its ending comes", from: { state: () => devilOnFoot({ hand: ["headbutt", "brace"], cars: ["brace"], foes: [4] }) }, acts: [{ drag: card(0), to: foe(0), stay: 200 }], most: 18000 },
  { id: "ending-pages", says: "The ending's pictures are gone on from, to its last page", from: { frame: "ending-won" }, acts: [{ press: ON }, { rest: 5000 }, { press: ON }] },
];

/** The blows once more at Fast, where each must still have its wind-up, its contact and what comes of it. */
const FAST: readonly Moment[] = [...FIGHT, ...RARE].filter((m) => ["card-on-foe", "turn-ends-three", "blow-on-her", "last-foe-falls"].includes(m.id)).map((m) => ({ ...m, id: `${m.id}-fast`, says: `${m.says}, at Fast`, speed: "fast" }));

const PHONE: readonly Moment[] = [
  { id: "phone-card-read", says: "On a phone a card of the hand is tapped, to be read", from: { state: dogs(["brace"]) }, view: "phone", acts: [{ press: card(0) }] },
  { id: "phone-card-on-foe", says: "On a phone a Headbutt is dragged onto the nearer dog and hits it", from: { state: dogs(["brace"]) }, view: "phone", acts: [{ drag: card(0), to: foe(0), stay: 200 }] },
  { id: "phone-turn-ends", says: "On a phone END TURN with three carriages", from: { state: dogs(["headbutt", "brace", "coal_shovel"]) }, view: "phone", acts: [{ press: END }], most: 15000 },
];

const K: readonly Moment[] = [
  { id: "k-milk", says: "END TURN as the Milk Train strikes Daisy", from: { state: () => fightAt({ fight: "a1_crossing", hand: ["headbutt", "brace"], cars: ["brace"], until: { foe: 0, means: "Skim" } }) }, acts: [{ press: END }], most: 12000 },
  { id: "k-slag", says: "END TURN as two Slag Ladles pour", from: { state: () => fightAt({ fight: "a2_slag", hand: ["headbutt", "brace"], cars: ["brace", "headbutt"], until: { foe: 0, means: "Splash" } }) }, acts: [{ press: END }], most: 14000 },
  { id: "k-table", says: "END TURN as the Turntable strikes", from: { state: () => fightAt({ fight: "a2_table", hand: ["headbutt", "brace"], cars: ["brace", "headbutt"] }) }, acts: [{ press: END }], most: 14000 },
  { id: "k-swing", says: "END TURN as the Hook Car swings at the cab", from: { state: () => fightAt({ fight: "a1_hangman", hand: ["headbutt", "brace"], cars: ["brace", "headbutt"], until: { foe: 1, means: "Swing at the Cab" } }) }, acts: [{ press: END }], most: 16000 },
  { id: "k-tempo-fast", says: "END TURN as a Gandy Dancer makes every foe stronger, at Fast", from: { state: () => fightAt({ fight: "a1_gap", hand: ["headbutt", "brace"], until: { foe: 0, means: "Pick Up the Tempo" } }) }, acts: [{ press: END }], most: 12000, speed: "fast" },
  { id: "k-hooks-fast", says: "END TURN as the Hook Car takes the back carriage, at Fast", from: { state: () => atBoss(1, { hand: ["headbutt", "brace"], cars: ["brace", "headbutt", "coal_shovel"] }) }, acts: [{ press: END }], most: 18000, speed: "fast" },
  { id: "k-carriage", says: "END TURN as a dog bites off the back carriage", from: { state: dogs(["brace", "headbutt"], { until: { foe: 0, means: "Nip the Heels" } }) }, acts: [{ press: END }], most: 15000 },
  { id: "k-phone-tempo", says: "On a phone END TURN as a Gandy Dancer makes every foe stronger", from: { state: () => fightAt({ fight: "a1_gap", hand: ["headbutt", "brace"], until: { foe: 0, means: "Pick Up the Tempo" } }) }, view: "phone", acts: [{ press: END }], most: 12000 },
  { id: "k-phone-bull", says: "On a phone the Yard Bull hits Daisy", from: { state: bull() }, view: "phone", acts: [{ press: END }], most: 12000 },
  { id: "k-phone-boss", says: "On a phone the Hangman and his Hook Car act", from: { state: () => atBoss(1, { hand: ["headbutt", "brace"], cars: ["brace", "headbutt", "coal_shovel"] }) }, view: "phone", acts: [{ press: END }], most: 18000 },
  { id: "k-falls-fast", says: "A Headbutt fells one dog of two, at Fast", from: { state: dogs(["brace"], { foes: [4, null] }) }, acts: [{ drag: card(0), to: foe(0), stay: 200 }], most: 9000, speed: "fast" },
];

const OWN: readonly Moment[] = [
  { id: "w-heavy", says: "A Steam Hammer with 5 Heat is dragged onto the nearer dog: 25", from: { state: dogs(["brace"], { heat: 5, foes: [32, 32] }) }, acts: [{ drag: card(3), to: foe(0), stay: 200 }], most: 9000 },
  { id: "w-sight", says: "The far dog is pressed: the sight goes to it", from: { state: dogs(["headbutt", "brace"]) }, acts: [{ press: control("aim-sight") }], most: 4000 },
  { id: "w-cannot-pay", says: "A card that cannot be paid for is dragged onto a dog", from: { state: dogs(["brace"], { energy: 0 }) }, acts: [{ drag: card(0), to: foe(0), stay: 300 }], most: 4000 },
  { id: "w-six-high", says: "HIGHBALL with six carriages", from: { state: () => fightAt({ fight: "a2_gang", hand: ["headbutt", "brace", "brace"], cars: ["cowhand", "coal_shovel", "steam_hammer", "buckshot", "brace", "headbutt"], flatcars: 8 }) }, acts: [{ press: control("highball") }], most: 22000 },
  { id: "b-fells", says: "A Steam Hammer with 5 Heat fells the nearer dog", from: { state: dogs(["brace"], { heat: 5, foes: [20, 32] }) }, acts: [{ drag: card(3), to: foe(0), stay: 200 }], most: 9000 },
  { id: "b-part", says: "END TURN behind 4 Block: the Yard Bull's blow is held in part", from: { state: bull({ block: 4 }) }, acts: [{ press: END }], most: 12000 },
  { id: "b-held", says: "END TURN behind 28 Block: the Yard Bull's blow is held", from: { state: bull({ block: 28 }) }, acts: [{ press: END }], most: 12000 },
  { id: "b-all", says: "END TURN with a Scalding Jet and Heat: both dogs are struck", from: { state: dogs(["scalding_jet", "headbutt"], { heat: 8 }) }, acts: [{ press: END }], most: 15000 },
  { id: "b-one-fast", says: "END TURN with one carriage, at Fast", from: { state: dogs(["headbutt"]) }, acts: [{ press: END }], most: 15000, speed: "fast" },
  { id: "b-six-fast", says: "END TURN with six carriages, at Fast", from: { state: () => fightAt({ fight: "a2_gang", hand: ["headbutt", "brace", "brace"], cars: ["cowhand", "coal_shovel", "steam_hammer", "buckshot", "brace", "headbutt"], flatcars: 8 }) }, acts: [{ press: END }], most: 18000, speed: "fast" },
  { id: "b-high-fast", says: "HIGHBALL with three carriages, at Fast", from: { state: dogs(["headbutt", "brace", "coal_shovel"]) }, acts: [{ press: control("highball") }], most: 18000, speed: "fast" },
  { id: "b-buckshot", says: "END TURN with a Buckshot", from: { state: dogs(["buckshot"]) }, acts: [{ press: END }], most: 15000 },
];

const L: readonly Moment[] = [
  { id: "l-17", says: "A Steam Hammer with 3 Heat on a dog", from: { state: dogs(["brace"], { heat: 3, foes: [90, 32] }) }, acts: [{ drag: card(3), to: foe(0), stay: 200 }], most: 9000 },
  { id: "l-60", says: "A Steam Hammer with 12 Heat on a dog", from: { state: dogs(["brace"], { heat: 12, foes: [90, 32] }) }, acts: [{ drag: card(3), to: foe(0), stay: 200 }], most: 9000 },
  { id: "l-devil", says: "END TURN before the Devil on his horse", from: { state: () => atBoss(3, { hand: ["headbutt", "brace"], cars: ["brace", "headbutt"] }) }, acts: [{ press: END }], most: 16000 },
  { id: "l-devil-fast", says: "The same at Fast", from: { state: () => atBoss(3, { hand: ["headbutt", "brace"], cars: ["brace", "headbutt"] }) }, acts: [{ press: END }], most: 16000, speed: "fast" },
  { id: "l-low", says: "She has 15 health: nothing for 9 s, then HIGHBALL", from: { state: dogs(["headbutt", "brace"], { health: 15 }) }, acts: [{ wait: 9000 }, { press: control("highball") }], most: 26000 },
  { id: "l-still", says: "A fight untouched for 12 s", from: { state: dogs(["headbutt", "brace"]) }, acts: [{ wait: 12000 }], most: 16000 },
  { id: "l-boss-early", says: "The boss's coming, a press 1.5 s into it", from: { state: () => beforeBoss(1) }, acts: [{ press: '[data-stop-state="open"]' }, { wait: 3500 }, { press: NOWHERE }], most: 16000 },
];

export const MOMENTS: readonly Moment[] = [...L, ...K, ...OWN, ...FIRST_MINUTE, ...FIGHT, ...AGAIN_AND_AGAIN, ...RARE, ...FAST, ...PHONE];
