// Variants in the browser (BUILD.md V1; owner 2026-12-06, BRIEF 5.11: "let me play both the loose and the extra loose
// ones"): the new-run screen offers the game's variants, loose first, and the address preselects one; a run plays its
// variant through a reload; the page's title and the run bar name a variant other than the default and the title the
// build's commit; a save names its variant and a page of another variant refuses it with a sentence, never a crash;
// "Play again" keeps the variant; a run's record names it and replays to the same final state.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardFaceView, GameState } from "@yard/core";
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

const xl = withNamedTuning(noir, "extra-loose");

function pageStore(storage: KeyValueStore | null, variant: string | null, moved: string[] = []): { readonly store: Store; readonly clock: ManualClock } {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage, strict: true, randomSeed: () => 7, variant, onVariant: (v) => moved.push(v) });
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
  it("lists the game's variants, loose first, the address's chosen, and starts the run under the choice", async () => {
    await assets();
    const { store } = pageStore(null, "extra-loose");
    store.openNewRun();
    expect(store.getSnapshot().variant).toBe("extra-loose");
    const markup = render(store);
    const options = tagsWith(markup, { role: "radio" });
    expect(options.map((t) => /data-variant="([^"]+)"/.exec(t)?.[1])).toEqual(["loose", "extra-loose"]);
    expect(tagsWith(markup, { "data-variant": "extra-loose", "aria-checked": "true" })).toHaveLength(1);
    expect(markup).toContain(">EXTRA LOOSE<");
    store.newRun("hard", { seed: 3 });
    const run = store.getSnapshot().obs!.run;
    expect(run.tuning).toEqual({ name: "extra-loose", title: "Extra loose", isDefault: false });
    expect(store.game).toBe(xl);
  });

  it("ignores a name the game does not have, and chooses the default", () => {
    const { store } = pageStore(null, "tight");
    store.openNewRun();
    expect(store.getSnapshot().variant).toBe("loose");
    store.chooseVariant("tight");
    expect(store.getSnapshot().variant).toBe("loose");
    store.chooseVariant("extra-loose");
    expect(store.getSnapshot().variant).toBe("extra-loose");
  });

  it("moves the address with a run of another variant than it names, and Play again keeps the run's variant", () => {
    const moved: string[] = [];
    const { store } = pageStore(memoryStore(), "loose", moved);
    store.openNewRun();
    store.chooseVariant("extra-loose");
    store.newRun("regular", { seed: 5 });
    expect(moved).toEqual(["extra-loose"]);
    const tuning = store.getSnapshot().obs!.run.tuning!;
    // Over's AGAIN passes the run's own variant (run/Over.tsx), whatever the screen chose since.
    store.chooseVariant("loose");
    store.newRun("regular", { seed: 6, tuning: tuning.name });
    expect(store.getSnapshot().obs!.run.tuning?.name).toBe("extra-loose");
  });
});

describe("the page's title and the run bar", () => {
  it("name a variant other than the default; the title names the build's commit", () => {
    expect(pageTitle("Her Mark", variantShown(noir, "extra-loose"), "fb38151b")).toBe("Her Mark · Extra loose · fb38151b");
    expect(pageTitle("Her Mark", variantShown(noir, "loose"), "fb38151b")).toBe("Her Mark · fb38151b");
    expect(pageTitle("Her Mark", null, null)).toBe("Her Mark");
    expect(variantShown(noir, "tight")).toBeNull();
  });

  it("the run bar shows the title off the fight and a mark on it", async () => {
    await assets();
    const { store, clock } = pageStore(null, null);
    store.newRun("regular", { seed: 3, tuning: "extra-loose", mode: "fixture" });
    clock.advance(5000);
    expect(store.getSnapshot().screen).toBe("encounter");
    const fight = render(store);
    const mark = tagsWith(fight, { "data-variant": "extra-loose" });
    expect(mark).toHaveLength(1);
    expect(mark[0]).toContain('aria-label="Extra loose"');
    expect(fight).not.toContain(">EXTRA LOOSE<");
    const { store: plain, clock: c2 } = pageStore(null, null);
    plain.newRun("regular", { seed: 3, mode: "fixture" });
    c2.advance(5000);
    expect(tagsWith(render(plain), { "data-variant": "loose" })).toHaveLength(0);
  });
});

describe("a save names its variant", () => {
  function savedXl(): KeyValueStore {
    const storage = memoryStore();
    const s = Session.newRun(noir, { seed: 9, difficulty: "regular", tuning: "extra-loose" }, { mode: "run", store: storage, profile: { ...NEW_CLIENT_PROFILE, runsPlayed: 2 } });
    playSome(s, 3);
    return storage;
  }

  it("carries the variant's name and content hash, and loads under it after a reload", () => {
    const storage = savedXl();
    const env = JSON.parse(storage.getItem(SAVE_KEY)!) as { variant: string; contentHash: string };
    expect(env.variant).toBe("extra-loose");
    expect(env.contentHash).toBe(contentHash(xl.content));
    expect(env.contentHash).not.toBe(contentHash(noir.content));
    for (const page of [null, "extra-loose"]) {
      const l = readSave(storage, noir, page);
      expect(l.kind).toBe("ok");
      if (l.kind !== "ok") return;
      const s = Session.resume(noir, l.envelope, storage);
      expect(s.game).toBe(xl);
      expect(s.obs().run.tuning?.name).toBe("extra-loose");
    }
    expect(saveFormat(noir).variants).toEqual({ loose: contentHash(noir.content), "extra-loose": contentHash(xl.content) });
  });

  it("opens as a fixture under its own variant, as the graphics loop and its specs load a frame", () => {
    // The motion merge, 2026-12-08: `loops/frames.extra-loose.jsonl` is there "so the graphics loop can draw either"
    // (loops/README.md), but the hooks' loadSave matched a frame's content hash against the page's game alone and threw
    // "the save is from other content" on every extra-loose frame.
    const storage = savedXl();
    const { state } = JSON.parse(storage.getItem(SAVE_KEY)!) as { state: GameState };
    expect(state.contentHash).toBe(contentHash(xl.content));
    const opened = saveSession(noir, structuredClone(state));
    expect(opened.game).toBe(xl);
    expect(opened.obs().run.tuning?.name).toBe("extra-loose");
    const l = readSave(storage, noir);
    if (l.kind !== "ok") throw new Error(`the save read as ${l.kind}`);
    expect(opened.obs()).toEqual(Session.resume(noir, l.envelope, null).obs());
  });

  it("is refused by a page of another variant with a sentence, its profile kept, and no crash", async () => {
    await assets();
    const storage = savedXl();
    const l = readSave(storage, noir, "loose");
    expect(l.kind).toBe("otherVariant");
    expect(l.kind === "otherVariant" ? [l.saved, l.page, l.profile.runsPlayed] : []).toEqual(["extra-loose", "loose", 2]);
    const { store } = pageStore(storage, "loose");
    expect(store.continueRun()).toBe(false);
    const title = render(store);
    expect(title).toContain("Your saved run is Extra loose.");
    expect(tagsWith(title, { "data-control": "open-variant" })[0]).toContain('href="?variant=extra-loose"');
    expect(tagsWith(title, { "data-control": "continue" })).toHaveLength(0);
    // The new-run screen says a new run replaces it.
    store.openNewRun();
    expect(render(store)).toContain("This replaces the run in progress");
  });

  it("is refused as another build's when its name and its state disagree or name a variant the build lacks", () => {
    const storage = savedXl();
    const env = JSON.parse(storage.getItem(SAVE_KEY)!) as { variant: string; state: { run: Record<string, unknown> } };
    storage.setItem(SAVE_KEY, JSON.stringify({ ...env, variant: "loose" }));
    expect(readSave(storage, noir).kind).toBe("stale");
    storage.setItem(SAVE_KEY, JSON.stringify({ ...env, variant: undefined, state: { ...env.state, run: { ...env.state.run, tuning: "tight" } } }));
    expect(readSave(storage, noir).kind).toBe("stale");
    expect(readSave(storage, noir, "loose").kind).toBe("stale");
  });
});

describe("a run's record names its variant", () => {
  it("in its header, and replays to the same final state, across a reload", () => {
    const storage = memoryStore();
    let t = 1_700_000_000_000;
    const box = (): RunLogBox => new RunLogBox({ storage, url: null, transport: null, commit: "test0001", now: () => (t += 1000), randomId: () => "0000-test-variant", enabled: true });
    const s = Session.newRun(noir, { seed: 11, difficulty: "hard", tuning: "extra-loose" }, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE, runlog: box() });
    playSome(s, 6);
    const l = readSave(storage, noir);
    if (l.kind !== "ok") throw new Error(l.kind);
    const again = Session.resume(noir, l.envelope, storage, box());
    playSome(again, 6);
    const log = assembleLog(again.recordLines()!);
    expect(log.header.setup.tuning).toBe("extra-loose");
    expect(log.header.build.contentHash).toBe(contentHash(xl.content));
    expect(log.actions.length).toBe(12);
    const r = replayRunLog(noir, log, { commit: "test0001" });
    expect(r.ok && stateHash(r.state)).toBe(stateHash((again as unknown as { state: Parameters<typeof stateHash>[0] }).state));
  });
});

describe("a card's rarity", () => {
  // Regression (gameplay-client-asks.md, CardFaceView.rarity): the faces looked rarity up by card id in the page's
  // content, so under extra loose Bad Temper (uncommon there, rare as written) wore the rare mark.
  it("is the face's own, so a variant that moves it is drawn as it is", async () => {
    await assets();
    const { store } = pageStore(null, null);
    const face: CardFaceView = { card: "bad_temper" as CardFaceView["card"], name: "Bad Temper", type: "habit", rarity: "uncommon", cost: 1, symbols: [], upgraded: false, tier: 0, tierMark: { word: null, plus: 0 }, text: "", upgrade: null };
    expect(noir.content.cards[face.card]?.rarity).toBe("rare");
    expect(xl.content.cards[face.card]?.rarity).toBe("uncommon");
    const wrap = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, el));
    expect(wrap(createElement(CardFace, { face, act: 1 }))).toContain('data-rarity="uncommon"');
    expect(wrap(createElement(Card, { face, w: 200, h: 273, act: 1 } as Parameters<typeof Card>[0]))).toContain('data-rarity="uncommon"');
  });
});
