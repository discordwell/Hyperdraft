// Nobody of weight falls before it has shown what it does: until then no hit takes it below a quarter of its health, and the card,
// the bar's floor and the sign say so with one number. A stranger killed the Hornet on turn two and wrote "I never saw what it does",
// and the hard kings of Act 3 fell on turns one to three before they had acted (2026-12-23).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { beastsIn } from "../../mechanics/beasts.ts";
import type { Tried } from "../engine.tsx";
import { engine } from "../engine.tsx";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
const over = (state: GameState): boolean => state.screen.screen !== "encounter";
/** A fight on Hard, a hand of Cuts that each take more than anything here has, and more health than anything here takes. */
function facing(fight: string, opens?: readonly string[]): GameState {
  for (let n = 1; n < 40; n++) {
    const state = newRun(game, { seed: seed(n), difficulty: "hard", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
    Object.assign(state.run, { act: Number(fight[1]), hp: 900, maxHp: 900 });
    startEncounter({ game, state, log: createLog(false) }, { caseId: fight as never, soured: false, street: null });
    // Those of the room alone, without who comes in on Hard.
    Object.assign(enc(state), { waves: [] });
    if (opens === undefined || enc(state).enemies.every((e, i) => e.intent!.action === (opens[i] as never))) return hers(state);
  }
  throw new Error("no such opening");
}
/** Her turn, with all she needs to kill anything that can be killed. */
function hers(state: GameState): GameState {
  if (over(state)) return state;
  Object.assign(enc(state).player, { energy: 9 });
  enc(state).player.statuses.grit = 900;
  for (const e of enc(state).enemies) e.block = 0;
  return state;
}
const uidOf = (state: GameState, kind: string): number => enc(state).enemies.find((e) => (e.enemy as string) === kind)!.uid;
const does = (state: GameState, key: Parameters<typeof engine.step>[1]): GameState => {
  const r = engine.step(state, key);
  if (!r.ok) throw new Error(`refused: ${key}`);
  return r.state;
};
const cutAt = (state: GameState, uid: number) => engine.legal(engine.observe(state)).find((l) => l.key.startsWith("play:") && l.key.endsWith(`:e${uid}`))!.key;
const cut = (state: GameState, uid: number): GameState => does(state, cutAt(state, uid));
const ended = (state: GameState): GameState => hers(does(state, engine.legal(engine.observe(state)).find((l) => l.action.t === "endTurn")!.key));
/** What stands on the page for it: the health a Cut leaves it, the floor of its bar, its sign's number, and what the sign says. */
function page(state: GameState, uid: number) {
  const o = engine.observe(state) as Tried;
  if (o.screen.view !== "encounter") throw new Error("the fight is over");
  const signs = o.screen.enemies.find((e) => e.uid === uid)!.traits ?? [], keeps = signs.find((t) => (t.id as string) === "keeps");
  return { card: o.tries![cutAt(state, uid)]![uid], floor: beastsIn(o.screen)?.floors[uid], sign: keeps?.n, says: keeps?.says, rule: signs.find((t) => (t.id as string) === "strikesFirst")?.says };
}
/** It is held at a quarter: all of the page says so, and one Cut and the next leave it there. */
function held(state: GameState, uid: number, until: string, rule = `Until ${until}, no hit takes it below a quarter.`): GameState {
  const { maxHp } = enc(state).enemies.find((e) => e.uid === uid)!, quarter = Math.ceil(maxHp / 4);
  expect(page(state, uid)).toEqual({ card: quarter, floor: quarter, sign: quarter, says: `That is ${quarter}.`, rule });
  const hit = cut(state, uid);
  expect(enc(hit).enemies.find((e) => e.uid === uid)!.hp).toBe(quarter);
  expect(page(hit, uid).card).toBe(quarter);
  expect(enc(cut(hit, uid)).enemies.find((e) => e.uid === uid)!.hp).toBe(quarter);
  return hit;
}
/** Nothing holds it: no floor, no sign, no rule, and a Cut kills it, as the card says. */
function falls(state: GameState, uid: number): GameState {
  expect(page(state, uid)).toEqual({ card: 0, floor: undefined, sign: undefined, says: undefined, rule: undefined });
  const hit = cut(state, uid);
  expect(over(hit) || enc(hit).enemies.every((e) => e.uid !== uid)).toBe(true);
  return hit;
}

describe("no hit takes it below a quarter", () => {
  it("before a move of its own: the Hornet until it has stung her, the Lord at the Claw until the claw has come down", () => {
    let state = facing("a1_hornet");
    const hornet = uidOf(state, "hornet");
    for (const shows of ["bites", "circles", "sting"]) {
      expect(enc(state).enemies[0]!.intent!.action).toBe(shows);
      state = ended(held(state, hornet, "it has stung you or carried you off"));
    }
    expect(over(falls(state, hornet))).toBe(true);

    let suit = facing("a3_nineteen");
    const claw = uidOf(suit, "lord_claw");
    // His signs stand on the suit's plate, so the words name him.
    const words = ["the claw has come down once", "Until the claw has come down once, no hit takes the Lord at the Claw below a quarter."] as const;
    suit = ended(held(ended(held(suit, claw, ...words)), claw, ...words));
    falls(suit, claw);
  });

  it("before a move of another's: the Lord of the Nape, until the leg has come down, and it may come down on him", () => {
    const until = "the King's leg has come down once";
    let state = facing("a3_back");
    const [nape, left, right] = ["lord_nape", "lord_left", "lord_right"].map((kind) => uidOf(state, kind)) as [number, number, number];
    falls(state, left);
    state = ended(held(cut(cut(state, left), right), nape, until));
    held(state, nape, until);
    // She strikes nobody, so his is the hardest blow, and the leg takes what no hit of hers could.
    const { hp, maxHp } = enc(state).enemies.find((e) => e.uid === nape)!, down = ended(state);
    expect(hp - 50).toBeLessThan(Math.ceil(maxHp / 4));
    expect(enc(down).enemies.find((e) => e.uid === nape)!.hp).toBe(hp - 50);
    expect(over(falls(down, nape))).toBe(true);
  });

  it("before it has made any move: the King's Tongue", () => {
    const state = facing("a3_tongue"), tongue = uidOf(state, "kings_tongue");
    const next = ended(held(state, tongue, "it has had a turn"));
    expect(over(falls(next, tongue))).toBe(true);
  });

  it("when it is the last of its kind: a Courser, once the other is dead, until it has run her down", () => {
    const words = ["it has run you down", "Once the other is dead: until it has run you down, no hit takes it below a quarter."] as const;
    for (const opens of [["looks", "looks"], ["runs", "runs_on"]]) {
      const state = facing("a3_coursers", opens), one = enc(state).enemies[0]!.uid, two = enc(state).enemies[1]!.uid;
      // While both stand the rule is there to be read, and neither is held.
      for (const uid of [one, two]) expect(page(state, uid)).toEqual({ card: 0, floor: undefined, sign: undefined, says: undefined, rule: words[1] });
      let alone = cut(state, one);
      if (opens[0] === "looks") alone = ended(held(alone, two, ...words));
      expect(over(falls(ended(held(alone, two, ...words)), two))).toBe(true);
    }
  });

  it("but not a Courser she had lower than that before the other died, nor one that came with another beast", () => {
    const state = facing("a3_coursers"), one = enc(state).enemies[0]!.uid, two = enc(state).enemies[1]!.uid;
    enc(state).enemies[1]!.hp = 20;
    expect(over(cut(cut(state, one), two))).toBe(true);
    for (const room of ["a3_petitions", "a3_kennels"]) { const other = facing(room); falls(other, uidOf(other, "courser")); }
  });

  it("no longer than the turn it had for it: what she kept back or fed can fall when that turn is over", () => {
    const state = facing("a1_hornet"), hornet = uidOf(state, "hornet");
    let now = ended(ended(state));
    expect(enc(now).enemies[0]!.intent!.action).toBe("sting");
    // The sting is lost, as a fed foe's move is: the order goes on without it.
    enc(now).enemies[0]!.intent = { ...enc(now).enemies[0]!.intent!, hesitate: true };
    now = ended(now);
    expect(over(falls(now, hornet))).toBe(true);
  });
});
