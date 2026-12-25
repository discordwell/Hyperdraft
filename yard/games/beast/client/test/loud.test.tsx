// LN731 (owner, 2026-12-21), the check LN739 gives the acts round: "inconsistency in loudness ... Sometimes you want to
// play cards and you don't want to put people in the pen." Loud and Quiet each do one job a player can say in a
// sentence, and a card held shows, before the play, what its noise will do now: each thing it sends into the cage is
// marked on its line (cage.tsx `ThingLine`, "Runs into your cage"), and the play does just that (turn.tsx `previewsOf`).
// Held over the whole pack, at either face, with every D-Class one point from its nerve, so that any noise at all
// shows. This round changes no card's upgrade (LN732 to LN735 are the tuning stages').

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { createLog, encSim } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { ThingLine } from "../cage.tsx";
import { engine } from "../engine.tsx";
import { glyphs } from "../glyphs.tsx";
import client from "../index.tsx";
import type { BeastState } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";

/** A fight of the moths' room with ten of one card at one face, every moth one point from its nerve. */
function onEdge(k: KindKey, upgraded: boolean): BeastState {
  const deck = Array.from({ length: 10 }, () => ({ card: kindId(k), upgraded }));
  const s = encounterState(asItWas(game), { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
  for (const e of encSim({ game, state: s, log: createLog(false) }).enc.enemies) e.hp = 1;
  return s as BeastState;
}

const inCage = (s: GameState): readonly number[] => ((s.screen.screen === "encounter" ? s.screen.enc.mech?.[CAGE] : null) as unknown as CageState | null)?.inCage ?? [];

function render(el: ReturnType<typeof createElement>): string {
  const store = new Store({ randomSeed: () => 1, strict: true, game: { ...tiny, glyphs }, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, el));
}
const BOX = { x: 0, y: 0, w: 220, h: 60 };

describe("Loud and Quiet (LN731)", () => {
  it("each do one job, said in one sentence", () => {
    const kw = client.words.keywords!;
    for (const [word, line] of [["Loud", kw["Loud"]!], ["Quiet", kw["Quiet"]!]] as const) {
      // One sentence: one full stop, at its end.
      expect(line.match(/[.!?]/g), word).toEqual(["."]);
      expect(line.endsWith("."), word).toBe(true);
      // Its one job is Fright: it names no other number of the game.
      expect(line, word).toMatch(/\bfright/i);
      expect(line, word).not.toMatch(/\b(Hype|Block|bars?|draws?|health|prize|push|panic)\b/i);
    }
  });

  it("marks, on a card held, every thing its noise sends into the cage, and the play sends in just those, for every card of the pack at either face", () => {
    let shown = 0;
    for (const k of KIND_KEYS)
      for (const upgraded of [false, true]) {
        const s = onEdge(k, upgraded);
        const o = engine.observe(s);
        const t = o.turn;
        if (t === undefined || t === null) continue;
        const was = new Set(inCage(s));
        for (const l of o.legal) {
          if (l.action.t !== "play") continue;
          const pv = t.previews[l.key as string];
          const r = engine.step(s, l.key as string as ActionKey);
          if (!r.ok || r.state.screen.screen !== "encounter") continue;
          expect(pv, `${k}${upgraded ? "+" : ""} ${l.key} has a preview`).toBeDefined();
          const went = inCage(r.state).filter((u) => !was.has(u));
          expect([k, upgraded, l.key, [...pv!.runsIn].sort()], "the preview's run-in is the play's").toEqual([k, upgraded, l.key, [...went].sort()]);
          // Each thing it sends in is marked on its line, and no other.
          for (const x of t.cage.things) {
            const line = render(createElement(ThingLine, { thing: x, enemy: null, box: BOX, preview: pv!.things[String(x.uid)] ?? null, pick: null }));
            expect(line.includes(`data-runs-in="${thingFigure(x.uid)}"`), `${k} ${l.key} thing ${x.uid}`).toBe(went.includes(x.uid));
          }
          shown++;
        }
      }
    expect(shown).toBeGreaterThan(KIND_KEYS.length);
  });
});
