// Beast's audio: the cue table against the engine and the cage's and the dare's own events, every sound reached, the
// mechanic's sounds told apart by ear, the beds by floor and by boss, and the credits made from them. The report's own rules
// (peaks, loudness, licences, hashes) are tools/audio/report.ts's, run by
// `pnpm audio:report --game beast`.

import { describe, expect, test } from "vitest";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { RATE, kWeight } from "../../../packages/client/tools/audio/loudness.ts";
import type { Beat, PageKind } from "../../../packages/shell/src/game.ts";
import { PAGE_KINDS } from "../../../packages/shell/src/page.ts";
import { engineEvents } from "../../../tools/audio/events.ts";
import { auditCues } from "../../../tools/audio/report.ts";
import { EVEN, takesApart } from "../../../tools/audio/takes.ts";
import { AT_THE_DOOR } from "../content/hard.ts";
import { CORNERED, COUNTED, STARSTRUCK, thingId } from "../content/keys.ts";
import type { DareEvent } from "../mechanics/dare/index.ts";
import { CAGE, CAGE_EVENTS, DARE } from "../mechanics/types.ts";
import type { SignKind } from "../mechanics/types.ts";
import { BEDS } from "./beds.ts";
import { AUDIO_CREDITS, EFFECTS_LINE, audioCredits } from "./credits.ts";
import type { BeastSound } from "./cues.ts";
import { AFTER_SOUND, BOSS_FIRST, BOSS_LUNGES, BOSS_SLAM, CAGE_SOUND, CARD_HORN, CARD_SOUND, COMES_SOUND, CUES, DARE_SOUND, fireThrown, LAST_ACT, PACK_BOSSES, SCRIPT_SOUND, SIGN_SOUND, SOUNDS, TURN_SOUND, WINDS_SOUND, FURNACE, beatSoundOf, bedFor, slam, soundOf, touchSound, BOSS_FALLS, HIS_FALLS } from "./cues.ts";
import { WON_SOUND } from "../client/last-door.ts";
import { FRY_COMES } from "./fry.ts";
import { SCPS_COMES } from "./scps.ts";
import { ENTERS_SOUND, KIND_ENTERS, KIND_LANDS, LANDS_SOUND } from "./kinds.ts";
import { PATCHES } from "./patches.ts";
import { audio } from "./table.ts";

const ev = (e: Record<string, unknown>): GameEvent => e as unknown as GameEvent;
const PLAYER = { unit: "player" };
const FOE = { unit: "enemy", uid: 1 };
const HERO = "hero";
const beat = beatSoundOf(HERO);
const DARE_EVENTS = Object.keys(DARE_SOUND) as DareEvent[];

/** One event for every branch of `soundOf`, and one of every kind the table gives a list. */
const EVENTS: readonly GameEvent[] = [
  ev({ e: "cardMoved", card: 1, from: "unseen", to: "hand", index: 0 }),
  ev({ e: "cardMoved", card: 1, from: "hand", to: "resolving", index: 0 }),
  ev({ e: "cardMoved", card: 1, from: "hand", to: "discard", index: 0 }),
  ev({ e: "cardMoved", card: 1, from: "resolving", to: "exhausted", index: 0 }),
  ev({ e: "hit", target: PLAYER, amount: 6, attack: true, absorbed: 0 }),
  ev({ e: "hit", target: PLAYER, amount: 6, attack: true, absorbed: 6 }),
  ev({ e: "hit", target: FOE, amount: 3, attack: false, absorbed: 0 }),
  ev({ e: "hp", unit: FOE, delta: -3, after: 5, cause: "bleeding" }),
  ev({ e: "hp", unit: PLAYER, delta: 3, after: 30, cause: "heal" }),
  ev({ e: "block", unit: PLAYER, delta: 5, after: 5 }),
  ...[CORNERED, STARSTRUCK, COUNTED, "vulnerable"].map((status) => ev({ e: "status", unit: FOE, status, delta: 1, after: 1 })),
  ...CAGE_EVENTS.map((k) => ev({ e: "mech", by: CAGE, ev: k, n: 1 })),
  ...DARE_EVENTS.map((k) => ev({ e: "mech", by: DARE, ev: k, n: 1 })),
  ev({ e: "arrived", enemy: 1, def: thingId("moth"), hp: 8, cast: null, from: null }),
  ev({ e: "arrived", enemy: 2, def: thingId("grey"), hp: 68, cast: null, from: null }),
  // SCP-3125's room: the star, and a limb out of it.
  ...["beast_a3_portal", "beast_a3_spider", "beast_a3_terminal"].map((def) => ev({ e: "arrived", enemy: 2, def, hp: 125, cast: null, from: null })),
  ev({ e: "arrived", enemy: 3, def: thingId("moth"), hp: 8, cast: null, from: AT_THE_DOOR.at }),
  ev({ e: "arrived", enemy: 4, def: "beast_a3_gate_two", hp: 90, cast: null, from: null }),
  ev({ e: "arrived", enemy: 6, def: "beast_a3_scp_3125", hp: 138, cast: null, from: null }),
  ev({ e: "defeated", enemy: 1, how: "killed", caged: true }),
  ev({ e: "runEnded", result: "won" }),
  ev({ e: "runEnded", result: "lost" }),
  ev({ e: "gold", delta: 9, after: 20 }),
  ev({ e: "gold", delta: -9, after: 11 }),
  ...Object.entries(CUES).flatMap(([kind, cue]) => (Array.isArray(cue) ? [ev({ e: kind })] : [])),
];

const TOUCHES = ["over", "press", "lift", "back", "refused"] as const;
const attack = (who: string): Beat => ({ beat: "attack", who, at: [], hits: 1, swing: "sweep", weight: "medium" });

// ---- what each sound measures as, for the tests that listen -------------------------------------------------------

/** The power spectrum of `x`, zero-padded to a power of two, by an in-place radix-2 FFT. */
function power(x: Float32Array): { readonly p: Float64Array; readonly hz: number } {
  let n = 1;
  while (n < x.length) n <<= 1;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  for (let i = 0; i < x.length; i++) re[i] = x[i]! * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (x.length - 1)));
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j]!, re[i]!];
      [im[i], im[j]] = [im[j]!, im[i]!];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len)
      for (let k = 0; k < len / 2; k++) {
        const wr = Math.cos(a * k);
        const wi = Math.sin(a * k);
        const xr = re[i + k + len / 2]! * wr - im[i + k + len / 2]! * wi;
        const xi = re[i + k + len / 2]! * wi + im[i + k + len / 2]! * wr;
        re[i + k + len / 2] = re[i + k]! - xr;
        im[i + k + len / 2] = im[i + k]! - xi;
        re[i + k] = re[i + k]! + xr;
        im[i + k] = im[i + k]! + xi;
      }
  }
  const p = new Float64Array(n / 2);
  for (let k = 0; k < n / 2; k++) p[k] = re[k]! ** 2 + im[k]! ** 2;
  return { p, hz: RATE / n };
}

/**
 * What an ear tells two short sounds apart by: brightness (the spectral centroid), length (the last 10 ms still within
 * 30 dB of the peak) and noisiness (the spectral flatness from 100 Hz to 8 kHz: a ring is near 0, a rasp near 1). Also
 * the share of the sound's energy above 88 Hz, the part a laptop's or a phone's speaker plays.
 */
function listen(x: Float32Array): { readonly centroid: number; readonly ms: number; readonly flatness: number; readonly above88: number } {
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  const block = RATE / 100;
  let last = 0;
  for (let i = 0; i < x.length; i += block) {
    let m = 0;
    for (let j = i; j < Math.min(x.length, i + block); j++) m = Math.max(m, Math.abs(x[j]!));
    if (m > peak * 10 ** (-30 / 20)) last = i + block;
  }
  const { p, hz } = power(x);
  let sum = 0;
  let moment = 0;
  let above = 0;
  let logs = 0;
  let mid = 0;
  let count = 0;
  for (let k = 1; k < p.length; k++) {
    const f = k * hz;
    sum += p[k]!;
    moment += p[k]! * f;
    if (f > 88) above += p[k]!;
    if (f > 100 && f < 8000) {
      logs += Math.log(p[k]! + 1e-20);
      mid += p[k]! + 1e-20;
      count++;
    }
  }
  return { centroid: moment / sum, ms: (last / RATE) * 1000, flatness: Math.exp(logs / count) / (mid / count), above88: above / sum };
}

const heard = new Map<string, ReturnType<typeof listen>>();
async function hear(id: BeastSound): Promise<ReturnType<typeof listen>> {
  const got = heard.get(id) ?? listen(await audio.render(id, 0));
  heard.set(id, got);
  return got;
}

/**
 * Two sounds an ear tells apart: half an octave apart in brightness, or one half as long again as the other, or one
 * three times as noisy.
 */
function apart(a: ReturnType<typeof listen>, b: ReturnType<typeof listen>): boolean {
  return Math.abs(Math.log2(a.centroid / b.centroid)) >= 0.5 || Math.max(a.ms, b.ms) / Math.max(10, Math.min(a.ms, b.ms)) >= 1.5 || Math.abs(Math.log10(a.flatness / b.flatness)) >= 0.5;
}

// -------------------------------------------------------------------------------------------------------------------

describe("the cue table", () => {
  test("every engine event kind has a cue, and every sound a cue names has a patch", () => {
    const lines = auditCues(audio, engineEvents());
    expect(lines.filter((l) => l.problems.length > 0)).toEqual([]);
    expect(Object.keys(PATCHES).sort()).toEqual([...SOUNDS].sort());
  });

  test("a listed cue is one sound, and it is what the kind plays", () => {
    for (const [kind, cue] of Object.entries(CUES)) {
      if (!Array.isArray(cue)) continue;
      expect(cue, kind).toHaveLength(1);
      expect(soundOf(ev({ e: kind })), kind).toBe(cue[0]);
    }
  });

  test("every patch is played by some event or beat: none is left over", () => {
    const played = new Set<BeastSound>();
    for (const e of EVENTS) {
      const s = soundOf(e);
      if (s !== null) played.add(s);
    }
    for (const { sound } of [...slam(1), ...BOSS_SLAM]) played.add(sound);
    for (const sound of Object.values(SIGN_SOUND)) played.add(sound);
    for (const { sound } of Object.values(TURN_SOUND)) played.add(sound);
    for (const b of [attack(HERO), attack("e1")]) {
      const s = beat(b);
      if (s !== null) played.add(s);
    }
    for (const what of TOUCHES) for (const kind of ["card", "control"] as const) played.add(touchSound(what, kind)!);
    // The machine's own No, and the tape before a boss (client/skin/no.ts, client/quiet.ts).
    for (const s of [touchSound("refused", "control", "tray-duck")!, "tape.long", "tape.short"] as const) played.add(s);
    // A lost run's tape on its way back, and as it halts (client/rewind.tsx).
    for (const s of ["tape.winds", "tape.halts"] as const) played.add(s);
    // These are the page's own (client/audio.ts `modelSound`).
    for (const s of ["card.over", "cage.rattle", "bars.shiver", "bars.rod", "price.counts", "bars.taken", "cell.sits", "lens.lands", "lens.knock", "fight.won"] as const) played.add(s);
    // In SCP-3125's room what goes is heard as it goes, and the Doorman's line with it; and so are its limbs' blow, how its second
    // fight opens, and Ruth as she sits down at the computer (client/beats.tsx), and what the page hears of the room itself (gives-way.tsx).
    for (const s of ["limb.gone", "limb.strikes", "field.shivers", "field.turns", "beast.mode", "ruth.sits", "screen.wakes", "place.gives", "screen.corner", "line.door", "thing.flees"] as const) played.add(s);
    // SCP-1471 as it comes nearer (client/audio.ts `stepHeard`).
    for (const s of ["follows.room", "follows.step", "follows.behind", "follows.message"] as const) played.add(s);
    // A card's own (client/beats.tsx `playBeats`, `hornOf`), and one that comes back to his hand.
    for (const s of [...Object.values(CARD_SOUND), ...Object.values(CARD_HORN).map((x) => x.horn)]) played.add(s.sound);
    // What goes down with a boss behind his last door (client/beats.tsx).
    for (const s of [...[...Object.values(BOSS_FALLS), ...Object.values(HIS_FALLS)].flatMap((x) => x.map(({ sound }) => sound))]) played.add(s);
    // The Doorman's blow with his furnace behind him (client/beats.tsx).
    for (const s of fireThrown(1, true)) played.add(s.sound);
    // What holds a prize looks into the box (client/beats.tsx).
    played.add("prize.opens");
    // SCP-2006 lets the sheet go before the blow it means.
    played.add("sheet.off");
    // A boss winding up, and the furnace as it opens (client/beats.tsx).
    for (const s of [...Object.values(WINDS_SOUND), FURNACE.opens]) played.add(s.sound);
    // SCP-939, which hunts by ear and is heard itself (client/beats.tsx).
    for (const s of ["hunts.listens", "hunts.leaps", "hunts.lands"] as const) played.add(s);
    // His horn is on the contact of his scare, and what a fight pays is heard behind the win (client/beats.tsx).
    for (const s of ["beast.honk", "cash.register", "cash.double", "coins.in"] as const) played.add(s);
    // What he does for having won, and SKIP over his video's last picture (client/last-door.ts, 2026-12-23).
    for (const own of Object.values(WON_SOUND)) if (own !== null) played.add(own.sound);
    played.add(touchSound("press", "control", "skipCard")!);
    // A forfeit as it lands on him, and a card SCP-106 gives back (client/beats.tsx).
    for (const s of ["dare.forfeit", "rot.gives"] as const) played.add(s);
    // A heavy blow's own tail, and Block as it gives way (client/beats.tsx).
    for (const s of ["blow.deep", "block.breaks", "floor.thud"] as const) played.add(s);
    // Each kind of thing as it comes for him (client/beats.tsx `comesAs`).
    for (const s of [...Object.values(COMES_SOUND), ...Object.values(FRY_COMES), ...Object.values(SCPS_COMES)]) played.add(s);
    // A boss's own, as he walks in and as he sets out for a blow (client/beats.tsx).
    for (const s of [...Object.values(BOSS_FIRST), ...Object.values(BOSS_LUNGES)]) played.add(s.sound);
    // As it walks in, by its kind or as anybody (client/beats.tsx `entersBeats`), and as its blow lands on him (`landsAs`).
    for (const s of [...Object.values(ENTERS_SOUND), "thing.arrive"] as const) played.add(s);
    for (const s of Object.values(LANDS_SOUND)) played.add(s);
    // The Grey Man under the lamps, and SCP-3125 as it unfolds (client/beats.tsx `roomComes`).
    for (const s of ["lamps.out", "lamps.contact", "fight.start", "thing.arrive.boss"] as const) played.add(s);
    // By their beats too, off a stop and at one (client/beats.tsx, client/stops.ts).
    for (const s of ["coins.out", "card.remove", "card.better", "trophy.take", "vend.coin", "vend.coil", "vend.drops", "chute.shuts", "read.line", "bar.peels", "bar.snaps", "locker.shuts", "locker.bars", "plan.walks", "plan.lands"] as const) played.add(s);
    // The lockers' locks, as their page comes (client/audio.ts `locksOpen`).
    played.add("locker.opens");
    for (const s of Object.values(SCRIPT_SOUND)) played.add(s);
    // The scene after the Doorman (client/after.tsx).
    for (const s of Object.values(AFTER_SOUND)) played.add(s);
    expect(SOUNDS.filter((s) => !played.has(s))).toEqual([]);
  });

  test("a silent kind plays nothing, and the cage's own arrival is heard through the engine's", () => {
    for (const [kind, cue] of Object.entries(CUES)) if (cue === "silent") expect(soundOf(ev({ e: kind })), kind).toBeNull();
    expect(soundOf(ev({ e: "mech", by: CAGE, ev: "arrived", n: 1 }))).toBeNull();
  });

  // The class of the second game's HV fault: its `soundOf` threw on an event of the game's own, and the shell played
  // nothing for that cue. A module's event added after the table, a module the table does not know, and a kind the
  // engine adds later each play nothing and throw nothing.
  test("an event the table does not know plays nothing and throws nothing", () => {
    expect(soundOf(ev({ e: "mech", by: CAGE, ev: "a new event", n: 1 }))).toBeNull();
    expect(soundOf(ev({ e: "mech", by: CAGE, ev: "toString", n: 1 }))).toBeNull();
    expect(soundOf(ev({ e: "mech", by: "another module", ev: "shut", n: 1 }))).toBeNull();
    expect(soundOf(ev({ e: "a kind not yet in the engine" }))).toBeNull();
  });
});

describe("the mechanic's own sounds", () => {
  test("a play's scare is his horn, a Fright lands as a jump, past its nerve as a string stab, and a caged thing rings the bell", () => {
    expect(beat(attack(HERO))).toBe("beast.leaps");
    expect(beat(attack("e2"))).toBe("thing.lunge");
    expect(beat({ beat: "pose", who: HERO, pose: "attack" })).toBeNull();
    // A sign is heard as what it is: winding up is no running (2026-12-23).
    const sign = (kind: SignKind) => soundOf(ev({ e: "mech", by: CAGE, ev: "sign", n: 1, about: { own: { foe: 1, kind, on: { thing: 1 } } } }));
    expect([sign("winds"), sign("slips")]).toEqual(["thing.winds", "thing.runs"]);
    // A Fright is heard by its beat, which knows whose blow it is (client/test/beats.test.tsx).
    expect(soundOf(ev({ e: "hp", unit: FOE, delta: -4, after: 4, cause: "bleeding" }))).toBeNull();
    expect(soundOf(ev({ e: "hp", unit: FOE, delta: 4, after: 8, cause: "heal" }))).toBeNull();
    expect(soundOf(ev({ e: "mech", by: CAGE, ev: "panicked", n: 2 }))).toBeNull();
    expect(soundOf(ev({ e: "defeated", enemy: 1, how: "killed", caged: true }))).toBe("cell.head");
  });

  test("every cage event and every dare event plays its own entry", () => {
    for (const k of CAGE_EVENTS) expect(soundOf(ev({ e: "mech", by: CAGE, ev: k, n: 1 })), k).toBe(CAGE_SOUND[k]);
    for (const k of DARE_EVENTS) expect(soundOf(ev({ e: "mech", by: DARE, ev: k, n: 1 })), k).toBe(DARE_SOUND[k]);
  });

  // Asked for 2026-12-22: the slam climbs in sound as it does in size.
  test("a door on more things is heard lower, longer and louder, and one on a single thing is the door alone", async () => {
    expect(slam(0).map((s) => s.sound)).toEqual(["door.shut"]);
    const heavy = async (force: number): Promise<number> => {
      let sum = 0;
      for (const s of slam(force)) for (const v of await audio.render(s.sound, 0)) sum += (v * 10 ** ((s.gain ?? 0) / 20)) ** 2 / (s.rate ?? 1);
      return 10 * Math.log10(sum);
    };
    const climbs = await Promise.all([0, 0.25, 0.5, 0.75, 1].map(heavy));
    for (const [i, x] of climbs.entries()) if (i > 0) expect(x - climbs[i - 1]!, `${climbs}`).toBeGreaterThan(0.8);
    const rates = [0, 0.25, 0.5, 0.75, 1].map((f) => slam(f)[0]!.rate!);
    expect([...rates].sort((a, b) => b - a)).toEqual(rates);
  });

  test("a boss comes in as a boss, by the pack's own and by any the client adds", () => {
    // One boss an act since A4 joined the three acts (ask A4-audio-bosses). A4 r3: Act 1's is the Grey Man (LN701), SCP-939 or SCP-2006,
    // Act 2's O5, SCP-1471 or SCP-3199, and Act 3's gate holds the Doorman in his two forms (LN696) and SCP-3125's part after him (LN697).
    expect([...PACK_BOSSES]).toEqual([thingId("grey"), "beast_scp_939", "beast_scp_2006", "beast_a2_director", "beast_a2_scp_1471", "beast_a2_scp_3199", "beast_a3_gate_one", "beast_a3_gate_two", "beast_a3_gate_chains", "beast_a3_gate_fire", "beast_a3_scp_3125"]);
    // His second form does not come in: he unlocks the cell he was shut in. And the Beast goes in to SCP-3125, whose own
    // sound is on the beat it unfolds on (client/beats.tsx).
    // The Grey Man is there already as the lamps come on, and is heard as they are (client/beats.tsx `roomComes`).
    // Of SCP-3199 only eggs come in during a fight, and each is heard as it is laid (`SIGN_SOUND`).
    const ownWay: Readonly<Record<string, BeastSound | null>> = { [thingId("grey")]: null, beast_a2_scp_3199: null, beast_a3_gate_two: "gate.unlocks", beast_a3_gate_chains: "gate.unlocks", beast_a3_gate_fire: "gate.unlocks", beast_a3_scp_3125: "room.takes" };
    for (const boss of PACK_BOSSES) expect(soundOf(ev({ e: "arrived", enemy: 2, def: boss, hp: 68, cast: null, from: null })), boss).toBe(ownWay[boss] === undefined ? "thing.arrive.boss" : ownWay[boss]);
    expect(soundOf(ev({ e: "arrived", enemy: 2, def: "another", hp: 68, cast: null, from: null }))).toBeNull();
    expect(soundOf(ev({ e: "arrived", enemy: 2, def: "another", hp: 68, cast: null, from: null }), new Set(["another"]))).toBe("thing.arrive.boss");
  });

  // The groups a player hears side by side, each sound in a group told apart from every other in it: the hand; a scare
  // card's play; the cage's bars and its door as a turn ends; the show's Hype and its trophies; a dare and what pays it;
  // a thing's turn on him; the rooms between fights, and what is done at a stop.
  const NEIGHBOURS: Readonly<Record<string, readonly BeastSound[]>> = {
    "the hand": ["card.draw", "card.play", "card.spent", "card.lift", "card.over", "card.back", "rot.comes", "rot.takes", "rot.gives", "ui.full", "ui.dud", "ui.press", "ui.over", "him.no"],
    "a card of its own": ["floor.thud", "nose.honk", "rope.creaks", "swap.pop", "card.play", "beast.leaps", "beast.honk", "fright.land", "thing.runs", "thing.winds", "bars.up", "bars.shiver", "show.popper", "show.confetti"],
    "a scare": ["floor.thud", "card.play", "beast.leaps", "beast.honk", "fright.land", "fright.panic", "thing.runs", "thing.flees", "thing.found", "thing.prized", "prize.opens", "megaphone.blast", "status.star"],
    "the cage and its door": ["cage.rattle", "bars.shiver", "bars.up", "bars.rod", "bars.down", "bars.taken", "bars.broken", "bars.cut", "chain.falls", "fall.locks", "fall.fire", "door.shut", "door.quake", "door.boss", "door.held", "door.burst", "door.locked", "door.opens", "gate.unlocks", "gate.changes", "line.door", "room.takes", "price.counts", "cell.sits", "cell.head", "thing.calms", "status.cornered"],
    "the furnace's turn": ["fire.opens", "fire.stoked", "fire.catches", "fire.throws", "door.latch", "card.discard", "hit.beast", "hit.blocked", "blow.deep", "thing.lunge", "fall.fire"],
    "a boss's fall": ["door.boss", "fall.photograph", "fall.ears", "fall.sheet", "fall.cameras", "film.off", "film.on", "fall.shell", "fall.locks", "fall.fire"],
    "the show": ["hype.up", "hype.spent", "show.power", "show.megaphone", "show.louder", "show.popper", "show.confetti", "crowd.wild", "show.bullhorn", "show.hush", "show.muffled", "ring.light", "coat.palms", "coat.opens"],
    "a dare": ["dare.drumroll", "dare.won", "dare.lost", "dare.snaps", "dare.forfeit", "card.remove", "bars.cut", "dare.mat", "cash.register", "cash.double", "coins.in", "fight.won", "cell.head"],
    "a thing's turn": ["prize.opens", "sheet.off", "thing.winds", "gate.winds", "switch.winds", "fire.stoked", "thing.lunge", "hit.beast", "hit.blocked", "block.breaks", "blow.deep", "block.up", "status.cornered", "status.counted", "fright.land"],
    "what comes for him": ["thing.lunge", "comes.paws", "comes.heap", "comes.stone", "comes.person", "comes.rug", "comes.legs", "hit.beast", "cage.rattle"],
    "who walks in": ["thing.arrive", "thing.arrive.boss", "door.opens", "fight.start", ...KIND_ENTERS],
    "what lands on him": ["floor.thud", "hit.beast", "hit.blocked", "block.breaks", "blow.deep", ...KIND_LANDS],
    "SCP-1471's fight": ["follows.room", "follows.step", "follows.behind", "follows.strikes", "follows.message", "card.play", "card.draw", "beast.honk", "fright.land", "hit.beast", "hit.blocked", "blow.deep", "block.up"],
    "SCP-939's fight": ["hunts.listens", "hunts.leaps", "hunts.lands", "card.play", "card.draw", "beast.honk", "fright.land", "fright.panic", "thing.runs", "hit.beast", "hit.blocked", "blow.deep", "block.up"],
    "SCP-3125's room": ["limb.comes", "limb.strikes", "limb.gone", "place.gives", "field.turns", "beast.mode", "ruth.comes", "ruth.sits", "screen.wakes", "fright.panic", "door.shut"],
    "between fights": ["card.gain", "card.remove", "card.better", "trophy.take", "coins.in", "coins.out", "heal", "day.chalk", "act.up"],
    "a stop": ["vend.coin", "vend.coil", "vend.drops", "chute.shuts", "read.line", "bar.peels", "bar.snaps", "locker.opens", "locker.shuts", "locker.bars", "card.gain", "card.remove", "trophy.take", "ui.press", "vend.back"],
    "the turns of a page": ["turn.swing", "turn.shutter", "turn.lights", "turn.opens", "turn.falls", "turn.shuts", "turn.stops", "day.chalk", "door.locked"],
    "a fight won, into the lens": ["fight.won", "won.rail", "won.jabs", "won.wipes", "won.lands", "turn.stops", "cash.register", "coins.in"],
    "his video's end screen": ["turn.stops", "cash.register", "coins.in", "card.over", "ui.over", "card.gain", "tape.skips", "turn.swing"],
    "the lamps of the block": ["lamps.out", "lamps.contact"],
    // One of his tapes: the other is the same tape run shorter, and no fight has both.
    "a lost run's end": ["run.lost", "tape.winds", "tape.halts", "ui.press", "turn.opens"],
    "the quiet before a boss": ["fight.start", "tape.long", "thing.arrive.boss"],
  };
  for (const [group, ids] of Object.entries(NEIGHBOURS))
    test(`each sound of ${group} differs from its neighbours by ear`, async () => {
      const alike: string[] = [];
      for (let i = 0; i < ids.length; i++)
        for (let j = i + 1; j < ids.length; j++) if (!apart(await hear(ids[i]!), await hear(ids[j]!))) alike.push(`${ids[i]} ~ ${ids[j]}`);
      expect(alike).toEqual([]);
    });

  // Asked for 2026-12-23: who hits him is heard under how hard, a kind's landing some 8 dB under the blow, and no kind comes louder than its blow lands.
  test("a kind's landing lies some 8 dB under the blow, and its coming never stands over it, softest as it walks in", async () => {
    const loudest = async (id: BeastSound): Promise<number> => {
      let sum = 0;
      for (let v = 0; v < 3; v++) {
        const x = kWeight(await audio.render(id, v)), w = RATE / 10;
        let run = 0, best = 0;
        for (let i = 0; i < x.length; i++) best = Math.max(best, (run += x[i]! ** 2 - (i < w ? 0 : x[i - w]! ** 2)));
        sum += 10 * Math.log10(best);
      }
      return sum / 3;
    };
    const blow = await loudest("hit.beast"), over: string[] = [];
    for (const id of KIND_LANDS) if (Math.abs((await loudest(id)) - blow + 8.5) > 2) over.push(`${id} ${(await loudest(id)) - blow}`);
    for (const id of Object.values(COMES_SOUND)) if ((await loudest(id)) - blow > -2) over.push(`${id} ${(await loudest(id)) - blow}`);
    for (const id of KIND_ENTERS) if ((await loudest(id)) - blow > -6) over.push(`${id} ${(await loudest(id)) - blow}`);
    expect(over).toEqual([]);
  });

  // Regression (2026-12-23): of a blow he blocks one take in three was 4.6 dB softer than its brothers.
  test("the takes of a sound are as loud as each other", async () => {
    const uneven: string[] = [];
    for (const id of SOUNDS) if ((await takesApart(id, PATCHES[id])) > EVEN) uneven.push(id);
    expect(uneven, "node tools/audio/takes.ts --game beast").toEqual([]);
  });

  test("every sound carries above the bass a small speaker cannot play: a third of its energy over 88 Hz", async () => {
    const lost: string[] = [];
    for (const id of SOUNDS) if ((await hear(id)).above88 < 1 / 3) lost.push(id);
    expect(lost).toEqual([]);
  });
});

describe("the beds", () => {
  const ACTS = [1, 2, 3] as const;
  const RUN_PAGES: readonly PageKind[] = ["run", "fight", "reward", "service"];

  test("each floor has its own bed on every page of the run, the bosses theirs, and the last fight the gate's", () => {
    const byAct = ACTS.map((act) => new Set(RUN_PAGES.map((page) => bedFor(page, { act, boss: false }))));
    expect(byAct.map((s) => [...s])).toEqual([["deep-cells"], ["offices"], ["yard"]]);
    expect(ACTS.map((act) => bedFor("fight", { act, boss: true }))).toEqual(["boss", "boss", "gate"]);
    expect(LAST_ACT).toBe(3);
  });

  test("his cell plays on the title, a new run and a rest; the ending on the ending", () => {
    for (const page of ["title", "newRun", "rest"] as const) for (const act of [null, 1, 3]) expect(bedFor(page, { act, boss: false })).toBe("cell");
    expect(bedFor("ending", { act: 3, boss: false })).toBe("ending");
  });

  test("every page a run reaches has a bed, and every bed plays somewhere", () => {
    const ids = new Set(BEDS.map((b) => b.id));
    const named = PAGE_KINDS.flatMap((page) => [null, ...ACTS].flatMap((act) => [false, true].map((boss) => bedFor(page, { act, boss }))));
    expect(named.filter((id) => !ids.has(id))).toEqual([]);
    expect([...ids].filter((id) => !named.includes(id))).toEqual([]);
  });

  test("every bed is CC0 with its page, the file the page lists, a pinned hash and its length", () => {
    expect(new Set(BEDS.map((b) => b.id)).size).toBe(BEDS.length);
    expect(new Set(BEDS.map((b) => b.file)).size).toBe(BEDS.length);
    for (const b of BEDS) {
      expect(b.licence, b.id).toBe("CC0");
      expect(b.evidence, b.id).toBe(b.page.page);
      expect(b.source, b.id).toBe(b.page.file);
      expect(b.evidence, b.id).toMatch(/^https:\/\/opengameart\.org\/content\/[\w-]+$/);
      expect(b.sha256, b.id).toMatch(/^[0-9a-f]{64}$/);
      expect(b.seconds, b.id).toBeGreaterThan(30);
    }
  });
});

describe("the credits", () => {
  test("are made from the beds: every bed's title, author and licence, with the page that states the licence", () => {
    const music = AUDIO_CREDITS.find((p) => p.title === "Music")!.lines;
    for (const b of BEDS) expect(music.find((c) => c.page === b.evidence)?.line, b.id).toBe(`"${b.title}" by ${b.author}. It is given to the public domain under CC0.`);
    expect(AUDIO_CREDITS.find((p) => p.title === "Sound effects")!.lines).toEqual([{ line: EFFECTS_LINE, page: null }]);
    const changed = audioCredits([{ ...BEDS[0]!, title: "A New Title" }]);
    expect(changed[0]!.lines.some((c) => c.line.startsWith('"A New Title" by'))).toBe(true);
  });

  // The first game's build wrote the day's date into its credits and its audio manifest on every run, so its tree was
  // never clean after a build (the G5 brief's trap). Beast's credits are made in memory from the beds and carry none.
  test("carry no date, so making them twice gives the same words", () => {
    const text = AUDIO_CREDITS.flatMap((p) => p.lines.map((c) => `${c.line} ${c.page ?? ""}`)).join("\n");
    expect(text).not.toMatch(/\b\d{4}-\d{2}-\d{2}\b|\b(19|20)\d{2}\b/);
    expect(audioCredits(BEDS)).toEqual(AUDIO_CREDITS);
  });
});
