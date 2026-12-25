// One page gives way to the next (app/turn.ts): what the page is drawn from while the browser takes its picture of the page
// that goes, what a turn is called and how long it takes, and when there is none.

import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameAudio, GameClient, Route, ShellState } from "../src/game.ts";
import { keepBox } from "../src/app/box.ts";
import { ASKS_MS, HOLD_MS, LATEST_MS, TURN_MS, installTurns, isNew, standing, turnOf } from "../src/app/turn.ts";
import type { TurnWorld } from "../src/app/turn-world.ts";
import type { Lacks } from "../src/app/whole.ts";
import { BARE, LACKS_NOTHING, LONGEST_MS } from "../src/app/whole.ts";
import { forgetComing, hasLanded } from "../src/art/coming.ts";
import { BrowserClock } from "../src/stage/clock.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import { later } from "../src/app/later.ts";
import { INERT_MS, Store } from "../src/app/store.ts";
import { laterTheatre } from "../src/cinema/later.tsx";
import { installAudio } from "../src/audio/install.ts";
import { RecordingWorld } from "../node/audio-world.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { fakeReplayer } from "./fixture/replayer.ts";
import { boxAt, testStore } from "./helpers.ts";
import { wayByScript } from "../src/ui/press-fill.ts";

const page = (name: string) => ({ page: name, over: null });
const over = (name: string, what: string) => ({ page: name, over: what });
const settled = (): Promise<void> => new Promise((r) => setTimeout(r));
/** A promise the test keeps or breaks. */
function owed(): { readonly promise: Promise<void>; readonly keep: () => void; readonly fail: () => void } {
  let [keep, fail] = [() => {}, () => {}];
  const promise = new Promise<void>((ok, no) => ([keep, fail] = [ok, () => no(new Error("skipped"))]));
  return { promise, keep: () => keep(), fail: () => fail() };
}

/** A store whose pages turn by hand: `picture()` is the browser with its picture taken, `gone()` with the picture gone. */
function turning(game: Partial<GameClient<TinyShape>> = {}, opts: { readonly speed?: "normal" | "fast" | "instant"; readonly frozen?: boolean; readonly hidden?: boolean; readonly alone?: boolean; readonly none?: boolean; readonly slow?: boolean; readonly replayer?: typeof fakeReplayer } = {}) {
  // Its new-run page is a page of its own beside the title, which is all these turns ask of one. What is taken back is drawn as the page draws it (main.tsx `undone`).
  const { store } = testStore({ speed: opts.speed ?? "normal", game: { ...tiny, ...game, views: { ...tiny.views, newRun: () => null, ...game.views } }, undone: (draw) => atOnce(draw), ...(opts.replayer === undefined ? {} : { replayer: opts.replayer }) });
  store.setSettings({ motion: "full" });
  const begun: { change: () => void; changed: () => void; drawn: () => void; gone: (failed?: boolean) => void; whole: () => Promise<void> | null; ended: boolean }[] = [];
  const dressed: (string | null)[] = [];
  const late: { (): void; readonly ms: number }[] = [];
  const stood = new Set<object>(), held: string[] = [];
  const clock = { get stands() { return stood.size; }, frozen: () => opts.frozen === true, stand: () => ((by) => (stood.add(by), () => void stood.delete(by)))({}) };
  const world: TurnWorld = {
    begin: (change, _ends, whole) => {
      const [changed, drawn, gone] = [owed(), owed(), owed()];
      const t = { change, changed: changed.keep, drawn: drawn.keep, gone: (failed = false) => (failed ? gone.fail() : gone.keep()), whole: () => whole(() => void held.push("still")), ended: false };
      begun.push(t);
      return { changed: changed.promise, drawn: drawn.promise, gone: gone.promise, end: () => void (t.ended = true) };
    },
    hidden: () => opts.hidden === true,
    draw: (change) => change(),
    after: (ms, then) => {
      const due = Object.assign(() => (gives(), then()), { ms }), gives = () => void (late.includes(due) && late.splice(late.indexOf(due), 1));
      late.push(due);
      return gives;
    },
    dress: (t) => void dressed.push(t === null ? null : `${t.from} > ${t.to} ${t.ms}`),
  };
  const marks: boolean[] = [];
  /** How far what the next page needs has come, 0 to 1, as the control he pressed is told while the page he leaves is alive; null where it is not. */
  let far: (() => number) | null = null;
  /** What the page drawn lacks, and the page's time, which goes on by a picture of 16 ms at a time (app/whole.ts). */
  const line = { lacks: LACKS_NOTHING as Lacks, at: 0, next: [] as (() => void)[] };
  const pass = (ms: number): Promise<void> => {
    for (const end = line.at + ms; line.at < end; ) {
      line.at += 16;
      for (const f of line.next.splice(0)) f();
    }
    return settled();
  };
  /** What on the page was asked to move and has not begun. */
  const moves: Animation[] = [];
  const atOnce = installTurns(store, clock, opts.none === true ? null : world, { waits: (on, done) => (marks.push(on), (far = done ?? null)), pictured: () => () => {}, goes: () => {}, ends: () => {} }, { now: () => line.at, next: (f) => void line.next.push(f), takes: (kb) => kb * 10, slow: () => opts.slow === true, makes: () => 0, lacks: () => () => line.lacks, moves: () => moves });
  const drawn: string[] = [];
  const draw = () => {
    const s = standing(store.game.views, store.page.getSnapshot());
    drawn.push(s.over ?? s.page);
  };
  if (opts.alone !== true) store.page.subscribe(draw);
  const on = (): string => ((s) => s.over ?? s.page)(standing(store.game.views, store.page.getSnapshot()));
  return { store, atOnce, clock, marks, far: () => (far === null ? null : Math.round(far() * 100)), moves, begun, dressed, late, drawn, held, line, pass, on, change: () => (begun.at(-1)!.change(), begun.at(-1)!.changed(), settled()), seen: () => (begun.at(-1)!.drawn(), settled()), picture: () => (begun.at(-1)!.change(), begun.at(-1)!.changed(), begun.at(-1)!.drawn(), settled()), gone: (failed?: boolean) => (begun.at(-1)!.gone(failed), settled()) };
}

describe("a turn of the page", () => {
  it("names both ends on the page's root only as it changes, so the game's sheet moves nothing of the page that goes before its picture is taken", async () => {
    // Regression (2026-12-23, filmed): a page that comes in from the side had the page that goes photographed out there too, so an empty window went.
    const t = turning();
    t.store.openNewRun();
    expect([t.store.turning, t.dressed]).toEqual(["goes", []]);
    await t.picture();
    expect([t.store.turning, t.dressed]).toEqual(["came", [`title > newRun ${TURN_MS.page}`]]);
  });

  it("is drawn from the page on the glass until the browser has its picture, then from the newest", async () => {
    const t = turning();
    t.store.openNewRun();
    expect([t.on(), t.store.getSnapshot().shell.screen, t.store.turning, t.clock.stands]).toEqual(["title", "newRun", "goes", 1]);
    // What comes meanwhile is drawn with the page that comes.
    t.store.setSettings({ labels: true });
    expect([t.drawn, t.on(), t.begun.length]).toEqual([[], "title", 1]);
    await t.picture();
    expect([t.drawn, t.store.page.getSnapshot().shell.settings.labels, t.store.turning, t.clock.stands]).toEqual([["newRun"], true, "came", 0]);
    // The page that comes is live under the picture.
    t.store.setSettings({ labels: false });
    expect([t.drawn.length, t.begun.length]).toEqual([2, 1]);
    await t.gone();
    expect([t.store.turning, t.dressed]).toEqual([null, [`title > newRun ${TURN_MS.page}`, null]]);
  });

  // Regression (the end of a fight in one game, filmed 2026-12-23): its sound came 0.2 s before the page that comes was on
  // the glass, whose first frame was slow, and its replay and stage had begun meanwhile.
  it("is heard, and the page that comes begins, once that page is on the glass, whatever changes on it before", async () => {
    const heard: string[] = [];
    const audio: GameAudio<TinyShape> = { sounds: {}, beds: {}, bed: () => null, page: (from, to) => (heard.push(`${from} ${to}`), null) };
    const t = turning({ audio });
    installAudio(t.store, new RecordingWorld(), () => () => undefined);
    t.store.openNewRun();
    await t.change();
    t.store.setSettings({ labels: true });
    expect([t.drawn, t.store.turning, t.clock.stands, heard]).toEqual([["newRun", "newRun"], "comes", 1, []]);
    await t.seen();
    expect([t.clock.stands, heard]).toEqual([0, ["title newRun"]]);
    await t.gone();
    // A picture the browser gave up leaves nothing standing.
    t.store.toTitle();
    await t.change();
    await t.gone(true);
    expect([t.clock.stands, t.store.turning, heard]).toEqual([0, null, ["title newRun", "newRun title"]]);
  });

  // Regression (the lead of Delve!, 2026-12-23): the turn was heard at the press, before the page that comes was drawn.
  it("is heard as the page that comes is drawn, and one that draws nothing does not turn a page alone", async () => {
    const heard: string[] = [];
    const audio: GameAudio<TinyShape> = { sounds: {}, beds: {}, bed: () => null, page: (from, to) => (heard.push(`${from} ${to}`), null) };
    const t = turning({ audio });
    installAudio(t.store, new RecordingWorld(), () => () => undefined);
    t.store.openNewRun();
    expect([t.store.getSnapshot().shell.screen, heard]).toEqual(["newRun", []]);
    await t.picture();
    expect([t.drawn, heard]).toEqual([["newRun"], ["title newRun"]]);
    await t.gone();
    const alone = turning({ audio }, { alone: true });
    installAudio(alone.store, new RecordingWorld(), () => () => undefined);
    alone.store.openNewRun();
    expect([alone.begun.length, heard]).toEqual([0, ["title newRun", "title newRun"]]);
  });

  // Regression (harness's run of early.spec.ts, 2026-12-23): HARD pressed before the script came was lost. The page makes his
  // presses for him one after another, and the turn to the new-run page had left the title standing for the second.
  it("is none for what is done at once: the page is the new one as it returns, and the next change turns again", () => {
    const t = turning();
    t.atOnce(() => t.store.openNewRun());
    expect([t.on(), t.store.turning, t.begun.length, t.drawn]).toEqual(["newRun", null, 0, ["newRun"]]);
    t.store.toTitle();
    expect([t.on(), t.store.turning, t.begun.length]).toEqual(["newRun", "goes", 1]);
  });

  // Regression (2026-12-24, a player's look): a card taken, and UNDO while the map it led to still came: the map went by its own turn.
  // The page gone back to, or forward to again, comes by the shell's own plain turn (`backTurn`), whichever way he went there.
  it("is none of the game's when a choice is taken back, a replay that still runs or not", async () => {
    const list = (s: ReturnType<typeof testStore>["store"]): boolean => (s.openWay(null as never), s.goTo(0));
    const views = { ...tiny.views, route: (_: unknown, s: ShellState): Route => (s.undoDepth === 0 ? { view: "reward" } : { view: "run" }) };
    for (const [runs, back] of [[true, (s) => s.undo()], [false, (s) => s.undo()], [true, list]] as [boolean, typeof list][]) {
      const t = turning({ views }, { replayer: createReplayer });
      t.atOnce(() => t.store.newRun("regular", { seed: 1, mode: "fixture" }));
      expect(t.store.press(t.store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key)).toBeNull();
      expect([t.on(), t.begun.length]).toEqual(["reward", 1]);
      await t.picture();
      await t.gone();
      if (!runs) t.store.settleNow();
      expect([t.on(), t.store.getSnapshot().shell.busy]).toEqual(["run", runs]);
      expect(back(t.store)).toBe(true);
      expect([t.on(), t.store.turning, t.begun.length]).toEqual(["run", "goes", 2]);
      await t.picture();
      expect([t.on(), t.dressed.at(-1)]).toEqual(["reward", `back > back ${TURN_MS.over}`]);
    }
  });

  it("gives way to the next one made under its picture, and is over when the browser gives it up", async () => {
    const t = turning();
    t.store.openNewRun();
    await t.picture();
    t.store.toTitle();
    expect([t.on(), t.store.turning, t.begun.length]).toEqual(["newRun", "goes", 2]);
    // The first one's end is not the second's.
    t.begun[0]!.gone(true);
    await settled();
    // The page that goes stands still for its picture, whatever brought it.
    expect([t.store.turning, t.dressed.at(-1)]).toEqual(["goes", null]);
    await t.picture();
    expect([t.store.turning, t.dressed.at(-1)]).toEqual(["came", `newRun > title ${TURN_MS.page}`]);
    await t.gone(true);
    expect([t.on(), t.store.turning, t.clock.stands]).toEqual(["title", null, 0]);
  });

  it("cuts to the page that comes when the browser's picture is late", async () => {
    const t = turning();
    t.store.openNewRun();
    t.late[0]!();
    expect([t.on(), t.begun[0]!.ended]).toEqual(["newRun", true]);
    // The picture that comes after all changes nothing.
    t.store.setSettings({ labels: true });
    await t.picture();
    await t.gone();
    expect([t.drawn, t.store.turning, t.clock.stands]).toEqual([["newRun", "newRun"], null, 0]);
  });

  // A page came on its bare ground, its picture 250 ms later (Delve!'s map, filmed 2026-12-23). As asked then: "a press must be
  // answered at once", "only the picture's change waits", "it waits at most about 1.2 s, then the map comes as it is".
  it("waits for a page that is not whole, the page that goes standing meanwhile, and no longer than it may", async () => {
    for (const comes of [true, false]) {
      let whole = false;
      const asked: string[] = [];
      const t = turning({ views: { ...tiny.views, whole: (m) => (asked.push(m.obs!.page), whole) } });
      t.store.box = boxAt(1280, 800);
      t.store.send({ kind: "newRun", difficulty: "regular", variant: null });
      const stands = () => [t.on(), t.store.turning, t.begun.length, t.clock.stands];
      expect(stands()).toEqual(["title", "goes", 0, 1]);
      const most = t.late.find((x) => x.ms === HOLD_MS)!, asks = () => t.late.find((x) => x.ms === ASKS_MS)!;
      asks()();
      asks()();
      expect([stands(), new Set(asked).size]).toEqual([["title", "goes", 0, 1], 1]);
      whole = comes;
      if (comes) asks()();
      else most();
      expect([t.begun.length, t.late.map((x) => x.ms)]).toEqual([1, [LATEST_MS]]);
      await t.picture();
      expect([t.on() === "title", t.store.turning, t.clock.stands]).toEqual([false, "came", 0]);
    }
  });

  it("asks nothing of a page outside a run, and waits for none that is whole", () => {
    const t = turning({ views: { ...tiny.views, whole: () => t.store.getSnapshot().shell.screen === "game" } });
    t.store.box = boxAt(1280, 800);
    t.store.openNewRun();
    expect(t.begun).toHaveLength(1);
    const run = turning({ views: { ...tiny.views, whole: () => true } });
    run.store.box = boxAt(1280, 800);
    run.store.send({ kind: "newRun", difficulty: "regular", variant: null });
    expect(run.begun).toHaveLength(1);
  });

  it("is a cut where nothing may move, where nobody sees it, and in a game that will have none", () => {
    for (const [why, game, opts] of [
      ["the game", { turn: false }, {}],
      ["this turn", { turn: () => null }, {}],
      ["instant", {}, { speed: "instant" }],
      ["a photograph", {}, { frozen: true }],
      ["a hidden page", {}, { hidden: true }],
      ["before the first draw", {}, { alone: true }],
    ] as const) {
      const t = turning(game, opts);
      t.store.openNewRun();
      expect([t.begun.length, t.on(), t.store.turning], why).toEqual([0, "newRun", null]);
    }
    const still = turning();
    still.store.setSettings({ motion: "reduced" });
    still.store.openNewRun();
    expect([still.begun.length, still.on()]).toEqual([0, "newRun"]);
  });
});

// Regression (2026-12-23, filmed by somebody who had no part in the game): after START the page was a bare one that said the
// fight was loading, for 0.7 seconds, and for more than 3.5 when the story was clicked through.
describe("a page that needs what is not here yet", () => {
  /** A game whose new-run page needs one part: on its way until it is given, as a part's promise is (app/later.ts). */
  function needy() {
    const part = owed();
    let here = false;
    const asked: string[] = [];
    const t = turning({ needs: (page) => (asked.push(page), page === "newRun" && !here ? part.promise : null) });
    return { ...t, asked, come: (lost = false) => ((here = true), lost ? part.fail() : part.keep(), settled()) };
  }

  it("comes when that is here: until then the page before it stands, no press on it goes anywhere, and the page's clock stands", async () => {
    const t = needy();
    t.store.openNewRun();
    expect([t.on(), t.store.turning, t.store.waits, t.marks, t.clock.stands, t.begun.length]).toEqual(["title", "goes", true, [true], 1, 0]);
    // Whatever changes meanwhile is drawn with the page that comes.
    t.store.setSettings({ labels: true });
    expect([t.on(), t.drawn]).toEqual(["title", []]);
    await t.come();
    expect([t.store.waits, t.marks, t.begun.length, t.on()]).toEqual([false, [true, false], 1, "title"]);
    await t.picture();
    await t.gone();
    expect([t.on(), t.store.turning, t.clock.stands, t.dressed[0]]).toEqual(["newRun", null, 0, `title > newRun ${TURN_MS.page}`]);
  });

  it("comes all the same when that was given up on, and where the page changes with no turn", async () => {
    const lost = needy();
    lost.store.openNewRun();
    await lost.come(true);
    expect([lost.store.waits, lost.begun.length]).toEqual([false, 1]);
    const cut = needy();
    cut.atOnce(() => cut.store.openNewRun());
    expect([cut.on(), cut.store.waits]).toEqual(["title", true]);
    await cut.come();
    expect([cut.store.waits, cut.clock.stands, cut.store.getSnapshot().shell.screen]).toEqual([false, 1, "newRun"]);
  });

  it("is the newest page he went to: one he turned back from meanwhile never comes", async () => {
    const t = needy();
    t.store.openNewRun();
    t.store.toTitle();
    await t.come();
    expect([t.on(), t.store.turning, t.begun.length, t.clock.stands]).toEqual(["title", null, 0, 0]);
  });
});

// The Mac, 2026-12-24, of a line of 130 KB a second: "A page or an opening begins when the pictures it needs are here. Until
// then the page before it stays, with its pressed button and the bar. If they are not here after five seconds ... a page
// comes with each picture's small copy in its place, never with an empty box."
describe("a page whose pictures are still on their way", () => {
  const missing: Lacks = { files: ["assets/foe.webp"], made: false };

  /** The new-run page, drawn under the picture of the title, which the browser would let go now. */
  async function coming(opts: Parameters<typeof turning>[1] = {}, game: Partial<GameClient<TinyShape>> = {}) {
    const t = turning(game, opts);
    t.line.lacks = missing;
    t.store.openNewRun();
    await t.change();
    const whole = t.begun.at(-1)!.whole();
    let over = whole === null;
    void whole?.then(() => (over = true));
    return { ...t, whole, isOver: () => over };
  }
  const stands = (t: ReturnType<typeof turning>) => [t.store.turning, t.store.waits, t.clock.stands, t.marks.at(-1)];

  it("is drawn under the picture of the page that goes, which stands until they are here and takes no press", async () => {
    const t = await coming();
    expect([t.on(), stands(t), t.isOver(), t.held.length > 0]).toEqual(["newRun", ["comes", true, 1, true], false, true]);
    await t.pass(900);
    expect([stands(t), t.isOver()]).toEqual([["comes", true, 1, true], false]);
    t.line.lacks = LACKS_NOTHING;
    await t.pass(48);
    // The way it goes is the one it had from the first: nothing is dressed again.
    expect([t.isOver(), t.store.waits, t.marks.at(-1), t.dressed]).toEqual([true, false, false, [`title > newRun ${TURN_MS.page}`]]);
    await t.seen();
    expect(stands(t)).toEqual(["came", false, 0, false]);
  });

  it("comes as it is after five seconds", async () => {
    const t = await coming();
    await t.pass(LONGEST_MS - 100);
    expect(t.isOver()).toBe(false);
    await t.pass(200);
    expect([t.isOver(), t.store.waits]).toEqual([true, false]);
  });

  it("goes at once where all of it is here", async () => {
    const t = turning();
    t.store.openNewRun();
    await t.change();
    expect([t.begun[0]!.whole(), t.store.waits, t.marks]).toEqual([null, false, []]);
  });

  it("gives way unseen to whatever takes its place meanwhile, and the turn is that one's then", async () => {
    const t = await coming({}, { turn: (_from, to) => (to === "run" ? { ms: 500 } : undefined) });
    t.store.newRun("regular", { seed: 1, mode: "fixture", intro: false });
    expect([t.begun.length, t.on(), t.store.turning]).toEqual([1, t.store.game.views.route(t.store.getSnapshot().model, t.store.getSnapshot().shell).view, "comes"]);
    t.line.lacks = LACKS_NOTHING;
    await t.pass(48);
    expect(t.dressed.at(-1)).toBe(`title > ${t.on()} ${t.on() === "run" ? 500 : TURN_MS.page}`);
  });

  it("is let go with the picture, where the browser gives that up", async () => {
    const t = await coming();
    await t.gone(true);
    expect([stands(t), t.on()]).toEqual([[null, false, 0, false], "newRun"]);
    // The looks that go on change nothing.
    t.store.toTitle();
    await t.pass(LONGEST_MS);
    expect([t.store.turning, t.store.waits]).toEqual(["goes", false]);
  });

  it("is not waited for where he has seen it, nor a drawer, the lesson or what a panel lay over", () => {
    const told = ([from, to]: readonly (readonly [string, string | null])[]): boolean => isNew({ page: from![0], over: from![1] }, { page: to![0], over: to![1] });
    expect([
      [["run", null], ["fight", null]],
      [["fight", "intro"], ["fight", null]],
      [["title", null], ["fight", "intro"]],
      [["run", null], ["run", "over:scene"]],
    ].map((x) => told(x as never))).toEqual([true, true, true, true]);
    expect([
      [["run", null], ["run", "drawer:deck"]],
      [["run", "drawer:deck"], ["run", null]],
      [["run", "over:scene"], ["run", null]],
      [["title", null], ["fight", "lesson"]],
    ].map((x) => told(x as never))).toEqual([false, false, false, false]);
  });

  // Regression (the shell's lead on a slow line, 2026-12-25): UNDO out of a shop stood for five seconds for the map's pictures and took no press.
  it("is not waited for on a step back, nor what the game says that page needs, but for what it cannot be drawn without", async () => {
    const drawn = owed(), part = later(() => drawn.promise, []);
    let needs: Promise<void> | null = null;
    const views = { ...tiny.views, part, route: (_: unknown, s: ShellState): Route => (s.undoDepth === 0 ? { view: "reward" } : { view: "run" }) };
    const t = turning({ views, needs: () => needs }, { slow: true });
    t.atOnce(() => t.store.newRun("regular", { seed: 1, mode: "fixture" }));
    t.store.press(t.store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key);
    await t.picture();
    await t.gone();
    t.store.settleNow();
    needs = owed().promise;
    t.line.lacks = { files: ["assets/foe.webp"], made: true };
    t.store.undo();
    expect([t.on(), t.store.waits, t.begun.length]).toEqual(["run", true, 1]);
    drawn.keep();
    await settled();
    expect([t.store.waits, t.begun.length]).toEqual([false, 2]);
    await t.change();
    expect([t.on(), t.begun[1]!.whole(), t.store.waits]).toEqual(["reward", null, false]);
    t.line.lacks = { files: ["assets/foe.webp", BARE], made: true };
    expect(t.begun[1]!.whole()).not.toBeNull();
  });

  it("that comes by a cut waits all the same on a slow line, and is cut to at once on any other", async () => {
    for (const [slow, game, motion] of [[true, { turn: () => null }, "full"], [true, {}, "off"], [false, { turn: () => null }, "full"], [false, {}, "off"]] as const) {
      const t = turning(game, { slow });
      if (motion === "off") t.store.setSettings({ motion: "reduced" });
      t.line.lacks = missing;
      t.store.openNewRun();
      expect([t.begun.length, t.on()]).toEqual(slow ? [1, "title"] : [0, "newRun"]);
      if (!slow) continue;
      await t.change();
      void t.begun[0]!.whole();
      expect([t.on(), t.store.waits, t.dressed]).toEqual(["newRun", true, ["cut > cut 0"]]);
    }
  });
});

// Regression (the Mac on that line, 2026-12-24, as the lead of one game told it too): as the script took the title over, a
// press kept until then lost its light, and in one game it jumped to the next button, before the page it had asked for came.
describe("the page that stood before the script", () => {
  /** That page, and what it is told. */
  function stood() {
    const told: (string | number)[] = [], its = {}, page = { contains: (el: unknown) => el === its } as unknown as HTMLElement;
    return { told, its, over: { page, lacks: (things: ReadonlyMap<string, number>) => void told.push(things.size), whole: () => void told.push("whole"), off: (ms = 0) => void told.push(ms === 0 ? "off" : `fades ${ms}`) } };
  }
  /** Something that moves on a page, asked for and not begun. */
  const move = (target: unknown) => {
    const a = { effect: { target }, playState: "running", pause: () => void (a.playState = "paused"), play: () => void (a.playState = "running"), ready: Promise.resolve() };
    return a as typeof a & Animation;
  };

  it("stands, his press on it, until the page that press leads to is drawn and whole, and hears what that one waits for", async () => {
    const t = turning({}, { alone: true }), { told, over } = stood();
    const tells: string[] = [];
    t.atOnce.first(() => {
      // The app, whose first page is the title he has pressed on already.
      t.store.page.subscribe(() => void tells.push(t.on()));
      t.store.passing = true;
      t.atOnce(() => t.store.setSettings({ labels: true }));
    }, over);
    // It is drawn at once, under the other, and the browser takes no picture yet.
    expect([t.store.turning, t.store.waits, t.begun.length, tells, t.clock.stands]).toEqual(["comes", true, 0, ["title"], 1]);
    await t.pass(200);
    expect([t.store.waits, t.begun.length, new Set(told)]).toEqual([true, 0, new Set([0])]);
    // The run begins, once the page knows that it is the newest build.
    t.line.lacks = { files: ["assets/road.webp", "assets/sky.webp"], made: false };
    t.store.newRun("regular", { seed: 1, mode: "fixture", intro: false });
    const page = t.on();
    expect([page === "title", t.begun.length]).toEqual([false, 0]);
    await t.pass(300);
    expect([t.store.waits, told.at(-1), t.dressed]).toEqual([true, 2, []]);
    t.line.lacks = LACKS_NOTHING;
    await t.pass(48);
    // Now it turns as any page does, its button whole again.
    expect([t.store.waits, t.store.turning, t.begun.length, told.at(-1)]).toEqual([false, "goes", 1, "whole"]);
    await t.picture();
    expect([told.at(-1), t.dressed.at(-1), t.clock.stands]).toEqual(["off", `title > ${page} ${TURN_MS.page}`, 0]);
    await t.gone();
    expect([t.store.turning, t.clock.stands]).toEqual([null, 0]);
  });

  // Regression (the owner's line, 2026-12-25): his button was full 6 to 10 s before a fight he went on with, for what is asked
  // for after the script went by time; and before a run whose stage was still on its way.
  it("fills his button by what is still to come, the fight's stage and its pictures too, which no time alone brings nearer", async () => {
    const t = turning({}, { alone: true, slow: true }), { over } = stood(), way = wayByScript(() => t.line.at, (kb) => kb * 10);
    let comes = (_: unknown): void => {};
    t.store.stagePart = later(() => new Promise((on) => (comes = on)));
    way.files(() => 1);
    t.atOnce.first(() => {
      t.store.page.subscribe(() => {});
      t.atOnce(() => t.store.newRun("regular", { seed: 1, mode: "fixture", intro: false }));
    }, { ...over, lacks: way.lacks });
    /** How far it is after so long that time alone could bring it no further. */
    const far = async (): Promise<number> => (await t.pass(60_000), way.done());
    const all = [await far()];
    comes({});
    await settled();
    for (const files of [["assets/road.webp", "assets/sky.webp"], ["assets/sky.webp"]]) {
      t.line.lacks = { files, made: true };
      await t.pass(16);
      all.push(way.done());
    }
    const [stage, pictures, last] = all as [number, number, number];
    // Before his stage is here it is not nearly full, though that is all he is known to wait for.
    expect([stage < 0.8, stage < pictures, pictures < last, last < 1], all.join(" ")).toEqual([true, true, true, true]);
    // That stage took longer than a page is waited for: its pictures could not be asked for sooner, and have their own time.
    expect(t.store.waits).toBe(true);
  });

  // Regression (the makers of one game, 2026-12-24): it holds its button down itself, and began the run a picture later.
  it("stands for a run that begins a few pictures after the press, and goes where none does", async () => {
    for (const begins of [true, false]) {
      const t = turning({}, { alone: true }), { told, over } = stood();
      t.atOnce.first(() => {
        t.store.page.subscribe(() => {});
        t.store.passing = true;
        t.store.stay((then) => void t.line.next.push(then));
      }, over);
      await t.pass(32);
      expect([t.store.waits, told.includes("whole")]).toEqual([true, false]);
      t.line.lacks = { files: ["assets/road.webp"], made: false };
      if (begins) t.store.newRun("regular", { seed: 1, mode: "fixture", intro: false });
      await t.pass(300);
      expect([t.store.waits, told.includes("whole")]).toEqual(begins ? [true, false] : [false, true]);
    }
  });

  it("goes at once where he stays on the title: a question asked in his button's place", async () => {
    const t = turning({}, { alone: true }), { told, over } = stood();
    t.line.lacks = { files: ["assets/title.webp"], made: false };
    t.atOnce.first(() => void t.store.page.subscribe(() => {}), over);
    expect([told, t.store.waits, t.store.turning, t.begun.length, t.marks]).toEqual([["whole", `fades ${TURN_MS.over}`], false, null, 0, [false]]);
    await t.pass(48);
    expect(t.clock.stands).toBe(0);
  });

  // Regression (filmed on a slow line, 2026-12-25): the script came just as the story's next page did, and the page before that stood still over it for five seconds.
  it("holds what the page under it begins to move at its first instant, and nothing of its own, nor of a page of its own that gives way to it", async () => {
    for (const none of [false, true]) {
      const t = turning({}, { none }), { its, over } = stood();
      const [hers, own, last] = [move({}), move(its), move({ closest: () => ({}) })];
      t.line.lacks = { files: ["assets/road.webp"], made: false };
      t.atOnce.first(() => {
        t.moves.push(hers, own, last);
        t.atOnce(() => t.store.openNewRun());
      }, over);
      await t.pass(100);
      expect([hers.playState, own.playState, last.playState]).toEqual(["paused", "running", "running"]);
      t.line.lacks = LACKS_NOTHING;
      await t.pass(48);
      if (!none) await t.change();
      // Where the browser keeps no picture of a page it has been seen so for a frame first.
      await t.pass(48);
      expect([hers.playState, own.playState, t.store.turning, t.begun.length]).toEqual(["running", "running", none ? null : "comes", none ? 0 : 1]);
    }
  });

  it("stands until the next page is whole in a browser that keeps no picture of a page too, for five seconds at most", async () => {
    const t = turning({}, { none: true, slow: true }), { told, over } = stood();
    t.line.lacks = { files: ["assets/road.webp"], made: false };
    t.atOnce.first(() => t.atOnce(() => t.store.openNewRun()), over);
    await t.pass(LONGEST_MS - 100);
    expect([told.includes("off"), t.on(), t.store.waits]).toEqual([false, "newRun", true]);
    await t.pass(200);
    // It fades off that page, and does not go in one frame.
    expect([told.slice(-2), t.store.waits, t.store.turning]).toEqual([["whole", `fades ${TURN_MS.over}`], false, null]);
    await t.pass(48);
    expect(t.clock.stands).toBe(0);
  });

  it("fades off a page that turns in the game's own way, whose title nobody had pressed on, and with the motion off goes at once", async () => {
    for (const [motion, went] of [["full", `fades ${TURN_MS.over}`], ["reduced", "off"]] as const) {
      const t = turning({ turn: () => null }), { told, over } = stood();
      t.store.setSettings({ motion });
      t.line.lacks = { files: ["assets/road.webp"], made: false };
      t.atOnce.first(() => t.atOnce(() => t.store.openNewRun()), over);
      await t.pass(100);
      expect(told.at(-1), motion).toBe(1);
      t.line.lacks = LACKS_NOTHING;
      await t.pass(48);
      expect([told.slice(-2), t.begun.length], motion).toEqual([["whole", went], 0]);
    }
  });

  /** The opening story, on whose first page he is as the script comes; what is told of the page that stood. */
  const inStory = async (slow = false) => {
    const t = turning({ words: { ...tiny.words, intro: { who: "the courier", doing: "carrying the letter", screens: [{ picture: null, lines: ["He walks."] }, { picture: null, lines: ["He knocks."] }] } } } as unknown as Partial<GameClient<TinyShape>>, { alone: true, slow }), { told, over } = stood();
    let press: ReturnType<typeof owed> | null = null;
    t.store.newRun("regular", { seed: 1 });
    t.line.lacks = { files: ["the script"], made: false };
    t.atOnce.first(() => void t.store.page.subscribe(() => {}), over, { busy: () => press?.promise ?? null, moves: () => told.push("its moves go on"), off: () => told.push("off unseen"), stands: () => told.push("it stands") });
    return { t, said: () => told.filter((x) => typeof x === "string"), pressing: () => ((press = owed()), () => (press!.keep(), (press = null))) };
  };

  // Regression (one game on the owner's line, 2026-12-25): its story's page waits for a part of the script. That part waited
  // for the page to stand, and after five seconds the page that had all of it gave way to one without its picture.
  it("stands, where the next is the very page he is on, until that is whole, however long that takes, and holds nothing up meanwhile", async () => {
    const { t, said } = await inStory();
    await t.pass(2 * LONGEST_MS);
    expect([said(), t.store.waits]).toEqual([[], false]);
    t.line.lacks = LACKS_NOTHING;
    await t.pass(48);
    expect(said()).toEqual(["its moves go on", "off unseen", "it stands"]);
  });

  it("stands for a press that is under way on that page, and then gives way", async () => {
    const { t, said, pressing } = await inStory(), ends = pressing();
    t.line.lacks = LACKS_NOTHING;
    await t.pass(300);
    expect(said()).toEqual([]);
    ends();
    await t.pass(16);
    expect(said()).toEqual(["its moves go on", "off unseen", "it stands"]);
  });

  it("gives way to the page he presses on to from there, once that is whole or has had its five seconds", async () => {
    for (const comes of [true, false]) {
      const { t, said } = await inStory();
      await t.pass(1000);
      t.store.introOn();
      await t.pass(LONGEST_MS - 200);
      expect(said()).toEqual([]);
      if (comes) t.line.lacks = LACKS_NOTHING;
      await t.pass(300);
      expect([said(), t.store.page.getSnapshot().shell.introAt]).toEqual([["off"], 1]);
    }
  });

  it("goes at once in a photograph, and what goes wrong as the other is drawn is said", () => {
    const plain = turning({}, { frozen: true }), a = stood();
    let drawn = 0;
    plain.atOnce.first(() => void drawn++, a.over);
    expect([drawn, plain.begun.length, a.told.at(-1), plain.clock.stands]).toEqual([1, 0, "off", 0]);
    const t = turning(), b = stood();
    expect(() => t.atOnce.first(() => {
      throw new Error("no such page");
    }, b.over)).toThrow("no such page");
    expect([b.told, t.store.waits, t.store.turning, t.clock.stands]).toEqual([["off"], false, null, 0]);
  });
});

describe("what the page he goes to cannot be drawn without", () => {
  /** A browser that fetches each picture when the test says so. */
  function fetching() {
    const come = new Map<string, () => void>();
    vi.stubGlobal("Image", class {
      private url = "";
      complete = false;
      set src(url: string) {
        this.url = url;
      }
      get src(): string {
        return this.url;
      }
      decode = (): Promise<void> => new Promise((on) => come.set(this.url, on));
    });
    return come;
  }
  afterEach(() => {
    forgetComing();
    vi.unstubAllGlobals();
  });

  it("may be said as a list of pictures: the page he goes from stands until they are here", async () => {
    const come = fetching(), asked: string[] = [];
    const t = turning({ needs: (page) => (asked.push(page), ["n-door.webp", "n-floor.webp"]) });
    t.store.openNewRun();
    expect([t.on(), t.store.waits, [...come.keys()], asked]).toEqual(["title", true, ["n-door.webp", "n-floor.webp"], ["newRun"]]);
    come.get("n-door.webp")!();
    await settled();
    expect(t.begun.length).toBe(0);
    come.get("n-floor.webp")!();
    await settled();
    expect([t.begun.length, t.store.waits]).toEqual([1, false]);
  });

  it("is waited for five seconds in all, and is not asked for twice", async () => {
    fetching();
    let asked = 0;
    const t = turning({ needs: () => (asked++, ["n-lost.webp"]) });
    t.store.openNewRun();
    const most = t.late.find(({ ms }) => ms === LONGEST_MS)!;
    t.line.at = LONGEST_MS;
    most();
    expect([t.store.waits, t.begun.length, asked]).toEqual([false, 1, 1]);
    await t.change();
    // Nothing is left of the five seconds for the page that was drawn without it.
    t.line.lacks = { files: ["n-lost.webp"], made: false };
    const whole = t.begun[0]!.whole()!;
    let over = false;
    void whole.then(() => (over = true));
    await t.pass(16);
    expect(over).toBe(true);
  });

  // One game tells its openings by its model, another a picture's size by the form (their leads, 2026-12-24).
  it("is asked for with the page's model and the box it is drawn in, once one has stood", async () => {
    const given: Parameters<NonNullable<GameClient<TinyShape>["needs"]>>[] = [];
    const t = turning({ needs: (...all) => (given.push(all), null) }), box = boxAt(1440, 900);
    t.store.openNewRun();
    await t.picture();
    await t.gone();
    keepBox(t.store, box);
    t.store.newRun("regular", { seed: 1 });
    expect(given.map(([page, , at]) => [page, at.box])).toEqual([["newRun", null], [expect.any(String), box]]);
    expect(given.at(-1)![2].model).toBe(t.store.getSnapshot().model);
  });

  it("is asked for by the name of what lies over the page too, and not for a drawer or a page he had seen under one", async () => {
    const asked: string[] = [];
    const t = turning({ words: { ...tiny.words, intro: { who: "the courier", doing: "carrying the letter", lines: ["You are the courier."] } }, needs: (page) => (asked.push(page), null) });
    const turned = async () => (await t.picture(), await t.gone());
    t.store.newRun("regular", { seed: 1 });
    await turned();
    t.store.closeIntro();
    await turned();
    t.store.openDrawer("deck");
    await turned();
    t.store.openDrawer(null);
    await turned();
    expect(asked).toEqual(["intro", t.on()]);
  });

  it("is, of a story, the picture of its next screen: the one he read stands until that is here", async () => {
    const come = fetching();
    const t = turning({ art: { ...tiny.art, picture: (key: string) => `n-${key}.webp` }, words: { ...tiny.words, intro: { who: "the courier", doing: "carrying the letter", screens: [{ picture: "road", lines: ["He walks."] }, { picture: "gate", lines: ["He knocks."] }] } } } as Partial<GameClient<TinyShape>>);
    hasLanded("n-road.webp");
    t.store.newRun("regular", { seed: 1 });
    await t.picture();
    await t.gone();
    const screen = () => t.store.page.getSnapshot().shell.introAt;
    t.store.introOn();
    expect([screen(), t.store.waits, t.begun.length]).toEqual([0, true, 1]);
    come.get("n-gate.webp")!();
    await settled();
    // No page has given way to another: the story draws how its own screens change.
    expect([screen(), t.store.waits, t.begun.length]).toEqual([1, false, 1]);
  });

  // Regression (filmed on the owner's line, 2026-12-25): it was four seconds of words under an empty dark window.
  it("is, of a story drawn in code, what draws it", async () => {
    const draws = owed(), part = later(() => draws.promise, []);
    const t = turning({ art: { ...tiny.art, picture: () => null, part }, words: { ...tiny.words, intro: { who: "the courier", doing: "carrying the letter", screens: [{ picture: "road", lines: ["He walks."] }, { picture: "gate", lines: ["He knocks."] }] } } } as Partial<GameClient<TinyShape>>);
    t.store.newRun("regular", { seed: 1 });
    await t.picture();
    await t.gone();
    t.store.introOn();
    expect([t.store.page.getSnapshot().shell.introAt, t.store.waits]).toEqual([0, true]);
    draws.keep();
    await settled();
    expect([t.store.page.getSnapshot().shell.introAt, t.store.waits]).toEqual([1, false]);
  });
});

// Regression (the owner's line, 2026-12-24): a story left before the fight's stage was here gave way to a page that said the
// fight was loading, and for as long as that took nothing on the glass said how far it was.
describe("a fight whose stage is on its way", () => {
  /** A game whose stage is a part of the script that comes by hand, on its new-run page with a run about to begin in a fight. */
  function staged(game: Partial<GameClient<TinyShape>> = {}) {
    const stage = owed();
    const part = later(() => stage.promise.then(() => ({ Theatre: () => null })), []);
    const t = turning({ stage: { ...tiny.stage, drawsFlat: true, renderer: laterTheatre(part, (m) => m.Theatre) }, ...game });
    t.store.stagePart = part;
    return { ...t, begins: () => t.store.newRun("regular", { seed: 1 }), come: (lost = false) => (lost ? stage.fail() : stage.keep(), settled()) };
  }
  const stands = (t: ReturnType<typeof staged>) => [t.on(), t.store.turning, t.store.waits, t.begun.length];

  it("keeps the page he leaves alive however long that takes, and tells the control he pressed how far it is", async () => {
    const t = staged();
    t.begins();
    expect([stands(t), t.marks, t.far()]).toEqual([["title", "goes", true, 0], [true], 0]);
    await t.pass(1750);
    const some = t.far()!;
    await t.pass(LONGEST_MS * 3);
    // Never all of it before it is here.
    expect([stands(t), t.late.length, some > 0, t.far()! > some, t.far()! < 95]).toEqual([["title", "goes", true, 0], 0, true, true, true]);
    await t.come();
    expect([stands(t), t.marks, t.far()]).toEqual([["title", "goes", false, 1], [true, false], null]);
    // Its pictures could not be asked for before it could be drawn: they have their five seconds from here on.
    t.line.lacks = { files: ["foe.webp"], made: false };
    await t.change();
    const whole = t.begun[0]!.whole()!;
    let over = false;
    void whole.then(() => (over = true));
    await t.pass(LONGEST_MS - 100);
    expect([t.on(), over]).toEqual(["fight", false]);
    await t.pass(200);
    expect(over).toBe(true);
  });

  it("comes with what the game says it needs, whichever is here last, and without a stage that is given up on", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const picture = owed();
    const t = staged({ needs: () => picture.promise });
    t.begins();
    await t.come(true);
    expect(stands(t)).toEqual(["title", "goes", true, 0]);
    picture.keep();
    await settled();
    expect(stands(t)).toEqual(["title", "goes", false, 1]);
    vi.restoreAllMocks();
  });

  it("is waited for by no page that has something to show without it: a story over the fight, or another page", async () => {
    const t = staged({ words: { ...tiny.words, intro: { who: "the courier", doing: "carrying the letter", lines: ["You are the courier."] } } });
    t.store.openNewRun();
    await t.picture();
    await t.gone();
    t.begins();
    expect(stands(t)).toEqual(["newRun", "goes", false, 2]);
    await t.picture();
    await t.gone();
    expect(t.on()).toBe("intro");
    t.store.closeIntro();
    expect(stands(t)).toEqual(["intro", "goes", true, 2]);
    await t.come();
    expect(stands(t)).toEqual(["intro", "goes", false, 3]);
  });
});

describe("what a turn is called, and how long it takes", () => {
  it("names both ends by what is seen there, and is shorter where only what lies over the page comes or goes", () => {
    const of = (from: Parameters<typeof turnOf>[1], to: Parameters<typeof turnOf>[2]) => turnOf({}, from, to, "normal");
    expect(of(page("run"), page("fight"))).toEqual({ from: "run", to: "fight", ms: TURN_MS.page });
    expect(of(page("fight"), over("fight", "drawer:deck"))).toEqual({ from: "fight", to: "drawer:deck", ms: TURN_MS.over });
    expect(of(over("fight", "drawer:deck"), page("fight"))).toEqual({ from: "drawer:deck", to: "fight", ms: TURN_MS.over });
    expect(of(page("newRun"), over("fight", "intro"))).toEqual({ from: "newRun", to: "intro", ms: TURN_MS.page });
    expect(of(over("fight", "over:scene"), over("reward", "over:scene"))).toEqual({ from: "fight", to: "reward", ms: TURN_MS.page });
    expect([of(page("fight"), page("fight")), of(over("fight", "intro"), over("fight", "intro"))]).toEqual([null, null]);
  });

  // Asked by a game's lead, 2026-12-23: a fight's card gave way to its trophy by a cut, both on the page of rewards.
  it("goes from part to part of one page, where the game's route says which part stands there", () => {
    const stands = (route: Route) => standing({ route: () => route, over: () => null }, { shell: { screen: "game", drawer: null, intro: false } as ShellState, model: null });
    expect(turnOf({}, stands({ view: "reward", part: "card" }), stands({ view: "reward", part: "trophy" }), "normal")).toEqual({ from: "reward:card", to: "reward:trophy", ms: TURN_MS.page });
    expect(turnOf({}, stands({ view: "reward", part: "card" }), stands({ view: "reward", part: "card" }), "normal")).toBeNull();
    expect([stands({ view: "service", service: "shop", part: "deck" }).page, stands({ view: "reward" }).page]).toEqual(["service:shop:deck", "reward"]);
  });

  it("goes by the game's word, the shell's where it has none, and by the player's speed", () => {
    const turn = (from: string, to: string) => (from === "run" ? { ms: 400 } : to === "ending" ? null : undefined);
    const ms = (from: string, to: string, speed: "normal" | "fast" | "instant" = "normal") => turnOf({ turn }, page(from), page(to), speed)?.ms ?? null;
    expect([ms("run", "fight"), ms("run", "fight", "fast"), ms("run", "fight", "instant"), ms("fight", "ending"), ms("fight", "reward"), ms("fight", "reward", "fast")]).toEqual([400, 200, null, null, TURN_MS.page, TURN_MS.page / 2]);
  });
});

describe("the page's clock while a page turns", () => {
  it("stands, and goes on from where it stood, however long the page took to draw", () => {
    vi.useFakeTimers();
    try {
      const clock = new BrowserClock();
      const at = clock.now();
      const [go, again] = [clock.stand(), clock.stand()];
      vi.advanceTimersByTime(400);
      go();
      go();
      expect([clock.now() - at, clock.frozen()]).toEqual([0, false]);
      again();
      vi.advanceTimersByTime(50);
      expect(clock.now() - at).toBe(50);
      // A test's own hold ends a stand, and time never goes back.
      const late = clock.stand();
      clock.freeze();
      clock.advance(1000);
      clock.release();
      late();
      expect(clock.now() - at).toBe(1050);
    } finally {
      vi.useRealTimers();
    }
  });

  // The still moment after a replay ends by a timer of the page's, and is told by its clock: one that stood meanwhile had
  // the timer come too soon, and nothing would have said the moment was over.
  it("still ends the still moment after a replay", () => {
    vi.useFakeTimers();
    try {
      const clock = new BrowserClock();
      const store = new Store<TinyShape>({ randomSeed: () => 1, strict: true, game: tiny, clock, storage: null, replayer: fakeReplayer });
      (store as unknown as { holdInert(): void }).holdInert();
      store.setSettings({ labels: true });
      const go = clock.stand();
      vi.advanceTimersByTime(200);
      go();
      vi.advanceTimersByTime(INERT_MS - 50);
      expect(store.getSnapshot().shell.inert).toBe(true);
      vi.advanceTimersByTime(100);
      expect(store.getSnapshot().shell.inert).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});
