// Beast's pages drawn on a phone's box (the YARD kit, beast stage 2, 2026-12-19): each page's markup, rendered through
// the shell's Page at the phone sizes the kit names and the shell's shortest (712 by 300), stands its parts where the
// phone's layouts put them (phone/fight.tsx, phone/pages.tsx), every tap target a finger's size; the words that name a
// mouse's gesture name a finger's for touch and stay the desk's for a mouse. The desk's own pages are the other tests';
// the layouts' own rules are test/phone-layout.test.tsx's. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-pages.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { GameShape, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { InputKind } from "../../../../packages/shell/src/app/input.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { PILE_OPENS } from "../fight.tsx";
import client from "../index.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { HERO } from "../shape.tsx";
import { layoutOf, pageObs } from "../table.tsx";
import { rewardParts } from "../views.tsx";
import { phoneHandSlots } from "../phone/fight.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { shutInOf } from "../offer.tsx";
import { phoneRewardLayout } from "../phone/pages.tsx";
import { PHONE_SIZES, TAP } from "../phone/rect.tsx";
import { barNeedsOf } from "../phone/views.tsx";
import { sayFor } from "../phone/words.tsx";
import { script } from "./scripted.ts";

/** The kit's four phones and the shell's shortest phone box. */
const PHONES: readonly Size[] = [{ w: 712, h: 300 }, ...PHONE_SIZES];

afterEach(() => setInputKind("mouse", undefined));

/** The client's frames, played once for the file. */
let played: ReturnType<typeof script>["frames"] | null = null;
const frame = (id: string): BeastState => {
  played ??= script(null).frames;
  const f = played.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as BeastState;
};

function phoneBox(size: Size) {
  const b = boxFor(size, "phone");
  if (!b.ok) throw new Error(`no phone box at ${size.w} by ${size.h}`);
  expect(b.box.form).toBe("phone");
  return b.box;
}

/** A store on `state` (`then` may move it on), and its page's markup on a phone's box of `size`, as App gives it. */
function onPhone(state: BeastState, size: Size, kind: InputKind = "mouse", then?: (store: Store<Shape>) => void): { readonly markup: string; readonly model: Model; readonly box: ReturnType<typeof phoneBox> } {
  setInputKind(kind, undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  store.settleNow();
  then?.(store);
  const box = phoneBox(size);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  return { markup, model: store.getSnapshot().model as unknown as Model, box };
}

/** The opening tags in markup that carry every attribute given (a value of null: the attribute at all). */
const tagsWith = (markup: string, attrs: Readonly<Record<string, string | null>>): string[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => (v === null ? new RegExp(` ${k}(=|[ >])`).test(t) : t.includes(`${k}="${v}"`))));

/** A tag's box as its style places it. */
const boxOf = (tag: string): Rect => {
  const n = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)(?:px|(?=[;"]))`).exec(tag)?.[1]);
  return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
};

const near = (a: Rect, b: Rect, what: string): void => {
  for (const k of ["x", "y", "w", "h"] as const) expect(Math.abs(a[k] - b[k]), `${what}: ${k} ${a[k]} against ${b[k]}`).toBeLessThanOrEqual(1);
};

const at = (s: Size): string => `${s.w}x${s.h}`;
const attr = (tag: string, k: string): string | null => new RegExp(` ${k}="([^"]*)"`).exec(tag)?.[1]?.replaceAll("&#x27;", "'").replaceAll("&amp;", "&") ?? null;
/** Every tooltip line the markup carries (`data-tip-line`). */
const tipLines = (markup: string): string[] => [...markup.matchAll(/ data-tip-line="([^"]*)"/g)].map((m) => m[1]!.replaceAll("&#x27;", "'").replaceAll("&amp;", "&").replaceAll("&quot;", '"'));
const MOUSE_WORDS = /\b(right-)?click(ed|s)?\b/i;

describe("the fight on a phone", () => {
  it("stands the hand's tabs, the columns, the captions and the ends where the layout puts them, each a finger's size", () => {
    for (const s of PHONES) {
      const { markup, model, box } = onPhone(frame("fight"), s);
      const l = layoutOf(model, box) as PhoneFightLayout | null;
      expect(l !== null && "phone" in l, at(s)).toBe(true);
      if (l === null) continue;
      // The hand: tabs, none of the desk's fanned cards.
      const tabs = tagsWith(markup, { "data-tab": null });
      expect(tabs.length, at(s)).toBeGreaterThan(0);
      const names = tabs.map((t) => attr(t, "aria-label")!.split(": ")[0]!);
      const slots = phoneHandSlots(l, names);
      // Each is named whole (names.ts).
      const drawn = [...markup.matchAll(/data-tab-name=""[^>]*>(.*?)<\/span><\/span>/g)].map((m) => [...m[1]!.concat("</span>").matchAll(/>([^<]*)<\/span>/g)].map((x) => x[1]!).join(" "));
      expect(drawn, at(s)).toEqual(names);
      tabs.forEach((t, i) => {
        near(boxOf(t), slots.slots[i]!, `${at(s)} tab ${i + 1}`);
        expect(Math.min(slots.slots[i]!.w, slots.slots[i]!.h), `${at(s)} tab ${i + 1}`).toBeGreaterThanOrEqual(TAP);
      });
      // A column for him, the cage and each thing the page shows, a finger wide, where the layout stands it.
      const columns = tagsWith(markup, { "data-column-of": null });
      const want = [{ id: HERO, r: l.phone.heroColumn }, { id: "cage", r: l.phone.cageColumn }, ...l.phone.columns.filter((c) => c.id !== HERO && c.id !== "cage")];
      for (const c of want) {
        const tag = columns.find((t) => attr(t, "data-column-of") === c.id);
        if (tag === undefined && c.id !== HERO && c.id !== "cage") continue;
        expect(tag, `${at(s)} ${c.id}'s column`).toBeDefined();
        near(boxOf(tag!), c.r, `${at(s)} ${c.id}'s column`);
        expect(c.r.w, `${at(s)} ${c.id}'s column`).toBeGreaterThanOrEqual(TAP);
      }
      expect(columns.length, at(s)).toBeGreaterThanOrEqual(3);
      // The captions' band and the ends, at the layout's.
      const captions = tagsWith(markup, { "data-region": "captions" });
      if (captions.length > 0) near(boxOf(captions[0]!), l.phone.caption, `${at(s)} captions`);
      const ends = tagsWith(markup, { "data-region": "ends" });
      expect(ends.length, at(s)).toBe(1);
      near(boxOf(ends[0]!), l.ends, `${at(s)} ends`);
      expect(l.ends.h, at(s)).toBeGreaterThanOrEqual(TAP);
      expect(tagsWith(markup, { "data-control": "end-turn" }).length, at(s)).toBe(1);
    }
  });

  // Regression (beast-phone's touch play, 2026-12-19): a step on the plan into a fight threw as the fight was drawn
  // ("Cannot read properties of undefined (reading 'hp')"), and the page went blank: a thing the layout stands while
  // the page has not shown it yet (the presented view's things still coming in) had its column's words read from no
  // enemy. It draws no column for it, as the desk draws no tooltip for it.
  it("draws a fight whose things the page has not shown yet", () => {
    for (const s of PHONES) {
      const { model, box } = onPhone(frame("fight"), s);
      const enc = model.view?.encounter;
      expect(enc, "the fight's presented view").toBeDefined();
      const coming = { ...model, view: { ...model.view!, encounter: { ...enc!, enemies: [] } } } as Model;
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(client.views.fight as never, { model: coming, send: () => {}, box } as never))));
      expect(markup, at(s)).toContain('data-region="fight"');
      const columns = tagsWith(markup, { "data-column-of": null }).map((t) => attr(t, "data-column-of"));
      expect(columns, at(s)).toContain(HERO);
      expect(columns, at(s)).toContain("cage");
    }
  });
});

describe("the run's pages on a phone", () => {
  it("stands the reward's cards at the layout's faces, each a tap's whole, and its way on in the column", () => {
    for (const s of PHONES) {
      const { markup, model, box } = onPhone(frame("reward"), s);
      const o = pageObs(model)!;
      const parts = rewardParts(model);
      expect(parts.cards.length, at(s)).toBeGreaterThan(0);
      const faces = tagsWith(markup, { "data-card-zone": "reward" }).filter((t) => /data-control="face-/.test(t));
      expect(faces.length, at(s)).toBe(parts.cards.length);
      const l = phoneRewardLayout(box.size, {
        bar: barNeedsOf(o),
        cell: shutInOf(o).length > 0,
        cards: parts.cards.length,
        paid: o.paid !== undefined,
        ways: parts.plain.length,
      });
      for (const t of faces) {
        expect(boxOf(t).w, at(s)).toBe(l.face.w);
        expect(boxOf(t).h, at(s)).toBe(l.face.h);
        expect(Math.min(l.face.w, l.face.h)).toBeGreaterThanOrEqual(TAP);
      }
      // Regression (beast-phone's touch play, 2026-12-19): a tap on a face opened the tooltip of a mark in its words
      // (its kind, a keyword) and not its sheet. Nothing drawn inside the face takes a pointer.
      for (const m of markup.matchAll(/data-control="face-\d+"[^>]*>(<[^>]*>)/g)) expect(m[1]).toContain("pointer-events:none");
      for (const w of tagsWith(markup, { "data-way": null })) {
        expect(boxOf(w).h, at(s)).toBeGreaterThanOrEqual(TAP);
        expect(boxOf(w).y + boxOf(w).h, at(s)).toBeLessThanOrEqual(s.h);
      }
    }
  });
});

describe("the words for the hand that plays", () => {
  it("names no mouse gesture on touch in the fight, the reward, the shop or the plan, and keeps the mouse's words for a mouse", () => {
    const s = { w: 844, h: 390 };
    for (const id of ["fight", "reward", "shop", "run-1a", "study"]) {
      const touch = tipLines(onPhone(frame(id), s, "touch").markup);
      const mouse = tipLines(onPhone(frame(id), s, "mouse").markup);
      expect(touch.length, id).toBe(mouse.length);
      expect(touch.filter((x) => MOUSE_WORDS.test(x)), id).toEqual([]);
      // Each line the same on both but for the gesture's words.
      touch.forEach((x, i) => expect(x, id).toBe(sayFor("touch", mouse[i]!)));
    }
    // The mouse's own words where a mouse plays: the fight's piles, the faces on the reward.
    expect(tipLines(onPhone(frame("fight"), s, "mouse").markup).some((x) => x.includes(PILE_OPENS))).toBe(true);
    expect(tipLines(onPhone(frame("reward"), s, "mouse").markup).some((x) => x.endsWith("Click it to read it whole."))).toBe(true);
    expect(tipLines(onPhone(frame("reward"), s, "touch").markup).some((x) => x.endsWith("Tap it to read it whole."))).toBe(true);
  });
});
