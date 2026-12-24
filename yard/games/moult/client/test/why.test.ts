// "The Slater's health rose from 167 to 174 and I had no idea why; I think it ate the shell I had left lying" (a stranger,
// 2026-12-23). What comes to a foe by a rule comes with that rule's title over the number, and what it takes is seen to go.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, RunState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import type { Beat, StageScene } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { cues } from "../beats.tsx";
import { CAST, Company, HERO, written } from "../stage/company.ts";
import { encounterOf, enemyId, enemyPlate } from "../table.tsx";

type State = ReturnType<typeof newRun>;
const fight = (caseId: string, act: number): State => {
  const state = newRun(game, { seed: seed(1), difficulty: "hard" });
  state.run.act = act as RunState["act"];
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
  return structuredClone(state);
};
const enc = (s: State) => { if (s.screen.screen !== "encounter") throw new Error("no fight"); return s.screen.enc; };
/** The step a key makes: what the page is told of it, one cue after another. */
function told(state: State, key: RegExp): { readonly state: State; readonly beats: readonly Beat[]; readonly events: readonly (GameEvent | EventBlock)[] } {
  const before = observe(game, state), then = step(game, state, before.legal.find((l) => key.test(l.key))!.action);
  if (!then.ok) throw new Error("not done");
  const view = { encounter: { enemies: enc(state).enemies } }, at = { before, obs: observe(game, then.state), level: "full", view } as unknown as Parameters<typeof cues.beats>[1];
  return { state: then.state, events: then.events, beats: cuesOf(then.events as never).flatMap((c) => cues.beats(c as never, at)) };
}
/** What stands over the figures as they are told: the title and the number of each. */
function numbers(beats: readonly Beat[], foes: readonly { readonly uid: number; readonly enemy: string }[], cast = 0): { readonly said: readonly string[]; readonly goes: boolean } {
  const one = { height: 400, weight: "medium", kind: "fighter", dark: false } as const, c = new Company(), said = new Map<number, string>();
  c.place({ rect: { x: 0, y: 0, w: 1728, h: 600 }, backdrop: "wood", acting: null, bandTop: 0, figures: [
    { ...one, id: HERO, art: "hero", faces: "right", feet: { x: 415, y: 560 }, mood: { cast, moults: 1, soft: 1 } },
    ...foes.map((e, i) => ({ ...one, id: enemyId(e.uid), art: `enemy/${e.enemy}`, faces: "left", feet: { x: 900 + 180 * i, y: 560 }, mood: {} })),
  ] } as unknown as StageScene, 0, false);
  const lay = c.at(900).looks.some((l) => l.who === CAST);
  let t = 1000;
  for (const b of beats) {
    if (b.beat === "own" || b.beat === "guard" || b.beat === "heal") c.beat(b, t, 200);
    for (const s of c.at(t += 20).numbers) said.set(s.id, `${s.who === HERO ? "her: " : ""}${s.why ?? ""} ${written(s).join(" ")}`.trim());
  }
  return { said: [...said.values()], goes: lay && !c.at(t + 1000).looks.some((l) => l.who === CAST) };
}

describe("why a foe rises", () => {
  it("the Slater eats the half it sheds and her cast, and both numbers say of what", () => {
    let state = fight("a1_slater", 1);
    state = told(state, /^end/).state;
    const foe = enc(state).enemies[0]!, moult = (enc(state).mech as unknown as { moult: { cast: number } }).moult;
    Object.assign(foe, { hp: 100, block: 15 });
    moult.cast = 12;
    // Its sign says what it will heal, too (a stranger could not tell, 2026-12-23); the plate it woke in counts double, as hers does.
    const { screen } = observe(game, state);
    expect(JSON.stringify(screen.view === "encounter" ? screen.enemies[0]!.intent : null)).toMatch(/gains 5 Might.*heals 21/);
    const { beats } = told(state, /^end/), { said, goes } = numbers(beats, enc(state).enemies as never, 12);
    expect(said).toContain("halves +5 grit");
    expect(said).toContain("+21");
    expect(goes).toBe(true);
  });

  it.each(Object.keys(game.content.cases))("%s: nothing comes to a foe but by its move or by a rule that is named", (caseId) => {
    let state = fight(caseId, Number(/^a(\d)/.exec(caseId)?.[1] ?? 1));
    for (let turn = 1; turn <= 7 && state.screen.screen === "encounter"; turn++) {
      state.run.hp = state.run.maxHp;
      for (const key of [/moult/i, /^end/]) {
        if (state.screen.screen !== "encounter" || !observe(game, state).legal.some((l) => key.test(l.key))) continue;
        const now = told(state, key);
        now.beats.forEach((b, i) => {
          const rises = b.beat === "guard" || b.beat === "heal" || (b.beat === "own" && b.move === "might" && (b.n ?? 0) > 0);
          if (!rises || b.who === HERO) return;
          const by = now.beats[i - 1], moves = now.beats.slice(0, i).findLast((x) => x.beat === "turn");
          expect((by?.beat === "own" && by.move.startsWith("by:")) || (moves !== undefined && moves.beat === "turn" && moves.who !== HERO), JSON.stringify([key.source, turn, b])).toBe(true);
        });
        state = now.state;
      }
    }
  });

  // "Dragging on" stood under every foe from the fourth turn, and nobody knew what it meant (a stranger, 2026-12-23).
  it("a long fight gives every foe Might: its sign goes before the number, and the Might under the foe says when and how much", () => {
    let state = fight("a1_watchman", 1), last: readonly string[] = [];
    const signs = () => { const o = observe(game, state), e = encounterOf(o)!; return e.enemies.map((x) => enemyPlate(x, null, false, undefined, e).statuses); };
    for (let turn = 1; turn < 6; turn++) {
      state.run.hp = state.run.maxHp;
      expect(JSON.stringify(signs())).not.toMatch(/dragging/i);
      const now = told(state, /^end/);
      [last, state] = [numbers(now.beats, enc(now.state).enemies as never).said, now.state];
    }
    expect(last).toContain("drags +2 grit");
    expect(signs().flat().find((c) => c.glyph === "grit")!.tip).toContain("From turn 6 every foe gains 2 Might as each turn starts.");
  });
});
