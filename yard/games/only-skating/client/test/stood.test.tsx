// The way to the next run from a run's last page (end.tsx).

import { expect, it } from "vitest";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { overPictures } from "../over.tsx";
import type { Shape } from "../shape.tsx";
import { FORMS, boxAt, elements, markup, storeAt } from "./page.tsx";

const inFight = (difficulty: Difficulty) => structuredClone(fightOf(game, fight("a2-trench"), ["kickflip", "kickflip", "ollie", "ollie", "ollie"], { difficulty }));
/** The ways on from the page: whichever is lit, and the other. */
const ways = (store: Store<Shape>, form: (typeof FORMS)[number]): string[][] => elements(markup(store, boxAt(form))).filter((e) => e.attrs["data-move-on"] === "new-run").map((e) => [e.attrs["data-control"]!, /^[A-Z]+/.exec(e.text)![0]]);

it.each([["regular", [["again", "REGULAR"], ["new-hard", "HARD"]]], ["hard", [["again", "HARD"], ["new-regular", "REGULAR"]]]] as const)("is one press after a run lost on %s, the one just played first and lit, and begins at once", (difficulty, are) => {
  const s = inFight(difficulty);
  s.run.hp = 1;
  const store = storeAt(s);
  store.press("endTurn:ride");
  store.settleNow();
  for (const form of FORMS) expect(ways(store, form), form).toEqual(are);
  expect(store.send({ kind: "newRun", difficulty, variant: null, again: true })).toBeNull();
  const { shell, obs } = store.getSnapshot();
  expect([shell.screen, shell.intro, obs!.run.difficulty]).toEqual(["game", false, difficulty]);
});

// 2026-12-24: the page's one sentence sent him to Hard, and the button it lit was Regular.
it("is Hard first after a win on Regular while no board has been lent, and Regular again once one has", () => {
  const store = storeAt({ ...inFight("regular"), screen: { screen: "over", result: "won" } } as never), scene = () => store.getSnapshot().model.scene;
  // Its last pictures are gone on from.
  for (let n = 0; n < 20 && scene() < overPictures(store.getSnapshot().model).length; n++) store.send({ kind: "local", msg: { t: "scene" } });
  for (const form of FORMS) expect(ways(store, form), form).toEqual([["again", "HARD"], ["new-regular", "REGULAR"]]);
  store.openDeals(true);
  for (const form of FORMS) expect(ways(store, form), form).toEqual([["again", "REGULAR"], ["new-hard", "HARD"]]);
});
