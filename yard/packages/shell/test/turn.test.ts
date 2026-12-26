// One page gives way to the next (src/app/turn.ts): what stands on the glass until the next one is whole, what is heard, and
// when there is no turn. The browser that draws it, with its picture of the page that goes, is here by hand; in a real one:
// gfx/input/turn.touch.spec.ts and gfx/input/whole.touch.spec.ts. Why each of these is kept: KEEP.md.

import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameAudio, GameClient, Route, ShellState } from "../src/game.ts";
import { keepBox } from "../src/app/box.ts";
import { ASKS_MS, HOLD_MS, TURN_MS, installTurns, standing, turnOf } from "../src/app/turn.ts";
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

type Game = Partial<GameClient<TinyShape>>;
const settled = (): Promise<void> => new Promise((r) => setTimeout(r));
/** A promise the test keeps or breaks. */
function owed(): { readonly promise: Promise<void>; readonly keep: () => Promise<void>; readonly fail: () => Promise<void> } {
  let [keep, fail] = [() => {}, () => {}];
  const promise = new Promise<void>((ok, no) => ([keep, fail] = [ok, () => no(new Error("skipped"))]));
  return { promise, keep: () => (keep(), settled()), fail: () => (fail(), settled()) };
}
/** Whether a page's picture is still waited for. */
function waited(whole: Promise<void> | null): () => boolean {
  let over = whole === null;
  void whole?.then(() => (over = true));
  return () => !over;
}
const files = (...names: string[]): Lacks => ({ files: names, made: false });

/**
 * A store whose pages turn by hand. `change()`: the browser has its picture of the page that goes, and the next is drawn under
 * it; `picture()`: that one is on the glass too; `gone()`: the picture is gone. `pass(ms)`: the page's time goes on.
 */
function turning(game: Game = {}, opts: { readonly instant?: boolean; readonly frozen?: boolean; readonly hidden?: boolean; readonly undrawn?: boolean; readonly none?: boolean; readonly slow?: boolean; readonly replayer?: typeof fakeReplayer } = {}) {
  // Its new-run page is a page of its own beside the title, which is all these turns ask of one. What is taken back is drawn as the page draws it (main.tsx `undone`).
  const { store } = testStore({ speed: opts.instant === true ? "instant" : "normal", game: { ...tiny, ...game, views: { ...tiny.views, newRun: () => null, ...game.views } }, undone: (draw) => atOnce(draw), ...(opts.replayer === undefined ? {} : { replayer: opts.replayer }) });
  store.setSettings({ motion: "full" });
  const begun: { change: () => void; changed: ReturnType<typeof owed>; drawn: ReturnType<typeof owed>; gone: ReturnType<typeof owed>; whole: () => Promise<void> | null }[] = [];
  const dressed: (string | null)[] = [], late: { (): void; readonly ms: number }[] = [], stood = new Set<object>();
  const clock = { get stands() { return stood.size > 0; }, frozen: () => opts.frozen === true, stand: () => ((by) => (stood.add(by), () => void stood.delete(by)))({}) };
  const world: TurnWorld = {
    begin: (change, _ends, whole) => {
      const t = { change, changed: owed(), drawn: owed(), gone: owed(), whole: () => whole(() => {}) };
      begun.push(t);
      return { changed: t.changed.promise, drawn: t.drawn.promise, gone: t.gone.promise, end: () => {} };
    },
    hidden: () => opts.hidden === true,
    draw: (change) => change(),
    after: (ms, then) => {
      const gives = () => void (late.includes(due) && late.splice(late.indexOf(due), 1)), due = Object.assign(() => (gives(), then()), { ms });
      late.push(due);
      return gives;
    },
    dress: (t) => void dressed.push(t === null ? null : `${t.from} > ${t.to} ${t.ms}`),
  };
  /** How far what the next page needs has come, 0 to 1, as the control he pressed is told; null where the page he leaves is not alive. */
  let far: (() => number) | null = null;
  const line = { lacks: LACKS_NOTHING, at: 0, next: [] as (() => void)[] }, moves: Animation[] = [];
  const pass = (ms: number): Promise<void> => {
    for (const end = line.at + ms; line.at < end; ) {
      line.at += 16;
      for (const f of line.next.splice(0)) f();
    }
    return settled();
  };
  const atOnce = installTurns(store, clock, opts.none === true ? null : world, { waits: (_, done) => void (far = done ?? null), pictured: () => () => {}, goes: () => {}, ends: () => {} }, { now: () => line.at, next: (f) => void line.next.push(f), takes: (kb) => kb * 10, slow: () => opts.slow === true, makes: () => 0, lacks: () => () => line.lacks, moves: () => moves });
  if (opts.undrawn !== true) store.page.subscribe(() => {});
  const on = (): string => ((s) => s.over ?? s.page)(standing(store.game.views, store.page.getSnapshot())), last = () => begun.at(-1)!;
  const change = () => (last().change(), last().changed.keep()), picture = async () => (await change(), await last().drawn.keep());
  return { store, atOnce, clock, far: () => far?.() ?? null, moves, begun, dressed, late, line, pass, on, change, picture, turned: async () => (await picture(), await last().gone.keep()), /** The page on the glass, and whether it stands for the next one and takes no press. */ stands: () => [on(), store.waits] };
}
/** The opening story of a game: two screens. */
const TOLD = { words: { ...tiny.words, intro: { who: "the courier", doing: "carrying the letter", screens: [{ picture: "road", lines: ["He walks."] }, { picture: "gate", lines: ["He knocks."] }] } } } as unknown as Game;
const RUN = { seed: 1, mode: "fixture", intro: false } as const;
const first = (t: ReturnType<typeof turning>) => t.store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key;

describe("a turn of the page", () => {
  // Regression (filmed 2026-12-23): a page that comes in from the side had the page that goes photographed out there too, so an empty window went.
  it("leaves the page that goes as it is until the browser has its picture; what comes meanwhile is drawn with the page that comes", async () => {
    const t = turning();
    t.store.openNewRun();
    t.store.setSettings({ labels: true });
    expect([t.on(), t.dressed, t.clock.stands]).toEqual(["title", [], true]);
    await t.picture();
    expect([t.on(), t.store.page.getSnapshot().shell.settings.labels, t.dressed, t.clock.stands]).toEqual(["newRun", true, [`title > newRun ${TURN_MS.page}`], false]);
    await t.begun[0]!.gone.keep();
    expect([t.dressed.at(-1), t.begun.length]).toEqual([null, 1]);
  });

  // Regressions (2026-12-23): it was heard at the press, before the page that comes was drawn; and the end of a fight sounded 0.2 s
  // before that page, whose first frame was slow, was on the glass, its replay and its stage begun meanwhile.
  it("is heard, and the page that comes begins, once that page is on the glass", async () => {
    const heard: string[] = [], audio: GameAudio<TinyShape> = { sounds: {}, beds: {}, bed: () => null, page: (from, to) => (heard.push(`${from} ${to}`), null) };
    const t = turning({ audio });
    installAudio(t.store, new RecordingWorld(), () => () => undefined);
    t.store.openNewRun();
    await t.change();
    t.store.setSettings({ labels: true });
    expect([t.on(), t.clock.stands, heard]).toEqual(["newRun", true, []]);
    await t.begun[0]!.drawn.keep();
    expect([t.clock.stands, heard]).toEqual([false, ["title newRun"]]);
  });

  // Regression (2026-12-23): HARD pressed before the script came was lost. The page makes his presses for him one after another,
  // and the turn to the new-run page had left the title standing for the second.
  it("is none for what the page does at once for him", () => {
    const t = turning();
    t.atOnce(() => t.store.openNewRun());
    expect([t.on(), t.begun.length]).toEqual(["newRun", 0]);
  });

  // Regression (2026-12-24): a card taken, and UNDO while the map it led to still came: the map went by its own turn.
  it.each(["UNDO", "the list of steps"])("goes back by the shell's plain one, whatever the game's is (%s)", async (by) => {
    const t = turning({ views: { ...tiny.views, route: (_: unknown, s: ShellState): Route => (s.undoDepth === 0 ? { view: "reward" } : { view: "run" }) } }, { replayer: createReplayer });
    t.atOnce(() => t.store.newRun("regular", RUN));
    t.store.press(first(t));
    await t.turned();
    expect([t.on(), t.store.getSnapshot().shell.busy]).toEqual(["run", true]);
    if (by === "UNDO") t.store.undo();
    else (t.store.openWay(null as never), t.store.goTo(0));
    await t.picture();
    expect([t.on(), t.dressed.at(-1)]).toEqual(["reward", `back > back ${TURN_MS.over}`]);
  });

  it("gives way to the next one, and to a cut where the browser's picture is late or given up", async () => {
    const t = turning();
    t.store.openNewRun();
    await t.picture();
    t.store.toTitle();
    // The first one's end is not the second's.
    await t.begun[0]!.gone.fail();
    expect([t.on(), t.store.turning, t.begun.length]).toEqual(["newRun", "goes", 2]);
    t.late[0]!();
    await t.begun[1]!.gone.fail();
    expect([t.on(), t.store.turning, t.clock.stands]).toEqual(["title", null, false]);
  });

  it("is none where nothing may move, where nobody sees it, and in a game that will have none", () => {
    const by = [turning({ turn: false }), turning({ turn: () => null }), turning({}, { instant: true }), turning({}, { frozen: true }), turning({}, { hidden: true }), turning()];
    by.at(-1)!.store.setSettings({ motion: "reduced" });
    for (const t of by) t.store.openNewRun();
    expect(by.map((t) => [t.on(), t.begun.length])).toEqual(by.map(() => ["newRun", 0]));
  });

  // A page came on its bare ground, its picture 250 ms later (Delve!'s map, filmed 2026-12-23). As asked then: "a press must be
  // answered at once", "it waits at most about 1.2 s, then the map comes as it is".
  it.each([true, false])("waits a moment for a page the game says is not whole, and no longer (it comes: %s)", async (comes) => {
    let whole = false;
    const t = turning({ views: { ...tiny.views, whole: () => whole } }), due = (ms: number) => t.late.find((x) => x.ms === ms)!();
    t.store.box = boxAt(1280, 800);
    t.store.send({ kind: "newRun", difficulty: "regular", variant: null });
    due(ASKS_MS);
    expect([t.on(), t.begun.length]).toEqual(["title", 0]);
    whole = comes;
    due(comes ? ASKS_MS : HOLD_MS);
    expect(t.begun.length).toBe(1);
  });

  // Asked by a game's lead, 2026-12-23: a fight's card gave way to its trophy by a cut, both on the page of rewards.
  it("goes by the game's word from page to page and from part to part of one, and by the player's speed", () => {
    const at = (route: Route) => standing({ route: () => route, over: () => null }, { shell: { screen: "game", drawer: null, intro: false } as ShellState, model: null });
    const [run, fight, card, trophy] = [at({ view: "run" }), at({ view: "fight" }), at({ view: "reward", part: "card" }), at({ view: "reward", part: "trophy" })];
    const turn = (from: string) => (from === "run" ? { ms: 400 } : undefined);
    expect([turnOf({ turn }, run, fight, "normal")?.ms, turnOf({ turn }, run, fight, "fast")?.ms]).toEqual([400, 200]);
    expect([turnOf({ turn }, card, trophy, "normal"), turnOf({ turn }, card, card, "normal")]).toEqual([{ from: "reward:card", to: "reward:trophy", ms: TURN_MS.page }, null]);
  });

  // A replay's still moment ends by a timer of the page's and is told by its clock: where that had stood meanwhile, no button answered any more.
  it("leaves the still moment after a replay to end", () => {
    vi.useFakeTimers();
    try {
      const clock = new BrowserClock(), store = new Store<TinyShape>({ randomSeed: () => 1, strict: true, game: tiny, clock, storage: null, replayer: fakeReplayer });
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

// The Mac, 2026-12-24, of a line of 130 KB a second: "A page or an opening begins when the pictures it needs are here. Until
// then the page before it stays, with its pressed button and the bar. If they are not here after five seconds ... a page
// comes with each picture's small copy in its place, never with an empty box."
describe("a page whose pictures are still on their way", () => {
  /** The new-run page, drawn under the picture of the title. */
  async function coming(opts: Parameters<typeof turning>[1] = {}, game: Game = {}) {
    const t = turning(game, opts);
    t.line.lacks = files("foe.webp");
    t.store.openNewRun();
    await t.change();
    return { ...t, waits: waited(t.begun[0]!.whole()) };
  }

  it.each([true, false])("leaves the one before it on the glass until they are here, five seconds at most (they come: %s)", async (come) => {
    const t = await coming();
    await t.pass(LONGEST_MS - 100);
    expect([t.waits(), t.store.waits, t.clock.stands]).toEqual([true, true, true]);
    if (come) t.line.lacks = LACKS_NOTHING;
    await t.pass(come ? 48 : 200);
    expect([t.waits(), t.store.waits]).toEqual([false, false]);
  });

  it("gives way unseen to whatever takes its place meanwhile, and the turn is that one's then", async () => {
    const t = await coming({}, { turn: (_from, to) => (to === "newRun" ? undefined : { ms: 500 }) });
    t.store.newRun("regular", RUN);
    t.line.lacks = LACKS_NOTHING;
    await t.pass(48);
    expect([t.begun.length, t.dressed.at(-1)]).toEqual([1, `title > ${t.on()} 500`]);
  });

  it("is let go where the browser gives its picture up", async () => {
    const t = await coming();
    await t.begun[0]!.gone.fail();
    expect([t.on(), t.store.waits, t.clock.stands]).toEqual(["newRun", false, false]);
  });

  it("is not waited for where he has seen it, nor is a drawer", async () => {
    const t = turning();
    t.atOnce(() => t.store.newRun("regular", RUN));
    t.line.lacks = files("foe.webp");
    for (const drawer of ["deck", null] as const) {
      t.store.openDrawer(drawer);
      await t.change();
      expect(t.begun.at(-1)!.whole(), String(drawer)).toBeNull();
      await t.turned();
    }
  });

  // Regression (the shell's lead on a slow line, 2026-12-25): UNDO out of a shop stood for five seconds for the map's pictures and took no press.
  it("is not waited for on a step back, nor what the game says that page needs, but for what it cannot be drawn without", async () => {
    const drawn = owed(), part = later(() => drawn.promise, []);
    let needs: Promise<void> | null = null;
    const t = turning({ views: { ...tiny.views, part, route: (_: unknown, s: ShellState): Route => (s.undoDepth === 0 ? { view: "reward" } : { view: "run" }) }, needs: () => needs }, { slow: true });
    t.atOnce(() => t.store.newRun("regular", RUN));
    t.store.press(first(t));
    await t.turned();
    t.store.settleNow();
    needs = owed().promise;
    t.line.lacks = { files: ["foe.webp"], made: true };
    t.store.undo();
    expect(t.stands()).toEqual(["run", true]);
    await drawn.keep();
    await t.change();
    expect([t.stands(), t.begun[1]!.whole()]).toEqual([["reward", false], null]);
    t.line.lacks = files("foe.webp", BARE);
    expect(t.begun[1]!.whole()).not.toBeNull();
  });

  it.each([["the game's word", { turn: () => null }], ["the motion off", {}]] as [string, Game][])("is waited for on a slow line where it comes by a cut too, and on no other (%s)", async (_, game) => {
    for (const slow of [true, false]) {
      const t = turning(game, { slow });
      if (game.turn === undefined) t.store.setSettings({ motion: "reduced" });
      t.line.lacks = files("foe.webp");
      t.store.openNewRun();
      if (slow) (await t.change(), t.begun[0]!.whole());
      expect([t.stands(), t.dressed]).toEqual([["newRun", slow], slow ? ["cut > cut 0"] : []]);
    }
  });
});

// Regression (2026-12-23, filmed by somebody who had no part in the game): after START the page was a bare one that said the
// fight was loading, for 0.7 seconds, and for more than 3.5 when the story was clicked through.
describe("what the next page cannot be drawn without", () => {
  afterEach(() => (forgetComing(), vi.unstubAllGlobals()));
  /** A browser that fetches each picture when the test says so. */
  function fetching() {
    const come = new Map<string, () => void>();
    vi.stubGlobal("Image", class {
      src = "";
      decode = (): Promise<void> => new Promise((on) => come.set(this.src, on));
    });
    return (name: string) => (come.get(name)!(), settled());
  }

  it.each(["comes", "is given up on"])("leaves the page before it alive until it %s, and one he turned back from never comes", async (how) => {
    const part = owed();
    let here = false;
    const t = turning({ needs: (page) => (page === "newRun" && !here ? part.promise : null) });
    t.store.openNewRun();
    expect([t.stands(), t.clock.stands, t.begun.length]).toEqual([["title", true], true, 0]);
    here = true;
    const back = turning({ needs: (page) => (page === "newRun" ? part.promise : null) });
    back.store.openNewRun();
    back.store.toTitle();
    await (how === "comes" ? part.keep() : part.fail());
    await t.turned();
    expect([t.stands(), t.clock.stands]).toEqual([["newRun", false], false]);
    expect([back.stands(), back.begun.length, back.clock.stands]).toEqual([["title", false], 0, false]);
  });

  it("is waited for five seconds in all, its pictures too, and asked for once", async () => {
    fetching();
    const needs = vi.fn(() => ["n-lost.webp"]), t = turning({ needs });
    t.store.openNewRun();
    t.line.at = LONGEST_MS;
    t.late.find(({ ms }) => ms === LONGEST_MS)!();
    expect([t.store.waits, t.begun.length, needs.mock.calls.length]).toEqual([false, 1, 1]);
    await t.change();
    t.line.lacks = files("n-lost.webp");
    const waits = waited(t.begun[0]!.whole());
    await t.pass(16);
    expect(waits()).toBe(false);
  });

  // One game tells its openings by its model, another a picture's size by the form (their leads, 2026-12-24).
  it("is asked for by the name of what he comes to see, with the page's model and its box, and not for a drawer", async () => {
    const asked: Parameters<NonNullable<GameClient<TinyShape>["needs"]>>[] = [], t = turning({ ...TOLD, needs: (...all) => (asked.push(all), null) }), box = boxAt(1440, 900);
    keepBox(t.store, box);
    t.store.newRun("regular", { seed: 1 });
    await t.turned();
    t.store.closeIntro();
    await t.turned();
    for (const drawer of ["deck", null] as const) (t.store.openDrawer(drawer), await t.turned());
    expect(asked.map(([page]) => page)).toEqual(["intro", t.on()]);
    expect(asked.at(-1)![2]).toEqual({ model: t.store.getSnapshot().model, box });
  });

  // The second a regression (filmed on the owner's line, 2026-12-25): it was four seconds of words under an empty dark window.
  it.each(["the picture of its next page", "the part of the script that draws it"])("is, of the opening story, %s", async (what) => {
    const come = fetching(), draws = owed(), files = what === "the picture of its next page";
    hasLanded("n-road.webp");
    const t = turning({ ...TOLD, art: { ...tiny.art, picture: (key: string) => (files ? `n-${key}.webp` : null), part: later(() => draws.promise, []) } } as Game), screen = () => t.store.page.getSnapshot().shell.introAt;
    t.store.newRun("regular", { seed: 1 });
    await t.turned();
    t.store.introOn();
    expect([screen(), t.store.waits]).toEqual([0, true]);
    await (files ? come("n-gate.webp") : draws.keep());
    expect([screen(), t.store.waits]).toEqual([1, false]);
  });
});

// Regression (the owner's line, 2026-12-24): a story left before the fight's stage was here gave way to a page that said the
// fight was loading, and for as long as that took nothing on the glass said how far it was.
describe("a fight whose stage is on its way", () => {
  function staged(game: Game = {}) {
    const stage = owed(), part = later(() => stage.promise.then(() => ({ Theatre: () => null })), []);
    const t = turning({ stage: { ...tiny.stage, drawsFlat: true, renderer: laterTheatre(part, (m) => m.Theatre) }, ...game });
    t.store.stagePart = part;
    return { ...t, stage, begins: () => t.store.newRun("regular", { seed: 1 }) };
  }

  it("keeps the page he leaves alive however long that takes, his button filling, and has its pictures' time from then on", async () => {
    const t = staged();
    t.begins();
    await t.pass(1750);
    const some = t.far()!;
    await t.pass(LONGEST_MS * 3);
    expect([t.stands(), t.late.length, some > 0, t.far()! > some, t.far()! < 1]).toEqual([["title", true], 0, true, true, true]);
    await t.stage.keep();
    t.line.lacks = files("foe.webp");
    await t.change();
    const waits = waited(t.begun[0]!.whole());
    await t.pass(LONGEST_MS - 100);
    expect([t.on(), waits()]).toEqual(["fight", true]);
  });

  it("comes with what the game says it needs, whichever is here last, and without a stage that is given up on", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const picture = owed(), t = staged({ needs: () => picture.promise });
    t.begins();
    await t.stage.fail();
    expect(t.stands()).toEqual(["title", true]);
    await picture.keep();
    expect([t.stands(), t.begun.length]).toEqual([["title", false], 1]);
    vi.restoreAllMocks();
  });

  it("is waited for by no story that lies over it, but as that is left", async () => {
    const t = staged(TOLD);
    t.begins();
    await t.turned();
    expect(t.stands()).toEqual(["intro", false]);
    t.store.closeIntro();
    expect(t.stands()).toEqual(["intro", true]);
  });
});

// Regression (the Mac on that line, 2026-12-24, as the lead of one game told it too): as the script took the title over, a
// press kept until then lost its light, and in one game it jumped to the next button, before the page it had asked for came.
describe("the page that stood before the script", () => {
  /** That page, and what it is told: its button is whole again, and it goes, at once or fading. */
  function stood() {
    const told: string[] = [], its = {}, page = { contains: (el: unknown) => el === its } as unknown as HTMLElement;
    return { told, its, over: { page, lacks: () => {}, whole: () => void told.push("whole"), off: (ms = 0) => void told.push(ms === 0 ? "off" : "fades") } };
  }
  /** Something that moves on a page, asked for and not begun. */
  const move = (target: unknown) => {
    const a = { effect: { target }, playState: "running", pause: () => void (a.playState = "paused"), play: () => void (a.playState = "running"), ready: Promise.resolve() };
    return a as typeof a & Animation;
  };

  it("stands, his press on it, until the page that press leads to is drawn and whole, and then turns to it as any page does", async () => {
    const t = turning({}, { undrawn: true }), { told, over } = stood();
    t.atOnce.first(() => {
      // The app, whose first page is the title he has pressed on already.
      t.store.page.subscribe(() => {});
      t.store.passing = true;
    }, over);
    await t.pass(200);
    // The run begins, once the page knows that it is the newest build.
    t.line.lacks = files("road.webp");
    t.store.newRun("regular", RUN);
    await t.pass(300);
    expect([t.store.waits, t.begun.length, told]).toEqual([true, 0, []]);
    t.line.lacks = LACKS_NOTHING;
    await t.pass(48);
    expect([t.store.waits, t.begun.length, told]).toEqual([false, 1, ["whole"]]);
    await t.picture();
    expect([told, t.dressed.at(-1), t.clock.stands]).toEqual([["whole", "off"], `title > ${t.on()} ${TURN_MS.page}`, false]);
  });

  // Regression (the owner's line, 2026-12-25): his button was full 6 to 10 s before a fight he went on with, for what is asked
  // for after the script went by time; and before a run whose stage was still on its way.
  it("fills his button by what is still to come, the fight's stage and its pictures too, which no time alone brings nearer", async () => {
    const t = turning({}, { undrawn: true, slow: true }), way = wayByScript(() => t.line.at, (kb) => kb * 10);
    let comes = (_: unknown): void => {};
    t.store.stagePart = later(() => new Promise((on) => (comes = on)));
    way.files(() => 1);
    t.atOnce.first(() => (t.store.page.subscribe(() => {}), t.atOnce(() => t.store.newRun("regular", RUN))), { ...stood().over, lacks: way.lacks });
    // So long that time alone could bring it no further.
    await t.pass(60_000);
    const stage = way.done();
    comes({});
    await settled();
    const [pictures, last] = [["road.webp", "sky.webp"], ["sky.webp"]].map((names) => ((t.line.lacks = files(...names)), void t.pass(16), way.done())) as [number, number];
    // Before his stage is here it is not nearly full, though that is all he is known to wait for.
    expect([stage < 0.8, stage < pictures, pictures < last, last < 1], [stage, pictures, last].join(" ")).toEqual([true, true, true, true]);
  });

  // Regression (the makers of one game, 2026-12-24): it holds its button down itself, and began the run a picture later.
  it.each([true, false])("stands for a run that begins a few pictures after the press, and goes where none does (%s)", async (begins) => {
    const t = turning({}, { undrawn: true }), { told, over } = stood();
    t.atOnce.first(() => {
      t.store.page.subscribe(() => {});
      t.store.passing = true;
      t.store.stay((then) => void t.line.next.push(then));
    }, over);
    await t.pass(32);
    expect([t.store.waits, told]).toEqual([true, []]);
    t.line.lacks = files("road.webp");
    if (begins) t.store.newRun("regular", RUN);
    await t.pass(300);
    expect([t.store.waits, told.includes("whole")]).toEqual([begins, !begins]);
  });

  it("goes at once where he stays on the title: a question asked in his button's place", () => {
    const t = turning({}, { undrawn: true }), { told, over } = stood();
    t.line.lacks = files("title.webp");
    t.atOnce.first(() => void t.store.page.subscribe(() => {}), over);
    expect([told, t.store.waits]).toEqual([["whole", "fades"], false]);
  });

  // Regression (filmed on a slow line, 2026-12-25): the script came just as the story's next page did, and the page before that stood still over it for five seconds.
  it("holds what the page under it begins to move until that is seen, and nothing of its own, nor of a page of its own that gives way to it", async () => {
    const t = turning({}, { none: true }), { its, over } = stood(), [hers, own, last] = [move({}), move(its), move({ closest: () => ({}) })];
    t.line.lacks = files("road.webp");
    t.atOnce.first(() => (t.moves.push(hers, own, last), t.atOnce(() => t.store.openNewRun())), over);
    await t.pass(100);
    expect([hers, own, last].map((m) => m.playState)).toEqual(["paused", "running", "running"]);
    t.line.lacks = LACKS_NOTHING;
    await t.pass(48);
    await t.pass(48);
    expect(hers.playState).toBe("running");
  });

  it.each([["in a browser that keeps no picture of a page", {}, { none: true }, "full"], ["in a game that turns in its own way", { turn: () => null }, {}, "full"], ["with the motion off", {}, {}, "reduced"]] as const)("gives way after five seconds %s too, and fades where that may be", async (_, game, opts, motion) => {
    const t = turning(game, opts), { told, over } = stood();
    t.store.setSettings({ motion });
    t.line.lacks = files("road.webp");
    t.atOnce.first(() => t.atOnce(() => t.store.openNewRun()), over);
    await t.pass(LONGEST_MS - 100);
    expect([told, t.stands()]).toEqual([[], ["newRun", true]]);
    await t.pass(200);
    expect([told, t.store.waits]).toEqual([["whole", motion === "full" ? "fades" : "off"], false]);
  });

  /** The opening story, on whose first page he is as the script comes. `press`: one that is under way there. */
  const inStory = (press: () => Promise<void> | null = () => null) => {
    const t = turning(TOLD, { undrawn: true }), { told, over } = stood();
    t.store.newRun("regular", { seed: 1 });
    t.line.lacks = files("the script");
    t.atOnce.first(() => void t.store.page.subscribe(() => {}), over, { busy: press, moves: () => told.push("its moves go on"), off: () => told.push("off unseen"), stands: () => told.push("it stands") });
    return { ...t, told };
  };
  const UNSEEN = ["its moves go on", "off unseen", "it stands"];

  // Regression (one game on the owner's line, 2026-12-25): its story's page waits for a part of the script. That part waited
  // for the page to stand, and after five seconds the page that had all of it gave way to one without its picture.
  it("stands, where the next is the very page he is on, until that is whole, however long that takes, and holds nothing up meanwhile", async () => {
    const t = inStory();
    await t.pass(2 * LONGEST_MS);
    expect([t.told, t.store.waits]).toEqual([[], false]);
    t.line.lacks = LACKS_NOTHING;
    await t.pass(48);
    expect(t.told).toEqual(UNSEEN);
  });

  it("stands for a press that is under way on that page, and then gives way", async () => {
    const press = owed();
    let under: Promise<void> | null = press.promise;
    const t = inStory(() => under);
    t.line.lacks = LACKS_NOTHING;
    await t.pass(300);
    expect(t.told).toEqual([]);
    under = null;
    await press.keep();
    expect(t.told).toEqual(UNSEEN);
  });

  it.each([true, false])("gives way to the page he presses on to from there, once that is whole or has had its five seconds (%s)", async (comes) => {
    const t = inStory();
    await t.pass(1000);
    t.store.introOn();
    await t.pass(LONGEST_MS - 200);
    expect(t.told).toEqual([]);
    if (comes) t.line.lacks = LACKS_NOTHING;
    await t.pass(300);
    expect([t.told, t.store.page.getSnapshot().shell.introAt]).toEqual([["off"], 1]);
  });
});
