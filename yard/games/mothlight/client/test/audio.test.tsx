// What a run of the game sounds like, by its rules: every sound asked for is one the table has, a long turn climbs, the
// lantern's sounds follow the lantern, and what a fight says in notes sits over its keeper's music.

import { wickOf } from "../../mechanics/wick.ts";
import { describe, expect, it, vi } from "vitest";
import type { ActNo, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { RecordingWorld } from "../../../../packages/shell/node/audio-world.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { installAudio } from "../../../../packages/shell/src/audio/install.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { ActionKey, Beat } from "../../../../packages/shell/src/game.ts";
import { playable } from "../../../../packages/shell/src/game.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer, layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { biteOf } from "../audio/bites.ts";
import { climb } from "../audio/light.ts";
import { hz } from "../audio/kit.ts";
import { plainBob } from "../audio/music.ts";
import { SCORES } from "../audio/tune.ts";
import { GOING, voiceOf } from "../audio/voices.ts";
import { cardKey } from "../../content/cards.ts";
import { game } from "../../content/index.ts";
import { fight as table, withEnergy } from "../../test/table.ts";
import type { Rise, Trait } from "../../mechanics/foes.ts";
import client from "../index.tsx";

type Heard = Extract<Beat, { readonly beat: "sound" }> & { readonly at: number };
type Step = { readonly key: string; readonly from: GameState; readonly to: GameState; readonly heard: readonly Heard[]; /** When the last page comes, ms into the step. */ readonly over: number | null };

const engine = client.engine;
const audio = client.audio!;
if (!playable(audio)) throw new Error("mothlight has no sound");

function act(from: GameState, key: string): Step | null {
  const r = engine.step(from, key as ActionKey);
  if (!r.ok) return null;
  const before = engine.observe(from);
  const obs = engine.observe(r.state);
  const laid = layoutReplay(engine.present(from), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine, cues: client.cues, obs, before, timing: { level: "light", reach: () => 0 } }, "normal");
  return { key, from, to: r.state, over: laid.cues.find((c) => c.cue.t === "event" && c.cue.event.e === "runEnded")?.at ?? null, heard: laid.cues.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" ? [{ ...b, at: c.at + (b.after ?? 0) }] : []))) };
}

/** A run played by a dawdling hand from a seed, up to `most` actions, its hero kept on his feet where `held`. */
function walk(seed: number, most: number, held: boolean): Step[] {
  let state = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
  let x = seed;
  const steps: Step[] = [];
  while (steps.length < most) {
    if (held) {
      state = structuredClone(state);
      state.run.hp = state.run.maxHp;
    }
    const legal = engine.legal(engine.observe(state));
    if (legal.length === 0) break;
    const plays = legal.filter((l) => l.action.t === "play");
    const from = plays.length > 0 ? plays : legal;
    x = (x * 1103515245 + 12345) % 2147483648;
    const s = act(state, from[Math.floor((x / 2147483648) * from.length)]!.key);
    if (s === null) break;
    steps.push(s);
    state = s.to;
  }
  return steps;
}
const steps = [walk(5, 2500, true), walk(2, 400, false)].flat();
/** The blow that fells each keeper, for good or to come back as something else, whether or not a walk gets that far. */
const felled = Object.values(game.content.cases).filter((c) => c.tier === "boss").map((c) => {
  const state = newRun(game, { seed: seed(3), difficulty: "regular", deck: Array.from({ length: 12 }, () => ({ card: cardKey("wake"), upgraded: false })) });
  state.run.act = c.act as ActNo;
  startEncounter({ game, state, log: createLog(false) }, { caseId: c.id, soured: false, street: null });
  if (state.screen.screen === "encounter") for (const e of state.screen.enc.enemies) e.hp = 1;
  return act(state, engine.legal(engine.observe(state)).find((l) => l.action.t === "play")!.key)!;
});
const sounds = (s: Step) => s.heard.map((h) => h.sound);
const nameOf = new Map<unknown, string>(Object.entries(audio.sounds).map(([id, x]) => [x, id]));
/** When a page at Normal or at Fast starts the sounds of a step that `want` names, ms after the first of them, in order. `frame`: how long each of its frames takes, ms. */
async function apart(s: Step, speed: "normal" | "fast", want: (sound: string) => boolean, frame = 20): Promise<readonly number[]> {
  const [world, clock] = [new RecordingWorld(), new ManualClock()];
  const store = new Store({ game: client, clock, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ speed });
  store.loadFixture(structuredClone(s.from));
  store.settleNow();
  let press = (): void => undefined;
  installAudio(store, world, (fn) => ((press = fn), () => undefined));
  press();
  expect(store.press(s.key as ActionKey)).toBeNull();
  for (let t = 0; t < 30_000 && store.getSnapshot().shell.busy; t += frame) {
    clock.advance(frame);
    for (let i = 0; i < 20; i++) await Promise.resolve();
    world.now += frame / 1000;
  }
  const at = world.started.flatMap((x) => (x.heard && x.drawn !== null && "sound" in x.drawn && want(nameOf.get(x.drawn.sound) ?? "") ? [1000 * x.at] : [])).sort((a, b) => a - b);
  return at.map((x) => Math.round(x - at[0]!));
}
const NOTES: Readonly<Record<string, number>> = { "note.low": hz("F4"), "note.mid": hz("D5"), "note.high": hz("C6") };
/** How many semitones over C a note is struck, or null for a sound that is no note. */
const pitchClass = (h: { readonly sound: string; readonly rate?: number }): number | null => (NOTES[h.sound] === undefined ? null : Math.round(12 * Math.log2((NOTES[h.sound]! * (h.rate ?? 1)) / hz("C4"))) % 12);
const fight = (g: GameState) => {
  const o = engine.observe(g);
  return o.screen.view === "encounter" ? o.screen : null;
};

describe("a run's sounds", () => {
  it("are all in the table, and none is played so fast or slow that it is another sound", () => {
    const asked = steps.flatMap((s) => s.heard);
    expect(new Set(asked.map((h) => h.sound)).size).toBeGreaterThan(40);
    expect(asked.filter((h) => !(h.sound in audio.sounds) || (h.rate ?? 1) < 0.5 || (h.rate ?? 1) > 2)).toEqual([]);
  });

  it("the wick is heard to catch at each play that brings the energy to 1, and at no other", () => {
    let caught = 0;
    for (const s of steps) {
      const [before, after] = [fight(s.from), fight(s.to)];
      if (before === null || after === null || !s.key.startsWith("play:") || before.turn !== after.turn) continue;
      const catches = wickOf(after)!.caught > wickOf(before)!.caught;
      expect([s.key, sounds(s).includes("wick.catch")]).toEqual([s.key, catches]);
      caught += Number(catches);
    }
    expect(caught).toBeGreaterThan(20);
  });

  it("a card is heard laid once, whether or not its play waits on a choice", () => {
    const chosen = steps.filter((s) => s.key.startsWith("chooseCard:"));
    expect(chosen.length).toBeGreaterThan(0);
    // On the road a card left on a stone is laid too (audio/answers.ts).
    for (const s of steps.filter((s) => fight(s.from) !== null)) expect([s.key, sounds(s).filter((x) => x === "card.lay").length]).toEqual([s.key, s.key.startsWith("play:") ? 1 : 0]);
  });

  it("the turn's end is heard as it is pressed, before anything it brings", () => {
    const ends = steps.filter((s) => s.key.startsWith("endTurn:"));
    expect(ends.length).toBeGreaterThan(20);
    for (const s of ends) expect(s.heard[0]).toMatchObject({ sound: "turn.over", at: 0 });
  });

  // Regression (a film of a lost fight, 2026-12-23): the light went out, and was heard to 1.7 s later, on the page after.
  it("the light put out for good is heard as it goes out, once, with the fight still there", () => {
    const last = steps.filter((s) => s.key.startsWith("endTurn:") && fight(s.to) !== null && s.to.run.hp < s.from.run.hp).slice(0, 5).map((s) => {
      const from = structuredClone(s.from);
      from.run.hp = 1;
      return act(from, s.key)!;
    });
    expect(last.length).toBe(5);
    for (const s of last) {
      const out = s.heard.filter((h) => h.sound === "run.lost");
      expect(out.length).toBe(1);
      expect(s.over! - out[0]!.at).toBeGreaterThan(1000);
    }
  });

  // Regression (the listener's check, 2026-12-22): the lantern's figure had an F sharp in it over three keepers whose
  // music is in D minor, and the hymn of the second act an F natural under the lantern's.
  it("no note struck in a fight is the third of the chord, major or minor", () => {
    const struck = steps.flatMap((s) => (fight(s.from) === null || fight(s.to) === null ? [] : s.heard.flatMap((h) => pitchClass(h) ?? [])));
    expect(struck.length).toBeGreaterThan(20);
    expect(struck.filter((p) => p === 5 || p === 6)).toEqual([]);
  });

  it("a foe alone is heard to move every other turn, and of a group one a turn", () => {
    const turns = steps.flatMap((s) => {
      const f = fight(s.from);
      const after = fight(s.to);
      if (!s.key.startsWith("endTurn:") || f === null || after === null || s.heard.some((h) => h.sound === "foe.falls")) return [];
      return [{ alone: f.enemies.length === 1, voices: s.heard.filter((h) => h.sound.startsWith("voice.") && h.gain === -5).length }];
    });
    expect(Math.max(...turns.map((t) => t.voices))).toBe(1);
    const alone = turns.filter((t) => t.alone).map((t) => t.voices);
    expect(alone).toContain(0);
    expect(alone).toContain(1);
  });

  it("the clam's shell is heard as it opens at the second card and as it shuts after its turn, and claps as it bites", () => {
    let state = newRun(game, { seed: seed(3), difficulty: "regular", deck: Array.from({ length: 12 }, () => ({ card: cardKey("wake"), upgraded: false })) });
    startEncounter({ game, state, log: createLog(false) }, { caseId: Object.values(game.content.cases).find((c) => c.name === "The Slipway")!.id, soured: false, street: null });
    const shell = (key: string): readonly Heard[] => {
      const s = act(state, engine.legal(engine.observe(state)).find((l) => l.key.startsWith(key))!.key)!;
      state = s.to;
      return s.heard.filter((h) => h.sound.startsWith("shell.") || h.sound === "voice.clam");
    };
    const turn = (cards: number) => [...Array.from({ length: cards }, () => "play:"), "endTurn:"].map((key) => shell(key).map((h) => (h.lands === undefined ? h.sound : `${h.sound} bites`)));
    expect(turn(2)).toEqual([[], ["shell.opens"], ["voice.clam bites", "shell.shuts"]]);
    expect(turn(1).flat()).toEqual([]);
  });

  // From a film: "no sound is marked" as the White Horse turns, "and the halved blow looks like any other" (2026-12-24).
  it("the White Horse's tide is heard to turn, and a blow the wave takes half of has a dull knock in it", () => {
    let state = newRun(game, { seed: seed(3), difficulty: "regular", deck: Array.from({ length: 12 }, () => ({ card: cardKey("beam"), upgraded: false })) });
    startEncounter({ game, state, log: createLog(false) }, { caseId: Object.values(game.content.cases).find((c) => c.name === "The Tide Race")!.id, soured: false, street: null });
    const does = (key: string): readonly string[] => {
      const s = act(state, engine.legal(engine.observe(state)).find((l) => l.key.startsWith(key))!.key)!;
      state = s.to;
      return sounds(s).filter((x) => x === "tide.turns" || x === "blow.held");
    };
    expect(["play:", "endTurn:", "play:", "endTurn:", "play:"].map(does)).toEqual([["blow.held"], ["tide.turns"], [], ["tide.turns"], ["blow.held"]]);
  });

  it("what wants to be alone is let ring to its end before a tune begins", () => {
    const alone = [...steps, ...felled].flatMap((s) => s.heard).filter((h) => h.alone !== undefined);
    expect(alone.map((h) => h.sound)).toContain("keeper.falls");
    for (const h of alone) expect([h.sound, h.alone! >= audio.sounds[h.sound]!.ms]).toEqual([h.sound, true]);
  });

  // The owner's list (2026-12-23): winning was quieter than the blow that won. The tune of a fight stops with its last foe
  // and ends on its act's chord, however that foe went; a keeper's fight has its beacon, and a fight still on has nothing.
  it("a fight without a keeper ends on its act's chord, once, as its last foe goes", () => {
    let ended = 0;
    for (const s of [...steps, ...felled]) {
      const before = engine.observe(s.from), foes = fight(s.from)?.enemies ?? [];
      const won = foes.length > 0 && fight(s.to) === null && s.to.run.hp > 0 && !foes.some((e) => game.content.enemies[e.enemy]?.role === "boss");
      const chords = s.heard.filter((h) => h.sound.startsWith("won."));
      expect([s.key, chords.map((h) => h.sound)]).toEqual([s.key, won ? [`won.${before.run.act}`] : []]);
      for (const c of chords) {
        const falls = s.heard.filter((h) => h.sound === "foe.falls").map((h) => h.at);
        expect(c.at - Math.max(...falls)).toBeGreaterThanOrEqual(300 - 1);
        ended++;
      }
    }
    expect(ended).toBeGreaterThan(5);
  });

  it("the lantern says which way it went at each fight won", () => {
    const said = { lit: "lantern.kept", kept: "lantern.kept", given: "lantern.kept", out: "lantern.out", dark: "fight.won" } as const;
    for (const s of steps) {
      const heard = sounds(s).filter((x) => Object.values(said).includes(x as "fight.won"));
      const to = engine.observe(s.to);
      const boss = sounds(s).includes("keeper.falls");
      if (fight(s.from) === null || fight(s.to) !== null || to.run.hp <= 0) expect(heard).toEqual([]);
      else if (!boss) expect(heard).toEqual([said[to.lantern.last!]]);
    }
  });

  it("a keeper's great fall is heard once, as the fight ends, and not as it comes back as something else", () => {
    const bosses = (g: GameState) => fight(g)?.enemies.filter((e) => game.content.enemies[e.enemy]?.role === "boss").map((e) => e.uid) ?? [];
    const fell = [...steps, ...felled].filter((s) => bosses(s.from).some((uid) => !bosses(s.to).includes(uid)) && engine.observe(s.to).run.hp > 0);
    const [ends, turns] = [fell.filter((s) => fight(s.to) === null), fell.filter((s) => fight(s.to) !== null)];
    expect([ends.length > 0, turns.length > 0]).toEqual([true, true]);
    for (const s of ends) expect(sounds(s).filter((x) => x === "keeper.falls").length).toBe(1);
    for (const s of turns) expect(sounds(s)).not.toContain("keeper.falls");
  });
});

describe("the foes' voices", () => {
  const foes = Object.values(game.content.enemies);
  const voice = (id: string) => voiceOf(id)?.sound;

  // Regression (2026-12-22): foes with bodies of their own spoke by their weight, so three small eels sounded like a boss.
  it("every foe has one named for it, that it can still be heard in as it goes", () => {
    expect(foes.filter((f) => voiceOf(f.id) === null).map((f) => f.id)).toEqual([]);
    for (const f of foes) {
      const { sound, rate } = voiceOf(f.id)!;
      expect([f.id, sound in audio.sounds, rate * GOING >= 0.5 && rate <= 2]).toEqual([f.id, true, true]);
    }
  });

  it("no two shapes of one boss share theirs, nor do two kinds that stand together", () => {
    const traits = (id: string) => ((game.content.enemies[id as keyof typeof game.content.enemies]!.mech as { foes?: Trait[] } | undefined)?.foes ?? []);
    const risen = (r: Rise): readonly string[] => ("held" in r ? [...r.held, ...r.spent] : r);
    const changing = foes.filter((f) => traits(f.id).some((t) => t.is === "returns"));
    expect(changing.length).toBeGreaterThan(0);
    for (const f of changing) {
      const shapes = [f.id, ...new Set(traits(f.id).flatMap((t) => (t.is === "returns" ? t.then.flatMap(risen) : [])))];
      expect(shapes.length).toBeGreaterThan(2);
      expect([f.name, new Set(shapes.map(voice)).size]).toEqual([f.name, shapes.length]);
    }
    for (const c of Object.values(game.content.cases)) {
      const kinds = [...new Set(c.enemies.map((e) => e.enemy))];
      expect([c.name, new Set(kinds.map((id) => JSON.stringify(voiceOf(id)))).size]).toEqual([c.name, kinds.length]);
    }
  });

  // Marked from film, 2026-12-23: a post and a crab struck with one sound.
  it("no two kinds that stand together strike with the same sound", () => {
    const strikesWith = (id: string) => JSON.stringify(biteOf(id, null));
    expect(foes.filter((f) => biteOf(f.id, null) === null).map((f) => f.id)).toEqual([]);
    for (const f of foes) for (const a of f.pattern.actions) {
      const { sound, rate } = biteOf(f.id, a.id)!;
      expect([a.id, sound in audio.sounds, rate >= 0.5 && rate <= 2, audio.sounds[sound]!.variants]).toEqual([a.id, true, true, 3]);
    }
    for (const c of Object.values(game.content.cases)) {
      const kinds = [...new Set(c.enemies.map((e) => e.enemy))];
      expect([c.name, new Set(kinds.map(strikesWith)).size]).toEqual([c.name, kinds.length]);
    }
  });

  // Regression (the cue log of a slow page, 2026-12-22): of three eels brought in one frame two were heard.
  it("each of several that come in together is heard, though one frame brings them all", () => {
    const came = felled.map((s) => s.heard.filter((h) => h.sound.startsWith("voice.") && h.gain === -2));
    expect(came.map((c) => c.length)).toContain(3);
    for (const c of came) expect(new Set(c.map((h) => `${h.sound} ${h.after}`)).size).toBe(c.length);
  });

  it("a foe that falls is heard lower than it came", () => {
    const fell = steps.flatMap((s) => {
      const before = fight(s.from);
      const after = fight(s.to);
      const gone = before === null || after === null ? [] : before.enemies.filter((e) => !after.enemies.some((x) => x.uid === e.uid));
      return gone.length === 1 && s.key.startsWith("play:") ? [{ s, own: voiceOf(gone[0]!.enemy)! }] : [];
    });
    expect(fell.length).toBeGreaterThan(5);
    for (const { s, own } of fell) expect(s.heard.some((h) => h.sound === own.sound && Math.abs(h.rate! - own.rate * GOING) < 1e-9)).toBe(true);
  });
});

describe("what is laid behind another sound", () => {
  // Regression (2026-12-23): at Fast each came in half its time. The first note of the wick's figure fell before the last of
  // the two that `wick.catch` has in it, and of three eels that one slow frame brought two were heard, the shell playing a
  // sound once in 40 ms.
  it("keeps its distance at Fast, where no sound plays quicker", async () => {
    // A fight won on 1 energy, the lantern lit before it: the wick catches, and there is a note for each light.
    const last = withEnergy(table(["beam", "fold", "fold", "fold"], { room: "1_steps", hp: 1, lit: 2 }), 2), lit = act(last, engine.legal(engine.observe(last)).find((l) => l.key.startsWith("play:1:"))!.key)!;
    const figure = (sound: string): boolean => sound === "wick.catch" || sound === "note.high";
    expect((await apart(lit, "fast", figure)).slice(0, 3)).toEqual([0, 290, 405]);
    const voices = (s: Step) => s.heard.filter((h) => h.sound.startsWith("voice.") && h.gain === -2);
    const eels = felled.find((s) => voices(s).length === 3)!;
    expect(await apart(eels, "fast", (x) => x === voices(eels)[0]!.sound, 2000)).toEqual([0, 45, 90]);
  });
});

describe("the player's own hand on the page", () => {
  const control = (id: string) => ({ kind: "control", id }) as const, card = { kind: "card", id: "3", zone: "hand" } as const;
  it("is heard on a card and a control, and leaves what an action does to the action's own sound", () => {
    setInputKind("keys", undefined);
    const asked = [...(["over", "lift", "back", "refused"] as const).map((what) => audio.touch!(what, card)), audio.touch!("over", control("new-run")), audio.touch!("press", control("new-run"))];
    for (const a of asked) expect(Object.keys(audio.sounds)).toContain(a?.sound);
    vi.useFakeTimers();
    const over = [1, 2, 3, 4, 5, 6, 7, 8].map(() => (vi.advanceTimersByTime(600), audio.touch!("over", card)!.rate));
    vi.useRealTimers();
    for (let i = 1; i < over.length; i++) expect(over[i]).not.toBe(over[i - 1]);
    for (const id of ["end-turn", "endTurn:", "travel:1a", "takeCard:moth_beam", "play:3:e1"]) expect([id, audio.touch!("press", control(id))]).toEqual([id, null]);
  });
});

describe("a turn of many plays", () => {
  const pitch = (n: number, turn: number) => climb(n, turn)[0]!.rate * NOTES[climb(n, turn)[0]!.sound]!;

  it("is a turn like any other for three plays, climbs from the fourth, and never strikes one note twice running", () => {
    for (const turn of [1, 2, 3]) {
      for (const n of [1, 2, 3]) expect(climb(n, turn)).toEqual([]);
      for (let n = 5; n <= 10; n++) expect(pitch(n, turn)).toBeGreaterThan(pitch(n - 1, turn));
      for (let n = 11; n <= 40; n++) expect(pitch(n, turn)).not.toBeCloseTo(pitch(n - 1, turn), 1);
    }
    expect(new Set([1, 2, 3].map((turn) => pitch(4, turn).toFixed(1))).size).toBe(3);
  });

  // Regression (the listener's check, 2026-12-22): with Dawn Chorus in play every card drawn was a thud at one pitch.
  it("a row of hits no card struck gets lighter and higher", () => {
    let state = engine.newRun({ seed: 12, difficulty: "regular", variant: null }, engine.profiles.fresh);
    while (fight(state) === null) state = act(state, engine.legal(engine.observe(state)).find((l) => !/flint/.test(l.key))!.key)!.to;
    state = structuredClone(state);
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    for (const [n, card, tier] of [[900, "moth_chorus", 0], [901, "moth_bonfire", 0]] as const) {
      const uid = n as never;
      state.run.deck[uid] = { uid, card: card as never, tier, lifetime: "run", origin: String(n) as never };
      state.screen.enc.piles.hand.push({ uid, paired: false });
    }
    state.screen.enc.player.energy = 9;
    state.screen.enc.enemies.splice(1);
    state.screen.enc.enemies[0]!.hp = 400;
    const laid = act(state, "play:900")!;
    const drawn = act(laid.to, "play:901")!.heard.filter((h) => h.sound === "blow.stray" || h.sound === "blow.held");
    expect(drawn.length).toBeGreaterThan(2);
    for (let i = 1; i < drawn.length; i++) {
      expect(drawn[i]!.gain!).toBeLessThan(drawn[i - 1]!.gain!);
      expect(drawn[i]!.rate!).toBeGreaterThan(drawn[i - 1]!.rate!);
    }
  });
});

describe("what gives way to what", () => {
  // The listener's check, 2026-12-23: a keeper's music covered the blows.
  it("the music stands well back under every blow, further under a heavy one, and pointing at a thing is far under both", () => {
    const blows = steps.flatMap((s) => s.heard).filter((h) => /^(blow|weight|hurt)\.\w/.test(h.sound) && (h.gain ?? 0) >= -2 && !["hurt.low", "hurt.hush"].includes(h.sound));
    expect(blows.length).toBeGreaterThan(200);
    for (const h of blows) expect([h.sound, (h.dip ?? 0) >= 4]).toEqual([h.sound, true]);
    const under = (sound: string) => Math.max(0, ...blows.filter((h) => h.sound === sound).map((h) => h.dip ?? 0));
    expect(under("weight.1")).toBeGreaterThan(under("blow.first"));
    expect(under("hurt.3")).toBeGreaterThan(under("hurt.1"));
  });

  it("a blow struck at every play is struck at another pitch each time", () => {
    const struck = steps.flatMap((s) => s.heard.filter((h) => h.sound === "card.lay"));
    const alike = struck.filter((h, i) => i > 0 && h.rate === struck[i - 1]!.rate).length;
    expect(alike / struck.length).toBeLessThan(0.1);
  });
});

describe("the beds", () => {
  const under = (page: Parameters<typeof audio.bed>[0], act: number | null, part?: number) => audio.bed(page, { act, boss: part !== undefined, ...(part === undefined ? {} : { part }) });
  /** The beds of a fight begun at case `id`. */
  const inFight = (id: string, a: number, hp?: number) => {
    const state = newRun(game, { seed: seed(3), difficulty: "regular" });
    state.run.act = a as ActNo;
    state.run.hp = hp ?? state.run.hp;
    startEncounter({ game, state, log: createLog(false) }, { caseId: id as never, soured: false, street: null });
    const obs = engine.observe(state);
    return { beds: audio.bed("fight", audio.at!(obs)) as readonly string[], soon: audio.soon!("run", audio.at!(obs)) };
  };

  it("a fight has its act's tune over the sea, from its beginning or its middle, a hard one a pulse in step with it, and a keeper's neither", () => {
    const heard = new Map<string, number>();
    for (const c of Object.values(game.content.cases)) {
      const { beds, soon } = inFight(c.id, c.act), own = beds.filter((b) => b.startsWith("tune.") || b.startsWith("hard."));
      expect([c.id, beds[0]]).toEqual([c.id, `sea.${c.act}`]);
      if (c.tier === "boss") expect([c.id, own]).toEqual([c.id, []]);
      else if (c.tier === "elite") expect([c.id, own]).toEqual([c.id, [`tune.${c.act}`, `hard.${c.act}`]]);
      else expect([c.id, own.length, [`tune.${c.act}`, `tune.${c.act}.half`].includes(own[0]!)]).toEqual([c.id, 1, true]);
      // What a fight will want is drawn before it.
      for (const b of beds) expect([c.id, b, soon.includes(b)]).toEqual([c.id, b, true]);
      if (c.tier === "normal") heard.set(own[0]!, (heard.get(own[0]!) ?? 0) + 1);
    }
    for (const act of [1, 2, 3]) {
      expect(Math.min(heard.get(`tune.${act}`)!, heard.get(`tune.${act}.half`)!)).toBeGreaterThan(5);
      const [tune, hard] = [audio.beds[`tune.${act}`] as { seconds: number }, audio.beds[`hard.${act}`] as { seconds: number }];
      expect(hard).toMatchObject({ layerOf: `tune.${act}` });
      expect((tune.seconds / hard.seconds) % 1).toBe(0);
    }
  });

  it("no tune has the third of the chord in it: a D, an E, a G, an A or a C, which the climb and the wick sound well over", () => {
    for (const score of Object.values(SCORES)) for (const [, note] of Object.values(score).flat()) expect(["D", "E", "G", "A", "C"]).toContain(String(note).replace(/\d/, ""));
  });

  /** The page and where the run stands, for each place that has a tune of its own. */
  const places = (act: number) => {
    const over = (result: string) => audio.at!({ run: { act }, road: { choice: null }, screen: { view: "over", result } } as never);
    const night = (choice: unknown) => audio.at!({ run: { act }, road: { choice }, screen: { view: "board" } } as never), at = { act, boss: false };
    return { title: audio.bed("title", { act: null, boss: false }), chart: audio.bed("run", night(null)), water: audio.bed("run", night({})), fight: inFight(Object.values(game.content.cases).find((c) => c.act === act && c.tier === "normal")!.id, act).beds, keeper: under("fight", act, 1), cove: audio.bed("rest", at), shop: audio.bed("service", { ...at, who: "shop" }), lost: audio.bed("ending", over("lost")), won: audio.bed("ending", over("won")) } as Readonly<Record<string, readonly string[]>>;
  };

  // The listener's check, 2026-12-23: a chart, a shop and a last page were the same surf with a few notes on it.
  it("every place has a tune of its own over the act's sea, none shorter than a minute and a half", () => {
    for (const act of [1, 2, 3]) {
      const all = Object.entries(places(act)), tunes = all.map(([, beds]) => beds[1]);
      expect(new Set(tunes).size).toBe(all.length);
      for (const [place, beds] of all) {
        expect([place, beds.length, beds[0]]).toEqual([place, 2, place === "title" ? "sea.1" : `sea.${act}`]);
        for (const b of beds) expect([b, (audio.beds[b] as { seconds: number }).seconds >= 90]).toEqual([b, true]);
      }
    }
  });

  it("a place one comes back to goes on where it was, and a layer is as long as what it lies on", () => {
    for (const act of [1, 2, 3]) for (const place of ["chart", "shop", "cove", "water"]) expect(audio.beds[`${place}.${act}`]).toMatchObject({ layerOf: `sea.${act}` });
    for (const [name, b] of Object.entries(audio.beds)) if ("layerOf" in b && b.layerOf !== undefined) expect([name, ((audio.beds[b.layerOf] as { seconds: number }).seconds / (b as { seconds: number }).seconds) % 1]).toEqual([name, 0]);
  });

  it("a keeper's music is in two parts, and a fight just won has the sea alone", () => {
    for (const act of [1, 2, 3]) {
      expect(under("fight", act, 2)).toEqual([`sea.${act}`, `keeper.${act}`, `keeper.${act}.late`]);
      expect(audio.beds[`keeper.${act}.late`]).toMatchObject({ layerOf: `keeper.${act}` });
      expect(under("fight", act)).toEqual([`sea.${act}`]);
    }
  });

  it("the second part waits for the Whale's Heart to be under half its health, not for a Rib", () => {
    const inside = structuredClone(felled.find((f) => f.from.run.act === 3 && engine.observe(f.to).screen.view === "encounter" && f.to.screen.screen === "encounter" && f.to.screen.enc.enemies.length === 4)!.to);
    const part = (): number | undefined => audio.at!(engine.observe(inside)).part;
    if (inside.screen.screen !== "encounter") throw new Error("the fight is over");
    const { enemies } = inside.screen.enc;
    for (const rib of enemies.slice(0, 3)) rib.hp = 5;
    expect(part()).toBe(1);
    enemies[3]!.hp = 5;
    expect(part()).toBe(2);
  });

  it("rings the Mother of Bells a true course: sixty rows, none twice, home at the end", () => {
    const rows = plainBob();
    expect(new Set(rows.map(String)).size).toBe(60);
    expect(rows.at(-1)).toEqual([0, 1, 3, 2, 5, 4]);
  });
});
