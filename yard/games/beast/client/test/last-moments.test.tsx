// How the last fight ends, heard and laid out event by event with the page's own replay (2026-12-23): the
// win, and the plates while the limbs run into the cage.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/last-moments.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Delivered, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { soundOf } from "../../audio/cues.ts";
import { FIGHT_TURNS, PREPARES, RUTH_COMES } from "../../content/act3/script.ts";
import { game } from "../../content/index.ts";
import type { DareState } from "../../mechanics/types.ts";
import { DARE } from "../../mechanics/types.ts";
import { edit } from "../../test/helpers/cage-fixture.ts";
import { BOSSES_LATER } from "../acts.ts";
import { audio } from "../audio.ts";
import { GOING } from "../beats.tsx";
import { HEAD } from "../corners.ts";
import { DRESS } from "../dress.tsx";
import { scriptRoom } from "../fight.tsx";
import client from "../index.tsx";
import { boxOf, freeAt } from "../numbers.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { linesAt, timed } from "../script-lines.ts";
import { scriptNow, scriptTurn } from "../script-shots.ts";
import { spotsNow } from "../script-stage.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import type { CagedScene } from "../skin/theatre.tsx";
import { DESK, cagedOf, encounterOf, fightLayout, pageObs, sceneWith, standing, wonByThisStep } from "../table.tsx";
import { cageBursts, caught, caughtPart, limbsIn, press } from "./last-room.ts";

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
const TILL = ["fight.won", "cash.register", "cash.double", "coins.in"];
const ends = (s: BeastState): string => client.engine.legal(client.engine.observe(s)).map((l) => l.key as string).find((k) => k.startsWith("endTurn:"))!;

// Regression (filmed, 2026-12-23): the lights, the fight won, the till and the coins were all heard on the cut to the ending.
describe("the run's last fight won", () => {
  const won = told(caught(press(cageBursts(caughtPart()), "endTurn:press")), "endTurn:press");

  it("is heard as what ends it, then nothing, then the ending with its own sound, and no till for a purse nobody sees", () => {
    expect(won.heard.map((x) => x.sound).filter((x) => TILL.includes(x))).toEqual([]);
    const end = won.heard.filter((x) => x.sound === "run.won");
    expect(end.map((x) => x.at)).toEqual(won.turns);
    expect(won.turns).toHaveLength(1);
    expect(won.heard.at(-1)).toEqual(end[0]);
    expect(end[0]!.at - won.heard.at(-2)!.at).toBeGreaterThanOrEqual(GOING.quiet);
    const { m } = won.pages.at(-1)!;
    expect(audio.page!("fight", "ending", m.obs, m)).toBeNull();
  });

  // Regression (filmed, 2026-12-24): the cage stood open round the last of them for one picture as the page turned.
  it("has every limb shut in stay so until the page has turned", () => {
    const shut = won.published.filter((m) => encounterOf(pageObs(m)) !== null).map((m) => cagedOf(m).length);
    expect(shut.at(-1)).toBeGreaterThan(shut[0]!);
    expect(shut.filter((n, i) => n < (shut[i - 1] ?? 0))).toEqual([]);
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

// Regression (filmed, 2026-12-23): laid again for each that ran in, the plates slid over one another for 1.6 s and none could be read.
// Regression (filmed, 2026-12-23): those in the cage were laid again too, moved before they had shrunk, and a leg stood out at its left.
it("stands every plate in the row it ends in from the first that runs into the cage, and each that is in where it ends in there, while the bodies run", () => {
  const e = client.engine;
  let from = caughtPart();
  for (let turn = 2; turn <= 6; turn++) from = press(from, "endTurn:press");
  const to = caught(from), uids = encounterOf(e.observe(from))!.enemies.filter((x) => x.enemy === BOSSES_LATER.enemies.spider).map((x) => x.uid as unknown as number);
  expect(uids.length).toBeGreaterThan(2);
  const { shell } = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer }).getSnapshot().model;
  for (const box of [desk.box, phone.box]) {
    const laid = (o: Pick<Model, "shown" | "obs" | "told">) => fightLayout(DRESS, { legal: [], aim: null, rest: null, scene: 0, shell, view: e.present(o.shown === null || o.shown === o.obs ? to : from), ...o } as Model, box)!;
    const lines = (o: Parameters<typeof laid>[0]) => uids.map((u) => laid(o).lines.get(u));
    const obs = e.observe(to), shown = e.observe(from), there = laid({ shown: obs, obs, told: null }), last = lines({ shown: obs, obs, told: null });
    // Each of them has kept its place since it came in (shares.ts `inRanks`, 2026-12-24), and its plate with it.
    expect(lines({ shown, obs: shown, told: null }), "with none in").toEqual(last);
    for (let n = 1; n <= uids.length; n++) {
      const told = { ran: uids.slice(0, n), burst: false }, now = laid({ shown, obs, told });
      expect(lines({ shown, obs, told }), `${n} in`).toEqual(last);
      expect(now.cage, `${n} in`).toEqual(there.cage);
      for (const u of told.ran) expect(now.stands.get(thingFigure(u)), `${n} in, ${u}`).toEqual(there.stands.get(thingFigure(u)));
    }
  }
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

// Regression (filmed, 2026-12-23): on a phone the "+63" of a burst lay on the signs that stand over each plate.
it("puts what a burst gives back over the sign of each on a phone, and so over all that stands on its plate, in one row", () => {
  setInputKind("touch", undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
  store.loadFixture(cageBursts(caughtPart()));
  store.settleNow();
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: phone.box }, createElement(Page, { box: phone.box }))));
  setInputKind("mouse", undefined);
  const l = fightLayout(DRESS, store.getSnapshot().model as Model, phone.box) as PhoneFightLayout;
  const caged = l.things.filter((t) => t.stand === "cage");
  expect(caged.length).toBeGreaterThan(2);
  const tops = caged.map((t) => Number(new RegExp(`data-lands-on="${t.figure}"[^>]*?;top:([\\d.]+)px`).exec(page)?.[1]));
  const signs = caged.map((t) => l.phone.intents.get(t.uid)!), px = 24;
  const put = signs.reduce<Rect[]>((laid, r, i) => [...laid, freeAt(boxOf("heal", 63, px), { x: r.x + r.w / 2, y: tops[i]! - 0.35 * px }, { x: 6, y: 6, w: 832, h: 378 }, [...signs, ...laid])], []);
  put.forEach((r, i) => expect(r.y + r.h).toBeLessThanOrEqual(signs[i]!.y));
  // Its sign goes up over its head as it gets out, while the number still stands.
  const out = fightLayout(DRESS, { ...(store.getSnapshot().model as Model), told: { ran: [], burst: true } } as Model, phone.box) as PhoneFightLayout;
  expect(out.things.filter((t) => t.stand === "cage")).toEqual([]);
  put.forEach((r, i) => expect(r.y + r.h, "over its sign once it is out").toBeLessThanOrEqual(out.phone.intents.get(caged[i]!.uid)!.y));
  expect(new Set(put.map((r) => r.y)).size).toBe(1);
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

// As asked (2026-12-24): the machine's window opened at the picture's top right, under the strip's keys and over his health and the
// prices of the cells he had shut.
it("opens the machine's window under the strip and over no number and no sign that counts, whether he shuts them in or not", () => {
  const e = client.engine, { shell } = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer }).getSnapshot().model;
  const boxes = ([[1728, 934], [1440, 900], [1280, 720], [1024, 768], [844, 390], [712, 300]] as const).map(([w, h]) => boxFor({ w, h }, w < 900 ? "phone" : "desk"));
  // What Ruth types is told as the turn before ends, over the page as it stands then.
  const typing = told(press(caughtPart(), "endTurn:press"), "endTurn:press").pages.findLast((x) => scriptNow(x.m)?.turn === PREPARES)!.m;
  for (const shuts of [false, true]) {
    const types: number[] = [];
    const seen: { readonly turn: number | null; readonly m: Model }[] = [{ turn: PREPARES, m: typing }];
    for (let s = press(press(caughtPart(), "endTurn:press"), "endTurn:press"); s.screen.screen === "encounter"; s = press(shuts ? limbsIn(s, 9999) : s, "endTurn:press")) {
      const obs = e.observe(s);
      seen.push({ turn: scriptTurn(obs), m: { legal: [], aim: null, rest: null, scene: 0, shell, view: e.present(s), obs, shown: obs, told: null } as unknown as Model });
    }
    for (const { turn, m } of seen) {
      if (turn === null || !linesAt(turn, true).some((x) => x.by === "screen" || x.by === "terminal")) continue;
      types.push(turn);
      const things = standing(m).map((x) => ({ uid: x.uid as unknown as number, enemy: x.enemy as string }));
      const enemyOf = (uid: number): string => [...things, ...cagedOf(m)].find((x) => x.uid === uid)!.enemy;
      for (const b of boxes) {
        if (!b.ok) throw new Error("no box");
        const l = fightLayout(DRESS, m, b.box)!, { spots, clear } = spotsNow(scriptRoom({ m, l, things, enemyOf, g: game, dares: null }), null), at = spots.machine;
        const size = `${b.box.size.w} by ${b.box.size.h}, turn ${turn}, ${shuts ? "each shut in" : "all loose"}`;
        if (process.env["SHOWS"] !== undefined) console.log(size, [at, spots.lid].map((r) => JSON.stringify([r.x, r.y, r.w, r.h].map(Math.round))).join(" lid "), JSON.stringify(clear.map((r) => [r.x, r.y, r.w, r.h].map(Math.round))));
        if (!("phone" in l)) expect.soft(at.y, size).toBeGreaterThanOrEqual(HEAD);
        // The smallest phone has no place for it that is free.
        if (b.box.size.w > 712) expect.soft(clear.filter((r) => r.x < at.x + at.w && at.x < r.x + r.w && r.y < at.y + at.h && at.y < r.y + r.h), size).toEqual([]);
      }
    }
    expect(types).toEqual([PREPARES, ...FIGHT_TURNS]);
  }
});
