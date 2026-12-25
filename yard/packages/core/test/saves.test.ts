// A run saved by an earlier build of its game (KEPT.md, bug 11 and promise 4). What a save of this build does is in `steps`.

import { describe, expect, it } from "vitest";
import type { CaseId, Game, GameState, Json, RelicId } from "../src/index.ts";
import { contentHash, continueRetired, migrateSave } from "../src/index.ts";
import { game as onMap } from "../../../games/stub-map/content/index.ts";
import { changed, first, keys, press, withModule } from "./play.ts";

const g = withModule({ ...onMap, anyBuild: true } as Game, { init: (): Json => ({ heat: 2, soot: 0 }), hitBonus: (_es, s) => (s as { heat: number }).heat });
const ID = g.rules.mechanics.defining.id;
const fight = first(g, (s) => s.screen.screen === "encounter");
const EARLIER = "an-earlier-build", SAME = contentHash(g.content);
const earlier = (change: (s: GameState) => void, hash = EARLIER): GameState => changed({ ...fight, contentHash: hash }, change);
const kept = (s: GameState): unknown => (s.screen.screen === "encounter" ? s.screen.enc.mech?.[ID] : null);

describe("a run of an earlier build", () => {
  // 2026-12-23: a missing number throws nothing, so the save went on and a foe dealt "NaN damage". 2026-12-25: one of the same content was not looked at.
  it.each([["with a card to play", false, EARLIER], ["with nothing left to play this turn", true, EARLIER], ["with the content as it was", false, SAME]])("goes on %s, with a number for what its fight lacks and its own for what it had", (_, spent, hash) => {
    const old = earlier(({ screen }) => {
      if (screen.screen !== "encounter") throw new Error("no fight");
      screen.enc.mech![ID] = { soot: 5 };
      if (spent) screen.enc.piles.hand = [];
    }, hash);
    let s = continueRetired(g, old)!;
    expect(kept(s)).toEqual({ heat: 2, soot: 5 });
    for (let i = 0; i < 40 && s.screen.screen !== "over"; i++) s = press(g, s, keys(g, s)[0]!).s;
    expect(Number.isInteger(s.run.hp)).toBe(true);
  });

  // 2026-12-25: a fight had kept the last card played, and did no more. UNDO plays a run's last steps again as it is opened
  // and is gone where they do not end in the saved state. Of 37 runs saved in a fight of the Beast 33 lost some or all of it.
  it.each([["other content", EARLIER], ["the same content", SAME]])("of %s goes back the way it came: the steps played again lead to where it stood", (_, hash) => {
    const saved = (s: GameState, last: number): GameState => continueRetired(g, changed({ ...s, contentHash: hash }, ({ screen }) => void (screen.screen === "encounter" && Object.assign(screen.enc, { closer: last, lastPlayed: last }))))!;
    const key = keys(g, fight).find((k) => k.startsWith("play"))!, after = press(g, fight, key).s;
    expect(after.screen.screen).toBe("encounter");
    expect(press(g, saved(fight, 1), key).s).toEqual(saved(after, 2));
  });

  // 2026-12-25: refused, where the foe had lost its move and its kind had that move no more (SCP-173 of the Beast got another rule: 22 of 217 such saves).
  it.each([["about to make it", false], ["that had lost it", true]])("goes on with a foe whose move is gone since, %s: it shows the one it has now", (_, hesitate) => {
    const shown = ({ screen }: GameState) => (screen.screen === "encounter" ? screen.enc.enemies[0]!.intent! : null);
    const on = continueRetired(g, earlier((s) => void Object.assign(shown(s)!, { action: "gone", hesitate })));
    expect(on && shown(on)).toEqual({ ...shown(fight), hesitate });
  });

  // 2026-12-08: one held a keepsake that had a new name since, was opened, and broke as it was shown. 2026-12-22: and a fight ahead that was gone.
  it("is not opened where it holds what is gone", () => {
    expect(continueRetired(g, earlier(() => {}))).not.toBeNull();
    expect(continueRetired(g, earlier((s) => void (s.run.relics = ["gone" as RelicId])))).toBeNull();
    expect(continueRetired(g, earlier((s) => void Object.assign(s.run.map!.stops.at(-1)!, { case: "gone" as CaseId })))).toBeNull();
  });
});

it.each(["encounter", "reward", "fence"])("a save of the schema before, left on the page %s, reads as one of this", (page) => {
  const s = first(onMap, ({ screen }) => screen.screen === page && (screen.screen !== "reward" || screen.queue[0]?.choice === "card"));
  /** A card was raised or not, before it had a tier. */
  const was: unknown = JSON.parse(JSON.stringify({ ...s, schema: s.schema - 1 }), (_key, x) => {
    if (typeof x?.tier !== "number") return x;
    const { tier, ...card } = x;
    return { ...card, upgraded: tier === 1 };
  });
  expect(migrateSave(was)).toEqual(s);
  expect(() => migrateSave({ ...s, schema: 3 })).toThrow("schema 3");
});
