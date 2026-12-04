// The drinking bill on the built site (SPEC §6.5; rules 165-172; the owner's
// "play now, pay later", 2026-12-03), at 1440 by 900, 1280 by 720 and 1024 by
// 768: the words on the screen equal the observation's. The next turn's bill
// and its odds in the tooltip of Augie's Drunk chip (ui-v2 D18), END TURN's
// line and the forecast; the chip's count; a Blurred card's stamp and smeared
// picture; the Reeling chip and the Attack cards that will miss; and the MISS
// where the Attack lands, as it lands. Fixtures: the wiki's "bill-paid" night, and the
// client's Iron Liver and Rosa's Tab nights (hooks/scenarios.ts).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "./helpers.ts";

type Size = { readonly width: number; readonly height: number };
const SIZES: readonly Size[] = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
];

type Hand = { readonly uid: number; readonly name: string; readonly type: string; readonly blurred: boolean };
type Bill = { readonly free: number; readonly cap: number; readonly reeling: boolean; readonly next: { readonly bill: number; readonly text: string } | null };
type Enc = { readonly drunk: number; readonly bill: Bill; readonly hand: readonly Hand[] };

async function open(page: Page, size: Size, spec: unknown): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), spec);
  await hooks(page, (y) => y.settle());
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  return errors;
}

const screen = (page: Page): Promise<Enc> => page.evaluate(() => (window as unknown as { __yard: { observation(): { screen: Enc } } }).__yard.observation().screen);
const words = (page: Page, sel: string): Promise<string> => page.locator(sel).first().evaluate((el) => (el as HTMLElement).innerText.replace(/\s+/g, " ").trim());
/** Elements under `sel` whose content runs past their own box, either way. */
const cut = (page: Page, sel: string): Promise<string[]> =>
  page.locator(sel).evaluateAll((els) => els.filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).map((e) => (e as HTMLElement).innerText.slice(0, 40)));

for (const size of SIZES) {
  const at = `${size.width} by ${size.height}`;

  test(`at Drunk 4 the screen gives the next turn's bill and its odds in the observation's words, at ${at}`, async ({ page }) => {
    const errors = await open(page, size, { example: "bill-paid", at: 2 });
    const e = await screen(page);
    expect(e.drunk).toBe(4);
    const next = e.bill.next!;
    expect(next.bill).toBe(2);
    // Augie's Drunk chip: its count, and on pointing at it the sentence whole, its two chances included (a tooltip).
    const chip = page.locator("[data-region=drunk]");
    await expect(chip).toHaveAttribute("data-drunk", "4");
    await expect(chip).toHaveAttribute("data-next-bill", "2");
    await chip.hover();
    const tip = page.locator("[role=tooltip][data-tip-open]");
    await expect(tip).toHaveAttribute("data-tip-open", "Drunk 4");
    expect(await words(page, "[role=tooltip][data-tip-open] > div:nth-child(2)")).toBe(`${next.text}.`);
    expect(next.text).toContain("40% Blurred, 50% Reeling");
    expect(await cut(page, "[data-region=player-plate]")).toEqual([]);
    await page.mouse.move(2, 2);
    // END TURN's line carries the bill, whole.
    expect(await words(page, "[data-end-turn-line]")).toMatch(new RegExp(` · BILL ${next.bill}$`));
    expect(await cut(page, "[data-region=end-turn-line]")).toEqual([]);
    // The forecast over END TURN says it too.
    await page.locator("[data-region=end-turn]").hover();
    expect(await words(page, "[data-receipt-row=BILL] span")).toBe(next.text);
    expect(errors).toEqual([]);
  });

  test(`a Blurred card and a Reeling turn say what the rules do, and a miss shows as it happens, at ${at}`, async ({ page }) => {
    const errors = await open(page, size, { example: "bill-paid", at: 3 });
    const e = await screen(page);
    expect(e.bill.reeling).toBe(true);
    expect(e.hand.filter((h) => h.blurred).map((h) => h.name)).toEqual(["Haymaker"]);
    for (const h of e.hand) {
      const card = page.locator(`[data-hand-uid="${h.uid}"]`);
      expect(await card.locator("[data-blurred=true]").count(), `${h.name} Blurred`).toBe(h.blurred ? 1 : 0);
      expect(await card.locator("[data-misses=true]").count(), `${h.name} misses`).toBe(h.type === "attack" && !h.blurred ? 1 : 0);
    }
    // The Blurred card: its picture smeared and blurred, its stamp the rule's words, inside the card.
    const blurred = page.locator(`[data-hand-uid="${e.hand.find((h) => h.blurred)!.uid}"]`);
    await expect(blurred.locator("[data-blur-smear]")).toBeVisible();
    expect(await words(page, `[data-hand-uid="${e.hand.find((h) => h.blurred)!.uid}"] [data-blurred-stamp]`)).toBe("BLURRED CAN'T PLAY OR SPEND THIS TURN");
    expect(await blurred.locator("[data-blur-smear]").evaluate((el) => getComputedStyle(el.previousElementSibling as HTMLElement).filter)).toContain("blur");
    expect(await cut(page, "[data-blurred-stamp], [data-misses-stamp]")).toEqual([]);
    // Reeling is a chip on Augie's row; its tooltip says what it does.
    await page.locator("[data-reeling]").hover();
    await expect(page.locator("[role=tooltip][data-tip-open]")).toHaveAttribute("data-tip-open", "Reeling");
    await page.mouse.move(2, 2);

    // Needle Beer at the Mugger, on a held clock: the MISS stands on the Mugger's plate as the card reaches the play point.
    const mugger = await page.evaluate(() => (window as unknown as { __yard: { observation(): { screen: { enemies: { uid: number; name: string }[] } } } }).__yard.observation().screen.enemies.find((x) => x.name === "Mugger")!.uid);
    const beer = e.hand.find((h) => h.name === "Needle Beer")!.uid;
    await hooks(page, (y) => y.setSpeed("normal"));
    await hooks(page, (y) => y.clock.freeze());
    await page.evaluate(
      ([c, t]) => {
        const y = (window as unknown as { __yard: { observation(): { legal: { key: string; action: { t: string; card?: number; target?: number | null } }[] }; act(k: string): Promise<unknown> } }).__yard;
        const k = y.observation().legal.find((l) => l.action.t === "play" && l.action.card === c && l.action.target === t)!.key;
        void y.act(k);
      },
      [beer, mugger] as const,
    );
    const miss = page.locator("[data-fx=stamp]", { hasText: "MISS" });
    for (let i = 0; i < 40 && (await miss.count()) === 0; i++) await hooks(page, (y) => y.clock.advance(50));
    await expect(miss).toBeVisible();
    const plate = (await page.locator(`[data-enemy-uid="${mugger}"]`).boundingBox())!;
    const m = (await miss.boundingBox())!;
    expect(m.x + m.width / 2).toBeGreaterThan(plate.x);
    expect(m.x + m.width / 2).toBeLessThan(plate.x + plate.width);
    await hooks(page, (y) => y.clock.release());
    await hooks(page, (y) => y.settle());
    // The miss ended the Reeling: no notice, and no Attack card says it misses.
    expect((await screen(page)).bill.reeling).toBe(false);
    await expect(page.locator("[data-reeling]")).toHaveCount(0);
    await expect(page.locator("[data-misses=true]")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test(`Iron Liver and Rosa's Tab change what a Blurred card's stamp says, at ${at}`, async ({ page }) => {
    const errors = await open(page, size, { example: "client-bill-iron-liver", at: "end" });
    const liver = (await screen(page)).hand.find((h) => h.blurred)!;
    expect(await words(page, `[data-hand-uid="${liver.uid}"] [data-blurred-stamp]`)).toBe("BLURRED PLAYS FOR +1 ENERGY · CAN'T SPEND");
    // Its cost disc says what playing it costs now: 2 and Iron Liver's 1.
    expect(await words(page, `[data-hand-uid="${liver.uid}"] .enc-cost`)).toBe("3");
    await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), { example: "client-bill-rosas-tab", at: "end" });
    await hooks(page, (y) => y.settle());
    const rosa = (await screen(page)).hand.find((h) => h.blurred)!;
    expect(await words(page, `[data-hand-uid="${rosa.uid}"] [data-blurred-stamp]`)).toBe("BLURRED CAN'T PLAY · SPENDS AS 1 WILD");
    expect(await cut(page, "[data-blurred-stamp]")).toEqual([]);
    expect(errors).toEqual([]);
  });
}
