// The page of what a fight or a stop gives (offer.ts, offer.tsx): everything on it stands whole, off the rest and off the
// lever, at every size it is played at and with every fitting's words; nothing on it is too small to read or to press; and
// the way on is the fight's own lever, which a hurried press never pulls. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/offer.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import type { DesignBox, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { fitting } from "../../content/keys.ts";
import { CARD_CSS } from "../cardwords.ts";
import { rowWith } from "../come.ts";
import client from "../index.tsx";
import { landLay } from "../land.tsx";
import { leverPlace } from "../layout.tsx";
import { handAt } from "../lever.tsx";
import type { Lies, OfferLay } from "../offer.ts";
import { PLATE_LINE, linesOf, offerLay, offerUnder } from "../offer.ts";
import { leverAt } from "../near.ts";
import { phoneLeverPlace } from "../phone/fight.tsx";
import { TAP } from "../phone/rect.tsx";
import type { Model } from "../shape.tsx";
import { wayKeys, wayOn } from "../way.tsx";
import { FITTINGS, PHONES, attr, boxAt, drawnAt, frameOf, tagsWith } from "./page-at.tsx";

const DESKS: readonly Size[] = [{ w: 1920, h: 1080 }, { w: 1728, h: 934 }, { w: 1440, h: 900 }, { w: 1280, h: 720 }, { w: 1024, h: 768 }];
const BOXES = [...DESKS.map((s) => [`${s.w}x${s.h}`, boxAt(s, "desk")] as const), ...PHONES.map((s) => [`phone ${s.w}x${s.h}`, boxAt(s)] as const)];
const railOf = (box: DesignBox): number => landLay({ obs: null, shown: null }, box, offerUnder(box)).rail;
const laid = (box: DesignBox, lies: Lies): OfferLay => offerLay(box, railOf(box), lies);
/** Every fitting there is, `n` side by side. */
const LOADS = (n: number): readonly Lies[] => FITTINGS.map((_, i) => ({ fittings: Array.from({ length: n }, (_, k) => FITTINGS[(i + 7 * k) % FITTINGS.length]!) }));
const LIES: readonly Lies[] = [{ tickets: 1 }, { tickets: 2 }, { tickets: 3 }, { tickets: 4 }, ...LOADS(2), ...LOADS(3)];
const things = (l: OfferLay): readonly Rect[] => [...l.tickets, ...l.fittings.map((f) => f.r)];
const right = (r: Rect): number => r.x + r.w;

describe("what is offered", () => {
  it.each(BOXES)("stands whole on the page, each off the next, off the lever and under the rail: %s", (where, box) => {
    for (const lies of LIES) {
      const l = laid(box, lies);
      const rects = things(l);
      rects.forEach((r, i) => {
        expect(r.x, where).toBeGreaterThanOrEqual(0);
        expect(r.y, where).toBeGreaterThan(railOf(box));
        expect(r.y + r.h, where).toBeLessThanOrEqual(box.size.h);
        expect(right(r), where).toBeLessThanOrEqual(leverAt(box).r.x);
        if (i > 0) expect(right(rects[i - 1]!), where).toBeLessThan(r.x);
        expect(Math.min(r.w, r.h), where).toBeGreaterThanOrEqual(box.form === "phone" ? TAP : 40);
      });
    }
  });

  it.each(BOXES)("has every fitting's words whole on its plate: %s", (where, box) => {
    for (const n of [2, 3])
      for (const lies of LOADS(n)) {
        if (!("fittings" in lies)) continue;
        laid(box, lies).fittings.forEach((f, i) => {
          const { name, text } = lies.fittings[i]!;
          const lines = linesOf(text, f.px.words, f.plate.w - 2 * f.pad[0] - 6);
          expect(f.pad[1] * 2 + 6 + f.px.name + lines * f.px.words * PLATE_LINE, `${name} of ${n} at ${where}`).toBeLessThanOrEqual(f.plate.h + 1);
        });
      }
  });

  // The Mac, 2026-12-23: nothing one has to read stands under 16 px at 1728 wide, or 11.5 on the phone.
  it("is written at 16 px at 1728 by 934 and at 11.5 on a phone 844 by 390, every fitting", () => {
    const small = (box: DesignBox, least: number) => [2, 3].flatMap((n) => LOADS(n).flatMap((lies, i) => (laid(box, lies).fittings.some((f) => f.px.words < least) ? [`${n} with ${FITTINGS[i]!.name}`] : [])));
    expect(small(boxAt({ w: 1728, h: 934 }, "desk"), 16)).toEqual([]);
    expect(small(boxAt({ w: 844, h: 390 }), 11.5)).toEqual([]);
  });

  it("says what a fight paid on the car's side, whole over the page's foot, and leaves it off under three plates", () => {
    for (const [where, box] of BOXES)
      for (const lies of LIES) {
        const l = laid(box, lies);
        if (things(l).length > 2 && l.fittings.length > 0) expect(l.side, where).toBeNull();
        else expect(l.side!.y + l.side!.px, where).toBeLessThanOrEqual(box.size.h);
      }
  });
});

describe("the mark of a card's rarity", () => {
  // Regression (a player's look, 2026-12-24): the name's strip, drawn over the whole head of the card, took the pointer,
  // and the diamond said what taking the card does.
  it("has its own words under the mouse, and nothing drawn over it takes the pointer", () => {
    const { markup } = drawnAt("reward", { w: 1728, h: 934 }, "desk");
    const marks = tagsWith(markup, { "data-rarity-mark": null });
    expect(marks.length).toBeGreaterThan(0);
    for (const m of marks) {
      expect(attr(m, "data-tip")).toMatch(/^(Uncommon|Rare)$/);
      const over = markup.slice(markup.indexOf(m) + m.length).match(/<span data-head=""[^>]*>/)![0];
      expect(over).not.toContain("pointer-events");
    }
    expect(/\[data-head\] \{([^}]*)\}/.exec(CARD_CSS)![1]).toContain("pointer-events: none");
  });
});

describe("the way on from an offer", () => {
  it("is the fight's own lever, in the fight's own place", () => {
    for (const [where, box] of BOXES) expect(leverAt(box), where).toMatchObject(box.form === "phone" ? phoneLeverPlace(box.size) : leverPlace(box.size));
  });

  it("is the one control beside the offer, and no heading is seen", () => {
    for (const [frame, key] of [["reward", "skipCard"], ["reward-relic", "leaveRelic"]] as const)
      for (const form of ["desk", "phone"] as const) {
        const { markup, model } = drawnAt(frame, form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form);
        const where = `${frame} on a ${form}`;
        expect(wayOn(model)!.key, where).toBe(key);
        const page = markup.slice(markup.indexOf('data-region="reward"'));
        expect([...page.matchAll(/data-action-key="([^"]+)"/g)].map((m) => m[1]).filter((k) => !/^take/.test(k!)), where).toEqual([key]);
        expect(page.match(/<h\d[^>]*>/g), where).toEqual(['<h2 class="sr-only">']);
        expect(page, where).toMatch(/aria-label="Keep rolling: Take no \w+, and go on\."/);
        expect(page, where).not.toMatch(/>(SKIP|LEAVE)</);
      }
  });

  it("is pulled as far as any notch of it, and falls home before the first", () => {
    const pulls = (a: number) => handAt(a, 150, 1, null, true)!.notch;
    expect([10, 20, 50, 80].map(pulls)).toEqual([null, "on", "on", "on"]);
  });

  it("goes by Enter where no control has the keys", () => {
    const { model } = drawnAt("reward", { w: 1728, h: 934 }, "desk");
    const sent: unknown[] = [];
    const pressed = (e: Partial<KeyboardEvent>, m: Model = model) => wayKeys!({ key: "Enter", ...e } as KeyboardEvent, m, (x) => void sent.push(x));
    expect([pressed({}), pressed({ repeat: true }), pressed({ key: "e" }), pressed({}, drawnAt("run-ways", { w: 1728, h: 934 }, "desk").model)]).toEqual([true, false, false, false]);
    expect(sent).toEqual([{ kind: "act", key: "skipCard" }]);
  });

  // Regression (a player's run on a phone, 2026-12-23): SKIP lay over END TURN's place, and a second tap on the turn that
  // won the fight gave the prize away. It lies there again, as the lever does: a row of presses begun before what is offered
  // could be seen is one row (`inARow`), however long it goes on.
  it("takes a press for one of a row that began before the offer while it goes on in one place, and for a new one after a pause or elsewhere", () => {
    const at = { x: 1560, y: 780 };
    const none = { from: Number.NEGATIVE_INFINITY, last: Number.NEGATIVE_INFINITY, at: null };
    const first = rowWith(none, 1000, at);
    const row = [1300, 1700, 2100].reduce((r, t) => rowWith(r, t, { x: at.x + 5, y: at.y }), first);
    expect(row.from).toBe(1000);
    expect(rowWith(row, 2700, at).from).toBe(2700);
    expect(rowWith(row, 2300, { x: 700, y: 600 }).from).toBe(2300);
    expect(rowWith(row, 2300, null).from).toBe(2300);
    expect(rowWith(rowWith(none, 1000, null), 1400, null).from).toBe(1000);
  });
});

describe("a Berth held while something is offered", () => {
  it("asks for its card on the chart, the very next page, and not over the offer", () => {
    const s = structuredClone(frameOf("reward").save!);
    s.inner.run.relics.push(fitting("first_class_berth"));
    const asks = (keys: readonly { readonly key: string }[]): boolean => keys.some((l) => l.key.startsWith("mech:train:berth:"));
    // The rules take it there, and saved runs have; the page does not ask.
    expect(asks(observe(game, s.inner).legal)).toBe(true);
    expect(asks(client.engine.observe(s).legal)).toBe(false);
    expect(asks(drawnAt("run-berth", { w: 1728, h: 934 }, "desk").model.legal)).toBe(true);
  });
});
