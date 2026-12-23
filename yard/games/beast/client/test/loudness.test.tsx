// How loud a session of the game is, as the page mixes it (tools/audio/session.ts): title, a new run, the first fight, its
// reward, the map, a shop, a boss and the end, played once on the page and kept as the calls its sound was given
// (audio/session.json). 2026-12-23, as asked: "One loudness for all games: a whole session at -20 LUFS, give or take 1.5,
// its peak under -1 dB". What moves it is the master gain (client/audio.ts `mix`).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { LOUD, integrated, mix, moments, truePeak, type Session } from "../../../../tools/audio/session.ts";
import type { Settings, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { BEDS } from "../../audio/beds.ts";
import { BOSS_SLAM, SOUNDS, slam, struck, type BeastSound } from "../../audio/cues.ts";
import { audioOf } from "../audio.ts";

const PLAYED = JSON.parse(readFileSync(join(import.meta.dirname, "../../audio/session.json"), "utf8")) as Session & { readonly settings: Settings };

const AUDIO = audioOf(Object.fromEntries(BEDS.map((b) => [b.id, { files: [b.id] }])));

it("is as loud as every game's, and never over its peak", async () => {
  const mixed = await mix(AUDIO, PLAYED, PLAYED.settings);
  expect(Math.abs(integrated(mixed) - LOUD.session)).toBeLessThan(LOUD.within);
  expect(truePeak(mixed)).toBeLessThan(LOUD.peak);
});

// 2026-12-23, as asked: "What an act means decides how loud it is. The heaviest blow of a fight, a burst cage, the door that
// wins it ... stand on top; then every blow; then what is won; then the hand and its paper; a wind-up is under its blow." The
// till after a won fight and the win's own chime were as loud as the door that won it, a mark put on a thing as loud as the
// door's slam, and a hand dealt as loud as a scare. A blow's `force` is how much it takes (client/beats.tsx `blowForce`): 0.2 is
// a plain one, 1 the heaviest.
it("keeps its ladder: a burst cage and the doors, the heaviest scare, every scare, what is won and the marks, the hand, and a lunge under its blow", async () => {
  const WON: readonly BeastSound[] = ["fight.won", "cash.register", "cash.double", "coins.in", "cell.head", "card.gain", "card.better", "bar.snaps", "trophy.take", "dare.won"];
  const MARKS: readonly BeastSound[] = ["status.cornered", "status.star", "status.counted", "status.other", "thing.prized", "thing.found", "rot.comes", "rot.takes", "rot.gives", "dare.snaps"];
  const TOP: readonly BeastSound[] = ["door.burst", "door.boss"];
  const five = (sound: BeastSound): readonly SoundAsk[] => [0, 90, 180, 270, 360].map((after) => ({ sound, after }));
  const loud = await moments(AUDIO, {
    ...(Object.fromEntries(SOUNDS.map((sound) => [sound, [{ sound }]])) as unknown as Record<BeastSound, readonly SoundAsk[]>),
    "the heaviest scare": struck("fright.land", 1), "a plain scare": struck("fright.land", 0.2), "a plain blow on him": struck("hit.beast", 0.2), "a lunge for it": [{ sound: "thing.lunge", rate: 1.06, gain: -3.2 }],
    "a forfeit on him": [{ sound: "dare.forfeit", rate: 0.75 }],
    "the door on one": slam(0), "the door on five": slam(1), "the boss's door": BOSS_SLAM,
    "a hand dealt": [{ sound: "card.shuffle" }, ...five("card.draw")], "a hand put away": five("card.discard"),
  }, PLAYED.settings);
  const wrong: string[] = [];
  const over = (a: keyof typeof loud, b: keyof typeof loud, dB: number) => void (loud[a] - loud[b] >= dB || wrong.push(`${a} is ${(loud[a] - loud[b]).toFixed(1)} dB over ${b}, not ${dB}`));
  over("door.burst", "the heaviest scare", 1);
  for (const door of ["the door on five", "the boss's door"] as const) over(door, "the heaviest scare", 0);
  for (const id of SOUNDS) if (!TOP.includes(id)) over("the heaviest scare", id, 0);
  over("the heaviest scare", "a plain scare", 3);
  for (const id of [...WON, ...MARKS]) {
    over("a plain scare", id, 1.5);
    over("the door on one", id, 3);
  }
  for (const hand of ["a hand dealt", "a hand put away"] as const) {
    for (const id of WON) over(id, hand, 1.5);
    over("a plain blow on him", hand, 0.5);
  }
  over("a plain blow on him", "a lunge for it", 1);
  over("a forfeit on him", "dare.snaps", 1.5);
  // What he does into the lens for having won is under the win itself, and his video's pause and SKIP are under a plain blow.
  for (const id of ["won.rail", "won.jabs", "won.wipes", "won.lands"] as const) over("fight.won", id, 1.5);
  for (const id of ["turn.stops", "tape.skips"] as const) for (const plain of ["a plain scare", "a plain blow on him"] as const) over(plain, id, 1.5);
  // Who has no way of coming in of its own is no louder than those who have (it stood 4.5 dB over a moth).
  for (const id of SOUNDS.filter((x) => x.startsWith("enters."))) over(id, "thing.arrive", -4);
  expect(wrong).toEqual([]);
});
