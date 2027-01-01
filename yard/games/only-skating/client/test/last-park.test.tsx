// What a run knows of the Last Park, and when, and who is seen there once it is won.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { foe } from "../../content/keys.ts";
import { edit } from "../../test/helpers/fight.ts";
import { lineFor } from "../../test/helpers/spots.ts";
import { engine } from "../engine.tsx";
import { SHEET } from "../grid.tsx";
import { FIG } from "../shape.tsx";
import { encounterOf, layoutFor, sceneOf } from "../table.tsx";
import { FORMS, boxAt, frame, scripted, storeAt, whole } from "./page.tsx";

// Regression (a reader new to it, 2026-12-28): the map named it from the first day of act 3, and as act 3 ended Velvet showed her "the one
// park he never showed anybody".
it.each(FORMS)("no page before Velvet shows it to her names the Last Park, nor does anything said over one (%s)", (form) => {
  const pages = scripted().filter((f) => f.save !== null && (f.save as GameState).run.act < 4).map((f) => ({ id: f.id, says: whole(storeAt(f.save as GameState), boxAt(form)) }));
  expect(pages.filter((p) => /last[ -]park/i.test(p.says.replace(/\/last-park|"last-park"/g, ""))).map((p) => p.id)).toEqual([]);
  // The last fight is seen from afar all the same.
  expect(pages.filter((p) => p.says.includes(SHEET)).map((p) => p.id)).toContain("run-act-3");
});

// Regression (the same reader): "You set Velvet free." stood over an empty park.
it.each(FORMS)("once Her Highness is down Velvet is there where it stood, and not before (%s)", (form) => {
  const box = boxAt(form), park = (hp: number): GameState => edit(game, lineFor(frame("last-receiver"), 50), (es) => es.enc.enemies.forEach((e) => { e.hp = hp; e.block = 0; }));
  /** Who is on the stage as the replay has it go down. */
  const falls = (s: GameState) => {
    const { model } = storeAt(s).getSnapshot(), his = encounterOf(model.obs)!.enemies.find((e) => e.enemy === foe("receiver"))!.uid as number, r = engine.step(s, `endTurn:land:${his}` as ActionKey);
    if (!r.ok) throw new Error("she can't land on it");
    const gone = encounterOf(model.obs)!.enemies.filter((e) => (e.uid as number) !== his), { view } = model;
    const figures = sceneOf({ ...model, shown: model.obs, obs: engine.observe(r.state) as typeof model.obs, view: { ...view!, encounter: { ...view!.encounter!, enemies: view!.encounter!.enemies.filter((e) => gone.some((x) => x.uid === e.uid)) } } }, box)!.figures.map((f) => f.id);
    return [engine.ended(r.log), figures.includes(FIG.foe(his)), figures.includes(FIG.free)];
  };
  expect([falls(park(999)), falls(park(1))]).toEqual([[null, false, false], ["won", false, true]]);
});

// Regression (a stranger's last fight, 2027-01-01): Velvet's health stood under her, and the longest lines of a run lay in a strip over Scuff's own.
it("her line lies on the stone in the last fight, as in any other", () => {
  const wide = (id: string): number => ((l) => (l.on === "stone" ? l.w : 0))(layoutFor(boxAt("desk", [1280, 720]), encounterOf(storeAt(frame(id)).obs())!).line);
  for (const id of ["last", "last-receiver"]) expect(wide(id), id).toBeGreaterThan(300);
});
