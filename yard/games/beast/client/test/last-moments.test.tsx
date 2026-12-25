// How the last fight ends, heard and laid out event by event with the page's own replay (2026-12-23): the
// win, and the plates while the limbs run into the cage.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/last-moments.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Delivered } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { soundOf } from "../../audio/cues.ts";
import { PREPARES, RUTH_COMES } from "../../content/act3/script.ts";
import { game } from "../../content/index.ts";
import type { DareState } from "../../mechanics/types.ts";
import { DARE } from "../../mechanics/types.ts";
import { edit } from "../../test/helpers/cage-fixture.ts";
import { BOSSES_LATER } from "../acts.ts";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import { linesAt, timed } from "../script-lines.ts";
import { scriptNow } from "../script-shots.ts";
import type { BeastState, Model, Shape } from "../shape.tsx";
import type { CagedScene } from "../skin/theatre.tsx";
import { DESK, cagedOf, encounterOf, pageObs, sceneWith, standing, wonByThisStep } from "../table.tsx";
import { cageBursts, caught, caughtPart, press } from "./last-room.ts";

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
  // All it publishes, a page that stood for no time too: a turn of the page keeps the last of them on the glass.
  const published: Model[] = [];
  store.subscribe(() => void published.push(store.getSnapshot().model as Model));
  store.send({ kind: "act", key: key as never });
  see();
  while (store.replayer.busy() && clock.now() - began < 60_000) {
    clock.advance(FRAME);
    see();
  }
  return { heard, beats, pages, published, turns: beats.filter((b) => b.beat === "cut").map((b) => b.at) };
}
const ends = (s: BeastState): string => client.engine.legal(client.engine.observe(s)).map((l) => l.key as string).find((k) => k.startsWith("endTurn:"))!;

// Regression (filmed, 2026-12-23): the lights, the fight won, the till and the coins were all heard on the cut to the ending.
describe("the run's last fight won", () => {
  const won = told(caught(press(cageBursts(caughtPart()), "endTurn:press")), "endTurn:press");

  // Regression (filmed, 2026-12-24): the cage stood open round the last of them for one picture as the page turned.
  it("has every limb shut in stay so until the page has turned", () => {
    const shut = won.published.filter((m) => encounterOf(pageObs(m)) !== null).map((m) => cagedOf(m).length);
    expect(shut.at(-1)).toBeGreaterThan(shut[0]!);
    expect(shut.filter((n, i) => n < (shut[i - 1] ?? 0))).toEqual([]);
  });

  // As asked (2026-12-24): once the run is won nothing costs anything any more. Two dares lost as he walked away took 17 of
  // his health in the won run, and held the page so long that he stood at home again before it went.
  it("costs him nothing for a dare still open or a forfeit booked, however little health he has, and tells of none", () => {
    for (const [how, from, plain] of [["the limbs shut in", caught(press(cageBursts(caughtPart()), "endTurn:press")), won]] as const)
      for (const hp of [1, 10, 60]) {
        const owing = edit(from, (es) => {
          es.run.hp = hp;
          const d = es.enc.mech![DARE] as unknown as DareState;
          d.open.push({ bet: 99, forfeit: 7, pays: 5, card: -1, from: 0 });
          d.due.push(10);
        }, game) as BeastState;
        const after = press(owing, ends(owing));
        expect([after.screen.screen === "over" && after.screen.result, after.run.hp], `${how} at ${hp}`).toEqual(["won", hp]);
        const t = told(owing, ends(owing));
        expect([t.heard, t.turns], `${how} at ${hp}`).toEqual([plain.heard, plain.turns]);
      }
  });
});

// Regression (filmed, 2026-12-23): the cage's gate is no longer open beside them, and they stood at its left with a leg through it.
it("has those the last door shuts in the middle of their cell", () => {
  const shut = told(caught(press(cageBursts(caughtPart()), "endTurn:press")), "endTurn:press").pages.filter((p) => wonByThisStep(p.m) && cagedOf(p.m).length > (encounterOf(p.m.shown)?.caged?.length ?? 0));
  expect(shut.length).toBeGreaterThan(3);
  for (const { box } of [desk, phone])
    for (const { m } of shut) {
      const { figures, cage } = sceneWith(DRESS)(m, box) as CagedScene;
      const xs = figures.filter((f) => f.kind === "down" && f.feet.x > cage!.x && f.feet.x < cage!.x + cage!.w).map((f) => f.feet.x);
      expect(xs.length).toBeGreaterThan(2);
      expect(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - (cage!.x + cage!.w / 2))).toBeLessThan(2);
    }
});

// As asked (2026-12-25): his turn to prepare, and as it ends Ruth comes in, the two of them talk, she types and asks, and only
// then does the first limb come.
it("has Ruth in, all that is said and typed read, and only then the first of the five turns", () => {
  const from = press(caughtPart(), "endTurn:press"), { pages } = told(from, "endTurn:press");
  const turnOf = (m: Model): number => encounterOf(m.shown ?? m.obs)!.turn, limb = (m: Model): boolean => standing(m).some((x) => x.enemy === BOSSES_LATER.enemies.spider);
  const drawn = pages.map((p) => ({ at: p.at, turn: turnOf(p.m), now: scriptNow(p.m), her: standing(p.m).some((x) => x.uid !== DESK && x.enemy === BOSSES_LATER.enemies.terminal), limb: limb(p.m) }));
  expect(drawn[0]).toMatchObject({ limb: false });
  const talk = drawn.filter((p) => p.now?.held?.turn === PREPARES);
  expect(new Set(talk.map((p) => p.now!.held!.line)).size).toBe(RUTH_COMES.length);
  expect(talk.every((p) => p.her && !p.limb)).toBe(true);
  const typed = drawn.filter((p) => p.now?.turn === PREPARES && p.now.waits);
  expect(typed.length).toBeGreaterThan(Math.max(...timed(linesAt(PREPARES, true)).map((x) => x.upto)) / FRAME - 3);
  expect(typed.every((p) => !p.limb)).toBe(true);
  const comes = drawn.find((p) => p.limb)!;
  expect(comes.at).toBeGreaterThan(typed.at(-1)!.at);
});

