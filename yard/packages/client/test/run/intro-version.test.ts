// The intro by version (story v3 7.1, BUILD.md K9). The owner, 2026-12-08 (BRIEF 5.17): the old hook was still
// everywhere, and a profile that had seen the first intro never saw another, the owner's own among them. Each run opens
// on the freeze and the black line; the panels play while the profile's `introSeen` is below `INTRO_VERSION`, and count
// as seen once the last one shows or Esc leaves them.

import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { INTRO_VERSION, noir, noirStory } from "@yard/content-noir";
import { PROLOGUE_PANELS, Store } from "../../src/shared/app/store.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { SAVE_KEY, memoryStore } from "../../src/shared/session/save.ts";
import { NEW_CLIENT_PROFILE, parseProfile } from "../../src/shared/session/profile.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { Prologue } from "../../src/run/hub/Prologue.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { RUN_TARGETS } from "../../src/shared/hooks/words.ts";

/** A page over `storage`, as a reload makes it: the profile comes from the slot. */
function page(storage: KeyValueStore): Store {
  const store = new Store({ game: noir, clock: new ManualClock(), storage, strict: true, randomSeed: () => 5 });
  store.setSettings({ speed: "instant" });
  return store;
}

/** The opening's beats as a player clicking through sees them, until the case card. */
function clickThrough(store: Store): string[] {
  const beats: string[] = [];
  for (let i = 0; i < 10 && store.getSnapshot().prologue !== null; i++) {
    const p = store.getSnapshot().prologue!;
    beats.push(p.phase === "panel" ? `panel${p.panel}` : p.phase);
    store.advancePrologue();
  }
  return beats;
}

/** The slot as the build before versions left it: a run of other content (stale here) and a profile that saw its intro. */
function oldSlot(): KeyValueStore {
  const storage = memoryStore();
  storage.setItem(SAVE_KEY, JSON.stringify({ v: 1, schema: 1, contentHash: "an-older-build", state: {}, journal: [], receipt: null, profile: { runsPlayed: 3, coldOpensSeen: [], deaths: [{ act: 1 }], room9Seen: ["from-the-top"], introSeen: true, taught: [] } }));
  return storage;
}

const PANELS = Array.from({ length: PROLOGUE_PANELS }, (_, i) => `panel${i}`);
// The black line comes after the panels, for it tells what the last of them turns on (somebody's first evening, 2026-12-24),
// and Act 1's card after it (story v3 7.1); a replay from Settings ends on the line.
const ALL = ["freeze", ...PANELS, "black", "act"];

describe("the intro by version", () => {
  it("is this story's intro, version 5, its four panels in the store's count", () => {
    // The words build (BUILD-WORDS W1, 2026-12-09): the panels in the table's words, so version 3; W3 cut panel 1's
    // line, so version 4; the join put Augie's line under Ida's on panel 4, so version 5.
    expect(INTRO_VERSION).toBe(5);
    expect(noirStory.intro).toHaveLength(PROLOGUE_PANELS);
  });

  // Check A2 (2026-12-09): the words build (BUILD-WORDS W1) rewrites the panels, and the owner's profile, which saw
  // version 2, sees the new ones only if INTRO_VERSION is raised with them; the tool writes strings only, so it was a
  // step by hand that nothing checked. The words are pinned by version as a hash, since apply.ts rewrites a test's
  // quote of a line the table rewords (a quoted line here would follow the new words and never fail).
  // A line made shorter (2026-12-23, Ida's on panel 3) keeps its version: whoever saw the panels has nothing new to see.
  it("changes its panels' words only with a new version, so a profile that saw the last one sees the new panels once", () => {
    const SHIPPED: Readonly<Record<number, string>> = { 2: "f8c0bfd00b8080c5", 3: "593a4077582c06c9", 4: "9c9fa791b04877c1", 5: "34cf483f5af62b5d" };
    // Every line said on a panel: its own, then a second speaker's (panel 4's Augie); a panel with one line hashes as
    // the versions before the second line did.
    const said = noirStory.intro.map((p) => (p.then === undefined ? p.line : `${p.line ?? ""}\n${p.then.line}`));
    const words = createHash("sha256").update(said.join("\n")).digest("hex").slice(0, 16);
    const fix = SHIPPED[INTRO_VERSION] === undefined ? `record its words here as ${INTRO_VERSION}: "${words}"` : `the words changed while it is ${INTRO_VERSION}: raise it (channels.ts), and record them here as ${INTRO_VERSION + 1}: "${words}"`;
    expect(SHIPPED[INTRO_VERSION], `INTRO_VERSION ${INTRO_VERSION}: ${fix}`).toBe(words);
  });

  it("reads a stored true as 1, a missing value as 0, and a new profile at 0", () => {
    expect(parseProfile({ introSeen: true }).introSeen).toBe(1);
    expect(parseProfile({}).introSeen).toBe(0);
    expect(parseProfile({ introSeen: 2 }).introSeen).toBe(2);
    expect(parseProfile({ introSeen: "yes" }).introSeen).toBe(0);
    expect(NEW_CLIENT_PROFILE.introSeen).toBe(0);
  });

  it("shows a profile that saw the first intro the four new panels once and the black line after them, then black and Act 1's card", () => {
    const storage = oldSlot();
    const first = page(storage);
    expect(first.getSnapshot().profile.introSeen).toBe(1);
    first.newRun("regular", { seed: 3 });
    expect(clickThrough(first)).toEqual(ALL);
    // A reload keeps what the run marked.
    const second = page(storage);
    expect(second.getSnapshot().profile.introSeen).toBe(INTRO_VERSION);
    second.newRun("regular", { seed: 4 });
    // The words build's lookers (2026-12-09): a second run had no act card; Act 1's card shows every run.
    expect(clickThrough(second)).toEqual(["freeze", "black", "act"]);
  });

  it("takes Esc on the freeze to the black line, and Esc on black to the card", () => {
    const store = page(memoryStore());
    store.newRun("regular", { seed: 3 });
    expect(store.getSnapshot().prologue).toEqual({ phase: "freeze" });
    store.advancePrologue(true);
    expect(store.getSnapshot().prologue).toEqual({ phase: "black" });
    store.advancePrologue(true);
    expect(store.getSnapshot().prologue).toBeNull();
    expect(store.getSnapshot().profile.introSeen).toBe(0);
  });

  it("counts the intro as seen when Esc leaves it on a panel: it does not stand in his way on the next run", () => {
    const storage = memoryStore();
    const store = page(storage);
    store.newRun("regular", { seed: 3 });
    store.advancePrologue();
    store.advancePrologue();
    expect(store.getSnapshot().prologue).toEqual({ phase: "panel", panel: 1 });
    // His line is still told: every run tells it.
    store.advancePrologue(true);
    expect(store.getSnapshot().prologue).toEqual({ phase: "black" });
    store.advancePrologue(true);
    expect(store.getSnapshot().prologue).toBeNull();
    store.newRun("regular", { seed: 4 });
    expect(clickThrough(store)).toEqual(["freeze", "black", "act"]);
    expect(page(storage).getSnapshot().profile.introSeen).toBe(INTRO_VERSION);
  });

  it("marks the intro seen as its last panel shows, so Esc on that panel keeps it seen", () => {
    const store = page(memoryStore());
    store.newRun("regular", { seed: 3 });
    for (let i = 0; i < PROLOGUE_PANELS; i++) {
      expect(store.getSnapshot().profile.introSeen).toBe(0);
      store.advancePrologue();
    }
    expect(store.getSnapshot().prologue).toEqual({ phase: "panel", panel: PROLOGUE_PANELS - 1 });
    expect(store.getSnapshot().profile.introSeen).toBe(INTRO_VERSION);
    store.advancePrologue(true);
    expect(store.getSnapshot().profile.introSeen).toBe(INTRO_VERSION);
  });

  it("replays the panels from Settings and marks nothing", () => {
    const store = page(memoryStore());
    store.newRun("regular", { seed: 3 });
    store.advancePrologue(true);
    store.advancePrologue(true);
    store.replayPrologue();
    const beats = clickThrough(store);
    expect(beats).toEqual([...PANELS, "black"]);
    expect(store.getSnapshot().profile.introSeen).toBe(0);
  });

  // Regression (Her Mark stage 1's look, defect 4): no act card played before the cold open. Story v3 7 and 7.1: the
  // panels, then ACT ONE, then the cold open; a later run (STORY 15, Run B) plays no panels and no card. BUILD-WORDS W3:
  // the act card shows its number alone, and after it the fight, the case's name over its first frame (no case card).
  it("plays Act 1's card after the last panel, and Esc on it goes to the fight with the case's name over it", () => {
    const store = page(memoryStore());
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 3 });
    for (let i = 0; i < PROLOGUE_PANELS + 2; i++) store.advancePrologue();
    expect(store.getSnapshot().prologue).toEqual({ phase: "act" });
    expect(store.game.content.acts[0]!.card?.line).toBeUndefined();
    expect(store.getSnapshot().caseName).toBeNull();
    store.advancePrologue(true);
    expect(store.getSnapshot().prologue).toBeNull();
    expect(store.getSnapshot().caseName).not.toBeNull();
    expect(store.getSnapshot().screen).toBe("encounter");
  });
});

// The owner, 2026-12-20: the hook is told every run in one line, and 1931 is the only year spoken. He skipped the
// panels, the only place the hook was told, on every run. Black is the beat every run shows: the click or Esc that
// leaves the freeze lands on it. The place is pinned here; the words are the pack's (noirStory.opening).
describe("every run's opening tells the hook", () => {
  /** The prologue as the page draws it now. */
  const drawn = (store: Store): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Prologue, { p: store.getSnapshot().prologue! })));
  const said = (markup: string): string[] => [...markup.matchAll(/data-words="story">([^<]*)</g)].map((m) => m[1]!.replace(/&#x27;/g, "'"));

  it("says one line on black beside Augie's face, on a profile's first run and on every run after", () => {
    const storage = memoryStore();
    for (const run of [1, 2]) {
      const store = page(storage);
      store.newRun("regular", { seed: run });
      expect(store.getSnapshot().profile.introSeen, `run ${run}`).toBe(run === 1 ? 0 : INTRO_VERSION);
      for (let i = 0; i <= PROLOGUE_PANELS && store.getSnapshot().prologue?.phase !== "black"; i++) store.advancePrologue();
      expect(store.getSnapshot().prologue).toEqual({ phase: "black" });
      const black = drawn(store);
      expect(said(black), `run ${run}`).toEqual([noirStory.opening.line]);
      expect(black).toContain('data-region="hook"');
      expect(black).toContain('data-speech="bust/augie"');
      expect(clickThrough(store).at(-1)).toBe("act");
    }
  });

  it("tells it in one sentence, within the opening's word budget", () => {
    const line = noirStory.opening.line;
    expect(line.match(/[.!?](\s|$)/g)).toHaveLength(1);
    expect(line.split(/\s+/).length).toBeLessThanOrEqual(RUN_TARGETS.prologue);
  });

  it("says how long ago, who took Dot and why, how old she was, and that Augie signed", () => {
    const line = noirStory.opening.line;
    expect(noirStory.opening.by).toBe("bust/augie");
    for (const fact of [/\bten years\b/i, /\bRagman\b/, /\bDot\b/, /\bdebt\b/, /\bnine\b/, /\bwitness\b/]) expect(line).toMatch(fact);
  });
});
