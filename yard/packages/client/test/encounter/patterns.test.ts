// Every enemy in the content shows its pattern in its tooltip, on the board or waiting for its wave, and every Scene
// that acts shows its own (the owner's late notes, 2026-12-06, item 10: "only some enemies have the Wiki and the
// mouseover showing their attack patterns": a figure of a wave still to come said only "Not in the fight yet.", and
// the Scene showed only its move now). A tooltip draws Pattern.tsx's row under its words (patternTip); each is drawn
// here to markup and must hold every move of the pattern. The wiki's own check (checks.ts `checkPatterns`) holds every
// page to the same.

import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { CaseId, EnemyId, EnemyUid, GameState, PatternDef, PatternView } from "@yard/core";
import { enemyPattern, noStatuses, scenePattern, waitingPattern } from "@yard/core";
import { noir } from "@yard/content-noir";
import { encounterState } from "@yard/sim";
import { patternTip } from "../../src/encounter/Pattern.tsx";
import { assets } from "./helpers.ts";

const content = noir.content;

function fight(caseId: CaseId): GameState {
  const deck = content.starterDeck.map((card) => ({ card, upgraded: false }));
  return encounterState(noir, { caseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
}

/** The moves a tooltip draws for `pattern`, in order. */
function drawnMoves(pattern: PatternView | null): string[] {
  const tip = patternTip(pattern, null, 1, { actor: null, you: noStatuses(), meter: null, steps: [] });
  if (tip === undefined) return [];
  return [...renderToStaticMarkup(tip.node).matchAll(/data-pattern-move="([^"]+)"/g)].map((m) => m[1]!);
}

/** Every move a pattern names, opener then the cycle or the pick's options. */
function movesOf(p: PatternDef): string[] {
  return [...p.opener, ...(p.then.kind === "cycle" ? p.then.order : p.then.options.map((o) => o.action))];
}

beforeAll(assets);

describe("every enemy's tooltip shows its pattern", () => {
  const first = Object.values(content.cases)[0]!.id;

  it.each(Object.values(content.enemies).map((e) => [e.name, e.id] as const))("%s, waiting for its wave", (_name, id: EnemyId) => {
    expect(drawnMoves(waitingPattern(noir, fight(first), id, null))).toEqual(movesOf(content.enemies[id]!.pattern));
  });

  it("an enemy on the board, the same", () => {
    for (const c of Object.values(content.cases)) {
      const state = fight(c.id);
      if (state.screen.screen !== "encounter") continue;
      for (const e of state.screen.enc.enemies) expect(drawnMoves(enemyPattern(noir, state, e.uid as EnemyUid)), `${c.name}: ${e.enemy}`).toEqual(movesOf(content.enemies[e.enemy]!.pattern));
    }
  });
});

describe("every Scene that acts shows its pattern", () => {
  it.each(Object.values(content.cases).filter((c) => c.scene.pattern !== null).map((c) => [c.name, c.id] as const))("%s", (_name, id: CaseId) => {
    expect(drawnMoves(scenePattern(noir, fight(id)))).toEqual(movesOf(content.cases[id]!.scene.pattern!));
  });
});
