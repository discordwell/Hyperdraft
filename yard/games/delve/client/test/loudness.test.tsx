// How loud a session of the game is, as the page mixes it (tools/audio/session.ts): title, a new run, the first fight, its
// reward, the map, a shop, a boss and the end, played once on the page and kept as the calls its sound was given
// (audio/session.json). 2026-12-23, as asked: "One loudness for all games: a whole session at -20 LUFS, give or take 1.5,
// its peak under -1 dB". What moves it is the master gain (client/audio.ts `mix`).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { LOUD, integrated, loudest, mix, moments, truePeak, type Call, type Session } from "../../../../tools/audio/session.ts";
import type { Beat, Settings, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { BEDS } from "../../audio/beds.ts";
import { SOUNDS, type DelveSound } from "../../audio/cues.ts";
import { game } from "../../content/index.ts";
import { COURSE } from "../../mechanics/types.ts";
import { audioOf } from "../audio.ts";
import { laidDown } from "../beats.tsx";
import { heard, type Heard } from "../blow-sounds.ts";
import { BOSS_FALLS, DIGS_IN, GEODE_FILLS } from "../foe-looks.ts";
import { GOLD_GILDS, GOLD_PATCHED } from "../gold-moves.ts";
import { HOUSE_LIFTS } from "../house-moves.ts";
import type { DelveEvent } from "../shape.tsx";
import { knocks, takeBeds } from "../skin/quiet.ts";
import { KNOCK } from "../skin/title.ts";

const PLAYED = JSON.parse(readFileSync(join(import.meta.dirname, "../../audio/session.json"), "utf8")) as Session & { readonly settings: Settings };

const BOSSES = Object.entries(game.content.enemies).filter(([, e]) => e.role === "boss").map(([id]) => id);
const AUDIO = audioOf(Object.fromEntries(BEDS.map((b) => [b.id, { files: [b.id] }])));

it("is as loud as every game's, and never over its peak", async () => {
  const mixed = await mix(AUDIO, PLAYED, PLAYED.settings);
  expect(Math.abs(integrated(mixed) - LOUD.session)).toBeLessThan(LOUD.within);
  expect(truePeak(mixed)).toBeLessThan(LOUD.peak);
});

// 2026-12-23, as asked: "What an act means decides how loud it is. The heaviest blow of a fight ... and a boss's fall stand on
// top; then every blow; then what is won; then the hand and its paper; a wind-up is under its blow." A hand dealt was as
// loud as the heaviest blow, and the chime of a fight won louder. A blow of 9 is a plain one; a smaller one is softer than
// what is won, since a blow is heard by how much it takes.
it("keeps its ladder: the heaviest blow, a heavy one, what is won, a plain blow, the hand, and a wind-up under its blow", async () => {
  /** What stands over the blows because a run has it once or twice. */
  const GREAT: readonly DelveSound[] = ["run.won", "run.lost", "act.deeper", "foe.arrive.boss", "course.toppled", "king.under"];
  const WON: readonly DelveSound[] = ["fight.won", "keepsake.take", "keepsake.wake", "kit.take", "card.gain", "forge.raise"];
  const at: Heard = { event: null, foe: () => "delve_wolf", lands: "edge", after: 0, run: null, walled: false, off: false };
  const blow = (who: "hero" | "foe:1", amount: number) => heard([{ beat: "hit", who, amount, blocked: false, by: "medium" }], at);
  const block = (step: number, last = false) => heard([{ beat: "hold", ms: 0 }], { ...at, event: { e: "mech", by: COURSE, ev: "fired", n: 1 } as unknown as DelveEvent, run: { step, last } });
  const five = (sound: DelveSound): readonly SoundAsk[] => [0, 90, 180, 270, 360].map((after) => ({ sound, after }));
  const asked = (beats: readonly Beat[]): readonly SoundAsk[] => beats.flatMap((b) => (b.beat === "sound" ? [b as SoundAsk] : []));
  const loud = await moments(AUDIO, {
    ...(Object.fromEntries(SOUNDS.map((sound) => [sound, [{ sound }]])) as unknown as Record<DelveSound, readonly SoundAsk[]>),
    "hers of 30": blow("foe:1", 30), "his of 30": blow("hero", 30), "hers of 15": blow("foe:1", 15), "his of 15": blow("hero", 15), "hers of 9": blow("foe:1", 9), "his of 9": blow("hero", 9),
    "block 1": block(0), "block 2": block(1), "block 4": block(3), "block 7": block(6), "last of 3": block(2, true), "last of 8": block(7, true),
    "a hand dealt": [{ sound: "card.shuffle" }, ...five("card.draw")], "a hand put away": five("card.discard"),
    "one block wide": asked(laidDown(1, 0)), "two wide": asked(laidDown(2, 0)), "three wide": asked(laidDown(3, 0)),
  }, PLAYED.settings);
  const wrong: string[] = [];
  const over = (a: keyof typeof loud, b: keyof typeof loud, dB: number) => void (loud[a] - loud[b] >= dB || wrong.push(`${a} is ${(loud[a] - loud[b]).toFixed(1)} dB over ${b}, not ${dB}`));
  for (const id of SOUNDS) if (!GREAT.includes(id)) over("his of 30", id, 0);
  over("his of 30", "last of 8", -0.5);
  for (const heavy of ["hers of 15", "his of 15"] as const) for (const id of WON) over(heavy, id, 1.5);
  for (const hand of ["a hand dealt", "a hand put away"] as const) {
    for (const id of WON) over(id, hand, 2);
    for (const plain of ["hers of 9", "his of 9"] as const) over(plain, hand, 1.5);
  }
  for (const id of ["swing.pick", "swing.throw", "swing.light"] as const) over("hers of 9", id, 1);
  for (const id of ["wind.snarl", "wind.arm", "wind.stone", "wind.shell"] as const) over("his of 9", id, 1);
  over("his of 15", "wind.boss", 1);
  // However many blocks a card is laid on, it is under a plain blow.
  for (const plain of ["hers of 9", "his of 9"] as const) for (const laid of ["one block wide", "two wide", "three wide"] as const) over(plain, laid, 0.5);
  // 2026-12-23, as asked of what lives at a stall: "under everything else".
  for (const id of ["stall.sways", "stall.cloth", "dog.tag", "dog.tail"] as const) for (const hers of ["stall.lift", "stall.coin", "stall.slot"] as const) over(hers, id, 0);
  // Her work: each block over the one before it, the last the fullest, and none as soft as a card drawn.
  over("block 2", "block 1", 0);
  for (const [a, b] of [["block 4", "block 2"], ["block 7", "block 4"], ["last of 3", "block 2"], ["last of 8", "block 7"], ["last of 8", "last of 3"], ["block 1", "card.draw"]] as const) over(a, b, 0.5);
  expect(wrong).toEqual([]);
});

// 2026-12-24, as asked: "The blast is the loudest of the fight".
it("hears the Gas Toad's blast over every blow of its fight and every block of hers, and its breath under the blow it is", async () => {
  const at: Heard = { event: null, foe: () => "delve_toad", lands: "edge", after: 0, run: null, walled: false, off: false };
  const blow = (who: "hero" | "foe:1", amount: number) => heard([{ beat: "hit", who, amount, blocked: false, by: "heavy" }], at);
  const mech = (ev: string, about: object = {}) => ({ e: "mech", by: COURSE, ev, n: 1, about }) as unknown as DelveEvent;
  const does = (kind: string) => heard([], { ...at, event: mech("sign", { own: { foe: 1, kind, on: { foe: 1 } } }) });
  const sounds = { blast: does("sparks"), itself: does("blows"), spreads: does("spreads"), burns: does("burns"), breath: heard([{ beat: "attack", who: "foe:1", at: ["hero"], hits: 1, swing: "blow", weight: "heavy" }], { ...at, breathes: true }) };
  const loud = await moments(AUDIO, { ...sounds, "his of 60": blow("hero", 60), "hers of 100": blow("foe:1", 100), "his of 16": blow("hero", 16), "last of 8": heard([], { ...at, event: mech("fired"), run: { step: 7, last: true } }) }, PLAYED.settings);
  for (const blast of [loud.blast, loud.itself]) for (const other of [loud["his of 60"], loud["hers of 100"], loud["last of 8"], loud.breath]) expect(blast - other).toBeGreaterThan(2);
  expect(loud["his of 16"] - loud.breath).toBeGreaterThan(1);
  for (const small of [loud.spreads, loud.burns]) expect(loud.breath - small).toBeGreaterThan(3);
});

// 2026-12-24, as asked: a boss's fall "stands level with that boss's loudest blow or a little over it, never more than 2 dB
// over: it ends a fight, it does not frighten". The Gas Toad's was 4 dB under its own blows, the King's and the Mason's 3. The
// loudest any of them strikes comes through her wall and breaks the block under it.
it("lets every boss fall as loud as the loudest blow of a boss, and no more than 2 dB over it", async () => {
  const at = (foe: string): Heard => ({ event: null, foe: () => foe, lands: "edge", after: 0, run: null, walled: false, off: false });
  const falls = Object.fromEntries(BOSSES.map((id) => [id, heard([{ beat: "own", move: BOSS_FALLS, who: "foe:1", ms: 0 }], at(id))]));
  const hit = { e: "hit", taken: 30 } as unknown as DelveEvent, lands = 460;
  const blow = [
    ...heard([{ beat: "attack", who: "foe:1", at: ["hero"], hits: 1, swing: "blow", weight: "boss" }], at("delve_maren")),
    ...[...heard([{ beat: "hit", who: "hero", amount: 30, blocked: false, by: "boss" }], { ...at("delve_maren"), event: hit }), { sound: "course.broke" } as const].map((a) => ({ ...a, after: lands })),
  ];
  const loud = await moments(AUDIO, { ...falls, blow } as Record<string, readonly SoundAsk[]>, PLAYED.settings);
  for (const id of BOSSES) {
    expect(loud[id]! - loud["blow"]!, id).toBeGreaterThan(-1.5);
    expect(loud[id]! - loud["blow"]!, id).toBeLessThan(2);
    expect(loud[id]!, id).toBeLessThan(-12);
  }
});

// Regression (every boss's blows measured, 2026-12-24): a boss wound up for a blow of 3 as loud as for one of 30, in the same
// low band, so his small blows were not heard for it.
it("winds a boss up under his blow, however small that is", async () => {
  const at: Heard = { event: null, foe: () => "delve_badger", lands: "edge", after: 0, run: null, walled: false, off: false }, sizes = [3, 6, 9, 15, 30];
  const winds = (foe: string, n: number) => heard([{ beat: "attack", who: "foe:1", at: ["hero"], hits: 1, swing: "bite", weight: "boss" }], { ...at, foe: () => foe, comes: n });
  const loud = await moments(AUDIO, Object.fromEntries(sizes.flatMap((n) => [
    [`blow ${n}`, heard([{ beat: "hit", who: "hero", amount: n, blocked: false, by: "boss" }], at)], [`wind ${n}`, winds("delve_badger", n)], [`hiss ${n}`, winds("delve_adder", n)],
  ])) as Record<string, readonly SoundAsk[]>, PLAYED.settings);
  for (const n of sizes) for (const by of ["wind", "hiss"]) expect(loud[`blow ${n}`]! - loud[`${by} ${n}`]!, `${by} ${n}`).toBeGreaterThan(2);
});

// 2026-12-24, as asked of what a boss does quietly: "up to a card laid, no louder". They were 2 to 7 dB under it, and not heard.
it("hears a boss's quiet acts as loud as a card laid", async () => {
  const at = (foe: string, event: Heard["event"] = null): Heard => ({ event, foe: () => foe, lands: "edge", after: 0, run: null, walled: false, off: false });
  const does = (foe: string, move: string, ms: number) => heard([{ beat: "own", move, who: "foe:1", ms }], at(foe));
  const loosens = { e: "mech", by: COURSE, ev: "sign", n: 1, about: { own: { foe: 1, kind: "loosens", on: { foe: 1 } } } } as unknown as DelveEvent;
  const quiet = {
    "the Badger digs in": does("delve_badger", DIGS_IN, 820), "a stone is loosened": heard([], at("delve_maren", loosens)), "the house lifts a foot": does("delve_kinghouse", HOUSE_LIFTS, 300),
    "the Geode fills": does("delve_geode", GEODE_FILLS, 260), "gold is hung on": does("delve_kinggold", GOLD_GILDS, 350), "all of it again": does("delve_kinggold", GOLD_PATCHED, 700),
  };
  const loud = await moments(AUDIO, { ...quiet, laid: laidDown(1, 0) } as Record<string, readonly SoundAsk[]>, PLAYED.settings);
  const over = Object.keys(quiet).map((id) => loud[id]! - loud["laid"]!);
  expect(Math.min(...over), `${over}`).toBeGreaterThan(-1.5);
  expect(Math.max(...over), `${over}`).toBeLessThan(0.5);
});

// 2026-12-23, as asked of the knock on the title, which was hardly heard: "at least 6 dB over the title's bed in the eighth of a
// second it falls in, the first knock and the ones after it, and if that needs the bed to step back for a moment, let it".
it("lets the knock on the title be heard: 6 dB over the music it falls on, which steps back under it and comes again", async () => {
  // The harp's loudest strokes stand so far over the level its bed is built at: one eighth of a second in thirty is louder (its
  // built file, measured; the bed here is a stand-in that never swells).
  const STROKES = 6;
  const AT = 4000, cue = { snap: false, replay: -1, seq: -1 }, blows: SoundAsk[] = [], bed: Call[] = [[0, "setBeds", ["home"]]];
  takeBeds({ end: () => {}, again: () => {}, sink: (dB, after = 0) => void bed.push([AT, "giveWay", dB, after]), play: (a) => {
    blows.push(a);
    bed.push([AT, "giveWay", a.dip ?? 0, a.after ?? 0]);
  } });
  knocks(KNOCK.blows.map((ms) => ms + KNOCK.ahead));
  const ms = AT + 4000;
  const [alone, under] = [await mix(AUDIO, { ms, calls: blows.map((a): Call => [AT, "ask", a, cue, 0, 1, 0]) }, PLAYED.settings), await mix(AUDIO, { ms, calls: bed }, PLAYED.settings)];
  const at = (x: typeof alone, from: number, long = 125) => loudest(x.map((c) => c.slice(Math.round(from * 48), Math.round((from + long) * 48))));
  expect(blows).toHaveLength(KNOCK.blows.length);
  for (const { after } of blows) expect(at(alone, AT + after!) - at(under, AT + after!) - STROKES).toBeGreaterThan(6);
  // The music is back within a second and a half of the last, and was never gone.
  const before = at(under, AT - 500), last = AT + blows.at(-1)!.after!;
  expect(before - at(under, last + 1500)).toBeLessThan(1);
  expect(before - at(under, last)).toBeLessThan(13);
});
