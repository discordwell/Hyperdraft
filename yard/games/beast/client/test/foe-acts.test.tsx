// What a thing's body does as its own rule works (skin/foe-acts.ts; 2026-12-22): a row for every sign, seen by the time
// the rule lands and over by itself, aimed at what the rule touches, and never held for. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/foe-acts.test.tsx

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { foldEvents, legalAction, observe, playerEvents, playerView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { EventBlock, GameEvent } from "../../../../packages/core/src/index.ts";
import type { Log, MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, lineOf, playIn } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import type { BeastEvent, BeastObs, Shape } from "../shape.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { makeCast, type Figure } from "../skin/cast.ts";
import { GIVES } from "../skin/prize-box.ts";
import { inFight, type CagedScene } from "../skin/theatre.tsx";
import type { Stance } from "../skin/foe-acts.ts";
import { PEEKS, POUNCE, POUNCES, READY, isKey, unstanced } from "../skin/foe-acts.ts";
import { toldAfter } from "../slice.tsx";
import { sceneOf } from "../table.tsx";

describe("how a thing stands while its rule holds it so", () => {
  const box = boxFor({ w: 1728, h: 934 });
  if (!box.ok) throw new Error("no box");
  const modelOf = (f: Pick<FoeFight, "s">) => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(f.s as Shape["state"]);
    store.settleNow();
    return store.getSnapshot().model;
  };
  const drawn = (f: Pick<FoeFight, "s" | "things">, m = modelOf(f)) => {
    const { figures } = sceneOf(m, box.box)!;
    return f.things.map((uid) => figures.find((x) => x.id === thingFigure(uid))!);
  };
  const BEFORE_A_BLOW = new Set<Stance>(Object.values(READY).flatMap((x) => (typeof x === "string" ? [x] : Object.values(x))));
  /** How each thing stands by its rule, and how it stands before a blow of its own. */
  const stance = (f: Pick<FoeFight, "s" | "things">, m = modelOf(f)) => drawn(f, m).map((x) => unstanced(x.art)[1].find((so) => !BEFORE_A_BLOW.has(so) && !isKey(so)) ?? null);
  const ready = (f: Pick<FoeFight, "s" | "things">, m = modelOf(f)) => drawn(f, m).map((x) => unstanced(x.art)[1].find((so) => BEFORE_A_BLOW.has(so)) ?? null);

  it("is what the fight says of it now", () => {
    expect(stance(foeFight(["patient", { key: "patient", in: true }], ["duck"]))).toEqual([null, "lies"]);
    expect(stance(foeFight(["big_moth", "monitor"], ["duck"]))).toEqual([null, null]);
    expect(stance(foeFight(["big_moth", { key: "monitor", in: true }], ["duck"], { bars: 40 }))).toEqual(["leans", null]);
    const h = foeFight(["head", "monitor"], ["surprise", "duck"]);
    expect([h, playIn(h, 0, 1), playIn(playIn(h, 0, 1), 1)].map((g) => stance(g)[0])).toEqual([null, "order", null]);
    const v = foeFight(["vents", "monitor"], ["surprise", "duck"]);
    expect([v, playIn(v, 1), playIn(playIn(v, 1), 0, 1)].map((g) => stance(g)[0])).toEqual([null, null, "hides"]);
    // Each card shuts an eye of its two, and the card held the one it would take (2026-12-23).
    const shut = (g: FoeFight, m = modelOf(g)) => unstanced(drawn(g, m)[0]!.art)[1].filter((so) => so.startsWith("eye_")).length;
    expect([v, playIn(v, 1), playIn(playIn(v, 1), 0, 1)].map((g) => shut(g))).toEqual([0, 1, 2]);
    expect(shut(v, { ...modelOf(v), play: `play:${v.hand[1]}` as never })).toBe(1);
    expect(stance(foeFight(["hands", "monitor"], ["duck"]))).toEqual(["holds", null]);
    expect(stance(foeFight(["monitor", "hands"], ["duck"]))).toEqual([null, null]);
    // His arm is back across the next one, and off him while a card is held that sends the shield in (2026-12-23).
    const scared = foeFight([{ key: "hands", fright: 7 }, "monitor"], ["surprise", "duck"]);
    const over = (k: number) => stance(scared, { ...modelOf(scared), play: `play:${scared.hand[0]}:e${scared.things[k]}` as NonNullable<Shape["model"]["play"]> })[0];
    expect([over(0), over(1)]).toEqual([null, "holds"]);
    expect(stance(foeFight([{ key: "bear", in: true }, { key: "monitor", in: true }], ["duck"], { bars: 40 }))).toEqual(["hugs", null]);
    expect(stance(foeFight([{ key: "bear", in: true }, "monitor"], ["duck"]))).toEqual([null, null]);
    // Law's Left Hand has his beam on the hand while there is a card in it to shoot at.
    const desk = foeFight(["clerk"], ["duck"]);
    expect([desk, playIn(desk, 0)].map((g) => stance(g)[0])).toEqual(["snaps", null]);
    // The Wrong Copy has him in its eye while he holds a card he can aim at another.
    const mirror = foeFight(["copy", "scp_914"], ["surprise", "duck"]);
    expect([mirror, playIn(mirror, 0, 1), foeFight(["copy"], ["surprise"])].map((g) => stance(g)[0])).toEqual(["apes", null, null]);
    // The swarm climbs the bars once one more card is more than they hold.
    const heap = foeFight([{ key: "rats", in: true }, "monitor"], ["duck", "duck"], { bars: 6 });
    expect([heap, playIn(heap, 0), playIn(playIn(heap, 0), 1)].map((g) => stance(g)[0])).toEqual([null, null, "strains"]);
    expect(stance(foeFight(["rats", { key: "monitor", in: true }], ["duck"], { bars: 40 }))).toEqual([null, null]);
    // All of them shove at the bars where they are too few to hold them, and none does while they hold.
    const crowd = (bars: number) => foeFight([{ key: "moth", in: true }, { key: "guard", in: true }, "clerk"], ["duck"], { bars });
    expect([40, 2].map((bars) => stance(crowd(bars)))).toEqual([[null, null, "snaps"], ["shoves", "shoves", "snaps"]]);
    const statue = foeFight(["scp_173", "clerk"], ["surprise", "duck"], { bars: 0 });
    expect([statue, playIn(statue, 0, 0), playIn(playIn(statue, 0, 0), 1)].map((g) => stance(g)[0])).toEqual([null, "watched", null]);
    // His eyes are on it for as long, and on it or off it before the card that does so is let go (2026-12-23).
    const looked = playIn(statue, 0, 0), gazes = (g: FoeFight, play?: string) => (sceneOf({ ...modelOf(g), ...(play === undefined ? {} : { play: play as NonNullable<Shape["model"]["play"]> }) }, box.box) as CagedScene).gaze === true;
    expect([statue, looked, playIn(looked, 1)].map((g) => gazes(g))).toEqual([false, true, false]);
    expect([gazes(statue, `play:${statue.hand[0]}:e${statue.things[0]}`), gazes(statue, `play:${statue.hand[0]}:e${statue.things[1]}`), gazes(looked, `play:${looked.hand[1]}`)]).toEqual([true, false, false]);
    // SCP-096 sits with its back to him until a card is aimed at it.
    const shy = foeFight(["scp_096", "clerk"], ["surprise", "hello"], { bars: 0 });
    expect([shy, playIn(shy, 1), playIn(shy, 0, 1), playIn(shy, 0, 0)].map((g) => stance(g)[0])).toEqual(["sobs", "sobs", "sobs", "seen"]);
    // SCP-2006 has seen that before: from the moment such a card is held until all it does is told (asked for so, 2026-12-24); in the cage it sits.
    const seen = playIn(foeFight(["scp_2006"], ["surprise", "surprise", "duck"], { bars: 0 }), 0, 0), as = (told: Partial<Shape["model"]>) => stance(seen, { ...modelOf(seen), ...told })[0];
    const playing = toldAfter(null, { cue: { t: "block", edge: "start", block: { block: "play", label: "", children: [{ e: "cardMoved", card: seen.hand[1], from: "hand", to: "resolving", index: 0 }] }, within: [] } } as never);
    expect([as({}), as({ aim: seen.hand[1]! }), as({ aim: seen.hand[2]! }), as({ told: playing })]).toEqual([null, "seen_it", null, "seen_it"]);
    expect(toldAfter(playing, { cue: { t: "block", edge: "end", block: { block: "play", label: "", children: [] }, within: [] } } as never)?.plays).toBeUndefined();
    expect(stance(foeFight([{ key: "scp_2006", in: true }], ["duck"], { bars: 40 }))).toEqual(["huddles"]);
    // The last dog of a pack sits back at its nerve while it waits for tomorrow.
    const pack = foeFight([{ key: "kennel_dog", fright: 19 }, { key: "kennel_dog", fright: 19 }], ["hello"], { bars: 20 });
    expect([pack, playIn(pack, 0)].map((g) => stance(g)[1])).toEqual([null, "listens"]);
    // SCP-035 lies there once whoever wore it is in.
    const worn = foeFight(["scp_035", { key: "monitor", fright: lineOf(foeFight(["monitor"]), 0).nerve - 1 }], ["surprise", "duck"], { bars: 0 });
    expect([worn, playIn(worn, 0, 1)].map((g) => stance(g)[0])).toEqual([null, "fell"]);
    const dial = foeFight(["scp_914"], ["surprise"]);
    expect([stance(dial), stance(playIn(dial, 0, 0))]).toEqual([["ajar"], ["gapes"]]);
  });

  it("has SCP-939 hear a Loud card while he holds it, go down before its leap once he has played one, and lie in the cage", () => {
    const f = foeFight(["scp_939"], ["hello", "duck"]), holds = (i: number) => stance(f, { ...modelOf(f), play: `play:${f.hand[i]}` as NonNullable<Shape["model"]["play"]> })[0];
    expect([stance(f)[0], ready(f)[0], holds(0), holds(1)]).toEqual([null, null, "hears", null]);
    expect([playIn(f, 0), playIn(f, 1)].map((g) => ready(g)[0])).toEqual(["springs", null]);
    expect(stance(foeFight([{ key: "scp_939", in: true }], ["duck"], { bars: 40 }))).toEqual(["curls"]);
  });

  it("has the prize it was given at its feet from the moment that is told, and no more once it is in the cage", () => {
    const f = foeFight(["patient", "monitor"], ["prize", "duck"], { hp: 60 }), held = playIn(f, 0, 0), wears = (g: FoeFight, told: Partial<Shape["model"]> = {}) => drawn(g, { ...modelOf(g), ...told }).map((x) => unstanced(x.art)[1].includes("prized"));
    const told = toldAfter(null, { cue: { t: "event", event: { e: "mech", by: CAGE, ev: "prized", n: 0, about: { foe: f.things[0] } }, within: [] } } as never);
    expect([wears(f), wears(f, { told }), wears(held)]).toEqual([[false, false], [true, false], [true, false]]);
    expect(wears(foeFight([{ key: "patient", in: true }, "monitor"], ["duck"], { bars: 40 }))).toEqual([false, false]);
    // It stands on the floor there, and is gone once the lid has been off.
    const { root, animate, becomes } = inFight(drawn(held)[0]!.art) as Figure, box = () => root.getObjectByName("prize"), act = (at: number) => ({ name: PEEKS, began: 1, at, to: null, blows: { landed: 0, of: 0, next: 0 } });
    animate(0, 0, 0);
    root.updateMatrixWorld(true);
    expect(box()?.visible).toBe(true);
    expect(new THREE.Box3().setFromObject(box()!, true).min.y).toBeCloseTo(-0.5, 1);
    animate(2, 0, 0, act(1));
    animate(2.1, 0, 0);
    expect(box()?.visible).toBe(false);
    expect(becomes?.(drawn(f)[0]!.art)).toBe(true);
  });

  // Regression (filmed, 2026-12-24): one card's act is shorter than another's, and between his box and this one there was none.
  it("has the box at its feet as his own goes out of his hand, however long his act is", () => {
    const hero = inFight("hero"), { root, animate, becomes } = inFight("enemy/beast_scp_2006") as Figure;
    animate(20, 0, 0);
    becomes?.("enemy/beast_scp_2006+prized");
    const seen = [0.5, 0.75, 0.93, null].map((at, i) => {
      hero.animate(20 + i, 0, 0, at === null ? null : { name: GIVES, began: 1, at, to: null, blows: { landed: 0, of: 0, next: 0 } });
      animate(20 + i, 0, 0);
      return root.getObjectByName("prize")?.visible;
    });
    expect(seen).toEqual([false, false, true, true]);
  });

  it("has SCP-106's arm in the wall while he is behind a card, and out of it once he is caught", () => {
    const f = foeFight(["scp_106"], ["surprise", "duck"]);
    const on = (g: FoeFight) => unstanced(drawn(g)[0]!.art)[1].includes("in_wall");
    expect([f, playIn(f, 1), playIn(f, 0, 0)].map(on)).toEqual([true, true, false]);
  });
});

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
  // 2026-12-24, as asked: O5's and the Doorman's were every thing's notches.
  it("have a boss wind up with what it strikes with, and any other thing by the notch", () => {
    const heard = (key: string, move: string) => cuesOf(foeFight([{ key, move }], ["duck"], { hp: 60 }), "endTurn:press").flatMap((c) => (c.beats as readonly { readonly beat: string; readonly sound?: string; readonly instead?: boolean }[]).flatMap((b) => (b.beat === "sound" && b.instead === true && /winds|stoked/.test(b.sound!) ? [b.sound] : [])));
    expect(heard("director", "Reach for the Switch")).toEqual(["switch.winds"]);
    expect(heard("gate_two", "All Doors Open")).toEqual(["gate.winds"]);
    expect(heard("gate_fire", "Stoke the Fire")).toEqual(["fire.stoked"]);
    expect(heard("guard", "Shake Out the Net")).toEqual([]);
  });

  // Asked for so (2026-12-24): "A creature that lives by hearing must be heard itself."
  it("have SCP-939 heard as it leaps and as it is back on its feet, once each however often it bites, and as it listens for him after a quiet turn", () => {
    const f = foeFight(["scp_939"], ["hello", "hello", "duck"], { hp: 60 }), last = foeFight(["scp_939"], ["hello"], { hp: 5 });
    const heard = (g: FoeFight, level: MotionLevel = "light") => cuesOf(g, "endTurn:press", level).flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && /^hunts|lunge|^hit/.test(b.sound) ? [b.sound] : [])));
    expect(heard(playIn(playIn(f, 0), 1))).toEqual(["hunts.leaps", "hit.beast", "hit.beast", "hunts.lands"]);
    expect(heard(playIn(playIn(f, 0), 1), "off")).toEqual(["thing.lunge", "hit.beast", "hit.beast"]);
    expect(heard(playIn(f, 2))).toEqual(["hunts.listens"]);
    expect(heard(playIn(last, 0)), "the blow that ends the run").toEqual(["hunts.leaps", "hit.beast"]);
  });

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

  it("have five of them heard as three, and with motion off each hits in its own turn and nothing leaps", () => {
    const five = foeFight(["spider", "spider", "spider", "spider", "spider"], ["duck"], { hp: 400 });
    const leap = cuesOf(five, "endTurn:press").find((c) => c.beats.some((b) => b.beat === "pose" && b.pose === POUNCES))!;
    expect(leap.beats.filter((b) => b.beat === "attack")).toHaveLength(5);
    expect(leap.beats.filter((b) => b.beat === "sound")).toHaveLength(3);
    const still = cuesOf(five, "endTurn:press", "off");
    expect(still.flatMap((c) => c.beats.filter((b) => b.beat === "pose" && b.pose === POUNCES))).toEqual([]);
    expect(still.filter((c) => c.beats.some((b) => b.beat === "attack"))).toHaveLength(5);
  });

  it("have a limb that is alone leap at him by itself", () => {
    const f = foeFight(["spider"], ["duck"], { hp: 60 }), it = thingFigure(f.things[0]!);
    const does = cuesOf(f, "endTurn:press").flatMap((c) => c.beats.flatMap((b): readonly string[] => (b.beat === "pose" && b.who === it ? [b.pose] : b.beat === "attack" ? ["attack"] : b.beat === "hit" ? [`hit ${b.amount}`] : [])));
    expect(does).toEqual([POUNCES, "attack", "hit 25"]);
  });

  // Regression (filmed, 2026-12-24): a second bang was heard half a second after SCP-7598's flash with nothing to see, and those behind it were thrown back later still.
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

// Regression (filmed, 2026-12-24): what SCP-3199 lays came out from under it as a finished chick, and was an egg 300 ms later.
it("SCP-3199's egg is an egg from the first picture it is in", () => {
  const drawn = (key: string, ms: readonly number[]) => {
    const it = makeCast(key), seen = (t: number) => {
      it.animate(t, 0, 0);
      it.root.updateMatrixWorld(true);
      const parts: string[] = [];
      it.root.traverse((x) => {
        for (let up: THREE.Object3D | null = x; up !== null; up = up.parent) if (!up.visible) return;
        if (x instanceof THREE.Mesh) parts.push(String(x.id - it.root.id));
      });
      return parts.join(" ");
    };
    return ms.map(seen);
  };
  for (const key of ["beast_a2_scp_3199+egg", "beast_a2_scp_3199+egg+tiny"]) {
    const [first, then, later] = drawn(`enemy/${key}`, [5, 5.1, 9]);
    expect(first, key).toBe(later);
    expect(then, key).toBe(later);
    expect(first).not.toBe(drawn("enemy/beast_a2_scp_3199", [5])[0]);
  }
});
