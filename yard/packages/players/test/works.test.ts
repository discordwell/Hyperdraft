// What an offer goes with, as a session tells it (src/works.ts): the sentence that the shell makes of the same offer in the
// same run (packages/shell/src/ui/WorksWith.tsx), and no word where its page has no number on it.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardFaceView, CardId, Game, GameState, Observation } from "@yard/core";
import { legalActions, newRun, observe, offerView, seed, step } from "@yard/core";
import { game as beast } from "../../../games/beast/content/index.ts";
import { terms } from "../../../games/beast/wiki/terms.ts";
import { game as pelagic } from "../../../games/pelagic/content/index.ts";
import { terms as pelagicTerms } from "../../../games/pelagic/wiki/terms.ts";
import { lookOf } from "../../shell/src/kept/run-look.ts";
import { titleOf } from "../../shell/src/ui/card/name.ts";
import { plainFace } from "../../shell/src/ui/sort.ts";
import { worksLine, worksWith } from "../../shell/src/ui/works-with.ts";
import { compileTerms, thingNames } from "../../wiki/src/registry.ts";
import { NOTHING_SHOWN, pageWords, sessionScreen } from "../src/index.ts";
import { SAYS_ITSELF } from "../src/works.ts";

type OnOffer = CardFaceView | { readonly name: string; readonly text: string };

const TITLE = "Everybody Back In", page = pageWords(beast, TITLE, { terms }), words = compileTerms(terms, TITLE);

/** The first states of a run by chance. */
function* run(game: Game, steps: number, from: number): Generator<{ readonly state: GameState; readonly obs: Observation }> {
  let state = newRun(game, { seed: seed(from), difficulty: "regular" }), x = 7919;
  for (let i = 0; i < steps && state.screen.screen !== "over"; i++) {
    Object.assign(state.run, { hp: 900, maxHp: 900, gold: 900 });
    yield { state, obs: observe(game, state) };
    x = (x * 48271) % 2147483647;
    const legal = legalActions(game, state), r = step(game, state, legal[x % legal.length]!.action);
    if (!r.ok) throw new Error("a listed act was refused");
    state = r.state;
  }
}

/** Where a run of the Beast's has something on offer. */
const offering = [...run(beast, 400, 9000001)].filter(({ obs }) => obs.screen.view === "reward" || obs.screen.view === "fence");

/** What the shell has on it in this run; undefined where it draws nothing on it. */
function onPage(obs: Observation, x: OnOffer, by = words): string | undefined {
  const works = worksWith(by, x, lookOf({}, obs)!, (c) => titleOf(plainFace({ uid: 0, tierMark: { word: null, plus: c.tier ?? 0 }, ...c })));
  return works === null ? undefined : worksLine(works);
}

/** The line that stands under an offer and is its own. */
function under(text: string, x: OnOffer): string | undefined {
  const lines = text.split("\n"), at = lines.findIndex((l) => l.startsWith(`  ${x.name}`) && l.endsWith(x.text));
  expect(at, `${x.name} in ${text}`).toBeGreaterThan(0);
  return lines[at + 1]!.startsWith("    ") ? lines[at + 1]!.trim() : undefined;
}

describe("what an offer goes with", () => {
  it("is the page's own sentence, on a line under the offer, and is not told where the page has nothing on it", () => {
    const met = { "a card said": 0, "a card silent": 0, "a thing said": 0, "a thing silent": 0 };
    for (const { state, obs } of offering) {
      if (obs.screen.view !== "reward" || obs.screen.choice.choice === "thing") continue;
      const { text } = sessionScreen(beast, state, 0, NOTHING_SHOWN, { page });
      for (const x of obs.screen.choice.options) {
        const sentence = onPage(obs, x);
        expect(under(text, x)).toBe(sentence);
        met[`${"card" in x ? "a card" : "a thing"} ${sentence === undefined ? "silent" : "said"}`]++;
      }
    }
    for (const n of Object.values(met)) expect(n).toBeGreaterThan(0);
  });

  it("is told of a shop's wares, and no more of one that is sold", () => {
    const met = { sold: 0, said: 0 };
    for (const { state, obs } of offering) {
      const { at } = sessionScreen(beast, state, 0, NOTHING_SHOWN, { page }).page, { screen } = obs;
      if (at.place !== "shop" || screen.view !== "fence") continue;
      for (const ware of screen.relics) {
        const offer = at.offers.find((o) => "thing" in o && o.thing.name === ware.name), works = offer !== undefined && "thing" in offer ? offer.thing.works : "not on offer";
        expect(works).toBe(ware.sold ? undefined : onPage(obs, ware));
        if (ware.sold) met.sold++;
        else if (works !== undefined) met.said++;
      }
    }
    for (const n of Object.values(met)) expect(n).toBeGreaterThan(0);
  });

  it("is told of the cards that an Unknown of Pelagic lays out, under the answer that takes each", () => {
    const book = pageWords(pelagic, "Pelagic", { terms: pelagicTerms }), pending = (state: GameState) => (state.run as unknown as { readonly mech: { readonly fall: { readonly pending?: { readonly step: string; options?: readonly string[] } | null } } }).mech.fall.pending;
    const met = function* () { for (let k = 29; k < 90; k++) yield* run(pelagic, 80, 9000000 + k); };
    const { state } = [...met()].find((x) => pending(x.state)?.step === "take")!;
    // Bosun is one that tricks work with, and a deck begins with some; nothing it begins with works with Lanternfish.
    pending(state)!.options = ["grouper", "lanternfish"];
    const { page: p, text } = sessionScreen(pelagic, state, 0, NOTHING_SHOWN, { page: book }), [bosun, fish] = p.at.place === "map" ? p.at.extras! : [];
    const card = offerView(pelagic, { card: "grouper" as CardId, tier: 0 }, new Set(), state.run);
    expect(bosun!.works).toBe(onPage(observe(pelagic, state), card, compileTerms({ ...pelagicTerms, names: thingNames(pelagic) }, "Pelagic")));
    expect(text).toContain(`  ${bosun!.says}: ${bosun!.gives}\n    ${bosun!.works}\n`);
    expect(bosun!.works).toMatch(/ interacts? with it: /);
    expect(fish!.works).toBeUndefined();
  });

  it("is not told in a game that says it in a way of its own", () => {
    const line = / of your \d+ cards interacts? with it/, own = { ...page, terms: { ...page.terms, game: [...SAYS_ITSELF][0]! } };
    const texts = (book: typeof page): string => offering.slice(0, 8).map(({ state }) => sessionScreen(beast, state, 0, NOTHING_SHOWN, { page: book }).text).join("\n");
    expect(texts(page)).toMatch(line);
    expect(texts(own)).not.toMatch(line);
  });

  it("knows every game whose page says it in a way of its own", () => {
    const games = new URL("../../../games/", import.meta.url), here = readdirSync(games).filter((id) => existsSync(new URL(`${id}/client/index.tsx`, games)));
    const own = here.filter((id) => /^\s*worksWith: "own"/m.test(readFileSync(new URL(`${id}/client/index.tsx`, games), "utf8")));
    expect(own).toEqual(here.filter((id) => SAYS_ITSELF.has(id)));
  });
});
