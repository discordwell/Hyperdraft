// Acts 2 and 3's plain fights (content/level.ts `later`): a man's first move hits as lightly as ever and the ones after it hard,
// so that whom she leaves standing costs her. Whoever comes later in Act 3 opens on a hard one. In a hard fight and at the act's
// boss the same men hit alike with every move, and so they do in all of Act 2 on Regular.
import { expect, it } from "vitest";
import type { CaseDef, EnemySlot, GameState } from "../../../packages/core/src/index.ts";
import { observe, opsIn } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, fight } from "../content/keys.ts";
import { LEVEL, REGULAR } from "../content/level.ts";
import { evenShare, foeLineOf } from "../mechanics/line/data.ts";
import { edit, endTurn, fightOf } from "./helpers/fight.ts";
import { foes, hitsOn, lands, lined, viewOf } from "./helpers/proof.ts";

const of = (key: string): CaseDef => game.content.cases[fight(key)]!;
const plainOf = (act: 2 | 3) => Object.keys(FIGHTS).filter((k) => FIGHTS[k]!.act === act && FIGHTS[k]!.tier === "normal");
const plain = plainOf(3);
const slots = (c: CaseDef): readonly EnemySlot[] => [c.enemies, ...c.waves.map((w) => w.enemies)].flat();
const moves = (x: EnemySlot) => game.content.enemies[x.enemy]!.pattern;
const hard = (x: EnemySlot, name: string): number => {
  const a = moves(x).actions.find((m) => m.name === name)!;
  return [...opsIn(a.hardEffect ?? a.effect)].reduce((n, op) => n + (op.op === "attack" && typeof op.amount === "number" ? op.amount : 0), 0);
};
/** The fight with nobody able to fall and nothing of hers in the way. */
const bare = (key: string, difficulty: "regular" | "hard") => edit(game, fightOf(game, fight(key), Array.from({ length: 12 }, () => "ollie"), { act: 3, difficulty }), (es) => void (es.run.hp = es.run.maxHp = 9000));

const opens = (x: EnemySlot) => x.opensOn ?? (x.hardOpensWith ?? x.opensWith)?.[0] ?? moves(x).opener[0] ?? (moves(x).then as { readonly order?: readonly string[] }).order?.[0];

it("has whoever stands there on her first turn open on a light move, and whoever comes later on a hard one", () => {
  expect(plain.length).toBe(15);
  for (const key of plain) {
    const c = of(key);
    for (const x of c.enemies) expect(foeLineOf(game, x.enemy)?.later ?? [], `${key}: ${x.enemy}`).not.toContain(opens(x));
    // The Bailiffs' fourth is a debt's man, who has one move.
    if (key !== "a3-early") for (const x of c.waves.flatMap((w) => w.enemies)) expect(foeLineOf(game, x.enemy)?.later, `${key}: ${x.enemy}, later`).toContain(opens(x));
  }
});

it("says what he will hit for before he comes, and gives her a turn at him before he does", () => {
  const s = bare("a3-hook", "hard");
  const n = Math.round(9 * LEVEL[3].plain.later!.hard!);
  expect(viewOf(s).nextHits).toBe(n);
  const met = lands(lined(s, 9000));
  expect(shown(met)).toEqual(["Sweep", n]);
  expect(hitsOn(met)).toContain(n);
  expect(hitsOn(lined(met, 9000), `land:${foes(met)[0]}`)).not.toContain(n);
});

type Shown = { readonly intent: { readonly name: string; readonly parts: readonly { readonly part: string; readonly perHit?: number }[] } | null };
/** What one of them (the first, or `at`) shows over his head: his move and what it hits for. */
const shown = (s: GameState, at = 0): readonly [string, number] => {
  const { name, parts } = (observe(game, s).screen as unknown as { readonly enemies: readonly Shown[] }).enemies[at]!.intent!;
  return [name, parts.find((p) => p.part === "hit")?.perHit ?? 0];
};

it.each(["hard", "regular"] as const)("on %s, a Mummer she leaves standing shows what he will hit for, the light one first, and hits for that", (difficulty) => {
  const { hit, later } = LEVEL[3].plain;
  const first = difficulty === "hard" ? hit : hit * REGULAR.hit;
  let s = bare("a3-first-play", difficulty);
  for (const [name, n] of [["Your Cue", 7 * first], ["Take a Bow", 0], ["Slapstick", 9 * later![difficulty]!]] as const) {
    const says = Math.round(n);
    expect(shown(s)).toEqual([name, says]);
    if (says > 0) expect(hitsOn(s)).toContain(says);
    s = endTurn(game, s, "ride").state;
  }
});

it("has nobody of Act 2's plain fights open on a hard one, and has them hard on Hard alone", () => {
  for (const key of plainOf(2))
    for (const x of slots(of(key))) {
      expect(foeLineOf(game, x.enemy)?.later, `${key}: ${x.enemy}`).not.toContain(opens(x));
      for (const a of moves(x).actions) expect(evenShare(game, fight(key), x.enemy, a.id, "regular")).toBe(1);
    }
  // A Greedygut's Bite, 10 as he is written: in the Larder the second bites first.
  const bite = (on: "regular" | "hard"): readonly [string, number] => shown(endTurn(game, fightOf(game, fight("a2-larder"), Array.from({ length: 12 }, () => "ollie"), { act: 2, difficulty: on, hp: 900 }), "ride").state, 1);
  expect([bite("hard"), bite("regular")]).toEqual([["Take a Bite", 10 * LEVEL[2].plain.later!.hard!], ["Take a Bite", Math.round(10 * LEVEL[2].plain.hit * REGULAR.hit)]]);
});

// Counted in whole runs (2026-12-24): 16 of 37 fights of Act 2 were over in two or three turns, before the hard moves came.
it.each(plainOf(2))("%s on Hard makes its hardest move on her second turn, and no turn of its first three is over 50 with nobody felled", (key) => {
  let s = edit(game, fightOf(game, fight(key), Array.from({ length: 12 }, () => "ollie"), { act: 2, difficulty: "hard" }), (es) => void (es.run.hp = es.run.maxHp = 9000));
  const turns: number[][] = [];
  for (let t = 0; t < 3 && s.screen.screen === "encounter"; t++) {
    s = edit(game, s, (es) => void (es.enc.player.block = 0));
    // What closes in on whoever rides twice running is the ride's own.
    const closing = viewOf(s).closing.next, hits = hitsOn(s);
    if (closing > 0) hits.splice(hits.indexOf(closing), 1);
    turns.push(hits);
    s = endTurn(game, s, "ride").state;
  }
  for (const hits of turns) expect(hits.reduce((a, b) => a + b, 0), JSON.stringify(turns)).toBeLessThanOrEqual(50);
  // The Teeming is many small ones, and in the other two the place holds her by its own rule.
  if (!["a2-first-swarm", "a2-pots", "a2-bowl"].includes(key)) expect(Math.max(...turns[1]!), JSON.stringify(turns)).toBeGreaterThanOrEqual(20);
});

it("leaves the same men in the hard fights, before a boss and where a place holds her hitting as they did with all their moves", () => {
  for (const [key, name, was] of [["a3-private", "Slapstick", 14], ["a3-private", "Hang It Up", 20], ["a3-boss", "Rope It Off", 11], ["a3-boss", "Sweep", 14], ["a2-boss", "Take a Bite", 17], ["a2-pots", "Take a Bite", 17], ["a2-bowl", "Sweep", 17]] as const) {
    const x = slots(of(key)).find((e) => moves(e).actions.some((a) => a.name === name))!;
    const move = moves(x).actions.find((a) => a.name === name)!.id;
    expect(Math.round(hard(x, name) * evenShare(game, fight(key), x.enemy, move, "hard")), `${key}: ${name}`).toBe(was);
  }
  for (const key of plain) for (const x of slots(of(key))) for (const a of moves(x).actions) expect(evenShare(game, fight(key), x.enemy, a.id, "hard")).toBe(1);
});
