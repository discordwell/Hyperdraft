// Harrow's wiki says who comes to the office of a morning and what each answer costs and brings (wiki/events.ts). Each is
// brought to the door here and each answer taken, and what the run has lost and gained is laid beside the wiki's words.

import { expect, it } from "vitest";
import type { ActNo, DoorDef, GameState } from "../../../packages/core/src/index.ts";
import { createLog, doorOpens, leadId, legalActions, observe } from "../../../packages/core/src/index.ts";
import { act, morningsOf, noir } from "../../../packages/content-noir/test/callers-kit.ts";
import { events } from "../wiki/events.ts";

const callers = noir.content.callers!.list.filter((c) => c.on?.answered === undefined);
const door = noir.content.door!.list;
const LEAD: Readonly<Record<number, string>> = { 1: "a1_the_ice_house", 2: "a2_44_bread_over_the_wall", 3: "a3_65_the_client_wants_to_go" };
const RELICS = Object.values(noir.content.relics).filter((r) => r.rarity === "common" && r.maxHp === undefined && r.place === undefined).map((r) => r.id);
const RARES = Object.values(noir.content.cards).filter((c) => c.rarity === "rare").map((c) => c.id);
const waysOf = (id: string) => events.find((e) => e.id === id)?.ways ?? [];

/** A morning of an act for somebody hurt, with money and one of everything an answer can be paid with. */
function morning(no: ActNo, who: string, more: Partial<GameState["run"]> = {}): GameState {
  const s = morningsOf(no, leadId(LEAD[no]!))(who, { hp: 20, relics: RELICS.slice(0, 1), favors: ["kid_donnelly" as never], leftBehind: { cards: RARES.slice(0, 2), relics: RELICS.slice(5, 7) }, ...more });
  s.run.deck[900 as never] = { uid: 900, card: RARES[3]!, tier: 0, lifetime: "run", bonus: [], origin: "x" } as never;
  return s;
}
/** The morning of day 5 with this one at the door. */
function doorway(d: DoorDef): GameState {
  const no = d.acts?.[0] ?? 1;
  const s = morning(no, callers.find((c) => c.act === no && c.on === undefined)!.id, { day: 5, leads: [{ lead: leadId(LEAD[no]!), lastDay: 6, soured: false }], door: { act: no, came: door.filter((x) => x !== d).map((x) => x.id) } });
  doorOpens({ game: noir, state: s, log: createLog(false) } as never);
  return s;
}
/** The cards that are his for the run, and none that a fight deals him. */
const cards = (s: GameState): number => Object.values(s.run.deck).filter((c) => c.lifetime === "run").length;

/** The answer taken, a night's work done on the first card and whatever is laid out left there: what the run has lost and gained, and how many things were laid out. */
function taken(from: GameState, key: string) {
  let s = act(from, key), laid = 0;
  for (let i = 0; i < 6 && s.screen.screen !== "board" && s.screen.screen !== "encounter"; i++) {
    const may = legalActions(noir, s);
    laid = Math.max(laid, may.filter((l) => l.action.t === "takeCard" || l.action.t === "takeRelic").length);
    s = act(s, (may.find((l) => l.action.t === "leaveRelic" || l.action.t === "skipCard") ?? may[0]!).key);
  }
  return { gold: s.run.gold - from.run.gold, health: s.run.hp, most: s.run.maxHp, days: s.run.day - from.run.day, cards: cards(s) - cards(from), laid };
}
/** The number a pattern finds in a text: 1 for "a", or for words with no number to them, and 0 where they are not there. */
function n(text: string, re: RegExp): number {
  const m = re.exec(text);
  return m === null ? 0 : m[1] === undefined || /^an?$/i.test(m[1]) ? 1 : Number(m[1]);
}
/** The same out of the wiki's words. */
function told(from: GameState, asks: string, gives: string) {
  const more = n(gives, /(\d+) more max health/), most = from.run.maxHp - n(asks, /(\d+) of your max health/) + more;
  return {
    gold: n(gives, /\$(\d+)/) - n(asks, /\$(\d+)/),
    health: /all your health back/i.test(gives) ? most : Math.min(most, from.run.hp - n(asks, /^(\d+) health/) + more + n(gives, /heal (\d+)/i)),
    most,
    days: n(asks, /^(a|\d+) days?$/i),
    cards: n(asks, /(?:dead|Junk) card/) + n(gives, /second copy/) - n(asks, /your best card|a card of yours/i) - n(gives, /remove (a|\d+) cards?/i) - 2 * n(gives, /the oldest card/),
    laid: n(gives, /1 of (\d+)/),
  };
}

it("the wiki has everybody who comes to the office, and says of every answer what it costs and brings", () => {
  expect(events.filter((e) => e.kind === "caller" || e.kind === "door").map((e) => e.id).sort()).toEqual([...callers.map((c) => c.id), ...door.map((d) => `door_${d.id}`)].sort());
  for (const c of callers) for (const [i, w] of c.ways.entries()) {
    const { name, asks = "", gives } = waysOf(c.id)[i]!, what = `${c.id}, ${w.label}: ${asks} / ${gives}`;
    // What comes of it another day is told after what it brings now.
    const later = w.later ?? "";
    expect([name, gives.includes(later)], what).toEqual([w.label, true]);
    const s = morning(c.act, c.id), did = taken(s, `:${c.id}:${w.id}`), says = told(s, asks, later === "" ? gives : gives.replace(later, ""));
    // "1 of the best cards you ever left behind" has no number to it.
    expect({ ...did, laid: says.laid === 0 ? 0 : did.laid }, what).toEqual(says);
  }
});

it("and of everybody who sells at the door what he asks and brings", () => {
  for (const d of door) {
    const { asks = "", gives } = waysOf(`door_${d.id}`)[0]!, s = doorway(d), o = observe(noir, s).screen, at = o.view === "board" ? o.door : undefined;
    const [least, most = least] = [...asks.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
    expect(at!.price >= least! && at!.price <= most!, `${d.id}: ${asks}`).toBe(true);
    // What suits you is a card or a relic, and a relic may bring health of its own.
    if (!("suits" in d.sells)) expect(taken(s, at!.key!), `${d.id}: ${gives}`).toEqual(told(s, `$${at!.price}`, gives));
  }
});
