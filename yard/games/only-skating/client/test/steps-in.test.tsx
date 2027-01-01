// The page as those on it go and the next ones step in, drawn each time the replay has somebody else stand there.

import { expect, it } from "vitest";
import { LAST_STOP, type GameState } from "../../../../packages/core/src/index.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, fight } from "../../content/keys.ts";
import { edit, read } from "../../test/helpers/fight.ts";
import { spotFight, tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { inLines } from "../boss-name.tsx";
import { atDoor } from "../doors.ts";
import { encounterOf, kindOfFoe, weightOf } from "../table.tsx";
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

// Regression (2026-12-25, the last fight played by mouse): every landing that brought Her Highness out of Velvet stopped the page. The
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

/** Whom a hard fight is against, by name; null for one against nobody in particular. */
const againstIn = (key: string): string | null => {
  const him = FIGHTS[key]!.tier === "elite" ? game.content.cases[fight(key)]!.enemies.find((e) => kindOfFoe(e.enemy) === "hard") : undefined;
  return him === undefined ? null : game.content.enemies[him.enemy]!.name;
};
/** Whether the page says this name in large as she goes in to this fight from the map, where it stands in place of the act's boss. */
function saysAs(key: string, name: string, form: (typeof FORMS)[number]): boolean {
  const s = atDoor(Object.keys(FIGHTS).find((f) => FIGHTS[f]!.tier === "boss" && FIGHTS[f]!.act === FIGHTS[key]!.act)!, 0), clock = new ManualClock();
  const stop = s.run.map!.stops.find((x) => x.kind === LAST_STOP)!;
  Object.assign(stop, { kind: "hard", case: fight(key) });
  const store = storeAt(s, { clock, replayer: createReplayer });
  store.setSettings({ speed: "normal" });
  store.press(`travel:${stop.id}`);
  for (let t = 0; t < 12000; t += 200) {
    clock.advance(200);
    if (store.getSnapshot().model.comes == null) continue;
    const page = markup(store, boxAt(form)), at = page.indexOf("data-boss-name");
    if (at >= 0) return inLines(name).every((x) => page.slice(at).includes(`>${x}<`));
  }
  return false;
}

// Regression (2026-12-27, a reader new to the game): the Huntsman had a name only on the page of a run lost to him.
it("says whom a hard fight is against as it begins, on both forms", () => {
  const hard = Object.keys(FIGHTS).flatMap((f) => { const name = againstIn(f); return name === null ? [] : [[f, name] as const]; });
  expect(hard.map(([f]) => f)).toContain("a2-hunt");
  for (const [f, name] of hard) for (const form of FORMS) expect(saysAs(f, name, form), `${f}, ${form}`).toBe(true);
});
