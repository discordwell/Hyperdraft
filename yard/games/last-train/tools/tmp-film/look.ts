// The looker's own moments: the ways to a stop, a hurried hand, two things in a row.
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Do, Moment, Place } from "./moments.ts";
import { onChart } from "../../test/helpers/on-chart.ts";
import { fightAt } from "./states.ts";
const act = (key: string, nth = 0): Place => ({ on: `[data-action-key^="${key}"]`, nth });
const control = (c: string): string => `[data-control="${c}"]`;
const card = (nth: number): Place => ({ on: '[data-zone="hand"] [data-card-uid]', nth, at: [0.5, 0.4] });
const foe = (nth: number): Place => ({ on: '[data-drop^="e"]', nth });
const END = control("end-turn");
const last = (o: Partial<Parameters<typeof fightAt>[0]> = {}) => (): GameState => fightAt({ fight: "a1_gate", hand: ["headbutt", "brace", "brace"], cars: ["headbutt", "headbutt", "coal_shovel"], foes: [1], ...o });
let named = "";
/** The chart with a stop of a kind open next. */
export const before = (kind: string) => (): GameState => {
  for (let seed = 1; seed < 40; seed++) for (let rows = 1; rows < 10; rows++) {
    const s = onChart(rows, { seed });
    const map = s.run.map! as any, here = map.stops.find((x: any) => x.id === map.at);
    const to = map.stops.find((x: any) => here.to.includes(x.id) && x.kind === kind);
    if (to) { named = to.id; return s; }
  }
  throw new Error("no " + kind);
};
const next = (kind: string): Place => { before(kind)(); return { on: `[data-stop="${named}"]` }; };
/** Presses in one place, `n` times, `gap` ms apart, wherever it is. */
const taps = (p: Place, n: number, gap: number): Do[] => Array.from({ length: n }, (_, i): Do[] => [{ press: p, ms: i === 0 ? 100 : 0, after: 0, says: `press ${i + 1}` }, { wait: gap }]).flat();
const CARD1 = act("takeCard:", 1);
const mid = { x: 864, y: 560 };
const felled: Do[] = [{ drag: card(0), to: foe(0) }, { rest: 9000 }];
export const LOOK: readonly Moment[] = [
  ...["shop", "water", "hard", "pickup", "find", "unknown", "fight"].map((k): Moment => ({ id: `k-to-${k}`, says: `the ${k} is pressed`, from: { state: before(k) }, acts: [{ press: next(k), ms: 100 }], lead: 1, most: 9000 })),
  { id: "k-water-heals", says: "Heal", from: { frame: "run-offDuty" }, acts: [{ press: act("offDuty:rest"), ms: 100 }], lead: 1, most: 5000 },
  { id: "k-wreck", says: "the wreck's fitting", from: { frame: "run-wreck" }, acts: [{ press: act("mech:train:road:loose"), ms: 100 }], lead: 1, most: 5000 },
  { id: "k-shed-opens", says: "UPGRADE is pressed", from: { frame: "run-offDuty" }, acts: [{ press: act("offDuty:study"), ms: 100 }], lead: 1, most: 5000 },
  { id: "k-remove-opens", says: "REMOVE is pressed, a card picked", from: { frame: "shop" }, acts: [{ press: control("take-out-open"), ms: 100 }, { rest: 2000 }, { press: { on: '[data-control^="pick-out"]', nth: 0 }, ms: 100 }], lead: 1, most: 5000 },
  // a hurried hand
  { id: "h-offer", says: "The last foe falls and the second card is pressed again and again in one place", from: { state: last({ foes: [4] }) }, acts: [{ drag: card(0), to: foe(0), ms: 200, stay: 30 }, { move: mid, ms: 160 }, ...taps(mid, 14, 66)], lead: 1, most: 5000 },
  { id: "h-end", says: "END TURN fells the last foe, pressed five times", from: { state: last() }, acts: [{ press: END, ms: 100, says: "press 1" }, { wait: 100 }, ...taps({ x: 1566, y: 873 }, 8, 200)], lead: 1, most: 7000 },
  { id: "h-taken", says: "A card taken by a double press", from: { state: last({ foes: [4] }) }, first: felled, acts: taps(CARD1, 1, 33).concat(taps({ x: 864, y: 560 }, 3, 66)), lead: 1, most: 5000 },
  { id: "h-stop", says: "An Unknown pressed twice", from: { state: before("unknown") }, acts: [{ press: next("unknown"), ms: 100 }, { press: next("unknown"), ms: 0, after: 66 }], lead: 1, most: 9000 },
  { id: "h-answer", says: "An Unknown answered by a double press", from: { frame: "run-unknown" }, acts: [{ move: act("mech:train:road:", 0), ms: 100 }, { press: act("mech:train:road:", 0), ms: 0, after: 0 }, { wait: 50 }, { press: { x: 0, y: 0 }, ms: 0 }], lead: 1, most: 6000 },
  { id: "h-shop", says: "A card bought by three quick presses in one place", from: { frame: "shop" }, acts: [{ press: act("buyCard:", 1), ms: 100 }, ...[1, 2, 3].flatMap((): Do[] => [{ wait: 60 }, { key: "Shift" }])], lead: 1, most: 4000 },
  { id: "h-open", says: "A fight's stop, then presses on the empty field", from: { state: before("hard") }, acts: [{ press: next("hard"), ms: 100 }, { wait: 900 }, ...taps({ x: 1100, y: 480 }, 5, 100)], lead: 1, most: 9000 },
  { id: "h-first", says: "The last foe falls; one press on the middle card's place as the page comes", from: { state: last({ foes: [4] }) }, acts: [{ drag: card(0), to: foe(0), ms: 200, stay: 30 }, { move: { x: 700, y: 560 }, ms: 200 }, { wait: 170 }, { press: { x: 700, y: 560 }, ms: 0, after: 0, says: "one press" }], lead: 1, most: 5000 },
  // one after another, as a run goes: the blow, the card, the stop
  { id: "s-whole", says: "The last blow, a card taken 600 ms after it stands, a stop pressed 500 ms after", from: { state: last({ foes: [4] }) }, acts: [{ drag: card(0), to: foe(0), ms: 200, stay: 60 }, { wait: 1200 }, { press: CARD1, ms: 200 }, { wait: 700 }, { press: '[data-stop-been="next"], [data-stop-state="open"]', ms: 250 }], lead: 1, most: 9000 },
];
