// No forced day offers one choice (WORDS.md rule 8). On a day rule 120 (the act's last free day with the midpoint open) or rule
// 132 (Hard's first elite by its day) forces a lead, every card in the file and on the map reads as on any day; the forced one,
// ringed, has the one FOLLOW, every other says which has to be followed, and the office's door goes out to that case.

import { beforeAll, expect, it } from "vitest";
import type { ActNo, GameState, LeadId } from "@yard/core";
import { dealtAct, firstEliteBy, lastFreeDay } from "@yard/core";
import { noir } from "@yard/content-noir";
import { dayWayOn } from "../../src/run/hub/way-on.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { morning, shown } from "../shared/stands.ts";

const { content } = noir;
beforeAll(assets);

/** A morning `before` days before the one on which `rule` forces a lead, with two more of the act's leads open beside it. */
function forcedDay(act: ActNo, rule: 120 | 132, before = 0): { readonly state: GameState; readonly forced: LeadId; readonly leads: readonly LeadId[] } {
  let leads: readonly LeadId[] = [];
  const state = morning((run) => {
    Object.assign(run, { act, day: 1 });
    const def = content.acts[act - 1]!, due = rule === 120 ? lastFreeDay(noir, run) : firstEliteBy(noir, run), dealt = dealtAct(def, run);
    const forced = rule === 120 ? dealt.midpoint : dealt.elites[0]!;
    leads = [forced, ...def.pool.filter((l) => l !== forced).slice(0, 2)];
    const day = due - before;
    Object.assign(run, { day, leads: leads.map((lead) => ({ lead, lastDay: lead === forced ? due : day + 1, soured: false })), offered: [...leads], actLog: { ...run.actLog, followed: 2, lastOffDuty: 0 } });
  }, rule === 132 ? "hard" : "regular");
  return { state, forced: leads[0]!, leads };
}
const on = (state: GameState): Store => shown(state).store;
const way = (store: Store) => dayWayOn(store.getSnapshot().obs!, content);
/** The page's markup from the element with this attribute on; "" where none has it. */
const from = (markup: string, attr: string): string => (markup.includes(attr) ? markup.slice(markup.lastIndexOf("<", markup.indexOf(attr))) : "");
const pageAt = (store: Store, hub: Parameters<Store["goHub"]>[0]): string => { store.goHub(hub); return render(store); };
const count = (markup: string, what: string): number => markup.split(what).length - 1;
/** The office's door, lit, opens this lead's card, which has the FOLLOW. Regression (a stranger on a phone, 2026-12-28): one press on the door, to learn what its sign was, began the case. */
const doorTo = (store: Store, lead: LeadId): void => {
  const office = pageAt(store, { at: "office" }), to = way(store), { target } = content.leads[lead]!;
  if (to?.to !== "case") throw new Error("no case to go to");
  const door = tagsWith(office, { "data-control": "way-card" });
  expect([to.lead, door.length, door[0]!.includes("hot-lit"), door[0]!.includes("disabled"), tagsWith(office, { "data-action-key": to.key }).length]).toEqual([lead, 1, true, false, 0]);
  expect(from(office, `data-way-on="${lead}"`)).not.toBe("");
  expect(office.replace(/&#x27;/g, "'")).toContain(`>${content.cases[target.kind === "case" ? target.case : target.routes[0]!.case]!.name}</span>`);
};

it.each([[1, 120], [2, 120], [3, 120], [1, 132], [2, 132]] as const)("act %i, rule %i: the forced lead says so days before, and on its day has the one FOLLOW in the file and on the map, and the office's door", (act, rule) => {
  // Regression (a player's log, 2026-12-22): a day of study two days before such a day cost him a lead he had been promised,
  // "and nothing on the way said so": the pin of the lead that has to be followed wore the same sign as every other.
  for (const before of [2, 0]) {
    const { state, forced } = forcedDay(act, rule, before), store = on(state), due = String(state.run.day + before), map = pageAt(store, { at: "map" });
    expect([...map.matchAll(/data-by-day="(\d+)" data-must-by="true"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]])).toEqual([[due, due]]);
    expect(from(map, `data-pin-tag="${forced}"`)).toContain("data-must-by");
  }
  const { state, forced, leads } = forcedDay(act, rule), store = on(state), { screen } = store.getSnapshot().obs!;
  expect(screen).toMatchObject({ view: "board", mustFollow: { lead: forced, rule } });
  const file = from(pageAt(store, { at: "file" }), 'data-region="case-file"');
  expect([count(file, "data-lead-days="), count(file, 'data-region="lead-facts"'), count(file, "data-action-key="), count(file, 'disabled=""')]).toEqual([leads.length, leads.length, 1, 0]);
  for (const lead of leads) {
    // Regression (a player's run, 2026-12-22): "Why a lead had no FOLLOW button" was asked of the page and not answered.
    const card = from(file, `data-lead-id="${lead}"`).split("</article>")[0]!, its = lead === forced;
    expect([card.split(">")[0]!.includes('data-must="true"'), card.includes(">FOLLOW<"), card.includes('data-shut="true"')], lead).toEqual([its, its, !its]);
    const map = pageAt(store, { at: "map", lead }), pop = from(map, `data-lead-pop="${lead}"`);
    expect([pop.includes(`data-lead-id="${lead}"`), pop.includes(">FOLLOW<"), pop.includes('disabled=""'), count(map, "data-action-key=")], lead).toEqual([true, its, false, its ? 1 : 0]);
  }
  doorTo(store, forced);
});

it("a day with one lead and nothing else to do: its FOLLOW, and the office's door into its case", () => {
  const lead = content.acts[1]!.pool.find((l) => content.leads[l]!.target.kind === "case")!;
  const store = on(morning({ act: 2, day: 2, leads: [{ lead, lastDay: 6, soured: false }], offered: [lead] }));
  const file = from(pageAt(store, { at: "file" }), 'data-region="case-file"');
  expect([count(file, ">FOLLOW<"), count(file, "data-action-key=")]).toEqual([1, 1]);
  doorTo(store, lead);
});

// Regression (a player's log, 2026-12-23): with nothing open and no day off left the map was a picture no press did anything on.
it("a day with nothing but the beat to walk: the map carries it at the office, and no day off", () => {
  const store = on(morning({ day: 6, leads: [], offDutyLeft: 0 })), to = way(store), map = pageAt(store, { at: "map" });
  if (to?.to !== "walk") throw new Error("something else to do");
  expect([tagsWith(map, { "data-action-key": to.key }).length, count(map, "data-ask-off=")]).toEqual([1, 0]);
});

it("a day with a choice keeps FOLLOW on every lead, and the office's door goes out to the map", () => {
  const { state, leads } = forcedDay(2, 120, 2), store = on(state), file = from(pageAt(store, { at: "file" }), 'data-region="case-file"');
  expect([way(store), count(file, ">FOLLOW<"), count(file, 'disabled=""'), count(pageAt(store, { at: "office" }), "data-way-on")]).toEqual([null, leads.length, 0, 0]);
});
