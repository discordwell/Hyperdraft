// The Doorman and the last room: SCP-3125's script, how its fights end, and which of its bosses an act brings (KEPT.md B12, B26, B34, R17, R42, R44).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/last-room.test.tsx

import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { bossesOf, dealtAct, type GameEvent, type GameState, NEW_PROFILE, type Profile, profileAfterRun } from "../../../../packages/core/src/index.ts";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Delivered } from "../../../../packages/shell/src/game.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Knot } from "../../../../packages/shell/test/mounted.ts";
import { soundOf } from "../../audio/cues.ts";
import { RISEN } from "../../content/act3/index.ts";
import { AFTER_FIVE, CLOSING, FIGHT_TURNS, ON_ENTER, PREPARES, RUTH_COMES, SCRIPT, type ScriptLine } from "../../content/act3/script.ts";
import { DRAWN, WAYS } from "../../content/act3/ways.ts";
import { GATE_DECKS } from "../../content/gate-decks.ts";
import { game } from "../../content/index.ts";
import { CAGE, DARE, type DareState, GATE_WAYS, type GateWay } from "../../mechanics/types.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { atAct, BOSSES_LATER, comesBy } from "../acts.ts";
import { AfterTheDoorman } from "../after.tsx";
import { audio } from "../audio.ts";
import { DRESS } from "../dress.tsx";
import { engine, goesOn } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { beforeGate } from "../gate.ts";
import { wayOf } from "../how-he-comes.tsx";
import client from "../index.tsx";
import { lastSignsAt } from "../last-opens.ts";
import { CLOSES_ON, linesAt, readsIn, sceneAt, sceneHold, STANDS, type Timed, timed } from "../script-lines.ts";
import { cutOf, scriptNow } from "../script-shots.ts";
import { heardBetween, ScriptAt, scriptBeats, ScriptOver, scriptSpots } from "../script-stage.tsx";
import { type BeastEvent, type BeastState, type CageTold, HERO, type Model, type Shape, thingFigure } from "../shape.tsx";
import { lidNow, lidOf } from "../skin/lid.ts";
import { enterDown, mouthOf } from "../skin/saying.ts";
import type { CagedScene } from "../skin/theatre.tsx";
import { toldAfter } from "../slice.tsx";
import { BAR_H, meets, PHONE_NARROW, PHONE_SIZES, PHONE_WIDE } from "../phone/rect.tsx";
import { cagedOf, DESK as TERMINAL_DESK, encounterOf, fightLayout, pageObs, sceneWith, type Stand, standing, wonByThisStep } from "../table.tsx";
import { cageBursts, caught, caughtPart, press } from "./rooms.ts";
import { boxAt, FORMS, inPage, pageOf, plain, plainly, storeAt, tagged } from "./page.tsx";
import { mouse, stand } from "./stand.tsx";

const DESK = boxAt("desk", { w: 1728, h: 934 }), PHONE = boxAt("phone");
const TURNS = Object.keys(SCRIPT).map(Number);
const { spider, terminal } = BOSSES_LATER.enemies;
const turnBegins = { t: "event", event: { e: "turnStarted" } } as const;

/** A step told at Normal speed by the page's own replay, a look at the page each `every` ms. */
function replayed(from: BeastState, every: number) {
  const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: plainly, clock, storage: null, replayer: createReplayer });
  store.loadFixture(structuredClone(from));
  const model = (): Model => store.getSnapshot().model as unknown as Model;
  return { clock, store, model, send: () => void store.send({ kind: "act", key: "endTurn:press" as never }), every };
}

describe("the choice after the Doorman", () => {
  // Regression (a player, 2026-12-28): the two ways come by themselves, "Take the W" where CONTINUE had been; a press on its way to CONTINUE marked it, and one more ended the run.
  it.each(FORMS)("a press that was for CONTINUE marks neither way, and the next one marks its own, on a %s", async (form) => {
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.spyOn(Knot.prototype, "getBoundingClientRect").mockReturnValue({ left: 1330, top: 730, right: 1460, bottom: 780, x: 1330, y: 730, width: 130, height: 50 });
    const onContinue = { x: 1390, y: 760 }, beside = { x: 900, y: 640 }, facts = { maxHp: 70, cards: 25, inThere: "", enter: null, leave: "leave" as never };
    for (const [at, marks] of [[onContinue, [[], ["leave"]]], [beside, [["leave"], ["leave"]]]] as const) {
      const store = storeAt(null), page = await stand(store, boxAt(form), createElement(AfterTheDoorman, { box: boxAt(form), n: 3, facts, send: (() => undefined) as never }));
      await page.press("data-control", "scene-continue", mouse(at));
      for (const ms of [20, 20_000]) await page.after(() => (store.clock as ManualClock).advance(ms));
      const pressed = [];
      for (let i = 0; i < 2; i++) {
        now += 400;
        await page.clickOn("data-after-way", "leave", at);
        pressed.push(page.having("data-marked").map((k) => k.attrs.get("data-after-way")));
      }
      expect(pressed).toEqual(marks);
      await page.away();
    }
    vi.restoreAllMocks();
  });
});

describe("the script's lines", () => {
  const at = (id: string, x: number, height: number): Stand => ({ id, feet: { x, y: 560 }, height, intent: { x, y: 560 - height } }) as Stand;
  const spots = scriptSpots({ him: at("hero", 170, 420), her: at("e9", 1550, 230), room: { x: 10, y: 66, w: 1708, h: 510 }, clear: [], phone: false }), store = storeAt(null);
  /** The lines that stand whole, as the page holds them, at some moment for as long as `least`, in the order they do. */
  function whole(lines: readonly Timed[], least = 450): readonly ScriptLine[] {
    const since = new Map<ScriptLine, number>(), EVERY = 50;
    for (let ms = 0; ms <= Math.max(...lines.map((x) => x.upto)); ms += EVERY) {
      const drawn = [...inPage(store, DESK, createElement(ScriptAt, { lines, ms, spots })).matchAll(/<(p|span)[^>]*data-script-line=""[^>]*data-by="([a-z]+)"[^>]*>(.*?)<\/\1>(?=<|$)/g)].map(([, tag, by, inner]) => `${by}: ${plain((tag === "p" ? inner! : inner!.split("</span>")[0]!).replace(/<[^>]*>/g, ""))}`);
      for (const { line } of lines) if (drawn.includes(`${line.by}: ${line.text}`)) since.set(line, (since.get(line) ?? 0) + EVERY);
    }
    return [...since].filter(([, n]) => n >= least).map(([l]) => l);
  }

  // Regression (2026-12-23): a turn's lines stood as three captions at the most, so T2 showed her question and never his two answers, T3 its first sentence, and the close its permission in
  // four pieces without what comes after it.
  it("each stand whole on the page, letter for letter, in the script's order", () => {
    for (const [name, lines] of [...TURNS.map((t) => [`T${t}`, SCRIPT[t]!] as const), ["after five", AFTER_FIVE] as const, ["the close", CLOSING] as const]) expect(whole(timed(lines)), name).toEqual(lines);
  });

  it("open a turn in five seconds at the most, the machine's whole for two of them, and are each heard", () => {
    for (const t of FIGHT_TURNS) {
      const lines = timed(linesAt(t, true));
      expect(lines.at(-1)!.upto, `T${t}`).toBeLessThanOrEqual(5000);
      expect(whole(lines, STANDS), `T${t}`).toEqual(linesAt(t, true));
    }
    for (const t of TURNS) for (const [i, x] of timed(SCRIPT[t]!).entries()) {
      // The machine's second line in a row comes at a press of the same key.
      const lines = timed(SCRIPT[t]!), goesOnTyping = x.hand === null && x.place === "machine" && lines[i - 1]?.place === "machine";
      if (!goesOnTyping) expect(heardBetween(lines, x.at - 1, x.whole).length, `T${t} line ${i + 1}`).toBeGreaterThan(0);
    }
  });

  // The scenes at T5's end and T7's are the replay's (gate.ts tells them as the turn after begins); the turn then opens on what is left. One hurried past is said by the turn it opens.
  it("reach the page by the events that tell them, a scene's on the replay and the rest beside his cards", () => {
    const now = (told: CageTold | null) => scriptNow({ obs: null, shown: null, told, shell: { replayKind: "other" } });
    for (const t of TURNS) {
      let told: CageTold | null = null;
      const held: ScriptLine[] = [], lines = SCRIPT[t]!;
      for (const [i, { by }] of lines.entries()) {
        told = toldAfter(told, { cue: { t: "event", event: { e: "mech", by: CAGE, ev: "script", n: t } }, at: 1000 * i } as never);
        const is = now(told)!, beats = scriptBeats(t, i);
        if (is.held === null) {
          // As asked, 2026-12-23: what comes in waits until the machine's has been read. And 2026-12-25: the last of what is said as Ruth sits down is waited for, his turn being over by then.
          const waits = by === "terminal" || (t === PREPARES && i === lines.length - 1);
          expect([is.turn, is.waits, beats]).toEqual([t, waits, [waits ? { beat: "hold", ms: Math.max(...timed(linesAt(t, true)).map((x) => x.upto)), press: "over" } : { beat: "hold", ms: 0 }]]);
          continue;
        }
        expect(is).toMatchObject({ held: { turn: t, line: i, part: "still" }, waits: false });
        // What is told along with it does not take it off the page.
        expect(now(toldAfter(told, { cue: turnBegins, at: 1000 * i } as never))).toEqual(is);
        // The close is one hold.
        if (t === CLOSES_ON) held.push(...sceneAt(t));
        else {
          expect(beats).toContainEqual({ beat: "hold", ms: sceneHold(t, i), press: "ends" });
          expect(sceneHold(t, i)).toBeGreaterThanOrEqual(readsIn(sceneAt(t)[i]!.text));
          held.push(sceneAt(t)[i]!);
        }
      }
      expect([...held, ...linesAt(t, held.length > 0)], `T${t}`).toEqual(lines);
      expect(linesAt(t, false)).toEqual(lines);
      // What follows the last of them does.
      expect(now(toldAfter(told, { cue: turnBegins, at: 1000 * lines.length } as never))).toEqual({ turn: t, held: null, waits: false });
    }
  });
});

// Regressions (a player on a phone, 2026-12-28): the field's two signs lay across the bar, half over UNDO, and a finger on them opened nothing; Beast Mode's
// lay on the number of his Hype.
it("on a phone the last fight's own signs stand under the bar and over his Hype, and open to a finger", () => {
  const store = storeAt(press(caughtPart(), "endTurn:press"));
  for (const size of [PHONE_NARROW, ...PHONE_SIZES, PHONE_WIDE]) {
    const l = fightLayout(DRESS, store.getSnapshot().model as unknown as Model, boxAt("phone", size))!, { field, beast } = lastSignsAt(l, 0.7)!;
    expect(field.y, `the field at ${size.w}x${size.h}`).toBeGreaterThanOrEqual(BAR_H);
    expect(beast.y, `Beast Mode at ${size.w}x${size.h}`).toBeGreaterThanOrEqual(BAR_H);
    expect([field, l.counts].filter((r) => meets(beast, r)), `Beast Mode at ${size.w}x${size.h}`).toEqual([]);
  }
  const signs = tagged(pageOf(store, "phone", PHONE), "data-sign").filter((t) => t.v === "field" || t.v === "beast-mode");
  expect(signs.map((t) => [t.v, t.tag.includes("pointer-events:auto")])).toEqual([["field", true], ["beast-mode", true]]);
});

// The script played through on the page, by the engine, the replay and the page's own clock together.
it("the script, played through, has each line of the machine's read before its limb comes in, tells no line twice, and shows the same when it is played again without a reload", async () => {
  type Shown = { readonly turn: number; readonly at: number; readonly says: readonly string[]; readonly rest: string };
  type Heard = { readonly turn: number; readonly at: number; readonly event: GameEvent };
  // SCP-3125's second fight as it opens: the first is won, and the page between them gone on from.
  const from = press(caughtPart(), "endTurn:press"), EVERY = 100, { clock, store, model, send } = replayed(from, EVERY);
  const Room = () => {
    const m = useSnap().model as unknown as Model, l = fightLayout(DRESS, m, DESK);
    return l === null ? null : createElement(ScriptOver, { m, cut: cutOf(m, l.stage, l.stands.get(HERO), undefined), l, things: standing(m).map((x) => ({ uid: x.uid, enemy: x.enemy })), counts: [], room: l.window });
  };
  async function play(start: BeastState, opens: number, ends: number) {
    // The page of the fight goes between two runs.
    store.loadFixture(structuredClone(start));
    const page = await stand(store, DESK, createElement(Room)), shown: Shown[] = [], heard: Heard[] = [];
    let turn = 0, began = clock.now(), last: Model | null = null;
    const stop = store.replayer.subscribe((d: Delivered<Shape["event"]>) => void (d.cue.t === "event" && heard.push({ turn, at: clock.now() - began, event: d.cue.event as unknown as GameEvent })));
    const look = (): void => {
      const m = model(), sounds = last === null ? [] : [audio.model!(last as never, m as never) ?? []].flat().map((x) => x.sound);
      last = m;
      shown.push({ turn, at: clock.now() - began, says: page.having("data-script-line").map((x) => x.textContent), rest: JSON.stringify([sounds, lidNow(), enterDown(), mouthOf("him", 1) + mouthOf("her", 1), sceneWith(DRESS)(m, DESK)]) });
    };
    look();
    const lid = lidNow();
    for (turn = opens; turn <= ends; turn++) {
      began = clock.now();
      await page.after(send);
      // Its lines go on beside his cards once the replay is done, and are over in ten seconds.
      for (let rest = 0; store.replayer.busy() || rest < 10_000; rest += store.replayer.busy() ? 0 : EVERY) {
        look();
        await page.after(() => clock.advance(EVERY));
      }
    }
    stop();
    await page.away();
    return { shown, heard, lid };
  }
  const first = await play(from, 3, 8), line = (turn: number): string => SCRIPT[turn]!.at(-1)!.text;

  // Regression (2026-12-23): the machine's lines stood whole for 0.8 s, while a limb landed and his cards were dealt.
  for (const turn of FIGHT_TURNS) {
    const heard = first.heard.filter((x) => x.turn === turn), read = first.shown.find((x) => x.turn === turn && x.says.includes(line(turn)))!.at, lands = heard.find((x) => x.event.e === "arrived" && (x.event.def as string) === spider)!.at;
    const dealt = heard.filter((x) => x.event.e === "cardMoved" && x.at > read);
    expect(lands - read, `T${turn}`).toBeGreaterThanOrEqual(STANDS - EVERY);
    expect(heard.filter((x) => x.at > read && x.at < lands), `T${turn}`).toEqual([]);
    expect([dealt.length > 0, dealt[0]!.at > lands], `T${turn}: and the cards after that`).toEqual([true, true]);
  }

  // As asked, 2026-12-23: what is only done at the close is seen, and never a line.
  expect(first.shown.flatMap((x) => x.says).join("\n")).not.toContain(ON_ENTER);

  // Regression (2026-12-23): played a second time without a reload, the laptop opened on the camera's dialog, the last page of the script before.
  expect(first.lid).toEqual(lidOf(0));
  expect((await play(from, 3, 8)).shown).toEqual(first.shown);

  // Regression (2026-12-23): loaded on T8, the camera's question was typed over the fight again for 1.6 s.
  let s = from;
  for (let turn = 3; turn < 8; turn++) {
    s = press(s, "endTurn:press");
    if (turn === 5 || turn === 6) continue;
    const { shown } = await play(s, turn + 1, turn + 1);
    expect([shown[0]!.says, shown.some((x) => x.says.includes(line(turn + 1)))], `loaded in T${turn}`).toEqual([[], true]);
  }
}, 120_000);

describe("the last moments", () => {
  const FRAME = 50;
  /** What a step sounds like and shows, ms from the press on, a picture each `FRAME`. */
  function told(from: BeastState) {
    const { clock, store, model, send } = replayed(from, FRAME), began = clock.now(), heard: { readonly sound: string; readonly at: number }[] = [], turns: number[] = [], pages: { readonly at: number; readonly m: Model }[] = [], published: Model[] = [];
    store.replayer.subscribe((d: Delivered<Shape["event"]>) => {
      const at = clock.now() - began, own = d.cue.t === "event" ? soundOf(d.cue.event as unknown as GameEvent) : null, sounds = (d.beats ?? []).flatMap((b) => (b.beat === "sound" ? [b] : []));
      if (own !== null && !sounds.some((b) => b.instead)) heard.push({ sound: own, at });
      for (const b of sounds) heard.push({ sound: b.sound, at: at + (b.after ?? 0) });
      for (const b of d.beats ?? []) if (b.beat === "cut") turns.push(at);
    });
    // All it publishes, a page that stood for no time too: a turn of the page keeps the last of them on the glass.
    store.subscribe(() => void published.push(model()));
    send();
    for (; store.replayer.busy() && clock.now() - began < 60_000; clock.advance(FRAME)) pages.push({ at: clock.now() - began, m: model() });
    return { heard, turns, pages, published };
  }
  const lastDoor = caught(press(cageBursts(caughtPart()), "endTurn:press")), won = told(lastDoor);

  // Regression (2026-12-24): the cage stood open round the last of them for one picture as the page turned.
  it("have every limb shut in stay so until the page has turned", () => {
    const shut = won.published.filter((m) => encounterOf(pageObs(m)) !== null).map((m) => cagedOf(m).length);
    expect(shut.at(-1)).toBeGreaterThan(shut[0]!);
    expect(shut.filter((n, i) => n < (shut[i - 1] ?? 0))).toEqual([]);
  });

  // Regression (2026-12-23): the cage's gate is no longer open beside them, and they stood at its left with a leg through it.
  it("have those the last door shuts in the middle of their cell", () => {
    const shut = won.pages.filter((p) => wonByThisStep(p.m) && cagedOf(p.m).length > (encounterOf(p.m.shown)?.caged?.length ?? 0));
    expect(shut.length).toBeGreaterThan(3);
    for (const box of [DESK, PHONE]) for (const { m } of shut) {
      const { figures, cage } = sceneWith(DRESS)(m, box) as CagedScene, xs = figures.filter((f) => f.kind === "down" && f.feet.x > cage!.x && f.feet.x < cage!.x + cage!.w).map((f) => f.feet.x);
      expect(xs.length).toBeGreaterThan(2);
      expect(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - (cage!.x + cage!.w / 2))).toBeLessThan(2);
    }
  });

  // As asked, 2026-12-24: once the run is won nothing costs anything any more. Two dares lost as he walked away took 17 of his health in the won run, and held the page so long that he stood at
  // home again before it went.
  it("cost him nothing for a dare still open or a forfeit booked, however little health he has, and tell of none", () => {
    for (const hp of [1, 60]) {
      const owing = edit(lastDoor, (es) => {
        const d = es.enc.mech![DARE] as unknown as DareState;
        es.run.hp = hp;
        d.open.push({ bet: 99, forfeit: 7, pays: 5, card: -1, from: 0 });
        d.due.push(10);
      }, game) as BeastState, after = press(owing, "endTurn:"), t = told(owing);
      expect([after.screen.screen === "over" && after.screen.result, after.run.hp, t.heard, t.turns], `at ${hp}`).toEqual(["won", hp, won.heard, won.turns]);
    }
  });

  // As asked, 2026-12-25: his turn to prepare, and as it ends Ruth comes in, the two of them talk, she types and asks, and only then does the first limb come.
  it("begin with Ruth in, all that is said and typed read, and only then the first of the five turns", () => {
    const drawn = told(press(caughtPart(), "endTurn:press")).pages.map((p) => ({ at: p.at, now: scriptNow(p.m), her: standing(p.m).some((x) => x.uid !== TERMINAL_DESK && x.enemy === terminal), limb: standing(p.m).some((x) => x.enemy === spider) }));
    const talk = drawn.filter((p) => p.now?.held?.turn === PREPARES), typed = drawn.filter((p) => p.now?.turn === PREPARES && p.now.waits);
    expect(drawn[0]!.limb).toBe(false);
    expect([new Set(talk.map((p) => p.now!.held!.line)).size, talk.every((p) => p.her && !p.limb)]).toEqual([RUTH_COMES.length, true]);
    expect([typed.length > Math.max(...timed(linesAt(PREPARES, true)).map((x) => x.upto)) / FRAME - 3, typed.every((p) => !p.limb)]).toEqual([true, true]);
    expect(drawn.find((p) => p.limb)!.at).toBeGreaterThan(typed.at(-1)!.at);
  });

  // Regression (two players, 2026-12-28): nothing said how long that fight lasts, nor on its last turn that only its end was left to press.
  it.each(FORMS)("are counted on the terminal, turn by turn to the one that wins, on a %s", (form) => {
    const said: string[] = [];
    let s = press(caughtPart(), "endTurn:press");
    for (const _ of [...FIGHT_TURNS, "the last"]) {
      s = edit(press(s, "endTurn:press"), (es) => { es.run.hp = es.run.maxHp; }, game) as BeastState;
      said.push(...tagged(pageOf(storeAt(s), form), "data-tip-line").flatMap((x) => (x.v.includes("Ruth's at the keyboard") ? [x.v.split(" Ruth's")[0]!] : [])));
    }
    expect(said).toEqual([...[5, 4, 3, 2, 1].map((n) => `Hold out for this turn and ${n} more, and you win.`), "You win as this turn ends."]);
  });
});

// As asked, 2026-12-24: the door that shuts the Doorman in for good is the loudest and the stillest of all, and he goes with what he fought by. It fell like any other: no dark, nothing held,
// and SCP-2317's locks were gone with it from one picture to the next.
it.each(GATE_WAYS)("the Doorman's last door leaves the room dark and him in the cage it shut on, until somebody runs or the fight is over: %s", (way) => {
  const his = RISEN[way] as string, enemies = (s: BeastState) => (s.screen as unknown as { enc: { enemies: readonly { uid: number; enemy: string }[] } }).enc.enemies;
  const one = press(caught(press(beforeGate(11, GATE_DECKS[0]!, way) as BeastState, "travel:")), "endTurn:press"), two = way === "queue" ? press(one, "endTurn:press") : one, him = enemies(two).find((x) => x.enemy === his)!.uid;
  // He alone is in the cage, and of the queue one is loose.
  const from = edit(two, (es, c) => { for (const x of es.enc.enemies) if ((x.enemy as string) === his) putIn(es, c, x.uid); es.run.hp = es.run.maxHp; c.bars = 200; }, game) as BeastState;
  const r = engine.step(from, engine.legal(engine.observe(from)).find((l) => l.key === "endTurn:press")!.key);
  if (!r.ok) throw new Error(r.reason);
  const [shown, obs] = [engine.observe(from), engine.observe(r.state)], flat = (log: readonly unknown[]): readonly BeastEvent[] => log.flatMap((x) => ((x as { children?: readonly unknown[] }).children === undefined ? [x as BeastEvent] : flat((x as { children: readonly unknown[] }).children)));
  const events = flat(engine.shown(r.log, shown, obs)), falls = (uid: number) => events.findIndex((x) => (x as GameEvent).e === "defeated" && (x as unknown as { enemy: number }).enemy === uid);
  const ran = events.find((x) => (x as GameEvent).e === "defeated" && (x as { how?: string }).how === "fled" && (x as unknown as { enemy: number }).enemy !== him && way === "queue") as unknown as { readonly enemy: number } | undefined;
  expect(ran !== undefined, "somebody of the queue is loose").toBe(way === "queue");
  const store = storeAt(from), base = store.getSnapshot().model;
  // With motion reduced a line stands whole from its first frame: this markup has no clock to bring it up.
  const shell = { ...base.shell, settings: { ...base.shell.settings, motion: "reduced" as const } };
  /** The page after the event at a place of the step, each told a while after the one before it, as the replay tells them. */
  const after = (at: number, box: typeof DESK) => {
    let view = engine.present(from), tells: Model["told"] = null;
    for (const [i, event] of events.slice(0, at + 1).entries()) [view, tells] = [engine.fold(view, event), toldAfter(tells, { cue: { t: "event", event } as never, at: i })];
    const m = { ...base, shell, obs, legal: [], shown, view, told: tells } as unknown as Model;
    return { ...(sceneWith(DRESS)(m, box) as CagedScene), laid: fightLayout(DRESS, m, box)!, page: inPage(store, box, createElement(Fight, { model: m, send: () => {}, box, dress: DRESS } as never)) };
  };
  for (const box of [DESK, boxAt("desk", { w: 1024, h: 768 }), PHONE]) {
    const slam = after(falls(him), box), name = `${way}, ${box.size.w} by ${box.size.h}`;
    expect(slam, name).toMatchObject({ lights: "low", quiet: { alive: [] } });
    expect([slam.figures.find((f) => f.id === thingFigure(him))?.kind, slam.laid.things.find((t) => t.uid === him)?.stand], name).toEqual(["down", "cage"]);
    // The seven locks are open in the stillness, and what he pays is counted once that is over.
    expect([tagged(slam.page, "data-lock").filter((t) => t.v === "off").length, slam.page.includes('data-region="furnace" data-shut="true"'), slam.page.includes("data-cell-counts=")], name).toEqual([way === "chains" ? 7 : 0, way === "fire", false]);
    if (ran === undefined) continue;
    const over = after(falls(ran.enemy), box);
    expect([over.lights, over.quiet, over.page.includes("data-cell-counts=")], name).toEqual([undefined, undefined, true]);
    expect(over.laid.things.find((t) => t.uid === him)?.stand, `${name}: carried off`).toBe("shut");
    expect(over.laid.stood, `${name}: from where it stood`).toEqual(slam.laid.cage);
  }
  // On the 3D stage what he fought by is a figure of its own, and goes down in that stillness and not after it.
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("WebGL2RenderingContext", class {});
  try {
    expect(after(falls(him), DESK).quiet).toEqual({ alive: [], end: { queue: [], chains: ["huge", "huge:hand"], fire: ["burning"] }[way] });
  } finally {
    vi.unstubAllGlobals();
  }
});

// As asked, 2026-12-24: each run is dealt one of three ways the Doorman fights at its end, and an act with several bosses one of them, the one its player has not met first.
describe("who a run brings", () => {
  const run = (n: number, profile: Profile = NEW_PROFILE): GameState => engine.newRun({ seed: n, difficulty: "regular", variant: null }, profile) as unknown as GameState;
  const comes = (s: GameState): GateWay => wayOf(engine.observe(s as never))!, { gates } = BOSSES_LATER.cases;
  const acts = game.content.acts.filter((a) => bossesOf(a).length > 1).map((act) => ({ name: act.name, at: act.act as number, all: bossesOf(act).map((b) => b.fallback as string), of: (s: GameState): string => dealtAct(act, s.run).boss.fallback, met: (boss: string) => boss, old: bossesOf(act)[0]!.fallback as string }));
  const doorman = { name: "the Doorman's ways", at: 3, all: [...DRAWN] as string[], of: (s: GameState): string => comes(s), met: (way: string) => gates[way as GateWay] as string, old: "queue" };

  // Regression (2026-12-24): the profile read back forgot what its runs had met, and one way could come run after run.
  it.each([doorman, ...acts])("$name: each in turn for one player, for a page opened again too, and in a run saved before there were several the first", ({ at, all, of, met, old }) => {
    expect(all.length).toBeGreaterThan(1);
    /** A profile as a page opened again reads it: written and read back. */
    const reopened = (p: Partial<Profile>): Profile => engine.profiles.parse(JSON.parse(JSON.stringify(p)));
    for (let n = 1; n <= 8; n++) {
      let profile: Profile = NEW_PROFILE;
      const seen = all.map((_, k) => {
        const s = run(100 * n + k, profile), it = of(s);
        s.run.closed.push(met(it) as never);
        profile = reopened(profileAfterRun(profile, s, game));
        return it;
      });
      expect(new Set(seen), `player ${n}`).toEqual(new Set(all));
      const before = { ...run(n), contentHash: "a build before" };
      delete (before.run.deal?.places as Record<number, { boss?: unknown }> | undefined)?.[at]?.boss;
      expect(of(goesOn(before)!)).toBe(old);
      // One who played while there was the first alone has met him.
      if (at !== 3) expect(of(run(n, reopened({ runsPlayed: 9, coldOpensSeen: [] })))).not.toBe(old);
    }
  });

  it.each([1, 2, 3] as const)("shows which of the three the Doorman is on Act %i's map, and says it to whoever points at him", (act) => {
    for (const way of GATE_WAYS) {
      const s = act === 1 ? run(5) : atAct(run(5), act, 0, way);
      if (act === 1) comesBy(s.run, way);
      s.screen = { screen: "board" };
      delete (s.run.map as { scenes?: unknown }).scenes;
      const store = storeAt(s);
      for (const form of FORMS) expect(tagged(pageOf(store, form), "data-comes").map((t) => [t.v, plain(t.tag).includes(WAYS[way].says)]), form).toEqual([[way, true]]);
    }
    expect(new Set(GATE_WAYS.map((w) => WAYS[w].says)).size).toBe(3);
  });
});
