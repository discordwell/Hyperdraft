// Every legal action has one control: in states of real play, each key is on exactly one enabled element once the page is
// where that control stands (a card raised, a thing picked up, a place asked for), and no element carries one that is not legal.

import { beforeAll, expect, it } from "vitest";
import type { LegalAction, Observation } from "@yard/core";
import { parseSpendPayload } from "@yard/core";
import { noir } from "@yard/content-noir";
import { stacks } from "../../e2e/displayed.ts";
import { idleOf } from "../../src/encounter/plan.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render } from "../encounter/helpers.ts";
import { frameSessions } from "./frames.ts";
import { testStore } from "./store-runs.ts";

/** Enabled buttons' keys, with how many carry each: `data-action-key`, or under a day off's look `data-look-key`. */
function enabled(markup: string, attr = "data-action-key"): Map<string, number> {
  const out = new Map<string, number>();
  for (const [, tag] of markup.matchAll(/<button([^>]*)>/g)) {
    const key = /\sdisabled(=""|\s|$)/.test(tag!) ? undefined : new RegExp(`${attr}="([^"]*)"`).exec(tag!)?.[1]!.replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    if (key !== undefined) out.set(key, 1 + (out.get(key) ?? 0));
  }
  return out;
}
/** How many controls `l` has: equal cards stand in a list once, and one of them carries its key for all. */
function carried(obs: Observation, l: LegalAction, on: (key: string) => Map<string, number>): number {
  const as = stacks(obs), alike = obs.legal.filter((x) => x.key === l.key || (as.has(l.key) && as.get(x.key) === as.get(l.key)));
  return alike.reduce((n, x) => n + (on(x.key).get(x.key) ?? 0), 0);
}
function still(store: Store): void {
  for (let i = 0; i < 4; i++) store.cancel();
  store.goHub({ at: "office" });
  store.setStaging([]);
  store.setRemoval(null);
  store.askDayOff(null);
}
/** How often each kind of screen is asked: a fight once for each case, its between-screens a few times. */
const OFTEN: Readonly<Record<string, number>> = { board: 4, reward: 3, fence: 2, study: 2 };

beforeAll(assets);

it("every legal key has exactly one enabled control, and no other key has any", () => {
  const seen = new Map<string, number>(), problems: string[] = [];
  let looks = 0;
  for (const { frame, obs: { screen: was } } of frameSessions()) {
    const kind = was.view === "encounter" ? was.case.id : was.view;
    if ((seen.get(kind) ?? 0) >= (OFTEN[kind] ?? 1)) continue;
    seen.set(kind, 1 + (seen.get(kind) ?? 0));
    const { store, clock } = testStore();
    store.load(saveSession(noir, structuredClone(frame.save)));
    clock.advance(400);
    store.timeline.finish();
    clock.advance(400);
    const session = store.currentSession()!, obs = store.getSnapshot().obs!, { screen } = obs;
    const wrong = (what: string) => problems.push(`${frame.id} (${screen.view}): ${what}`);
    const drawn = new Map<string, Map<string, number>>();
    const controls = (name: string, set: () => void = () => {}): Map<string, number> => {
      if (!drawn.has(name)) {
        still(store);
        set();
        drawn.set(name, enabled(render(store)));
      }
      return drawn.get(name)!;
    };
    const picked = (key: LegalAction["key"]) => controls(`pick up ${key}`, () => store.pickUp(key));
    const raised = (card: number | null) => (card === null ? controls("rest") : controls(`raise ${card}`, () => store.select(card as never)));
    // A scry's answer is any order of the cards it shows: the page's own is checked by the rules, not by the list of legal keys.
    const legal = new Set<string>(obs.legal.map((l) => l.key)), scry = (key: string) => key.startsWith("scryPlace:");
    for (const [key, n] of [...controls("rest"), ...controls("map", () => store.goHub({ at: "map" })), ...controls("file", () => store.goHub({ at: "file" }))]) {
      if (!legal.has(key) && !(scry(key) && session.isLegal(key as never))) wrong(`a control for ${key}, which is not legal`);
      if (n > 1) wrong(`${n} controls carry ${key}`);
    }
    const idle = screen.view === "encounter" ? idleOf({ plan: session.plan([], false)!, staged: false }) : new Set<number>();
    /** A man whose move comes to nothing as the turn stands has no slot for this turn: the card would be spent for nothing. */
    const stopsNothing = (uid: number) => screen.view === "encounter" && idle.has(uid) && screen.enemies.some((e) => e.uid === uid && e.answer !== undefined && (e.answer.symbol === null || e.answer.does === undefined));
    for (const l of obs.legal) {
      const a = l.action;
      const one = (n: number) => n !== 1 && wrong(`${n} enabled controls carry ${l.key}`);
      const own = (on: Map<string, number>) => one(on.get(l.key) ?? 0);
      if (scry(l.key)) continue;
      if (a.t === "play") own(raised(a.card).has(l.key) ? raised(a.card) : controls(`aim ${a.card}`, () => (store.select(a.card), store.aim(a.card))));
      else if (a.t === "answer") {
        if (a.ahead === true || !stopsNothing(a.enemy)) own(raised(a.card));
        else if (raised(a.card).has(l.key)) wrong(`a slot for ${l.key}, which stops nothing`);
      } else if (a.t === "endTurn") {
        const { spend, optionalFirst } = parseSpendPayload(a.payload)!;
        // A player at the keys of a text game says it with the end of the turn; the page has the step marked (first-step.test.ts).
        if (!optionalFirst) own(controls(`stage ${spend.join(",")}`, () => store.setStaging(spend)));
      } else if (screen.view === "study" && a.t !== "finishStudy") one(carried(obs, l, picked as never));
      else if (a.t === "buyCard" || a.t === "buyRelic") {
        // Regression (a run by hand, 2026-12-22): a stray press at the shop bought, and took the day and a day off with it.
        if (controls("rest").has(l.key)) wrong(`one press on the counter sends ${l.key}`);
        own(picked(l.key));
      } else if (screen.view === "board" && (screen.door?.key === l.key || screen.informant?.words.some((w) => w.key === l.key) === true)) own(picked(l.key));
      else if (a.t === "removeCard") own(controls(`take out ${a.card}`, () => store.setRemoval({ pick: a.card as never })));
      else if (a.t === "follow") own(controls("file"));
      else if (a.t === "offDuty" && a.what === "rest") own(controls("rest?", () => store.askDayOff("rest")));
      else if (a.t === "offDuty") {
        // Study and the shop are looked at first (the owner, 2026-12-06), and the first thing done there takes the day off. Its page is
        // the study's and the shop's own, asked above: two looks at each are enough here.
        if (looks++ > 3) continue;
        const look = session.lookDayOff(a.what as "fence" | "study")!, keys = "data-look-key";
        still(store);
        store.askDayOff(a.what);
        const rest = enabled(render(store), keys), on = new Map<string, Map<string, number>>();
        const want = look.legal.filter((x) => ["upgrade", "buyCard", "buyRelic"].includes(x.action.t));
        for (const x of want) {
          if (rest.has(x.key)) wrong(`one press in the ${a.what} look sends ${x.key}`);
          store.pickUp(x.key);
          on.set(x.key, enabled(render(store), keys));
        }
        for (const x of want) if (carried(look, x, (k) => on.get(k)!) !== 1) wrong(`not one control in the ${a.what} look carries ${x.key}, or a card equal to it`);
        for (const k of [rest, ...on.values()].flatMap((m) => [...m.keys()])) if (!look.legal.some((x) => x.key === k)) wrong(`the ${a.what} look carries ${k}, which is not legal in it`);
      } else own(controls("rest"));
    }
  }
  expect(problems.slice(0, 20)).toEqual([]);
  expect([...seen.keys()]).toEqual(expect.arrayContaining(["board", "reward", "fence", "study"]));
  expect(seen.size).toBeGreaterThan(15);
});
