// The marks of an answer (mechanics/train/hear.ts): a carriage that answers is told before it does anything and once it has,
// with whatever it sets off in between, and what is bolted on is told so too. The page moves by them; a fight knows
// nothing of them.

import { describe, expect, it, vi } from "vitest";
import type { CardUid, GameEvent, LogEntry } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { CARD_KEYS, FIGHT_KEYS, FITTING_KEYS, STARTER, card, fight, fitting } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { boltedOf } from "../mechanics/train/bolted.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { fightStart } from "../players/record.ts";
import type { Fight } from "./helpers/card-fights.ts";
import { ride } from "./helpers/card-fights.ts";
import { encOf, flat } from "./helpers/ahead.ts";
import { act } from "./helpers/train-fixture.ts";

const MARKS: ReadonlySet<string> = new Set(["reply", "replied", "works", "worked"]);
const quiet = vi.hoisted(() => ({ on: false }));
vi.mock("../../../packages/core/src/index.ts", async (original) => {
  const core = await original<typeof import("../../../packages/core/src/index.ts")>();
  const emitMech: typeof core.emitMech = (es, by, ev, ...rest) => (quiet.on && MARKS.has(ev) ? undefined : core.emitMech(es, by, ev, ...rest));
  return { ...core, emitMech };
});

/** What `go` answers with none of the marks told. */
function unmarked<T>(go: () => T): T {
  quiet.on = true;
  try {
    return go();
  } finally {
    quiet.on = false;
  }
}

type Mech = Extract<GameEvent, { readonly e: "mech" }>;
const isMark = (e: LogEntry): e is Mech => !("block" in e) && e.e === "mech" && e.by === "train" && MARKS.has(e.ev);
const bare = (log: readonly LogEntry[]): LogEntry[] => log.flatMap((x): LogEntry[] => ("block" in x ? [{ ...x, children: bare(x.children) }] : isMark(x) ? [] : [x]));

function roller(seed: number): (n: number) => number {
  let x = seed >>> 0 || 1;
  return (n) => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return Math.floor((x / 2 ** 32) * n);
  };
}

describe("the marks of an answer change nothing", () => {
  const listeners = CARD_KEYS.filter((k) => KINDS[k].coupled[0].some((a) => a.do === "on"));

  it("fights played through with them and without go the same way, tell the same and are forecast the same", () => {
    const told = { reply: 0, replied: 0, works: 0, worked: 0 };
    let turns = 0;
    for (const [i, key] of FIGHT_KEYS.entries()) {
      const roll = roller(7919 * (i + 1));
      const deck = [...STARTER.slice(roll(8)).map((k) => ({ card: card(k), tier: 0 })), ...Array.from({ length: 12 }, () => ({ card: card(listeners[roll(listeners.length)]!), tier: roll(2) }))];
      const relics = FITTING_KEYS.filter((k) => !k.startsWith("berth") && roll(3) === 0).map(fitting);
      let s = fightStart(game, { caseId: fight(key), deck, relics, hp: 80, maxHp: 80, flatcars: 4 + roll(5), seed: 1 + roll(100000) });
      for (let k = 0; k < 60 && encOf(s) !== null; k++) {
        const all = legalActions(game, s);
        // The train is laid along with the turn's end, so an end now and then lays a hand on it.
        const ends = roll(3) === 0;
        const next = all.filter((l) => ends === l.key.startsWith("endTurn"));
        const { key: does, action } = (next.length > 0 ? next : all)[roll((next.length > 0 ? next : all).length)]!;
        if (does.startsWith("endTurn:") && encOf(s)?.pending === null) {
          const payload = does.slice("endTurn:".length);
          expect(unmarked(() => turnAhead(game, s, payload)), `${key} ${k} ${does}`).toEqual(turnAhead(game, s, payload));
          turns++;
        }
        const [a, b] = [step(game, s, action), unmarked(() => step(game, s, action))];
        if (!a.ok || !b.ok) throw new Error(`${key} ${k}: ${does} was rejected`);
        expect(JSON.stringify(b.state), `${key} ${k} ${does}`).toBe(JSON.stringify(a.state));
        expect(b.events, `${key} ${k} ${does}`).toEqual(bare(a.events));
        for (const e of flat(a.events)) if (isMark(e)) told[e.ev as keyof typeof told]++;
        s = a.state;
      }
    }
    expect([told.replied, told.worked]).toEqual([told.reply, told.works]);
    expect(told.reply).toBeGreaterThan(150);
    expect(told.works).toBeGreaterThan(50);
    expect(turns).toBeGreaterThan(100);
  }, 120_000);
});

describe("an answer is told", () => {
  /** What a step did to be seen, each mark and activation with its carriage's card: "reply ratchet". */
  function told(f: Fight, does: string): string[] {
    const kind = (uid: unknown): string => String(f.s.run.deck[uid as CardUid]?.card);
    return flat(act(f.s, does, f.game).events).flatMap((e) => {
      if (e.e === "hit" && e.target.unit === "enemy") return [`hit ${e.amount}`];
      if (e.e === "block" && e.unit.unit === "player" && e.delta > 0) return [`block ${e.delta}`];
      if (e.e !== "mech" || e.by !== "train" || !["firing", "fire", "reply", "replied", "works", "worked"].includes(e.ev)) return [];
      return [e.ev.startsWith("work") ? `${e.ev} ${e.n}` : `${e.ev} ${kind(e.about?.card)}${e.ev === "replied" && e.n > 0 ? ` ${e.n}` : ""}`];
    });
  }
  const foe = (f: Fight): string => `e${encOf(f.s)!.enemies[0]!.uid}`;
  /** What the first card of the hand does played, past its own Block. */
  const brace = (f: Fight, i = 0): string[] => told(f, `play:${f.hand[i]!}`).slice(1);

  it("by each carriage from its reply to its replied, front to back, and by none whose time has not come", () => {
    const f = ride({ hand: ["brace"], cars: ["kitchen_car", "graze", "kitchen_car"] });
    expect(brace(f)).toEqual(["reply kitchen_car", "hit 4", "replied kitchen_car", "reply kitchen_car", "hit 4", "replied kitchen_car"]);
  });

  it("with all it sets off in between", () => {
    const f = ride({ cars: ["steam_hammer", "overtime"] });
    const all = told(f, "endTurn:");
    const from = all.indexOf("reply overtime");
    expect(all.slice(from, all.indexOf("replied overtime") + 1).filter((x) => !x.startsWith("hit"))).toEqual(["reply overtime", "firing steam_hammer", "fire steam_hammer", "replied overtime"]);
  });

  it("with what it promises for the next turn, of which nothing else is told then: cards, or a carriage back", () => {
    const f = ride({ hand: ["loose_coupling"], cars: ["spare_parts", "graze"] });
    expect(told(f, `play:${f.hand[0]!}`).filter((x) => x.startsWith("repl"))).toEqual(["reply spare_parts", "replied spare_parts 1"]);
    expect(told(ride({ energy: 2, cars: ["chew_the_cud"] }), "endTurn:").filter((x) => x.startsWith("repl"))).toEqual(["reply chew_the_cud", "replied chew_the_cud 4"]);
  });

  it("by the Slingshot that has a Cinder played deal what it deals, which throws it, and by none where a fitting does", () => {
    const f = ride({ hand: ["cinder"], cars: ["coal_shovel", "slingshot", "slingshot+"], fittings: ["asbestos_gloves"] });
    const [from] = flat(act(f.s, `play:${f.hand[0]!}:${foe(f)}`, f.game).events).flatMap((e) => (e.e === "mech" && e.ev === "reply" ? [e.about?.block] : []));
    expect(from).toBe(2);
    expect(told(f, `play:${f.hand[0]!}:${foe(f)}`)).toEqual(["reply slingshot", "hit 10", "replied slingshot"]);
    const g = ride({ hand: ["cinder"], fittings: ["asbestos_gloves"] });
    expect(told(g, `play:${g.hand[0]!}:${foe(g)}`)).toEqual(["hit 4"]);
  });

  it("by a fitting as which of those with a rule it is, until it has", () => {
    const f = ride({ hand: ["brace", "brace"], fittings: ["old_flatcar", "brass_boiler", "spark_arrestor"] });
    const carried = boltedOf(f.game, f.s.run, "normal").map((b) => b.key);
    expect(brace(f)).toEqual([`works ${carried.indexOf("spark_arrestor")}`, "hit 3", "worked 0"]);
  });
});
