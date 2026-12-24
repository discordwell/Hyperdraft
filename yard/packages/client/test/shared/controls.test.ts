// Every legal action has one control (SPEC §16): for every state real play
// recorded (the gameplay loop's frames) across every view, each LegalAction.key is carried by exactly
// one enabled element once the UI is in the state its control needs (a card
// selected or aimed, a spend staged, the removal dialog open), and no enabled
// element ever carries a key that is not legal.

import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { CardUid, Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Screen } from "../../src/shared/app/App.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import { stacks } from "../../e2e/displayed.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { frameSessions } from "./frames.ts";
import { testStore } from "./store-runs.ts";
import { parseSpendPayload } from "@yard/core";
import { BETWEEN, FIGHT } from "../../src/shared/app/parts.ts";
import { idleOf } from "../../src/encounter/plan.ts";

await Promise.all([BETWEEN.load(), FIGHT.load()]);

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

/** The keys one button carries for `l`: those of the cards equal to its card; of another action, its own. */
function alike(obs: Observation, l: Observation["legal"][number]): readonly Observation["legal"][number]["key"][] {
  const as = stacks(obs);
  return obs.legal.flatMap((x) => (x.key === l.key || (as.has(l.key) && as.get(x.key) === as.get(l.key)) ? [x.key] : []));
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
    // Every state real play recorded (loops/frames.jsonl: every view, each screen between fights on an early, a middle and
    // a late day, the fights' every case and beat).
    for (const { frame } of frameSessions()) {
      const seed = frame.id;
      const { store, clock } = testStore();
      store.load(saveSession(noir, structuredClone(frame.save)));
      clock.advance(400);
      store.timeline.finish();
      clock.advance(400);
      {
        const obs = store.getSnapshot().obs!;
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
        const plan = obs.screen.view === "encounter" ? store.currentSession()!.plan([], false) : null;
        const idle = plan === null ? new Set<number>() : idleOf({ plan, staged: false });
        const stopsNothing = (uid: number): boolean => obs.screen.view === "encounter" && idle.has(uid) && obs.screen.enemies.some((e) => e.uid === uid && e.answer !== undefined && (e.answer.symbol === null || e.answer.does === undefined));
        for (const [key, n] of [...controls("rest", () => {}), ...controls("map", () => store.goHub({ at: "map" })), ...controls("file", () => store.goHub({ at: "file" }))]) {
          if (!legal.has(key) && !(scryAnswer(key) && store.currentSession()!.isLegal(key))) problems.push(`${seed}: control for ${key}, which is not legal`);
          if (n > 1) problems.push(`${seed}: ${n} controls carry ${key}`);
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
          }
          // A man whose move comes to nothing as the turn stands has no slot (encounter/answer.ts `answerFor`): the rules
          // would take the card, and it would be spent for nothing. The Other Mr. Sloane plays the next cards of a draw pile
          // that is empty. The rest of what he takes stays with the slot of the turn after.
          else if (a.t === "answer" && a.ahead !== true && stopsNothing(a.enemy)) {
            if (controls(a.card === null ? "rest" : `select ${a.card}`, () => (a.card === null ? undefined : store.select(a.card))).has(l.key)) problems.push(`${seed}: a slot for ${l.key}, which stops nothing`);
            continue;
          }
          // The slot at the end of his row takes a raised card, or his price.
          else if (a.t === "answer") keys = controls(a.card === null ? "rest" : `select ${a.card}`, () => (a.card === null ? undefined : store.select(a.card)));
          else if (a.t === "endTurn") {
            const sp = parseSpendPayload(a.payload)!;
            // A player at the keys of a text game says it with the end of the turn; the page has the step marked (first-step.test.ts).
            if (sp.optionalFirst) continue;
            keys = controls(`stage ${sp.spend.join(",")}`, () => store.setStaging(sp.spend));
          }
          else if (obs.screen.view === "study" && a.t !== "finishStudy") {
            // Equal cards stand in a list once: one of them carries its key for all.
            const n = alike(obs, l).reduce((n, k) => n + (controls(`pick up ${k}`, () => store.pickUp(k)).get(k) ?? 0), 0);
            if (n !== 1) problems.push(`${seed} (study): ${n} enabled controls carry ${l.key} or that of a card equal to it`);
            continue;
          }
          // Regression (a run by hand, 2026-12-22: a stray press at the shop bought, and took the day and a day off with it):
          // nothing on the counter buys at the first press.
          else if (a.t === "buyCard" || a.t === "buyRelic") {
            if (controls("rest", () => {}).has(l.key)) problems.push(`${seed}: one press on the counter sends ${l.key}`);
            keys = controls(`pick up ${l.key}`, () => store.pickUp(l.key));
          }
          // What somebody at the office door has is opened by his tag, and the press that buys it is on it.
          else if (obs.screen.view === "board" && obs.screen.door?.key === l.key) keys = controls(`pick up ${l.key}`, () => store.pickUp(l.key));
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
            // At the desk and the counter a thing is picked up first, and the look's key is on the press that upgrades or buys it.
            for (const x of want) {
              if (inLook.has(x.key)) problems.push(`${seed}: one press in the ${a.what} look sends ${x.key}`);
              store.pickUp(x.key);
              for (const [k, n] of enabledKeys(render(store), "data-look-key")) inLook.set(k, n);
            }
            store.pickUp(null);
            for (const x of want) {
              const n = alike(look, x).reduce((n, k) => n + (inLook.get(k) ?? 0), 0);
              if (n !== 1) problems.push(`${seed}: ${n} enabled controls in the ${a.what} look carry ${x.key}, or that of a card equal to it`);
            }
            for (const k of inLook.keys()) if (!look.legal.some((x) => x.key === k)) problems.push(`${seed}: the ${a.what} look carries ${k}, which is not legal in it`);
            continue;
          } else if (a.t === "offDuty") keys = controls(`ask ${a.what}`, () => store.askDayOff(a.what));
          else keys = controls("rest", () => {});
          // An end of turn that kills arms in two presses (SPEC §6.8); its arm button carries the key it will send.
          const n = keys.get(l.key) ?? 0;
          if (n !== 1) problems.push(`${seed} (${obs.screen.view}): ${n} enabled controls carry ${l.key}`);
        }
        resetUi(store);
      }
    }
    expect(problems.slice(0, 20)).toEqual([]);
    for (const v of ["encounter", "board", "reward", "fence", "study"]) expect(views.get(v) ?? 0, v).toBeGreaterThan(0);
  });
});
