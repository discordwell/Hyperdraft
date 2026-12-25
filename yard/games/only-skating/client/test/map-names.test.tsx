// Where the names on the act's map lead: everything that stands on it opens a page of the wiki, and the page of that name,
// a boss's, a fight's under the street and Lord Alabaster's before his dome like all the others.
// Regression (2026-12-24): a boss and the three stops of the undercity led to the words Boss, Fight and Hard fight, and
// Lord Alabaster, whose three ways have his one name, nowhere.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, expect, it, vi } from "vitest";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { ENTRIES } from "../../../../packages/shell/src/wiki/entries.ts";
import { forgetPages, reachAct, setFramed, setGameTerms } from "../../../../packages/shell/src/wiki/pages.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { entriesFrom } from "../../../../packages/wiki/bin/entries.ts";
import { buildEntries } from "../../../../packages/wiki/src/build-entries.ts";
import type { Entries } from "../../../../packages/wiki/src/entries.ts";
import { allEntries } from "../../../../packages/wiki/src/entries.ts";
import { game } from "../../content/index.ts";
import { run } from "../../test/helpers/stops.ts";
import { ZineMap, layerOf } from "../grid.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { bossFoe, caseAt } from "../stop-figure.tsx";

let entries: Entries;
beforeAll(async () => {
  entries = buildEntries(await entriesFrom(readManifest("only-skating"), { odds: false }));
  vi.stubGlobal("document", { baseURI: "http://localhost/play/" });
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify(entries)));
  await ENTRIES.want();
  vi.unstubAllGlobals();
}, 120_000);

/** How far she has come over all her runs here. */
function reached(act: number): void {
  forgetPages();
  setFramed(true);
  reachAct(act);
}

const desk = boxFor({ w: 1728, h: 934 }, "desk");
if (!desk.ok) throw new Error("1728x934 draws no box");
const box = desk.box;
/** The act's map as it is drawn, and where what stands on it leads. */
function drawn(state: GameState) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  const map = layerOf(store.getSnapshot().model).map!, act = state.run.act;
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(ZineMap, { map, open: {}, act, w: 1728, h: 820 }))));
  const leads = (attr: string, is: string): string => /data-thing="([^"]*)"/.exec(html.match(new RegExp(`<[a-z]+ [^>]*${attr}="${is}"[^>]*>`))?.[0] ?? "")?.[1] ?? "nowhere";
  return { map, stops: map.stops.map((s) => ({ s, to: leads(ATTR.stop, s.id) })), lord: leads("data-region", "at-the-dome"), sign: leads("data-does", "[^\"]*") };
}
/** Everybody who comes in a fight. */
const comers = (kase: string): string[] => {
  const { enemies, waves = [] } = game.content.cases[kase as CaseId]!;
  return [enemies, ...waves.map((w) => w.enemies)].flat().map((e) => `e:${String(e.enemy)}`);
};
/** The first look at the map of each act, in the first runs. */
const MAPS = [1, 2, 3].flatMap((n) => {
  const seen = new Map<number, GameState>();
  for (const s of run(n)) if (s.screen.screen === "board" && !seen.has(s.run.act)) seen.set(s.run.act, s);
  return [...seen.values()];
});

it.each([1, 2, 3, 4])("leads from each name on the map of Act %i to whoever stands there, else to such a stop's page", (act) => {
  reached(act);
  const all = MAPS.filter((s) => s.run.act === act).map(drawn).flatMap(({ map, stops }) => stops.map((x) => ({ ...x, word: map.kinds[x.s.kind]! })));
  expect(all.length).toBeGreaterThan(0);
  const named = new Map(allEntries(entries).map(({ to, it }) => [to as string, it.name]));
  for (const { s, to, word } of all) {
    const fight = caseAt(s);
    if (s.kind === LAST_STOP) expect(to, s.case).toBe(`e:${bossFoe(s.case!)}`);
    else if (fight !== undefined) expect(comers(fight.id), `${s.kind} ${s.name}`).toContain(to);
    else expect(named.get(to), `${s.kind} ${to}`).toBe(word);
  }
  if (act === 1) expect(all.flatMap(({ s, to }) => (/^(door|under)/.test(s.kind) ? [to] : [])).filter((to, i, on) => on.indexOf(to) === i).length).toBe(3);
});

// Regression (2026-12-24, somebody new, on the map of the second act): the seesaw under the Two Brothers led to the word Boss,
// and so did every boss and his sign until the wiki's entries were here, which come behind the title.
it("leads from each boss, and from the sign under him, to his own page before the wiki is here", () => {
  forgetPages();
  setGameTerms(client.words.terms, client.words.title);
  const ends = MAPS.map(drawn).flatMap(({ stops, sign }) => stops.flatMap(({ s, to }) => (s.kind !== LAST_STOP || s.case === undefined ? [] : [{ to, sign, boss: `e:${bossFoe(s.case)}` }])));
  expect(ends.length).toBeGreaterThan(5);
  for (const { to, sign, boss } of ends) expect([to, sign]).toEqual([boss, boss]);
});

it("leads from Lord Alabaster before his dome to the way he fights this time once his act was reached, and till then to the page of all three", () => {
  const first = new Map<string, GameState>();
  for (let n = 1; first.size < 3 && n < 40; n++) for (const s of run(n)) if (s.screen.screen === "board") {
    first.set(drawn(s).map.bosses![0]!.case, s);
    break;
  }
  expect(first.size).toBe(3);
  for (const [kase, s] of first) {
    reached(2);
    expect(drawn(s).lord).toBe("u:alabaster");
    reached(3);
    expect(drawn(s).lord).toBe(`e:${bossFoe(kase)}`);
  }
});
