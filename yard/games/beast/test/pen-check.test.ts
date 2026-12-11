// `pen.check` (T4 unit pen; synthesis 11.1 and 19.3's last rows): the pen's data on content holds the rules, and each
// way to break them, planted as JSON on the fixture, is a fault naming the card, the thing or the status.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardDef, EnemyDef, Game, Json, MechFault, Op } from "../../../packages/core/src/index.ts";
import { penCheck, parseCard, parseThing } from "../mechanics/pen/data.ts";
import { kindId } from "../mechanics/pen/cards.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import { PEN } from "../mechanics/types.ts";
import { fixture, thingIdOf, withContent } from "./helpers/pen-fixture.ts";

/** The fault of a code whose words hold `words`, or undefined. */
const found = (game: Game, code: string, words: string | RegExp): MechFault | undefined =>
  penCheck(game).find((f) => f.code === code && (typeof words === "string" ? f.message.includes(words) : words.test(f.message)));

/** The fixture with one card's faces rewritten (a JSON plant). */
function withCard(key: KindKey, change: (def: ActionCardDef) => ActionCardDef): Game {
  const id = kindId(key);
  return withContent((c) => ({ ...c, cards: { ...c.cards, [id]: change(c.cards[id] as ActionCardDef) } }));
}

/** Both faces' operations rewritten the same way. */
const faces = (def: ActionCardDef, ops: (effect: readonly Op[]) => readonly Op[]): ActionCardDef => ({ ...def, base: { ...def.base, effect: ops(def.base.effect) }, upgraded: { ...def.upgraded, effect: ops(def.upgraded.effect) } });

describe("pen.check on the fixture", () => {
  it("the fixture's 32 kinds, its things and its statuses hold the rules", () => {
    expect(penCheck(fixture)).toEqual([]);
  });

  it("a thing's and a card's data parse at the boundary, and what does not parse says why", () => {
    expect(parseThing({ strain: 6, cls: "safe" })).toEqual({ strain: 6, cls: "safe" });
    expect(parseThing({ strain: 6, cls: "apollyon" })).toMatch(/no class/);
    expect(parseThing({ strain: -1, cls: "safe" })).toMatch(/no strain/);
    expect(parseThing({ strain: 6, cls: "safe", nerve: 8 })).toMatch(/does not read: nerve/);
    expect(parseCard({ group: "pot", route: "pot", loud: { base: 1, upgraded: 1 } })).toEqual({ group: "pot", route: "pot", loud: { base: 1, upgraded: 1 } });
    expect(parseCard({ group: "pot", loud: { base: 1 } })).toMatch(/Loud number/);
    expect(parseCard(undefined)).toMatch(/missing/);
  });
});

describe("19.3's breaks of pen.check, each planted as JSON and caught", () => {
  it("break: a card with a mech event the pen does not know, caught by pen.check", () => {
    const g = withCard("put_up_bars", (d) => faces(d, (e) => [{ op: "mech", id: PEN, ev: "walls", n: 6 } as Op, ...e.slice(1)]));
    expect(found(g, "card", "says walls to the pen, an event it does not know")).toBeDefined();
  });

  it("break: an aimed card with no aimed, caught by pen.check", () => {
    const g = withCard("surprise", (d) => faces(d, (e) => e.filter((o) => !(o.op === "mech" && o.ev === "aimed"))));
    expect(found(g, "card", "does not lead with aimed")).toBeDefined();
  });

  it("an aimed word with no target, caught by pen.check", () => {
    const g = withCard("surprise", (d) => faces(d, (e) => e.map((o) => (o.op === "mech" && o.ev === "scare" ? ({ op: "mech", id: PEN, ev: "scare", n: 5 } as Op) : o))));
    expect(found(g, "card", "scare has no target")).toBeDefined();
  });

  it("break: a power not used up, caught by pen.check", () => {
    const g = withCard("megaphone", (d) => ({ ...d, base: { ...d.base, keywords: [] } }));
    expect(found(g, "card", "lays the power megaphone and is not used up")).toBeDefined();
    expect(penCheck(g).filter((f) => f.path.endsWith(".upgraded"))).toEqual([]);
  });

  it("break: a core damage on a card, caught by pen.check", () => {
    const g = withCard("surprise", (d) => faces(d, (e) => [...e.slice(0, 1), { op: "damage", amount: 5, times: 1, target: { sel: "chosen" } } as Op, ...e.slice(1)]));
    expect(found(g, "card", "lowers a thing's health by a core damage")).toBeDefined();
  });

  it("break: a status that lowers health, put on a thing by a card, caught by pen.check", () => {
    const stated: Game = { ...fixture, statuses: [...fixture.statuses!, { id: "jitters", behaviour: "overTime", ticks: "afterHurt", name: "Jitters" }] };
    expect(penCheck(stated)).toEqual([]);
    const jitters = { op: "applyStatus", status: "jitters", stacks: 2, target: { sel: "chosen" } } as unknown as Op;
    const g = withCard("surprise", (d) => faces(d, (e) => [e[0]!, jitters, ...e.slice(1)]));
    expect(found({ ...g, statuses: stated.statuses! }, "status", "puts Jitters on a thing, a status that lowers health over time")).toBeDefined();
  });

  it("a Loud number that is not last, or that its data does not say, caught by pen.check", () => {
    const first = withCard("put_up_bars", (d) => faces(d, (e) => [e[e.length - 1]!, ...e.slice(0, -1)]));
    expect(found(first, "card", "Loud number is not its last operation")).toBeDefined();
    const louder = withCard("put_up_bars", (d) => ({ ...d, mech: { [PEN]: { group: "starter", loud: { base: 2, upgraded: 1 } } as unknown as Json } }));
    expect(found(louder, "card", "data says Loud 2 and its base face is Loud 1")).toBeDefined();
  });

  it("a thing with no strain or class, and a thing's word to the pen it does not know, caught by pen.check", () => {
    const id = thingIdOf("moth");
    const bare = withContent((c) => ({ ...c, enemies: { ...c.enemies, [id]: { ...(c.enemies[id] as EnemyDef), mech: {} } } }));
    expect(found(bare, "thing", "pen data is missing")).toBeDefined();
    const loud = withContent((c) => {
      const def = c.enemies[id] as EnemyDef;
      const actions = def.pattern.actions.map((a, i) => (i === 0 ? { ...a, effect: [...a.effect, { op: "mech", id: PEN, ev: "lock", n: 0 } as Op] } : a));
      return { ...c, enemies: { ...c.enemies, [id]: { ...def, pattern: { ...def.pattern, actions: actions as unknown as typeof def.pattern.actions } } } };
    });
    expect(found(loud, "thing", "says lock to the pen")).toBeDefined();
  });

  it("a case whose hiders are not in its room, or are not a list, caught by pen.check", () => {
    const [cid, c] = Object.entries(fixture.content.cases)[0]!;
    const listing = (hides: Json): Game => withContent((x) => ({ ...x, cases: { ...x.cases, [cid]: { ...c, mech: { [PEN]: { hides } } } } }));
    expect(penCheck(listing([c.enemies[0]!.enemy]))).toEqual([]);
    expect(found(listing(["nobody"]), "case", "says nobody hides in it, and no nobody is in its room")).toBeDefined();
    expect(found(listing(true), "case", "says hides with something other than a list")).toBeDefined();
  });

  it("a card with no pen data that speaks to the pen, caught by pen.check", () => {
    const g = withCard("put_up_bars", (d) => {
      const { mech: _m, ...rest } = d;
      return rest as ActionCardDef;
    });
    expect(found(g, "card", "pen data is missing")).toBeDefined();
    expect(Object.values(fixture.content.cards).filter((c: CardDef) => c.type === "junk").length).toBe(1);
  });
});
