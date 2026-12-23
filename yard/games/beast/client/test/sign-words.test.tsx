// What stands beside a sign and what is behind it, on every scripted page past the lesson (the owner's rule for every game,
// 2026-12-23: an icon and its number on the page, no sentence beside it; the pointer or a held finger explains it in one
// or two plain sentences).
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/sign-words.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { frames } from "../facts.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { script } from "./scripted.ts";

/** A scripted frame's page as markup, on a desk or a phone. */
function pageOf(f: { readonly save: unknown; readonly tags: readonly string[] }, form: "desk" | "phone"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.save as never);
  store.settleNow();
  frames.place(f.tags, store.send);
  const b = form === "desk" ? boxFor({ w: 1440, h: 900 }) : boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error(`no box for a ${form}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** Pages of words: the title, the page where a run begins, the story between acts, the ends, his videos and the book. */
const PAGES_OF_WORDS = /^(title|new-run|intro|opening|seam|ending|video|book|cover|lesson)/;
/** What may say a sentence where it stands: the story, somebody's own line, a card, a trophy's words and the lesson. */
const SPEAKS = ["data-caption", "data-card-uid", "data-card-zone", "data-its-tag", "data-trophy-of", "data-on-hard"];
const REGIONS = new Set(["captions", "scene", "guide", "raised"]);
/** What he is asked to do on a page that waits on one pick: its heading, with no sign beside it. */
const ASKS = new Set(["Pick the card to take out."]);

const plain = (s: string): string => s.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&").replaceAll("⁠", "").replace(/\s+/g, " ").trim();
const sentences = (s: string): number => s.split(/(?<=[.!?]["”]?)\s+(?=[A-Z"“\d])/).filter((x) => x !== "").length;

type Seen = { readonly frame: string; readonly said: string };
const stands: Seen[] = [];
const behind: (Seen & { readonly title: string })[] = [];

beforeAll(() => {
  for (const f of script().frames) {
    if (f.save === null || PAGES_OF_WORDS.test(f.id)) continue;
    for (const form of ["desk", "phone"] as const) {
      const markup = pageOf(f, form);
      const at = `${f.id} on a ${form}`;
      const open: Record<string, string>[] = [];
      for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
        if (m[5] !== undefined) {
          const said = plain(m[5]);
          if (!/[.!?]["”]?$/.test(said) || said.split(" ").length < 4 || ASKS.has(said)) continue;
          if (open.some((a) => SPEAKS.some((k) => k in a) || REGIONS.has(a["data-region"] ?? "") || a["#tag"] === "style")) continue;
          stands.push({ frame: at, said });
        } else if (m[1] === "/") open.pop();
        else if (m[4] !== "/" && !/^(br|hr|img|input|link|meta)$/.test(m[2]!)) {
          const attrs: Record<string, string> = { "#tag": m[2]! };
          for (const a of m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[a[1]!] = a[2] ?? "";
          open.push(attrs);
          if (attrs["data-tip-line"] !== undefined) behind.push({ frame: at, title: plain(attrs["data-tip"] ?? ""), said: plain(attrs["data-tip-line"]) });
        }
      }
    }
  }
}, 600_000);

describe("the words of a sign", () => {
  // Regression (the owner, 2026-12-23): "Having a lot of text becomes annoying when you've played the game a bit". The
  // Doorman's rule stood on the reward and in a box on the map, and what the Rest's table does under its own name.
  it("are never a sentence beside it", () => {
    expect([...new Set(stands.map((x) => x.said))].map((said) => `${stands.find((x) => x.said === said)!.frame}: ${said}`)).toEqual([]);
  });

  // Regression (2026-12-23): "Your scares and your noise raise he" stood under the meter of every man and of O-5.
  it("speak of a man and a woman as one does", () => {
    expect(behind.length).toBeGreaterThan(1000);
    expect([...new Set(behind.filter((x) => /\b(?:raises?|frightens?|calms?|to|of|with|on|at|past|for|from|behind) (?:he|she)\b(?! (?:is|has|had|was|holds?|hits?|does|lets?|breaks?|wants?))/.test(x.said)).map((x) => x.said))]).toEqual([]);
  });

  // Two sentences at the most: what it is or what happens next, and what it costs or gives. A card's, a trophy's and a
  // thing's own words are not a sign's.
  it("are two sentences at the most behind the pointer", () => {
    const long = behind.filter((x) => sentences(x.said) > 2);
    expect([...new Set(long.map((x) => `${x.frame} :: ${x.title} :: ${x.said}`))]).toEqual([]);
  });
});
