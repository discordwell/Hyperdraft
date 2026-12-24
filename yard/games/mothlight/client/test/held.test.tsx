import { expect, it } from "vitest";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, playerView, step } from "../../../../packages/core/src/index.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { begin, enc, fight, lost, page, play, quiet, withEnergy } from "../../test/table.ts";
import { wickOf } from "../../mechanics/wick.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";
import { onOne } from "../lantern.tsx";
import { afterAll, outcomeOf } from "../outcome.tsx";
import { intentOf } from "../table.tsx";
import { say } from "../skin/light.ts";

const FILL = Array.from({ length: 6 }, () => "fold");
const obsOf = (s: GameState) => client.engine.observe(s);
/** The beats a step is told in. */
function told(state: GameState, key: string) {
  const r = step(game, state, legalAction(game, state, key)!.action);
  if (!r.ok) throw new Error(key);
  return layoutReplay<Shape>(playerView(state), { shown: r.events, panels: [] }, { engine: client.engine, cues: client.cues, obs: obsOf(r.state), before: obsOf(state), timing: { level: "light", reach: () => 0 } }, "normal").cues.flatMap(({ beats }) => beats);
}

it("says beside the foe a Bow Wave would win by what is left over for the next fight, and that is what it does there", () => {
  for (const card of ["bow", "bow+"]) {
    const alone = fight([card, ...FILL], { room: "1_shore", foes: [5] }), wave = outcomeOf(obsOf(alone), "play:1:e1")!.foes[1]!.wave!;
    expect(wave).toBeGreaterThan(0);
    const next = begin({ ...structuredClone(play(alone, "play:1:e1")), screen: { screen: "board" } } as never, "2_pool");
    expect(lost(next)).toEqual([wave, wave, wave]);
  }
  // One that others stand beside wins nothing, and one that lives leaves nothing over.
  expect(outcomeOf(obsOf(fight(["bow", ...FILL], { room: "1_nets", foes: [5, 90, 90] })), "play:1:e1")!.foes[1]).not.toHaveProperty("wave");
  expect(outcomeOf(obsOf(fight(["bow", ...FILL], { room: "1_shore" })), "play:1:e1")!.foes[1]).not.toHaveProperty("wave");
});

it("says on both sides whose Block changes hands, and what a drink takes from Pip", () => {
  const s = quiet(fight(["eaten+", "drink", ...FILL], { room: "1_nets" }));
  Object.assign(enc(s).enemies[0]!, { block: 8 });
  Object.assign(enc(s).enemies[2]!, { block: 5 });
  enc(s).player.statuses.grit = 6;
  const eaten = outcomeOf(obsOf(s), "play:1")!, drunk = outcomeOf(obsOf(s), "play:2")!;
  expect([eaten.gets, eaten.foes[1]!.gets, eaten.foes[2]!.gets, eaten.foes[3]!.gets]).toEqual([[{ glyph: "guard", n: 13 }], [{ glyph: "guard", n: -8 }], [{ glyph: "exposed", n: 1 }], [{ glyph: "guard", n: -5 }]]);
  expect(drunk.gets).toEqual([{ glyph: "grit", n: 6 - 8 }]);
});

it("strikes through the hits that will miss, held and once played, and they do", () => {
  const s = withEnergy(fight(["blowout", ...FILL], { room: "1_quay", foes: [300], lit: 3 }), 3), held = outcomeOf(obsOf(s), "play:1")!, out = play(s, "play:1");
  const chips = (of: GameState) => { const p = page(of); return intentOf(p.enemies[0]!.intent, false, undefined, [], wickOf(p)!.missing[1])!.chips.map((c) => [c.times, c.misses === true]); };
  expect([held.missing, wickOf(page(out))!.missing]).toEqual([{ 1: 3 }, { 1: 3 }]);
  expect([chips(s), chips(out)]).toEqual([[[8, false]], [[3, true], [5, false]]]);
  expect(renderState(client, out, [1728, 934]).match(/data-chip-misses=""/g)).toHaveLength(1);
  // Three go past, each with its word, and five land.
  const beats = told(out, "endTurn:"), hits = beats.filter((b) => b.beat === "hit" && b.who === "hero");
  expect(beats.filter((b) => b.beat === "own" && b.move === say.misses)).toHaveLength(3);
  expect(hits.map((b) => b.beat === "hit" && b.amount > 0)).toEqual([false, false, false, true, true, true, true, true]);
  // A turn that ends you is played twice to be told: each miss is counted once.
  const weak = withEnergy(fight(["blowout", ...FILL], { room: "1_quay", foes: [300], lit: 3, hp: 6 }), 3);
  expect(outcomeOf(obsOf(weak), "play:1")!.missing).toEqual({ 1: 3 });
});

it("puts out Pip's lantern, and what it would give, as the lamp is blown out", () => {
  const s = withEnergy(fight(["blowout", ...FILL], { room: "1_shore", lit: 3 }), 3), out = play(s, "play:1");
  const win = (of: GameState): unknown => onOne(wickOf(page(of)), 3).find((l) => l.on === "win")!.sums[1];
  expect([obsOf(s).lantern.lit, obsOf(out).lantern.lit]).toEqual([3, 0]);
  expect(win(out)).toEqual(win(fight(["blowout", ...FILL], { room: "1_shore", lit: 0 })));
});

it("says the energy the next turn starts with while it is owed, and that is what it starts with", () => {
  for (const [cards, keys] of [[["owe"], []], [["owe", "dusk+"], ["play:2"]]] as const) {
    const s = play(quiet(withEnergy(fight([...cards, ...FILL], { room: "1_shore" }), 3)), ...keys), next = afterAll(obsOf(s), ["play:1"])!.next;
    expect(next).toBe(page(play(s, "play:1", "endTurn:")).energy);
    expect(next).toBeLessThan(5);
  }
  expect(afterAll(obsOf(fight(["fold", ...FILL], { room: "1_shore" })), ["play:1"])!.next).toBeNull();
});

it("says of a boss who would get up again with how much health he does, and not that he falls (2026-12-24)", () => {
  const king = (energy: number) => withEnergy(fight(["ember", ...FILL], { room: "1_beacon", foes: [5] }), energy), key = "play:1:e1";
  const up = outcomeOf(obsOf(king(2)), key)!.foes[1]!, now = page(play(king(2), key)).enemies.map((e) => e.hp);
  expect([up.falls, up.up, up.lost]).toEqual([false, now[0], 11]);
  expect(outcomeOf(obsOf(king(3)), key)!.foes[1]).toMatchObject({ falls: true });
  expect(outcomeOf(obsOf(king(3)), key)!.foes[1]).not.toHaveProperty("up");
});
