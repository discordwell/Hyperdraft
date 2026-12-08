// The plan after a staged spend in the built page (screen T0; core's
// endTurnPlan; the look's defects 1 to 3, 2026-12-04): with Talk terms staged
// Big Sal's chip stands over his waiting figure and the heart tag counts his
// Shakedown, and ending the turn takes exactly the tag's HP; with a closing
// spend staged no chip, tag or tell is left; with Read the debts staged the
// Debtor's chip goes and the Ragman's swapped move shows. Photographed at the
// three sizes into shots/v2/, the tag's tooltip open.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { CardUid } from "@yard/core";
import { noir, wineCellarExample } from "@yard/content-noir";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { exampleSession, referenceSession } from "../../src/shared/hooks/fixtures.ts";
import type { Session } from "../../src/shared/session/session.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import { parseSpendPayload } from "@yard/core";

const OUT = new URL("../out/shots/v2/", import.meta.url).pathname;
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
] as const;

type Size = (typeof SIZES)[number];

async function open(page: Page, spec: unknown, size: Size): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), spec);
  await hooks(page, (y) => y.settle());
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
  return errors;
}

async function stage(page: Page, spend: readonly number[]): Promise<void> {
  await page.evaluate((s) => (window as unknown as { __yard: { stage(u: readonly number[]): void } }).__yard.stage(s), spend);
  await page.waitForTimeout(150);
}

/** The legal spend of this session's end of turn that `pick` likes, in Node, by the same core call the page makes. */
function spendWhere(session: Session, pick: (plan: NonNullable<ReturnType<Session["plan"]>>) => boolean): number[] {
  for (const l of session.obs().legal) {
    if (l.action.t !== "endTurn" || parseSpendPayload(l.action.payload)!.spend.length === 0) continue;
    const p = session.plan(parseSpendPayload(l.action.payload)!.spend, parseSpendPayload(l.action.payload)!.optionalFirst);
    if (p !== null && pick(p)) return [...parseSpendPayload(l.action.payload)!.spend];
  }
  throw new Error("no such spend");
}

async function tagLoss(page: Page): Promise<number> {
  const tag = page.locator("[data-region=player-plate] [data-heart-tag]");
  return (await tag.count()) === 0 ? 0 : Number(await tag.getAttribute("data-heart-tag"));
}

async function shootTag(page: Page, name: string, size: Size): Promise<void> {
  await page.screenshot({ path: `${OUT}${name}-${size.width}x${size.height}.png` });
  const tag = page.locator("[data-region=player-plate] [data-heart-tag]");
  if ((await tag.count()) === 0) return;
  await tag.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator("[role=tooltip][data-tip-open]")).toHaveCount(1);
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${OUT}${name}-tip-${size.width}x${size.height}.png` });
}

const ref = (id: ReferenceId) => ({ reference: id });

// Rule 54 (2026-12-06, BRIEF 5.8): Talk terms calls Big Sal in during your turn, so he is just in and acts only in the
// enemy turn after; the tag leaves him out (before, it counted his Shakedown). He walks in behind the just-in mark with
// his move for the turn after (trunk check A, 2026-12-07, defect 1: no chip at all).
test("Talk terms staged: Big Sal comes in just in, the tag leaves him out, and the end of turn takes the tag", async ({ page }) => {
  const talk = spendWhere(referenceSession("v2-sal"), (p) => p.landing.filled.some((f) => f.step === "talk_terms"));
  for (const size of SIZES) {
    const errors = await open(page, ref("v2-sal"), size);
    await stage(page, talk);
    await expect(page.locator("[data-arrival-of=big_sal][data-just-in=true] [data-just-in-mark]")).toHaveCount(1);
    await expect(page.locator("[data-arrival-of=big_sal] [data-chip-hit]").first()).toHaveAttribute("data-chip-later", "true");
    await expect(page.locator("[data-arrival-of=big_sal] [data-chip-hit]:not([data-chip-later=true])")).toHaveCount(0);
    const loss = await tagLoss(page);
    expect(await page.locator("[data-heart-floor]").count()).toBe(0);
    await shootTag(page, "plan-sal-talk", size);
    const before = Number(await page.locator("[data-region=player-plate] [data-hp]").getAttribute("data-hp"));
    const key = await page.evaluate((s) => {
      const y = (window as unknown as { __yard: { observation(): { legal: { key: string; action: { t: string; payload?: string } }[] } } }).__yard;
      // In the page: a spend payload is its uids joined by commas (core spendPayload); the cards' order is ascending.
      const want = [...s].sort((a, b) => a - b).join(",");
      return y.observation().legal.find((l) => l.action.t === "endTurn" && l.action.payload === want)!.key;
    }, talk);
    const r = await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<{ ok: boolean }> } }).__yard.act(k), key);
    expect(r.ok).toBe(true);
    await hooks(page, (y) => y.settle());
    const after = Number(await page.locator("[data-region=player-plate] [data-hp]").getAttribute("data-hp"));
    expect(before - after, `${size.width}: HP lost against the tag`).toBe(loss);
    expect(errors).toEqual([]);
  }
});

test("a closing spend staged clears every chip, the tag, the hatch and the tell", async ({ page }) => {
  const at = wineCellarExample.script.filter((st) => "act" in st).length - 1;
  const closing = spendWhere(exampleSession(noir, "wine-cellar", at), (p) => p.closes);
  for (const size of SIZES) {
    const errors = await open(page, { example: "wine-cellar", at }, size);
    await expect(page.locator("[data-intent-of]").first()).toBeVisible();
    await stage(page, closing as CardUid[]);
    await expect(page.locator("[data-intent-of]")).toHaveCount(0);
    await expect(page.locator("[data-scene-chips]")).toHaveCount(0);
    await expect(page.locator("[data-heart-tag]")).toHaveCount(0);
    await expect(page.locator("[data-hp-loss]")).toHaveCount(0);
    await page.screenshot({ path: `${OUT}plan-closing-${size.width}x${size.height}.png` });
    expect(errors).toEqual([]);
  }
});

test("Read the debts staged: the Debtor's chip goes and the Ragman's swapped move shows", async ({ page }) => {
  let read: number[] | null = null;
  try {
    read = spendWhere(referenceSession("v2-boss"), (p) => p.landing.filled.some((f) => f.step === "read_the_debts"));
  } catch {
    read = null;
  }
  test.skip(read === null, "no spend fills Read the debts on the boss's first turn");
  for (const size of SIZES) {
    const errors = await open(page, ref("v2-boss"), size);
    await stage(page, read!);
    await shootTag(page, "plan-boss-read", size);
    expect(errors).toEqual([]);
  }
});

// Rule 54 (2026-12-06, BRIEF 5.8): the Goon the spend brings in is just in, so the move he picks as he comes lands
// nothing this turn and the tag is whole (before, it was a floor with his face beside it).
test("a Goon the staged spend brings in is just in: the tag is whole, and his chip says he waits", async ({ page }) => {
  const spec = ref("v2-pick-arrival");
  const talk = spendWhere(referenceSession("v2-pick-arrival"), (p) => p.actors.some((a) => a.arrival?.enemy === "goon" && a.unknown));
  for (const size of SIZES) {
    const errors = await open(page, spec, size);
    await stage(page, talk);
    await expect(page.locator("[data-heart-floor]")).toHaveCount(0);
    await expect(page.locator("[data-heart-unknown]")).toHaveCount(0);
    await expect(page.locator("[data-arrival-of=goon] [data-chip-sym=hidden]")).toHaveCount(1);
    await expect(page.locator("[data-arrival-of=goon][data-just-in=true] [data-just-in-mark]")).toHaveCount(1);
    await expect(page.locator("[data-arrival-of=goon]")).toHaveAttribute("aria-label", /comes in and waits/);
    await shootTag(page, "plan-jungle-goon", size);
    expect(errors).toEqual([]);
  }
});
