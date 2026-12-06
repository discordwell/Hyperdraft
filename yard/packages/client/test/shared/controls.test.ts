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

/** Enabled buttons' keys, with how many carry each: `data-action-key`, or under a day off's look `data-look-key`. */
function enabledKeys(markup: string, attr: "data-action-key" | "data-look-key" = "data-action-key"): Map<string, number> {
  const out = new Map<string, number>();
  for (const m of markup.matchAll(/<button([^>]*)>/g)) {
    const attrs = m[1]!;
    if (/\sdisabled(=""|\s|$)/.test(attrs)) continue;
    const k = new RegExp(`${attr}="([^"]*)"`).exec(attrs);
    if (k === null) continue;
    const key = k[1]!.replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    out.set(key, (out.get(key) ?? 0) + 1);
  }
  return out;
}

function resetUi(store: Store): void {
  for (let i = 0; i < 4; i++) store.cancel();
  store.goHub({ at: "office" });
  store.setStaging([]);
  store.setRemoval(null);
  store.askDayOff(null);
}

describe("controls", () => {
  it("give every legal key exactly one enabled control, and no other key a control", async () => {
    await initAssets(noir.content, async () => null);
    const views = new Map<string, number>();
    const problems: string[] = [];
    // Seeds 1 to 40 and 44: since tune-attrition (2026-12-05) made the cold opens harder no walk of the first 40 reaches
    // Study, and seed 44's is the first that does (found by walking seeds in order).
    for (const seed of [...Array.from({ length: 40 }, (_, i) => i + 1), 44]) {
      walkStore(seed, 400, (store, i) => {
        const obs = store.getSnapshot().obs!;
        // Every third encounter step, and every step on another screen: since days off are earned (rule 109, ruling 22,
        // 2026-12-04) a random walk reaches Study on fewer days, and every Study screen it reaches is checked.
        if (i % 3 !== 0 && obs.screen.view === "encounter") return;
        views.set(obs.screen.view, (views.get(obs.screen.view) ?? 0) + 1);
        resetUi(store);
        const legal = new Set(obs.legal.map((l) => l.key as string));
        // Each UI state's controls, rendered once (the graphics loop, 2026-12-05: a render per legal key was 8,221
        // whole-screen renders, 13 of the test's 15.6 s; a card's targets and the rest share one render each).
        const seen = new Map<string, Map<string, number>>();
        const controls = (ui: string, set: () => void): Map<string, number> => {
          let keys = seen.get(ui);
          if (keys === undefined) {
            resetUi(store);
            set();
            seen.set(ui, (keys = enabledKeys(render(store))));
          }
          return keys;
        };
        // A scry's answer is any order of any cards it shows (rules 86-87, 2026-12-06): `legal` lists a menu of them, and
        // the panel's confirm carries the answer the player built, checked by core's legalAction, not by the menu.
        const scryAnswer = (key: string) => key.startsWith("scryPlace:");
        for (const [key, n] of [...controls("rest", () => {}), ...controls("map", () => store.goHub({ at: "map" })), ...controls("file", () => store.goHub({ at: "file" }))]) {
          if (!legal.has(key) && !(scryAnswer(key) && store.currentSession()!.isLegal(key))) problems.push(`seed ${seed} step ${i}: control for ${key}, which is not legal`);
          if (n > 1) problems.push(`seed ${seed} step ${i}: ${n} controls carry ${key}`);
        }
        for (const l of obs.legal) {
          const a = l.action;
          if (scryAnswer(l.key)) continue;
          let keys: Map<string, number>;
          if (a.t === "play") {
            keys = controls(`select ${a.card}`, () => store.select(a.card));
            if (!keys.has(l.key))
              keys = controls(`aim ${a.card}`, () => {
                store.select(a.card);
                store.aim(a.card);
              });
          } else if (a.t === "endTurn") keys = controls(`stage ${a.spend.join(",")} ${a.optionalFirst}`, () => store.setStaging(a.spend, a.optionalFirst));
          else if (a.t === "removeCard") keys = controls(`remove ${a.card}`, () => store.setRemoval({ pick: a.card as CardUid }));
          // Between cases (office-and-city.md §1.1): a lead is followed from the case file (or a pin's card), a day off
          // taken at its place, the office's cot or desk in Act 1, else its building on the map.
          else if (a.t === "follow") keys = controls("file", () => store.goHub({ at: "file" }));
          // A day off's place opens its look (the owner, 2026-12-06): Rest's key rides REST; Study and the Fence are taken
          // by their first upgrade, purchase or removal, so each such key of the look rides one enabled control in it.
          else if (a.t === "offDuty" && a.what !== "rest") {
            const look = store.currentSession()!.lookDayOff(a.what)!;
            resetUi(store);
            store.askDayOff(a.what);
            const inLook = enabledKeys(render(store), "data-look-key");
            const want = look.legal.filter((x) => x.action.t === "upgrade" || x.action.t === "buyCard" || x.action.t === "buyRelic");
            for (const x of want) if ((inLook.get(x.key) ?? 0) !== 1) problems.push(`seed ${seed} step ${i}: ${inLook.get(x.key) ?? 0} enabled controls in the ${a.what} look carry ${x.key}`);
            for (const k of inLook.keys()) if (!look.legal.some((x) => x.key === k)) problems.push(`seed ${seed} step ${i}: the ${a.what} look carries ${k}, which is not legal in it`);
            continue;
          } else if (a.t === "offDuty") keys = controls(`ask ${a.what}`, () => store.askDayOff(a.what));
          else keys = controls("rest", () => {});
          // An end of turn that kills arms in two presses (SPEC §6.8); its arm button carries the key it will send.
          const n = keys.get(l.key) ?? 0;
          if (n !== 1) problems.push(`seed ${seed} step ${i} (${obs.screen.view}): ${n} enabled controls carry ${l.key}`);
        }
        resetUi(store);
      });
    }
    expect(problems.slice(0, 20)).toEqual([]);
    for (const v of ["encounter", "board", "reward", "fence", "study"]) expect(views.get(v) ?? 0, v).toBeGreaterThan(0);
    expect([...views.values()].reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(200);
    // About 90 s alone; `pnpm gfx` runs the unit tests beside four browsers drawing frames, where it took 185 s.
  }, 360_000);
});
