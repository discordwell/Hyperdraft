// The title, the lesson, the pictures between acts and the endings (KEPT.md B25, B27, B32, B33, R21, R22, R24, R37).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/title.test.tsx

import { createElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEALS_OFFERED, type GameEvent, NEW_PROFILE, newRun, seed, stateUnder } from "../../../../packages/core/src/index.ts";
import { RECORD_NOTICE } from "../../../../packages/protocol/src/runlog/words.ts";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { useStarts } from "../../../../packages/shell/src/app/Starts.tsx";
import { givesUpQuestion } from "../../../../packages/shell/src/app/starts.ts";
import { INERT_MS, Store } from "../../../../packages/shell/src/app/store.ts";
import { type CoachedStep, type Committed, type Difficulty, type Envelope, ENVELOPE_VERSION, KEY, storageKey, type TutorialSeen } from "../../../../packages/shell/src/game.ts";
import { NO_PAST, type Past, withRun } from "../../../../packages/shell/src/session/past.ts";
import { type KeyValueStore, memoryStore, writeLast, writePast } from "../../../../packages/shell/src/session/save.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { textPx, type TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { CoachedLayer } from "../../../../packages/shell/src/wiki/Coached.tsx";
import { targetOf } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { foeId } from "../../content/act3/index.ts";
import { game } from "../../content/index.ts";
import { DEALS } from "../../deals/index.ts";
import { kindId, type KindKey } from "../../mechanics/cage/cards.ts";
import { DARE } from "../../mechanics/types.ts";
import { atAct, BOSSES_LATER, packRun } from "../acts.ts";
import { audio } from "../audio.ts";
import { outAgain, PhoneBackIn } from "../back_in.tsx";
import { TERMS } from "../deals.tsx";
import { beatsOf, CAPTION_LINES, CARRIED, DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { lostAtGate } from "../facts.tsx";
import { cellTip, LOCKED_UP } from "../grid.tsx";
import { coached, firstTurn, secondTurn } from "../lesson.ts";
import { phoneTitleLayout } from "../phone/pages.tsx";
import { TAP, wrap } from "../phone/rect.tsx";
import { goesOn, LOST_DARE, runSaid } from "../ran.tsx";
import { ON_HARD } from "../hard.ts";
import { DESK as WAYS } from "../title-ways-css.ts";
import { type BeastObs, type BeastState, type BlockCell, CONTROL, type Model, type Shape } from "../shape.tsx";
import { CHALK } from "../skin.tsx";
import { slice } from "../slice.tsx";
import { cageOf, encounterOf } from "../table.tsx";
import { himOn } from "../title-lies.ts";
import { Ways } from "../title-ways.tsx";
import { AGAIN_WORDS, atTheScene, ENDING_TIPS, endingPagesOf, scenesNow, usePurseWaits, viewsOf, WON_WORDS } from "../views.tsx";
import { boxAt, type Form, FORMS, inPage, local, pageOf, plain, storeAt, tagged, words } from "./page.tsx";
import { caught, inRoom } from "./rooms.ts";
import { finished } from "./scripted.ts";
import { finger, layOut, stand } from "./stand.tsx";

type Seen = TutorialSeen<Shape>;
/** A page in a browser that keeps what `storage` holds. */
function onDevice(storage: KeyValueStore | null, { clock = new ManualClock(), replayer = fakeReplayer as typeof createReplayer } = {}): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock, storage, replayer });
  if (replayer !== createReplayer) store.setSettings({ speed: "instant" });
  return store;
}
const start = (difficulty: Difficulty = "regular"): BeastState => engine.newRun({ seed: 1, difficulty, variant: null }, engine.profiles.fresh);
const press = (store: Store<Shape>, key: string): void => {
  expect(store.press(key as never), key).toBeNull();
  store.settleNow();
};
const past = (runs: string): Past => [...runs].reduce((p, x) => withRun(p, { won: x === "W", difficulty: "hard", at: null, where: null, by: null }).past, NO_PAST);
/** A browser that has seen these runs end and, where given, holds a save. */
function kept(runs: string, save: Envelope<Shape> | null = null, clock = new ManualClock()): Store<Shape> {
  const storage = memoryStore();
  writePast(storage, client.ns, past(runs));
  if (save !== null) storage.setItem(storageKey(client.ns, KEY.save), JSON.stringify(save));
  return onDevice(storage, { clock });
}
/** The save of a run that was won on Hard, four in a row. */
const wonSave = (): Envelope<Shape> => ({ v: ENVELOPE_VERSION, game: client.ns, schema: engine.schema, contentHash: engine.contentHash(null)!, variant: null, state: finished("won"), profile: engine.profiles.fresh, kept: null, rec: null, undo: null, won: true, run: { difficulty: "hard", fought: true, end: { won: true, difficulty: "hard", row: 4, best: 4, wins: 9, record: true } } }) as unknown as Envelope<Shape>;
const controls = (page: string): readonly string[] => tagged(page, "data-control").map((t) => t.v);
const modelOf = (store: Store<Shape>): Model => store.getSnapshot().model as unknown as Model;
const DESK = boxAt("desk");

// As asked, 2026-12-24: REGULAR, HARD and TUTORIAL, one press each, and CONTINUE before them over a run that waits.
describe("the ways to begin on the title", () => {
  const titled = (storage: KeyValueStore | null = memoryStore()): Store<Shape> => ((s) => (s.toTitle(), s.settleNow(), s))(onDevice(storage));
  /** A device that holds a run on its way, left on the title. */
  function withSave(): Store<Shape> {
    const storage = memoryStore(), first = onDevice(storage);
    first.newRun("regular", { seed: 7 });
    first.settleNow();
    return titled(storage);
  }
  const lit = (page: string): readonly string[] => tagged(page, "data-control").filter((t) => t.tag.includes("data-lit")).map((t) => t.v);
  /** The ways as the title has them, in a browser, and what each press sends. */
  async function pressed(store: Store<Shape>) {
    const send = vi.spyOn(store, "send").mockImplementation(() => undefined as never), On = () => createElement(Ways, { starts: useStarts() });
    return { page: await stand(store, DESK, createElement(On)), send };
  }

  it("light the tutorial for who never played, the run that waits, and else what was played last", () => {
    const storage = memoryStore(), store = titled(storage);
    expect(lit(pageOf(store))).toEqual(["lesson"]);
    store.openTutorial();
    store.leaveTutorial();
    expect([store.getSnapshot().shell.screen, lit(pageOf(store))]).toEqual(["title", ["new-regular"]]);
    writeLast(storage, client.ns, "hard");
    expect(lit(pageOf(titled(storage)))).toEqual(["new-hard"]);
  });

  // Regression (2026-12-11): with a run saved the big disc said NEW RUN and CONTINUE was the small button, so the plain press threw the run away.
  it("take up a saved run from the first and lit of them, and say where it stands; the credits are reached from there", () => {
    const page = pageOf(withSave());
    expect([lit(page), controls(page)]).toEqual([["continue"], ["continue", "new-regular", "new-hard", "lesson", "sound", "settings", "credits"]]);
    expect(/data-region="goes-on"[^>]*>(.*?)</.exec(page)?.[1]).toMatch(/^Act 1, stop \d+ of \d+\. \d+ of \d+ health\.$/);
  });

  it("begin a run by one press, on the one that is pressed", async () => {
    for (const [control, difficulty] of [["new-regular", "regular"], ["new-hard", "hard"]] as const) {
      const { page, send } = await pressed(titled());
      await page.clickOn("data-control", control);
      expect(send.mock.calls).toEqual([[expect.objectContaining({ kind: "newRun", difficulty })]]);
      await page.away();
    }
  });

  it("over a run that waits, ask in the pressed one's own place before anything is given up", async () => {
    const { page, send } = await pressed(withSave()), asks = () => page.having("data-asking").map((k) => k.attrs.get("data-control"));
    expect(asks()).toEqual([]);
    await page.clickOn("data-control", "new-hard");
    expect([asks(), send.mock.calls]).toEqual([["new-hard"], []]);
    expect(page.having("data-asking")[0]!.textContent).toContain("Press again to give it up");
  });

  // Regression (2026-12-22): over a run that was won the big disc said CONTINUE, and all it did was play the ending again.
  it("are lit over a run that is won, whose ending is seen from a quiet key", () => {
    const store = kept("W", wonSave()), page = pageOf(store), ending = tagged(page, "data-control").find((t) => t.v === "continue")!.tag;
    expect([store.getSnapshot().shell.save.kind, lit(page).length, lit(page).includes("continue")]).toEqual(["ok", 1, false]);
    expect(words(page.slice(page.indexOf(ending), page.indexOf("</button>", page.indexOf(ending))))).toBe("SEE THE ENDING");
  });

  // In these words, as asked 2026-12-24.
  it("say at which stop of how many a run stands, and his health of how much, and say that place so before they give it up", () => {
    const o = engine.observe(start()), map = o.run.map!, rows = Math.max(...map.stops.map((s) => s.row)) + 1;
    const at = (row: number | null) => ({ ...o, run: { ...o.run, act: 1, hp: 58, maxHp: 70, map: { ...map, at: row === null ? null : map.stops.find((s) => s.row === row)!.id } } }) as typeof o;
    expect([goesOn(at(3)), goesOn(at(null))]).toEqual([`Act 1, stop 4 of ${rows}. 58 of 70 health.`, "Act 1. 58 of 70 health."]);
    expect(givesUpQuestion({ where: runSaid(at(3), null).where, difficulty: "regular", ends: 0 })).toBe(`You have a run in act 1, stop 4 of ${rows} on Regular. Press again to give it up`);
  });

  // LN17, word for word.
  it("stand under the game's title and its line in his chalk", () => {
    const page = pageOf(titled());
    expect(words(page)).toContain("Like & shut the door");
    expect([words(page).includes(client.words.title), page.includes(`color:${CHALK}`)]).toEqual([true, true]);
  });

  // Regression (2026-12-27): beside CONTINUE what Hard does takes four rows, and the last lay on the line about recording.
  it("leave what Hard does its rows over the line about recording, with CONTINUE beside it too", () => {
    for (const [store, ways, shares, gaps] of [[titled(), WAYS.least, 3, 2], [withSave(), WAYS.saved, WAYS.wider + 3, 3]] as const) {
      const foot = Number(/bottom:calc\((\d+)px \+ \d+px \* var\(--text-more/.exec(pageOf(store))![1]), rows = wrap(ON_HARD, WAYS.says, (ways - gaps * WAYS.gap) / shares).lines;
      expect(foot - 9 - rows * WAYS.says * 1.3).toBeGreaterThanOrEqual(14 + 14 * 1.25);
    }
  });

  // Regressions (2026-12-24): what Hard does ran on under TUTORIAL and read as said of that, and his mouth was covered; with the words at their largest it ran off the page's foot at 712 by 300.
  it("have the words as large as the player wants on a phone, as far as all of them stay on the page", () => {
    /** As long as the words the built page has (a build writes them in: here the client's own are its id and none). */
    const title = "Everybody Back In", hook = "You're the Beast of a video site, and a mass breach just ruined day 99 of \"100 Days Inside a Top-Secret Facility.\"";
    for (const [w, h] of [[712, 300], [712, 331], [712, 353], [750, 340], [844, 340], [844, 390], [932, 430]] as const) for (const saved of [false, true]) for (const ran of [false, true]) {
      const of = (text: TextSize) => phoneTitleLayout({ w, h }, { keys: [], ran, title, hook, saved, notice: ran || saved ? null : RECORD_NOTICE }, (px) => textPx(px, text)), part = (l: ReturnType<typeof of>, name: string) => l.parts.find((p) => p.name === name)!;
      const usual = of("normal");
      for (const text of ["large", "largest"] as const) {
        const l = of(text), foot = (of: readonly { readonly r: { readonly y: number; readonly h: number } }[]) => Math.max(...of.map((p) => p.r.y + p.r.h)), at = `${w}x${h}, ${text}`;
        expect(foot(l.parts), `${at}: the foot`).toBeLessThanOrEqual(h);
        expect(foot(["title", "line", "hook"].flatMap((name) => l.parts.filter((p) => p.name === name))), `${at}: over the ways`).toBeLessThanOrEqual(part(l, "REGULAR").r.y);
        expect(part(l, "REGULAR").r.w, `${at}: a way`).toBeGreaterThanOrEqual(part(usual, "REGULAR").r.w * 0.85 - 1);
        expect(part(l, "hook").px!, at).toBeGreaterThanOrEqual(part(usual, "hook").px!);
      }
    }
  });

  // 2026-12-28, a new player's phone after a run: PAST VIDEOS and THE BOOK lay over his hand, SETTINGS over his arm, THE STORY over the corner of the cage.
  it("leaves his fist, his arm and the cage free of its quiet keys on a phone, with a history to read too", () => {
    const title = "Everybody Back In", hook = "You're the Beast of a video site, and a mass breach just ruined day 99 of \"100 Days Inside a Top-Secret Facility.\"";
    for (const [w, h] of [[844, 390], [932, 430], [812, 375], [712, 353]] as const) for (const ran of [true, false]) {
      // On the smallest THE STORY, the fifth of them, still touches his fist.
      const keys = ["SETTINGS", "CREDITS", "PAST VIDEOS", "THE BOOK", ...(w > 712 ? ["THE STORY"] : [])], l = phoneTitleLayout({ w, h }, { keys, ran, title, hook, saved: false, notice: ran ? null : RECORD_NOTICE }), { middle } = himOn({ w, h }, true);
      for (const name of keys) {
        const { r } = l.parts.find((x) => x.name === name)!;
        expect(r.y + r.h <= 0.38 * h || r.x + r.w <= middle, `${name}, ${w}x${h}: ${JSON.stringify(r)}, name ${l.titlePx}`).toBe(true);
      }
    }
  });

  describe("on Hard, for whom his sponsors offer contracts", () => {
    it("lead to those first, and to none for anybody else", async () => {
      const store = titled();
      store.openDeals(true);
      const { page, send } = await pressed(store);
      await page.clickOn("data-control", "new-hard");
      expect(send.mock.calls).toEqual([[{ kind: "newRunPage", difficulty: "hard" }]]);
      // The page itself, asked for by one who is offered none, is the title.
      const none = titled();
      none.openNewRun();
      expect(controls(pageOf(none)).slice(0, 3)).toEqual(["new-regular", "new-hard", "lesson"]);
    });

    it.each(FORMS)("lie there each as a way to begin with what it gives and what it takes, and one with none beside them: %s", (form) => {
      const store = titled();
      store.openDeals(true);
      store.openNewRun();
      const page = pageOf(store, form), deals = engine.deals!.list.slice(0, DEALS_OFFERED).map((d) => `deal-${d.id}`);
      expect(controls(page).toSorted()).toEqual(["back", "start", ...deals].toSorted());
      expect(["gives", "takes"].map((side) => tagged(page, "data-side").filter((t) => t.v === side).length)).toEqual([DEALS_OFFERED, DEALS_OFFERED]);
      // As asked, 2026-12-23: a run lost in Act 3 on Hard brings one of them, on both pages of its ending, beside the way on with none; on Regular it brings none.
      for (const difficulty of ["hard", "regular"] as const) for (const at of [0, 1]) {
        const lost = storeAt(stateUnder(game, lostAtGate(null), null, difficulty));
        lost.openDeals("lost");
        for (let i = 0; i < at; i++) local(lost, { t: "scene" });
        const ways = controls(pageOf(lost, form));
        expect([ways.filter((c) => c.startsWith("deal-")), ways.includes("again")], `${difficulty}, page ${at}`).toEqual([difficulty === "hard" ? deals.slice(0, 1) : [], true]);
      }
      // Every contract there is, in signs and one short line each.
      expect(Object.keys(TERMS)).toEqual(Object.keys(DEALS));
      for (const [id, terms] of Object.entries(TERMS)) for (const { signs, line } of [terms.gives, terms.takes]) expect([signs.length > 1, line.length <= 32], `${id}: ${line}`).toEqual([true, true]);
    });
  });
});

// Regressions (2026-12-17): four captions of one sentence stood at once over the stage; and the first of two runs of them ended on a bare comma, which read as cut text.
it("a sentence too long for the captions that stand at once is said in runs of its whole clauses, a run a turn", () => {
  const gate = "The Doorman's standing in the open gate with the town's lights behind him, and everything still loose in the Site is coming across the yard.", beats = beatsOf("The Beast", gate), said = beats.map((b) => b.map((l) => l.text));
  expect([beats.length, beats.every((b) => b.length <= CAPTION_LINES), beats.every((b) => b[0]!.by === "The Beast")]).toEqual([2, true, true]);
  expect(said.flat().join(" ").replaceAll(`${CARRIED} ${CARRIED}`, ", ")).toBe(gate);
  expect([said[0]!.at(-1)!.endsWith(CARRIED), /,.?$/.test(said[0]!.at(-1)!), said[1]![0]!.startsWith(CARRIED)]).toEqual([true, false, true]);
});

// As asked, 2026-12-22: his wins in a row.
describe("how his runs went", () => {
  // Regression (2026-12-12): a lost run's pages did not say what beat him.
  it("a lost run shows what beat him, by its picture and its name, and what it did to his wins in a row, over the picture of its first page", () => {
    const clock = new ManualClock(), store = kept("WWWWWLWWW", null, clock);
    store.newRun("hard", { seed: 1, intro: false });
    for (let i = 0; i < 80 && store.getSnapshot().legal.length > 0; i++, clock.advance(1_000)) store.press((store.getSnapshot().legal.find((l) => (l.key as string) === "endTurn:press") ?? store.getSnapshot().legal[0]!).key);
    expect(store.ended()?.won).toBe(false);
    const by = store.ended()!.by!;
    for (const form of FORMS) {
      const page = pageOf(store, form), pinned = page.slice(page.indexOf('data-region="scene-picture"'), page.indexOf("data-scene-lines="));
      for (const said of ['data-region="beat-by"', `data-foe-picture="${by.foe}"`, by.name, "Your 3 in a row ends here. Best 5."]) expect(pinned, form).toContain(said);
    }
  });

  it("what beat him is a lost dare where its forfeit took the last of his health", () => {
    const o = engine.observe(start()), foe = o.screen.view === "encounter" ? o.screen.enemies[0]! : null, forfeit = { e: "mech", by: DARE, ev: "forfeit", n: 4 }, hurt = { e: "hp", unit: { unit: "player" }, delta: -4, after: 0, cause: "hit" };
    const by = (...shown: unknown[]) => runSaid(o, { before: o, after: o, shown } as unknown as Committed<Shape>).by;
    expect(by({ block: "turnStart", label: "Turn 3", children: [forfeit, hurt] })).toEqual({ name: LOST_DARE, foe: null });
    expect(by(forfeit, { block: "enemyAct", label: foe!.name, children: [hurt] })).toEqual({ name: foe!.name, foe: foe!.enemy });
  });

  it("a won run says under it what it made of his wins in a row", () => {
    const store = kept("WWWW", wonSave());
    store.continueRun();
    for (let i = 1; i < endingPagesOf(store.obs()!).length; i++) local(store, { t: "scene" });
    for (const form of FORMS) {
      const [, lines] = pageOf(store, form).split("data-scene-lines=");
      expect([lines!.includes(WON_WORDS), lines!.indexOf("4 in a row on Hard. Your best yet.") > lines!.indexOf(WON_WORDS)], form).toEqual([true, true]);
    }
  });

  it("the title says his wins in a row and marks his last runs, and nothing to a browser that never finished one", () => {
    for (const form of FORMS) {
      const page = pageOf(kept("WWWWWLWWW"), form);
      expect([page.includes("3 in a row on Hard. Best 5."), tagged(page, "data-past-run").length > 3, pageOf(kept(""), form).includes('data-region="past"')], form).toEqual([true, true, false]);
    }
  });
});

describe("the lesson", () => {
  const uidOf = (obs: BeastObs, k: KindKey): number => encounterOf(obs)!.hand.find((h) => h.card === kindId(k))!.uid as unknown as number;
  const playOf = (store: Store<Shape>, k: KindKey): string => modelOf(store).legal.find((l) => l.action.t === "play" && (l.action.card as unknown as number) === uidOf(store.obs()!, k))!.key;
  const seenOn = (store: Store<Shape>): Seen => ({ model: store.getSnapshot().model as Seen["model"], obs: store.obs()!, page: "fight", step: store.lastStep() as Seen["step"], input: "mouse" });

  /** The lesson at a step, played by his plays, going from step to step as the shell does (packages/shell/src/wiki/Coached.tsx). */
  function lessonAt(id: string, state: BeastState) {
    const store = storeAt(state), obs = (): BeastObs => store.obs()!;
    let at = coached.steps.findIndex((s) => s.id === id), from = obs();
    const step = (): CoachedStep<Shape> => coached.steps[at]!;
    const act = (key: string): void => {
      press(store, key);
      while (step()?.done(seenOn(store), from) === true) [at, from] = [at + 1, obs()];
    };
    /** What it points at is on the page, on a desk and on a phone. */
    const points = (): readonly boolean[] => FORMS.map((form) => {
      const tags = pageOf(store, form).match(/<[a-z][^>]*>/g)!;
      return targetOf(step(), seenOn(store)).split(",").some((one) => ((attrs) => tags.some((t) => attrs.every((a) => t.includes(a))))([...one.trim().split(" ").at(-1)!.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]!)));
    });
    return { store, obs, points, at: () => targetOf(step(), seenOn(store)), step: () => step()?.id ?? "end", says: () => step().says(seenOn(store)), missed: () => step().missed(seenOn(store), from), pick: (k: KindKey) => local(store, { t: "aim", card: uidOf(obs(), k) }), play: (k: KindKey) => act(playOf(store, k)), endTurn: () => act("endTurn:press") };
  }

  it("goes through its first turn as its sentences say, each step done by doing it, and points at what is there", () => {
    const l = lessonAt("aim", firstTurn()), click = l.says(), gone: (readonly [string, readonly boolean[]])[] = [[l.step(), l.points()]];
    // With a card held it says where that one goes.
    const held = (["put_up_bars", "surprise"] as const).map((k) => (l.pick(k), l.says()));
    local(l.store, { t: "drop" });
    expect([l.says(), new Set([click, ...held]).size]).toEqual([click, 3]);
    const steps: readonly (() => void)[] = [() => l.play("surprise"), () => l.play("surprise"), () => {
      // The rule nobody expects is on the page as the sentence says it: the caged one pushes harder.
      const { push } = cageOf(l.obs())!;
      l.play("hello");
      expect(cageOf(l.obs())!.push).toBeGreaterThan(push);
    }, () => {
      const bars = (more: string) => ((c) => `It pushes ${c.push}. Put up ${c.push - c.bars}${more} bars.`)(cageOf(l.obs())!);
      expect(l.says()).toBe(bars(""));
      // 2026-12-22: while the bars are short it points at a card that puts some up.
      expect(l.at()).toContain(`data-card-uid="${uidOf(l.obs(), "put_up_bars")}"`);
      l.play("put_up_bars");
      expect(l.says()).toBe(bars(" more"));
      l.play("put_up_bars");
    }, () => {
      expect(l.missed()).toBe(false);
      l.endTurn();
    }];
    for (const does of steps) {
      does();
      gone.push([l.step(), l.points()]);
    }
    expect(gone).toEqual(["aim", "fill", "loud", "bars", "door", "both"].map((id) => [id, [true, true]]));
    expect(coached.steps.at(-1)!.serves!(seenOn(l.store))).toBe(true);
  });

  it("is won in its second turn by the shout and the bars, both in one cell, and lost by a scare first", () => {
    const won = lessonAt("both", secondTurn()), greedy = lessonAt("both", secondTurn());
    for (const k of ["hello", "put_up_bars", "put_up_bars"] as const) won.play(k);
    expect(cageOf(won.obs())!.door).toMatchObject({ heads: 2, short: 0 });
    won.endTurn();
    const [one, two] = won.obs().paid!.cells.map((c) => c.pays);
    expect([won.step(), coached.end!.says]).toEqual(["end", `Two at once pay ${two}, not ${2 * one!}.`]);
    for (const k of ["surprise", "hello", "put_up_bars", "put_up_bars"] as const) greedy.play(k);
    greedy.endTurn();
    expect([greedy.step(), greedy.missed()]).toEqual(["both", true]);
  });

  // Regression (2026-12-23): bars put up and the turn ended at the Loud sentence, it stood there again as it was, as if the press had been lost.
  it("says \"Again.\" before the sentence of a step begun over", () => {
    const clock = new ManualClock(), store = onDevice(null, { clock });
    store.openCoached();
    // It opens as a fight does, whose first press waits for the still moment after it (as asked, 2026-12-25).
    clock.advance(INERT_MS);
    const step = (): CoachedStep<Shape> => coached.steps[store.getSnapshot().shell.coached!.at]!, line = () => words(inPage(store, DESK, createElement(CoachedLayer, { page: "fight", covered: false, frame: null, box: { w: 1728, h: 934 } })));
    for (const k of ["surprise", "surprise"] as const) {
      press(store, playOf(store, k));
      while (step().done(seenOn(store), store.coachedFrom() as BeastObs)) store.coachedNext(true);
    }
    const said = step().says(seenOn(store));
    expect([step().id, line().includes(said), line().includes("Again.")]).toEqual(["loud", true, false]);
    press(store, playOf(store, "put_up_bars"));
    press(store, "endTurn:press");
    expect(step().missed(seenOn(store), store.coachedFrom() as BeastObs)).toBe(true);
    store.coachedBack();
    expect(line()).toContain(`Again. ${said}`);
  });

  // Regression (2026-12-25): it stood there finished, its bears in the hall and its cards in his hand, where a fight has them come in.
  it("opens as a fight: foes come into an empty hall, then cards, one by one, and no longer than in a run's first", () => {
    const opening = (opens: (store: Store<Shape>) => void) => {
      const clock = new ManualClock(), store = onDevice(null, { clock, replayer: createReplayer }), seen = new Set<string>();
      opens(store);
      let ms = 0;
      for (; ms < 9000 && store.replayer.busy(); ms += 10, clock.advance(10)) seen.add(((e) => `${e?.enemies.length ?? 0} ${e?.hand.length ?? 0}`)(modelOf(store).view!.encounter));
      return { seen: [...seen], ms };
    };
    const lesson = opening((s) => s.openTutorial()), run = opening((s) => (s.newRun("regular"), s.closeIntro())), [foes, cards] = lesson.seen.at(-1)!.split(" ").map(Number);
    expect(lesson.seen).toEqual([...Array.from({ length: foes! + 1 }, (_, k) => `${k} 0`), ...Array.from({ length: cards! }, (_, k) => `${foes} ${k + 1}`)]);
    expect([foes! > 1, cards! > 2, lesson.ms <= run.ms]).toEqual([true, true, true]);
  });
});

// Regression (2026-12-23): nothing played from the door that won the fight until a card was taken.
it.each(["full", "reduced"] as const)("a won fight's end is quiet while its pay is counted, and has the act's music back once that has rung out: motion %s", async (motion) => {
  const clock = new ManualClock(), store = onDevice(null, { clock });
  store.loadFixture(caught(inRoom("moths") as BeastState));
  store.settleNow();
  press(store, "endTurn:press");
  store.setSettings({ motion });
  const quiet = (): boolean => audio.hush!("reward", modelOf(store).obs, modelOf(store) as never) > 0, Purse = () => <p data-purse="">{usePurseWaits(useSnap().model as Model) ? "as it was" : "paid"}</p>;
  expect(quiet()).toBe(true);
  const page = await stand(store, DESK, createElement(Purse)), told = new Set<string>();
  for (let ms = 0; ms <= 1500; ms += 50) {
    told.add(`${page.having("data-purse")[0]!.textContent}, ${quiet() ? "alone" : "with music"}`);
    await page.after(() => clock.advance(50));
  }
  expect([...told]).toEqual(motion === "reduced" ? ["paid, with music"] : ["as it was, alone", "paid, alone", "paid, with music"]);
});

describe("between two acts", () => {
  const over = (store: Store<Shape>): string => client.views.over(modelOf(store) as never)?.name ?? "";

  // As asked, 2026-12-23: a scene between acts plays by itself the first time a browser comes to it; after that the act's end goes straight on, and THE STORY holds those seen.
  it("the scene plays as Act 1 ends, and not again once it was gone through", () => {
    const boss = inRoom(game.content.acts[0].boss.fallback.replace("beast_", "")) as BeastState;
    /** Act 1's last fight won, to the step that ends the act. */
    const ends = (history: object | null): Store<Shape> => {
      const store = storeAt(caught(boss));
      if (history !== null) local(store, { t: "history", history });
      for (let i = 0; i < 9 && store.obs()!.run.act === 1; i++) press(store, (store.obs()!.legal.find((l) => l.key === "endTurn:press") ?? store.obs()!.legal[0]!).key);
      expect(store.obs()!.run.act).toBe(2);
      return store;
    };
    const story = (store: Store<Shape>) => [...new Set(client.storySince!(modelOf(store) as never).map((x) => x.picture))], chapter = (store: Store<Shape>) => /data-chapter-wide="">(Act \d)/.exec(pageOf(store))?.[1];
    const first = ends(null), pictures = scenesNow(modelOf(first) as never), closing = pictures[0]!.picture!.replace("scene/", "");
    expect(over(first)).toBe("scene:1");
    for (let i = 1; i < pictures.length; i++) local(first, { t: "scene" });
    // Regression (2026-12-17): the bar said Act 2 over the pictures that close Act 1.
    expect(chapter(ends(null))).toBe("Act 1");
    // Not seen until its last picture is gone on from.
    expect([modelOf(first).history?.scenes, story(first)]).toEqual([undefined, []]);
    local(first, { t: "scene" });
    const { history } = modelOf(first);
    expect([over(first).startsWith("scene"), history!.scenes, story(first), chapter(first)]).toEqual([false, [closing], [`scene/${closing}`], "Act 2"]);
    const again = ends(history!);
    expect([scenesNow(modelOf(again) as never), over(again).startsWith("scene")]).toEqual([[], false]);
  });

  // Regression (2026-12-24): every closing of an act was seen as the one, so whoever had seen the Grey Man shut in never saw the page with SCP-939 in the cage.
  it("the scene plays once for each boss an act shuts in", () => {
    const o = engine.observe(atAct(packRun({ seed: 7, difficulty: "regular", variant: null }), 2) as BeastState);
    const ends = (panel: string, scenes: readonly string[]) => {
      const ended = { e: "actEnded", act: 1, panels: [{ panel, lines: [{ name: "Ruth", says: "Out." }] }] } as unknown as GameEvent;
      const now = slice.onStep!({ key: "x", action: { t: "endTurn" }, before: o, after: o, shown: [ended], lines: [], ended: null } as never, { ...slice.init(), history: { videos: [], book: [], scenes } });
      return { plays: now.seam != null, seen: slice.update(now, { t: "scene", to: 1 }, o).history?.scenes };
    };
    expect(ends("scene/a1-close-939", ["a1-close"])).toEqual({ plays: true, seen: ["a1-close", "a1-close-939"] });
    expect([ends("scene/a1-close", ["a1-close-939"]).plays, ends("scene/a1-close-939", ["a1-close", "a1-close-939"]).plays]).toEqual([true, false]);
  });

  describe("its pictures", () => {
    beforeEach(() => void vi.stubGlobal("Image", class {}));
    const store = storeAt(atAct(packRun({ seed: 7, difficulty: "regular", variant: null }), 2));
    const at = (scene: number) => ({ ...modelOf(store), seam: { ended: 1, began: 2, name: "The Offices", closing: 1, pictures: ["scene/a1-close", "scene/a2-close"].map((picture) => ({ picture, lines: [] })) }, scene }) as never;
    const drawn = (scene: number): string => inPage(store, DESK, createElement(client.views.over(at(scene))!.view as never, { model: at(scene), send: () => {}, box: DESK } as never));

    // Regression (2026-12-22): the scene waited until its picture was decoded, so on a slow line the next act's first fight stood open under it with its cards to be pressed.
    it("stand over the page before they are here", () => {
      expect([/data-move-on="scene"/.test(drawn(0)), drawn(0).includes("scene/a1-close")]).toEqual([true, true]);
    });

    // Regression (2026-12-22): the opening had a SKIP and the scenes after it had none.
    it("have a SKIP until the last, which leaves the whole scene", () => {
      expect([0, 1].map((n) => controls(drawn(n)).includes("scene-skip"))).toEqual([true, false]);
      const { scene } = slice.update({ scene: 0 } as never, { t: "scene", to: scenesNow(at(0)).length }, null);
      expect(client.views.over(at(scene))).toBeNull();
    });
  });

  // Regressions (2026-12-25): the scene after the Doorman lay over his last door from the press that shut it, and the slam was never seen; and it stood on the page he left once he had chosen,
  // and held what he had chosen behind it for good.
  it("the scene after the Doorman comes once the page has turned from his fight, and goes as he chooses a way", () => {
    const page = (view: string, onward = false) => ({ screen: { view }, run: onward ? { onward: "the-last-room" } : {} }) as never, asked = page("board", true);
    expect([page("encounter"), asked].map((shown) => atTheScene({ obs: asked, shown }))).toEqual([false, true]);
    expect(["encounter", "over"].map((view) => atTheScene({ obs: page(view), shown: asked }))).toEqual([false, false]);
  });
});

describe("a won run's last page", () => {
  const fight = newRun(game, { seed: seed(3), difficulty: "regular", profile: NEW_PROFILE }) as unknown as BeastState, store = storeAt(fight), model = modelOf(store);
  const BLOCK: readonly BlockCell[] = [
    { heads: 2, kinds: ["beast_moth", "beast_chair"], classes: ["safe", "safe"], days: 4, hundred: false },
    { heads: 1, kinds: ["beast_guard"], classes: ["euclid"], days: 103, hundred: true },
  ];
  const PANELS = [
    { panel: "scene/a3-end", lines: [{ name: "the Beast", says: "Everybody, this is SCP-3125.", narrated: true }] },
    { panel: "scene/a3-end-2", lines: [{ name: "SCP-3125", says: "Stop looking at me." }, { name: "the Beast", says: "Congratulations! You're famous.", narrated: true }] },
  ];
  const draw = (block: readonly BlockCell[], scene?: number, more: { readonly flags?: readonly string[]; readonly form?: Form } = {}) => {
    const box = boxAt(more.form ?? "desk"), obs = { ...model.obs, bosses: [...model.obs!.bosses!.slice(0, -1), BOSSES_LATER.cases.gates.queue], run: { ...model.obs!.run, flags: more.flags ?? [] }, screen: { view: "over", result: "won", ending: PANELS }, block, inCells: block.reduce((a, c) => a + c.heads, 0), legal: [] } as unknown as BeastObs, Ending = viewsOf(DRESS).ending!;
    return plain(inPage(store, box, <Ending box={box} model={{ ...model, obs, shown: obs, legal: [], scene: scene ?? endingPagesOf(obs).length - 1 } as never} send={() => {}} />));
  };

  // Regression (2026-12-17): what the run was stood small at the card's foot under an empty band; it stands in the band, once.
  it("is the end card: what it was, his block pinned up, the next video and the title, each with what it does", () => {
    const card = draw(BLOCK), tips = (control: string) => tagged(card, "data-control").find((t) => t.v === control)!.tag;
    expect([card.split(WON_WORDS).length - 1, card.indexOf(WON_WORDS) > card.indexOf("data-scene-lines=")]).toEqual([1, true]);
    expect([tips("again").includes(`data-tip="${AGAIN_WORDS.won}"`), tips(CONTROL.toTitle).includes(`data-tip-line="${ENDING_TIPS.title.line}"`)]).toEqual([true, true]);
    expect([controls(card).includes("new-hard"), controls(card).includes("ending-continue"), tagged(card, "data-block-cell").length]).toEqual([true, false, BLOCK.length]);
    expect(card).toContain(`data-value-of="cell-days:1">${BLOCK[1]!.days}<`);
  });

  // Regression (a player on a phone, 2026-12-28): a finger on any cell opened one list of all, which ends before the later ones.
  it("on a phone says of the cell a finger is on who is in it, and beside them all lists every cell", async () => {
    const at = { w: 480, h: 320 }, lit = { n: BLOCK.length, line: true, moves: false } as never;
    const t = await stand(store, boxAt("phone"), <PhoneBackIn block={BLOCK} game={game} at={at} lit={lit} />);
    layOut();
    const wall = () => t.having("data-block-read")[0]!, middle = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    for (const [i, cell] of BLOCK.entries()) {
      await t.press("data-block-read", "", finger(middle(t.having("data-block-cell", String(i))[0]!.getBoundingClientRect() as DOMRect), { down: true }));
      expect([wall().attrs.get("data-tip"), wall().attrs.get("data-tip-line")]).toEqual([cellTip(cell, game).title, cellTip(cell, game).line]);
    }
    await t.press("data-block-read", "", finger({ x: -5, y: -5 }, { down: true }));
    expect(wall().attrs.get("data-tip")).toBe(LOCKED_UP.title);
    vi.restoreAllMocks();
  });

  // Regression (2026-12-17): the mark drew nothing, and no page of a won run ever showed them.
  it("says who of the Hard rooms he walked past was caught at the gate, and nothing where he walked past none", () => {
    const [rooms, flags] = [Object.keys, Object.values].map((of) => of(game.content.map!.passed!).slice(0, 2) as string[]), names = rooms!.map((c) => game.content.enemies[game.content.cases[c as never]!.enemies[0]!.enemy]!.name);
    for (const form of FORMS) {
      const [mark, ...more] = tagged(draw(BLOCK, undefined, { flags: flags!, form }), "data-gate-caught");
      expect([mark!.v, more, names.every((name) => mark!.tag.includes(name)), tagged(draw(BLOCK, undefined, { form }), "data-gate-caught")], form).toEqual(["2", [], true, []]);
      if (form === "phone") expect(mark!.tag).toContain(`min-height:${TAP}px`);
    }
  });

  // As asked, 2026-12-23: the very things he shut in, each cell theirs, and not a picture that is the same for every run.
  it("has a last picture with the very things he shut in, and nobody who is elsewhere by then", () => {
    const caught = (block: readonly BlockCell[]) => tagged(draw(block, 2), "data-caught").map((t) => t.v);
    // The Doorman holds the Beast's own door and SCP-3125 is in its room, so neither has a cell of the block.
    const elsewhere = (["gate_one", "gate_two", "gate_chains", "gate_fire", "scp_3125"] as const).map((e): BlockCell => ({ heads: 1, kinds: [foeId(e)], classes: ["keter"], days: 0, hundred: false }));
    for (const block of [BLOCK, [...BLOCK, ...elsewhere]]) {
      expect(caught(block)).toEqual(BLOCK.flatMap((c) => c.kinds));
      expect(tagged(draw(block, 2), "data-block-cell").length + outAgain({ block, screen: { view: "over", result: "won" } } as unknown as BeastObs, game).length).toBe(block.length);
    }
    expect([caught([]), draw([], 2).includes('data-back-in="0"')]).toEqual([[], true]);
  });

  it("aside, his deck's drawer is the same wherever a copy lies in a fight", () => {
    const moved = structuredClone(fight) as unknown as { screen: { enc: { piles: { hand: { uid: number }[]; discard: number[] } } } }, { piles } = moved.screen.enc, Deck = viewsOf(null).drawers["deck"]!;
    [piles.discard, piles.hand] = [piles.hand.map((h) => h.uid), []];
    const drawer = (s: unknown) => { const at = storeAt(s); return inPage(at, DESK, <Deck box={DESK} model={modelOf(at) as never} send={() => {}} />); };
    expect(drawer(moved)).toBe(drawer(fight));
  });
});
