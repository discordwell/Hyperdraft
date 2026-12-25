// Last Train's glyphs (packages/shell/src/game.ts `GlyphSet`; shape.tsx `GLYPHS` names every one): each an SVG body in
// a 24-unit box in the current colour, with its name for a tooltip and label mode; her card alone has its own paint.
// Intents, statuses, the run bar, the train's counts and the chart's stops draw from it (the early slice's art unit,
// 2026-12-14). Drawn as the railway's own signs where the thing is the railway's (a water tower, an engine shed, a
// semaphore for the way on), and plain where it is the fight's (a hit, Block). Each title is the game's own word, short
// enough to read in label mode; a foe's signs take theirs from foe-signs.ts.

import type { GlyphSet } from "../../../packages/shell/src/game.ts";
import { UNREAD_GLYPH } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { SIGN_SAYS } from "./foe-signs.ts";
import type { GlyphName } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { CLOPPER_SIGN } from "./station-cuts.ts";

const fill = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const line = (d: string, w = 2.2): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x: number, y: number, r: number): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
const ring = (x: number, y: number, r: number, w = 2.2): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;

/**
 * Her blue Clopper card: money has this one sign wherever it is said (the owner, 2026-12-23), before what she has
 * (clopper.tsx `Purse`), what a thing costs, what one pays and what a foe takes. It alone is in its own paint, in a plum
 * edge that holds it on any ground.
 */
const herCard = (x: number, y: number, k: number): string => `<g transform="translate(${x} ${y}) scale(${k})">${CLOPPER_SIGN.of}<rect x="1.2" y="1.2" width="45.6" height="27.6" rx="3.6" fill="none" stroke="${INK.plumDeep}" stroke-width="2.4"/></g>`;

/** A small flatcar on its two trucks, the base the train's glyphs stand on. */
const FLATCAR = `${line("M2 15h20")}${dot(7, 18.5, 2)}${dot(17, 18.5, 2)}`;

/** A sword, point up: a blow, wherever one is told. */
const SWORD = "M21.6 2.4L20.9 7 10.8 17.1 6.9 13.2 17 3.1ZM5.1 11.3L12.7 18.9 10.8 20.8 3.2 13.2ZM5.5 16.1L7.9 18.5 4 22.4 1.6 20Z";

/** A cow's skull: what falls. */
const SKULL = `${fill("M7 6.5C9 5 15 5 17 6.5c1.2 1 1.6 3 1 5l-1.6 3.2-.9 4.8c-.2 1-6.8 1-7 0l-.9-4.8L6 11.5c-.6-2-.2-4 1-5Z")}${line("M6.6 7.5C4 7.5 2 6 1.8 3M17.4 7.5C20 7.5 22 6 22.2 3", 2.4)}<circle cx="9.3" cy="11" r="1.7" fill="var(--plate)"/><circle cx="14.7" cy="11" r="1.7" fill="var(--plate)"/><path d="M10.6 17.4h.1M13.3 17.4h.1" stroke="var(--plate)" stroke-width="1.6" stroke-linecap="round"/>`;

/**
 * The glyphs the shell draws by its own names: a foe's intent unread (`UNREAD_GLYPH`), which this game's foes show
 * while they are in the smoke (mechanics/train/foes.ts `smoked`). Without it the shell prints a question mark.
 */
export const SHELL_GLYPHS: readonly string[] = [UNREAD_GLYPH];

export const glyphs: GlyphSet & { readonly [N in GlyphName]: { readonly svg: string; readonly title: string } } = {
  // ---- the run bar and the piles ----
  health: { svg: fill("M12 21C5 15 2 11 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 11 19 15 12 21Z"), title: "Health" },
  gold: { svg: herCard(0, 4.5, 0.5), title: "Money" },
  deck: { svg: line("M6 4h11v16H6zM9 2h11v16"), title: "Deck" },
  // A fitting: a hex nut on its bolt.
  relic: { svg: `${line("M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5Z")}${ring(12, 12, 3.4)}`, title: "Fitting" },
  // Energy is the boiler's pressure (packet section 5): a gauge with its needle up.
  energy: { svg: `${ring(12, 13, 8.5)}${line("M12 13l4.5-5.5")}${dot(12, 13, 1.8)}${line("M7 4.5l-1.5-2M17 4.5l1.5-2", 1.8)}`, title: "Energy" },
  /** A card that comes to the hand undrawn: a fan of three, as they are held. */
  hand: { svg: `<path d="M.7 8L5.2 5.6L6.6 19.8ZM7.3 4.6L12.8 4L8.8 18ZM15 4L23 6.4L19.3 19.4L11.2 17Z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>`, title: "Hand" },
  draw: { svg: line("M5 5h10v14H5zM19 9v10M17 17l2 2 2-2"), title: "Draw pile" },
  discard: { svg: line("M9 5h10v14H9zM5 9v10M3 11l2-2 2 2"), title: "Discard pile" },

  // ---- the train's counts and acts ----
  // Heat: a flame, small and hot (packet section 1: fire is small, lemon-white).
  heat: { svg: fill("M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.4-5.2C9.6 10 10.6 11 11.6 11 11.2 8 11 5 12 2Z"), title: "Heat" },
  // Drag: a brake shoe biting a wheel.
  drag: { svg: `${ring(12, 14, 6.5)}${dot(12, 14, 1.8)}${fill("M3 4h7l-1.2 5H4.2Z")}${line("M6.5 9l1.5 2.5")}`, title: "Drag" },
  // A Cinder: a clinker lump with an ember in it.
  cinder: { svg: `${fill("M5 16l2-6 5-3 6 2 2 6-4 4H8Z")}<path d="M11 13.5l2-1.5 1.5 1.8-1.8 1.4Z" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.55"/>`, title: "Cinder" },
  // The cows aboard: one's head, its ears out.
  cows: { svg: fill("M7.2 7.6C5.2 8.6 2.6 8 1.4 5.6 3.6 4.6 5.4 4.8 6.6 5.8 6 4.6 6.2 3 7.2 2 7.6 3.6 8.6 4.4 9.8 4.6h4.4c1.2-.2 2.2-1 2.6-2.6 1 1 1.2 2.6.6 3.8 1.2-1 3-1.2 5.2-.2-1.2 2.4-3.8 3-5.8 2l-.6 6.6c1 .8 1.6 2 1.6 3.3 0 2.6-2.4 4.5-5.8 4.5s-5.8-1.9-5.8-4.5c0-1.3.6-2.5 1.6-3.3ZM10 16.4a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM14 16.4a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z").replace("/>", ' fill-rule="evenodd"/>'), title: "Cows aboard" },
  flatcar: { svg: `${FLATCAR}${line("M4 15v-3M20 15v-3", 1.8)}`, title: "Carriage" },
  // Couple: two knuckles locked.
  couple: { svg: line("M2 12h6.5a2.5 2.5 0 0 1 0 5H6M22 12h-6.5a2.5 2.5 0 0 0 0-5H18M8.5 12h7"), title: "Couple" },
  // END TURN is the engine's whistle (L61): its bell and its cord.
  whistle: { svg: `${fill("M9 3h6v2h-1v9.5c2 .8 3 2.2 3 4H7c0-1.8 1-3.2 3-4V5H9Z")}${line("M12 18.5v3", 1.8)}${line("M17 7c2 1 3 2.5 3 4.5", 1.6)}`, title: "Whistle" },
  // A highball: the signal ball run up the mast, full speed ahead.
  highball: { svg: `${line("M8 22V3M5 22h6")}${dot(14.5, 6.5, 4)}${line("M8 6.5h2.5")}`, title: "Highball" },
  // A car fires: a burst.
  fire: { svg: fill("M12 1.5l2.2 6.1 6.4-1.9-3.9 5.3 5.5 3.6-6.6.5.9 6.5L12 16.7l-4.5 4.9.9-6.5-6.6-.5 5.5-3.6-3.9-5.3 6.4 1.9Z"), title: "Fires" },

  // ---- intents and statuses ----
  hit: { svg: fill(SWORD), title: "Hit" },
  // A hit on a car: the same sword, point down over a flatcar (T7 r2 first-timer 1: a hit that takes a car looked the same
  // as one on Daisy).
  "car-hit": { svg: `${FLATCAR}<g transform="translate(2.6 14.6) scale(.62 -.62)">${fill(SWORD)}</g>`, title: SIGN_SAYS["car-hit"].title },
  guard: { svg: fill("M12 2L21 5.5V12c0 5-4 9-9 10C7 21 3 17 3 12V5.5Z"), title: "Block" },
  grit: { svg: fill("M7 21v-4.5L4 13V8.5l3-1.5V4.5a1.5 1.5 0 0 1 3 0V7h1V3.5a1.5 1.5 0 0 1 3 0V7h1V4.5a1.5 1.5 0 0 1 3 0V7h.5a1.5 1.5 0 0 1 1.5 1.5V13l-3 3.5V21Z"), title: "Strength" },
  // Flagged: a signal flag on its stick, hung over the foe to hit (the shell names it by the status's id).
  exposed: { svg: `${line("M6 22V3")}${fill("M7.5 4h12.5l-3.5 4.5L20 13H7.5Z")}`, title: "Flagged" },
  arrive: { svg: line("M21 12H8M13 6l-6 6 6 6M3 4v16"), title: SIGN_SAYS.arrive.title },
  // Left behind: the train never stops, so a beaten foe falls away to the right.
  flee: { svg: line("M3 12h13M11 6l6 6-6 6M21 4v16"), title: "Left behind" },
  // Rattled (core's own key for it): a thing shaking on the spot.
  shaken: { svg: `${dot(12, 12, 3.8)}${line("M6 4L3.5 8 6 12l-2.5 4L6 20M18 4l2.5 4L18 12l2.5 4L18 20")}`, title: "Rattled" },
  act: { svg: `<circle cx="12" cy="12" r="3" fill="currentColor"/>${line("M12 3v3M12 18v3M3 12h3M18 12h3")}`, title: "Acts" },
  // Boards: a boot up on a car's deck.
  board: { svg: `${FLATCAR}${fill("M9 4h4v6h4.5a1.5 1.5 0 0 1 0 3H9Z")}`, title: SIGN_SAYS.board.title },
  // Hook: the Hangman's hook on a chain.
  hook: { svg: line("M12 2v4M12 6a1.5 1.5 0 1 1 0 .01M12 9v6a4 4 0 0 1-8 0v-1.5M4 13.5l2.5 1.5"), title: SIGN_SAYS.hook.title },
  // Destroys the hardest hitter: a rope pulling a car off its line.
  pull: { svg: `${FLATCAR}${line("M12 12V5l7-2M16 3.5l3-.5-.8 2.8")}`, title: SIGN_SAYS.pull.title },
  // Bets on your damage: a poker chip, its rim notched.
  bet: { svg: `${ring(12, 12, 9, 3)}${line("M12 1.8v4.4M12 17.8v4.4M1.8 12h4.4M17.8 12h4.4M4.8 4.8l3.1 3.1M16.1 16.1l3.1 3.1M4.8 19.2l3.1-3.1M16.1 7.9l3.1-3.1", 2.6)}${dot(12, 12, 2.6)}`, title: SIGN_SAYS.bet.title },
  // Bets on your Block: the same chip, a shield in it.
  "bet-block": { svg: `${ring(12, 12, 10.2, 2)}${line("M12 1.2v2.2M12 20.6v2.2M1.2 12h2.2M20.6 12h2.2M4.4 4.4L6 6M18 18l1.6 1.6M4.4 19.6L6 18M18 6l1.6-1.6", 2.6)}${fill("M12 5.4L17.6 7.6V11.8c0 3.2-2.5 5.6-5.6 6.4-3.1-.8-5.6-3.2-5.6-6.4V7.6Z")}`, title: SIGN_SAYS["bet-block"].title },
  // Drinks what you leave: a corked medicine bottle, its label on it.
  bottle: { svg: `${fill("M9.9 1.2h4.2v3.2H9.9ZM9.4 5.6h5.2v3c0 1.5 3.8 2.7 3.8 5.4v6.6a2.2 2.2 0 0 1-2.2 2.2H7.8a2.2 2.2 0 0 1-2.2-2.2V14c0-2.7 3.8-3.9 3.8-5.4Z")}<path d="M8 14.4h8v5H8Z" fill="var(--plate)"/>${line("M12 15.2v3.4M10.3 16.9h3.4", 1.5)}`, title: SIGN_SAYS.bottle.title },
  // Makes a carriage sit out: a snowflake.
  freeze: { svg: line("M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.3 3.8l2.7 2.4 2.7-2.4M9.3 20.2l2.7-2.4 2.7 2.4", 2), title: SIGN_SAYS.freeze.title },
  // Turns the train round: two arrows, each after the other.
  turn: { svg: line("M4 10a8.3 8.3 0 0 1 14.6-3.4M20 14a8.3 8.3 0 0 1-14.6 3.4M19.5 2.5v4.7h-4.7M4.5 21.5v-4.7h4.7", 2.4), title: SIGN_SAYS.turn.title },
  // Takes money: her card, and down it goes.
  rob: { svg: `${herCard(0, 3, 0.35)}${line("M19.5 8v12.5M16 17l3.5 3.5L23 17", 2.4)}`, title: SIGN_SAYS.rob.title },
  // Halves your Heat: Heat's flame, only its lower half burning.
  halve: { svg: `${line("M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.4-5.2C9.6 10 10.6 11 11.6 11 11.2 8 11 5 12 2Z", 1.6)}${fill("M7 13h10a5 5 0 0 1-10 0Z")}${line("M2.5 13H21.5", 1.8)}`, title: SIGN_SAYS.halve.title },
  // Drops Cinders into the ash pan: one falling into it.
  ash: { svg: `${line("M3 14.5v6h18v-6", 2.6)}${fill("M8.5 10l1-3.8 3-1.7 3.5 1.2 1 3.7-2.3 2.6H10.6Z")}${line("M7 1.5v3M12.5.8v2M18 1.5v3", 1.8)}`, title: SIGN_SAYS.ash.title },
  // Casts a copy of your carriages: one of them, and under it the same again in iron.
  cast: { svg: `${line("M2.2 3.2h11.6v6H2.2Z", 1.9)}${dot(5, 11.6, 1.5)}${dot(11, 11.6, 1.5)}${fill("M9 12.8h13.6v7H9Z")}${dot(12.4, 21.4, 1.7)}${dot(19.2, 21.4, 1.7)}`, title: SIGN_SAYS.cast.title },
  // Destroys the carriage it stands on: one leaning off the rail it stood on.
  tip: { svg: `${line("M2 21.5h20", 2.2)}<g transform="rotate(30 6 18) translate(0 -2.5)">${FLATCAR}${line("M4 15V9.5h16V15", 1.8)}</g>`, title: SIGN_SAYS.tip.title },
  // Destroys the back carriage: two carriages, and the stroke between them.
  cut: { svg: `${fill("M1 8.5h6.5v7H1ZM16.5 8.5H23v7h-6.5Z")}${line("M14.5 3l-5 18", 2.4)}`, title: SIGN_SAYS.cut.title },
  // Destroys a carriage and steps to the next: the climber's boot, and the way the carriage goes.
  kick: { svg: `${FLATCAR}${fill("M3.5 2h4v6H12a1.5 1.5 0 0 1 0 3H3.5Z")}${line("M15 6h6.5M18.5 3l3 3-3 3", 2)}`, title: SIGN_SAYS.kick.title },
  // Builds: the Company Town's crane setting down a new model.
  build: { svg: `${line("M4 22V4h14M4 8l6-4M14 4v6")}${fill("M11 13h6v6h-6Z")}`, title: SIGN_SAYS.build.title },
  junk: { svg: line("M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"), title: "Junk" },

  // The turn as it is laid out (ahead.tsx): one that falls, a cow's skull; the foe the carriages hit first, a sight.
  falls: { svg: SKULL, title: "Falls" },
  // An hourglass: what is for next turn (a clock's face is the energy's gauge).
  later: { svg: `${line("M6 2.8h12M6 21.2h12", 2.6)}${line("M7.5 3c0 5 4.5 5.4 4.5 9s-4.5 4-4.5 9M16.5 3c0 5-4.5 5.4-4.5 9s4.5 4 4.5 9", 1.8)}${fill("M8.6 20.5c.6-2.6 2-3.4 3.4-4.6 1.4 1.2 2.8 2 3.4 4.6Z")}`, title: "Next turn" },
  // An endless loop: what is so in every turn from the next one on.
  ever: { svg: line("M12 12C9.500 8.200 8 7 6 7a5 5 0 0 0 0 10c2 0 3.500-1.200 6-5s4-5 6-5a5 5 0 0 1 0 10c-2 0-3.500-1.200-6-5Z", 2.8), title: "Every turn" },
  // A carriage does its card's Play line: the upper half of a ticket, over the half it is torn from (ticket.tsx).
  // The cap a foe has on once it works for the train.
  hire: { svg: fill("M5 11.5L6.200 5.500C9.500 3 14.500 3 17.800 5.500L19 11.500ZM4.200 13h15.600v3.200H4.200ZM4.200 17.700h11.300L3.200 21.400C1.400 21 1.600 18.600 4.200 17.700Z"), title: "Joins your train" },
  passes: { svg: `${line("M2.500 11.500A9.500 7.500 0 0 1 20.500 8.500M21.500 3.500v5.500h-5.500", 2.4)}<g transform="translate(0 2)">${FLATCAR}</g>`, title: "Passes" },
  "no-hand": { svg: `<path d="M.7 8L5.2 5.6L6.6 19.8ZM7.3 4.6L12.8 4L8.8 18ZM15 4L23 6.4L19.3 19.4L11.2 17Z" fill="currentColor" opacity=".55"/>${line("M3 21.500L21 2.500", 3)}`, title: "No hand" },
  "play-line": { svg: `${fill("M4.500 2h15v9.500H4.500Z")}${line("M5.600 15v6h12.800v-6", 2.2)}${line("M4.800 13.200h.1M9.600 13.200h.1M14.400 13.200h.1M19.200 13.200h.1", 1.8)}`, title: "Play line" },
  // A carriage moved to another place.
  move: { svg: `${FLATCAR}${line("M5 7.5h14M8 4L4.500 7.500 8 11M16 4l3.500 3.500L16 11", 2.2)}`, title: "Move a carriage" },
  // Up into the hand and down onto the train.
  change: { svg: `${FLATCAR}${line("M8 12V2.500M4.500 6L8 2.500L11.500 6M16 2.500V12M12.500 8.500L16 12L19.500 8.500", 2.2)}`, title: "Hand and train change places" },
  // A luggage label on its string: a carriage that stays coupled for the next fight.
  label: { svg: `<path d="M8 6.500h13.500v11H8l-4.700-5.500Z" fill="currentColor"/><circle cx="7.800" cy="12" r="1.500" fill="var(--plate)"/>${line("M7.800 12C5 9 3.500 6 2 2.500", 1.6)}`, title: "Stays for the next fight" },
  aim: { svg: `${ring(12, 12, 7, 2)}${line("M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6", 2)}${dot(12, 12, 1.6)}`, title: "Hit first" },

  // Alight: a tongue of fire off the deck of a carriage (Heat is the boiler's own flame).
  light: { svg: `${line("M2 20.5h20", 2.6)}${fill("M12.5 1.5c.6 3.4 5.8 5.6 5.8 11 0 3.3-2.6 5.5-6.3 5.5s-6.3-2.2-6.3-5.4c0-2.6 1.4-4 2.3-5.8.8.9 1.3 1.8 1.5 2.9C11.300 7.600 12.900 5 12.500 1.500Z")}`, title: SIGN_SAYS.light.title },
  // In the way: a figure before the line, its arm out.
  "in-the-way": { svg: `${line("M4 4v16M20 8v8")}${fill("M9 5h6v14H9Z")}${line("M4 12h3")}`, title: "In the way" },
  // In the air: a wing.
  air: { svg: fill("M2 17C4 9 11 4.5 22 4c-1.4 2.2-3 3.6-5 4.6 1 .1 1.9.3 2.7.7-1.7 1.9-3.6 3-5.7 3.5.8.3 1.5.7 2 1.2C12.5 16.5 7 17.5 2 17Z"), title: "In the air" },
  // Pricks: a barb on its wire.
  pricks: { svg: line("M1.5 12h21M8 5.5l8 13M16 5.5l-8 13", 2.4), title: "Pricks" },
  // Beside you: two wagons abreast, seen from above, one hers and one his.
  beside: { svg: `${line("M4.5 4h15v6h-15ZM1 7h3.5M19.5 7H23", 2)}${fill("M3.5 13.5h17V21h-17Z")}${line("M.5 17.2h3M20.5 17.2h3", 2)}`, title: "Beside you" },
  // Bursts: a hoop round a pot, sprung open.
  bursts: { svg: `${line("M8.2 5.2a8 8 0 1 0 7.6 0", 3)}${line("M8.2 5.2L6.5 1.5M15.8 5.2L17.5 1.5", 2.4)}${line("M12 8.5l-2.6 4h5.2l-2.6 4", 2)}`, title: "Bursts" },
  // The moon behind the Devil, as he has turned it: only its rim, half of it lit, and all of it.
  "moon-dark": { svg: `${ring(12, 12, 9, 1.8)}${dot(9, 9, 1.3)}${dot(14.6, 13.6, 1.7)}`, title: "Dark moon" },
  "moon-half": { svg: `${ring(12, 12, 9, 1.8)}${fill("M12 3a9 9 0 0 0 0 18Z")}`, title: "Half moon" },
  "moon-full": { svg: `<path d="M12 2.200a9.800 9.800 0 1 0 0 19.600 9.800 9.800 0 0 0 0-19.600ZM8.600 7a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM15 12.600a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5Z" fill="currentColor" fill-rule="evenodd"/>`, title: "Full moon" },
  // Mends its models: a hammer.
  mends: { svg: `${fill("M5 3h9l4 3.5v2H5Z")}${line("M10 8v13.5", 3)}`, title: "Mends its models" },
  // Two moves a turn: two horseshoes, one after the other.
  twice: { svg: line("M3.2 19.5C1.2 15 1.4 8.5 5.8 8.5S10.4 15 8.4 19.5M13.6 13.5C11.6 9 11.8 2.5 16.2 2.5S20.8 9 18.8 13.5", 2.6), title: "Two moves a turn" },
  // Moves before a Highball: a horseshoe, and the signal ball after it.
  quick: { svg: `${line("M3.2 19.5C1.2 15 1.4 8.5 5.8 8.5S10.4 15 8.4 19.5", 2.6)}${line("M15 22V2.5M12.500 22h5")}${dot(20, 6.200, 3.6)}`, title: "Moves before a Highball" },
  // Moves before it falls: a horseshoe, and a skull after it.
  parting: { svg: `${line("M3.2 19.5C1.2 15 1.4 8.5 5.8 8.5S10.4 15 8.4 19.5", 2.6)}<g transform="translate(9.6 6.4) scale(.6)">${SKULL}</g>`, title: "Moves before it falls" },
  // Never falls while it sings: two notes of a tune, tied.
  sings: { svg: `${line("M8.700 18V6L19.500 3.200v12", 2.6)}${line("M8.700 7.300l10.800-2.800", 3.6)}${dot(5.800, 18.300, 3.4)}${dot(16.600, 15.500, 3.4)}`, title: "Never falls while it sings" },
  // More of its kind wait behind it: a hound's paw.
  behind: { svg: `${fill("M12 11.2c3.200 0 6.400 3.300 6.400 6.500 0 2-1.400 3.400-3.200 3.400-1.200 0-2-.600-3.200-.600s-2 .600-3.200 .600c-1.800 0-3.200-1.400-3.200-3.400 0-3.200 3.200-6.500 6.400-6.500Z")}${dot(4.300, 11, 2.3)}${dot(8.900, 5.600, 2.6)}${dot(15.100, 5.600, 2.6)}${dot(19.700, 11, 2.3)}`, title: "More wait behind" },
  // Goes mad: a jaw, its teeth out.
  mad: { svg: `${line("M2.5 6c6 2.5 13 2.5 19 0M4 18.5c5-2 11-2 16 0", 2)}${fill("M4 7.5l2.8 6 2.6-5 2.6 6.5 2.6-6.5 2.6 5 2.8-6c-5 1.7-11 1.7-16 0Z")}`, title: "Goes mad" },
  // Fights on: a second heart behind the first.
  then: { svg: `${line("M9 8.5C9.5 5 14.5 4 16 7c1.5-3 6-2.3 6 1.5 0 3-2 5-5 7.5", 2)}${fill("M9.5 21.5C4.5 17.5 2 15 2 12.2a3.7 3.7 0 0 1 7.5-1.1 3.7 3.7 0 0 1 7.5 1.1c0 2.8-2.5 5.3-7.5 9.3Z")}`, title: "Fights on" },
  // Throws a house: a house of the Company's, its horn on the roof.
  house: { svg: `<path d="M3.5 21.5V11.500L12 4l8.500 7.500v10Z M10 21.500h4v-6.500h-4Z" fill="currentColor" fill-rule="evenodd"/>${line("M17 7V2.500", 2.8)}`, title: "Throws a house" },

  // ---- the chart ----
  // The act's chart itself, as it folds.
  map: { svg: line("M2.5 6.5l6.3-3 6.4 3 6.3-3v14l-6.3 3-6.4-3-6.3 3ZM8.800 3.500v14M15.200 6.500v14"), title: "Map" },
  elite: { svg: line("M5 5l14 14M19 5L5 19M3 16l5 5M16 3l5 5M8 3L3 8M21 16l-5 5"), title: "Hard fight" },
  // The last stop of the act's line: the buffer stop at the end of the track.
  last: { svg: `${line("M2 20h20M6 20v-8h12v8M4 12h16")}${line("M9 12V8h6v4", 1.8)}`, title: "End of the line" },
  // The water tower: its tank on legs and its spout.
  water: { svg: `${line("M6 4h12v7H6zM8 11l-2 10M16 11l2 10M8.5 16h7M18 7.5h3v3")}`, title: "Water tower" },
  // The engine shed: a gabled shed with its arched door.
  shed: { svg: line("M3 11l9-7 9 7M5 9.5V21h14V9.5M9 21v-5a3 3 0 0 1 6 0v5"), title: "Engine shed" },
  // The Cash Cow's shop: a cowbell, the till's own.
  shop: { svg: `${fill("M8 6h8l2.5 12H5.5Z")}${line("M10 6V3.5h4V6", 1.8)}${dot(12, 20, 1.8)}`, title: "Shop" },
  // Roll on: a semaphore arm raised, the way clear.
  on: { svg: `${line("M6 22V3M3 22h6")}${fill("M7 6.5l12-4v3.6l-12 4Z")}`, title: "Roll on" },
  // A Berth: a bunk in the sleeping car.
  berth: { svg: line("M3 18V6M21 18V9M3 13h18M3 9h7a2 2 0 0 1 2 2v2"), title: "Berth" },
  // Where a fight's trouble comes from (the chart's marks): on the line ahead, running alongside, on board.
  ahead: { svg: `${line("M2 18h20M6 18l4-10M18 18l-4-10M12 3v3")}${fill("M9 10h6v3H9Z")}`, title: "Foes ahead" },
  alongside: { svg: `${line("M2 9h20M2 19h20")}${dot(8, 5, 2)}${dot(16, 5, 2)}${line("M5 15h6M13 15h6")}`, title: "Foes alongside" },
  aboard: { svg: `${FLATCAR}${fill("M10 5a2 2 0 1 1 4 0 2 2 0 0 1-4 0ZM9.5 8h5l-.5 7h-4Z")}`, title: "Foes aboard" },
  unknown: { svg: line("M9 9a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.2-1.5 2.4M12 18v.5"), title: "Unknown" },
  upgrade: { svg: line("M12 20V5M6 11l6-6 6 6M6 20h12"), title: "Upgrade" },

  // ---- the shell's own (SHELL_GLYPHS) ----
  // An intent unread: a foe in the smoke, its move behind a billow.
  [UNREAD_GLYPH]: { svg: fill("M6.5 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.5 8.6 4.7 4.7 0 0 1 17.3 18Z"), title: "In the smoke" },
};
