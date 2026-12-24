// What five of the King's court ask, each on the turn a strong hand would win: the Gentlemen of the Seam take of a moult's Might, a Courser
// looks away from one hard hit, the Doorhead shuts at one, the Tongue's guards come at once, and the Dowager eats what is left of the shell it climbed out of.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { MoultView } from "../mechanics/moult.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
/** A fight of the third act, her deck these cards, all in her hand, so much Shell on her. */
function facing(fight: string, cards: readonly string[], shell = 30, n = 4): GameState {
  const state = newRun(game, { seed: seed(n), difficulty: "regular", deck: cards.map((card) => ({ card, upgraded: false })) } as never);
  state.run.act = 3 as never;
  state.run.relics = [];
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight as never, soured: false, street: null });
  Object.assign(enc(state).player, { energy: 9, block: shell });
  return state;
}
const foes = (state: GameState, kind: string) => enc(state).enemies.filter((e) => (e.enemy as string).startsWith(kind));
const seen = (state: GameState) => {
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen;
};
const signs = (state: GameState, kind: string): readonly string[] => seen(state).enemies.filter((e) => (e.enemy as string).startsWith(kind)).flatMap((e) => (e.traits ?? []).map((t) => t.id as string));
function does(state: GameState, which: (a: ReturnType<typeof legalActions>[number]["action"]) => boolean): GameState {
  const found = legalActions(game, state).find(({ action }) => which(action));
  if (found === undefined) throw new Error("not to be done");
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
}
const play = (state: GameState, card: string, uid?: number): GameState => does(state, (a) => a.t === "play" && state.run.deck[a.card]!.card === (card as never) && (uid === undefined || a.target === uid));
const moult = (state: GameState): GameState => does(state, (a) => a.t === "mech");
const ended = (state: GameState): GameState => does(state, (a) => a.t === "endTurn");
const canHit = (state: GameState, uid: number): boolean => legalActions(game, state).some(({ action: a }) => a.t === "play" && a.target === uid);

describe("Gentlemen of the Seam", () => {
  const might = (state: GameState) => enc(state).player.statuses.grit;
  const theirs = (state: GameState) => foes(state, "seam_louse").map((e) => e.statuses.grit);
  const foretold = (state: GameState) => (seen(state).mech!["moult"] as unknown as MoultView).moult.might;

  it("take 2 each of a moult's Might, but for those she has hit this turn, as the button says before", () => {
    const state = facing("a3_seam", ["cut", "swing", "cut"]), [first] = foes(state, "seam_louse");
    expect([foretold(state), might(moult(state)), theirs(moult(state))]).toEqual([0, 0, [2, 2, 2]]);
    const one = play(state, "cut", first!.uid);
    expect([foretold(one), might(moult(one)), theirs(moult(one))]).toEqual([2, 2, [0, 2, 2]]);
    const all = play(state, "swing");
    expect([foretold(all), might(moult(all)), theirs(moult(all))]).toEqual([6, 6, [0, 0, 0]]);
    // The next turn is another.
    expect(signs(ended(all), "seam_louse").filter((id) => id === "thirsty")).toHaveLength(3);
  });

  it("take no more than there is", () => {
    const small = facing("a3_seam", ["cut"], 15);
    expect([foretold(small), might(moult(small)), theirs(moult(small))]).toEqual([0, 0, [2, 1, 0]]);
  });
});

describe("Courser", () => {
  /** The first turn on which one of the two stops to look: so much Might on her, a Cut being 6 and it, and so much Shell. */
  const looking = (might: number, shell = 0): GameState => {
    let state = facing("a3_coursers", ["cut", "cut", "cut"]);
    Object.assign(state.run, { hp: 900, maxHp: 900 });
    while (!looker(state)) state = ended(state);
    Object.assign(enc(state).player, { energy: 9, block: shell });
    enc(state).player.statuses.grit = might;
    return state;
  };
  const looker = (state: GameState) => enc(state).enemies.find((e) => e.intent!.action === ("looks" as never));
  const cut = (state: GameState) => play(state, "cut", looker(state)!.uid);
  const its = (state: GameState, uid: number) => seen(state).enemies.find((e) => e.uid === uid)!;
  const sees = (state: GameState): boolean => its(state, looker(state)!.uid).traits!.some((t) => (t.id as string) === "sees");
  /** What it runs for when that turn is over. */
  const runs = (state: GameState) => its(ended(state), looker(state)!.uid).intent!.parts.flatMap((p) => (p.part === "hit" ? [[p.perHit, p.hits]] : []));

  it("runs at double what it saw with less than 15 Shell on, and not at 15", () => {
    expect([sees(looking(0, 14)), runs(looking(0, 14))]).toEqual([true, [[18, 3]]]);
    expect([sees(looking(0, 15)), runs(looking(0, 15))]).toEqual([false, [[9, 3]]]);
  });

  // 2026-12-23: where both look at once, the bite of the first took her under 15 as the foes moved, and the second then said 54 for a run of 27.
  it("says of the run it draws back what then comes, when another has bitten into her Shell first", () => {
    const both = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => facing("a3_coursers", ["cut", "cut", "cut"], 15, n)).find((state) => enc(state).enemies.every((e) => e.intent!.action === ("looks" as never)))!;
    const said = seen(both).enemies.map((e) => e.intent!.parts.flatMap((p) => (p.part === "mech" ? [p.n] : [])));
    expect(said).toEqual([[27], [27]]);
    expect(seen(ended(both)).enemies.map((e) => e.intent!.parts.flatMap((p) => (p.part === "hit" ? [p.perHit * p.hits] : [])))).toEqual(said);
  });

  it("looks away from one hit of 20, and from no two of 19", () => {
    const hard = cut(looking(14)), short = cut(cut(looking(13)));
    expect([sees(hard), runs(hard)]).toEqual([false, [[9, 3]]]);
    expect([sees(short), runs(short)]).toEqual([true, [[18, 3]]]);
  });
});

describe("Doorhead", () => {
  /** It is about to butt, and so much Might is on her: a Cut is 6 and it, a Swing 5 and it. */
  const start = (might: number) => {
    const state = facing("a3_embrasure", ["cut", "swing", "four", "cut", "cut"], 60), door = foes(state, "doorhead")[0]!;
    door.block = 0;
    enc(state).player.statuses.grit = might;
    return state;
  };
  const shows = (state: GameState) => foes(state, "doorhead")[0]!.intent!.action;

  it("stands open as she walks in, in both its rooms, with 13 to come three times", () => {
    for (const room of ["a3_embrasure", "a3_passage"]) {
      const state = facing(room, ["cut"], 90), blow = (s: GameState) => seen(s).enemies[0]!.intent!.parts.flatMap((part) => (part.part === "hit" ? [[part.perHit, part.hits]] : []));
      expect([shows(state), blow(state), canHit(state, enc(state).enemies[1]!.uid)], room).toEqual(["butts", [[13, 3]], true]);
      expect(shows(ended(state)), room).toBe("shut");
    }
  });

  it("shuts at one hit of 20: 25 Shell, no blow, and nobody behind it can be hit until its next move", () => {
    const state = start(14), [door] = foes(state, "doorhead"), [gunner] = foes(state, "master_gunner");
    expect([shows(state), canHit(state, gunner!.uid)]).toEqual(["butts", true]);
    const shut = play(state, "cut", door!.uid);
    expect([shows(shut), canHit(shut, gunner!.uid), foes(shut, "doorhead")[0]!.block]).toEqual(["shut", false, 25]);
    // A moult does not open it.
    expect(shows(moult(shut))).toBe("shut");
    const after = ended(shut);
    expect(enc(after).player.block).toBe(60);
    // The blow it was kept from is still to come.
    expect([shows(after), canHit(after, gunner!.uid)]).toEqual(["butts", true]);
  });

  it("once shut holds until its next move, whatever she deals: a quarter is left, the sign says how much, and its blow comes", () => {
    const state = start(74), uid = foes(state, "doorhead")[0]!.uid, shut = play(play(state, "cut", uid), "cut", uid), [door] = foes(shut, "doorhead"), quarter = Math.ceil(door!.maxHp / 4);
    expect([shows(shut), door!.hp]).toEqual(["shut", quarter]);
    expect(seen(shut).enemies.find((e) => e.uid === door!.uid)!.traits!.find((t) => (t.id as string) === "shutDoor")).toMatchObject({ n: quarter });
    const after = ended(play(shut, "cut", uid));
    expect([shows(after), foes(after, "doorhead")[0]!.hp]).toEqual(["butts", quarter]);
  });

  it("and the Master Gunner behind it say a turn before what they strike for next turn, and strike for that", () => {
    // The 39 of the one and the 60 of the other came on turn 2, and turn 1 told of neither (2026-12-23).
    const said = (state: GameState) => seen(state).enemies.map((e) => e.traits!.find((t) => (t.id as string) === "next")?.n ?? 0);
    const strikes = (state: GameState) => seen(state).enemies.map((e) => e.intent!.parts.reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0));
    // Seed 8: the Gunner has one in the claw already.
    const first = facing("a3_embrasure", ["cut"], 60, 8);
    expect([said(first), strikes(first)]).toEqual([[0, 60], [39, 0]]);
    for (let state = first, turn = 1; turn < 7; turn++) {
      Object.assign(state.run, { hp: 900, maxHp: 900 });
      foes(state, "master_gunner")[0]!.statuses.shaken = turn === 4 ? 2 : 0;
      const before = said(state);
      state = ended(state);
      expect(strikes(state)).toEqual(before);
    }
    const open = start(14);
    expect([said(open)[0], said(play(open, "cut", foes(open, "doorhead")[0]!.uid))[0]]).toEqual([0, 39]);
  });

  it("takes a smaller hit and stays open, however many there are", () => {
    const state = start(13), [door] = foes(state, "doorhead"), one = play(state, "cut", door!.uid), more = play(one, "four", door!.uid);
    expect([shows(one), door!.hp - foes(one, "doorhead")[0]!.hp]).toEqual(["butts", 19]);
    expect([shows(more), foes(one, "doorhead")[0]!.hp - foes(more, "doorhead")[0]!.hp > 20]).toEqual(["butts", true]);
  });

  it("stays open for her who hits only what is behind it", () => {
    const state = start(14), [gunner] = foes(state, "master_gunner");
    expect(shows(play(state, "cut", gunner!.uid))).toBe("butts");
  });

  it("is shut by a hard blow at everybody before that reaches the Gunner, and not by a small one", () => {
    const left = (might: number) => { const state = start(might); return foes(state, "master_gunner")[0]!.hp - foes(play(state, "swing"), "master_gunner")[0]!.hp; };
    expect([left(14), left(15)]).toEqual([19, 0]);
  });
});

describe("The King's Tongue", () => {
  const order = (state: GameState) => seen(state).enemies[0]!.traits!.find((t) => (t.id as string) === "order")!.name;
  const with_ = (name: string, cards: readonly string[], shell: number) => Array.from({ length: 80 }, (_, i) => facing("a3_tongue", cards, shell, i + 1)).find((s) => order(s) === name)!;

  it("never begins with Nobody strikes", () => {
    const first = new Set(Array.from({ length: 80 }, (_, i) => order(facing("a3_tongue", ["cut"], 0, i + 1))));
    expect(first.has("Nobody strikes")).toBe(false);
    expect(first.size).toBe(4);
  });

  it("holds each order for two turns, and never gives one twice running", () => {
    const said = (state: GameState) => seen(state).enemies[0]!.traits!.filter((t) => ["order", "orderStill"].includes(t.id as string)).map((t) => t.name);
    for (let n = 1; n <= 12; n++) {
      let state = facing("a3_tongue", ["cut"], 0, n), last = said(state);
      expect(last).toHaveLength(1);
      for (let turn = 2; turn <= 9; turn++) {
        state.run.hp = 900;
        state = ended(state);
        const now = said(state);
        expect([now.length, now[1]]).toEqual([2, last[0]]);
        expect(now[0]).not.toBe(now[1]);
        last = now;
      }
    }
  });

  it("has the guards on her for last turn's order as for this one's", () => {
    const casts = with_("Nobody moults", ["cut", "cut"], 30), next = ended(casts);
    Object.assign(enc(next).player, { energy: 9, block: 40 });
    expect(enc(moult(next)).player.block).toBe(0);
    expect(next.run.hp - moult(next).run.hp).toBeGreaterThanOrEqual(31);
  });

  it("has the guards on her at once when she breaks it, once a turn", () => {
    const casts = with_("Nobody moults", ["cut", "cut"], 30), health = casts.run.hp, out = moult(casts);
    expect(health - out.run.hp).toBe(31);
    const wears = with_("Nobody puts anything on", ["plate", "plate"], 20), one = play(wears, "plate");
    // It lands on the Shell just put on.
    expect([wears.run.hp - one.run.hp, enc(one).player.block]).toEqual([31 - 27, 0]);
    expect(enc(play(one, "plate")).player.block).toBe(7);
  });

  it("has them there before the fourth card does anything", () => {
    const three = play(play(play(with_("Three things each", ["cut", "cut", "cut", "cut"], 40), "cut"), "cut"), "cut");
    expect(enc(three).player.block).toBe(40);
    foes(three, "kings_tongue")[0]!.hp = 1;
    const four = step(game, three, legalActions(game, three).find(({ action }) => action.t === "play")!.action);
    // Killed by that very card, it has still had its guards.
    expect(four.ok && four.events.length > 0 && JSON.stringify(four.events)).toContain("disobeys");
  });
});

describe("The Dowager", () => {
  /** Its first size broken, with this much left of the empty one. */
  function broken(left: number, cuts = 3): GameState {
    const state = facing("a3_dowager", Array<string>(cuts).fill("cut"), 60);
    foes(state, "dowager_1")[0]!.hp = 1;
    const out = play(state, "cut");
    foes(out, "dowager_empty")[0]!.hp = left;
    return out;
  }
  const says = (state: GameState) => seen(state).enemies.find((e) => (e.enemy as string) === "dowager_2")!.intent!.text;

  it("eats what is left of the empty one: that much Shell, and it is no longer Cracked", () => {
    const state = broken(20), after = ended(state), [now] = foes(after, "dowager_2");
    expect(says(state)).toContain("20 Shell");
    expect([foes(after, "dowager_empty").length, now!.block, now!.statuses.exposed]).toEqual([0, 20, 0]);
  });

  it("has nothing to eat where she has broken that too, and stays Cracked", () => {
    const one = broken(1), state = play(one, "cut", foes(one, "dowager_empty")[0]!.uid), after = ended(state), [now] = foes(after, "dowager_2");
    expect(says(state)).toContain("does nothing");
    expect(now!.block).toBe(0);
    expect(now!.statuses.exposed).toBeGreaterThan(0);
  });

  it("keeps a quarter of each size in the turn it climbs out, whatever she deals; the second breaks on her next turn, the last only after it has struck", () => {
    const hits = (state: GameState, size: string): GameState => { Object.assign(enc(state).player, { energy: 9, block: 900 }); enc(state).player.statuses.grit = 900; for (const e of foes(state, "dowager_")) e.block = 0; return play(state, "cut", foes(state, size)[0]!.uid); };
    const signOf = (state: GameState, size: string) => seen(state).enemies.find((e) => (e.enemy as string) === size)?.traits?.find((t) => (t.id as string) === "keeps")?.n;
    // The one it left is broken first, for it stands before it.
    let state = broken(1, 4);
    for (const size of ["dowager_2", "dowager_3"]) {
      state = hits(state, "dowager_empty");
      const quarter = Math.ceil(foes(state, size)[0]!.maxHp / 4);
      expect(signOf(state, size)).toBe(quarter);
      for (let hit = 0; hit < 2; hit++) state = hits(state, size);
      expect(foes(state, size)[0]!.hp).toBe(quarter);
      state = ended(state);
      const last = size === "dowager_3";
      expect([signOf(state, size), foes(state, size)[0]!.intent!.action]).toEqual([last ? quarter : undefined, "stick"]);
      state = hits(state, size);
      if (last) {
        expect(foes(state, size)[0]!.hp).toBe(quarter);
        state = ended(state);
        expect(signOf(state, size)).toBeUndefined();
        state = hits(state, size);
      }
      // The last of them is the end of the fight.
      expect(state.screen.screen === "encounter" ? foes(state, size).length : "over").toBe(last ? "over" : 0);
    }
  });
});
