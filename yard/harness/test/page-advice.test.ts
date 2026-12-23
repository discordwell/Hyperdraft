// The lines of advice read beside a game's first pages (run/page-advice.ts): each says what is missing where it is, and
// nothing where it is not. That `playable` prints them is held in playable.test.ts.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import type { Game } from "../../packages/core/src/index.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { type Source, creditsAdvice, scenesAdvice, soundAdvice, sourcesOf, wordsAdvice } from "../run/page-advice.ts";
import { game as stub } from "../scaffold/content/index.ts";

const root = testDir("yard-page-advice-");
const m = { id: "demo", root, client: "yard/games/demo/client/index.tsx", wiki: "yard/games/demo/wiki/index.ts" } as unknown as Manifest;
const put = (path: string, text: string): void => {
  mkdirSync(join(root, "yard/games/demo", path, ".."), { recursive: true });
  writeFileSync(join(root, "yard/games/demo", path), text);
};
const withContent = (over: object): Game => ({ ...stub, content: { ...stub.content, ...over } }) as Game;

describe("what a game's words, sound and scenes lack", () => {
  it("names a word of the workshop where a player reads it", () => {
    expect(wordsAdvice(stub)).toEqual([]);
    const [id, foe] = Object.entries(stub.content.enemies)[0]!;
    const said = wordsAdvice(withContent({ enemies: { ...stub.content.enemies, [id]: { ...foe, name: "Provost (draft)" } } }));
    expect(said.map((f) => f.path)).toEqual([`enemies.${id}.name`]);
    expect(said[0]!.message).toContain('"Provost (draft)" holds a state of the build');
  });

  it("names two acts with nothing shown between them, and none that a closing, an opening or a scene on the map joins", () => {
    const act = stub.content.acts[0]!;
    const acts = (over: readonly object[]) => over.map((o, i) => ({ ...act, act: i + 1, ...o }));
    expect(scenesAdvice(withContent({ acts: acts([{}, {}, { opening: [[{}]] }]) })).map((f) => f.message)).toEqual([expect.stringMatching(/^its content shows no scene between acts 1 and 2 \(/)]);
    expect(scenesAdvice(withContent({ acts: acts([{ closing: [[{}]] }, {}]) }))).toEqual([]);
    expect(scenesAdvice(withContent({ acts: acts([{}, {}]), map: { scenes: [{ act: 2, row: 0 }] } }))).toEqual([]);
  });

  it("says a client gives the page no sound only where the game has a table of it", () => {
    expect(soundAdvice(m, null)).toEqual([]);
    put("audio/table.ts", 'export const audio = { beds: [{ title: "Meadow Thoughts", author: "Écrivain", evidence: "https://example.org/meadow?a=1&b=2" }, { title: "hum", author: "made here", evidence: "" }] };\n');
    expect(soundAdvice(m, null).map((f) => f.code)).toEqual(["sound"]);
    expect(soundAdvice(m, { sounds: {} })).toEqual([]);
  });
});

describe("what a game takes from elsewhere", () => {
  const button = '<button data-control="credits">CREDITS</button>';
  const row = (html: string): string => `<p data-credit="" style="margin:0">${html}</p>`;
  const entry = '"A Shed" by Moto, licensed under CC BY-SA 3.0. A foe is based on it.';
  const sources: readonly Source[] = [{ line: entry }, { title: "Meadow Thoughts", author: "Écrivain", page: "https://example.org/meadow?a=1&b=2" }];
  const whole = row(`&quot;A Shed&quot; by Moto, licensed under CC BY-SA 3.0. A foe is based on it. What the game makes from it is shared under the same licence.`) + row('&quot;Meadow Thoughts&quot; by Écrivain. <a href="https://example.org/meadow?a=1&amp;b=2">Its page</a>');
  const said = (page: string, wiki: string | null = whole, title = button) => creditsAdvice(m, sources, { page, title, settings: button }, wiki).map((f) => `${f.path}: ${f.message}`);

  it("is read from its story's credits and its tracks, but for one made here", async () => {
    put("bible/story.ts", `export const story = { strings: [{ path: "credits/shed", text: ${JSON.stringify(entry)} }, { path: "title", text: "Demo" }] };\n`);
    expect(await sourcesOf(m)).toEqual(sources);
  });

  it("is right when both pages credit it and the title leads there", () => expect(said(whole)).toEqual([]));

  it("is said to be missing where a line, its link or its licence's words are", () => {
    expect(said(whole.replace(/ What the game makes[^<]*/, ""))[0]).toContain("share-alike licence, and nothing says");
    expect(said(whole.replace("Meadow", "Marsh"))).toEqual([`${m.client}: its credits page: "Meadow Thoughts" by Écrivain is not named`]);
    expect(said(whole.replace("example.org", "elsewhere.org"))[0]).toContain("has no link to its page");
    expect(said(whole, "")).toEqual([expect.stringMatching(/^yard\/games\/demo\/wiki\/index\.ts: its wiki's credits: .*; "Meadow Thoughts" by Écrivain is not named$/)]);
  });

  it("is one line where no button leads to the credits, whatever the page holds", () => {
    expect(said("", whole, "")).toEqual([`${m.client}: no CREDITS button on the title, and it takes 2 things from elsewhere: give the client's \`words.credits\``]);
    expect(creditsAdvice(m, [], { page: "", title: "", settings: "" }, "")).toEqual([]);
  });
});
