// The page as those on it go and the next ones step in, drawn each time the replay has somebody else stand there.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { FIGHTS } from "../../content/keys.ts";
import { edit, read } from "../../test/helpers/fight.ts";
import { spotFight, tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { encounterOf, weightOf } from "../table.tsx";
import { FORMS, boxAt, markup, storeAt } from "./page.tsx";

/** Her landing on the first of them, played as a page plays it, with the page drawn each time somebody else stands there: who does in the end. */
function lands(s: GameState): readonly string[] {
  const clock = new ManualClock(), store = storeAt(s, { clock, replayer: createReplayer }), model = () => store.getSnapshot().model;
  store.setSettings({ speed: "normal" });
  store.press(`endTurn:land:${read(game, s).enc.enemies[0]!.uid}`);
  let stood = "";
  for (let t = 0; t < 12000; t += 20) {
    clock.advance(20);
    const now = (model().view?.encounter?.enemies ?? []).map((e) => e.uid).join();
    if (now === stood) continue;
    stood = now;
    for (const form of FORMS) markup(store, boxAt(form));
  }
  return encounterOf(model().obs)?.enemies.map((e) => e.enemy as string) ?? [];
}

// Regression (2026-12-25, the last fight played by mouse): every landing that brought the Receiver out of Velvet stopped the page. The
// boss's name went by whom the page knew of, and his place by whom it had laid out, where Velvet was gone already.
it("is drawn whoever goes and whoever comes, a boss too, on both settings", () => {
  const bosses = Object.keys(FIGHTS).filter((f) => read(game, spotFight(f)).enc.enemies.some((e) => weightOf(e.enemy) === "boss"));
  expect(bosses).toContain("a4-park");
  for (const f of bosses) for (const difficulty of ["regular", "hard"] as const) {
    const left = lands(tricksFor(edit(game, unhurt(spotFight(f, { difficulty })), (es) => {
      // In the park she is by herself: whoever else steps in would keep the landing from her.
      if (f === "a4-park") es.enc.enemies.splice(1);
      es.enc.enemies.forEach((e) => void (e.hp = 1));
    }), [[4000, "flip"]]));
    if (f === "a4-park") expect(left, difficulty).toEqual(["receiver"]);
  }
});
