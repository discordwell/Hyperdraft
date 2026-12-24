// Out of her shell with the cast beside her, she and it stood over the first foe: of four ants the first was wholly behind her
// legs, and whether an ant's jaws are open is its one sign (a player on a phone, 2026-12-23).

import { describe, expect, it } from "vitest";
import { createLog, newRun, observe, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { CAST, Company, HERO } from "../stage/company.ts";
import { PICTURES } from "../stage/pictures.ts";
import { sceneOf } from "../stage/scene.ts";
import { encounterOf, layoutOf } from "../table.tsx";

type Hers = { readonly shell: number; readonly moults: number; readonly cast?: number; readonly stand?: { readonly hp: number; readonly of: number } };
const stand = { hp: 12, of: 12 }, WAYS: Readonly<Record<string, Hers>> = {
  "in her first shell": { shell: 20, moults: 0 }, "grown": { shell: 20, moults: 6 },
  "bare before her cast": { shell: 0, moults: 1, cast: 12 }, "grown before her cast": { shell: 20, moults: 6, cast: 12 },
  "bare behind her cast": { shell: 0, moults: 1, stand }, "grown behind her cast": { shell: 20, moults: 6, stand }, "between two casts": { shell: 20, moults: 6, cast: 12, stand },
};
const rooms = Object.entries(game.content.cases as Readonly<Record<string, { readonly enemies: readonly unknown[] }>>).filter(([, c]) => c.enemies.length > 1).map(([id]) => id);

describe.each([["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const)("nothing of hers is before a foe: %s", (form, size) => {
  const at = boxFor(size, form, client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  it.each(rooms)("%s", (caseId) => {
    for (const [way, { shell, ...hers }] of Object.entries(WAYS)) {
      const state = newRun(game, { seed: seed(1), difficulty: "regular" });
      startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
      if (state.screen.screen !== "encounter") throw new Error("no fight");
      state.screen.enc.player.block = shell;
      Object.assign((state.screen.enc.mech as unknown as { moult: object }).moult, hers);
      const obs = observe(game, state), enc = encounterOf(obs)!, company = new Company();
      const scene = sceneOf({ shown: null, obs, view: { hp: 70, encounter: { ...enc, statuses: {} } } } as never, at.box, null)!;
      company.place(scene, 0, false);
      const l = layoutOf(at.box, enc, enc.enemies), begins = Math.min(...l.figures.slice(1).map((f) => f.feet.x - f.before)) - l.stage.x;
      const looks = company.at(5000).looks.filter((k) => k.who === HERO || k.who === CAST);
      expect(looks.length, way).toBe(1 + (hers.cast === undefined ? 0 : 1) + (hers.stand === undefined ? 0 : 1));
      for (const k of looks) {
        const p = PICTURES[k.pic]!, ends = k.x + ((1 - p.foot[0]) * k.tall * p.tall * p.w) / p.h;
        expect(ends, `${way}: ${k.pic}`).toBeLessThan(begins + 0.065 * scene.figures[0]!.height);
      }
    }
  });
});

// The Dubber's tools lie open before him, and were drawn over the number of his health (a still at 1728 px, 2026-12-23).
describe.each([["desk", 1728, 934], ["desk", 1366, 768], ["phone", 844, 390]] as const)("nobody's feet, nor what lies before them, reach down into the words there: %s %i", (form, w, h) => {
  const at = boxFor({ w, h }, form, client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  it.each(Object.keys(game.content.cases))("%s", (caseId) => {
    const state = newRun(game, { seed: seed(1), difficulty: "regular" });
    startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
    const obs = observe(game, state), enc = encounterOf(obs)!, company = new Company();
    company.place(sceneOf({ shown: null, obs, view: { hp: 70, encounter: { ...enc, statuses: {} } } } as never, at.box, null)!, 0, false);
    const foes = company.at(5000).looks.filter((k) => k.who !== HERO && k.who !== CAST);
    expect(foes.length).toBeGreaterThan(0);
    for (const k of foes) {
      const dir = k.pic.slice(0, k.pic.lastIndexOf("/") + 1);
      for (const [pic, p] of Object.entries(PICTURES)) if (pic.startsWith(dir) && !pic.endsWith("/dead")) expect((1 - p.foot[1]) * p.tall * k.tall, pic).toBeLessThan(5);
    }
  });
});
