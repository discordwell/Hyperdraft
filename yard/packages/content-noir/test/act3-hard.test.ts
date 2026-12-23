// What Act 3's people do on Hard before anybody is down: the man of a hard case is at
// something as you walk in (core `EnemySlot.hardAtIt`), and whoever comes in later does something as he comes (`EnemySlot.hardOnIn`).

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "@yard/core";
import { observe, opsIn, progressSteps } from "@yard/core";
import { noir as shipped } from "../src/index.ts";
import { act, edit, enc, end, gameWith, start, sym } from "./verify/helpers.ts";

const made = gameWith({ cards: [sym("one_lips", "lips")] });
/** With turn 1 as it is played: nobody swings on it. */
const game = { ...made, content: { ...made.content, tuning: shipped.content.tuning } };
const open = (kase: string, difficulty: "hard" | "regular"): GameState =>
  edit(start(game, { case: kase, deck: Array<string>(40).fill("one_lips"), difficulty }), (x) => { x.run.hp = x.run.maxHp = 500; });
const asks = (s: GameState, key: string): number => { const g = progressSteps(enc(s).progress).find((x) => x.key === key)!.def.goals.find((x) => x.goal === "symbols")!; return g.goal === "symbols" ? g.count : 0; };
const of = (s: GameState, enemy: string) => enc(s).enemies.find((e) => e.enemy === enemy)!;

describe("the man of a hard case of Act 3 on Hard", () => {
  const rows: readonly { kase: string; who: string; move: string; done: (s: GameState) => number }[] = [
    { kase: "the_quiet_house", who: "matron_pruce", move: "locks_the_linen_room", done: (s) => asks(s, "the_linen_room") - asks(open("the_quiet_house", "hard"), "the_linen_room") },
    { kase: "the_croupier", who: "valentine_orr", move: "stands_you_a_drink", done: (s) => enc(s).player.drunk },
    { kase: "every_death_in_harrow", who: "penhallow", move: "finds_your_page", done: (s) => enc(s).player.statuses.exposed },
  ];
  for (const r of rows) it(`${r.kase}: ${r.move} on turn 1, no blow in it, and a card with lips stops it`, () => {
    const s = open(r.kase, "hard"), him = of(s, r.who);
    expect([him.intent?.action, him.justIn]).toEqual([r.move, false]);
    const move = shipped.content.enemies[r.who as never] as (typeof shipped.content.enemies)[keyof typeof shipped.content.enemies];
    const does = move.pattern.actions.find((a) => a.id === r.move)!;
    expect(opsIn(does.hardEffect ?? does.effect).some((op) => op.op === "attack")).toBe(false);
    const after = end(game, s);
    expect(r.done(after)).toBeGreaterThan(0);
    expect(of(after, r.who).intent?.action).not.toBe(r.move);
    expect(r.done(end(game, act(game, s, { t: "answer", enemy: him.uid, card: enc(s).piles.hand[0]!.uid as CardUid }).state))).toBe(0);
  });

  it("begins with his own order on Regular, on turn 2", () => {
    for (const r of rows) expect([r.kase, of(open(r.kase, "regular"), r.who).justIn, of(open(r.kase, "regular"), r.who).intent?.action === r.move]).toEqual([r.kase, true, false]);
  });
});

describe("whoever comes into a case of Act 3 later, on Hard", () => {
  it("does something as he comes, and the sign of who comes says it the turn before", () => {
    // The Croupier's first usher: due on turn 3, and a turn sooner on Hard.
    const said = (s: GameState): string | null => { const v = observe(game, s).screen; return v.view === "encounter" ? v.scene.tell?.text ?? null : null; };
    const hard = open("the_croupier", "hard"), regular = end(game, open("the_croupier", "regular"));
    expect([said(hard), said(regular)]).toEqual(["1 Usher comes in; then gain 2 Shaken", "1 Usher comes in"]);
    expect([enc(end(game, hard)).player.statuses.shaken, enc(end(game, regular)).player.statuses.shaken]).toEqual([2, 0]);
  });

  it("is there to do it: before the League knows, the coal cellar's crawlers come with no usher, and nobody says hush", () => {
    const said = (flags: string[]): string | null => {
      let s = edit(start(game, { case: "rats_in_the_coal_cellar_act3", deck: Array<string>(40).fill("one_lips"), flags, difficulty: "hard" }), (x) => { x.run.hp = x.run.maxHp = 500; });
      s = end(game, s);
      const v = observe(game, s).screen;
      return v.view === "encounter" ? v.scene.tell?.text ?? null : null;
    };
    expect([said([]), said(["league_knows"])]).toEqual(["2 Pale Crawlers come in", "2 Pale Crawlers and 1 Usher come in; then gain 2 Shaken"]);
  });

  it("can come to make a move that is shown at the door and stopped before it bites: the lamp in The Midnight Reading", () => {
    const s = open("the_midnight_reading", "hard");
    const told = end(game, s);
    const v = observe(game, told).screen;
    const first = v.view === "encounter" ? v.scene.tell?.arrivals[0]?.first : undefined;
    expect([first?.action, first?.stop?.symbol]).toEqual(["holds_the_lamp_on_you", "boot"]);
    const lit = end(game, told);
    expect([enc(lit).player.statuses.exposed, of(lit, "lamplighter").intent?.action]).toEqual([0, "holds_the_lamp_on_you"]);
    // Shown on turn 3, made as it ends, and it bites on turn 4.
    expect(enc(end(game, lit)).player.statuses.exposed).toBe(2);
    expect(of(end(game, end(game, open("the_midnight_reading", "regular"))), "usher")).toBeDefined();
  });

  it("never comes with a blow", () => {
    const blows = Object.values(shipped.content.cases).filter((c) => c.act === 3).flatMap((c) => c.waves.flatMap((w) => w.enemies).flatMap((e) => opsIn(e.hardOnIn ?? []).filter((op) => op.op === "attack" || op.op === "damage").map(() => c.id)));
    expect(blows).toEqual([]);
  });
});
