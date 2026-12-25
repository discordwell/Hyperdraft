// The frame the common things' questions stand on (mechanics/cage/foes; 2026-12-22): every hook is asked at its place in
// a card and in the turn's end, and the shared operations (goes along, waits, gets out, judged at the door, the push, a
// whole card, a noise again) do what the design's section 3 says, for made-up questions put on two things that no fight
// deals.

import { afterEach, describe, expect, it } from "vitest";
import { caseId, enemyId, mechFoePuts } from "../../../../packages/core/src/index.ts";
import { describeEnemy, foeOrder, plainSentence } from "../../../../packages/wiki/src/behaviour.ts";
import type { Readings } from "../../../../packages/wiki/src/own.ts";
import { checkClaim, simulateFights } from "../../../../packages/wiki/src/simulate.ts";
import { game } from "../../content/index.ts";
import { extraDog } from "../../mechanics/cage/foes/extra_dog.ts";
import type { Foe } from "../../mechanics/cage/foes/foe.ts";
import { FOES, keyOf, ruleOf } from "../../mechanics/cage/foes/index.ts";
import { READINGS } from "../../wiki/readings.ts";
import { cageIn, frightOf, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, playIn, press } from "../helpers/foe-fight.ts";

// The thing with a thousand eyes (nerve 29, push 11) and the hall monitor (nerve 34, push 13): kept for the testers.
const table = FOES as Record<string, Foe>;
const says = (): string => "A made-up question.";
afterEach(() => {
  delete table["eyes"];
  delete table["monitor"];
  table["extra_dog"] = extraDog;
});
const cageOf = (f: FoeFight) => cageIn(f.s, f.game);
const fright = (f: FoeFight, i: number): number => frightOf(f.s, thingAt(f.s, i, f.game), f.game);

describe("the table", () => {
  const kinds = new Set(Object.keys(game.content.enemies).map(keyOf));
  it.each(Object.keys(FOES))("%s names a thing of the game, and asks in one sentence of twenty words at most", (key) => {
    expect(kinds.has(key)).toBe(true);
    for (const hard of [false, true]) {
      const line = FOES[key]!.says(hard, 1);
      expect(line.split(/\s+/).length).toBeLessThanOrEqual(20);
      expect(line).toMatch(/^[A-Z].*[.]$/);
    }
    expect(ruleOf(key).length).toBeGreaterThan(0);
  });
});

// The page hides every hit where the end clears the room (client/turn.tsx `clears`), so the last things shut in may ask nothing
// that costs him health first. Regression (a fresh player, 2026-12-22): Law's Left Hand did, from inside.
describe("a door that shuts on all that is left", () => {
  it.each(Object.keys(FOES))("%s, alone in the cage with five cards left in the hand: costs him nothing", (key) => {
    for (const hard of [false, true]) {
      const end = asShown(foeFight([{ key, in: true }], ["surprise", "duck", "encore", "put_up_bars", "hello"], { bars: 60, hard }));
      expect(end.after.s.screen.screen === "encounter" && end.after.s.screen.enc.outcome === null ? "goes on" : end.lost).toSatisfy((x: unknown) => x === 0 || x === "goes on");
    }
  });
});

// Regression (2026-12-22): the Extra Dog's page said it alternates sitting and fetching, and the Fire Eater's that
// something else comes "when the fight calls for it", so no turn of either could be planned from it.
describe("a move a thing's own rule puts in", () => {
  const putters = Object.values(game.content.enemies).filter((e) => mechFoePuts(game, e.id) !== null);

  it.each(putters.map((e) => [e.name, e] as const))("%s: is no part of its order, and its page and its hover's page say when it comes", (_name, e) => {
    const put = mechFoePuts(game, e.id)!;
    const { pattern } = e;
    expect([...pattern.opener, ...(pattern.then.kind === "cycle" ? pattern.then.order : pattern.then.options.map((o) => o.action))]).not.toContain(put.move);
    expect(describeEnemy(game, e).sentences.map(plainSentence).join(" ")).toContain(put.says);
    expect(foeOrder(game, e)).toContain(put.says);
  });

  /** The claim on the dog's sentence, over a few fights of its room. */
  const held = (readings: Readings) => {
    const e = game.content.enemies[enemyId("beast_a3_extra_dog")]!;
    const tracks = simulateFights(game, 6, [caseId("beast_a3_extra_dog")], readings).enemies.get(e.id)!;
    return checkClaim(describeEnemy(game, e).claims.find((c) => c.kind === "put")!, tracks);
  };

  it("is held in play to a reading of its sentence, which fails a rule that does otherwise and a sentence nobody has read", () => {
    expect(held(READINGS)).toMatchObject({ ok: true });
    const { puts } = extraDog;
    table["extra_dog"] = { ...extraDog, puts: { move: puts!.move, when: (x) => x.kit.loose().length <= 2 } };
    expect(held(READINGS)).toMatchObject({ ok: false });
    table["extra_dog"] = { ...extraDog, says: () => "It sits while two things or more are loose." };
    expect(held(READINGS)).toMatchObject({ ok: false, detail: "the game's wiki has no reading of “It sits while two things or more are loose.”" });
  });
});

// Regression (2026-12-23, the wiki's own check: "Foxhound: opens, 1100 of 4600 differ"): two of the three at Loose Dogs growl
// in place of showing their teeth and then snap, and the page said "Always opens with Show Its Teeth". The hover of one that
// growls had it show its teeth next, over a sign that said it hits for 12.
describe("a move a room has a thing make before its order", () => {
  const rooms = Object.values(game.content.cases).filter((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].some((e) => e.opensWith !== undefined));
  const tracks = simulateFights(game, 4, rooms.map((c) => c.id), READINGS).enemies;
  const kinds = [...new Set(rooms.flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]).flatMap((e) => (e.opensWith === undefined ? [] : [e.enemy])))];

  it.each(kinds)("%s: its page says what it opens with, and where its order goes on, as the fights deal it", (id) => {
    const b = describeEnemy(game, game.content.enemies[id]!);
    const claims = b.claims.filter((c) => c.kind === "opens" || c.kind === "opensWith" || c.kind === "cycle");
    expect(claims.map((c) => c.kind)).toContain("opensWith");
    for (const c of claims) expect(checkClaim(c, tracks.get(id)!, new Map(), new Map(), b.setByFight), `${id}: ${c.kind}`).toMatchObject({ ok: true });
  });
});

describe("waits", () => {
  /** The Eyes keep the Monitor out while they are loose. */
  const keeper: Foe = { says, waits: (x, th) => !x.inside && th.uid !== x.uid };

  // Regression (2026-12-22): one kept by a thing behind it in the row was asked before that one had gone in, and stayed out.
  it("runs in with what kept it on the same card, though that stands behind it", () => {
    table["eyes"] = keeper;
    const f = foeFight([{ key: "monitor", fright: 33 }, { key: "eyes", fright: 28 }], ["encore"]);
    expect(cageOf(playIn(f, 0)).inCage).toEqual([f.things[1], f.things[0]]);
  });
});

describe("what a thing holds", () => {

  it("a fight saved before a thing had a rule goes on, and the thing has its state as the next turn starts", () => {
    const f = foeFight(["eyes", "monitor"]);
    expect(cageOf(f).foes).toBeUndefined();
    let started = 0;
    table["eyes"] = { says, starts: () => void (started += 1), walks: () => void (started += 100) };
    const after = press(f).after;
    expect([Object.keys(cageOf(after).foes!), started]).toEqual([[String(f.things[0])], 1]);
  });
});
