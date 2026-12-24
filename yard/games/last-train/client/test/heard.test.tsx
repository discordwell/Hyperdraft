// What a fight is heard as (heard.ts, beds.ts): every foe speaks before his blow and falls as what he is, a blow has the
// size and the body of what it lands on, and what plays under a page keeps the picture's own time.

import { describe, expect, it, vi } from "vitest";
import { RATE } from "../../../../packages/client/tools/audio/loudness.ts";
import { forgetComing, hasLanded } from "../../../../packages/shell/src/art/coming.ts";
import type { ActionKey, Beat, GameAudio, SoundAsk } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { bedsHere } from "../../audio/beds.ts";
import { STUFFS } from "../../audio/blows.ts";
import { HAND } from "../../audio/hand.ts";
import { BEAT } from "../../audio/roll.ts";
import { OPENS, PRE, SCORES, secondsOf } from "../../audio/score-list.ts";
import { SOUNDS } from "../../audio/sounds.ts";
import { audio as table } from "../../audio/table.ts";
import { TRACK } from "../../audio/track.ts";
import { PACES } from "../../audio/voices.ts";
import { game } from "../../content/index.ts";
import { FIGHT_KEYS, STARTER, card, fight } from "../../content/keys.ts";
import { fightStart } from "../../players/record.ts";
import { PART, bedAt, bedsAhead, bedsUnder, trackOn } from "../beds.ts";
import { engine } from "../engine.tsx";
import { DROPS_MS, LAYS_MS, weightOf } from "../blow.ts";
import { FOES, strikesWith, withSound } from "../heard.ts";
import { client } from "../index.tsx";
import { CRUISE, HARD, RUN } from "../rail/parts.ts";
import { JOINT } from "../rail/ride.ts";
import type { LtEvent, LtObs, LtState, Shape } from "../shape.tsx";
import { expects, openingLeft, paintingsHere } from "../telling.ts";

type Sounded = Extract<Beat, { readonly beat: "sound" }>;
const heard = (beats: readonly Beat[]): readonly Sounded[] => beats.filter((b): b is Sounded => b.beat === "sound");
const NOWHERE = { view: { boarders: {} }, before: null, obs: null } as never;

describe("what plays under a page", () => {
  it("keeps the picture's time: a joint under the wheels is a joint of the rail, at her cruise, at a run and at a Highball's height", () => {
    expect(BEAT * 1000).toBeCloseTo(JOINT / CRUISE, 6);
    expect(PACES).toEqual({ run: RUN, hard: HARD });
    for (const s of SCORES) expect((secondsOf(s) / BEAT) % 4, s.id).toBeCloseTo(0, 6);
  });

  it("is the train alone where the music was not built, and never a bed that is not there", () => {
    const [bare, all] = [bedsHere({}), bedsHere(Object.fromEntries(["drunken-saloon", "opens", "won", ...SCORES.map((s) => s.file)].map((f) => [`../audio/built/${f}.webm`, `/${f}.webm`])))];
    expect(Object.keys(bare).every((id) => /^(roll|bell)\./.test(id))).toBe(true);
    for (const page of ["title", "newRun", "run", "fight", "reward", "service", "rest", "ending"] as const)
      for (const boss of [false, true])
        for (const part of [0, PART.fire, PART.fire | PART.late, PART.bossNext, PART.lost]) {
          const at = { act: 1, boss, part };
          for (const id of [...bedsUnder(page, at), ...bedsAhead(page, at)]) expect(all, id).toHaveProperty([id]);
          expect(bedsUnder(page, at)[0]).toMatch(/^roll\./);
        }
    expect(PRE).toBeGreaterThan(0);
  });

  // Regression (a first visit filmed on the owner's line, 2026-12-24): the track, 2.5 MB, was not heard before the first fight, and shared the line with all that is seen by.
  it("is the track's first bars on a slow line, and the whole of it from the page after the one it came on", () => {
    let whole = false;
    const track = trackOn(() => whole);
    expect((["title", "newRun", "run", "run"] as const).map(track)).toEqual(["opens", "opens", "opens", "opens"]);
    whole = true;
    expect((["run", "reward", "run"] as const).map(track), "a tune is not changed under a page that stands").toEqual(["opens", TRACK, TRACK]);
    // As many whole bars as close on themselves, and little of the track's own length.
    expect((OPENS.seconds / (8 / 3)) % 8).toBeCloseTo(0, 6);
    expect(OPENS.seconds).toBeGreaterThan(30);
  });

  // Regression (the same film): those bars waited for all that is fetched behind the opening and the cab, and nothing was heard but wheels for 27 s.
  it("has the line for those bars from the opening's last painting on, or as the opening is left or none is told", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("Image", class {});
    const files = ["one.webp", "two.webp"], first = () => paintingsHere(files);
    expect(bedsHere({ "../audio/built/opens.webm": "/opens.webm" }, first)["opens"]).toMatchObject({ after: first });
    const said: string[] = [];
    const asked = (by: string) => void first().then(() => said.push(by));
    asked("both");
    hasLanded("one.webp");
    await vi.advanceTimersByTimeAsync(1000);
    expect(said).toEqual([]);
    hasLanded("two.webp");
    await vi.advanceTimersByTimeAsync(200);
    expect(said).toEqual(["both"]);
    forgetComing();
    expects(false);
    asked("none is told");
    await vi.advanceTimersByTimeAsync(0);
    expects(true);
    asked("left");
    await vi.advanceTimersByTimeAsync(1000);
    expect(said).toEqual(["both", "none is told"]);
    openingLeft();
    await vi.advanceTimersByTimeAsync(200);
    expect(said).toEqual(["both", "none is told", "left"]);
    forgetComing();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  // Regression (the same film): 260 KB of fire came before the first hand's cards, in a fight where nothing burned.
  it("has the fire ready from the first carriage coupled, and not before", () => {
    const at = (coupled: boolean, alight: number | null = null): LtObs => ({ inner: { run: { act: 1, hp: 80, maxHp: 80 }, screen: { view: "encounter", turn: 1, enemies: [] } }, fight: { train: { flatcars: [{ card: coupled ? { uid: 1 } : null, alight }] } } }) as unknown as LtObs;
    expect(bedsAhead("fight", bedAt(at(false)))).toEqual(["roll.far"]);
    expect(bedsAhead("fight", bedAt(at(true)))).toEqual(["fire", "roll.far"]);
  });

  // Regression (heard in a played run, 2026-12-23): every fight opened with the same two phrases, and few got past them.
  it("is another phrase of a fight's music than the last fight's, begun on a joint its layers come in on", () => {
    const { fight: it } = bedsHere({ "../audio/built/fight.webm": "/fight.webm" });
    const begins = (it as { readonly begins: readonly number[] }).begins;
    expect(new Set(begins).size).toBeGreaterThan(5);
    for (const at of begins) expect(at / (4 * BEAT)).toBeCloseTo(Math.round(at / (4 * BEAT)), 6);
  });

  it("has fire on the train over a fight's own music, and a boss's last third over his", () => {
    expect(bedsUnder("fight", { act: 1, boss: false, part: PART.fire })).toEqual(["roll.near", "fight", "fire"]);
    expect(bedsUnder("fight", { act: 1, boss: true, part: PART.late })).toEqual(["roll.near", "boss", "boss-late"]);
  });
});

describe("who holds the act", () => {
  it("is heard coming under her own wheels on his first turn, his own wheels or his horse, and in step with her by the time his tune falls", () => {
    expect(bedsUnder("fight", { act: 1, boss: true, part: PART.comes })).toEqual(["roll.near", "boss", "roll.comes"]);
    expect(bedsUnder("fight", { act: 3, boss: true, part: PART.comes | PART.rides })).toEqual(["roll.near", "boss", "roll.rides"]);
    // Both come in on the same joint of the bed under them.
    const all = bedsHere(Object.fromEntries(SCORES.map((s) => [`../audio/built/${s.file}.webm`, "/x.webm"])));
    for (const id of ["boss", "roll.comes", "roll.rides"] as const) expect(all[id]).toMatchObject({ layerOf: "roll.near", enters: BEAT });
  });
});

describe("her end near", () => {
  const at = (hp: number): LtObs => {
    const o = engine.observe({ inner: fightStart(game, { caseId: fight(FIGHT_KEYS[0]!), seed: 3, deck: STARTER.map((k) => ({ card: card(k), tier: 0 })), hp, maxHp: 80, flatcars: 3 }), seam: [] });
    return o;
  };

  it("is her bell under the wheels while she has less than a quarter of her health, and gone with it", () => {
    expect([80, 20, 19, 1].map((hp) => bedsUnder("fight", bedAt(at(hp))).includes("bell.low"))).toEqual([false, false, true, true]);
    expect(bedsHere({})).toHaveProperty(["bell.low"]);
  });

  it("leaves her whistle no breath", () => {
    const blown: readonly Beat[] = [{ beat: "sound", sound: "whistle.short", after: 185, real: true }];
    const say = (hp: number): readonly Sounded[] => heard(withSound({ t: "event", event: { e: "words" } as never, within: [] }, { view: null, before: at(hp), obs: null } as never, blown));
    expect(say(80)).toEqual(blown);
    expect(say(12)).toEqual([{ ...blown[0], sound: "whistle.spent" }]);
  });
});

describe("a foe", () => {
  it("of every kind has a voice, a body and a fall of his own kind", () => {
    const missing = Object.keys(game.content.enemies).filter((k) => FOES[k] === undefined);
    expect(missing).toEqual([]);
    expect(new Set(Object.values(FOES).map((f) => f.voice)).size).toBeGreaterThan(20);
    for (const f of Object.values(FOES)) for (const id of [f.voice, f.falls, `${f.on}.0`]) expect(SOUNDS).toHaveProperty([id]);
  });

  it("is heard a fifth of a second before his blow, whatever he strikes with", () => {
    let blows = 0;
    for (const key of FIGHT_KEYS) {
      let s: LtState = { inner: fightStart(game, { caseId: fight(key), seed: 3, deck: STARTER.map((k) => ({ card: card(k), tier: 0 })), hp: 400, maxHp: 400, flatcars: 3 }), seam: [] };
      for (let turn = 0; turn < 3 && s.inner.screen.screen === "encounter"; turn++) {
        const { state, laid } = step(s, "endTurn:");
        s = state;
        for (const c of laid) {
          const strikes = c.beats.find((b) => b.beat === "attack" && b.hits > 0 && /^e\d/.test(b.who));
          if (strikes === undefined) continue;
          const voice = heard(c.beats).find((b) => b.sound.startsWith("voice."))!;
          expect(voice, key).toBeDefined();
          const from = voice.lands === undefined ? (voice.after ?? 0) : Math.max(0, c.dur - voice.lands / (voice.rate ?? 1));
          expect(c.dur - from, `${key}: ${voice.sound}`).toBeGreaterThanOrEqual(200);
          blows++;
        }
      }
    }
    expect(blows).toBeGreaterThan(20);
  });
});

function step(s: LtState, key: string): { readonly state: LtState; readonly laid: readonly Laid<Shape>[] } {
  const before = engine.observe(s);
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const obs = engine.observe(r.state);
  const shown = engine.shown(r.log, before, obs);
  return { state: r.state, laid: layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues: client.cues, obs, before, timing: { level: "light", reach: () => 0 } }, "normal").cues };
}

const told = (event: unknown, beats: readonly Beat[], beside: readonly unknown[] = [event]): readonly Sounded[] =>
  heard(withSound({ t: "event", event: event as LtEvent, within: [{ block: "enemyAct", label: "", children: beside as LtEvent[] }] }, NOWHERE, beats));
const HIGH = ((): readonly number[] => {
  // A phone's speaker: nothing under 280 Hz (a high-pass of the second order, twice).
  const w = (2 * Math.PI * 280) / RATE, a = Math.sin(w) / Math.SQRT2, c = Math.cos(w);
  return [(1 + c) / 2, -(1 + c), (1 + c) / 2, -2 * c, 1 - a].map((x) => x / (1 + a));
})();
function phoned(x: Float32Array): Float32Array {
  const [b0, b1, b2, a1, a2] = HIGH as readonly [number, number, number, number, number];
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) y[i] = b0 * x[i]! + b1 * (x[i - 1] ?? 0) + b2 * (x[i - 2] ?? 0) - a1 * (y[i - 1] ?? 0) - a2 * (y[i - 2] ?? 0);
  return y;
}
/** How loud a sound is over its first 60 ms, dB, its takes together. */
async function front(id: string, phone: boolean): Promise<number> {
  const n = Math.round(0.06 * RATE), takes = { ...HAND, ...SOUNDS }[id as keyof typeof SOUNDS | keyof typeof HAND].variants;
  let sum = 0;
  for (let v = 0; v < takes; v++) {
    const drawn = await table.render(id, v);
    for (const x of (phone ? phoned(phoned(drawn)) : drawn).subarray(0, n)) sum += (x * x) / (n * takes);
  }
  return 10 * Math.log10(sum);
}
const hit = (who: string, amount: number, blocked = false): Beat => ({ beat: "hit", who, amount, blocked, by: null });

describe("a blow", () => {
  it("is heard in the size it is seen in, and in the largest where it fells", () => {
    const e = { e: "hit", target: { unit: "enemy", enemy: 4 }, amount: 3, absorbed: 0 };
    const size = (n: number, fells = false): string => told(e, [{ ...hit("e4", n), ...weightOf(n, fells) } as Beat])[0]!.sound;
    expect([1, 5, 6, 14, 15, 29, 30, 99].map((n) => size(n))).toEqual([0, 0, 1, 1, 2, 2, 3, 3].map((i) => `flesh.${i}`));
    expect(size(3, true)).toBe("flesh.3");
  });

  it("on several foes at once is one blow, its largest whole and each other body under it", () => {
    const e = { e: "hit", target: { unit: "enemy", enemy: 4 }, amount: 3, absorbed: 0 };
    expect(told(e, [hit("e4", 3), hit("e5", 9), hit("e6", 9)]).map((b) => b.sound)).toEqual(["flesh.1"]);
  });

  it("lands on her boiler, on a carriage's planks, on Block that rings, and on Block that breaks with more to come", () => {
    const e = { e: "hit", target: { unit: "player" }, amount: 12, absorbed: 0 };
    expect(told(e, [hit("hero", 12)]).map((b) => b.sound)).toEqual(["boiler.1"]);
    expect(told(e, [hit("car:2", 7)]).map((b) => b.sound)).toEqual(["wood.1"]);
    expect(told({ ...e, absorbed: 12 }, [hit("hero", 12, true)]).map((b) => b.sound)).toEqual(["held.1"]);
    expect(told({ ...e, absorbed: 5, taken: 7 }, [hit("hero", 5, true)]).map((b) => b.sound)).toEqual(["held.breaks"]);
    // Shown in one beat, it breaks first.
    const both = told({ ...e, absorbed: 5 }, [hit("hero", 7)]);
    expect(both.map((b) => b.sound)).toEqual(["held.breaks", "boiler.1"]);
    expect(both[1]!.after).toBeGreaterThan(0);
  });

  // Regressions (measured on film, 2026-12-23): on her own boiler the Devil's 28 was softer at its front than a 10, most of
  // all on a phone; the Block that broke before a wound stood 17 dB under it; and one plate gained was not heard at all.
  it("is larger at its front with each size on whatever it lands on, on a phone too; Block tears as loud as the wound after it, and a plate clinks", async () => {
    for (const on of STUFFS)
      for (const phone of [false, true]) {
        const sizes = await Promise.all([0, 1, 2, 3].map((z) => front(`${on}.${z}`, phone)));
        sizes.slice(1).forEach((x, i) => expect(x - sizes[i]!, `${on}.${i + 1} over ${on}.${i}${phone ? " on a phone" : ""}`).toBeGreaterThan(on === "boiler" ? 1.5 : 0.3));
      }
    const wound = await front("boiler.1", true);
    expect(await front("held.breaks", true)).toBeGreaterThan(wound - 4);
    expect(await front("plates.0", true)).toBeGreaterThan(wound - 12);
  });

  // Regression (a film, 2026-12-23): a card won was clipped and came to her deck far under the track it is won over.
  it("is a plate's at the least where a card won is clipped, and where it is down on her deck", async () => {
    const plate = await front("plates.0", true);
    for (const id of ["hand.card", "hand.deck"]) expect(await front(id, true), id).toBeGreaterThan(plate);
  });

  it("that ends the run is the largest there is, whatever its number, and there is no music after it", () => {
    let s: LtState = { inner: fightStart(game, { caseId: fight(FIGHT_KEYS[0]!), seed: 3, deck: STARTER.map((k) => ({ card: card(k), tier: 0 })), hp: 3, maxHp: 80, flatcars: 3 }), seam: [] };
    let last: readonly Laid<Shape>[] = [];
    for (let turn = 0; turn < 6 && s.inner.screen.screen === "encounter"; turn++) ({ state: s, laid: last } = step(s, "endTurn:"));
    expect(s.inner.run.hp).toBe(0);
    const blow = last.flatMap((c) => heard(c.beats)).filter((b) => b.sound.startsWith("boiler.")).at(-1)!;
    expect(blow.sound).toBe("boiler.3");
    expect(blow.alone).toBeGreaterThan(1000);
    const hush = (client.audio as GameAudio<Shape>).hush as (page: string, obs: null, m: unknown) => number;
    const at = (hp: number): number => hush("fight", null, { view: { inner: { hp } } });
    expect([at(0) > 40, at(3), hush("ending", null, { view: { inner: { hp: 0 } } })]).toEqual([true, 0, 0]);
  });

  it("and a foe's voice come round the same only after many, and the blows of one card are at one pitch", () => {
    let s: LtState = { inner: fightStart(game, { caseId: fight(FIGHT_KEYS[0]!), seed: 3, deck: STARTER.map((k) => ({ card: card(k), tier: 0 })), hp: 400, maxHp: 400, flatcars: 3 }), seam: [] };
    const voices = new Set<string>();
    for (let turn = 0; turn < 8; turn++) {
      const { state, laid } = step(s, "endTurn:");
      s = state;
      for (const v of laid.flatMap((c) => heard(c.beats)).filter((b) => b.sound.startsWith("voice.") && b.lands !== undefined)) voices.add(`${v.sound} ${v.rate}`);
    }
    expect(voices.size).toBeGreaterThan(new Set([...voices].map((v) => v.split(" ")[0])).size + 1);
  });

  it("is struck with what the card is: her brow, a hammer, shot, fire, steam, wood, a pie", () => {
    expect(["headbutt", "steam_hammer", "buckshot", "kerosene", "scalding_jet", "full_freight", "cow_pie"].map((kind) => strikesWith(kind))).toEqual(["by.brow", "by.hammer", "by.shot", "by.fire", "by.steam", "by.crate", "by.splat"]);
  });

  it("is struck with one thing from the hand and another off its carriage, where they are two: a milk can, and the milk", () => {
    expect([strikesWith("milk_run", true), strikesWith("milk_run")]).toEqual(["by.iron", "by.splat"]);
  });
});

describe("a carriage", () => {
  // Regression (the owner's film, 2026-12-23): a carriage torn off, the dearest loss there is, was heard as a card put away.
  it("lost is heard going under the wheels, and as no card", () => {
    const beats = client.cues.beats({ t: "event", event: { e: "mech", by: "train", ev: "loose", n: 0, about: { card: 3, block: 1 } } as unknown as LtEvent, within: [] }, NOWHERE);
    const ids = heard(beats).map((b) => b.sound);
    expect(ids).toContain("train.torn");
    expect(ids).not.toContain("card.slide");
  });

  it("with a card laid on it is heard as the card is down", () => {
    const beats = client.cues.beats({ t: "event", event: { e: "mech", by: "train", ev: "lay", n: 0, about: { card: 3, block: 1 } } as unknown as LtEvent, within: [] }, NOWHERE);
    expect(heard(beats).map((b) => [b.sound, b.after])).toEqual([["train.lay", LAYS_MS]]);
  });

  it("coupled clanks as it is down on its flatcar", () => {
    const beats = client.cues.beats({ t: "event", event: { e: "mech", by: "train", ev: "couple", n: 0, about: { card: 3, block: 1 } } as unknown as LtEvent, within: [] }, NOWHERE);
    expect(heard(beats).filter((b) => b.sound === "train.couple").map((b) => b.after)).toEqual([DROPS_MS]);
  });

  // Regression (measured on film, 2026-12-23): its clank was a tenth of a second into the sound, five frames after the
  // carriage stood. A sound that says a thing has landed says it at its front.
  it("coupled, and every blow, sounds at once as it begins", async () => {
    const say: readonly SoundAsk["sound"][] = ["train.couple", "train.lay", "train.torn", "iron.1", "hide.2", "wood.1", "flesh.0", "boiler.3", "held.1", "held.breaks", "board.flap", "board.row", "hand.better"];
    for (const id of say) {
      const take = await table.render(id, 0);
      const peak = take.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
      expect((take.findIndex((x) => Math.abs(x) > peak * 0.4) / RATE) * 1000, id).toBeLessThan(12);
    }
  });
});
