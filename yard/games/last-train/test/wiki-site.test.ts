// The wiki's site (wiki/index.ts, built by packages/wiki), read off the pages it writes: every card, fitting and foe a
// player may read of has its page, every question stands on its page, every step of an example is said in the game's
// words, and no foe or fight of the last act is named anywhere, in the site or in the ask box's file.

import { describe, expect, it } from "vitest";
import { cardId } from "../../../packages/core/src/index.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { wikiFrom } from "../../../packages/wiki/bin/which-game.ts";
import { shellAskFile } from "../../../packages/wiki/src/ask.ts";
import { buildWiki, report } from "../../../packages/wiki/src/build.ts";
import type { AnyExample } from "../../../packages/wiki/src/examples.ts";
import { viewExample } from "../../../packages/wiki/src/examples.ts";
import { leftOutOf } from "../../../packages/wiki/src/left-out.ts";
import { FITTINGS } from "../content/fittings.ts";
import { FOES } from "../content/foes.ts";
import { game } from "../content/index.ts";
import type { FittingKey, FoeKey } from "../content/keys.ts";
import { exampleStyle, exampleWords } from "../wiki/examples.ts";
import { wikiData } from "../wiki/index.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { terms } from "../wiki/terms.ts";

const LAST = 3;
const manifest = readManifest("last-train");
// Few seeds: the foes' odds are the package's own tests'.
const site = buildWiki((await wikiFrom(manifest, "the site's test")).game, { seeds: 2 });

const ENTITIES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
/** A page's words as a reader sees them. */
const read = (html: string): string => html.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (_, e: string) => ENTITIES[e]!).replace(/\s+/g, " ");
const page = (path: string): string => {
  const html = site.files.get(path);
  if (html === undefined) throw new Error(`the site has no page ${path}`);
  return html;
};
/** The page of a folder under a title, or null: a page's address is its key's, which may be an older name than the title. */
const titled = (folder: string, name: string): string | null => [...site.files].find(([p, html]) => p.startsWith(`${folder}/`) && read(/<h1>.*?<\/h1>/.exec(html)?.[0] ?? "") === name)?.[1] ?? null;
const missing = (folder: string, things: readonly { readonly name: string }[]): string[] => things.map((x) => x.name).filter((name) => titled(folder, name) === null);

describe("the site", () => {
  it("builds, every check of its own passing", () => {
    expect(site.ok, report(site)).toBe(true);
  });

  it("has a page for every card, every fitting and every foe met before the last act", () => {
    expect(missing("cards", Object.values(game.content.cards)), "cards").toEqual([]);
    expect(missing("relics", Object.values(game.content.relics)), "fittings").toEqual([]);
    expect(missing("enemies", Object.values(FOES).filter((f) => f.act < LAST)), "foes").toEqual([]);
  });

  it("names no foe and no fight of the last act on any page, in any search or tip, or in the ask box's file", () => {
    const names = [...Object.values(FOES).filter((f) => f.act === LAST), ...Object.values(game.content.cases).filter((c) => c.act === LAST)].map((x) => x.name.replace(/^The /, ""));
    expect(names.length).toBeGreaterThan(5);
    const files = new Map([...site.files, ["ask.json", JSON.stringify(shellAskFile(game, manifest.id, manifest.title, terms))]]);
    const said = [...files].flatMap(([path, text]) => names.filter((n) => new RegExp(`(?<![a-z])${n}`, "i").test(`${path} ${text}`)).map((n) => `${path}: ${n}`));
    expect(said).toEqual([]);
  });

  it("shows each question and its answer on the page it is asked of", () => {
    const at = (key: string): string => {
      const [kind, id] = [key.slice(0, 1), key.slice(2)];
      if (kind === "t") return read(page("glossary.html").split(/(?=id="t-)/).find((x) => x.startsWith(`id="t-${id}"`)) ?? "");
      if (kind === "c") return read(titled("cards", game.content.cards[cardId(id)]!.name) ?? "");
      if (kind === "r") return read(titled("relics", FITTINGS[id as FittingKey].name) ?? "");
      if (kind === "e") return read(titled("enemies", FOES[id as FoeKey].name) ?? "");
      if (kind === "u") return [...site.files].filter(([p]) => p.startsWith("rules/")).map(([, html]) => read(html)).join(" ");
      throw new Error(`a question is asked of ${key}, a kind of page this test doesn't know`);
    };
    const lost = Object.entries(QUESTIONS).flatMap(([key, qs]) => qs.filter((x) => !at(key).includes(`${x.q}${x.a}`)).map((x) => `${key}: ${x.q}`));
    expect(lost).toEqual([]);
  });
});

describe("the examples in the game's words", () => {
  const examples = wikiData.examples as readonly AnyExample[];

  for (const ex of examples) {
    it(`${ex.id}: every act and check of it is a sentence`, () => {
      const unsaid: string[] = [];
      const view = viewExample(
        game,
        ex,
        (check, m) => {
          const line = exampleWords(check, m);
          // What happened is told by the game's log under the act, so a check of the events may add nothing.
          if (line === null && check.check !== "events" && check.check !== "can") unsaid.push(JSON.stringify(check));
          return line;
        },
        exampleStyle,
        leftOutOf(game),
      );
      expect(unsaid, "checks with no words").toEqual([]);
      const lines = [...view.setup, ...view.steps.flatMap((s) => (s.kind === "act" ? [s.text, ...s.narration] : s.sentences))];
      expect(view.steps.length).toBeGreaterThan(0);
      // A label in braces, a flatcar as "@3", a card as "#15", a key with an underscore, or a value no one worded.
      expect(lines.filter((l) => /[{}@#]|\w_\w|\b(?:undefined|null|NaN)\b|\[object/.test(l)), "raw keys").toEqual([]);
      expect(lines.filter((l) => !/^[A-Z0-9“+].*[.!?”:)]$/.test(l)), "not a sentence").toEqual([]);
      expect(read(page(`examples/${ex.id}.html`))).toContain(read(view.steps.find((s) => s.kind === "act")?.text ?? ""));
    });
  }
});
