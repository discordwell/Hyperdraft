// Harrow's wiki lists who comes to the office of a morning (wiki/events.ts, written on the wiki's own branch: nothing is
// asked until the file is there). Each is brought to the door here and each answer taken, and what the run has lost and
// gained is laid beside what the file says of it. The rooms with nobody in them, which the file lists too, are filled the same way.

import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ActNo, CaseDef, DoorDef, GameState } from "../../../packages/core/src/index.ts";
import { createLog, doorOpens, leadId, legalActions, observe } from "../../../packages/core/src/index.ts";
import { act, morningsOf, noir } from "../../../packages/content-noir/test/callers-kit.ts";

type Way = { readonly name: string; readonly asks?: string; readonly gives: string };
type Entry = { readonly id: string; readonly kind: string; readonly name: string; readonly ways?: readonly Way[]; readonly note?: string };
const FILE = new URL("../wiki/events.ts", import.meta.url);
const there = existsSync(FILE);
const events = there ? ((await import(/* @vite-ignore */ FILE.href)) as { readonly events: readonly Entry[] }).events : [];

const callers = noir.content.callers!.list.filter((c) => c.on?.answered === undefined);
const door = noir.content.door!.list;
const LEAD: Readonly<Record<number, string>> = { 1: "a1_the_ice_house", 2: "a2_44_bread_over_the_wall", 3: "a3_65_the_client_wants_to_go" };
const RELICS = Object.values(noir.content.relics).filter((r) => r.rarity === "common" && r.maxHp === undefined && r.place === undefined).map((r) => r.id);
const RARES = Object.values(noir.content.cards).filter((c) => c.rarity === "rare").map((c) => c.id);

/** A morning of an act for somebody hurt, with money and one of everything an answer can be paid with. */
function morning(no: ActNo, who: string, more: Partial<GameState["run"]> = {}): GameState {
  const s = morningsOf(no, leadId(LEAD[no]!))(who, { hp: 20, relics: RELICS.slice(0, 1), favors: ["kid_donnelly" as never], leftBehind: { cards: RARES.slice(0, 2), relics: RELICS.slice(5, 7) }, ...more });
  s.run.deck[900 as never] = { uid: 900, card: RARES[3]!, tier: 0, lifetime: "run", bonus: [], origin: "x" } as never;
  return s;
}
/** The morning of day 5 with this one at the door, or nobody where he has nothing for you. */
function doorway(no: ActNo, d: DoorDef, more: Partial<GameState["run"]> = {}): GameState {
  const s = morning(no, callers.find((c) => c.act === no && c.on === undefined)!.id, { day: 5, leads: [{ lead: leadId(LEAD[no]!), lastDay: 6, soured: false }], door: { act: no, came: door.filter((x) => x !== d).map((x) => x.id) }, ...more });
  doorOpens({ game: noir, state: s, log: createLog(false) } as never);
  return s;
}
const offer = (s: GameState) => {
  const o = observe(noir, s).screen;
  return o.view === "board" ? o.door : undefined;
};
/** The cards that are his for the run, and none that a fight deals him. */
const cards = (s: GameState): number => Object.values(s.run.deck).filter((c) => c.lifetime === "run").length;

/** The answer taken, a night's work done on the first card and whatever is laid out left there: what the run has lost and gained, and how many things were laid out. */
function taken(from: GameState, key: string) {
  let s = act(from, key);
  let laid = 0;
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
/** The same out of the file's words. */
function told(from: GameState, asks: string, gives: string) {
  const more = n(gives, /(\d+) more max health/);
  const most = from.run.maxHp - n(asks, /(\d+) of your max health/) + more;
  return {
    gold: n(gives, /\$(\d+)/) - n(asks, /\$(\d+)/),
    health: /all your health back/i.test(gives) ? most : Math.min(most, from.run.hp - n(asks, /^(\d+) health/) + more + n(gives, /heal (\d+)/i)),
    most,
    days: n(asks, /^(a|\d+) days?$/i),
    cards: n(asks, /dead card/) + n(gives, /second copy/) - n(asks, /your best card|a card of yours/i) - n(gives, /remove (a|\d+) cards?/i) - 2 * n(gives, /the oldest card/),
    laid: n(gives, /1 of (\d+)/),
  };
}

describe.skipIf(!there)("Harrow's wiki on who comes to the office", () => {
  it("has everybody who calls and everybody who sells at the door, once", () => {
    expect(events.filter((e) => e.kind !== "room").map((e) => e.id).sort()).toEqual([...callers.map((c) => c.id), ...door.map((d) => `door_${d.id}`)].sort());
  });

  it("says of every answer what it costs and brings", () => {
    for (const c of callers) {
      const ways = events.find((e) => e.id === c.id)?.ways ?? [];
      expect(ways.map((w) => w.name), c.id).toEqual(c.ways.map((w) => w.label));
      for (const [i, w] of c.ways.entries()) {
        const { asks = "", gives } = ways[i]!;
        const what = `${c.id}, ${w.label}: ${asks} / ${gives}`;
        // What comes of it another day is told after what it brings now.
        const later = w.later ?? "";
        expect(gives, what).toContain(later);
        const s = morning(c.act, c.id);
        const did = taken(s, `:${c.id}:${w.id}`);
        const says = told(s, asks, later === "" ? gives : gives.replace(later, ""));
        // "1 of the best cards you ever left behind" has no number to it.
        expect({ ...did, laid: says.laid === 0 ? 0 : did.laid }, what).toEqual(says);
      }
    }
  });

  it("says of everybody at the door what he asks and brings", () => {
    for (const d of door) {
      const { asks = "", gives } = events.find((e) => e.id === `door_${d.id}`)!.ways![0]!;
      const s = doorway(d.acts?.[0] ?? 1, d);
      const at = offer(s);
      if (at === undefined) throw new Error(`${d.id} does not come`);
      const { price, key } = at;
      const [least, most = least] = [...asks.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
      expect(price, `${d.id}: ${asks}`).toBeGreaterThanOrEqual(least!);
      expect(price, `${d.id}: ${asks}`).toBeLessThanOrEqual(most!);
      // What suits you is a card or a relic, and a relic may bring health of its own.
      if (!("suits" in d.sells)) expect(taken(s, key!), `${d.id}: ${gives}`).toEqual(told(s, `$${price}`, gives));
    }
  });

  it("says how hurt you are when the doctor comes up", () => {
    const doc = door.find((d) => d.id === "doc")!;
    const comes = Array.from({ length: 100 }, (_, i) => i + 1).filter((hp) => offer(doorway(1, doc, { hp, maxHp: 100 })) !== undefined);
    expect(events.find((e) => e.id === "door_doc")!.note).toContain(`${comes.at(-1)}%`);
  });

  it("says what makes the super dearer: a card the shop took out, and no other", () => {
    const janitor = door.find((d) => d.id === "super")!;
    const asks = (s: GameState, removals = s.run.removals): number => offer(doorway(1, janitor, { deck: s.run.deck, removals }))!.price;
    const s = morning(1, "the_barber_on_ninth");
    const study = act(s, ":trim");
    const trimmed = act(study, legalActions(noir, study)[0]!.key);
    expect([cards(trimmed) - cards(s), asks(trimmed) - asks(s), asks(s, 1) > asks(s)]).toEqual([-1, 0, true]);
    expect(events.find((e) => e.id === "door_super")!.ways![0]!.asks).toMatch(/shop/i);
  });
});

describe.skipIf(!there)("Harrow's wiki on a fight with nobody in it", () => {
  const rooms = events.filter((e) => e.kind === "room");
  it("says of each step what it asks for, and what filling it pays", () => {
    expect(rooms.length).toBeGreaterThan(0);
    for (const v of rooms) {
      const { beats, optional } = noir.content.cases[v.id as never] as CaseDef;
      const steps = [...beats.flatMap((b) => b.steps), ...(optional === null ? [] : [optional])], ways = v.ways ?? [];
      expect(ways.length, v.id).toBe(steps.length);
      for (const [i, s] of steps.entries()) {
        const { gives, asks = "" } = ways[i]!, goal = "goals" in s ? s.goals[0]! : s.goal;
        expect(goal.goal === "symbols" && n(asks, /^(\d+) of/) === goal.count, `${v.id}: ${asks}`).toBe(true);
        const gold = JSON.stringify("goals" in s ? s : s.reward).match(/"grant":"gold","amount":(\d+)/)?.[1];
        expect(n(gives, /\$(\d+)/), `${v.id}: ${gives}`).toBe(Number(gold ?? 0));
      }
    }
  });
});
