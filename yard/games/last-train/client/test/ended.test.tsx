// A run's last page (ended.tsx, ends.ts, punched.tsx), and what the client keeps for it (engine.tsx `went`). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/ended.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import { STOPS, lostLayout, lostRail, wonLayout } from "../ends.ts";
import { PLACE } from "../phone/fight.tsx";
import { PHONE_GRID, TAP, TEXT_LEAST, inside, least, meets, textW, wrap } from "../phone/rect.tsx";
import type { Running } from "../scene.tsx";
import { stageScene } from "../scene.tsx";
import type { LtState } from "../shape.tsx";
import { PHONES, drawnAt, frameOf, redraw, tagsWith } from "./page-at.tsx";

const NAMES = [...new Set(Object.values(game.content.enemies).map((e) => e.name))];
const DESKS: readonly Size[] = [1024, 1280, 1440, 1665, 1800].flatMap((w) => [768, 860, 900].map((h) => ({ w, h })));
const PAGES: readonly (readonly [Form, readonly Size[]])[] = [["desk", DESKS], ["phone", PHONE_GRID]];

function apart(parts: Readonly<Record<string, Rect>>, box: Size, where: string): void {
  const all = Object.entries(parts);
  for (const [n, [name, r]] of all.entries()) {
    expect(inside(r, box), `${name} at ${where}: ${JSON.stringify(r)}`).toBe(true);
    for (const [other, q] of all.slice(n + 1)) expect(meets(r, q), `${name} over ${other} at ${where}`).toBe(false);
  }
}

describe("a run's last page", () => {
  it("stands a won run's words and buttons whole and apart, each a finger tall on a phone", () => {
    for (const [form, sizes] of PAGES)
      for (const box of sizes) {
        const l = wonLayout(box, { left: 0, right: 0 }, form, []);
        const where = `${form} ${box.w}x${box.h}`;
        const presses = { back: l.back, choose: l.choose, again: l.again, ...(l.past === null ? {} : { past: { x: l.past.x, y: l.past.y, w: 200, h: 24 } }) };
        apart({ ...presses, said: { x: l.said.x, y: l.said.y, w: l.said.w, h: l.said.px * 2.6 } }, box, where);
        expect(l.title.x >= 0 && l.title.y + l.title.px < l.rail, where).toBe(true);
        if (form === "phone") for (const [name, r] of Object.entries(presses)) if (name !== "past") expect(least(r), `${name} at ${where}`).toBeGreaterThanOrEqual(TAP);
        expect(l.said.px, where).toBeGreaterThanOrEqual(form === "phone" ? TEXT_LEAST : 16);
        for (const g of l.herd) expect(g.feet <= box.h && g.feet - g.h > 0, `${g.art} at ${where}`).toBe(true);
      }
  });

  it("stands a lost run's ticket, what beat her and every button whole and apart, wherever she fell", () => {
    for (const [form, sizes] of PAGES)
      for (const box of sizes)
        for (const act of [1, 2, 3])
          for (const stop of [1, 5, STOPS]) {
            const rail = lostRail(box, form);
            const l = lostLayout(box, form, rail, act, stop);
            const where = `${form} ${box.w}x${box.h}, act ${act} stop ${stop}`;
            const presses = { choose: l.choose, back: l.back, fresh: l.fresh };
            apart({ ...presses, ticket: l.ticket }, box, where);
            const says = { x: l.says.x, y: l.says.y, w: l.says.w, h: l.says.px * 2.2 };
            apart({ ...presses, beat: { x: l.beat.x, y: l.beat.y, w: l.beat.w, h: l.beat.foe }, ran: { x: l.ran.x, y: l.ran.y, w: l.ran.w, h: l.ran.px * 3 }, says, ticket: l.ticket }, box, where);
            // A foe's picture beside its name, in two lines at most.
            for (const name of NAMES) expect(wrap(name, l.beat.px, l.beat.w - l.beat.foe * 2 - 8, "display"), `${name} at ${where}`).toMatchObject({ fits: true, lines: expect.toSatisfy((n: number) => n * l.beat.px * 1.05 <= l.beat.foe + 3) });
            expect(l.ran.w, `room for what it did to his row at ${where}`).toBeGreaterThanOrEqual(textW(34, l.ran.px));
            expect(l.ticket.y, where).toBeGreaterThan(rail);
            expect(l.torn >= 0 && l.torn < l.ticket.w, where).toBe(true);
            if (form === "phone") for (const r of Object.values(presses)) expect(least(r), where).toBeGreaterThanOrEqual(TAP);
            expect(Math.min(l.says.px, l.ran.px), where).toBeGreaterThanOrEqual(form === "phone" ? TEXT_LEAST : 16);
          }
  });
});

/** A run that ended in its third act, its stops of the acts before as the client kept them. */
function lostLate(went: LtState["went"]): LtState {
  const won = frameOf("ending-won").save!;
  const lost = frameOf("ending-lost").save!;
  const run = { ...lost.inner.run, act: 3, map: { ...won.inner.run.map!, taken: won.inner.run.map!.taken.slice(0, 4), passed: [] } };
  return { ...lost, inner: { ...lost.inner, run } as GameState, ...(went === undefined ? {} : { went }) };
}
const ticketOf = (save: LtState): string => {
  const { store } = drawnAt("ending-lost", { w: 1440, h: 900 }, "desk");
  store.loadFixture(save);
  store.settleNow();
  return tagsWith(redraw(store, { w: 1440, h: 900 }, "desk").markup, { "data-region": "run-ticket" })[0]!;
};

describe("the land under a lost run's last page", () => {
  // Regression (a run lost on a phone without a graphics card, 2026-12-23): the painting stayed where the fight had it, and
  // her train, gone up to leave the ticket its room, stood in the air over its rails.
  it("goes up with her train where it is a painting", () => {
    for (const size of PHONES.filter((s) => s.w >= 800)) {
      const { model, box } = drawnAt("ending-lost", size, "phone");
      const scene = stageScene(model, box, "ending")!;
      const painted = Math.max(scene.rect.h, (scene.rect.w * PLACE.h) / PLACE.w);
      const line = scene.rect.h - (1 - PLACE.rail) * painted - (scene.raised ?? 0);
      expect(Math.abs(line - (scene.scenery as unknown as Running).rail), `${size.w}x${size.h}`).toBeLessThan(2);
      expect(scene.rect.h - (scene.raised ?? 0), `down to the foot at ${size.w}x${size.h}`).toBeGreaterThanOrEqual(size.h);
    }
  });
});

describe("the ticket of a lost run", () => {
  it("is punched at every stop she passed, in the acts behind her too, and says where she fell", () => {
    const here = frameOf("ending-lost").save!.inner.run;
    const { markup } = drawnAt("ending-lost", { w: 1440, h: 900 }, "desk");
    const ticket = tagsWith(markup, { "data-region": "run-ticket" })[0]!;
    expect(ticket).toContain(`data-punched="${here.map!.taken.length - 1}"`);
    expect(ticket).toContain(`aria-label="Act ${here.act}, stop ${here.map!.taken.length}"`);
    const act = Array.from({ length: STOPS }, (_, i) => ({ kind: i === STOPS - 1 ? LAST_STOP : "fight" }));
    expect(ticketOf(lostLate([act, act]))).toContain('data-punched="27"');
  });

  // A run saved before the client kept the stops behind her still has its page.
  it("stands for a run whose earlier stops nobody kept", () => {
    expect(ticketOf(lostLate(undefined))).toContain('aria-label="Act 3, stop 4"');
  });
});
