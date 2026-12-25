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
import { nameAndUnit } from "../../content/units.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { frames } from "../facts.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { game } from "../../content/index.ts";
import { DEALS } from "../../deals/index.ts";
import { terms } from "../../wiki/terms.ts";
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
const SPEAKS = ["data-caption", "data-reading", "data-card-uid", "data-card-zone", "data-its-tag", "data-trophy-of", "data-on-hard"];
const REGIONS = new Set(["captions", "scene", "guide", "raised", "read-band"]);
/** What he is asked to do on a page that waits on one pick: its heading, with no sign beside it. */
const ASKS = new Set(["Pick the card to take out."]);

const names = (of: Readonly<Record<string, unknown>>): readonly string[] => Object.values(of).map((x) => (x as { readonly name: string }).name);
const CARDS = names(game.content.cards), TROPHIES = names(game.content.relics), THINGS = new Set(Object.values(game.content.enemies).flatMap((e) => [e.name, nameAndUnit(e.id, e.name)]));
/** What has words of its own, which are not a sign's: a card, a trophy, a deal, a rule word of the wiki. */
const OWN = new Set([...CARDS, ...CARDS.flatMap((x) => [`${x}+`, `${x}+, made better`]), ...TROPHIES, ...terms.terms.map((t) => t.name), ...names(DEALS)]);
/** Whether a line gives a trophy's words, as a prize does that is one. */
const givesTrophy = (said: string): boolean => TROPHIES.some((x) => said.includes(`${x}: `));
/** What a press does there, which the shell says last. */
const PRESS = /\s*(?:Right-click|Click) [^.]*\.$/;
/** What is left of a line without the names of cards, trophies and rooms in it. */
const unnamed = (said: string): string => [...CARDS, ...TROPHIES, ...names(game.content.cases)].reduce((x, name) => x.replaceAll(name, ""), said).replace(/^(?: and |[,.\s])+/, "");

const plain = (s: string): string => s.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&").replaceAll("⁠", "").replace(/\s+/g, " ").trim();
const sentences = (s: string): number => s.split(/(?<=[.!?]["”]?)\s+(?=[A-Z"“\d])/).filter((x) => x !== "").length;

type Seen = { readonly frame: string; readonly said: string };
const stands: Seen[] = [];
const behind: (Seen & { readonly title: string })[] = [];
/** The signs that explain and that no pointer reaches, since they and all in them let every press through. A card's own signs are the card's to say, and a phone's fight reads its signs by the column a finger is on (phone/play.tsx `Column`). */
const passed: Seen[] = [];
/** The numbers on a fight's page that say nothing when pointed at: not theirs, nor what they stand in. A card's its words say, and what somebody says is no number to explain. */
const mute: Seen[] = [];
const A_CARD = ["data-card-uid", "data-card-zone", "data-hand-card", "data-caption"];
const explains = (a: Readonly<Record<string, string>>): boolean => (a["data-tip"] ?? "") !== "" && (a["data-tip-line"] ?? "") !== "";
const fights = new Set<string>();

beforeAll(() => {
  for (const f of script().frames) {
    if (f.save === null || PAGES_OF_WORDS.test(f.id)) continue;
    for (const form of ["desk", "phone"] as const) {
      const markup = pageOf(f, form);
      const at = `${f.id} on a ${form}`, fight = markup.includes('data-region="fight"');
      if (fight) fights.add(at);
      const open: Record<string, string>[] = [];
      for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
        if (m[5] !== undefined) {
          const said = plain(m[5]);
          if (fight && /\d/.test(said) && !open.some((a) => explains(a) || a["#tag"] === "style" || /visibility:\s*hidden/.test(a["style"] ?? "") || A_CARD.some((k) => k in a))) mute.push({ frame: at, said: `${said} in ${open.slice(-4).map((a) => `<${a["#tag"]}${Object.keys(a).filter((k) => k.startsWith("data-")).map((k) => ` ${k}`).join("")}>`).join("")}` });
          if (!/[.!?]["”]?$/.test(said) || said.split(" ").length < 4 || ASKS.has(said)) continue;
          if (open.some((a) => SPEAKS.some((k) => k in a) || REGIONS.has(a["data-region"] ?? "") || a["#tag"] === "style" || a["data-words"] === "rules" || a["data-words"] === "title")) continue;
          if (unnamed(said) === "") continue;
          stands.push({ frame: at, said });
        } else if (m[1] === "/") {
          const shut = open.pop();
          if (shut?.["#lets"] !== undefined) passed.push({ frame: at, said: shut["#lets"] });
        } else if (m[4] !== "/" && !/^(br|hr|img|input|link|meta)$/.test(m[2]!)) {
          const attrs: Record<string, string> = { "#tag": m[2]! };
          for (const a of m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[a[1]!] = a[2] ?? "";
          attrs["#press"] = /pointer-events:\s*(\w+)/.exec(attrs["style"] ?? "")?.[1] ?? open.at(-1)?.["#press"] ?? "auto";
          open.push(attrs);
          if (attrs["#press"] !== "none") for (const a of open) delete a["#lets"];
          else if (attrs["data-tip"] !== undefined && !open.some((a) => "data-card-uid" in a || (form === "phone" && a["data-region"] === "fight"))) attrs["#lets"] = plain(attrs["data-tip"]);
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

  // Regression (2026-12-23): on a desk no trophy of his could be pointed at, on any page: the corners of the viewfinder let
  // every press through to the page, and the trophies in them had not been told to take theirs.
  it("are reached by a pointer", () => {
    expect([...new Set(passed.map((x) => `${x.frame.replace(/^.* on/, "on")}: ${x.said}`))]).toEqual([]);
  });

  // Regression (a stranger's run, 2026-12-24): he pointed at the bars' number to learn whether they stay, and learned nothing.
  // Every number on a fight's page explains itself where it is pointed at, on a desk and on a phone.
  it("stand behind every number on the page of a fight", () => {
    for (const id of ["fight", "boss", "marks", "burst-forecast"]) for (const form of ["desk", "phone"]) expect([...fights], id).toContain(`${id} on a ${form}`);
    expect([...new Set(mute.map((x) => x.said))].map((said) => `${mute.find((x) => x.said === said)!.frame}: ${said}`)).toEqual([]);
    const bars = behind.filter((x) => /^Bars: \d/.test(x.title));
    expect(bars.length).toBeGreaterThan(20);
    expect(bars.filter((x) => !/stay up from turn to turn until the door shuts|only \d+ of the \d+ up count/.test(x.said))).toEqual([]);
  });

  // Regression (2026-12-23): "Your scares and your noise raise he" stood under the meter of every man and of O5.
  it("speak of a man and a woman as one does", () => {
    expect(behind.length).toBeGreaterThan(1000);
    expect([...new Set(behind.filter((x) => /\b(?:raises?|frightens?|calms?|to|of|with|on|at|past|for|from|behind) (?:he|she)\b(?! (?:is|has|had|was|holds?|hits?|does|lets?|breaks?|wants?))/.test(x.said)).map((x) => x.said))]).toEqual([]);
  });

  // Two sentences at the most: what it is or what happens next, and what it costs or gives.
  it("are two sentences at the most behind the pointer", () => {
    const long = behind.filter((x) => !OWN.has(x.title) && unnamed(x.title) !== "" && !THINGS.has(x.title) && !givesTrophy(x.said) && sentences(unnamed(x.said).replace(PRESS, "")) > 2);
    expect([...new Set(long.map((x) => `${x.frame} :: ${x.title} :: ${x.said}`))]).toEqual([]);
  });

  // About 30 words, and never over 45: End turn on a cage that bursts was 50 (2026-12-23).
  it("are 45 words at the most behind the pointer", () => {
    const long = behind.filter((x) => !OWN.has(x.title) && unnamed(x.title) !== "" && !givesTrophy(x.said) && x.said.replace(PRESS, "").split(" ").length > 45);
    expect([...new Set(long.map((x) => `${x.frame} :: ${x.title} :: ${x.said}`))]).toEqual([]);
  });

  // Regression (2026-12-23): on a desk a thing in the cage could not be pointed at: the cage, over it, answered for it.
  it("are a caged thing's own on a desk, over the cage's", () => {
    const f = script().frames.find((x) => x.id === "shut-ready")!;
    const markup = pageOf(f, "desk");
    const inside = [...markup.matchAll(/data-line-in-cage="([^"]+)"/g)].map((m) => m[1]!);
    expect(inside.length).toBeGreaterThan(0);
    const box = (tag: string): number => Number(/z-index:\s*(\d+)/.exec(tag)?.[1] ?? 0);
    const cage = box(/<[^>]*data-open-cage=[^>]*>/.exec(markup)![0]);
    for (const fig of inside) expect(box(new RegExp(`<[^>]*data-figure-tip="${fig}"[^>]*>`).exec(markup)![0]), fig).toBeGreaterThan(cage);
  });

  // A thing says what it does and what it does next. Until 2026-12-23 every one of them said its Fright too, which its bar
  // says, and that the door shuts on it, which its sign says: 50 words where 25 are its own.
  it("are not said again by the thing they stand on", () => {
    const things = behind.filter((x) => THINGS.has(x.title) && !/^Fright \d/.test(x.said));
    expect(things.length).toBeGreaterThan(100);
    expect([...new Set(things.filter((x) => /\bLoose\. |Fright \d+ of \d+|the door shuts on/.test(x.said)).map((x) => `${x.frame} :: ${x.title} :: ${x.said}`))]).toEqual([]);
  });
});
