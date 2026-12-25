// 2026-12-25, the owner's ruling (BRIEF 5.166): "O5 should have her name redacted--no, seriously, everywhere it shows up as a
// black box followed by "O5" Like even in the wiki it shows up as a black box!" Over every page of a run that is hers, on a
// desk and on a phone, and over the wiki: wherever "O5" is read a box stands before it, and a voice has a word for the box.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/her-name.test.tsx

import { createElement } from "react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { NO_PAST } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { aloud } from "../../../../packages/shell/src/ui/struck-out.tsx";
import { WikiFrameView } from "../../../../packages/shell/src/wiki/frame/Frame.tsx";
import type { WikiState } from "../../../../packages/shell/src/wiki/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Entries, FoeEntry } from "../../../../packages/wiki/src/entries.ts";
import { noEntries } from "../../../../packages/wiki/src/entries.ts";
import { O5 } from "../../content/her-name.ts";
import { BOSSES_LATER } from "../acts.ts";
import { Book, NO_HISTORY } from "../history.tsx";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { script } from "./scripted.ts";

const HER = BOSSES_LATER.enemies.director as string;
const SIZES = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;

function boxAt(form: "desk" | "phone", size: { readonly w: number; readonly h: number }): DesignBox {
  const b = boxFor(size, form, client.fillsWindow);
  if (!b.ok) throw new Error(`no box for a ${form}`);
  return b.box as DesignBox;
}
function storeOf(save: unknown): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  if (save !== null) store.loadFixture(structuredClone(save) as BeastState);
  return store;
}
const drawn = (store: Store<Shape>, box: DesignBox, page: ReactNode): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, page)));

/** Where her name is read in a page and is not as it has to be: a text with no box before it or none a voice can say, a label with none. */
function bare(markup: string): readonly string[] {
  const page = markup.replace(/data:[a-z]+\/[^"')\s]*/g, "");
  const around = (at: number): string => page.slice(Math.max(0, at - 90), at + 12);
  return [...page.matchAll(/O[-‑]?5\b/g)].flatMap(({ index: at }) => {
    const inTag = page.lastIndexOf("<", at) > page.lastIndexOf(">", at);
    return (inTag ? page.slice(0, at).endsWith(O5.slice(0, -2)) : /data-struck-out="">█+<\/span>\u00a0$/.test(page.slice(0, at))) ? [] : [around(at)];
  });
}
const named = (markup: string): boolean => markup.includes(O5.slice(0, 3));

describe("O5's name", () => {
  it("is a black box and O5 on every page of a run that has her in it", () => {
    const hers = script().frames.filter((f) => f.save !== null && JSON.stringify(f.save).includes(BOSSES_LATER.cases.director as string));
    const pages = hers.flatMap((f) => SIZES.map(([form, size]) => ({ at: `${f.id}, ${form}`, html: drawn(storeOf(f.save), boxAt(form, size), createElement(Page, { box: boxAt(form, size) })) })));
    expect(pages.flatMap(({ at, html }) => bare(html).map((x) => `${at}: ${x}`))).toEqual([]);
    expect(pages.filter(({ html }) => named(html)).length).toBeGreaterThan(3);
  });

  it("is the same in the Site's book", () => {
    const store = storeOf(null), box = boxAt("desk", SIZES[0][1]);
    const book = drawn(store, box, createElement(Book as never, { box, model: { ...store.getSnapshot().model, history: { ...NO_HISTORY, book: [HER] } }, send: () => {} } as never));
    expect([named(book), bare(book)]).toEqual([true, []]);
  });

  describe("in the wiki", () => {
    afterEach(() => vi.unstubAllGlobals());
    it("is the same over her page, in the lists, in a link to her and in what a line finds", async () => {
      vi.stubGlobal("location", { origin: "http://localhost", pathname: "/beast/" });
      const her: FoeEntry = { id: HER, name: O5, act: 2, role: "boss", health: { regular: "175" }, rule: `${O5} asks to be blocked whole.`, fights: ["hers"], asks: ["O5"] };
      const course = { turns: [{ signs: [] }] };
      const e = { ...noEntries({ id: "beast", title: "Everybody Back In" }), foes: [her], fights: [{ id: "hers", name: O5, act: 2, kind: "boss", rows: [{ foe: HER, regular: course }] }], pages: [{ id: "one", name: `Who is ${O5}?`, text: [`Ask [[e:${HER}|${O5}]].`] }] } as unknown as Entries;
      const dress = (await import("../skin-wiki.tsx")).DRESS, box = boxAt("desk", SIZES[0][1]);
      for (const page of [`e:${HER}`, "/foes", "u:one", "/words", "?O5"]) {
        const html = drawn(storeOf(null), box, createElement(WikiFrameView, { state: { stack: [page], why: null } as unknown as WikiState, entries: e, dress }));
        expect([page, bare(html)]).toEqual([page, []]);
      }
    });
  });

  it("is hers in what a browser remembers from before she had it", () => {
    const storage = memoryStore();
    writePast(storage, client.ns, { ...NO_PAST, last: [{ won: false, difficulty: "hard", at: null, where: "in act 2", by: "O-5", foe: HER }] });
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
    expect(store.past.last.map((r) => r.by)).toEqual([O5]);
  });

  it("is said by a voice", () => {
    expect([aloud(`Play Duck on ${O5}`), aloud(`${O5}'s room`), aloud("Play Duck")]).toEqual(["Play Duck on redacted, O5", "redacted, O5's room", "Play Duck"]);
  });
});
