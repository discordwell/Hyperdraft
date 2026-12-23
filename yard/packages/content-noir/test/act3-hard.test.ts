// What Act 3's people do on Hard before anybody is down: the man of a hard case is at
// something as you walk in (core `EnemySlot.hardAtIt`), and whoever comes in later does something as he comes (`WaveDef.hardOnIn`).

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

  it("the Bailiff's first Mover ties a tag of his own, and nobody ties one once the writ is read", () => {
    const relics = (s: GameState): string[] => enc(s).tagged ?? [];
    const lens = gameWith({ cards: [sym("six_lens", "lens", "lens", "lens", "lens", "lens", "lens")] });
    const at = (g: typeof game, deck: string): GameState => start(g, { case: "the_bailiff_calls", deck: Array<string>(40).fill(deck), relics: ["press_card", "brass_knuckles", "lead_pipe"], difficulty: "hard", hp: 70 });
    const played = { ...lens, content: { ...lens.content, tuning: shipped.content.tuning } };
    expect(relics(end(game, at(game, "one_lips")))).toEqual(["lead_pipe", "brass_knuckles"]);
    const s = at(played, "six_lens"), read = end(played, s, [enc(s).piles.hand[0]!.uid]);
    expect([progressSteps(enc(read).progress).find((x) => x.key === "read_the_writ")!.filled, relics(read), relics(end(played, read))]).toEqual([true, [], []]);
  });

  it("never comes with a blow", () => {
    const blows = Object.values(shipped.content.cases).filter((c) => c.act === 3).flatMap((c) => c.waves.flatMap((w) => opsIn(w.hardOnIn ?? []).filter((op) => op.op === "attack" || op.op === "damage").map(() => c.id)));
    expect(blows).toEqual([]);
  });
});
