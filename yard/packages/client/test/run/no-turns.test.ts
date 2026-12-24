// No turn number where a player looks (screen look 1, 2026-12-04, defect 8;
// the owner, BRIEF 5.4: "I don't want a timer"): the LOG drawer printed "Turn
// 6." at every turn and "Case closed on turn 6.", and the reward receipt read
// "CLOSED ON TURN 6". Now a turn starts at a rule in the log, the receipt says
// how the case ended (closed, or passed by fighting), and the run's summary
// says how each case went. The text game for model players keeps its numbers.
// Searched as the word counter searches the screen (e2e/words.ts): every text
// of the drawers and the receipt, for a turn and a number.

import { describe, expect, it } from "vitest";
import { noir, wineCellarExample } from "@yard/content-noir";
import { narrate } from "@yard/protocol";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { DrawerKind, Store } from "../../src/shared/app/store.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { Drawers } from "../../src/run/drawers/Drawers.tsx";
import { testStore } from "../shared/store-runs.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { parseSpendPayload } from "@yard/core";

const ENTITIES: Readonly<Record<string, string>> = { "&#x27;": "'", "&quot;": '"', "&amp;": "&", "&lt;": "<", "&gt;": ">" };
/** The page's visible text, as words: tags out, style and script blocks out. */
const text = (markup: string): string =>
  markup
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&quot;|&amp;|&lt;|&gt;/g, (m) => ENTITIES[m]!)
    .replace(/\s+/g, " ");

/** A drawer as the app opens it over the screen. */
const drawer = (store: Store, kind: DrawerKind): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Drawers, { kind })));

/** A turn and its number, as e2e/words.ts reads one: "Turn 6", "on turn 6", "CLOSED ON TURN 6". */
const TURN_NUMBER = /\bturns?\s*\d+\b/i;

describe("no turn number in the drawers or on the receipt", () => {
  it("the wine cellar played to its close: the reward's receipt says how it ended, and no drawer names a turn", async () => {
    await assets();
    const actions = wineCellarExample.script.filter((st) => "act" in st).length;
    const t = testStore();
    t.store.load(exampleSession(noir, "wine-cellar", actions));
    t.clock.advance(400);
    t.store.timeline.finish();
    t.clock.advance(400);
    const snap = t.store.getSnapshot();
    expect(snap.obs?.screen.view).toBe("reward");
    expect(snap.receipt?.way).toBe("cracked");
    const reward = render(t.store);
    const receipt = reward.slice(reward.indexOf('data-region="receipt"'));
    expect(tagsWith(reward, { "data-way": "cracked" })).toHaveLength(1);
    expect(text(receipt)).toContain("CASE CLOSED");
    expect(text(reward)).not.toMatch(TURN_NUMBER);
    // The log: each of the encounter's turns starts at a rule, and no line names a turn's number.
    const log = snap.journal.flatMap((j) => j.lines);
    expect(log.some((l) => TURN_NUMBER.test(l))).toBe(false);
    expect(log).toContain("Case closed.");
    for (const k of ["log", "casebook", "deck", "relics", "help"] as const satisfies readonly DrawerKind[]) {
      const markup = drawer(t.store, k);
      expect(text(markup), k).not.toMatch(TURN_NUMBER);
      if (k === "log") expect(tagsWith(markup, { "data-log-turn": "true" }).length).toBeGreaterThan(1);
    }
  });

  it("the text game keeps its turn numbers", () => {
    const s = exampleSession(noir, "wine-cellar", 0);
    const before = s.obs();
    const end = before.legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0)!;
    const r = s.act(end.key);
    if (!r.ok) throw new Error("refused");
    const lines = narrate(r.replay.events, before, r.after);
    expect(lines.some((l) => /^Turn \d+\.$/.test(l))).toBe(true);
  });
});
