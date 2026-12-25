// How loud a session of the game is, as the page mixes it (tools/audio/session.ts): title, a new run, the first fight, its
// reward, the map, a shop, a boss and the end, played once on the page and kept as the calls its sound was given
// (audio/session.json). 2026-12-23, as asked: "One loudness for all games: a whole session at -20 LUFS, give or take 1.5,
// its peak under -1 dB". What moves it is the master gain (client/audio.ts `mix`).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { LOUD, integrated, mix, moments, truePeak, type Session } from "../../../../tools/audio/session.ts";
import type { Settings, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { ACT_LEAD } from "../../../../packages/shell/src/stage/weight.ts";
import { BEDS } from "../../audio/beds.ts";
import { BOSS_FALLS, BOSS_LUNGES, BOSS_SLAM, EGG, FOLLOWS_STRIKES, HIS_FALLS, HIS_SLAM, SOUNDS, bossLunge, follows, slam, struck, type BeastSound } from "../../audio/cues.ts";
import { FAR, STRIKE } from "../../mechanics/cage/foes/scp_1471.ts";
import { audioOf } from "../audio.ts";
import { blowForce } from "../beats.tsx";
import { FOE_LEAD } from "../skin/foe-acts.ts";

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
  // Those the ladder names, and whoever comes in; every sound of the game costs half a minute.
  const NAMED = [...new Set<BeastSound>([...TOP, ...WON, ...MARKS, ...SOUNDS.filter((x) => /^(enters|won|turn|tape|door|hit|thing)\./.test(x))])];
  const loud = await moments(AUDIO, {
    ...(Object.fromEntries(NAMED.map((sound) => [sound, [{ sound }]])) as unknown as Record<BeastSound, readonly SoundAsk[]>),
    "the heaviest scare": struck("fright.land", 1), "a plain scare": struck("fright.land", 0.2), "a plain blow on him": struck("hit.beast", 0.2), "a lunge for it": [{ sound: "thing.lunge", rate: 1.06, gain: -3.2 }],
    "a forfeit on him": [{ sound: "dare.forfeit", rate: 0.75 }],
    "the door on one": slam(0), "the door on five": slam(1), "the boss's door": BOSS_SLAM,
    "a hand dealt": [{ sound: "card.shuffle" }, ...five("card.draw")], "a hand put away": five("card.discard"),
  }, PLAYED.settings);
  const wrong: string[] = [];
  const over = (a: keyof typeof loud, b: keyof typeof loud, dB: number) => void (loud[a] - loud[b] >= dB || wrong.push(`${a} is ${(loud[a] - loud[b]).toFixed(1)} dB over ${b}, not ${dB}`));
  over("door.burst", "the heaviest scare", 1);
  for (const door of ["the door on five", "the boss's door"] as const) over(door, "the heaviest scare", 0);
  for (const id of NAMED) if (!TOP.includes(id)) over("the heaviest scare", id, 0);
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

// 2026-12-24, as asked: the door that shuts the Doorman in for good is "the loudest ... of all", and what goes down with him is
// heard "under the door's slam and never over it".
it("has the Doorman's last door the loudest of all, and what he fought by under it", async () => {
  const loud = await moments(AUDIO, { "his door": HIS_SLAM, "the boss's door": BOSS_SLAM, "door.burst": [{ sound: "door.burst" }], ...HIS_FALLS }, PLAYED.settings);
  expect(loud["his door"]! - Math.max(loud["the boss's door"]!, loud["door.burst"]!), JSON.stringify(loud)).toBeGreaterThan(0.5);
  for (const way of ["chains", "fire"] as const) expect(loud["his door"]! - loud[way]!, `${way} ${JSON.stringify(loud)}`).toBeGreaterThan(4);
});

// 2026-12-24, as asked: what each act's boss is made of goes down with it "under the door's slam and never over it", and is
// heard. SCP-1471 does not go down: his camera clicks off and on, "nothing louder than what is there".
it("has every boss's own fall under the door that shuts it in, and none of them lost beneath it", async () => {
  const falls = Object.values(BOSS_FALLS).flat();
  const loud = await moments(AUDIO, { door: BOSS_SLAM, "the door on one": slam(0), ...Object.fromEntries(falls.map(({ sound }) => [sound, [{ sound }]])) } as Record<string, readonly SoundAsk[]>, PLAYED.settings);
  for (const { sound, as } of falls) {
    const under = loud["door"]! - loud[sound]!, says = `${sound} ${JSON.stringify(loud)}`;
    expect(under, says).toBeGreaterThan(as === "down" ? 4 : 11);
    expect(under, says).toBeLessThan(as === "down" ? 11 : 20);
    expect(loud["the door on one"]! - loud[sound]!, says).toBeGreaterThan(1.5);
  }
});

// 2026-12-24, as asked: SCP-1471's steps are "heard nearer and drier", its blow is "its heaviest".
it("brings SCP-1471 nearer with every step, the foot over the room it stands in, and its blow is the heaviest of all it does", async () => {
  const steps = Array.from({ length: FAR - 1 }, (_x, k) => FAR - 1 - k), force = blowForce(STRIKE);
  const blow = (comes: SoundAsk): readonly SoundAsk[] => [comes, ...struck("hit.beast", force).map((x) => ({ ...x, after: FOE_LEAD }))];
  const of = (n: number, sound: BeastSound) => follows(n).filter((x) => x.sound === sound);
  const loud = await moments(AUDIO, {
    ...Object.fromEntries(steps.flatMap((n) => [[`${n}`, follows(n)], ...(n === 1 ? [] : [[`room ${n}`, of(n, "follows.room")], [`foot ${n}`, of(n, "follows.step")]])])),
    blow: blow(FOLLOWS_STRIKES), "another's": blow({ sound: "thing.lunge", rate: 1.12 - 0.3 * force, gain: 4 * (force - 1) }), "a plain blow": struck("hit.beast", 0.2),
  } as Record<string, readonly SoundAsk[]>, PLAYED.settings);
  const climbs = steps.slice(1).map((n) => loud[`${n}`]! - loud[`${n + 1}`]!), dry = steps.slice(0, -1).map((n) => loud[`foot ${n}`]! - loud[`room ${n}`]!);
  expect(Math.min(...climbs), `${climbs}`).toBeGreaterThan(0.8);
  expect(dry.every((x, i) => i === 0 || x > dry[i - 1]! + 1), `${dry}`).toBe(true);
  expect(loud["1"]!).toBeLessThan(loud["a plain blow"]! + 1);
  expect(loud["blow"]! - loud["another's"]!).toBeGreaterThan(1.5);
});

// 2026-12-24, as asked of every boss who had only the common lunge: "each body's own sound before the common one". A
// wind-up stays under its blow, whatever that takes.
it("sets each boss out for a blow with a sound of his own, under the blow it is for", async () => {
  const bosses = Object.keys(BOSS_LUNGES), forces = [0.2, 1];
  const lands = struck("hit.beast", 1).map((x) => ({ ...x, after: ACT_LEAD.boss }));
  const loud = await moments(AUDIO, Object.fromEntries([
    ...forces.flatMap((f) => [[`blow ${f}`, struck("hit.beast", f)], ...bosses.map((id) => [`${id} ${f}`, bossLunge(id, f)!])]),
    ...bosses.map((id) => [`${id} whole`, [...bossLunge(id, 1)!, ...lands]]),
  ]) as Record<string, readonly SoundAsk[]>, PLAYED.settings);
  for (const f of forces) for (const id of bosses) expect(loud[`blow ${f}`]! - loud[`${id} ${f}`]!, `${id} ${f}`).toBeGreaterThan(1);
  // As asked with it: "no blow is louder than -12", its wind-up and its landing together.
  for (const id of bosses) expect(loud[`${id} whole`]!, `${id} whole`).toBeLessThan(-12);
  // The Doorman is one man in his four forms.
  expect(new Set(bosses.map((id) => BOSS_LUNGES[id]!.sound)).size).toBe(bosses.filter((id) => !id.includes("_gate_")).length + 1);
});

// 2026-12-24, as asked: an egg of SCP-3199 has the sound of an egg, and is no louder than the peck of what comes out of it.
it("hears SCP-3199's egg laid and opened, over a card drawn and under a plain blow", async () => {
  const loud = await moments(AUDIO, { ...EGG, "a card drawn": [{ sound: "card.draw" }], "a plain blow": struck("hit.beast", 0.2) }, PLAYED.settings);
  for (const id of ["lays", "hatches"] as const) {
    expect(loud[id] - loud["a card drawn"], id).toBeGreaterThan(1);
    expect(loud["a plain blow"] - loud[id], id).toBeGreaterThan(0);
  }
});

// 2026-12-24, as asked: SCP-939 "must be heard itself", and "the Loud card that brings it down is louder than all three".
it("has SCP-939 heard over his hand, its leap the loudest of what it does, and any scare of his over all of it", async () => {
  const loud = await moments(AUDIO, {
    listens: [{ sound: "hunts.listens" }], leaps: [{ sound: "hunts.leaps" }], lands: [{ sound: "hunts.lands" }],
    "a card drawn": [{ sound: "card.draw" }], "a plain scare": struck("fright.land", 0.2), "a plain bite": struck("hit.beast", 0.2),
  }, PLAYED.settings);
  for (const id of ["listens", "leaps", "lands"] as const) {
    expect(loud["a plain scare"] - loud[id], id).toBeGreaterThan(1.5);
    expect(loud["a plain bite"] - loud[id], id).toBeGreaterThan(1);
    expect(loud[id] - loud["a card drawn"], id).toBeGreaterThan(0);
    expect(loud["leaps"] - loud[id], id).toBeGreaterThanOrEqual(0);
  }
});
