// A card that takes a target, played every way (ledger LN503, the owner: a targeted card is played by click then click,
// by a drag, by tap then tap, and by a finger's drag), in both browsers: on a fight of the game served whose hand card
// picks up on a press (skipped where none does), the card is played on its target each way, and while it is held (picked
// up, or mid-drag) the screen shows where it can go: a ring round the target that is not there at rest, whatever of the
// page draws it. A card that goes anywhere on the stage picks up by a press too since LN4015 (ui/hand/Hand.tsx); the
// hand pass plays those (../hand-walk.ts), and this one takes a card with a target.
// Until 2026-12-22 it read the ring only as a solid outline on the foe's plate, so a game that rings the figure failed it
// with every way working.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Finger, Point } from "./finger.ts";
import { ACT_MS, AIMED, fightWhere, finger, handOfPresses, opened, revision } from "./finger.ts";
import type { Gesture, ShellHooks } from "../../src/page.ts";
import { holding } from "../holding.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

/** A card, where it is pressed, and the drops it can be played on (`[data-drop]` selectors). */
type Aimed = { readonly at: Point; readonly uid: string; readonly to: readonly string[] };

/** A hand card with a target that a press picks up (an aim control holds it), whole under its centre; null where the fight has none. */
const pickable = (): Aimed | null => {
  const y = (window as unknown as { __yard: ShellHooks }).__yard;
  const parts = (g: Gesture | null): readonly Gesture[] => (g === null ? [] : g.kind === "steps" ? g.steps.flatMap(parts) : [g]);
  const drags = y.legal().flatMap((l) => parts(y.gesture(l.key)).flatMap((g) => (g.kind === "drag" ? [g] : [])));
  for (const b of document.querySelectorAll<HTMLElement>('[data-control="aim"]:not(:disabled)')) {
    const card = b.querySelector<HTMLElement>("[data-card-zone=hand]");
    if (card === null) continue;
    // The stage, where a card with no target goes, is wider than half the window; a foe's or a figure's place is not.
    const to = [...new Set(drags.filter((d) => card.matches(d.from)).map((d) => d.to))].filter((s) => (document.querySelector(s)?.getBoundingClientRect().width ?? innerWidth) < innerWidth / 2);
    if (to.length === 0) continue;
    const r = card.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height * 0.6;
    if (document.elementFromPoint(x, y)?.closest("[data-card-zone=hand]") === card) return { at: { x, y }, uid: card.getAttribute("data-card-uid")!, to };
  }
  return null;
};

/** A fight with a hand card a press picks up, or a skip where the game's fights have none. */
async function aimedFight(page: Page): Promise<Aimed> {
  await opened(page);
  const card = await fightWhere(page, pickable, handOfPresses, AIMED).catch(() => null);
  test.skip(card === null, "no hand card of the game's fights with a target picks up on a press");
  return card!;
}

/** How far from a target's place, or a foe's plate, its ring may stand, in px. */
const NEAR = 14;

/**
 * The places the card can be played on, by their centres, each with the rings drawn round it (round each of its parts, or
 * all of them together: a figure and its plate) or round a foe's plate under it: the elements whose own line, 2 px or
 * more, stands within `NEAR` of its four edges.
 */
const places = (page: Page, to: readonly string[]): Promise<(Point & { readonly rings: number })[]> =>
  page.evaluate(
    ({ to, near }) => {
      const clear = (c: string) => c === "transparent" || /,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
      const line = (w: string, s: string, c: string) => Number.parseFloat(w) >= 2 && (s === "solid" || s === "dashed") && !clear(c);
      const ringed = [...document.querySelectorAll<HTMLElement>("body *")].flatMap((el) => {
        const s = getComputedStyle(el);
        const n = Number(line(s.outlineWidth, s.outlineStyle, s.outlineColor)) + Number(line(s.borderTopWidth, s.borderTopStyle, s.borderTopColor));
        return n === 0 ? [] : [{ r: el.getBoundingClientRect(), n }];
      });
      const round = (a: DOMRect, b: DOMRect) => Math.abs(a.left - b.left) <= near && Math.abs(a.right - b.right) <= near && Math.abs(a.top - b.top) <= near && Math.abs(a.bottom - b.bottom) <= near;
      const plates = [...document.querySelectorAll("[data-plate-of]")].filter((p) => p.getAttribute("data-plate-owner") !== "hero").map((p) => p.getBoundingClientRect());
      return to.flatMap((sel) => {
        const parts = [...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect());
        const [at] = parts;
        if (at === undefined) return [];
        const x = at.left + at.width / 2;
        const [left, top] = [Math.min(...parts.map((p) => p.left)), Math.min(...parts.map((p) => p.top))];
        const whole = new DOMRect(left, top, Math.max(...parts.map((p) => p.right)) - left, Math.max(...parts.map((p) => p.bottom)) - top);
        const boxes = [...parts, whole, ...plates.filter((p) => x >= p.left && x <= p.right)];
        return [{ x, y: at.top + at.height / 2, rings: ringed.filter((g) => boxes.some((b) => round(b, g.r))).reduce((n, g) => n + g.n, 0) }];
      });
    },
    { to: [...to], near: NEAR },
  );

/** The places that show more of a ring than they did at rest. */
const lit = async (page: Page, card: Aimed, rest: readonly { readonly rings: number }[]): Promise<Point[]> => (await places(page, card.to)).filter((p, i) => p.rings > (rest[i]?.rings ?? 0));

const inHand = (page: Page, uid: string) => page.evaluate((u) => document.querySelectorAll(`[data-card-zone=hand][data-card-uid="${u}"]`).length, uid);

type Way = { readonly kind: "finger"; readonly f: Finger } | { readonly kind: "mouse" };

async function press(page: Page, way: Way, p: Point): Promise<void> {
  if (way.kind === "finger") {
    await way.f.down(p);
    await way.f.up();
  } else await page.mouse.click(p.x, p.y);
}

/** Presses the card, then a place that lit for it: the card is held and shows where it can go, then it is played. */
async function tapTap(page: Page, way: Way): Promise<void> {
  const card = await aimedFight(page);
  const before = await revision(page);
  const rest = await places(page, card.to);
  await press(page, way, card.at);
  await expect.poll(() => lit(page, card, rest).then((r) => r.length), "a target ringed while the card is held").toBeGreaterThan(0);
  const [target] = await lit(page, card, rest);
  await press(page, way, target!);
  await expect.poll(() => revision(page), { message: "the card is played", timeout: ACT_MS }).not.toBe(before);
  await expect.poll(() => inHand(page, card.uid)).toBe(0);
}

/** Drags the card onto a target: mid-drag the screen shows where it can go, and let go there it is played. */
async function dragged(page: Page, way: Way): Promise<void> {
  const card = await aimedFight(page);
  const before = await revision(page);
  // Where the targets stand, read before the card is held.
  const rest = await places(page, card.to);
  const to = rest[0]!;
  const at = (i: number) => ({ x: card.at.x + ((to.x - card.at.x) * i) / 12, y: card.at.y + ((to.y - card.at.y) * i) / 12 });
  if (way.kind === "finger") {
    await way.f.down(card.at);
    for (let i = 1; i <= 12; i++) await way.f.move(at(i));
    await way.f.move(await holding(page, to));
  } else {
    await page.mouse.move(card.at.x, card.at.y);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(at(i).x, at(i).y);
    const over = await holding(page, to);
    await page.mouse.move(over.x, over.y);
  }
  await expect.poll(() => lit(page, card, rest).then((r) => r.length), "a target ringed mid-drag").toBeGreaterThan(0);
  if (way.kind === "finger") await way.f.up();
  else await page.mouse.up();
  await expect.poll(() => revision(page), { message: "the card is played", timeout: ACT_MS }).not.toBe(before);
  await expect.poll(() => inHand(page, card.uid)).toBe(0);
}

test("a finger plays a targeted card by tap then tap", async ({ page, browserName }) => {
  await tapTap(page, { kind: "finger", f: await finger(page, browserName) });
});

test("a finger plays a targeted card by a drag onto its target", async ({ page, browserName }) => {
  await dragged(page, { kind: "finger", f: await finger(page, browserName) });
});

test.describe("by mouse", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1 });
  test("a mouse plays a targeted card by click then click", async ({ page }) => {
    await tapTap(page, { kind: "mouse" });
  });
  test("a mouse plays a targeted card by a drag onto its target", async ({ page }) => {
    await dragged(page, { kind: "mouse" });
  });
});
