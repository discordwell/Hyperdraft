// The title (run/TitlePage.tsx, starts.ts). The owner, 2026-12-24, for every game: "general rule instead of the hard/easy
// start where you have to click new game and then difficulty every game should have a "Regular" and a "Hard" difficulty
// options, as well as a tutorial that you can click on". One press begins a run; only over a saved run does the button ask
// first; the page's first script and the game draw the same title.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { WITNESSES, noir } from "@yard/content-noir";
import { storedFacts } from "../../src/run/Door.tsx";
import { pressTitle } from "../../src/run/Title.tsx";
import { givesUpOf } from "../../src/run/starts.ts";
import type { TitleFacts } from "../../src/run/TitlePage.tsx";
import { TitlePage } from "../../src/run/TitlePage.tsx";
import { DesignBox } from "../../src/shared/app/frame.tsx";
import { Store } from "../../src/shared/app/store.ts";
import { SAVE_KEY, memoryStore } from "../../src/shared/session/save.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { frameOf, pastOf, wholeOf } from "../../src/shared/layout/screens.ts";
import { coverWide, titlePicture } from "../../src/shared/layout/title-picture.ts";
import { Prologue } from "../../src/run/hub/Prologue.tsx";
import type { InputKind } from "../../src/shared/app/input.ts";
import { setInputKind } from "../../src/shared/app/input.ts";
import { NO_PAST } from "../../src/shared/session/past.ts";
import { mounted } from "../../../shell/test/mounted.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { assets, frameAt, phoneFrame, render } from "../encounter/helpers.ts";

type Kept = ReturnType<typeof memoryStore>;
const open = (storage: Kept): Store => {
  const store = new Store({ game: noir, clock: new ManualClock(), storage, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  return store;
};
const row = (n: number) => ({ now: n, best: n, wins: n, runs: n });
const won = (storage: Kept, regular: number, hard: number, last: "regular" | "hard") =>
  storage.setItem("yard.noir.past", JSON.stringify({ streaks: { regular: row(regular), hard: row(hard) }, last: [{ won: true, difficulty: last, at: null, where: null, by: null }] }));
/** Edits the save as the browser keeps it. */
const saved = (storage: Kept, edit: (env: { contentHash: string; state: { screen: unknown; run: { act: number } }; profile: object }) => void) => {
  const env = JSON.parse(storage.getItem(SAVE_KEY)!) as Parameters<typeof edit>[0];
  edit(env);
  storage.setItem(SAVE_KEY, JSON.stringify(env));
};

/** The title's buttons in their order, the lit one marked, as the game draws them; and as the first script does, before it. */
const buttons = (markup: string): string[] => [...markup.matchAll(/<button[^>]*data-control="([^"]+)"[^>]*>/g)].map((m) => (m[0].includes("data-first") ? `[${m[1]}]` : m[1]!)).filter((c) => !["wiki", "settings", "credits"].includes(c));
const drawn = (storage: Kept): string[] => buttons(render(open(storage)));
const early = (storage: Kept): string[] => buttons(first(storage));
/** What the first script draws. */
const first = (storage: Kept): string => {
  const facts = storedFacts(storage as unknown as Storage, new URLSearchParams());
  const frame = frameAt(1440, 900);
  return renderToStaticMarkup(createElement(DesignBox, { frame, ask: null, past: facts.past, children: createElement(TitlePage, { ...facts, still: true, behind: null, press: () => {} }) }));
};

beforeAll(assets);

describe("the title", () => {
  it("has Regular, Hard and the tutorial in one order, and lights the one he most likely wants", () => {
    const at: readonly [string, (s: Kept) => void, string[]][] = [
      ["a browser nobody has played in", () => {}, ["regular", "hard", "[tutorial]"]],
      ["played before, last on Hard", (s) => won(s, 1, 0, "hard"), ["regular", "[hard]", "tutorial"]],
      ["played before, last on Regular", (s) => won(s, 1, 0, "regular"), ["[regular]", "hard", "tutorial"]],
      ["a run to go on with", (s) => open(s).newRun("hard"), ["[continue]", "regular", "hard", "tutorial"]],
      ["a run that is over", (s) => {
        open(s).newRun("hard");
        won(s, 1, 0, "hard");
        saved(s, (env) => { env.state.screen = { screen: "over", result: "lost" }; });
      }, ["regular", "[hard]", "tutorial", "continue"]],
    ];
    for (const [name, make, want] of at) {
      const storage = memoryStore();
      make(storage);
      expect(early(storage), `${name}, before the game has come`).toEqual(want);
      expect(drawn(storage), name).toEqual(want);
    }
  });

  it("begins a run at one press, with no page between", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const store = open(memoryStore());
      pressTitle(store, difficulty);
      expect(store.getSnapshot()).toMatchObject({ mode: "run", screen: "encounter" });
      expect(store.getSnapshot().obs!.run.difficulty).toBe(difficulty);
    }
  });

  // Regression (somebody's first evening, 2026-12-24): after a won run three new ones waited, and the title looked as it had
  // before it. Whoever may tell the next run on Hard stands under HARD from the first win there on.
  it("shows whoever the end of a won run called, under HARD, with a run to go on with too, and nobody before a win there", () => {
    const three = ["deal-judge-birdsall", "deal-june", "deal-dot"];
    const called = (s: Kept) => {
      const store = open(s);
      store.newRun("hard");
      won(s, 0, 1, "hard");
      saved(s, (env) => {
        env.state.screen = { screen: "over", result: "won" };
        env.profile = { ...env.profile, deals: { open: true, ended: 0, runs: {}, seen: ["june", "dot", "sorkin", "judge-birdsall"] }, lately: { tellers: [null], called: "judge-birdsall" } };
      });
    };
    const at: readonly [string, (s: Kept) => void, string[]][] = [
      ["a run won on Regular", (s) => won(s, 1, 0, "regular"), ["[regular]", "hard", "tutorial"]],
      ["a run won on Hard", called, ["regular", "[hard]", ...three, "tutorial", "continue"]],
      ["and a new one on", (s) => (called(s), open(s).newRun("hard")), ["[continue]", "regular", "hard", ...three, "tutorial"]],
      ["and that one given up", (s) => { called(s); const store = open(s); store.newRun("hard"); store.giveUp(); }, ["regular", "[hard]", ...three, "tutorial"]],
      // A win from before the profile kept who was called.
      ["a win that only the count of runs knows", (s) => won(s, 0, 1, "hard"), ["regular", "[hard]", "deal-june", "deal-dot", "deal-sorkin", "tutorial"]],
      ["Dot's own won since, who stays to be played as again", (s) => (called(s), saved(s, (env) => { env.profile = { ...env.profile, deals: { open: true, ended: 1, runs: { dot: { ended: 1, won: 1 } }, seen: ["june", "dot"] }, lately: { tellers: ["dot", null] } }; })), ["regular", "[hard]", "deal-june", "deal-sorkin", "deal-mrs-abernathy", "deal-dot", "tutorial", "continue"]],
    ];
    for (const [name, make, want] of at) {
      const storage = memoryStore();
      make(storage);
      expect(early(storage), `${name}, before the game has come`).toEqual(want);
      expect(drawn(storage), name).toEqual(want);
    }
  });

  it("begins a run as one of them tells it, and says whose it is and how hard before its first case", () => {
    const storage = memoryStore();
    won(storage, 0, 1, "hard");
    const store = open(storage);
    pressTitle(store, "deal-dot");
    expect(store.getSnapshot().obs!.run).toMatchObject({ difficulty: "hard", tuning: { name: "deal-dot" } });
    // Its words, whatever picture stands before them.
    const said = () => /data-region="hook-run">(.*?)<\/h2>/.exec(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Prologue, { p: store.getSnapshot().prologue! }))))?.[1]!.replace(/<[^>]*>/g, "");
    store.advancePrologue(true);
    expect(said()).toBe("Hard, as Dot Pruitt tells it");
    store.toTitle();
    pressTitle(store, "hard");
    expect(store.getSnapshot().obs!.run).toMatchObject({ difficulty: "hard", tuning: { name: "as-told" } });
    store.advancePrologue(true);
    expect(said()).toBe("Hard");
  });
});

/** What the button that goes on says, piece by piece. */
const onward = (markup: string): string[] => [...(/data-control="continue".*?<\/button>/s.exec(markup)?.[0] ?? "").matchAll(/>([^<>]+)/g)].map((m) => m[1]!);
// Regression (a stranger's thumb, 2026-12-24): after the first act's boss CONTINUE said DAY 1, 70/70, as it does of a new
// run, and he believed the act was lost.
describe("the run to go on with", () => {
  it("says its act, how hard it is and who tells it, before the game has come and after", () => {
    const at = (tuning: `deal-${string}` | null, act: number): string[] => {
      const storage = memoryStore();
      const store = open(storage);
      store.newRun(tuning === null ? "regular" : "hard", tuning === null ? {} : { tuning });
      const { hp, maxHp } = store.getSnapshot().obs!.run;
      saved(storage, (env) => { env.state.run.act = act; });
      const says = onward(render(open(storage)));
      expect(onward(first(storage)), "before the game has come").toEqual(says);
      expect(says).toContain(`${hp}/${maxHp}`);
      return says.filter((x) => x !== `${hp}/${maxHp}`);
    };
    expect(at(null, 1)).toEqual(["CONTINUE", "ACT 1", "DAY 1", "Regular"]);
    expect(at(null, 2)).toEqual(["CONTINUE", "ACT 2", "DAY 1", "Regular"]);
    for (const [id, w] of Object.entries(WITNESSES)) {
      expect(at(`deal-${id}`, 1).at(-1), id).toBe(w.name);
    }
  });
});

describe("a run given up in the menu", () => {
  it("is over and counted, leaves nothing to go on with or to ask about, and keeps what he knows", () => {
    const storage = memoryStore();
    const store = open(storage);
    store.newRun("regular");
    store.markNamed("bust/sorkin");
    const lost = store.getSnapshot().past.last.length;
    store.giveUp();
    for (const s of [store, open(storage)]) {
      const { screen, save, past, profile } = s.getSnapshot();
      expect([screen, save.kind, past.last.length - lost]).toEqual(["title", "none", 1]);
      expect(past.last[0]).toMatchObject({ won: false, left: true });
      expect(profile.named).toContain("bust/sorkin");
      expect(onward(render(s))).toEqual([]);
    }
    expect(storedFacts(storage as unknown as Storage, new URLSearchParams())).toMatchObject({ run: null, givesUp: null, fresh: false });
    pressTitle(store, "regular");
    expect(store.getSnapshot().screen).toBe("encounter");
  });
});

describe("the line on recording", () => {
  it("stands until this browser has begun a run, and never on a page that records nothing", () => {
    const facts = (address = "", record = true) => {
      const storage = memoryStore();
      if (!record) open(storage).setSettings({ record });
      return storedFacts(storage as unknown as Storage, new URLSearchParams(address)).records;
    };
    expect([facts(), facts("hooks=1"), facts("", false)]).toEqual([true, false, false]);
  });
});

describe("over a saved run", () => {
  it("asks what is given up, and only then", () => {
    const storage = memoryStore();
    const gives = () => storedFacts(storage as unknown as Storage, new URLSearchParams()).givesUp;
    expect(gives()).toBeNull();
    won(storage, 0, 3, "hard");
    const store = open(storage);
    store.newRun("hard");
    store.toTitle();
    expect(gives()).toBe("You have a run in act 1 on Hard. Press again to give it up, and your 3 in a row");
    expect(givesUpOf({ act: 1, difficulty: "hard" }, store.givesUp()!.ends)).toBe(gives());
    saved(storage, (env) => { env.state.screen = { screen: "over", result: "lost" }; });
    expect(gives()).toBeNull();
    // Regression (the hosted phone build, 2026-12-20): a new run over a save nobody can read gave no warning.
    storage.setItem(SAVE_KEY, "{");
    expect(gives()).toBe("You have a saved run. Press again to give it up");
  });
});

// Regression (the owner's side, 2026-12-24): at 1280 by 720 the picture ended 40 px before the window's left and right
// edges, a strip of bare ground on each side.
describe("the title's picture", () => {
  it("reaches all four edges of the window at every shape of it, a phone's notch and home bar included", () => {
    const none = { top: 0, right: 0, bottom: 0, left: 0 };
    const at = [[1280, 720], [1440, 900], [1728, 934], [1920, 1080], [1024, 768], [2560, 1080], [1024, 1366], [844, 390], [1000, 420]].map(([w, h]) => ({ w: w!, h: h!, insets: none }));
    for (const { w, h, insets } of [...at, { w: 844, h: 390, insets: { top: 0, right: 47, bottom: 21, left: 47 } }]) {
      const fit = frameOf({ w, h }, undefined, insets);
      if (!fit.ok) throw new Error(`${w} by ${h} has no box`);
      const past = pastOf(fit.frame, { w, h });
      const frame = wholeOf({ ...fit.frame, past });
      const { x, y, scale } = { ...fit.frame.offset, scale: fit.frame.scale };
      const name = `${w} by ${h}`;
      // The page is the window.
      expect([x - past.left * scale, y - past.top * scale, frame.size.w * scale, frame.size.h * scale].map((n) => Math.round(n * 1000) / 1000 + 0), name).toEqual([0, 0, w, h]);
      // The picture covers the page; on a phone its left edge may lie under the words' panel.
      const pic = titlePicture(frame.size.w, frame.size.h);
      expect(pic.x, name).toBeLessThanOrEqual(frame.form === "phone" ? 0.25 * coverWide(frame.size.w) : 0);
      expect(pic.y, name).toBeLessThanOrEqual(0);
      expect(pic.x + pic.w, name).toBeGreaterThanOrEqual(frame.size.w);
      expect(pic.y + pic.h, name).toBeGreaterThanOrEqual(frame.size.h);
    }
  });
});

// Regression (a stranger with a phone, 2026-12-24): one press on a face began the run, and what is different their way was
// learned in its fourth turn. A pointer has read it before it clicks.
describe("somebody who may tell the next run, chosen on the title", () => {
  const RUN = "You have a run in act 2 on Hard. Press again to give it up";
  const page = async (givesUp: string | null, line: string | null = "Anybody you beat gets up again.") => {
    vi.stubGlobal("HTMLElement", class {});
    const pressed: string[] = [];
    const tellers = [{ id: "dot", tuning: "deal-dot", name: "Dot Pruitt", signed: false, line: line ?? undefined }, { id: "june", tuning: "deal-june", name: "June Lacey", signed: false, line: "You start in Act 3." }] as unknown as TitleFacts["tellers"];
    const facts = { run: null, past: NO_PAST, fresh: false, tellers, givesUp, records: false, press: (what: string) => pressed.push(what), still: true, behind: null };
    const at = await mounted(createElement(DesignBox, { frame: phoneFrame(), ask: null, past: NO_PAST, children: createElement(TitlePage, facts as unknown as Parameters<typeof TitlePage>[0]) }));
    let t = 1000;
    // Safari says of a finger's click that a mouse made it.
    const press = async (control: string, by: InputKind, after = 1000) => {
      setInputKind(by);
      await at.point("data-control", control);
      await at.click({ timeStamp: (t += after), pointerType: by === "keys" ? "" : "mouse", detail: by === "keys" ? 0 : 1 });
    };
    const told = () => at.of("button").filter((b) => b["data-region"] === "told-first").map((b) => b["data-control"]);
    return { at, pressed, told, press };
  };
  it("is told large at a finger's first press, and begins at the next", async () => {
    const { at, pressed, told, press } = await page(null);
    await press("deal-dot", "touch");
    expect([pressed, told()]).toEqual([[], ["deal-dot"]]);
    expect(at.says()).toContain("Anybody you beat gets up again.");
    // A finger that taps twice in one go has read nothing.
    await press("deal-dot", "touch", 100);
    expect(pressed).toEqual([]);
    await press("deal-dot", "touch");
    expect([pressed, told()]).toEqual([["deal-dot"], []]);
    await at.away();
  });
  it("says what run is given up on the same paper, and not once more after it", async () => {
    const { at, pressed, press } = await page(RUN);
    await press("deal-dot", "touch");
    expect(at.says()).toContain("Press again to give it up");
    await press("deal-dot", "touch");
    expect(pressed).toEqual(["deal-dot"]);
    await at.away();
  });
  it("does not begin before its words have come", async () => {
    const { at, pressed, told, press } = await page(null, null);
    for (let i = 0; i < 3; i++) await press("deal-dot", "touch");
    expect([pressed, told()]).toEqual([[], ["deal-dot"]]);
    // What stands open is kept beside the page.
    await at.tells("keydown", { key: "Escape", stopImmediatePropagation() {} });
    expect(told()).toEqual([]);
    await at.away();
  });
  it("begins at one click of a pointer, and at one key", async () => {
    for (const by of ["mouse", "keys"] as const) {
      const { at, pressed, told, press } = await page(null);
      await press("deal-dot", by);
      expect([pressed, told()]).toEqual([["deal-dot"], []]);
      await at.away();
    }
  });
});
