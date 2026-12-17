// An act's seam (seam.ts; the unit run, G2, 2026-12-17): the step that ends an act tells its closing and the next act's
// opening (core `actEnded`, `actStarted`), and the page draws them as a row's scene is drawn, the closing's pictures
// first. A frame opened on that step's state reads the same seam from the observation (`seamAt`). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/seam.test.tsx

import { describe, expect, it } from "vitest";
import type { ActDef, EndingSlot, Game, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { HERO, NEW_PROFILE, flagId, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import type { Block } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { atAct, gameOf, putOnFixture } from "../fixtures.ts";
import { seamAt, seamOf, seamPictures } from "../seam.ts";
import type { BeastObs } from "../shape.tsx";

const RUTH = Object.values(game.content.people)[0]!;
const HELD = flagId("seam_test_held");

/** A slot of one picture, its line by `who`; a second choice of it where the run holds `HELD`. */
const slot = (panel: string, says: string, who = HERO): EndingSlot => [
  { when: [{ cond: "flag", flag: HELD, set: true }], panel: `${panel}-held`, says: { who, says: `${says} (held)` } },
  { when: [], panel, says: { who, says } },
];

/** The pack with a second act: Act 1 closes on two pictures, Act 2 opens on one, each line said by Ruth or by him. */
function twoActs(): Game {
  const one = game.content.acts[0];
  const closing = [slot("scene/a1-close-1", "That's the last of them on this floor."), slot("scene/a1-close-2", "Up we go.", { by: "person", person: RUTH.id })];
  const two: ActDef = { ...one, act: 2, name: "The Offices", opening: [slot("scene/a2-open", "Somebody's left the lights on.")] };
  return { ...game, content: { ...game.content, acts: [{ ...one, closing }, two] } };
}

/** An observation of the pack's first page, moved to `act` on `day` with `flags`, read with no client fields beyond these. */
function obsAt(act: number, day: number, flags: readonly string[] = []): BeastObs {
  const o = observe(game, newRun(game, { seed: seed(11), difficulty: "regular", profile: NEW_PROFILE }));
  return { ...o, run: { ...o.run, act, day, flags: [...o.run.flags, ...flags] }, turn: null, block: [], inCells: 0, wonLast: null, owed: [], fallen: [] } as unknown as BeastObs;
}

const event = (e: Record<string, unknown>): GameEvent => e as unknown as GameEvent;
const block = (children: readonly unknown[]): Block<GameEvent> => ({ block: "turn", label: "", children }) as unknown as Block<GameEvent>;

describe("the seam a step tells", () => {
  const ended = event({ e: "actEnded", act: 1, panels: [{ panel: "scene/a1-close-1", lines: [{ name: "the Beast", says: "That's the last of them." }] }, { panel: "scene/a1-close-2", lines: [{ name: "Ruth", says: "Up we go." }] }] });
  const started = event({ e: "actStarted", act: 2, name: "The Offices", panels: [{ panel: "scene/a2-open", lines: [{ name: "the Beast", says: "I'm narrating.", narrated: true }] }] });

  it("draws the closing's pictures, then the opening's, each line by who says it, his own by his name", () => {
    const seam = seamOf([event({ e: "flag", flag: "x" }), block([ended, block([started])])]);
    expect(seam).toEqual({
      ended: 1,
      began: 2,
      name: "The Offices",
      pictures: [
        { picture: "scene/a1-close-1", lines: [{ by: "the Beast", text: "That's the last of them." }] },
        { picture: "scene/a1-close-2", lines: [{ by: "Ruth", text: "Up we go." }] },
        { picture: "scene/a2-open", lines: [{ by: "The Beast", text: "I'm narrating." }] },
      ],
    });
    expect(seamPictures(seam)).toBe(seam!.pictures);
  });

  it("is none on a step that ends no act, and none where the seam has no picture to draw", () => {
    expect(seamOf([event({ e: "flag", flag: "x" })])).toBeNull();
    expect(seamOf([event({ e: "actEnded", act: 1, panels: [] }), event({ e: "actStarted", act: 2, name: "The Offices", panels: [] })])).toBeNull();
    expect(seamPictures(null)).toEqual([]);
    expect(seamPictures(undefined)).toEqual([]);
  });
});

describe("the seam that began the act a frame stands in", () => {
  const g = twoActs();

  it("is the act before's closing and this act's opening, by the run's flags now, on the act's first row", () => {
    const seam = seamAt(obsAt(2, 1), g);
    expect(seam?.pictures.map((p) => p.picture)).toEqual(["scene/a1-close-1", "scene/a1-close-2", "scene/a2-open"]);
    expect(seam?.pictures.map((p) => p.lines.map((l) => l.by))).toEqual([["the Beast"], [RUTH.name], ["the Beast"]]);
    expect([seam?.ended, seam?.began, seam?.name]).toEqual([1, 2, "The Offices"]);
    expect(seamAt(obsAt(2, 1, [HELD]), g)?.pictures.map((p) => p.picture)).toEqual(["scene/a1-close-1-held", "scene/a1-close-2-held", "scene/a2-open-held"]);
  });

  it("is none in the first act, once the act's first row is behind him, and off a run", () => {
    expect(seamAt(obsAt(1, 1), g)).toBeNull();
    expect(seamAt(obsAt(2, 2), g)).toBeNull();
    expect(seamAt(null, g)).toBeNull();
    // The pack has one act, so no seam anywhere on it.
    expect(seamAt(obsAt(1, 1))).toBeNull();
  });
});

// ---- on the three acts (fixtures.ts) --------------------------------------------------------------------------------

/** The fixture's builders are the fixtures unit's; until they are written they throw, and these tests say so. */
const built = (() => {
  try {
    atAct(putOnFixture(newRun(game, { seed: seed(1), difficulty: "regular", profile: NEW_PROFILE })), 2);
    return true;
  } catch {
    return false;
  }
})();

/**
 * The step that ends Act 1 on the fixture: a run put on the fixture from its start (Act 1 is the pack's on it), played
 * by the greedy player at full health until a step tells the act's end.
 */
function actOneEnds(): { readonly after: GameState; readonly shown: readonly unknown[] } {
  const r0 = rand(3);
  let s = putOnFixture(newRun(game, { seed: seed(70_003), difficulty: "regular", profile: NEW_PROFILE }));
  for (let i = 0; i < 4000; i++) {
    const g = gameOf(s);
    const legal = legalActions(g, s);
    const r = step(g, s, greedyPolicy(r0, legal, s, g).action, { events: true });
    if (!r.ok) break;
    if (JSON.stringify(r.events).includes('"e":"actEnded"')) return { after: r.state, shown: r.events };
    s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
  }
  throw new Error("no step ended Act 1 on the fixture");
}

describe.runIf(built)("the seam on the fixture's acts", () => {
  it("is the same told by the step that ends Act 1 as read from the state it leaves", () => {
    const { after, shown } = actOneEnds();
    const told = seamOf(shown as never);
    expect(told).not.toBeNull();
    expect(told!.pictures.length).toBeGreaterThan(0);
    const o = { ...observe(gameOf(after), after), turn: null, block: [], inCells: 0, wonLast: null, owed: [], fallen: [] } as unknown as BeastObs;
    expect(seamAt(o)).toEqual(told);
  });
});

describe("the fixture's builders", () => {
  it("are written, so the seam is read on the fixture's own acts", () => {
    expect(built, "fixtures.ts `putOnFixture` and `atAct` still throw: the seam is proved on a hand-made second act only").toBe(true);
  });
});
