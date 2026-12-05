// Every screen in both skins (theme/skin.ts): the title, NEW RUN, a run's intro card, the guided
// cellar, the encounter in its states (first turn, a card picked, aiming at a
// crowd, a scry, rain, an armed END TURN, the boss, the drinking bill's states,
// Big Sal's and the Peacoat's fights), the board, Rest, a reward,
// the boss's relic, the Fence and its removal, Study, Room 9, both summaries,
// the drawers, settings, credits, an inspect panel, a margin note and the
// stage without WebGL. Each is photographed into shots/skin-b/ as
// <skin>-<screen>-<width>x<height>.png, at 1440 by 900 for both skins and at
// 1024 by 768 for both (the bill and the big fights in B at 1280 by 720 too),
// and the test fails on a screen it cannot reach or any console error.

import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "./helpers.ts";

const OUT = new URL("../shots/skin-b/", import.meta.url).pathname;

type Look = "A" | "B";

async function open(page: Page, look: Look, extra = "", clear = false): Promise<void> {
  await page.goto(`index.html?hooks=1&skin=${look}${extra}`);
  if (clear) {
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  }
  await hooks(page, (y) => y.ready());
}

async function s1(page: Page, look: Look): Promise<void> {
  await open(page, look);
  await hooks(page, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
  await hooks(page, (y) => y.settle());
}

async function drive(page: Page, look: Look, seed: number, to: string, difficulty = "regular"): Promise<void> {
  await open(page, look);
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate(([s, d]) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ newRun: { seed: s, difficulty: d } }), [seed, difficulty] as const);
  const ok = await page.evaluate(([v]) => (window as unknown as { __yard: { driveTo(v: string, n: number): Promise<boolean> } }).__yard.driveTo(v!, 3000), [to] as const);
  if (!ok) throw new Error(`driveTo ${to} failed`);
}

async function example(page: Page, look: Look, id: string, at: "start" | "end" | number, order?: readonly number[]): Promise<void> {
  await open(page, look);
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate(([e, a, o]) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ example: e, at: a, ...(o === null ? {} : { order: o }) }), [id, at, order ?? null] as const);
}

async function cellar(page: Page, look: Look, emptyTurns = 2): Promise<void> {
  await open(page, look);
  // The hooks helper sends its function as source, so the turn goes in as an argument.
  await page.evaluate((n) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ cellar: { shuffles: 1, emptyTurns: n } }), emptyTurns);
}

/** Plays the hand card named `name` through the hooks (a setup step, not a press). */
async function play(page: Page, name: string): Promise<void> {
  await page.evaluate(async (n) => {
    const y = (window as unknown as { __yard: { observation(): { screen: { hand?: { name: string; uid: number }[] }; legal: { key: string; action: { t: string; card?: number } }[] }; act(k: string): Promise<unknown> } }).__yard;
    const o = y.observation();
    const c = o.screen.hand?.find((h) => h.name === n);
    const l = o.legal.find((x) => x.action.t === "play" && x.action.card === c?.uid);
    if (l === undefined) throw new Error(`cannot play ${n}`);
    await y.act(l.key);
  }, name);
}

/** Drinking (SPEC §6.5; rules 165-172, the third design of 2026-12-04) and the big enemies (VERIFY-client-b defect 6), shot at every size. */
const BILL_AND_BIG: readonly { readonly name: string; readonly go: (page: Page, look: Look) => Promise<void> }[] = [
  // Drunk 5 at the end of a turn: the Drunk chip red-rimmed on Augie's row (its tooltip the debuff and the next turn's read) and END TURN's line.
  { name: "encounter-bill-next", go: (p, l) => example(p, l, "drunk-the-night-after", 3) },
  // A Gin picked at Drunk 2: the preview of its Drunk and the next turn's chances.
  {
    name: "encounter-bill-drink",
    go: async (p, l) => {
      await example(p, l, "drunk-the-night-after", 1);
      const gin = await hooks(p, (y) => (y.observation().screen as unknown as { hand: { name: string; uid: number }[] }).hand.find((h) => h.name === "Bathtub Gin")!.uid);
      await p.locator(`[data-select="${gin}"]`).click({ position: { x: 12, y: 60 } });
    },
  },
  // The turn after: Needle Beer marked to miss, Case File's symbols dead.
  { name: "encounter-bill-blurred", go: (p, l) => example(p, l, "drunk-the-night-after", 4) },
  // Needle Beer at the Mugger, marked to miss, held as the MISS lands.
  {
    name: "encounter-bill-miss",
    go: async (p, l) => {
      await example(p, l, "drunk-the-night-after", 4);
      await hooks(p, (y) => y.setSpeed("normal"));
      await hooks(p, (y) => y.clock.freeze());
      await p.evaluate(() => {
        const y = (window as unknown as { __yard: { observation(): { screen: { hand: { name: string; uid: number }[]; enemies: { name: string; uid: number }[] }; legal: { key: string; action: { t: string; card?: number; target?: number | null } }[] }; act(k: string): Promise<unknown> } }).__yard;
        const o = y.observation();
        const beer = o.screen.hand.find((h) => h.name === "Needle Beer")!.uid;
        const mugger = o.screen.enemies.find((e) => e.name === "Mugger")!.uid;
        void y.act(o.legal.find((x) => x.action.t === "play" && x.action.card === beer && x.action.target === mugger)!.key);
      });
      const miss = p.locator("[data-fx=stamp]", { hasText: "MISS" });
      for (let i = 0; i < 40 && (await miss.count()) === 0; i++) await hooks(p, (y) => y.clock.advance(50));
      await hooks(p, (y) => y.clock.advance(100));
      await expect(miss).toBeVisible();
    },
  },
  { name: "encounter-bill-iron-liver", go: (p, l) => example(p, l, "client-drunk-iron-liver", "end") },
  { name: "encounter-bill-rosas-tab", go: (p, l) => example(p, l, "client-drunk-rosas-tab", "end") },
  // Big Sal at 1.2 of Augie, his Goons' intents three lines long; and between two Goons (a fixture's order).
  { name: "encounter-big-sal", go: (p, l) => example(p, l, "client-marked-goon", "end") },
  { name: "encounter-big-sal-between", go: (p, l) => example(p, l, "client-marked-goon", "end", [1, 3, 2]) },
  // The Peacoat come down beside two Pickpockets.
  { name: "encounter-peacoat", go: (p, l) => example(p, l, "client-peacoat", "end") },
];

const SCREENS: readonly { readonly name: string; readonly go: (page: Page, look: Look) => Promise<void> }[] = [
  { name: "title", go: (p, l) => open(p, l, "", true) },
  {
    name: "new-run",
    go: async (p, l) => {
      await open(p, l, "", true);
      await p.locator("[data-control=new-run]").click();
    },
  },
  {
    name: "intro",
    go: async (p, l) => {
      await open(p, l, "", true);
      await p.locator("[data-control=new-run]").click();
      // The intro card holds 1.5 s (ui-v2 section 9; durations.ts TITLE_MS); the frozen clock holds it for the picture.
      await hooks(p, (y) => y.clock.freeze());
      await p.locator("[data-control=regular]").click();
      await hooks(p, (y) => y.clock.advance(300));
      await expect(p.locator("[data-region=intro]")).toBeVisible();
    },
  },
  {
    name: "guided",
    go: async (p, l) => {
      await open(p, l, "", true);
      await p.locator("[data-control=guided]").click();
    },
  },
  { name: "encounter", go: s1 },
  {
    name: "encounter-picked",
    go: async (p, l) => {
      await s1(p, l);
      await p.locator("[data-select]").first().click({ position: { x: 12, y: 60 } });
    },
  },
  {
    name: "encounter-aim",
    go: async (p, l) => {
      await cellar(p, l);
      const jab = await hooks(p, (y) => (y.observation().screen as unknown as { hand: { name: string; uid: number }[] }).hand.find((h) => h.name === "Jab")!.uid);
      await p.locator(`[data-select="${jab}"]`).click({ position: { x: 12, y: 60 } });
      await p.locator(`[data-aim="${jab}"]`).click();
    },
  },
  { name: "encounter-crowded", go: cellar },
  {
    name: "encounter-scry",
    go: async (p, l) => {
      // The cellar's first turn: core2's keyed reshuffle no longer deals Snoop on the crowded third (notes/screen-c0.notes.md).
      await cellar(p, l, 0);
      await play(p, "Snoop");
    },
  },
  { name: "encounter-rain", go: (p, l) => example(p, l, "client-pier-nine", "start") },
  {
    name: "encounter-armed",
    go: async (p, l) => {
      await example(p, l, "run-lost", "start");
      await p.keyboard.press("e");
    },
  },
  { name: "encounter-boss", go: (p, l) => example(p, l, "the-boss", "start") },
  ...BILL_AND_BIG,
  {
    name: "inspect",
    go: async (p, l) => {
      await s1(p, l);
      await p.locator("[data-enemy-uid]").first().click({ button: "right" });
    },
  },
  {
    name: "drawer-deck",
    go: async (p, l) => {
      await s1(p, l);
      await p.getByRole("button", { name: /^DECK/ }).click();
    },
  },
  {
    name: "drawer-log",
    go: async (p, l) => {
      await s1(p, l);
      await p.getByRole("button", { name: "LOG" }).click();
    },
  },
  {
    name: "drawer-casebook",
    go: async (p, l) => {
      await drive(p, l, 1, "board");
      await p.getByRole("button", { name: /^CASEBOOK/ }).click();
    },
  },
  // A margin note stands on a run screen only (screen look 3, defect 2): the board's first, about the leads.
  {
    name: "margin-note",
    go: async (p, l) => {
      await open(p, l, "", true);
      await hooks(p, (y) => y.setSpeed("instant"));
      await hooks(p, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }, { save: true }));
      expect(await hooks(p, (y) => y.driveTo("board", 3000))).toBe(true);
      await expect(p.locator("[data-note=leads]")).toBeVisible();
    },
  },
  { name: "board", go: (p, l) => drive(p, l, 1, "board") },
  {
    name: "rest",
    go: async (p, l) => {
      await drive(p, l, 1, "board");
      await hooks(p, (y) => y.setSpeed("normal"));
      await hooks(p, (y) => y.clock.freeze());
      await p.locator(".duty").first().click();
      await hooks(p, (y) => y.clock.advance(700));
      await expect(p.locator("[data-region=rest]")).toBeVisible();
    },
  },
  { name: "reward", go: (p, l) => drive(p, l, 1, "reward") },
  { name: "boss-relic", go: (p, l) => example(p, l, "the-boss", 11) },
  { name: "fence", go: (p, l) => example(p, l, "the-fence", 1) },
  {
    name: "fence-remove",
    go: async (p, l) => {
      await example(p, l, "the-fence", 1);
      await p.locator("[data-open=remove]").click();
    },
  },
  { name: "study", go: (p, l) => example(p, l, "study", 1) },
  {
    name: "room9",
    go: async (p, l) => {
      await open(p, l, "", true);
      await hooks(p, (y) => y.setSpeed("instant"));
      await hooks(p, (y) => y.load({ newRun: { seed: 2, difficulty: "hard" } }, { save: true }));
      expect(await hooks(p, (y) => y.driveTo("over", 3000))).toBe(true);
      await expect(p.locator("body")).toHaveAttribute("data-screen", "room9");
    },
  },
  {
    name: "over-lost",
    go: async (p, l) => {
      await open(p, l, "", true);
      await hooks(p, (y) => y.setSpeed("instant"));
      await hooks(p, (y) => y.load({ newRun: { seed: 2, difficulty: "hard" } }, { save: true }));
      expect(await hooks(p, (y) => y.driveTo("over", 3000))).toBe(true);
      await p.locator("[data-control=room9-next]").click();
    },
  },
  { name: "over-won", go: (p, l) => example(p, l, "the-boss", "end") },
  {
    name: "settings",
    go: async (p, l) => {
      await open(p, l);
      await p.locator("[data-control=settings]").click();
    },
  },
  {
    name: "credits",
    go: async (p, l) => {
      await open(p, l);
      await p.locator("[data-control=credits]").click();
    },
  },
  {
    name: "no-webgl",
    go: async (p, l) => {
      await open(p, l, "&nowebgl=1");
      await hooks(p, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
      await expect(p.locator("[data-stage=fallback]")).toBeVisible();
    },
  },
];

for (const size of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
]) {
  for (const look of ["B", "A"] as const) {
    test(`every screen in skin ${look} at ${size.width} by ${size.height}`, async ({ page }) => {
      test.setTimeout(600_000);
      mkdirSync(OUT, { recursive: true });
      await page.setViewportSize(size);
      const errors = watchErrors(page);
      const failed: string[] = [];
      for (const s of SCREENS) {
        try {
          await s.go(page, look);
          // Fonts and pictures in, the replay's last frame drawn.
          await page.waitForTimeout(500);
          await page.screenshot({ path: `${OUT}${look}-${s.name}-${size.width}x${size.height}.png` });
        } catch (e) {
          failed.push(`${s.name}: ${String(e).split("\n")[0]}`);
        }
      }
      expect(failed).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test("the bill and the big enemies in skin B at 1280 by 720", async ({ page }) => {
  test.setTimeout(300_000);
  mkdirSync(OUT, { recursive: true });
  await page.setViewportSize({ width: 1280, height: 720 });
  const errors = watchErrors(page);
  const failed: string[] = [];
  for (const s of BILL_AND_BIG) {
    try {
      await s.go(page, "B");
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}B-${s.name}-1280x720.png` });
    } catch (e) {
      failed.push(`${s.name}: ${String(e).split("\n")[0]}`);
    }
  }
  expect(failed).toEqual([]);
  expect(errors).toEqual([]);
});

// The LOOK setting is the way a player compares the skins: picking A saves it and reloads into A, a ?skin= on the page
// wins over the setting, and picking B again comes back to the default.
test("the LOOK setting switches the skin and keeps it across a reload", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("html")).toHaveAttribute("data-skin", "B");
  await page.locator("[data-control=settings]").click();
  await Promise.all([page.waitForEvent("load"), page.locator("[data-setting=skin-A]").click()]);
  await hooks(page, (y) => y.ready());
  await expect(page.locator("html")).toHaveAttribute("data-skin", "A");
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("html")).toHaveAttribute("data-skin", "A");
  await page.goto("index.html?hooks=1&skin=B");
  await hooks(page, (y) => y.ready());
  await expect(page.locator("html")).toHaveAttribute("data-skin", "B");
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await page.locator("[data-control=settings]").click();
  await Promise.all([page.waitForEvent("load"), page.locator("[data-setting=skin-B]").click()]);
  await hooks(page, (y) => y.ready());
  await expect(page.locator("html")).toHaveAttribute("data-skin", "B");
  expect(errors).toEqual([]);
});
