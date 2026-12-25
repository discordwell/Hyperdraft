// 2026-12-24, the owner, for every game: "cards should show if they have an upgrade or not. Little + next to the card
// title!" Every scripted page is drawn with every card on it fixed, in her deck, in the fight and among what is offered,
// on the desk and on a phone, and no card's name may then stand anywhere without its +: not on a card, in a tooltip, in a
// label or in a sentence; nor may a card's picture stand alone without one. A page that forgets it fails here, named with
// what it said. client/card-plus.tsx says what to draw or to say instead. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/card-plus.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { cardDef, topTier } from "../../../../packages/core/src/index.ts";
import type { CardId } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { FrameRecord, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Drawer } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { signsGo } from "../card-plus.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { ART, DRAWER } from "../shape.tsx";

const FORMS = [["desk", 1728, 934], ["phone", 844, 390]] as const;

/** Cards that can be fixed, by their names, the longest first: "Long Rail" is no "Rail". */
const NAMES = Object.values(game.content.cards).filter((c) => c.type !== "junk").map((c) => c.name).sort((a, b) => b.length - a.length);

/** The pictures of the same. */
const PICTURED = new Set(Object.values(game.content.cards).filter((c) => c.type !== "junk").map((c) => ART.card(c.id as never)));

/** The same save with every card in it fixed, wherever one stands with its tier: her deck, the piles, an offer, a shelf. */
function allFixed<T>(save: T): T {
  const copy = structuredClone(save);
  const visit = (x: unknown): void => {
    if (x === null || typeof x !== "object") return;
    const c = x as { readonly card?: unknown; tier?: unknown };
    if (typeof c.card === "string" && typeof c.tier === "number" && game.content.cards[c.card as CardId] !== undefined && cardDef(game.content, c.card as CardId).type !== "junk") c.tier = topTier(game);
    // What is said of a run lost is written down as it is lost (client/diary.ts), with the card as it was then.
    if ("hindsight" in x) x.hindsight = null;
    for (const v of Object.values(x)) visit(v);
  };
  visit(copy);
  return copy;
}

/** A frame's page, with the drawer it opens over it. */
function drawn(f: FrameRecord, form: (typeof FORMS)[number], drawer = f.tags.find((t) => t.startsWith("drawer:"))?.slice("drawer:".length)): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(allFixed(f.save) as Shape["state"]);
  store.settleNow();
  client.frames.place(f.tags, (i) => store.send(i));
  store.settleNow();
  const b = boxFor({ w: form[1], h: form[2] }, form[0] === "phone" ? "phone" : undefined);
  if (!b.ok) throw new Error(b.reason);
  const { model } = store.getSnapshot(), D = drawer === undefined ? undefined : client.views.drawers[drawer];
  const layers: ReactNode[] = [
    createElement(Page, { key: "page", box: b.box }),
    D === undefined ? null : createElement(Drawer, { key: "drawer", title: drawer!, kind: drawer!, children: createElement(D, { box: b.box, model, send: () => {} }) }),
  ];
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, ...layers));
}

const GAP = "\u0001";
const plainText = (s: string): string => s.replace(/[\u00ad\u2060]/g, "").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
/** Everything a page says: what stands on it, a gap where one element ends and the next begins, and each thing's label and explanation. */
const saidOn = (html: string): readonly string[] => [
  plainText(html.replace(/<style[^>]*>.*?<\/style>/gs, "").replace(/<[^>]*>/g, GAP)),
  ...[...html.matchAll(/ (?:aria-label|data-tip|data-tip-line)="([^"]*)"/g)].map((m) => plainText(m[1]!)),
];

const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/**
 * A name that stands with no + behind it; a + with a number after it is what the card gives, a card a foe hands her comes as it is,
 * and "an Ollie" and "a plain Ollie" are any. */
const BARE = new RegExp(`(?<![\\w']|[Hh]ands you |An |A plain )(?=(${NAMES.map((n) => escaped(n).replace(/ /g, `[\\s${GAP}]+`)).join("|")}))\\1(?![\\w'])(?!${GAP}*\\+(?!\\d))`, "g");

/** The card names a page says bare, each with the words round it. */
function bareNames(html: string): readonly string[] {
  return saidOn(html).flatMap((s) => [...s.matchAll(BARE)].map((m) => `${m[1]!.replaceAll(GAP, "")}: "${s.slice(Math.max(0, m.index - 30), m.index + m[0].length + 20).replaceAll(GAP, "|")}"`));
}

/** The pictures of cards that stand with neither a + nor a name that has one: each by the element round it that holds no other card. */
function barePictures(html: string): readonly string[] {
  type El = { readonly from: number; to: number; readonly parent: El | null; readonly tag: string };
  const all: El[] = [], pictures: { readonly key: string; readonly el: El }[] = [];
  let at: El = { from: 0, to: html.length, parent: null, tag: "" };
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
    if (m[1] === "/") {
      at.to = m.index;
      at = at.parent!;
      continue;
    }
    const el: El = { from: m.index, to: m.index + m[0].length, parent: at, tag: m[0] };
    all.push(el);
    const key = /data-art="([^"]*)"/.exec(m[3]!)?.[1];
    if (key !== undefined && PICTURED.has(key)) pictures.push({ key, el });
    if (m[4] !== "/" && !["img", "br", "input", "hr"].includes(m[2]!)) at = el;
  }
  return pictures.flatMap(({ key, el }) => {
    // A phone's sign for the deck has three pictures of 9 px: no card one could tell.
    if (Number(/[;"]width:([\d.]+)px/.exec(el.parent?.tag ?? "")?.[1] ?? 99) < 16) return [];
    let round = el;
    while (round.parent !== null && pictures.filter((p) => p.el.from >= round.parent!.from && p.el.from < round.parent!.to).length === 1) round = round.parent;
    const inside = html.slice(round.from, round.to);
    return inside.includes("data-plus=") || NAMES.some((n) => plainText(inside.replace(/<[^>]*>/g, "")).includes(`${n}+`)) ? [] : [`${key} in ${round.tag.slice(0, 160)}`];
  });
}

describe("a fixed card bears its + wherever it stands or is spoken of", () => {
  const frames = client.frames.scripted().filter((f) => f.save !== null);
  const seen = { names: 0, pictures: 0 };

  for (const form of FORMS)
    it(`on every page, on ${form[0] === "phone" ? "a phone" : "the desk"}`, () => {
      const bare = new Map<string, string>();
      for (const f of frames) {
        const html = drawn(f, form);
        seen.names += NAMES.filter((n) => html.includes(n)).length;
        seen.pictures += html.split(`data-art="${ART.card("" as never)}`).length - 1;
        // One of the undercity's boards is called as a card is.
        const names = bareNames(html).filter((x) => !(f.id === "board-encore" && x.startsWith("Encore:")));
        for (const x of [...names, ...barePictures(html)]) if (!bare.has(x)) bare.set(x, f.id);
      }
      expect([...bare].map(([x, id]) => `${id}: ${x}`)).toEqual([]);
    });

  it("in the list of her deck and of each pile", () => {
    const f = frames.find((x) => x.id === "fight-line")!;
    for (const form of FORMS) for (const d of [DRAWER.deck, DRAWER.draw, DRAWER.discard]) {
      const html = drawn(f, form, d);
      expect([...bareNames(html), ...barePictures(html)], `${d} on ${form[0]}`).toEqual([]);
    }
  });

  it("and the pages say names and show pictures to look at", () => {
    expect(seen.names).toBeGreaterThan(100);
    expect(seen.pictures).toBeGreaterThan(100);
  });
});

// With five Styles in play on a phone each plate was a sign, the same on all five, and no letter of a name (2026-12-24).
describe("a phone's full row of Styles in play", () => {
  it("gives up its signs before the first letters of a name", () => {
    const of = (shown: number, whole: number) => ({ shown, whole });
    expect(signsGo([0, 0, 0, 0, 0].map((shown) => of(shown, 70)))).toBe(true);
    expect(signsGo([of(60, 60), of(12, 80)])).toBe(true);
    expect(signsGo([of(40, 90), of(52, 52)])).toBe(false);
  });

  it("keeps a name that is short by itself, and its sign", () => {
    expect(signsGo([{ shown: 15, whole: 15 }])).toBe(false);
  });
});
