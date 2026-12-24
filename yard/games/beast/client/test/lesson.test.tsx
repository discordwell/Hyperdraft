// The lesson (lesson.ts): its small fight played by the game's own engine as its sentences say, each step done by doing it;
// the wrong move of the last one bursts the cage; what each sentence points at is on both forms' pages.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/lesson.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { DesignBox, GameShape, CoachedStep, TutorialSeen } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CoachedLayer } from "../../../../packages/shell/src/wiki/Coached.tsx";
import { targetOf } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { artWith } from "../art.tsx";
import client from "../index.tsx";
import { coached, firstTurn, secondTurn } from "../lesson.ts";
import type { BeastObs, BeastState, Shape } from "../shape.tsx";
import { ART, CONTROL, TAKES_THING } from "../shape.tsx";
import { cageOf, encounterOf } from "../table.tsx";
import { tutorial } from "../wiki.tsx";

type Seen = TutorialSeen<Shape>;

/** The lesson at a step, played by his plays, going from step to step as the shell does (packages/shell/src/wiki/Coached.tsx). */
function lessonAt(id: string, state: BeastState) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const obs = (): BeastObs => store.getSnapshot().obs as BeastObs;
  let at = coached.steps.findIndex((s) => s.id === id);
  let from = obs();
  const seen = (input: Seen["input"] = "mouse"): Seen => ({ model: store.getSnapshot().model as Seen["model"], obs: obs(), page: "fight", step: store.lastStep() as Seen["step"], input, again: false });
  const step = (): CoachedStep<Shape> | undefined => coached.steps[at];
  const goOn = (): void => {
    while (step()?.done(seen(), from) === true) {
      at++;
      from = obs();
    }
  };
  const act = (key: string): void => {
    store.send({ kind: "act", key: key as never });
    goOn();
  };
  const uid = (k: KindKey): number => encounterOf(obs())!.hand.find((h) => h.card === kindId(k))!.uid as unknown as number;
  return {
    obs,
    seen,
    step: () => step()?.id ?? "end",
    says: () => step()!.says(seen()),
    points: () => targetOf(step()!, seen()),
    missed: () => step()!.missed(seen(), from),
    pick: (k: KindKey) => store.send({ kind: "local", msg: { t: "aim", card: uid(k) } }),
    drop: () => store.send({ kind: "local", msg: { t: "drop" } }),
    /** Plays a card of the kind, on the first thing it can go to. */
    play: (k: KindKey) => act(store.getSnapshot().model!.legal.find((l) => l.action.t === "play" && (l.action.card as unknown as number) === uid(k))!.key),
    endTurn: () => act("endTurn:press"),
    undo: () => store.undo(),
    page: (size: { readonly w: number; readonly h: number }, form?: "phone"): string => {
      const b = form === undefined ? boxFor(size) : boxFor(size, form);
      if (!b.ok) throw new Error("no box");
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
    },
  };
}

/** What a selector of the lesson's names, looked for in markup: its first part's attributes on one tag. */
const drawn = (markup: string, selector: string): boolean =>
  selector.split(",").some((one) => {
    const attrs = [...one.trim().split(" ").at(-1)!.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]!);
    return [...markup.matchAll(/<[a-z][^>]*>/g)].some(([t]) => attrs.every((a) => t.includes(a)));
  });

const SIZES = [[{ w: 1728, h: 934 }, undefined], [{ w: 844, h: 390 }, "phone"]] as const;

describe("the lesson's fight", () => {
  it("goes through its first turn as its sentences say, each step done by doing it", () => {
    const l = lessonAt("aim", firstTurn());
    const rings = (what: string): void => {
      for (const [size, form] of SIZES) expect(drawn(l.page(size, form), l.points()), `${what}, ${size.w}x${size.h}: ${l.points()}`).toBe(true);
    };
    l.pick("put_up_bars");
    expect(l.says()).toBe("Now the cage.");
    l.drop();
    expect(l.says()).toBe("Click a card.");
    expect(l.points()).toContain(TAKES_THING);
    rings("a card");
    l.pick("surprise");
    expect(l.says()).toBe("Now the thing to frighten.");
    l.play("surprise");
    expect([l.step(), l.says()]).toEqual(["fill", "Frighten it until it runs into your cage."]);
    l.play("surprise");
    expect([l.step(), l.says()]).toEqual(["loud", "Loud frightens everything, even in your cage."]);
    rings("the Loud card");
    const before = cageOf(l.obs())!;
    l.pick("hello");
    expect(l.says()).toBe("Now the room: they all hear it.");
    l.play("hello");
    const after = cageOf(l.obs())!;
    // The rule nobody expects is on the page as the sentence said it: the caged one pushes harder.
    expect(after.push).toBeGreaterThan(before.push);
    expect([l.step(), l.says()]).toEqual(["bars", "It pushes 9. Put up 9 bars."]);
    rings("a card that puts up bars");
    l.play("put_up_bars");
    expect(l.says()).toBe("It pushes 9. Put up 3 more bars.");
    l.play("put_up_bars");
    expect([l.step(), l.says()]).toEqual(["door", "End the turn. The door shuts it in."]);
    expect(l.points()).toContain(CONTROL.endTurn);
    rings("END TURN");
    expect(l.missed()).toBe(false);
    l.endTurn();
    expect([l.step(), l.says()]).toEqual(["both", "Shut both in together. It pays double."]);
    const next = coached.steps.at(-1)!;
    expect(next.serves!(l.seen())).toBe(true);
    rings("the shout");
  });

  it("stands up its last step as that turn leaves it", () => {
    const played = lessonAt("aim", firstTurn());
    for (const k of ["surprise", "surprise", "hello", "put_up_bars", "put_up_bars"] as const) played.play(k);
    played.endTurn();
    expect(encounterOf(lessonAt("both", secondTurn()).obs())).toEqual(encounterOf(played.obs()));
  });

  it("is won in its second turn by the shout and the bars, both in one cell, and lost by a scare first", () => {
    const won = lessonAt("both", secondTurn());
    for (const k of ["hello", "put_up_bars", "put_up_bars"] as const) won.play(k);
    expect(cageOf(won.obs())!.door).toMatchObject({ heads: 2, short: 0 });
    won.endTurn();
    expect(won.step()).toBe("end");
    const paid = won.obs().paid!.cells.map((c) => c.pays);
    expect(paid).toEqual([1, 4]);
    expect(coached.end!.says).toBe(`Two at once pay ${paid[1]}, not ${2 * paid[0]!}.`);
    const greedy = lessonAt("both", secondTurn());
    for (const k of ["surprise", "hello", "put_up_bars", "put_up_bars"] as const) greedy.play(k);
    greedy.endTurn();
    expect(greedy.step()).toBe("both");
    expect(greedy.missed()).toBe(true);
  });

  it("asks for the thing again when he takes back the card that sent it in", () => {
    const l = lessonAt("aim", firstTurn());
    for (const k of ["surprise", "surprise", "hello"] as const) l.play(k);
    expect(l.step()).toBe("bars");
    l.undo();
    l.undo();
    expect(cageOf(l.obs())!.door.heads).toBe(0);
    expect(l.says()).toBe("Frighten it until it runs into your cage.");
    expect(l.points()).toContain(TAKES_THING);
    l.play("surprise");
    expect(l.says()).toMatch(/^It pushes \d+\. Put up \d+ bars\.$/);
  });

  it("goes back from a turn ended with its step not done", () => {
    const l = lessonAt("aim", firstTurn());
    expect(l.missed()).toBe(false);
    l.endTurn();
    expect([l.step(), l.missed()]).toEqual(["aim", true]);
  });

  // Regression (2026-12-23): bars put up and the turn ended at the Loud sentence, it stood there again as it was, as if the press had been lost.
  it("says \"Again.\" before the sentence of a step begun over", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.openCoached();
    const line = (): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(CoachedLayer, { page: "fight", covered: false, frame: null, box: { w: 1728, h: 934 } }))).split('data-words="line"')[1]!;
    const step = (): CoachedStep<Shape> => coached.steps[store.getSnapshot().shell.coached!.at]!;
    const seen = (): Seen => ({ model: store.getSnapshot().model as Seen["model"], obs: store.getSnapshot().obs as BeastObs, page: "fight", step: store.lastStep() as Seen["step"], input: "mouse", again: false });
    const act = (key: string): void => void store.send({ kind: "act", key: key as never });
    const play = (k: KindKey): void => act(store.getSnapshot().model!.legal.find((l) => l.action.t === "play" && encounterOf(seen().obs)!.hand.some((h) => l.action.t === "play" && h.uid === l.action.card && h.card === kindId(k)))!.key);
    for (const k of ["surprise", "surprise"] as const) {
      play(k);
      while (step().done(seen(), store.coachedFrom() as BeastObs)) store.coachedNext(true);
    }
    expect(step().id).toBe("loud");
    expect(line()).not.toContain("Again.");
    play("put_up_bars");
    act("endTurn:press");
    expect(step().missed(seen(), store.coachedFrom() as BeastObs)).toBe(true);
    store.coachedBack();
    expect(line()).toContain("<b>Again. </b>Loud frightens everything, even in your cage.");
  });

  // The coordinator, 2026-12-23: one sentence of at most eight words.
  it("says each step in at most eight words, by the input in use", () => {
    const l = lessonAt("aim", firstTurn());
    expect((["touch", "mouse", "keys"] as const).map((i) => coached.steps[0]!.says(l.seen(i)))).toEqual(["Tap a card.", "Click a card.", "Pick a card."]);
    const said = new Set<string>([coached.end!.says]);
    for (const k of ["surprise", "surprise", "hello", "put_up_bars", "put_up_bars"] as const) {
      said.add(l.says());
      l.pick(k);
      said.add(l.says());
      l.play(k);
      said.add(l.says());
    }
    l.endTurn();
    said.add(l.says());
    expect(said.size).toBeGreaterThan(8);
    for (const s of said) expect(s.split(" ").length, s).toBeLessThanOrEqual(8);
  });

  it("teaches all the first fight's guide says", () => {
    expect(new Set(coached.steps.flatMap((s) => s.teaches ?? []))).toEqual(new Set(tutorial.map((s) => s.id)));
  });

  it("ends on two in one shut cell and him beside it", () => {
    const picture = artWith({}).standIn(ART.together)({ w: 1700, h: 850 });
    expect([...picture.matchAll(/data-who-drawn="[^"]*bear/g)]).toHaveLength(2);
    expect(picture).toContain("data-lock");
    expect(picture).toContain('data-who="player"');
  });
});
