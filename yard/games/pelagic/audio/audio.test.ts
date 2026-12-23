// Pelagic's sound: every event of the fall and of the engine is heard or silent on purpose, every sound can be heard and
// draws, a long chain gathers and never piles up, every place has a bed, and a bed builds.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { seconds } from "../../../packages/client/tools/audio/measure.ts";
import { renderPatch } from "../../../packages/client/tools/audio/render-sfx.ts";
import type { Beat, GameShape } from "../../../packages/shell/src/game.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";
import { engineEvents } from "../../../tools/audio/events.ts";
import { COLOURS, FALL, FALL_EV } from "../mechanics/types.ts";
import { BEDS, TAPE_RATE } from "./beds.ts";
import { buildBed, play } from "./build.ts";
import { SMALL_MOST, conductor } from "./chain.ts";
import { heardComing, heardGoing, heardLanding, heft } from "../client/blow.ts";
import { WORKS, heardOf } from "../client/works.ts";
import type { Cue, PelagicSound, Where } from "./cues.ts";
import { CUES, FALL_CUES, HOMES, LADDERS, ONES, RUNGS, SOUNDS, bedFor, busOf, cueOf, cueOfBeat, isLadder, rungOf } from "./cues.ts";
import { PATCHES } from "./patches.ts";
import type { Read } from "./play.ts";
import { MIX, SOUND_TABLE, bedsOf, pelagicAudio } from "./play.ts";


const ev = (e: Record<string, unknown>): GameEvent => e as unknown as GameEvent;
const was = (power: number, toughness: number) => ({ key: "x", side: "mine", power, toughness, growth: 0, card: null });
const fall = (name: string, n = 1, own?: object): GameEvent => ev({ e: "mech", by: FALL, ev: name, n, ...(own === undefined ? {} : { about: { own } }) });
const PLAYER = { unit: "player" };

/** Each of the fall's events as big, as small and as fully or barely told as it comes. */
const FALLS = Object.values(FALL_EV).flatMap((name) =>
  [undefined, {}, { was: was(1, 1) }, { was: was(3, 4) }, { was: was(8, 9) }, { cause: { by: "card", key: "x" } }, { was: was(2, 3), cause: { by: "foe", key: "x" } }, ...COLOURS.map((colour) => ({ colour }))].flatMap((own) => [0, 1, 2, 3, 5, 12].map((n) => fall(name, n, own))),
);
const CORE = [
  ...Object.keys(CUES).filter((e) => e !== "mech").map((e) => ev({ e, target: PLAYER, unit: PLAYER, amount: 0, absorbed: 0, delta: 0 })),
  ev({ e: "cardMoved", card: 1, from: "unseen", to: "hand", index: 0 }),
  ev({ e: "cardMoved", card: 1, from: "hand", to: "resolving", index: 0 }),
  ...[3, 9].map((amount) => ev({ e: "hit", target: PLAYER, amount, attack: true, absorbed: 0 })),
  ev({ e: "hp", unit: PLAYER, delta: 4, after: 30, cause: "heal" }),
  ev({ e: "encounterEnded", result: "victory", way: null, turn: 3 }),
  ...["won", "lost"].map((result) => ev({ e: "runEnded", result })),
  ...[-20, 20].map((delta) => ev({ e: "gold", delta })),
];
const BEATS = ["hunt", "rake"].map((move) => ({ beat: "own", move }) as unknown as Beat);

const isCue = (c: Cue | null): boolean => c === null || (isLadder(c) ? RUNGS.every((r) => SOUND_TABLE[rungOf(c, r)] !== undefined) : SOUND_TABLE[c] !== undefined);

describe("the cues", () => {
  test("every event of the fall is heard, or named silent on purpose", () => {
    expect(Object.keys(FALL_CUES).sort()).toEqual(Object.values(FALL_EV).sort());
    for (const e of FALLS) {
      const c = cueOf(e);
      expect(isCue(c), JSON.stringify(e)).toBe(true);
      expect(c === null, JSON.stringify(e)).toBe(e.e === "mech" && FALL_CUES[e.ev as keyof typeof FALL_CUES] === "silent");
    }
  });

  test("every event of the engine has its row", () => {
    expect(Object.keys(CUES).sort()).toEqual([...engineEvents()].sort());
    for (const e of CORE) expect(isCue(cueOf(e)), JSON.stringify(e)).toBe(true);
  });

  test("an event nobody has named yet is not heard, and does not throw", () => {
    for (const e of [ev({ e: "newer" }), fall("newer"), fall("toString"), ev({ e: "mech", by: "other", ev: "join", n: 1 })]) expect(cueOf(e)).toBeNull();
  });

  test("every sound but a chain's own is some event's, or is heard as a thing gets home", () => {
    // The plunge into a hunt is asked for with its beat (client/beats.tsx): into a boss's it is another.
    const heard = new Set<Cue | null>([...HOMES, ...[...FALLS, ...CORE].map(cueOf), ...BEATS.map(cueOfBeat), ...[heardComing(3, "first", 400), heardComing(3, "next", 400), heardGoing(3, 330), ...heardLanding([2, 6, 15].map((n) => heft(n))).flat(), ...WORKS.flatMap((how) => [heardOf(how, 3, false), heardOf(how, 3, true)])].map((x) => x?.sound as Cue), "fight.start"]);
    expect([...LADDERS, ...ONES].filter((c) => !heard.has(c))).toEqual([]);
  });

  test("a blow on Maren that the engine and the fall both tell is heard once", () => {
    expect([ev({ e: "hit", target: PLAYER, amount: 9, attack: true, absorbed: 0 }), fall("reaches", 9)].map(cueOf)).toEqual(["maren.heavy", null]);
  });

  test("size, weight, a guard's end and a cloud's colour are each heard", () => {
    const of = (...es: GameEvent[]) => es.map(cueOf);
    expect(of(fall("join", 1, { was: was(1, 1) }), fall("join", 1, { was: was(3, 4) }), fall("join", 1, { was: was(8, 9) }))).toEqual(["join.small", "join.mid", "join.big"]);
    expect(heardLanding([2, 6, 15].map((n) => heft(n))).map((x) => x[0]!.sound)).toEqual(["strike.light", "strike.mid", "strike.heavy"]);
    const killed = { was: was(1, 3), cause: { by: "foe", key: "x" } };
    expect(of(fall("guard", 2), fall("sink", 1, killed), fall("sink", 1, { ...killed, was: { ...killed.was, side: "kin" } }), fall("sink", 1, { ...killed, cause: { by: "rule", key: "room" } }))).toEqual(["guard.holds", "guard.dies", "sink", "sink"]);
    expect(new Set(COLOURS.map((colour) => cueOf(fall("cloud", 7, { colour })))).size).toBe(COLOURS.length);
  });

  test("every take draws, and is neither silent nor over full scale", async () => {
    for (const id of SOUNDS)
      for (let v = 0; v < PATCHES[id].variants; v++) {
        const x = await renderPatch(id, PATCHES[id], v, MIX.busPeak[busOf(id)]);
        const peak = x.reduce((m, y) => Math.max(m, Math.abs(y)), 0);
        // The hush before a boss is asked for so that all else goes quiet.
        expect(peak, `${id}.${v}`).toBeGreaterThan(id === "boss.hush" ? 0 : 0.01);
        expect(peak, `${id}.${v}`).toBeLessThanOrEqual(1);
      }
  });
});

/** `n` events, `gap` ms apart, through the conductor: what started, when. */
function chain(n: number, gap: number, cue: (i: number) => Cue): { readonly at: number; readonly id: PelagicSound }[] {
  let clock = 1000;
  const conduct = conductor(() => clock, (id) => PATCHES[id].ms);
  return Array.from({ length: n }, (_, i) => {
    clock = 1000 + i * gap;
    return { at: clock, id: conduct(cue(i)) };
  }).filter((x): x is { at: number; id: PelagicSound } => x.id !== null);
}
const atOnce = (heard: readonly { readonly at: number; readonly id: PelagicSound }[], which: (id: PelagicSound) => boolean): number =>
  Math.max(...heard.map((x) => heard.filter((y) => which(y.id) && y.at <= x.at && y.at + PATCHES[y.id].ms > x.at).length));

describe("a chain", () => {
  const mixed = (i: number): Cue => (["join.small", "sounds", "eat", "grow"] as const)[i % 4]!;

  test("of five climbs one rung an event", () => {
    expect(chain(5, 200, mixed).map((x) => x.id)).toEqual(["join.small.0", "sounds.1", "eat.2", "grow.3", "join.small.4"]);
  });

  test("starts again from the bottom after a breath, and at each card played", () => {
    let clock = 0;
    const conduct = conductor(() => clock, () => 100);
    const at = (t: number, c: Cue) => ((clock = t), conduct(c));
    expect([at(0, "eat"), at(200, "eat"), at(2000, "eat"), at(2200, "eat"), at(2400, "card.play"), at(2600, "eat")]).toEqual(["eat.0", "eat.1", "eat.0", "eat.1", "card.play", "eat.0"]);
  });

  test.each([0, 16, 40, 90, 200])("of 200, %i ms apart, gathers and never piles up", (gap) => {
    const heard = chain(200, gap, mixed);
    // Its waves come to the greatest, and none is smaller than the one before it.
    const waves = heard.map((x) => x.id).filter((id) => id.startsWith("wash."));
    expect(waves.at(-1)).toBe("wash.5");
    expect(waves).toEqual([...waves].sort());
    expect(atOnce(heard, (id) => !/^(wash|run)\./.test(id))).toBeLessThanOrEqual(SMALL_MOST);
    // Fewer than twenty a second is still drops; more is a rattle.
    expect(Math.max(...heard.map((x) => heard.filter((y) => y.at >= x.at && y.at < x.at + 1000).length))).toBeLessThan(20);
  });

  test("never hides what is heavy", () => {
    const heard = chain(200, 30, (i) => (i % 50 === 49 ? "strike.heavy" : mixed(i)));
    expect(heard.filter((x) => x.id === "strike.heavy")).toHaveLength(4);
  });
});

describe("the beds", () => {
  test("every depth has its calm, its fight, its boss and its loss, every stop its own, and each bed is some place's", () => {
    const places = [1, 2, 3].flatMap((act) => [bedFor("run", { act, boss: false }), bedFor("fight", { act, boss: false }), bedFor("fight", { act, boss: true }), bedFor("ending", { act, boss: false, place: "lost" })]);
    places.push(bedFor("fight", { act: 1, boss: true, who: "hunter_boss_1b" }), bedFor("fight", { act: 2, boss: true, who: "hunter_boss_2b" }));
    places.push(bedFor("title", { act: null, boss: false }), bedFor("rest", { act: 2, boss: false }), bedFor("ending", { act: 3, boss: false, place: "won" }));
    for (const place of ["shop", "unknown"] as const) places.push(bedFor("service", { act: 3, boss: false, place }));
    expect([...places].sort()).toEqual(BEDS.flatMap((b) => (b.over === undefined ? [b.id] : [])).sort());
  });

  test("a checkout that has not built them plays none, and one that has names the smaller file first", () => {
    const at: Read<GameShape> = { at: () => ({ act: 1, boss: false }), held: () => { throw new Error("no page"); } };
    expect(pelagicAudio(at, {}).bed("run", { act: 1, boss: false })).toEqual([]);
    const beds = bedsOf({ "./built/blue.m4a": "/b.m4a", "./built/blue.webm": "/b.webm" });
    expect(beds).toEqual({ blue: { files: ["/b.webm", "/b.m4a"] } });
    expect(pelagicAudio(at, beds).bed("run", { act: 1, boss: false })).toEqual(["blue"]);
  });

  describe("in a hunt, as the hunter comes on", () => {
    const every = bedsOf(Object.fromEntries(BEDS.map((b) => [`./built/${b.id}.webm`, `/${b.id}.webm`])));
    const hunt = (stage: 1 | 2 | 3, dies = false): Where => ({ act: 2, boss: false, stage, dies });

    test("one voice more as it hunts and one as it frenzies, all of them ready before", () => {
      const audio = pelagicAudio({ at: () => hunt(1), held: () => { throw new Error("no page"); } }, every);
      expect(([1, 2, 3, 2] as const).map((s) => audio.bed("fight", hunt(s)))).toEqual([["sparks-fight"], ["sparks-fight", "sparks-fight-hunts"], ["sparks-fight", "sparks-fight-hunts", "sparks-fight-frenzies"], ["sparks-fight", "sparks-fight-hunts"]]);
      expect(audio.soon!("run", { act: 2, boss: false })).toEqual(["sparks-fight"]);
      expect(audio.soon!("fight", hunt(1))).toEqual(["sparks-fight-hunts", "sparks-fight-frenzies", "sparks-fight-dies"]);
    });

    test("each voice is a layer of its piece, and the piece is so many of its rounds long, so they stay in step", () => {
      for (const b of BEDS) {
        if (b.over === undefined) continue;
        const [piece, voice] = [every[b.over]!, every[b.id]!];
        if ("files" in piece || "files" in voice) throw new Error(`${b.id} is played from its file, where nothing is in step`);
        expect(voice.layerOf).toBe(b.over);
        expect(Math.abs(piece.seconds / voice.seconds - Math.round(piece.seconds / voice.seconds)), b.id).toBeLessThan(1e-9);
      }
    });

    test("a voice more while END TURN would take her last arm, at any stage, and gone again as she guards", () => {
      const audio = pelagicAudio({ at: () => hunt(1), held: () => { throw new Error("no page"); } }, every);
      const heard = (stage: 1 | 2 | 3, dies: boolean) => (audio.bed("fight", hunt(stage, dies)) as readonly string[]).slice(1).map((id) => id.replace("sparks-fight-", ""));
      expect([heard(1, true), heard(3, true), heard(3, false)]).toEqual([["dies"], ["hunts", "frenzies", "dies"], ["hunts", "frenzies"]]);
    });

    test("no voice comes in on a piece that is over; where she has a turn again they are back with it", () => {
      const held = (turn: number | null) => ({ drawer: null, list: false, fish: null, arms: 0, turn, orders: new Map(), home: "", undo: 0 });
      const audio = pelagicAudio({ at: () => hunt(1), held } as unknown as Read<GameShape>, every);
      const stands = (stage: 1 | 2 | 3) => (audio.bed("fight", hunt(stage)) as readonly string[]).length;
      audio.bedHand!({ sink: () => {}, end: () => {}, again: () => {}, play: () => {} });
      expect(stands(2)).toBe(2);
      audio.beat!({ beat: "own", move: "fell", who: "f", ms: 2000 } as Beat);
      expect(stands(3)).toBe(1);
      audio.model!(null as never, 1 as never);
      expect(stands(3)).toBe(3);
    });
  });

  test("the music of a hunt is over with the blow that ends it, and at once as Maren falls; where she has a turn again it begins again", () => {
    const at = { at: () => ({ act: 1, boss: false }), held: (turn: number | null) => ({ drawer: null, list: false, fish: null, arms: 0, turn, orders: new Map(), home: "", undo: 0 }) } as unknown as Read<GameShape>;
    const audio = pelagicAudio(at, {});
    const did: (number | "again")[] = [];
    audio.bedHand!({ sink: () => {}, end: (over) => did.push(over), again: () => did.push("again"), play: () => {} });
    const own = (move: string, ms: number): Beat => ({ beat: "own", move, who: "f", ms });
    for (const b of [own("struck", 300), own("fell", 2000), own("lost", 2800)]) audio.beat!(b);
    expect(did).toEqual([3600, 280]);
    audio.model!(2 as never, null as never);
    expect(did).toHaveLength(2);
    audio.model!(null as never, 1 as never);
    expect(did.at(-1)).toBe("again");
  });

  test("a bed builds, as long and as loud as it says", () => {
    const to = testDir("pelagic-beds-");
    const b = BEDS.find((x) => x.id === "blue-fight")!;
    expect(buildBed(b, to)).toContain(`${b.lufs} LUFS`);
    expect(existsSync(join(to, `${b.id}.m4a`))).toBe(true);
    expect(seconds(join(to, `${b.id}.webm`))).toBeCloseTo(b.seconds, 0);
  });

  // Regression (2026-12-23): each bed took 5 s and more to be heard, and every page turn had a hole of 5 to 10 dB in it.
  test("is under way as its page is there: its first three seconds are within 4 dB of the whole", () => {
    const x = play(BEDS.find((b) => b.id === "blue-fight")!);
    const power = (y: Float32Array): number => 10 * Math.log10(y.reduce((sum, v) => sum + v * v, 0) / y.length);
    expect(power(x.subarray(0, 3 * 2 * TAPE_RATE))).toBeGreaterThan(power(x) - 4);
  });
});
