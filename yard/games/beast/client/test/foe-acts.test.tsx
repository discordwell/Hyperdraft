// What a thing's body does as its own rule works (skin/foe-acts.ts; 2026-12-22): a row for every sign, seen by the time
// the rule lands and over by itself, aimed at what the rule touches, and never held for. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/foe-acts.test.tsx

import { describe, expect, it } from "vitest";
import { foldEvents, legalAction, observe, playerEvents, playerView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { EventBlock, GameEvent } from "../../../../packages/core/src/index.ts";
import type { Log, MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, playIn, press } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import type { BeastEvent, BeastObs, Shape } from "../shape.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import { engine } from "../engine.tsx";
import { POUNCE, POUNCES } from "../skin/foe-acts.ts";

// ---- as the replay plays them ------------------------------------------------------------------------------------------

const STATUSES = statusTableOf(game);
const obsOf = (s: FoeFight["s"]): BeastObs => ({ ...observe(game, s), turn: null, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] });
/** The cues of one press, as the replay lays them out at Normal speed. */
function cuesOf(f: FoeFight, key: string, level: MotionLevel = "light", sees: (s: FoeFight["s"]) => BeastObs = obsOf): readonly Laid<Shape>[] {
  const l = legalAction(game, f.s, key);
  if (l === null || l === undefined) throw new Error(`${key} is no legal action`);
  const r = step(game, f.s, l.action);
  if (!r.ok) throw new Error(`${key} was refused`);
  const shown = playerEvents(r.events, observe(game, f.s), observe(game, r.state)) as readonly EventBlock[] as Log<BeastEvent>;
  const fold = (v: ReturnType<typeof playerView>, e: BeastEvent) => foldEvents(v, [{ block: "play", label: "", children: [e as GameEvent] }], STATUSES);
  return layoutReplay<Shape>(playerView(f.s), { shown, panels: [] }, { engine: { fold }, cues, obs: sees(r.state), before: sees(f.s), timing: { level, reach: () => 0 } }, "normal").cues;
}
const playKey = (f: FoeFight, i: number, at: number | null = null): string => observe(game, f.s).legal.find((l) => l.action.t === "play" && l.action.card === f.hand[i] && (at === null || l.action.target === f.things[at]))!.key;

describe("the rules as they are played", () => {
  // 2026-12-24, as asked: "a bit easy because they all politely waited their turn / they should all attack at once".
  it("have every loose limb leap at him in the same moment, and land on him one close behind the other", () => {
    const f = foeFight([{ key: "spider", in: true }, "spider", "spider", "spider"], ["duck"], { bars: 60, hp: 200 }), [, ...loose] = f.things.map(thingFigure);
    const laid = cuesOf(f, "endTurn:press"), leaps = laid.filter((c) => c.beats.some((b) => b.beat === "pose" && b.pose === POUNCES));
    expect(leaps, "one moment for all of them").toHaveLength(1);
    const [leap] = leaps, does = leap!.beats;
    expect(does.flatMap((b) => (b.beat === "pose" && b.pose === POUNCES ? [b.who] : [])).toSorted()).toEqual([...loose].toSorted());
    // The one in the cage has no part in it, and nobody attacks in a moment of its own.
    expect(laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "attack" ? [b.who] : []))).toSorted()).toEqual([...loose].toSorted());
    expect(does.filter((b) => b.beat === "sound"), "each heard").toHaveLength(3);
    const lands = laid.filter((c) => c.beats.some((b) => b.beat === "hit" && b.who === HERO && !b.blocked));
    expect(lands.map((c) => c.beats.flatMap((b) => (b.beat === "hit" ? [b.amount] : [])))).toEqual([[25], [25], [25]]);
    const at = lands.map((c) => c.at);
    expect(at[0]! - leap!.at, "the crouch and the leap").toBeGreaterThanOrEqual(POUNCE.flies);
    expect([at[1]! - at[0]!, at[2]! - at[1]!]).toEqual([POUNCE.next, POUNCE.next]);
    // Who strikes first is the first of them, as their numbers stand from the left: the stage gives a blow to the newest attack that still owes one.
    expect(does.flatMap((b) => (b.beat === "attack" ? [b.who] : []))).toEqual(loose.toReversed());
  });

  // Regression (filmed, 2026-12-24): a second bang was heard half a second after SCP-7598's flash with nothing to see, and those behind it were thrown back later still.
  // Regression (filmed, 2026-12-25): SCP-096 slid over the floor to him and back in its seat.
  it("have SCP-096 stay where it sits to sob, and run at him once a card was aimed at it", () => {
    const f = foeFight(["scp_096"], ["surprise", "duck"], { hp: 60 }), it = thingFigure(f.things[0]!);
    const swings = (g: FoeFight) => cuesOf(g, "endTurn:press").flatMap((c) => c.beats.flatMap((b) => (b.beat === "attack" && b.who === it ? [b.swing] : [])));
    // On turn one it hits nobody, unless he aims at it.
    expect(swings(press(f).after)).toEqual(["sweep"]);
    expect(swings(playIn(f, 0, 0))).toEqual(["blow"]);
  });

  it("have SCP-7598 go off once: one bang, and everybody it reaches hit in that moment", () => {
    const f = foeFight(["penguin", "monitor", "monitor"]), laid = cuesOf(f, "endTurn:press");
    const heard = laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && b.sound === "fry.whoomp" ? [c.at + (b.after ?? 0)] : [])));
    expect(heard.length).toBe(1);
    const hits = laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "hit" ? [{ who: b.who, at: c.at + (b.after ?? 0) }] : [])));
    const his = hits.find((h) => h.who === HERO)!.at;
    expect(hits.filter((h) => h.who !== HERO).map((h) => h.at - his).every((ms) => ms >= 0 && ms < 120)).toBe(true);
    expect(hits.length).toBeGreaterThan(2);
  });

  // Regression (filmed, 2026-12-24): the scream was heard 0.9 s after the scare, over a whole animal already on its way to the cage.
  it("have SCP-4743 pop and scream as it breaks, before it is on its way, and only where it breaks", () => {
    const f = foeFight([{ key: "balloons", fright: 6 }, "monitor"], ["surprise", "pay_you_to_get_in"], { bars: 20 }), who = thingFigure(f.things[0]!);
    const poses = (key: string) => cuesOf(f, key).flatMap((c) => c.beats.flatMap((b) => (b.beat === "pose" && b.who === who ? [{ pose: b.pose, screams: c.beats.some((x) => x.beat === "sound" && x.sound === "fry.scream") }] : [])));
    expect(poses(playKey(f, 0, 0))).toEqual([{ pose: "pops", screams: true }]);
    expect(poses(playKey(f, 1, 0))).toEqual([{ pose: "flees", screams: false }]);
  });
});

