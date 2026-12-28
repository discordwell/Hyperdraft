// What a run knows of the Last Park, and when, and who is seen there once it is won.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { foe } from "../../content/keys.ts";
import { edit } from "../../test/helpers/fight.ts";
import { lineFor } from "../../test/helpers/spots.ts";
import { SHEET } from "../grid.tsx";
import { FIG } from "../shape.tsx";
import { encounterOf, sceneOf } from "../table.tsx";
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
it.each(FORMS)("once the Receiver is down Velvet is there where it stood (%s)", (form) => {
  const it = foe("receiver"), s = edit(game, lineFor(frame("last-receiver"), 50), (es) => void es.enc.enemies.forEach((e) => void (e.hp = Math.min(e.hp, 1)))), store = storeAt(s), box = boxAt(form);
  const { model } = store.getSnapshot(), who = (m: typeof model): readonly string[] => sceneOf(m, box)!.figures.map((f) => f.id), his = encounterOf(model.obs)!.enemies.find((e) => e.enemy === it)!.uid as number;
  expect([who(model).includes(FIG.foe(his)), who(model).includes(FIG.free)]).toEqual([true, false]);
  // As the replay has it down, on the fight's own page.
  const { view } = model, down = { ...model, view: { ...view!, encounter: { ...view!.encounter!, enemies: view!.encounter!.enemies.filter((e) => (e.uid as number) !== his) } } };
  expect([who(down).includes(FIG.foe(his)), who(down).includes(FIG.free)]).toEqual([false, true]);
});
