// The won run's ending (R9; story v2 K7): from the blow that wins the run, it plays through the cutscene player, as the
// seams do, before the account. Each picture full width, each line beside its speaker's face (VOICE.md rule 1: Augie's
// court line by his bust, Ida's and Dot's on the doorstep by theirs), the Ledger's front page set on its painting; a
// press or the hold goes on and Esc ends it on the account. Before K7 the summary screen played its own panels: the
// lines quoted under the picture with the name in capitals and no face beside any of them.

import { describe, expect, it } from "vitest";
import { NO_DEALS, legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { endingState } from "../../src/shared/hooks/fixtures.ts";
import type { ClientProfile } from "../../src/shared/session/profile.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, frameAt, renderWithCutscene, tagsWith } from "../encounter/helpers.ts";

const plain = (markup: string): string => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");

/** What the page shows at 1024 wide, as App lays it: the screen, and the cutscene over it when one plays. */
const shown = (store: Store): string => renderWithCutscene(store, frameAt(1024, 768));

/** Each spoken line's speaker (`data-speech`) and the face drawn beside it, in order. */
function said(markup: string): { readonly who: string; readonly face: string | null; readonly line: string }[] {
  return [...markup.matchAll(/<div class="cutscene-said" data-speech="([^"]+)">(.*?)<\/div>/g)].map((m) => ({
    who: m[1]!,
    face: /<span class="cutscene-face".*?data-asset="([^"]+)"/.exec(m[2]!)?.[1] ?? null,
    line: plain(m[2]!).trim(),
  }));
}

/** A store on the last boss case one blow from won, the blow pressed as a player presses it: the step that wins the run. */
function wonStore(profile: ClientProfile = NEW_CLIENT_PROFILE): Store {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  const state = endingState(noir, 30);
  store.load(new Session(noir, state, { mode: "fixture", store: null, profile }));
  const blow = legalActions(noir, state).find((l) => {
    const r = step(noir, structuredClone(state), l.action);
    return r.ok && r.state.screen.screen === "over";
  });
  expect(blow, "a blow that wins the run").toBeDefined();
  clock.advance(1000);
  expect(store.press(blow!.key)).toBeNull();
  clock.advance(1000);
  store.timeline.finish();
  expect(store.getSnapshot().obs!.screen).toMatchObject({ view: "over", result: "won" });
  return store;
}

describe("the won run's ending", () => {
  it("plays through the cutscene player, each line beside its speaker's face", async () => {
    await assets();
    const store = wonStore();
    const screen = store.getSnapshot().obs!.screen;
    const ending = screen.view === "over" ? screen.ending : [];
    expect(ending.map((p) => p.panel).slice(0, 3)).toEqual(["panel.ledger", "panel.end.court", "panel.doorstep_home"]);
    // The step that wins the run opens its ending from the first picture; each press goes to the next.
    for (const [n, p] of ending.entries()) {
      expect(store.getSnapshot().cutscene, p.panel).toMatchObject({ id: "ending", at: n });
      const markup = shown(store);
      expect(tagsWith(markup, { "data-cutscene": "ending", "data-panel": String(n), "data-panel-id": p.panel }), p.panel).toHaveLength(1);
      // Every line on the picture stands beside a face, and nobody is announced: no quote marks, no name in capitals.
      const lines = said(markup);
      expect(lines.map((l) => l.line), p.panel).toEqual(p.lines.map((l) => l.says));
      for (const l of lines) expect(l.face, `${p.panel}: ${l.line}`).not.toBeNull();
      for (const l of p.lines) expect(plain(markup), p.panel).not.toContain(l.name.toUpperCase());
      expect(markup, p.panel).not.toContain("“");
      store.advanceCutscene();
    }
    expect(store.getSnapshot().cutscene).toBeNull();
    expect(tagsWith(shown(store), { "data-region": "account" })).toHaveLength(1);
    // The court: Augie's narration by his own bust. The doorstep: Ida asks by hers, Dot answers by hers.
    store.showEnding(1);
    expect(said(shown(store))).toEqual([{ who: "augie", face: "bust/augie", line: "I swore to what I'd witnessed, and the court threw out every debt in his books." }]);
    store.showEnding(2);
    expect(said(shown(store))).toEqual([
      { who: "Ida Pruitt", face: "bust/ida", line: "What's it say?" },
      { who: "Dot Pruitt", face: "bust/dot", line: "Nothing now, Ma." },
    ]);
    // The Ledger's front page in the ending's words, set on its painting's bands.
    store.showEnding(0);
    const ledger = shown(store);
    expect(tagsWith(ledger, { "data-set-words": "panel/ledger@ending" })).toHaveLength(1);
    expect(plain(ledger)).toContain("THE HARROW LEDGER ASHWORTH TRUST CLOSES ITS DOORS ALDERMAN ASHWORTH MISSING");
  });

  it("goes on at a press, and Esc ends it on the account; the graphics loop's hook shows any picture", async () => {
    await assets();
    const store = wonStore();
    expect(store.getSnapshot().cutscene).toMatchObject({ id: "ending", at: 0 });
    store.advanceCutscene();
    expect(store.getSnapshot().cutscene).toMatchObject({ id: "ending", at: 1 });
    expect(tagsWith(shown(store), { "data-region": "account" })).toHaveLength(1);
    // Esc ends it (App's keys: advanceCutscene(true)).
    store.advanceCutscene(true);
    expect(store.getSnapshot().cutscene).toBeNull();
    const account = shown(store);
    expect(tagsWith(account, { "data-region": "account" })).toHaveLength(1);
    expect(tagsWith(account, { "data-cutscene": "ending" })).toHaveLength(0);
    expect(plain(account)).toContain("You won.");
    // After the last picture, the account too.
    const n = store.getSnapshot().obs!.screen.view === "over" ? (store.getSnapshot().obs!.screen as { ending: readonly unknown[] }).ending.length : 0;
    store.showEnding(n - 1);
    store.advanceCutscene();
    expect(store.getSnapshot().cutscene).toBeNull();
  });
});

// Regression (a player's first win, 2026-12-24): after a win on Regular, REGULAR again was the lit press, and eight dark shapes
// stood beside HARD with nothing that said what they were but a tooltip.
describe("the way on after a win on Regular", () => {
  const rows = (store: Store): readonly { readonly of: string; readonly lit: boolean }[] =>
    tagsWith(shown(store), { "data-move-on": "again" }).map((t) => ({ of: /data-control="(\w+)"/.exec(t)![1]!, lit: /data-first/.test(t) }));

  it("lights HARD till he has won there, and says how many tell it another way; both are one press", async () => {
    await assets();
    const store = wonStore();
    store.advanceCutscene(true);
    expect(rows(store)).toEqual([{ of: "hard", lit: true }, { of: "regular", lit: false }]);
    const outlines = tagsWith(shown(store), { "data-seen": "false" }).length;
    expect(outlines).toBe(8);
    expect(plain(shown(store))).toContain("Win, and these eight each tell it another way.");
  });

  it("keeps REGULAR lit for one who has won on Hard, with nothing said", async () => {
    await assets();
    const store = wonStore({ ...NEW_CLIENT_PROFILE, deals: { ...NO_DEALS, open: true } });
    store.advanceCutscene(true);
    expect(rows(store)).toEqual([{ of: "regular", lit: true }, { of: "hard", lit: false }]);
    expect(plain(shown(store))).not.toContain("another way");
  });
});
