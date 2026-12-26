// The wiki: a hint or an answer that is not true is worse than none (the owner, 5.138). Every name, link and number in it is
// one of the game's, and a hunter's page gives what lands. What its answers say of a rule is held in test/rules.test.ts,
// test/chosen.test.ts and test/runs.test.ts.

import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import type { RunState } from "../../../packages/core/src/index.ts";
import { modulesOf, rulesOf } from "../../../packages/core/src/index.ts";
import { wikiFrom } from "../../../packages/wiki/bin/which-game.ts";
import { buildWiki } from "../../../packages/wiki/src/build.ts";
import { hintFaults } from "../../../packages/wiki/src/hints.ts";
import { termsShapeFaults } from "../../../packages/wiki/src/load-terms.ts";
import { ruleWords } from "../../../packages/wiki/src/rule-words.ts";
import { figureMisses } from "../../../packages/wiki/src/term-figures.ts";
import { HUNTER_SPECS } from "../content/foes.ts";
import { DECK_CARDS, game } from "../content/index.ts";
import { FIGHTS, MET, hunterOf } from "../content/keys.ts";
import { terms } from "../content/terms.ts";
import { strikesOn } from "../mechanics/fall/block.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { deckView } from "../mechanics/fall/home.ts";
import { numberWord } from "../mechanics/fall/words.ts";
import { foe, huntOfFoe } from "../wiki/foes.ts";
import { KIN_HELPS } from "../wiki/helps.ts";
import { hints } from "../wiki/hints.ts";
import { fresh, runOf } from "./helpers/run.ts";
import { Water } from "./helpers/water.ts";

const { cards, relics, enemies } = game.content;
const rules = modulesOf(game).flatMap((m) => rulesOf(game, m).map((r) => r.id as string));

it("each word has a page, each question stands on a page there is, and each rests on a rule the game has", () => {
  expect(termsShapeFaults(terms)).toEqual([]);
  const pages = new Set([
    ...terms.terms.map((t) => `t:${t.id}`),
    ...Object.entries({ c: cards, r: relics, e: enemies }).flatMap(([kind, things]) => Object.keys(things).map((id) => `${kind}:${id}`)),
    ...[...rules, ...(terms.pages ?? []).map((p) => p.id)].map((id) => `u:${id}`),
  ]);
  expect(Object.keys(terms.questions ?? {}).filter((p) => !pages.has(p))).toEqual([]);
  expect(terms.terms.flatMap((t) => t.rules.filter((r) => !rules.includes(r)))).toEqual([]);
});

it("no word gives a number that the game's rules do not say, and every word printed like a rule's has its page", async () => {
  const { misses, unknown } = await figureMisses(game, terms, "Pelagic");
  const { words } = await ruleWords(game, terms, "Pelagic");
  expect([misses, unknown, words]).toEqual([[], [], []]);
});

it("the hints name nothing the game does not have, and every hunter that is met has one", () => {
  const known = { cards: new Set(Object.keys(DECK_CARDS).map(idOf)), relics: new Set(Object.keys(relics)), foes: new Set([...MET.map((f) => idOf(hunterOf(f.key))), ...Object.keys(KIN_HELPS).map(idOf)]) };
  expect(hintFaults(hints, known)).toEqual([]);
});

it("how to play gives the numbers that are played", () => {
  const lines = [...hints.play, ...hints.mistakes, ...hints.ways.flatMap((w) => w.lines)].join(" ");
  const says = (of: RegExp): readonly string[] => of.exec(lines)?.slice(1) ?? [];
  const w = new Water({ hunt: "a1-shark", first: "dealt" });
  const [opening, sources] = [w.hand.length, w.s.lays];
  const drawn = w.end().hand.length - opening;
  expect(says(/draw (\w+) cards.*? hold (\w+) cards and lay (\w+) sources/)).toEqual([drawn, opening, sources].map(numberWord));
  const inked = new Water({ hand: ["source-heat"], kin: ["kin-sponge-3"] });
  const kin = (): number => inked.es.enc.enemies[1]!.hp;
  const was = kin();
  inked.ink("source-heat");
  expect(says(/Heat does (\d+) to each kin and (\d+) to the hunter/).map(Number)).toEqual([was - kin(), inked.dealt]);
  expect(says(/each food burned takes (\d+) off/).map(Number)).toEqual([new Water({ hand: ["hot-plume"], food: 1 }).cast("hot-plume").dealt]);
  expect(says(/told to eat takes up to (\d+) food/).map(Number)).toEqual([9 - new Water({ floor: ["krill"], food: 9 }).end([["krill", "e"]]).food]);
  expect(says(/Act 1 asks for (\d+) cards, Act 2 for (\d+) and Act 3 for (\d+)/).map(Number)).toEqual([1, 2, 3].map((act) => deckView(game, { ...fresh(game).run, act } as RunState, runOf(fresh(game))).least));
});

describe("a hunter's page", () => {
  /** Whose turns its own rule changes by what lies in the fall, by her deck or by its other parts: walk.test.ts holds them. */
  const OWN: ReadonlySet<string> = new Set(["clasp", "smallest", "whale", "inks", "parts", "sleeps", "smells"]);
  it.each([["Regular", false], ["Hard", true]] as const)("gives what lands on each turn, on %s", (_, hard) => {
    const wrong: unknown[] = [];
    for (const { key } of FIGHTS) {
      const { own } = HUNTER_SPECS[key]!;
      if (own !== undefined && OWN.has(own.word)) continue;
      const w = new Water({ hunt: key, ...(hard ? { hard } : {}), health: enemies[idOf(hunterOf(key)) as keyof typeof enemies]![hard ? "hardBaseHp" : "hp"]! });
      const page = huntOfFoe(idOf(hunterOf(key)), hard)!.filter((p) => p.kind === "turn" || p.kind === "frenzy").flatMap((p) => p.turns);
      for (const t of page.slice(1)) {
        while (w.es.enc.turn < t.on) {
          const { enc, run } = w.es;
          (enc as { enemies: typeof enc.enemies }).enemies = enc.enemies.filter((e) => e.enemy.startsWith("hunter"));
          run.hp = run.maxHp;
          w.s.fall = 0;
          w.end();
        }
        const lands = strikesOn(w.es, w.s, []).reduce((n, x) => n + (typeof x.ref === "string" ? x.amount : 0), 0);
        const says = t.times * t.blows.reduce((n, b) => n + b.n, 0);
        if (says !== lands) wrong.push([key, t.on, says, lands]);
      }
    }
    expect(wrong).toEqual([]);
  });
});

it("every page has the game's drawing in its frames (2026-12-22: \"every card, foe and keepsake there is an empty dark frame\"), and asks the web for nothing", async () => {
  const { files } = buildWiki((await wikiFrom(readManifest("pelagic"), "a test")).game, { fights: false });
  const shown = new Set<string>();
  for (const [path, html] of files) {
    if (!path.endsWith(".html")) continue;
    expect([path, /<(?:link|script|img)\b[^>]*(?:href|src)="https?:/.exec(html)?.[0]]).toEqual([path, undefined]);
    for (const [img, key] of html.matchAll(/<img\b[^>]*data-art="([^"]+)"[^>]*>/g)) {
      const src = /\bsrc="(?:\.\.\/)*([^"]+)"/.exec(img)?.[1];
      expect([path, key, /<(?:path|circle|ellipse|use|rect)\b/.test(files.get(src ?? "") ?? "")]).toEqual([path, key, true]);
      shown.add(key!);
    }
  }
  const all = [...Object.keys(cards).map((k) => `card/${k}`), ...Object.keys(relics).map((k) => `relic/${k}`), ...Object.keys(enemies).filter((k) => foe(k) !== null).map((k) => `enemy/${k}`)];
  expect(all.filter((k) => !shown.has(k))).toEqual([]);
});
