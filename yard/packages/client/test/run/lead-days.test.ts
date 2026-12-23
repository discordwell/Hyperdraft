// A lead's last day is one day, wherever a page tells it: the line its arrival writes, its card in the case file and on
// the map, its pin, the calendar and the text game, and it is the day after which it goes. Regression (a player's log,
// 2026-12-23): "New lead: Crates Off the Molly B., open until day 10", while its card on day 9 said "Today is the last
// day it is open. After day 9 it comes off the map", and on day 10 it was still there: the card read past the day the
// midpoint might take. An act's days are gone through one after another, and every place is asked on each.

import { describe, expect, it } from "vitest";
import type { ActNo, GameEvent, GameState } from "@yard/core";
import { contentHash, initialRun, nobodyCalls, observe, SCHEMA, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { renderObservation } from "@yard/protocol";
import { Store } from "../../src/shared/app/store.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, render } from "../encounter/helpers.ts";

const { content } = noir;
// Every day of the act rested through, which the rules of the days off bar; a lead's days do not hang on it.
const resting = { ...noir, content: { ...content, economy: { ...content.economy, offDutyWhen: "any" as const, offDutyPerAct: 20 } } };

type Entry = { readonly children?: readonly Entry[] } & Partial<GameEvent>;
const flat = (xs: readonly Entry[]): GameEvent[] => xs.flatMap((x) => (x.children === undefined ? [x as GameEvent] : flat(x.children)));

/** Every day a piece of a page says of a lead, on `day`: the dots left of it, and each "day N" and "today" of its words. */
function daysSaid(markup: string, day: number): number[] {
  const left = [...markup.matchAll(/data-lead-days="(-?\d+)"/g)].map((m) => day + Number(m[1]) - 1);
  const until = [...markup.matchAll(/(?:Until day|After day|follow it by day|Its last day is day|data-by-day=")\s*(\d+)/g)].map((m) => Number(m[1]));
  const today = /Today is (?:the last day it is open|its last day)/.test(markup) ? [day] : [];
  return [...left, ...until, ...today];
}

/** The markup of each lead's part of a page, cut at every element that starts one. */
function parts(markup: string, attr: string): Map<string, string> {
  const at = [...markup.matchAll(new RegExp(`${attr}="([^"]+)"`, "g"))].map((m) => ({ lead: m[1]!, from: markup.lastIndexOf("<", m.index) }));
  return new Map(at.map((x, i) => [x.lead, markup.slice(x.from, at[i + 1]?.from)]));
}

describe("a lead's last day", () => {
  for (const act of [1, 2, 3] as ActNo[])
    it(`act ${act}, on Hard: every place says the day its arrival said, and it is there until then and no longer`, async () => {
      await assets();
      let asked = 0;
      for (const n of [3, 8]) {
        const run = initialRun(noir, { seed: seed(n), difficulty: "hard", forced: {}, hp: 50, gold: 0, relics: [], flags: [] });
        run.act = act;
        run.day = 1;
        run.offDutyLeft = 20;
        nobodyCalls(noir, run);
        let s: GameState = { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "board" } };
        const until = new Map<string, number>();
        while (s.run.day < 11) {
          // A lead that must be followed today is out of the way as if it had been.
          const must = observe(resting, s).screen;
          if (must.view !== "board") break;
          if (must.mustFollow !== null) s = { ...s, run: { ...s.run, leads: s.run.leads.filter((l) => l.lead !== must.mustFollow!.lead) } };
          const r = step(resting, s, { t: "offDuty", what: "rest" });
          if (!r.ok) throw new Error(`day ${s.run.day}: ${JSON.stringify(r.rejected)}`);
          s = r.state;
          if (s.screen.screen !== "board") break;
          const day = s.run.day;
          for (const e of flat(r.events as unknown as Entry[])) {
            if (e.e === "leadArrived") until.set(e.lead, e.lastDay);
            // Gone cold: not before the day it said was over.
            if (e.e === "leadGone" && e.why !== "pushedOut" && e.why !== "closedRoute" && until.get(e.lead)! >= day && !e.why.startsWith("sour")) throw new Error(`${e.lead} went on day ${day}, open until ${until.get(e.lead)}`);
          }
          const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
          store.setSettings({ speed: "instant" });
          store.load(saveSession(noir, s));
          const obs = store.getSnapshot().obs!;
          if (obs.screen.view !== "board") throw new Error("no board");
          store.goHub({ at: "file" });
          const file = parts(render(store), "data-lead-id");
          store.goHub({ at: "map" });
          const map = parts(render(store), "data-pin");
          const text = renderObservation(obs);
          for (const l of obs.screen.leads) {
            const last = until.get(l.lead) ?? l.lastDay;
            asked++;
            expect(last, `${l.lead} is still here on day ${day}`).toBeGreaterThanOrEqual(day);
            const places = { card: daysSaid(file.get(l.lead) ?? "", day), pin: daysSaid(map.get(l.lead) ?? "", day), text: [...(text.split(`  ${l.title}`)[1] ?? "").matchAll(/Open until day (\d+)/g)].slice(0, 1).map((m) => Number(m[1])) };
            for (const [place, days] of Object.entries(places)) expect({ lead: l.lead, day, place, days: [...new Set(days)] }).toEqual({ lead: l.lead, day, place, days: [last] });
          }
        }
      }
      expect(asked).toBeGreaterThan(20);
    });
});
