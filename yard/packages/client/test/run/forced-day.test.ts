// No forced day offers one choice (WORDS.md rule 8; Her Mark 4c, item 4, the split's ruling 24). On a day rule 120 (the
// act's last free day with the midpoint open) or rule 132 (Hard's first elite by its day) forces a lead, the case file
// and the map drew every lead's card with FOLLOW and all but one disabled: a chooser with one choice, and controls that
// could not be pressed. Now every card reads as on any day (its days, its pay, its speech): the forced one, ringed,
// carries the one FOLLOW, on the map and in the file alike, and every other says which lead has to be followed. The
// office's door takes the day on into the forced case, its name under it, and holds no key while the file is open.
// Rendered to markup in Node for each act's midpoint day and Hard's elite day.

import { describe, expect, it } from "vitest";
import type { ActNo, Difficulty, GameState, LeadId } from "@yard/core";
import { contentHash, dealtAct, firstEliteBy, initialRun, lastFreeDay, nobodyCalls, SCHEMA, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import type { WayOn } from "../../src/run/hub/way-on.ts";
import { dayWayOn } from "../../src/run/hub/way-on.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

const content = noir.content;

/** A board in `act` on the day `rule` forces `forced` (`before` days earlier), with two of the act's pool leads open beside it. */
function forcedDay(act: ActNo, rule: 120 | 132, before = 0): { readonly store: Store; readonly forced: LeadId; readonly leads: readonly LeadId[] } {
  const def = content.acts[act - 1]!;
  const difficulty: Difficulty = rule === 132 ? "hard" : "regular";
  const run = initialRun(noir, { seed: seed(7), difficulty, forced: {}, hp: content.economy.maxHp, gold: 0, relics: [], flags: [] });
  run.act = act;
  run.day = 1;
  const due = rule === 120 ? lastFreeDay(noir, run) : firstEliteBy(noir, run);
  run.day = due - before;
  // The run's own midpoint and elites: an act with several deals each run one (core run/deal.ts).
  const dealt = dealtAct(def, run);
  const forced = rule === 120 ? dealt.midpoint : dealt.elites[0]!;
  const others = def.pool.filter((l) => l !== forced).slice(0, 2);
  const leads = [forced, ...others];
  run.leads = leads.map((lead) => ({ lead, lastDay: lead === forced ? due : run.day + 1, soured: false }));
  run.offered = [...leads];
  nobodyCalls(noir, run);
  run.actLog = { ...run.actLog, followed: 2, lastOffDuty: 0 };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "board" } };
  const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(saveSession(noir, state));
  return { store, forced, leads };
}

/** The markup from the element that carries `attr` to its end, as far as the next element named `end`'s close. */
const from = (markup: string, attr: string): string => {
  const at = markup.indexOf(attr);
  return at < 0 ? "" : markup.slice(markup.lastIndexOf("<", at));
};

/** The key the day's one way on sends. */
const wayKey = (way: WayOn | null): string => (way === null || way.to === "own" ? "" : way.key);

const DAYS: readonly { readonly act: ActNo; readonly rule: 120 | 132 }[] = [
  { act: 1, rule: 120 },
  { act: 2, rule: 120 },
  { act: 3, rule: 120 },
  { act: 1, rule: 132 },
  { act: 2, rule: 132 },
];

// Regression (a player's log, 2026-12-22): a day of study two days before such a day cost him a lead he had been promised,
// "and nothing on the way said so": the pin of the lead that has to be followed wore the same dots as every other.
describe("a day that will be forced", () => {
  for (const { act, rule } of DAYS)
    it(`act ${act}, rule ${rule}: is on the pin of the lead that forces it, in days before and on the day`, async () => {
      await assets();
      for (const before of [2, 0]) {
        const { store, forced } = forcedDay(act, rule, before);
        const day = store.getSnapshot().obs!.run.day;
        store.goHub({ at: "map" });
        const map = render(store);
        const said = [...map.matchAll(/data-by-day="(\d+)"[^>]*>([^<]*)</g)].map((m) => [Number(m[1]), m[2]]);
        expect(said).toEqual([[day + before, before === 0 ? "TODAY" : `BY DAY ${day + before}`]]);
        expect(from(map, `data-pin-tag="${forced}"`).indexOf("data-by-day")).toBeGreaterThan(0);
      }
    });
});

describe("a forced day offers no chooser with one choice", () => {
  for (const { act, rule } of DAYS) {
    it(`act ${act}, rule ${rule}: every lead readable, FOLLOW on the forced one's card alone, the others saying why, the office's door into the forced case`, async () => {
      await assets();
      const { store, forced, leads } = forcedDay(act, rule);
      const obs = store.getSnapshot().obs!;
      expect(obs.screen.view === "board" ? obs.screen.mustFollow : null).toEqual({ lead: forced, rule });
      const way = dayWayOn(obs, content);
      expect(way?.to).toBe("case");

      // The case file: each lead's card with its days and pay, the forced one ringed, with the one FOLLOW; none disabled.
      // Regression (a player's run, 2026-12-22): "Why a lead had no FOLLOW button" was asked of the page and not answered.
      store.goHub({ at: "file" });
      const file = from(render(store), 'data-region="case-file"');
      expect(file).not.toBe("");
      for (const lead of leads) {
        const card = tagsWith(file, { "data-lead-id": lead });
        expect(card, lead).toHaveLength(1);
        expect(card[0]!.includes('data-must="true"'), `${lead} ringed`).toBe(lead === forced);
      }
      expect(tagsWith(file, { "data-region": "lead-facts" })).toHaveLength(leads.length);
      expect(file.match(/data-lead-days="/g) ?? []).toHaveLength(leads.length);
      expect(file).not.toContain('disabled=""');
      for (const lead of leads) {
        const card = from(file, `data-lead-id="${lead}"`).split("</article>")[0]!;
        expect([card.includes(">FOLLOW<"), card.includes('data-shut="true"')], lead).toEqual([lead === forced, lead !== forced]);
      }
      expect(tagsWith(file, { "data-action-key": wayKey(way) })).toHaveLength(1);
      expect(file.match(/data-action-key=/g) ?? []).toHaveLength(1);
      // While the file is open the office's door under it holds no key: one control carries it.
      expect(render(store).match(new RegExp(`data-action-key="${wayKey(way).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`, "g")) ?? []).toHaveLength(1);

      // The map, each lead's card turned up at its pin: readable, and only the forced one's carries FOLLOW.
      for (const lead of leads) {
        store.goHub({ at: "map", lead });
        const map = render(store);
        const pop = from(map, `data-lead-pop="${lead}"`);
        expect(pop, lead).not.toBe("");
        expect(pop).toContain(`data-lead-id="${lead}"`);
        expect(pop.includes(">FOLLOW<"), `FOLLOW on ${lead}`).toBe(lead === forced);
        expect(pop).not.toContain('disabled=""');
        expect(map.match(/data-action-key=/g) ?? [], `the map on ${lead}`).toHaveLength(lead === forced ? 1 : 0);
      }

      // The office: its door, lit, carries the forced lead's one way on under its case's name; nothing else sends it.
      store.goHub({ at: "office" });
      const office = render(store);
      const keyed = tagsWith(office, { "data-action-key": wayKey(way) });
      expect(keyed).toHaveLength(1);
      expect(keyed[0]).toContain("hot-lit");
      expect(keyed[0]).not.toContain("disabled");
      expect(from(office, `data-way-on="${forced}"`)).not.toBe("");
      const name = way!.to === "case" ? way!.name : "";
      const def = content.leads[forced]!;
      const target = def.target.kind === "case" ? def.target.case : def.target.routes[0]!.case;
      expect(name).toBe(content.cases[target]!.name);
      expect(office.replace(/&#x27;/g, "'")).toContain(`>${name}</span>`);
      // The day's only other door is the wall map's look; walking the beat's note («No leads today») is not this door's.
      expect(office).not.toContain("data-walk-door");
      // The office marks the day, so its first note («Press the map to go out.») waits for a day the map goes out.
      expect(office).toContain('data-way-on-day="case"');
    });
  }

  // The same class with no rule forcing it (screen's note for the maintainer, built by the integrator): a board with one
  // lead and no day off open (day 2 after a cold open: no day off until a lead is followed) has one way on, and the
  // door takes it as the lead's own card does.
  it("a day whose one lead is its only way on: its FOLLOW, and the office's door into its case", async () => {
    await assets();
    const run = initialRun(noir, { seed: seed(7), difficulty: "regular", forced: {}, hp: content.economy.maxHp, gold: 0, relics: [], flags: [] });
    run.act = 2;
    run.day = 2;
    const lone = content.acts[1]!.pool.find((l) => content.leads[l]!.target.kind === "case")!;
    run.leads = [{ lead: lone, lastDay: 6, soured: false }];
    run.offered = [lone];
    nobodyCalls(noir, run);
    run.actLog = { ...run.actLog, followed: 0, lastOffDuty: 0 };
    nobodyCalls(noir, run);
    const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
    store.setSettings({ speed: "instant" });
    store.load(saveSession(noir, { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "board" } }));
    const obs = store.getSnapshot().obs!;
    expect(obs.screen.view === "board" ? obs.screen.mustFollow : "x").toBeNull();
    expect(obs.legal.filter((l) => l.action.t === "follow" || l.action.t === "offDuty" || l.action.t === "walkBeat")).toHaveLength(1);
    const way = dayWayOn(obs, content);
    expect(way).toMatchObject({ to: "case", lead: lone });
    store.goHub({ at: "file" });
    const file = from(render(store), 'data-region="case-file"');
    expect(tagsWith(file, { "data-lead-id": lone })).toHaveLength(1);
    expect(file.match(/>FOLLOW</g) ?? []).toHaveLength(1);
    expect(file.match(/data-action-key=/g) ?? []).toHaveLength(1);
    store.goHub({ at: "office" });
    const office = render(store);
    const keyed = tagsWith(office, { "data-action-key": wayKey(way) });
    expect(keyed).toHaveLength(1);
    expect(keyed[0]).toContain("hot-lit");
    expect(from(office, `data-way-on="${lone}"`)).not.toBe("");
  });

  // Regression (a player's log, 2026-12-23): with nothing open and no day off left the map was a picture no press did anything on.
  it("a day with nothing but the beat to walk: the map carries it at the office, and no day off", async () => {
    await assets();
    const run = initialRun(noir, { seed: seed(7), difficulty: "regular", forced: {}, hp: content.economy.maxHp, gold: 0, relics: [], flags: [] });
    run.day = 6;
    run.leads = [];
    run.offDutyLeft = 0;
    nobodyCalls(noir, run);
    const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
    store.setSettings({ speed: "instant" });
    store.load(saveSession(noir, { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "board" } }));
    const way = dayWayOn(store.getSnapshot().obs!, content);
    expect(way?.to).toBe("walk");
    store.goHub({ at: "map" });
    const map = render(store);
    expect(tagsWith(map, { "data-action-key": wayKey(way) })).toHaveLength(1);
    expect(map).not.toContain("data-ask-off=");
  });

  it("keeps FOLLOW on every lead on a day with a choice, and the door going out to the map", async () => {
    await assets();
    // Two days before the midpoint's last free day nothing is forced.
    const { store, leads } = forcedDay(2, 120, 2);
    const obs = store.getSnapshot().obs!;
    expect(obs.screen.view === "board" ? obs.screen.mustFollow : "x").toBeNull();
    expect(dayWayOn(obs, content)).toBeNull();
    store.goHub({ at: "file" });
    const file = from(render(store), 'data-region="case-file"');
    expect(file.match(/>FOLLOW</g) ?? []).toHaveLength(leads.length);
    expect(file).not.toContain('disabled=""');
    expect(file).not.toContain("data-file-way-on");
    store.goHub({ at: "office" });
    expect(render(store)).not.toContain("data-way-on=");
    expect(render(store)).not.toContain("data-way-on-day");
  });
});
