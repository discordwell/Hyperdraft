// What a card is heard as, where it has a sound of its own (audio/cues.ts `CARD_SOUND`, `CARD_HORN`; 2026-12-24, as asked:
// "each card is heard for what it is and could be named with closed eyes"), on the ladder the coordinator gave with it: "a
// card laid at -27, a blow by its size, and what is won or comes back to the hand clearly under the blow".

import { expect, it } from "vitest";
import type { Settings, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { soundsOf } from "../../../../packages/shell/src/audio/pick.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { moments } from "../../../../tools/audio/session.ts";
import { enemyDef } from "../../../../packages/core/src/index.ts";
import { BEDS } from "../../audio/beds.ts";
import { type BeastSound, struck } from "../../audio/cues.ts";
import { PATCHES } from "../../audio/patches.ts";
import { game } from "../../content/index.ts";
import type { FoeFight, ThingPut } from "../../test/helpers/foe-fight.ts";
import { foeFight, thingId } from "../../test/helpers/foe-fight.ts";
import { audioOf } from "../audio.ts";
import { blowForce, cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import type { Shape } from "../shape.tsx";
import { ACT_LEAD } from "../skin/acts.ts";

const AUDIO = audioOf(Object.fromEntries(BEDS.map((b) => [b.id, { files: [b.id] }])));
const SETTINGS: Settings = { speed: "normal", motion: "system", labels: false, record: true, skin: null, sound: true, music: 1, effects: 1 };

type Heard = SoundAsk & { readonly sound: BeastSound; readonly after: number };
/** All that is heard as he plays the first card of his hand, each with its ms from the press. */
function heardOf(f: FoeFight, on: number | null = null, level: "light" | "off" = "light"): readonly Heard[] {
  const want = `play:${f.hand[0]}${on === null ? "" : `:e${f.things[on]}`}`, key = engine.legal(engine.observe(f.s)).find((l) => l.key === want)!.key;
  const r = engine.step(f.s, key), before = engine.observe(f.s);
  if (!r.ok) throw new Error(r.reason);
  const after = engine.observe(r.state);
  const laid = layoutReplay<Shape>(engine.present(f.s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level, reach: () => 0 } }, "normal");
  return laid.cues.flatMap((c) => soundsOf(AUDIO, c).map((a) => ({ ...a, after: c.at + (a.after ?? 0) }) as Heard));
}
const left = (key: string, n: number): ThingPut => ({ key, fright: enemyDef(game.content, thingId(key)).hp - n });
const nose = () => foeFight([left("moth", 5), "monitor"], ["got_your_nose", "duck"]);
const rope = () => foeFight([{ key: "guard", in: true }, "monitor", "moth"], ["tug_of_war", "duck"]);
const swap = () => foeFight([{ key: "rats", in: true }, "monitor"], ["switcheroo", "duck"]);
const at = (all: readonly Heard[], sound: BeastSound): readonly number[] => all.filter((a) => a.sound === sound).map((a) => a.after);

it("hears a nose honk, a rope creak and one pop for two who change places, each as its act lands, with motion off too", () => {
  for (const [level, lands] of [["light", ACT_LEAD], ["off", 0]] as const) {
    const n = heardOf(nose(), 0, level);
    // The nose and not his horn, and what the thing makes of it after that: the honk is alone for its first moment.
    expect([at(n, "nose.honk"), at(n, "beast.honk"), at(n, "fright.land")], level).toEqual([[lands], [], [lands + 90]]);
    expect([at(heardOf(rope(), null, level), "rope.creaks"), at(heardOf(swap(), 1, level), "swap.pop")], level).toEqual([[lands], [lands]]);
  }
  // Any other scare has his horn.
  expect(at(heardOf(foeFight(["monitor"], ["surprise", "duck"]), 0), "beast.honk")).toEqual([ACT_LEAD]);
});

it("lays Got Your Nose! back in its place where it comes back, and does not draw it", () => {
  const back = heardOf(nose(), 0), gone = heardOf(foeFight(["guard", "monitor"], ["got_your_nose", "duck"]), 0);
  expect([at(back, "card.back").length, at(back, "card.draw").length, at(gone, "card.back").length]).toEqual([1, 0, 0]);
});

it("stands on the ladder: under a scare and over a card played, the nose as loud as any scare of its size, and the card that comes back far under it", async () => {
  const scare = struck("fright.land", blowForce(5)), only = (all: readonly Heard[], ...of: readonly BeastSound[]): readonly SoundAsk[] => all.filter((a) => of.includes(a.sound)).map((a) => ({ ...a, after: a.after - ACT_LEAD }));
  const n = heardOf(nose(), 0);
  const loud = await moments(AUDIO, {
    nose: only(n, "nose.honk", "fright.land"), scare: [...scare, { sound: "beast.honk" }], honk: [{ sound: "nose.honk" }], rope: only(heardOf(rope()), "rope.creaks"), swap: only(heardOf(swap(), 1), "swap.pop"),
    back: only(n, "card.back"), played: [{ sound: "card.play" }],
  } as Record<string, readonly SoundAsk[]>, SETTINGS);
  expect(Math.abs(loud["nose"]! - loud["scare"]!)).toBeLessThan(1.5);
  for (const id of ["honk", "rope", "swap"]) {
    expect(loud["scare"]! - loud[id]!, id).toBeGreaterThan(1.5);
    expect(loud[id]! - loud["played"]!, id).toBeGreaterThan(3);
  }
  expect(loud["nose"]! - loud["back"]!).toBeGreaterThan(9);
  // A free card is played often, and twice in a row: no take comes twice running.
  for (const id of ["nose.honk", "rope.creaks", "swap.pop"] as const) expect(PATCHES[id].variants, id).toBe(3);
});
