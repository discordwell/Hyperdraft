// The Doorman and the last room: SCP-3125's script, its fights, and which of them a run brings (KEPT.md B26, B34, R17).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/last-room.test.tsx

import { act, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { bossesOf, dealtAct, type GameEvent, type GameState, NEW_PROFILE, newRun, type Profile, profileAfterRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Delivered, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { soundOf } from "../../audio/cues.ts";
import { RISEN } from "../../content/act3/index.ts";
import { AFTER_FIVE, CLOSING, FIGHT_TURNS, PREPARES, RUTH_COMES, SCRIPT, type ScriptLine } from "../../content/act3/script.ts";
import { DRAWN, WAYS } from "../../content/act3/ways.ts";
import { GATE_DECKS } from "../../content/gate-decks.ts";
import { game } from "../../content/index.ts";
import { CAGE, DARE, type DareState, GATE_WAYS, type GateWay } from "../../mechanics/types.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { atAct, BOSSES_LATER, comesBy } from "../acts.ts";
import { audio } from "../audio.ts";
import { DRESS } from "../dress.tsx";
import { engine, goesOn } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { beforeGate } from "../gate.ts";
import { wayOf } from "../how-he-comes.tsx";
import client from "../index.tsx";
import { CLOSES_ON, linesAt, readsIn, sceneAt, sceneHold, STANDS, type Timed, timed } from "../script-lines.ts";
import { cutOf, scriptNow } from "../script-shots.ts";
import { heardBetween, ScriptAt, scriptBeats, ScriptOver, scriptSpots } from "../script-stage.tsx";
import { type BeastEvent, type BeastState, type CageTold, HERO, type Model, type Shape, thingFigure } from "../shape.tsx";
import { lidNow, lidOf } from "../skin/lid.ts";
import { enterDown, mouthOf } from "../skin/saying.ts";
import type { CagedScene } from "../skin/theatre.tsx";
import { toldAfter } from "../slice.tsx";
import { cagedOf, DESK, encounterOf, fightLayout, pageObs, sceneWith, type Stand, standing, wonByThisStep } from "../table.tsx";
import { cageBursts, caught, caughtPart, press } from "./last-room.ts";
import { openDocument } from "./small-dom.ts";

const FRAME = 50;

// The last room's lines on the stage (script-lines.ts, script-stage.tsx): every one of them whole, letter for letter, in its
// order, from who says it.
describe("the script", () => {
  const TURNS = Object.keys(SCRIPT).map(Number);
  const stand = (id: string, x: number, height: number): Stand => ({ id, feet: { x, y: 560 }, height, intent: { x, y: 560 - height } }) as Stand;
  const DESK = { him: stand("hero", 170, 420), her: stand("e9", 1550, 230), room: { x: 10, y: 66, w: 1708, h: 510 }, clear: [], phone: false };
  const spots = scriptSpots(DESK);

  const PLAIN: Readonly<Record<string, string>> = { "&#x27;": "'", "&quot;": '"', "&amp;": "&", "&gt;": ">", "&lt;": "<" };
  /** The lines a moment draws, by who says each: their words as the page holds them. */
  const drawn = (lines: readonly Timed[], ms: number): readonly { readonly by: string; readonly text: string }[] =>
    [...renderToStaticMarkup(createElement(ScriptAt, { lines, ms, spots })).matchAll(/<(p|span)[^>]*data-script-line=""[^>]*data-by="([a-z]+)"[^>]*>(.*?)<\/\1>(?=<|$)/g)].map(([, tag, by, inner]) => ({
      by: by!,
      text: (tag === "p" ? inner! : inner!.split("</span>")[0]!).replace(/<[^>]*>/g, "").replace(/&#?\w+;/g, (x) => PLAIN[x] ?? x),
    }));

  /** The lines that stand whole at some moment for as long as `least`, in the order they do. */
  function whole(lines: readonly Timed[], least = 450): readonly ScriptLine[] {
    const since = new Map<ScriptLine, number>();
    const end = Math.max(...lines.map((x) => x.upto));
    for (let ms = 0; ms <= end; ms += 25) for (const { line } of lines) if (drawn(lines, ms).some((d) => d.by === line.by && d.text === line.text)) since.set(line, (since.get(line) ?? 0) + 25);
    return [...since].filter(([, n]) => n >= least).map(([l]) => l);
  }

  /** The page's model with as much of the script told. */
  const told = (script: CageTold["script"], speed: "normal" | "instant" = "normal"): Model => ({ obs: null, shown: null, told: { ran: [], burst: false, script }, shell: { replayKind: "other", settings: { motion: "full", speed } } }) as unknown as Model;

  /** Where the script stands as the replay of a turn's end has told as much. */
  const now = (told: CageTold | null) => scriptNow({ obs: null, shown: null, told, shell: { replayKind: "other" } });

  describe("the last room's lines", () => {
    // Regression (2026-12-23): a turn's lines stood as three captions at the most, so T2 showed her question and never his two
    // answers, T3 its first sentence, and the close its permission in four pieces without what comes after it.
    it("each stand whole on the page, letter for letter, in the script's order", () => {
      for (const t of TURNS) expect(whole(timed(SCRIPT[t]!)), `T${t}`).toEqual(SCRIPT[t]);
      expect(whole(timed(AFTER_FIVE))).toEqual(AFTER_FIVE);
      expect(whole(timed(CLOSING))).toEqual(CLOSING);
    });

    it("open a turn in five seconds at the most, the machine's whole for two of them, and are each heard", () => {
      for (const t of FIGHT_TURNS) {
        const at = timed(linesAt(t, true));
        expect(at.at(-1)!.upto, `T${t}`).toBeLessThanOrEqual(5000);
      }
      for (const t of FIGHT_TURNS) expect(whole(timed(linesAt(t, true)), STANDS), `T${t}`).toEqual(linesAt(t, true));
      for (const t of TURNS) {
        const at = timed(SCRIPT[t]!);
        const heard = at.map((x) => heardBetween(at, x.at - 1, x.whole));
        heard.forEach((h, i) => expect(h.length, `T${t} line ${i + 1}`).toBeGreaterThan(at[i]!.hand === null && at[i]!.place === "machine" && i > 0 && at[i - 1]!.place === "machine" ? -1 : 0));
      }
    });

    // The scenes at T5's end and T7's are the replay's (gate.ts tells them as the turn after begins); the turn then opens on
    // what is left. One hurried past is said by the turn it opens.
    it("reach the page by the events that tell them, a scene's on the replay and the rest beside his cards", () => {
      for (const t of TURNS) {
        let told: CageTold | null = null;
        const held: ScriptLine[] = [];
        SCRIPT[t]!.forEach((_l, i) => {
          told = toldAfter(told, { cue: { t: "event", event: { e: "mech", by: CAGE, ev: "script", n: t } }, at: 1000 * i } as never);
          const is = now(told)!;
          const beats = scriptBeats(t, i);
          if (is.held === null) {
            expect(is.turn).toBe(t);
            // The machine's on a fight turn, too: what comes in waits until it has been read (2026-12-23, as asked). And the last
            // of what is said as Ruth sits down: his turn is over by then, so all of it is waited for (2026-12-25, as asked).
            const waits = SCRIPT[t]![i]!.by === "terminal" || (t === PREPARES && i === SCRIPT[t]!.length - 1);
            expect(is.waits).toBe(waits);
            expect(beats).toEqual([waits ? { beat: "hold", ms: Math.max(...timed(linesAt(t, true)).map((x) => x.upto)), press: "over" } : { beat: "hold", ms: 0 }]);
            return;
          }
          expect(is).toMatchObject({ held: { turn: t, line: i, part: "still" }, waits: false });
          // What is told along with it does not take it off the page.
          expect(now(toldAfter(told, { cue: { t: "event", event: { e: "turnStarted" } }, at: 1000 * i } as never))).toEqual(is);
          // The close is one hold.
          if (t === CLOSES_ON) return void held.push(...sceneAt(t));
          expect(beats).toContainEqual({ beat: "hold", ms: sceneHold(t, i), press: "ends" });
          const line = sceneAt(t)[i]!;
          expect(sceneHold(t, i)).toBeGreaterThanOrEqual(readsIn(line.text));
          held.push(line);
        });
        expect([...held, ...linesAt(t, held.length > 0)], `T${t}`).toEqual(SCRIPT[t]);
        expect(linesAt(t, false)).toEqual(SCRIPT[t]);
        // What follows the last of them does.
        told = toldAfter(told, { cue: { t: "event", event: { e: "turnStarted" } }, at: 1000 * SCRIPT[t]!.length } as never);
        expect(now(told)).toEqual({ turn: t, held: null, waits: false });
      }
    });
  });
});

// The last room's script played through on the page, by the engine, the replay and the page's own clock together, and then
// once more without a reload: what the second play shows is what the first did.
describe("the script on a page", () => {
  /** What the script shows at a moment: its words, the lid, their mouths and the key, and the room as the stage is told to draw it. */
  type Shown = { readonly turn: number; readonly at: number; readonly says: readonly string[]; readonly lid: string; readonly key: number; readonly mouths: number; readonly room: string; readonly sounds: readonly string[] };
  type Heard = { readonly turn: number; readonly at: number; readonly event: GameEvent };

  const box = boxFor({ w: 1728, h: 934 }, "desk");
  if (!box.ok) throw new Error("no box");

  describe("the last room's script, played through", () => {
    // SCP-3125's second fight as it opens: the first is won, and the page between them gone on from.
    const from = press(caughtPart(), "endTurn:press");
    let page!: { readonly play: (hurries?: boolean, start?: BeastState, first?: number, last?: number) => Promise<{ readonly shown: readonly Shown[]; readonly heard: readonly Heard[] }> };
    let first!: Awaited<ReturnType<typeof page.play>>;

    beforeAll(async () => {
      const at = openDocument();
      const { createRoot } = await import("react-dom/client");
      const clock = new ManualClock();
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
      const root = createRoot(at as never);
      const draw = (): Promise<void> =>
        act(async () => {
          const m = store.getSnapshot().model as Model, l = fightLayout(DRESS, m, box.box);
          if (l === null) return root.render(null);
          const cut = cutOf(m, l.stage, l.stands.get(HERO), undefined);
          const things = standing(m).map((x) => ({ uid: x.uid, enemy: x.enemy }));
          root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(ScriptOver, { m, cut, l, things, counts: [], room: l.window })));
        });
      const play = async (hurries = false, start = from, opens = 3, ends = 8) => {
        const shown: Shown[] = [], heard: Heard[] = [];
        let turn = 0, began = clock.now();
        const stop = store.replayer.subscribe((d: Delivered<Shape["event"]>) => {
          if (d.cue.t === "event") heard.push({ turn, at: clock.now() - began, event: d.cue.event as unknown as GameEvent });
        });
        /** The machine's own line is on the page and not whole yet. */
        const typing = (t: number): boolean => at.having("data-by").some((x) => x.attributes.get("data-by") === "terminal" && !x.textContent.includes(SCRIPT[t]!.at(-1)!.text));
        let last: Model | null = null;
        const look = (): void => {
          const m = store.getSnapshot().model as Model;
          const sounds = last === null ? [] : [audio.model!(last as never, m as never) ?? []].flat().map((x) => x.sound);
          last = m;
          shown.push({ sounds, turn, at: clock.now() - began, says: at.having("data-script-line").map((x) => x.textContent), lid: JSON.stringify(lidNow()), key: enterDown(), mouths: mouthOf("him", 1) + mouthOf("her", 1), room: JSON.stringify(sceneWith(DRESS)(m, box.box)) });
        };
        // The page of the fight goes between two runs.
        await act(async () => root.render(null));
        store.loadFixture(JSON.parse(JSON.stringify(start)) as BeastState);
        await draw();
        look();
        for (turn = opens; turn <= ends; turn++) {
          began = clock.now();
          store.send({ kind: "act", key: "endTurn:press" as never });
          // Its lines go on beside his cards once the replay is done, and are over in ten seconds.
          for (let rest = 0; store.replayer.busy() || rest < 10_000; rest += store.replayer.busy() ? 0 : FRAME) {
            await draw();
            look();
            if (hurries && typing(turn)) store.send({ kind: "skip" });
            await act(async () => clock.advance(FRAME));
          }
        }
        stop();
        return { shown, heard };
      };
      page = { play };
      first = await play();
    }, 300_000);

    /** When the first of a turn's events of a kind is told. */
    const when = (heard: readonly Heard[], turn: number, is: (e: GameEvent) => boolean): number => heard.find((x) => x.turn === turn && is(x.event))!.at;
    const line = (turn: number): string => SCRIPT[turn]!.at(-1)!.text;

    // Regression (2026-12-23): the machine's lines stood whole for 0.8 s, while a limb landed and his cards were dealt.
    it("has the machine's line of each fight turn stand whole for two seconds before its limb comes in, and the cards after that", () => {
      for (const turn of FIGHT_TURNS) {
        const from = first.shown.find((x) => x.turn === turn && x.says.includes(line(turn)))!.at;
        const lands = when(first.heard, turn, (e) => e.e === "arrived" && (e.def as string) === "beast_a3_spider");
        expect(lands - from, `T${turn}`).toBeGreaterThanOrEqual(STANDS);
        expect(first.heard.filter((x) => x.turn === turn && x.at > from && x.at < lands), `T${turn}`).toEqual([]);
        const dealt = first.heard.filter((x) => x.turn === turn && x.event.e === "cardMoved" && x.at > from);
        expect(dealt.length, `T${turn}`).toBeGreaterThan(0);
        expect(dealt[0]!.at, `T${turn}`).toBeGreaterThan(lands);
      }
    });

    // Regression (filmed, 2026-12-23): loaded on T8, the camera's question was typed over the fight again for 1.6 s.
    it("tells a turn's lines once: on a page loaded in it none of them stands again, and the next turn's are told", async () => {
      let s = from;
      for (let turn = 3; turn < 8; turn++) {
        s = press(s, "endTurn:press");
        if (turn !== 3 && turn !== 4 && turn !== 7) continue;
        const { shown } = await page.play(false, s, turn + 1, turn + 1);
        expect(shown[0]!.says, `loaded in T${turn}`).toEqual([]);
        expect(shown.some((x) => x.says.includes(line(turn + 1))), `T${turn + 1} after it`).toBe(true);
      }
    });

    // Regression (2026-12-23): played a second time without a reload, the laptop opened on the camera's dialog, the last page
    // of the script before.
    it("shows the same again when it is played a second time on the same page", async () => {
      expect(JSON.parse(first.shown[0]!.lid)).toEqual(lidOf(0));
      const again = await page.play();
      expect(again.shown).toEqual(first.shown);
    });
  });
});

// How the last fight ends, heard and laid out event by event with the page's own replay (2026-12-23): the
// win, and the plates while the limbs run into the cage.
describe("the last moments", () => {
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
});

// The front gate's chain as it is seen (mechanics/cage/gate.ts), from each event's own cue on, on the desk and on a phone.
describe("the Doorman shut in for good", () => {
  const SIZES = [{ w: 1728, h: 934 }, { w: 1024, h: 768 }, { w: 844, h: 390 }];
  const flat = (log: readonly unknown[]): readonly BeastEvent[] => log.flatMap((x) => ((x as { children?: readonly unknown[] }).children !== undefined ? flat((x as { children: readonly unknown[] }).children) : [x as BeastEvent]));

  function press(s: BeastState, start: string): { readonly from: BeastState; readonly to: BeastState; readonly events: readonly BeastEvent[] } {
    const e = client.engine;
    const key = e.legal(e.observe(s)).find((l) => (l.key as string).startsWith(start))!.key;
    const r = e.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    return { from: s, to: r.state, events: flat(e.shown(r.log, e.observe(s), e.observe(r.state))) };
  }

  /** Everybody loose is in the cage, behind bars that hold. */
  const caught = (s: BeastState): BeastState => edit(s, (es, c) => { for (const x of es.enc.enemies) putIn(es, c, x.uid); c.bars = 200; }, game) as BeastState;

  /** The page after each event of a step, as the replay tells it. */
  function told(step: ReturnType<typeof press>, size: { readonly w: number; readonly h: number }) {
    const e = client.engine;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    // With motion reduced a line stands whole from its first frame (script-stage.tsx `GateSays`): this markup has no clock to bring it up.
    store.setSettings({ speed: "instant", motion: "reduced" });
    store.loadFixture(JSON.parse(JSON.stringify(step.from)) as BeastState);
    const { shell } = store.getSnapshot().model;
    const [shown, obs] = [e.observe(step.from), e.observe(step.to)];
    const b = boxFor(size, size.h < 500 ? "phone" : "desk");
    if (!b.ok) throw new Error("no box");
    let view = e.present(step.from);
    let tells: Model["told"] = null;
    const model = (o: Pick<Model, "shown" | "view" | "told">): Model => ({ obs, legal: [], aim: null, rest: null, scene: 0, shell, ...o });
    const look = (m: Model) => ({
      ...(sceneWith(DRESS)(m, b.box) as CagedScene),
      page: renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => {}, box: b.box, dress: DRESS }))),
    });
    // Each event of going in a while after the one before it; a card's a while after the door is gone (client/beats.tsx holds them so).
    const when = (x: BeastEvent): number => step.events.indexOf(x);
    const after = (is: (x: GameEvent) => boolean) => {
      const at = step.events.findIndex((x) => is(x as unknown as GameEvent));
      if (at < 0) throw new Error("no such event");
      view = e.present(step.from);
      tells = null;
      for (const x of step.events.slice(0, at + 1)) {
        view = e.fold(view, x);
        tells = toldAfter(tells, { cue: { t: "event", event: x } as unknown as Delivered<BeastEvent>["cue"], at: when(x) });
      }
      return look(model({ shown, view, told: tells }));
    };
    const settled = (settings: Partial<typeof shell.settings> = {}) => {
      const m = model({ shown: obs, view: e.present(step.to), told: null });
      return look({ ...m, shell: { ...shell, settings: { ...shell.settings, ...settings } } });
    };
    const floor = (o: Pick<Model, "shown" | "view" | "told">) => fightLayout(DRESS, model(o), b.box)!;
    const striking = (who: string) => look(model({ shown, view: e.present(step.from), told: toldAfter(null, { cue: { t: "block", edge: "start", block: { block: "enemyAct" }, within: [] } as unknown as Delivered<BeastEvent>["cue"], beats: [{ beat: "attack", who, at: ["hero"], hits: 1, swing: "lunge", weight: "heavy" } as unknown as NonNullable<Delivered<BeastEvent>["beats"]>[number]], at: 0 }) }));
    return { after, settled, striking, starts: () => look(model({ shown, view: e.present(step.from), told: null })), before: () => floor({ shown, view: e.present(step.from), told: null }), laid: () => floor({ shown, view, told: tells ?? null }) };
  }

  // 2026-12-24, as asked: the door that shuts him in for good is the loudest and the stillest of all, and he goes with what he
  // fought by. It fell like any other: no dark, nothing held, and SCP-2317's locks were gone with it from one picture to the next.
  describe("the Doorman shut in for good", () => {
    /** The same turn, the way he fights this time, and one of the queue's loose. */
    const ends = (way: GateWay) => {
      const his = RISEN[way] as string, one = press(caught(press(beforeGate(11, GATE_DECKS[0]!, way) as BeastState, "travel:").to), "endTurn:press").to;
      const two = way === "queue" ? press(one, "endTurn:press").to : one;
      const step = press(edit(two, (es, c) => { for (const x of es.enc.enemies) if ((x.enemy as string) === his) { putIn(es, c, x.uid); es.run.hp = es.run.maxHp; } c.bars = 200; }, game) as BeastState, "endTurn:press");
      return { step, him: (two.screen as unknown as { enc: { enemies: readonly { uid: number; enemy: string }[] } }).enc.enemies.find((x) => x.enemy === his)!.uid };
    };
    it.each(GATE_WAYS)("leaves the room dark and him in the cage the door shut on, until somebody runs or the fight is over: %s", (way) => {
      const { step, him } = ends(way), is = (uid: number) => (x: GameEvent) => x.e === "defeated" && (x.enemy as unknown as number) === uid;
      const ran = step.events.find((x) => x.e === "defeated" && (x as { how?: string }).how === "fled" && x.enemy as unknown as number !== him && way === "queue") as unknown as { readonly enemy: number } | undefined;
      expect(ran !== undefined, "somebody of the queue is loose").toBe(way === "queue");
      for (const size of SIZES) {
        const at = told(step, size), name = `${way}, ${size.w} by ${size.h}`;
        const slam = at.after(is(him)), cage = at.laid().cage;
        expect(slam, name).toMatchObject({ lights: "low", quiet: { alive: [] } });
        expect(slam.figures.find((f) => f.id === thingFigure(him)), name).toMatchObject({ kind: "down" });
        expect(at.laid().things.find((t) => t.uid === him), name).toMatchObject({ stand: "cage" });
        // The seven locks are open in the stillness, and what he pays is counted once that is over.
        expect(slam.page.split('data-lock="off"').length - 1, name).toBe(way === "chains" ? 7 : 0);
        expect(slam.page.includes("data-cell-counts="), name).toBe(false);
        expect(slam.page.includes('data-region="furnace" data-shut="true"'), name).toBe(way === "fire");
        if (ran === undefined) continue;
        const over = at.after(is(ran.enemy));
        expect([over.lights, over.quiet], name).toEqual([undefined, undefined]);
        expect(at.laid().things.find((t) => t.uid === him), `${name}: carried off`).toMatchObject({ stand: "shut" });
        expect(at.laid().stood, `${name}: from where it stood`).toEqual(cage);
        expect(over.page.includes("data-cell-counts="), name).toBe(true);
      }
      // On the 3D stage what he fought by is a figure of its own, and goes down in that stillness and not after it.
      vi.stubGlobal("location", { search: "" });
      vi.stubGlobal("WebGL2RenderingContext", class {});
      try {
        expect(told(step, SIZES[0]!).after(is(him)).quiet, way).toEqual({ alive: [], end: { queue: [], chains: ["huge", "huge:hand"], fire: ["burning"] }[way] });
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });
});

// Each run is dealt one of three ways the Doorman fights at its end, and every map of it shows which (2026-12-24, asked
// for so): what is dealt and to whom, a run and a profile saved before there were three, and where the sign stands.
describe("how the Doorman comes", () => {
  const run = (n: number, profile: Profile = NEW_PROFILE): GameState => engine.newRun({ seed: n, difficulty: "regular", variant: null }, profile) as unknown as GameState;
  const way = (s: GameState): GateWay | null => wayOf(engine.observe(s as never));
  const { gates } = BOSSES_LATER.cases;
  /** A profile as a page opened again reads it: written and read back. */
  const reopened = (p: Profile): Profile => engine.profiles.parse(JSON.parse(JSON.stringify(p)));

  describe("how the Doorman comes", () => {
    it("is a way not met yet, while there is one, for a page opened again too", () => {
      // Regression (2026-12-24): the profile read back forgot what its runs had met, and one way could come run after run.
      for (let n = 1; n <= 12; n++) {
        let profile: Profile = NEW_PROFILE;
        const met: (GateWay | null)[] = [];
        for (let k = 0; k < DRAWN.length; k++) {
          const s = run(100 * n + k, profile), comes = way(s)!;
          met.push(comes);
          s.run.closed.push(gates[comes]);
          profile = reopened(profileAfterRun(profile, s, game));
        }
        expect(new Set(met), `player ${n}`).toEqual(new Set(DRAWN));
      }
    });

    it("is today's fight in a run saved before there were three", () => {
      for (let n = 1; n <= 6; n++) {
        const s = { ...run(n), contentHash: "a build before" };
        delete (s.run.deal?.places[3] as { boss?: unknown } | undefined)?.boss;
        expect(way(goesOn(s)!)).toBe("queue");
      }
    });
  });

  // ---- the sign ---------------------------------------------------------------------------------------------------------

  const boxAt = (w: number, h: number): DesignBox => {
    const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return b.box;
  };
  function pageOf(state: GameState, w: number, h: number): string {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(state as never);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: boxAt(w, h) }, createElement(Page, { box: boxAt(w, h) }))));
  }
  /** A run on its act's map, the scenes that open it told. */
  function onMap(act: 1 | 2 | 3, w: GateWay): GameState {
    const s = act === 1 ? run(5) : atAct(run(5), act, 0, w);
    if (act === 1) comesBy(s.run, w);
    s.screen = { screen: "board" };
    delete (s.run.map as { scenes?: unknown }).scenes;
    return s;
  }

  describe("his sign on a run's maps", () => {
    it.each([1, 2, 3] as const)("shows which of the three he is on Act %i's map, on a desk and on a phone, and says it to whoever points at him", (act) => {
      for (const w of GATE_WAYS) {
        const s = onMap(act, w);
        for (const [x, y] of [[1728, 934], [844, 390]] as const) {
          const tag = /<div[^>]*data-region="how-he-comes"[^>]*>/.exec(pageOf(s, x, y))?.[0] ?? "";
          expect(tag, `${w} at ${x}`).toContain(`data-comes="${w}"`);
          expect(tag).toContain(WAYS[w].says);
        }
      }
      expect(new Set(GATE_WAYS.map((w) => WAYS[w].says)).size).toBe(3);
    });
  });
});

// The boss an act ends on, one of several where it has them (2026-12-24): each run is dealt one, the one its player has not met first.
describe("an act's bosses", () => {
  const run = (n: number, profile: Profile = NEW_PROFILE): GameState => newRun(game, { seed: seed(n), difficulty: "regular", profile });
  /** A profile as a page opened again reads it: written and read back. */
  const reopened = (p: Partial<Profile>): Profile => engine.profiles.parse(JSON.parse(JSON.stringify(p)));
  const several = game.content.acts.filter((a) => bossesOf(a).length > 1);

  describe("an act with several bosses", () => {
    it.each(several.map((a) => [a.name, a] as const))("ends %s on each in turn for one player", (_, act) => {
      const all = bossesOf(act).map((b) => b.fallback);
      const ends = (s: GameState) => dealtAct(act, s.run).boss.fallback;
      for (let n = 1; n <= 12; n++) {
        let profile: Profile = NEW_PROFILE;
        const met = all.map((_b, k) => {
          const s = run(100 * n + k, profile), boss = ends(s);
          s.run.closed.push(boss);
          profile = reopened(profileAfterRun(profile, s, game));
          return boss;
        });
        expect(new Set(met), `player ${n}`).toEqual(new Set(all));
        // One who played while there was the first alone has met him, and a run saved then goes on to him.
        expect(ends(run(n, reopened({ runsPlayed: 9, coldOpensSeen: [] })))).not.toBe(all[0]);
        const old = { ...run(n), contentHash: "a build before" };
        delete (old.run.deal?.places[act.act] as { boss?: unknown } | undefined)?.boss;
        expect(ends(goesOn(old)!)).toBe(all[0]);
      }
    });
  });
});
