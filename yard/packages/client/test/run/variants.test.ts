// Variants in the browser (BUILD.md V1; owner 2026-12-06, BRIEF 5.11: "let me play both the loose and the extra loose
// ones"): the new-run screen offers the game's variants, the default first, and the address preselects one; a run plays
// its variant through a reload; the page's title and the run bar name a variant other than the default and the title the
// build's commit; a save names its variant and a page of another variant refuses it with a sentence, never a crash;
// "Play again" keeps the variant; a run's record names it and replays to the same final state.
//
// The first game has one tuning since 2026-12-08 (BRIEF 5.19, the owner: "we shouldn't have two selectors"), so its
// new-run screen offers none and its run bar marks none; the mechanism, which the harness's other games use, is held
// here on a test game: noir's content with a test tuning beside it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardFaceView, Game, GameState, NamedTuning } from "@yard/core";
import { contentHash, withNamedTuning } from "@yard/core";
import { noir } from "@yard/content-noir";
import { assembleLog, replayRunLog, stateHash } from "@yard/protocol";
import { Store } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { SAVE_KEY, memoryStore, readSave } from "../../src/shared/session/save.ts";
import { saveFormat } from "../../src/shared/session/save-format.ts";
import { RunLogBox } from "../../src/shared/session/runlog.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { pageTitle, variantShown } from "../../src/run/variant.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { CardFace } from "../../src/shared/ui/CardFace.tsx";
import { Card } from "../../src/shared/ui/card/Card.tsx";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

const STEP: NamedTuning = { name: "step", title: "Step", about: "A test tuning: Jab hits harder.", sets: { "cards.jab.base.effect.0.amount": 7 } };
const tuned: Game = { ...noir, tunings: { base: noir.content, list: [{ name: "base", title: "Base", about: "The content as written.", sets: {} }, STEP] } };
const xl = withNamedTuning(tuned, "step");

function pageStore(storage: KeyValueStore | null, variant: string | null, moved: string[] = []): { readonly store: Store; readonly clock: ManualClock } {
  const clock = new ManualClock();
  const store = new Store({ game: tuned, clock, storage, strict: true, randomSeed: () => 7, variant, onVariant: (v) => moved.push(v) });
  store.setSettings({ speed: "instant" });
  return { store, clock };
}

/** Plays the first `n` legal actions of a session. */
function playSome(s: Session, n: number): void {
  for (let i = 0; i < n && s.obs().screen.view !== "over"; i++) {
    const r = s.act(s.obs().legal[0]!.key);
    if (!r.ok) throw new Error(r.reason);
  }
}

describe("the new-run screen's variant", () => {
  it("lists the game's variants, the default first, the address's chosen, and starts the run under the choice", async () => {
    await assets();
    const { store } = pageStore(null, "step");
    store.openNewRun();
    expect(store.getSnapshot().variant).toBe("step");
    const markup = render(store);
    const options = tagsWith(markup, { role: "radio" });
    expect(options.map((t) => /data-variant="([^"]+)"/.exec(t)?.[1])).toEqual(["base", "step"]);
    expect(tagsWith(markup, { "data-variant": "step", "aria-checked": "true" })).toHaveLength(1);
    expect(markup).toContain(">STEP<");
    store.newRun("hard", { seed: 3 });
    const run = store.getSnapshot().obs!.run;
    expect(run.tuning).toEqual({ name: "step", title: "Step", isDefault: false });
    expect(store.game).toBe(xl);
  });

  it("ignores a name the game does not have, and chooses the default", () => {
    const { store } = pageStore(null, "tight");
    store.openNewRun();
    expect(store.getSnapshot().variant).toBe("base");
    store.chooseVariant("tight");
    expect(store.getSnapshot().variant).toBe("base");
    store.chooseVariant("step");
    expect(store.getSnapshot().variant).toBe("step");
  });

  it("moves the address with a run of another variant than it names, and Play again keeps the run's variant", () => {
    const moved: string[] = [];
    const { store } = pageStore(memoryStore(), "base", moved);
    store.openNewRun();
    store.chooseVariant("step");
    store.newRun("regular", { seed: 5 });
    expect(moved).toEqual(["step"]);
    const tuning = store.getSnapshot().obs!.run.tuning!;
    // Over's AGAIN passes the run's own variant (run/Over.tsx), whatever the screen chose since.
    store.chooseVariant("base");
    store.newRun("regular", { seed: 6, tuning: tuning.name });
    expect(store.getSnapshot().obs!.run.tuning?.name).toBe("step");
  });
});

describe("the page's title and the run bar", () => {
  it("name a variant other than the default; the title names the build's commit", () => {
    expect(pageTitle("Her Mark", variantShown(tuned, "step"), "fb38151b")).toBe("Her Mark · Step · fb38151b");
    expect(pageTitle("Her Mark", variantShown(tuned, "base"), "fb38151b")).toBe("Her Mark · fb38151b");
    expect(pageTitle("Her Mark", null, null)).toBe("Her Mark");
    expect(variantShown(tuned, "tight")).toBeNull();
  });

  it("the run bar shows the title off the fight and a mark on it", async () => {
    await assets();
    const { store, clock } = pageStore(null, null);
    store.newRun("regular", { seed: 3, tuning: "step", mode: "fixture" });
    clock.advance(5000);
    expect(store.getSnapshot().screen).toBe("encounter");
    const fight = render(store);
    const mark = tagsWith(fight, { "data-variant": "step" });
    expect(mark).toHaveLength(1);
    expect(mark[0]).toContain('aria-label="Step"');
    expect(fight).not.toContain(">STEP<");
    const { store: plain, clock: c2 } = pageStore(null, null);
    plain.newRun("regular", { seed: 3, mode: "fixture" });
    c2.advance(5000);
    expect(tagsWith(render(plain), { "data-variant": "base" })).toHaveLength(0);
  });
});

describe("a save names its variant", () => {
  function savedXl(): KeyValueStore {
    const storage = memoryStore();
    const s = Session.newRun(tuned, { seed: 9, difficulty: "regular", tuning: "step" }, { mode: "run", store: storage, profile: { ...NEW_CLIENT_PROFILE, runsPlayed: 2 } });
    playSome(s, 3);
    return storage;
  }

  it("carries the variant's name and content hash, and loads under it after a reload", () => {
    const storage = savedXl();
    const env = JSON.parse(storage.getItem(SAVE_KEY)!) as { variant: string; contentHash: string };
    expect(env.variant).toBe("step");
    expect(env.contentHash).toBe(contentHash(xl.content));
    expect(env.contentHash).not.toBe(contentHash(tuned.content));
    for (const page of [null, "step"]) {
      const l = readSave(storage, tuned, page);
      expect(l.kind).toBe("ok");
      if (l.kind !== "ok") return;
      const s = Session.resume(tuned, l.envelope, storage);
      expect(s.game).toBe(xl);
      expect(s.obs().run.tuning?.name).toBe("step");
    }
    expect(saveFormat(tuned).variants).toEqual({ base: contentHash(tuned.content), step: contentHash(xl.content) });
  });

  it("opens as a fixture under its own variant, as the graphics loop and its specs load a frame", () => {
    // The motion merge, 2026-12-08: `loops/frames.extra-loose.jsonl` was there "so the graphics loop can draw either"
    // (loops/README.md), but the hooks' loadSave matched a frame's content hash against the page's game alone and threw
    // "the save is from other content" on every frame of the other variant.
    const storage = savedXl();
    const { state } = JSON.parse(storage.getItem(SAVE_KEY)!) as { state: GameState };
    expect(state.contentHash).toBe(contentHash(xl.content));
    const opened = saveSession(tuned, structuredClone(state));
    expect(opened.game).toBe(xl);
    expect(opened.obs().run.tuning?.name).toBe("step");
    const l = readSave(storage, tuned);
    if (l.kind !== "ok") throw new Error(`the save read as ${l.kind}`);
    expect(opened.obs()).toEqual(Session.resume(tuned, l.envelope, null).obs());
  });

  it("is refused by a page of another variant with a sentence, its profile kept, and no crash", async () => {
    await assets();
    const storage = savedXl();
    const l = readSave(storage, tuned, "base");
    expect(l.kind).toBe("otherVariant");
    expect(l.kind === "otherVariant" ? [l.saved, l.page, l.profile.runsPlayed] : []).toEqual(["step", "base", 2]);
    const { store } = pageStore(storage, "base");
    expect(store.continueRun()).toBe(false);
    const title = render(store);
    expect(title).toContain("You have a run saved in Step.");
    expect(tagsWith(title, { "data-control": "open-variant" })[0]).toContain('href="?variant=step"');
    expect(tagsWith(title, { "data-control": "continue" })).toHaveLength(0);
    // The new-run screen says a new run replaces it.
    store.openNewRun();
    expect(render(store)).toContain("A new run throws away the one you&#x27;re on");
  });

  it("is refused as another build's when its name and its state disagree or name a variant the build lacks", () => {
    const storage = savedXl();
    const env = JSON.parse(storage.getItem(SAVE_KEY)!) as { variant: string; state: { run: Record<string, unknown> } };
    storage.setItem(SAVE_KEY, JSON.stringify({ ...env, variant: "base" }));
    expect(readSave(storage, tuned).kind).toBe("stale");
    storage.setItem(SAVE_KEY, JSON.stringify({ ...env, variant: undefined, state: { ...env.state, run: { ...env.state.run, tuning: "tight" } } }));
    expect(readSave(storage, tuned).kind).toBe("stale");
    expect(readSave(storage, tuned, "base").kind).toBe("stale");
  });
});

describe("a run's record names its variant", () => {
  it("in its header, and replays to the same final state, across a reload", () => {
    const storage = memoryStore();
    let t = 1_700_000_000_000;
    const box = (): RunLogBox => new RunLogBox({ storage, url: null, transport: null, commit: "test0001", now: () => (t += 1000), randomId: () => "0000-test-variant", enabled: true });
    const s = Session.newRun(tuned, { seed: 11, difficulty: "hard", tuning: "step" }, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE, runlog: box() });
    playSome(s, 6);
    const l = readSave(storage, tuned);
    if (l.kind !== "ok") throw new Error(l.kind);
    const again = Session.resume(tuned, l.envelope, storage, box());
    playSome(again, 6);
    const log = assembleLog(again.recordLines()!);
    expect(log.header.setup.tuning).toBe("step");
    expect(log.header.build.contentHash).toBe(contentHash(xl.content));
    expect(log.actions.length).toBe(12);
    const r = replayRunLog(tuned, log, { commit: "test0001" });
    expect(r.ok && stateHash(r.state)).toBe(stateHash((again as unknown as { state: Parameters<typeof stateHash>[0] }).state));
  });
});

describe("a card's rarity", () => {
  // Regression (gameplay-client-asks.md, CardFaceView.rarity): the faces looked rarity up by card id in the page's
  // content, so under extra loose Bad Temper (uncommon there, rare as written) wore the rare mark. A face whose rarity is
  // not the page content's is drawn with its own.
  it("is the face's own, so a variant that moves it is drawn as it is", async () => {
    await assets();
    const { store } = pageStore(null, null);
    const face: CardFaceView = { card: "bad_temper" as CardFaceView["card"], name: "Bad Temper", type: "habit", rarity: "rare", cost: 1, symbols: [], upgraded: false, tier: 0, tierMark: { word: null, plus: 0 }, text: "", upgrade: null };
    expect(noir.content.cards[face.card]?.rarity).toBe("uncommon");
    const wrap = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, el));
    expect(wrap(createElement(CardFace, { face, act: 1 }))).toContain('data-rarity="rare"');
    expect(wrap(createElement(Card, { face, w: 200, h: 273, act: 1 } as Parameters<typeof Card>[0]))).toContain('data-rarity="rare"');
  });
});

describe("the first game's one tuning", () => {
  // The owner, 2026-12-08 (BRIEF 5.19): "we shouldn't have two selectors for 'sort of more powerful' and 'even more
  // powerful'": the new-run screen offers Regular and Hard alone, and the run bar marks no variant.
  it("offers no variant on the new-run screen and marks none on the run bar, whatever the address names", async () => {
    await assets();
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 7, variant: "extra-loose", onVariant: () => {} });
    store.setSettings({ speed: "instant" });
    store.openNewRun();
    expect(store.getSnapshot().variant).toBe("as-told");
    const markup = render(store);
    expect(tagsWith(markup, { role: "radio" })).toHaveLength(0);
    expect(tagsWith(markup, { "data-region": "variants" })).toHaveLength(0);
    store.newRun("hard", { seed: 3, mode: "fixture" });
    clock.advance(5000);
    expect(store.getSnapshot().obs!.run.tuning?.isDefault).toBe(true);
    expect(render(store)).not.toContain("data-variant=");
  });
});
