// Every legal action has one control (SPEC §16): for states sampled from
// random play across every view, each LegalAction.key is carried by exactly
// one enabled element once the UI is in the state its control needs (a card
// selected or aimed, a spend staged, the removal dialog open), and no enabled
// element ever carries a key that is not legal.

import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { CardUid } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Screen } from "../../src/shared/app/App.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import { walkStore } from "./store-runs.ts";

const frame = (() => {
  const f = frameFor({ w: 1440, h: 900 });
  if (!f.ok) throw new Error("no frame");
  return f.frame;
})();

function render(store: Store): string {
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Screen, { frame })));
}

/** Enabled buttons' keys, with how many carry each. */
function enabledKeys(markup: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const m of markup.matchAll(/<button([^>]*)>/g)) {
    const attrs = m[1]!;
    if (/\sdisabled(=""|\s|$)/.test(attrs)) continue;
    const k = /data-action-key="([^"]*)"/.exec(attrs);
    if (k === null) continue;
    const key = k[1]!.replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    out.set(key, (out.get(key) ?? 0) + 1);
  }
  return out;
}

function resetUi(store: Store): void {
  for (let i = 0; i < 4; i++) store.cancel();
  store.setStaging([]);
  store.setRemoval(null);
}

describe("controls", () => {
  it("give every legal key exactly one enabled control, and no other key a control", async () => {
    await initAssets(noir.content, async () => null);
    const views = new Map<string, number>();
    const problems: string[] = [];
    for (let seed = 1; seed <= 40; seed++) {
      walkStore(seed, 400, (store, i) => {
        if (i % 3 !== 0) return;
        const obs = store.getSnapshot().obs!;
        views.set(obs.screen.view, (views.get(obs.screen.view) ?? 0) + 1);
        resetUi(store);
        const legal = new Set(obs.legal.map((l) => l.key as string));
        for (const [key, n] of enabledKeys(render(store))) {
          if (!legal.has(key)) problems.push(`seed ${seed} step ${i}: control for ${key}, which is not legal`);
          if (n > 1) problems.push(`seed ${seed} step ${i}: ${n} controls carry ${key}`);
        }
        for (const l of obs.legal) {
          resetUi(store);
          const a = l.action;
          if (a.t === "play") {
            store.select(a.card);
            if (!enabledKeys(render(store)).has(l.key)) store.aim(a.card);
          } else if (a.t === "endTurn") store.setStaging(a.spend, a.optionalFirst);
          else if (a.t === "removeCard") store.setRemoval({ pick: a.card as CardUid });
          const markup = render(store);
          const n = enabledKeys(markup).get(l.key) ?? 0;
          // An end of turn that kills arms in two presses (SPEC §6.8): the first press is the arm button.
          const armed = a.t === "endTurn" && n === 0 && markup.includes('data-control="end-turn-arm"');
          if (n !== 1 && !armed) problems.push(`seed ${seed} step ${i} (${obs.screen.view}): ${n} enabled controls carry ${l.key}`);
        }
        resetUi(store);
      });
    }
    expect(problems.slice(0, 20)).toEqual([]);
    for (const v of ["encounter", "board", "reward", "fence", "study"]) expect(views.get(v) ?? 0, v).toBeGreaterThan(0);
    expect([...views.values()].reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(200);
  }, 120_000);
});
