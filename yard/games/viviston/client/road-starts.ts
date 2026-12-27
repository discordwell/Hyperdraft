// Every fight before the last stop of an act, opened directly, for whoever changes or paints one: `?trial&start=road-<group>` stands one press before it,
// as every boss does (boss-starts.ts), and `?trial&start=road-<signal>` before that signal, all others having been met but those who only come back, `road-quiet`, `road-port` and `road-graveyard` before such a stop on day 40. `iron-<group>`, `pale-<group>` and `white-<group>`
// are the same with a deck of her first hands and the weapons of one people, `city-<group>` those that were stolen from Viviston, `mixed-<group>` with some of each and Claire aboard: so one sees what their words do. `own-0`, `own-1` and on: the hands she grows herself, five at a time, before the first of the fights. `crew-<person>`: three plain ships, plain hands, and that person aboard; `chain` and `chain-two`: the parts for hands that hold hands, alone and with Oksana and Achille; `chain-long`: a deck that can hang all its hands in one chain, before the last ship; `home-<person>`: the drift with them; `pod-<person>`: they and the next two of the list ask to come aboard. The made-up run of its act is that of client/boss-runs.json.

import { book } from "../content/game.ts";
import { GROUPS } from "../content/groups.ts";
import { rests } from "../content/parts/found.ts";
import { PARTS } from "../content/cards.ts";
import { PEOPLE } from "../content/people.ts";
import { CITYS, type Maker, MADE } from "../content/parts/peoples.ts";
import { SIGNALS } from "../content/signals.ts";
import { broughtUp } from "../rules/older.ts";
import type { RunState, Stop } from "../rules/types.ts";
import runs from "./boss-runs.json" with { type: "json" };

const BEFORE = runs as unknown as Readonly<Record<string, RunState>>;
const at = (act: number, as: (stop: Stop) => Stop): RunState => {
  const s = broughtUp(book, structuredClone(BEFORE[String(act)]) as RunState);
  return { ...s, blood: s.bloodMax, chart: { ...s.chart, stops: s.chart.stops.map((x) => (x.kind === "boss" ? as(x) : x)) } };
};
/** Her first hands, and eight weapons of these peoples, or of the city. */
const armed = (s: RunState, who: readonly (Maker | "city")[]): RunState => {
  const row = who.map((x) => (x === "city" ? CITYS : MADE[x]).filter((id) => !rests(id))), eight = Array.from({ length: 8 }, (_, i) => { const own = row[i % row.length]!; return own[Math.floor(i / row.length) % own.length]!; });
  return { ...s, ...(who.length > 1 ? { people: [...s.people.filter((p) => p.id !== "claire"), { id: "claire", counts: {} }] } : {}), racks: Math.max(s.racks, s.containers + eight.length), deck: [...s.deck.filter((c) => c.from === "start"), ...eight.map((id, i) => ({ uid: `w${i}`, id, level: 0 as const, way: null, from: "taken" as const }))] };
};
const ARMED: Readonly<Record<string, readonly (Maker | "city")[]>> = { city: ["city"], iron: ["melk"], pale: ["bitaxi"], white: ["court"], mixed: ["melk", "bitaxi", "court"] };
const fights = Object.entries(GROUPS).filter(([, g]) => g.rank !== "boss" && g.act > 0);
/** The hands she grows herself, five for each start, so that whoever paints one sees it in her row and on a ship. */
const own = Object.values(PARTS).filter((p) => p.family === "grown" || p.family === "start").map((p) => p.id).filter((id) => id !== "palm" && !rests(id)), fives = Array.from({ length: Math.ceil(own.length / 5) }, (_, i) => own.slice(5 * i, 5 * i + 5));
const grown = (ids: readonly string[]): RunState => { const s = at(1, (x) => ({ ...x, kind: GROUPS["lanesStuck"]!.rank, group: "lanesStuck" })); return { ...s, deck: ids.map((id, i) => ({ uid: `o${i}`, id, level: 0 as const, way: null, from: "start" as const })) }; };
export const ROAD_STARTS: Readonly<Record<string, () => RunState>> = {
  ...Object.fromEntries(fights.flatMap(([id, g]) => Object.entries(ARMED).map(([name, who]) => [`${name}-${id}`, () => armed(at(g.act, (x) => ({ ...x, kind: g.rank, group: id })), who)]))),
  ...Object.fromEntries(fights.map(([id, g]) => [`road-${id}`, () => at(g.act, (x) => ({ ...x, kind: g.rank, group: id }))])),
  // `bled-<group>`: the same with so little blood that an open wound kills her in the first turn.
  ...Object.fromEntries(fights.map(([id, g]) => [`bled-${id}`, (): RunState => ({ ...at(g.act, (x) => ({ ...x, kind: g.rank, group: id })), blood: 5, begins: ["wounded"] })])),
  ...Object.fromEntries(fives.map((ids, i) => [`own-${i}`, () => grown(ids)])),
  // With the arm more that the Shoulder on the Shelf gives: eight in the last act, the most there are.
  ...Object.fromEntries(fights.filter(([, g]) => g.act === 3).map(([id, g]) => [`eight-${id}`, (): RunState => { const s = at(3, (x) => ({ ...x, kind: g.rank, group: id })); return { ...s, arms: [...s.arms, "plain"] }; }])),
  ...Object.fromEntries(Object.keys(PEOPLE).map((id) => [`crew-${id}`, (): RunState => ({ ...at(1, (x) => ({ ...x, kind: "fight", group: "lookThree" })), people: [{ id, counts: {} }], lights: 31, deck: ["palm", "palm", "sling", "palm", "palm", "greatArm", "sling", "palm", "palm", "palm", "greenThumb", "hatStand"].map((card, i) => ({ uid: `o${i}`, id: card, level: 0, way: null, from: "start" })) })])),
  // Hands that hold hands: every part for it, by itself, and with the two people who make most of it.
  ...Object.fromEntries(([["chain", []], ["chain-two", ["oksana", "achille"]]] as const).map(([name, who]) => [name, (): RunState => ({ ...at(2, (x) => ({ ...x, kind: "fight", group: "lookThree" })), people: who.map((id) => ({ id, counts: {} })), lights: 20, deck: ["palm", "fingerLadder", "graspReflex", "tugOfWar", "trapeze", "armInArm", "crackTheWhip", "mother", "hatStand", "somebodysAnchor", "heaveHo", "pinkie", "palm", "greatArm", "seam"].map((card, i) => ({ uid: `o${i}`, id: card, level: 0, way: null, from: "start" })) })])),
  // As many hands as one likes in one chain: each that joins brings the next (Grasp Reflex), and the crack runs up all of them.
  "chain-long": (): RunState => ({ ...at(3, (x) => ({ ...x, kind: "boss", group: "everythingInItsPlace" })), people: [], lights: 14, deck: ["graspReflex", "graspReflex", "graspReflex", "graspReflex", "graspReflex", "graspReflex", "crackTheWhip", "crackTheWhip", "tugOfWar", "trapeze", "greatArm", "mother", "armInArm", "hatStand", "somebodysAnchor", "coldHands", "readingLamp", "tinOpener", "palm", "palm", "palm", "palm", "goodRiddance", "sling", "pileUp", "keelhaul", "heaveHo"].map((card, i) => ({ uid: `o${i}`, id: card, level: ["crackTheWhip", "graspReflex", "tugOfWar"].includes(card) ? 1 : 0, way: ["crackTheWhip", "graspReflex", "tugOfWar"].includes(card) ? "own" : null, from: "start" })) }),
  ...Object.fromEntries(Object.keys(PEOPLE).map((id) => [`home-${id}`, (): RunState => ({ ...at(1, (x) => ({ ...x, kind: "quiet", group: null })), people: [{ id, counts: {} }], blood: 40 })])),
  ...Object.fromEntries(Object.keys(PEOPLE).map((id, i, all) => [`pod-${id}`, (): RunState => ({ ...at(1, (x) => ({ ...x, kind: "quiet", group: null })), asks: [{ ask: "aboard", from: "lifeboat", deal: null, who: [0, 1, 2].map((k) => all[(i + k) % all.length]!) }] })])),
  // Quiet water, a dock and a field, late in the run, with parts that she has fed for long.
  ...Object.fromEntries((["quiet", "port", "graveyard"] as const).map((kind) => [`road-${kind}`, (): RunState => { const run = at(3, (x) => ({ ...x, kind, group: null })); return { ...run, day: 40, lights: 0, blood: 40, deck: run.deck.map((c, i) => (c.way === null ? c : { ...c, fed: 4 * (i + 1) })) }; }])),
  ...Object.fromEntries(Object.entries(SIGNALS).filter(([, s]) => s.inside === undefined).map(([id, s]) => [`road-${id}`, (): RunState => { const run = at(s.acts?.[0] ?? 2, (x) => ({ ...x, kind: "signal", group: null })); if (s.back === undefined) return { ...run, shown: { ...run.shown, signals: Object.entries(SIGNALS).flatMap(([x, { after }]) => (x === id || after !== undefined ? [] : [x])) } };
    // Whoever only comes back stands at a stop of the kind they would take.
    const kind = s.back.at[0], back = at(2, (x) => ({ ...x, kind, group: fights.find(([, g]) => g.act === 2 && g.rank === kind)?.[0] ?? null })), stop = back.chart.stops.at(-1)!; return { ...back, returns: [...back.returns, { id, act: back.act, stop: stop.id }] }; }])),
};
