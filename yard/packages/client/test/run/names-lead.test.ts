// Every name and sign on the map, in the office and on a lead's card leads to a page of the wiki, and a foe's to his own.
// Regression (the lead, 2026-12-24): the two faces ahead on the map, whose names are the first thing one asks about, led
// nowhere; the one a hard case is about led to the page of hard cases.

import { beforeAll, describe, expect, it } from "vitest";
import type { ActNo, CaseId, Difficulty, GameState, LeadId } from "@yard/core";
import { SCHEMA, contentHash, initialRun, seed, whoItIsAbout } from "@yard/core";
import { noir } from "@yard/content-noir";
import { bossesOf, midpointsOf } from "../../../core/src/run/deal.ts";
import type { Hub } from "../../src/shared/app/store.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { hasPage, pageOfCall } from "../../src/shared/wiki/pages.ts";
import type { Stands, Tag } from "../shared/markup.ts";
import { pressedOf } from "../shared/markup.ts";
import { assets, frameAt, render } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

beforeAll(assets);

const DISTRICTS = ["flats", "narrows", "lantern_row", "cut", "crown_hill"] as const;
/** The story's own papers and things, and his place on the map: nothing is told of them but themselves. */
const ITS_OWN = new Set(["blotter", "glove", "sals_card", "handbill", "toe_tag", "pour_night_note"]);
const ownWords = (t: Tag): boolean => ITS_OWN.has(t.attrs["data-thing"] ?? "") || t.attrs["data-opens"] !== undefined || t.attrs["data-here"] !== undefined;

const last = (s: Stands): Tag => s.up.at(-1)!;
const pageOf = (t: Tag): string => t.attrs["data-page"] ?? t.attrs["data-thing"] ?? "";
/** What a foe goes by: his own name, or the one a case gives him ("the night porter", an usher). */
const goesBy = (enemy: string): readonly string[] => [noir.content.enemies[enemy as keyof typeof noir.content.enemies]!.name, ...Object.keys(noir.content.cases).flatMap((c) => whoItIsAbout(noir, c as CaseId) ?? []).filter((w) => w.enemy === enemy).map((w) => w.name)];
const name = (t: Tag): string => [t.attrs["data-tip"], t.attrs["data-tip-line"], t.attrs["aria-label"]].join(" / ");

const CALLERS = noir.content.callers!;
/** All of them have been but these: nobody else comes. */
const calledBut = (...ids: readonly string[]) => CALLERS.list.filter((c) => !ids.includes(c.id)).map((c) => ({ id: c.id, way: "", act: c.act, day: 0 }));

/** A morning of an act with these leads open, its boss and its midpoint dealt as told. */
function* mornings(act: ActNo, difficulty: Difficulty): Generator<{ readonly state: GameState; readonly leads: readonly LeadId[]; readonly foes: readonly string[] }> {
  const def = noir.content.acts.find((a) => a.act === act)!;
  const bosses = bossesOf(def), mids = midpointsOf(def);
  const leads = Object.values(noir.content.leads).filter((l) => l.act === act).map((l) => l.id as LeadId);
  const run = { ...initialRun(noir, { seed: seed(1), difficulty, forced: {}, hp: 50, gold: 400, relics: [], flags: [] }), act, day: 2, called: calledBut() };
  for (let i = 0; i < Math.max(bosses.length, mids.length, Math.ceil(leads.length / 5)); i++) {
    const boss = bosses[i % bosses.length]!.fallback, midpoint = mids[i % mids.length]!;
    const open = leads.slice((i * 5) % leads.length, ((i * 5) % leads.length) + 5);
    const target = noir.content.leads[midpoint]!.target;
    const foes = [boss, target.kind === "case" ? target.case : target.routes[0].case].flatMap((c) => whoItIsAbout(noir, c)?.enemy ?? []);
    const state = { schema: SCHEMA, contentHash: contentHash(noir.content), run: { ...run, deal: { places: { [act]: { boss, midpoint } }, last: [] }, leads: open.map((lead) => ({ lead, lastDay: 4, soured: i % 2 === 1 })) }, screen: { screen: "board" } };
    yield { state: state as unknown as GameState, leads: open, foes };
  }
}

describe.each([1, 2, 3] as const)("a name in Act %i", (act) => {
  it.each(["regular", "hard"] as const)("leads to its page, on %s", (difficulty) => {
    const nowhere = new Set<string>(), another = new Set<string>();
    let first = true, faces = 0, about = 0;
    for (const { state, leads, foes } of mornings(act, difficulty)) {
      const { store } = testStore();
      store.load(saveSession(noir, state));
      const places: readonly Hub[] = [{ at: "map" }, { at: "file" }, ...leads.map((lead) => ({ at: "map", lead }) as Hub), ...(first ? [{ at: "office" } as const, ...DISTRICTS.map((district) => ({ at: "district", district }) as const)] : [])];
      first = false;
      for (const at of places) {
        store.goHub(at);
        for (const s of pressedOf(render(store, frameAt(1728, 934)))) {
          const t = last(s), page = pageOf(t);
          if (t.attrs["data-tip"] === undefined || ownWords(t)) continue;
          if (!hasPage(page)) nowhere.add(`${at.at}: ${name(t)}`);
          else if (page.startsWith("e:") && t.attrs["data-ready-tomorrow"] === undefined && !goesBy(page.slice(2)).some((n) => name(t).includes(n))) another.add(`${page}: ${name(t)}`);
          if (t.attrs["data-ahead"] !== undefined) {
            faces++;
            expect(foes.map((f) => `e:${f}`), name(t)).toContain(page);
          }
          if (t.attrs["data-ready-health"] !== undefined) {
            about++;
            expect(page, name(t)).toMatch(/^e:/);
          }
        }
      }
    }
    expect([...nowhere]).toEqual([]);
    expect([...another]).toEqual([]);
    expect(faces).toBeGreaterThan(1);
    expect(about).toBeGreaterThan(0);
  }, 120_000);
});

describe("somebody in the office of a morning", () => {
  it("has his answers lead to the page about him", () => {
    const wrong: string[] = [];
    let met = 0;
    for (const c of CALLERS.list) {
      const run = { ...initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: 20, gold: 400, relics: [], flags: [] }), act: c.on?.act ?? c.act, day: c.on?.day ?? CALLERS.days[0]!, called: calledBut(c.id), leads: [] };
      const { store } = testStore();
      store.load(saveSession(noir, { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } } as unknown as GameState));
      const answers = pressedOf(render(store, frameAt(1728, 934))).map(last).filter((t) => (t.attrs["class"] ?? "").includes("caller-way"));
      if (answers.length === 0) continue;
      met++;
      wrong.push(...answers.filter((t) => pageOf(t) !== pageOfCall(c.name) || !hasPage(pageOf(t))).map((t) => `${c.id}: ${name(t)} -> ${pageOf(t)}`));
    }
    expect(wrong).toEqual([]);
    expect(met).toBeGreaterThan(10);
  }, 120_000);
});
