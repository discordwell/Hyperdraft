// What of a fight is heard (heard.ts, sounds.ts): that all it asks for is there to be played, and that how loud a sound is
// says what it means to.

import { describe, expect, it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameAudio } from "../../../../packages/shell/src/game.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { LineState } from "../../mechanics/types.ts";
import { LINE } from "../../mechanics/types.ts";
import { fight } from "../../content/keys.ts";
import { edit, fightOf } from "../../test/helpers/fight.ts";
import { fallsFor, standsIn } from "../bodies.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { BOSS_GOES } from "../skin/plays.ts";
import { CROWD_SOUNDS } from "../sounds.ts";

const audio = client.audio as GameAudio<Shape>;

const DECK = ["ollie", "kickflip", "three_sixty", "fifty_fifty", "nose_grab"] as const;
type Asked = { readonly sound: string; readonly at: number; readonly rate: number };

/** Every sound a fight asks for as its turns are played, each action by the start of its key, and when. */
async function askedIn(state: ReturnType<typeof fightOf>, wants: readonly string[]): Promise<readonly Asked[]> {
  const clock = new ManualClock();
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: true, randomSeed: () => 1, replayer: createReplayer });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  const asked: Asked[] = [];
  store.replayer.subscribe((d) => {
    for (const b of d.beats) if (b.beat === "sound") asked.push({ sound: b.sound, at: d.at + (b.after ?? 0), rate: b.rate ?? 1 });
  });
  for (const want of wants) {
    const key = store.getSnapshot().legal.map((l) => String(l.key)).find((k) => k.startsWith(want));
    expect(key, want).toBeDefined();
    expect(store.press(key as ActionKey)).toBeNull();
    for (let i = 0; i < 4000 && store.getSnapshot().shell.busy; i++) {
      clock.advance(16);
      if (i % 4 === 0) await Promise.resolve();
    }
    clock.advance(400);
  }
  return asked;
}

describe("the fight, heard", () => {
  // A level is added to the bus's: the crowd's were written the other way round, and three people cheering were 14 dB louder
  // than all of them.
  it("has no sound over its bus's own level, and a crowd that grows louder as it grows", () => {
    for (const [id, s] of Object.entries(audio.sounds)) expect(s.level, id).toBeLessThanOrEqual(0);
    for (const kind of ["cheer", "roar"]) for (let n = 1; n < 6; n++) expect(CROWD_SOUNDS[`crowd.${kind}.${n}`]!.level, `${kind} ${n}`).toBeLessThan(CROWD_SOUNDS[`crowd.${kind}.${n + 1}`]!.level);
  });

  it("asks for sounds there are: her tricks, the line's notes, a ride, their blows, and a landing with its way up to it", async () => {
    const asked = await askedIn(fightOf(game, fight("a1-first-boots"), DECK, { act: 1 }), ["play:", "play:", "endTurn:ride", "play:", "play:", "endTurn:land"]);
    for (const a of asked) expect(audio.sounds, a.sound).toHaveProperty([a.sound]);
    const names = new Set(asked.map((a) => a.sound));
    for (const id of ["board.pop", "board.down", "line.note", "board.push", "foes.boots", "foe.comes.2", "land.breath"]) expect(names, id).toContain(id);
    // The way up ends as the blow lands.
    const rise = asked.find((a) => a.sound.startsWith("land.rise"))!, hit = asked.find((a) => a.sound.startsWith("land.hit"))!;
    expect(Math.abs(rise.at + audio.sounds[rise.sound]!.ms / rise.rate - hit.at)).toBeLessThanOrEqual(20);
  });

  it("hears the Mummer's boards meet on her as his blow lands, and twice as big where her line rides", async () => {
    const state = fightOf(game, fight("a3-first-play"), DECK, { act: 3 }), claps = (asked: readonly Asked[]) => asked.filter((a) => a.sound === "board.pop" && asked.some((h) => h.sound.startsWith("her.hurt") && h.at === a.at));
    const cue = claps(await askedIn(state, ["endTurn"])), riding = claps(await askedIn(state, ["play:", "endTurn:ride"]));
    expect(cue.length).toBeGreaterThan(0);
    expect(riding.length).toBeGreaterThan(0);
    expect(Math.max(...riding.map((a) => a.rate))).toBeLessThan(Math.min(...cue.map((a) => a.rate)));
  });

  // He was heard to fall as the log took him off the board, half a second after he lay there.
  it("hears the one a landing fells once, his body on the stones as his fall ends", async () => {
    const state = edit(game, fightOf(game, fight("a1-first-boots"), DECK, { act: 1 }), (es) => {
      es.enc.enemies[0]!.hp = 1;
    });
    const asked = await askedIn(state, ["play:", "endTurn:land:1"]);
    const blow = asked.find((a) => a.sound.startsWith("land.hit"))!, falls = asked.filter((a) => /^foe\.(falls|last)/.test(a.sound));
    expect(falls.map((a) => a.sound)).toEqual(["foe.falls.2"]);
    // The body lies 245 ms into the sound, and he does 320 after the blow's pause, itself 75 to 250.
    const lies = falls[0]!.at + 245 - blow.at;
    expect(lies).toBeGreaterThanOrEqual(320 + 40);
    expect(lies).toBeLessThanOrEqual(320 + 250);
  });

  it("hears one who goes over as a tree does on the stones when he lies there, and not before", async () => {
    standsIn(["brute"]);
    try {
      const state = edit(game, fightOf(game, fight("a2-larder"), DECK, { act: 2 }), (es) => {
        es.enc.enemies[0]!.hp = 1;
      });
      const asked = await askedIn(state, ["play:", "endTurn:land:1"]);
      const blow = asked.find((a) => a.sound.startsWith("land.hit"))!, falls = asked.find((a) => a.sound.startsWith("foe.falls"))!;
      const lies = falls.at + 245 - blow.at, takes = fallsFor("brute");
      expect(takes).toBeGreaterThan(500);
      expect(lies).toBeGreaterThanOrEqual(takes + 40);
      expect(lies).toBeLessThanOrEqual(takes + 250);
    } finally {
      standsIn([]);
    }
  });

  it("hears the Oathless Knight's iron under a blow that strikes him, and his door go to after he lies", async () => {
    standsIn(["oathless"]);
    try {
      const state = edit(game, fightOf(game, fight("a3-oath"), DECK, { act: 3 }), (es) => {
        es.enc.enemies[0]!.hp = 1;
      });
      const asked = await askedIn(state, ["play:", "endTurn:land:1"]);
      const blow = asked.find((a) => a.sound.startsWith("land.hit"))!, falls = asked.find((a) => a.sound.startsWith("foe.falls"))!, doors = asked.filter((a) => a.sound === "foe.door");
      expect(asked.filter((a) => a.sound === "foe.plate").map((a) => a.at)).toEqual([blow.at]);
      expect(doors).toHaveLength(1);
      expect(doors[0]!.at).toBeGreaterThan(falls.at);
    } finally {
      standsIn([]);
    }
  });

  it("hears the Picture Framer's frame under a blow that strikes him, and come apart after he falls", async () => {
    standsIn(["framer"]);
    try {
      const state = edit(game, fightOf(game, fight("a3-hook"), DECK, { act: 3 }), (es) => {
        for (const e of es.enc.enemies) e.hp = 1;
      });
      const asked = await askedIn(state, ["play:", "endTurn:land:2"]);
      const falls = asked.findIndex((a) => a.sound.startsWith("foe.falls")), wreck = asked.filter((a) => a.sound === "foe.wreck");
      expect(asked.filter((a) => a.sound === "foe.frame").map((a) => a.at)).toEqual([asked.find((a) => a.sound.startsWith("land.hit"))!.at]);
      expect(wreck).toHaveLength(1);
      expect(wreck[0]!.at).toBeGreaterThanOrEqual(asked[falls]!.at);
    } finally {
      standsIn([]);
    }
  });

  it("hears Suet's lid go over on the stones as it does, once the blow has let go of him, and before the page goes on", async () => {
    standsIn(["cook"]);
    try {
      const state = edit(game, fightOf(game, fight("a2-boss"), DECK, { act: 2 }), (es) => {
        es.enc.enemies = es.enc.enemies.filter((e) => e.enemy === "cook");
        es.enc.enemies[0]!.hp = 1;
        // His last pot is over: she can land on him.
        Object.assign((es.enc.mech![LINE] as unknown as LineState).spot!.trick!, { n: 0, on: [3, 0] });
      });
      const asked = await askedIn(state, ["play:", "endTurn:land:"]);
      const blow = asked.find((a) => a.sound.startsWith("land.hit"))!, lids = asked.filter((a) => a.sound === "foe.lid");
      expect(lids).toHaveLength(1);
      // It meets them 380 ms into its sound (audio/patches.ts).
      expect(lids[0]!.at + 380).toBeGreaterThan(blow.at + fallsFor("cook"));
      expect(lids[0]!.at + 380).toBeLessThan(blow.at + BOSS_GOES.ms);
    } finally {
      standsIn([]);
    }
  });

  it("hears the Critic's hat and quill come down after he falls", async () => {
    standsIn(["critic"]);
    try {
      const state = edit(game, fightOf(game, fight("a3-review"), DECK, { act: 3 }), (es) => {
        es.enc.enemies[0]!.hp = 1;
      });
      const asked = await askedIn(state, ["play:", "endTurn:land:1"]);
      expect(asked.filter((a) => a.sound === "foe.quill").map((a) => a.at >= asked.find((b) => b.sound.startsWith("foe.falls"))!.at)).toEqual([true]);
    } finally {
      standsIn([]);
    }
  });

  it("hears an Unbending's hammer drop out of his hand after he has gone over", async () => {
    for (const [body, held] of [["knight", "a1-bridge"], ["captain", "a1-orders"]] as const) {
      standsIn([body]);
      try {
        const state = edit(game, fightOf(game, fight(held), DECK, { act: 1 }), (es) => {
          es.enc.enemies[0]!.hp = 1;
        });
        const asked = await askedIn(state, ["play:", "endTurn:land:1"]), over = asked.find((a) => /^(foe\.falls|foe\.last|boss\.falls)/.test(a.sound))!;
        expect(asked.filter((a) => a.sound === "foe.hammer").map((a) => a.at + 440 > over.at), body).toEqual([true]);
      } finally {
        standsIn([]);
      }
    }
  });

  it("hears his blow the deeper the more debts she owes, as each makes it 3 more", async () => {
    const owing = (n: number) => fightOf(game, fight("a3-oath"), DECK, { act: 3, debt: (r) => ({ ...r, owed: Array.from({ length: n }, (_, i) => ({ id: i + 1, god: "flip" as const, blessing: "edge", act: 1, from: "stash" as const })) }) as typeof r });
    const deepest = async (n: number) => Math.min(...(await askedIn(owing(n), ["endTurn", "endTurn", "endTurn"])).filter((a) => a.sound.startsWith("her.hurt")).map((a) => a.rate));
    const none = await deepest(0), one = await deepest(1);
    expect(none).toBe(1);
    expect(one).toBeLessThan(none);
    expect(await deepest(2)).toBeLessThan(one);
  });

  // The least blow that ends her was heard as the least blow, and nothing at all until the page after it.
  it("hears her go down as the blow that ends her lands, and once", async () => {
    const asked = await askedIn(fightOf(game, fight("a1-first-boots"), DECK, { act: 1, hp: 4 }), ["endTurn:ride"]);
    const blow = asked.find((a) => a.sound === "her.hurt.3")!, falls = asked.filter((a) => a.sound === "her.falls");
    expect(falls).toHaveLength(1);
    expect(falls[0]!.at - blow.at).toBeLessThan(400);
  });
});
