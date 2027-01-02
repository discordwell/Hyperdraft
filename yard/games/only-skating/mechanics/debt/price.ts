// What a blessing costs, before she takes it: the road of its debt from where she stands, who stands on it himself, and who beside
// the act's boss if she goes round him; in the last act, where no road is left, the Block Her Highness wears for it. The offer draws it
// (client/offer.tsx), the map shows it while a gift is pointed at, and the hub says it (hub.ts), all from here, and here it is read off the rules themselves:
// `road.ts` for the stops, which are the ones taking it lays; `daemons.ts` for who comes and with what; `feats.ts` for the trick that sends him home.

import type { Game, RunState } from "../../../../packages/core/src/index.ts";
import { andList } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import type { Way } from "../feats.ts";
import { askWords, waysHome } from "../feats.ts";
import { debtRunOf } from "../state.ts";
import type { DebtTuning, Kind, Road, Size } from "../types.ts";
import { PARK_LEVEL } from "../../content/park-level.ts";
import { MARK_PAYS, MARK_SAYS } from "../line/marks.ts";
import { numberWord } from "../line/say.ts";
import { share } from "./blessings.ts";
import type { DaemonKey, Where } from "./daemons.ts";
import { DOES, NAMES, blowWords, daemonAt, healthAt, him, lotsOf, sizeAt, timesAt } from "./daemons.ts";
import type { RoadSign } from "./road.ts";
import { LAST_GATE, NO_ROAD, bossIsNext, hisStops, layRoad, roadSigns } from "./road.ts";
import { debtTuning } from "./tuning.ts";

/** The act whose one Rest is the pump room, with the last fight after it (2.10, LN614). */
export const PUMP_ACT = 4;

/** One who comes: whose numbers and sentence the page shows, and how he goes home. `n`: how many of him, for the small ones; `hp` is each one's, or the one bar's. `people`: who comes before him there, one lot after another, as a list says it. */
export type Comer = { readonly key: DaemonKey; readonly god: Kind; readonly name: string; readonly size: Size; readonly where: Where; readonly n: number; readonly hp: number; readonly blow: string; readonly says: string; readonly ways: readonly Way[]; readonly asks: string; readonly people: string | null };

/** What a debt to this god comes to: its `road` and that as signs, whether the act's boss is the very next fight, who stands on the road and who at the gate, and in the last act the Block she wears for it. */
export type GiftPrice = { readonly god: Kind; readonly act: number; readonly road: Road; readonly signs: readonly RoadSign[]; readonly bossNext: boolean; readonly him: Comer | null; readonly gate: Comer | null; readonly block: number; /** How many blessings she holds already, each of which makes them bigger. */ readonly held: number };

const COUNTED = (n: number, key: DaemonKey): string => (n > 1 ? `${numberWord(n)} ${NAMES[key].many}` : key === "two_for_one" ? `a ${NAMES[key].one}` : NAMES[key].one);

/** Who comes for a god in an act, on the road or at the gate, for a blessing taken with `held` of them. */
export function comerAt(t: DebtTuning, god: Kind, act: number, where: Where, hard: boolean, held?: number): Comer {
  const times = timesAt(t, held), key = daemonAt(god, act, where), size = sizeAt(act, where), lots = where === "gate" ? [] : lotsOf(t, god, act, hard, times), his = lots.at(-1);
  const n = his?.n ?? 1, each = healthAt(t, key, act, where, hard, times), bar = key === "weeper";
  const people = lots.slice(0, -1).map((x) => COUNTED(x.n, x.key));
  return { key, god, name: n > 1 || bar ? NAMES[key].many : NAMES[key].one, size, where, n, hp: bar ? each * n : each, blow: blowWords(t, key, act, where, hard, times), says: DOES[key], ways: waysHome(god, size), asks: askWords(god, size), people: people.length === 0 ? null : andList(people) };
}

/** The Block Her Highness comes out in for one debt, taken with so many blessings held. */
export const owedFor = (t: DebtTuning, hard: boolean, held: number | undefined): number => Math.round(PARK_LEVEL[hard ? "hard" : "regular"].owed * timesAt(t, held));

/** What one more debt to `god` would come to, taken now where she stands. */
export function giftPrice(game: Game, run: RunState, god: Kind): GiftPrice {
  const t = debtTuning(game), act = Number(run.act), hard = run.difficulty === "hard", map = run.map, held = debtRunOf(run)?.blessings.length ?? 0;
  if (act > LAST_GATE || map === undefined) return { god, act, road: NO_ROAD, signs: ["gate"], bossNext: true, him: null, gate: null, block: owedFor(t, hard, held), held };
  const road = layRoad(game, map, (debtRunOf(run)?.owed ?? []).filter((d) => d.act === act));
  return { god, act, road, signs: roadSigns(map, road), bossNext: bossIsNext(game, map), him: road.his === null ? null : comerAt(t, god, act, "road", hard, held), gate: comerAt(t, god, act, "gate", hard, held), block: 0, held };
}

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/** What is said wherever his trick is (`DebtTuning.looks`). */
export const turnFirst = (many: boolean): string => `${many ? "They get" : "He gets"} one turn first.`;
/** One who comes, as the map says him when he is pointed at: "Three Skinners: 50 health each. Land, and one of them swings. ..." */
export const comerWords = (c: Comer): string =>
  [`${cap(COUNTED(c.n, c.key))}${c.people === null ? "" : `, after ${c.people}`}: ${c.hp} health${c.n === 1 ? "" : c.key === "weeper" ? " between them" : " each"}.`, c.says, c.blow, `${c.asks} That sends ${him(c.key, c.n > 1)} home. ${turnFirst(c.n > 1)}`].filter((x) => x !== "").join(" ");

/** What a stop of the map says more of to somebody who owes (core `run.atStop`): that his mark hangs there, who he is at his own stop, or who stands beside the act's boss. */
export function debtAtStop(game: Game, _: unknown, run: RunState, __: unknown, stop: { readonly id: string }): string | null {
  const t = debtTuning(game), hard = run.difficulty === "hard", all = hisStops(run).get(stop.id) ?? [];
  return all.map((x, i) => (x.is === "mark" ? `${cap(gods[x.god].name)}'s mark hangs there. ${MARK_SAYS[x.god]} ${MARK_PAYS}` : x.is === "him" ? comerWords(comerAt(t, x.god, run.act, "road", hard, x.held)) : `${i === 0 ? "Beside the boss" : "After that one"} for what you owe ${gods[x.god].name}: ${comerWords(comerAt(t, x.god, run.act, "gate", hard, x.held))}`)).join(" ") || null;
}

/** What each blessing held does to whoever comes for the next one, for the wiki and the rules. */
export const GROWS = (t: DebtTuning): string => `Each blessing you hold as you take another makes whoever comes for that one ${share(t.perHeld)} stronger, in health and in every blow your Block can stop. Those you have paid for count too.`;
/** Why he comes with more than the last one, on the page of a blessing she hasn't taken yet; null for her first. */
export const heldSaid = (held: number): string | null => (held === 0 ? null : `You hold ${held === 1 ? "a blessing" : `${held} blessings`} already, so whoever comes for this one is stronger.`);

/**
 * What a gift of the pump room costs, in the one fight that is left. Regression (a stranger's run, 2027-01-01): "In the last fight somebody collects for it, and has 23 more
 * Block", and was that one more body there, or who is there anyway?
 */
export const lastSays = (p: Pick<GiftPrice, "block" | "held">): string => `Nobody else comes for it: the last boss has ${p.block} more Block.${p.held === 0 ? "" : " Each blessing you hold already has made that more."}`;
/** All of a gift's price in words, for whoever has no picture of the road. */
export function giftWords(p: GiftPrice): string {
  if (p.gate === null) return `You owe ${gods[p.god].name}. ${lastSays(p)}`;
  const owes = [`You owe ${gods[p.god].name}.`, heldSaid(p.held) ?? ""].filter((x) => x !== "").join(" ");
  const free = p.signs.findIndex((x) => x !== "free"), marks = p.signs.filter((x) => x === "mark").length, at = comerWords(p.gate);
  if (p.bossNext) return `${owes} The boss is next, and so is he. ${at}`;
  const under = marks === 0 ? "" : `${cap(numberWord(marks))} of the fights after that ${marks === 1 ? "has" : "have"} his mark.`;
  const nobody = free <= 0 ? "" : `For ${numberWord(free)} ${free === 1 ? "stop" : "stops"} nobody comes.`;
  return [owes, nobody, under, ...(p.him === null ? ["He stands beside the act's boss."] : [`At one stop he stands himself. ${comerWords(p.him)}`, "Go round him, and he stands beside the act's boss."]), at].filter((x) => x !== "").join(" ");
}
