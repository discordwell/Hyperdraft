// How the last fight ends, heard and laid out event by event with the page's own replay (2026-12-23): walking away from the
// open door, the win, and the plates while the spiders run into the cage.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/last-moments.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Delivered } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { soundOf } from "../../audio/cues.ts";
import { BOSSES_LATER } from "../acts.ts";
import { audio } from "../audio.ts";
import { GOING } from "../beats.tsx";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import { WALKS_OFF } from "../room-door.ts";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { stanced } from "../skin/foe-acts.ts";
import { LEAVES } from "../skin/acts.ts";
import { ROOM_DOOR_ART } from "../skin/names.ts";
import { encounterOf, fightLayout, sceneWith } from "../table.tsx";
import { atTheDoor, cageBursts, caught, caughtPart, press } from "./last-room.ts";

const FRAME = 50;
const desk = boxFor({ w: 1728, h: 934 }, "desk"), phone = boxFor({ w: 844, h: 390 }, "phone");
if (!desk.ok || !phone.ok) throw new Error("no box");

/** What a step sounds like and shows, ms from the press on, a picture each `FRAME`. */
function told(from: BeastState, key: string, motion: "full" | "reduced" = "full") {
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
  store.setSettings({ motion });
  store.loadFixture(JSON.parse(JSON.stringify(from)) as BeastState);
  const began = clock.now();
  const heard: { readonly sound: string; readonly at: number }[] = [], beats: { readonly beat: string; readonly at: number; readonly pose?: string }[] = [];
  store.replayer.subscribe((d: Delivered<Shape["event"]>) => {
    const at = clock.now() - began;
    const own = d.cue.t === "event" ? soundOf(d.cue.event as unknown as GameEvent) : null;
    const sounds = (d.beats ?? []).flatMap((b) => (b.beat === "sound" ? [b] : []));
    if (own !== null && !sounds.some((b) => b.instead)) heard.push({ sound: own, at });
    for (const b of sounds) heard.push({ sound: b.sound, at: at + (b.after ?? 0) });
    for (const b of d.beats ?? []) beats.push({ beat: b.beat, at: at + ("after" in b ? (b.after ?? 0) : 0), ...(b.beat === "pose" ? { pose: b.pose } : {}) });
  });
  const pages: { readonly at: number; readonly m: Model }[] = [];
  const see = () => void pages.push({ at: clock.now() - began, m: store.getSnapshot().model as Model });
  store.send({ kind: "act", key: key as never });
  see();
  while (store.replayer.busy() && clock.now() - began < 60_000) {
    clock.advance(FRAME);
    see();
  }
  return { heard, beats, pages, turns: beats.filter((b) => b.beat === "cut").map((b) => b.at) };
}
const TILL = ["fight.won", "cash.register", "cash.double", "coins.in"];
const ends = (s: BeastState): string => client.engine.legal(client.engine.observe(s)).map((l) => l.key as string).find((k) => k.startsWith("endTurn:") && !k.endsWith("enter"))!;

// Regression (filmed, 2026-12-23): the lights, the fight won, the till and the coins were all heard on the cut to the ending.
describe("the run's last fight won", () => {
  const won = told(caught(press(cageBursts(caughtPart()), "endTurn:press")), "endTurn:press");
  const away = told(atTheDoor(), ends(atTheDoor()));

  it("is heard as what ends it, then nothing, then the ending with its own sound, and no till for a purse nobody sees", () => {
    for (const [how, t, quiet] of [["the spiders shut in", won, GOING.quiet], ["walked away", away, WALKS_OFF.over - WALKS_OFF.out]] as const) {
      expect(t.heard.map((x) => x.sound).filter((s) => TILL.includes(s)), how).toEqual([]);
      const end = t.heard.filter((x) => x.sound === "run.won");
      expect(end.map((x) => x.at), how).toEqual(t.turns);
      expect(t.turns, how).toHaveLength(1);
      expect(t.heard.at(-1), how).toEqual(end[0]);
      expect(end[0]!.at - t.heard.at(-2)!.at, how).toBeGreaterThanOrEqual(quiet);
    }
    const { obs } = away.pages.at(-1)!.m;
    expect(audio.page!("fight", "ending", obs, away.pages.at(-1)!.m)).toBeNull();
  });

  // Regression (filmed, 2026-12-23): the turn ends on the cut, so the card played in it flew off to its pile over the ending's first picture.
  it("sends no card played in its last turn across the ending", () => {
    const e = client.engine;
    const inPile = (s: BeastState): boolean => {
      const o = e.observe(s);
      return o.screen.view === "encounter" && o.screen.discard.some((c) => o.turn!.played.includes(c.uid as number));
    };
    const from = caught(press(cageBursts(caughtPart()), "endTurn:press"));
    const laid = e.legal(e.observe(from)).filter((l) => (l.key as string).startsWith("play:")).map((l) => press(from, l.key as string)).find(inPile)!;
    const t = told(caught(laid), ends(laid));
    expect(t.turns).toHaveLength(1);
    expect(t.beats.filter((b) => b.beat === "card")).toEqual([]);
  });

  // Asked for so (2026-12-23): the ending says he left that room's door open behind him.
  it("leaves the door open behind him as he walks away, his steps and no slam, in some two seconds", () => {
    expect(away.beats.filter((b) => b.beat === "pose").map((b) => b.pose)).toEqual([LEAVES]);
    expect(away.beats.some((b) => b.beat === "defeat")).toBe(false);
    expect(away.heard.map((x) => x.sound)).toEqual(["room.left", "run.won"]);
    expect(away.turns[0]).toBeGreaterThan(1_800);
    expect(away.turns[0]).toBeLessThan(2_800);
    const fights = away.pages.filter((p) => p.m.shown !== null && encounterOf(p.m.shown) !== null);
    expect(fights.length).toBeGreaterThan(30);
    for (const box of [desk.box, phone.box])
      for (const { at, m } of fights) {
        const arts = sceneWith(DRESS)(m, box)!.figures.map((f) => f.art);
        expect(arts.filter((a) => a.startsWith(ROOM_DOOR_ART)), `${at} ms`).toEqual([ROOM_DOOR_ART]);
        expect(arts, `${at} ms`).not.toContain(stanced(ROOM_DOOR_ART, "closed"));
      }
    expect(fights.at(-1)!.m.told?.gate).toBe("leaves");
  });

  it("cuts to the ending at once with motion reduced", () => {
    const still = told(atTheDoor(), ends(atTheDoor()), "reduced");
    expect(still.beats.some((b) => b.beat === "pose" && b.pose === LEAVES)).toBe(false);
    expect(still.heard.map((x) => x.sound)).toEqual(["run.won"]);
  });
});

// Regression (filmed, 2026-12-23): laid again for each that ran in, the plates slid over one another for 1.6 s and none could be read.
it("stands every plate in the row it ends in from the first that runs into the cage, while the bodies run", () => {
  const e = client.engine;
  let from = caughtPart();
  for (let turn = 1; turn <= 6; turn++) from = press(from, "endTurn:press");
  const to = caught(from), uids = encounterOf(e.observe(from))!.enemies.filter((x) => x.enemy === BOSSES_LATER.enemies.spider).map((x) => x.uid as unknown as number);
  expect(uids.length).toBeGreaterThan(2);
  const { shell } = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer }).getSnapshot().model;
  for (const box of [desk.box, phone.box]) {
    const lines = (o: Pick<Model, "shown" | "obs" | "told">) => {
      const l = fightLayout(DRESS, { legal: [], aim: null, rest: null, scene: 0, shell, view: e.present(o.shown === null || o.shown === o.obs ? to : from), ...o } as Model, box)!;
      return uids.map((u) => l.lines.get(u));
    };
    const obs = e.observe(to), shown = e.observe(from), last = lines({ shown: obs, obs, told: null });
    expect(lines({ shown, obs: shown, told: { ran: uids.slice(0, 1), burst: false } }), "with only the first one in").not.toEqual(last);
    for (let n = 1; n <= uids.length; n++) expect(lines({ shown, obs, told: { ran: uids.slice(0, n), burst: false } }), `${n} in`).toEqual(last);
  }
});
