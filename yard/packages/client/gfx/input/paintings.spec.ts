// Art top-up 4's paintings on the fight stage, in the built page with the real art (the owner, 2026-12-07, BRIEF 5.16:
// "reaction animations for when they're being hit ... and the same for attacking"): each figure that paints its attack
// as a raise strikes in its contact painting on the frame its number shows; Augie puts his guard up for a Block card and
// meets a blow Block stops whole with it; Big Sal falls in his defeat painting at the kill. On recorded fights (the
// gameplay loop's frames), on a clock the test holds. A painting the art has not got is skipped: the stage then moves as
// before (test/stage/paintings.test.ts holds that).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { GameState, Observation } from "@yard/core";
import { observe, step as stepGame } from "@yard/core";
import { noir } from "@yard/content-noir";
import { watchErrors } from "../../e2e/helpers.ts";
import { allFrames } from "./frames.ts";

const FRAME = 1000 / 60;

type Figure = { readonly who: string | number; readonly kind: string; readonly id: string; readonly pose: string; readonly leaving: boolean };
type Probe = { readonly t: number; readonly drawnAt: number; readonly figures: readonly Figure[] };
type Win = {
  __yard: {
    ready(): Promise<void>;
    setSpeed(s: string): void;
    loadSave(s: unknown): Promise<void>;
    load(x: unknown): Promise<void>;
    settle(): Promise<void>;
    settled(): Promise<void>;
    observation(): Observation;
    act(k: string): Promise<unknown>;
    clock: { freeze(): void; advance(ms: number): Promise<void> };
  };
  __yardStage?: { probe(): Probe };
};

const probe = (page: Page): Promise<Probe> => page.evaluate(() => (window as unknown as Win).__yardStage!.probe());
const advance = (page: Page, ms: number): Promise<void> => page.evaluate((m) => (window as unknown as Win).__yard.clock.advance(m), ms);
const pops = (page: Page): Promise<number> => page.evaluate(() => document.querySelectorAll("[data-fx=pop]").length);

/** The poses the page's art lists for a painting (the finals' manifest it was built with). */
async function listed(page: Page, id: string): Promise<readonly string[]> {
  return page.evaluate(async (who) => {
    const r = await fetch("art/B/manifest.json");
    if (!r.ok) return [];
    const m = (await r.json()) as { characters?: Record<string, { poses?: string[] }> };
    return m.characters?.[who]?.poses ?? [];
  }, id);
}

/** Opens a fight from a save on a held clock, past the 300 ms in which the page takes no press. */
async function open(page: Page, save: GameState | { readonly reference: string }): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
  if ("reference" in save) await page.evaluate((s) => (window as unknown as Win).__yard.load(s), save);
  else await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save as unknown);
  await page.evaluate(() => (window as unknown as Win).__yard.settle());
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  // Every painting loaded before the clock is held, as in play, where a figure's paintings load long before its blow.
  await page.waitForTimeout(1500);
  await page.evaluate(() => (window as unknown as Win).__yard.clock.freeze());
  await advance(page, 400);
  return errors;
}

async function press(page: Page, key: string): Promise<void> {
  await page.evaluate((k) => void (window as unknown as Win).__yard.act(k), key);
  await page.waitForTimeout(100);
}

const endKey = (o: Observation): string | undefined => o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst)?.key;

type Ev = { readonly e?: string; readonly block?: string; readonly label?: string; readonly children?: readonly Ev[]; readonly [k: string]: unknown };
const flat = (xs: readonly Ev[], act: string | null = null): { readonly ev: Ev; readonly act: string | null }[] => xs.flatMap((x) => (x.block !== undefined ? flat(x.children ?? [], x.block === "enemyAct" ? (x.label ?? null) : act) : [{ ev: x, act }]));

/** The first recorded turn start whose empty end of turn has `id`'s blow get through to Augie, as its save. */
function blowBy(id: string): GameState | null {
  const name = noir.content.enemies[id as keyof typeof noir.content.enemies]?.name.toLowerCase();
  for (const f of allFrames()) {
    if (!f.tags.includes("turn-start")) continue;
    const o = observe(noir, f.save as never);
    if (o.screen.view !== "encounter") continue;
    const e = o.screen.enemies.find((x) => x.enemy === id && !x.justIn);
    const end = o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
    if (e === undefined || end === undefined) continue;
    const r = stepGame(noir, f.save as never, end.action, { events: true }) as { ok: boolean; events?: readonly Ev[] };
    if (!r.ok) continue;
    const names = [name, e.cast?.toLowerCase()];
    if (flat(r.events ?? []).some(({ ev, act }) => ev.e === "hit" && (ev["target"] as { unit: string }).unit === "player" && (ev["amount"] as number) > (ev["absorbed"] as number) && names.includes(act?.toLowerCase()))) return f.save as GameState;
  }
  return null;
}

for (const id of ["yard_bull", "flatfoot", "sandhog", "bootlegger", "hale"]) {
  test(`strikes ${id}'s blow in its contact painting on the frame its number shows, after its raise`, async ({ page }) => {
    const save = blowBy(id);
    test.skip(save === null, `no recorded turn with ${id}'s blow`);
    const errors = await open(page, save!);
    test.skip(!(await listed(page, id)).includes("contact"), `the art has no contact painting for ${id}`);
    await press(page, endKey(await page.evaluate(() => (window as unknown as Win).__yard.observation()))!);
    const pose = (p: Probe) => p.figures.find((x) => x.id === id && x.kind === "fighter")?.pose;
    let before: Probe = await probe(page);
    let n0 = await pops(page);
    let raised = false;
    for (let ms = 0; ms < 12000; ms += FRAME) {
      await advance(page, FRAME);
      const now = await probe(page);
      const n = await pops(page);
      // Its raise comes before its contact painting (a thrown bottle's empty hand shows from the release, before it lands).
      if (pose(now) === "contact" && pose(before) !== "contact") {
        expect(pose(before)).toMatch(/^attack/);
        raised = true;
      }
      if (raised && n > n0 && pose(now) === "contact") {
        // The contact painting shows on the frame the canvas draws the moment its number first shows.
        expect(now.drawnAt).toBeCloseTo(now.t, 3);
        expect(["hurt", "stagger", "guard"]).toContain(now.figures.find((x) => x.who === "augie")?.pose);
        expect(errors).toEqual([]);
        return;
      }
      before = now;
      n0 = n;
    }
    throw new Error(`${id} never landed a blow in its contact painting`);
  });
}

test("puts Augie's guard up for a Duck, and meets the Goon's punch with it when Block stops it whole", async ({ page }) => {
  const errors = await open(page, { reference: "v2-sal" });
  test.skip(!(await listed(page, "augie")).includes("guard"), "the art has no guard painting");
  /** The key of the first play of `card` (at an enemy when `aimed`) as things stand. */
  const play = async (card: string, aimed: boolean): Promise<string> => {
    const o = await page.evaluate(() => (window as unknown as Win).__yard.observation());
    if (o.screen.view !== "encounter") throw new Error("not a fight");
    const uid = o.screen.hand.find((h) => h.card === card)!.uid;
    return o.legal.find((l) => l.action.t === "play" && l.action.card === uid && ((l.action as { target: number | null }).target !== null) === aimed)!.key;
  };
  await press(page, await play("duck", false));
  await advance(page, FRAME * 3);
  expect((await probe(page)).figures.find((f) => f.who === "augie")?.pose).toBe("guard");
  for (let i = 0; i < 120; i++) await advance(page, FRAME);
  await press(page, await play("gumshoe", true));
  for (let i = 0; i < 120; i++) await advance(page, FRAME);
  await press(page, endKey(await page.evaluate(() => (window as unknown as Win).__yard.observation()))!);
  let n0 = await pops(page);
  for (let ms = 0; ms < 8000; ms += FRAME) {
    await advance(page, FRAME);
    const n = await pops(page);
    if (n > n0) {
      const p = await probe(page);
      expect(p.figures.find((f) => f.id === "goon" && f.kind === "fighter")?.pose).toBe("attack");
      expect(p.figures.find((f) => f.who === "augie")?.pose).toBe("guard");
      expect(errors).toEqual([]);
      return;
    }
    n0 = n;
  }
  throw new Error("the Goon's punch never landed");
});

test("falls Big Sal in his defeat painting at the kill", async ({ page }) => {
  // A recorded fight with Big Sal standing, his HP set to 1, and the first play aimed at him that kills him.
  let found: { save: GameState; key: string } | null = null;
  for (const f of allFrames()) {
    if (!f.tags.includes("turn-start") || found !== null) continue;
    const o0 = observe(noir, f.save as never);
    const sal = o0.screen.view === "encounter" ? o0.screen.enemies.find((e) => e.enemy === "big_sal" && !e.justIn) : undefined;
    if (sal === undefined) continue;
    const save = JSON.parse(JSON.stringify(f.save)) as GameState;
    (save as unknown as { screen: { enc: { enemies: { uid: number; hp: number }[] } } }).screen.enc.enemies.find((e) => e.uid === sal.uid)!.hp = 1;
    const o = observe(noir, save as never);
    const kill = o.legal.find((l) => {
      if (l.action.t !== "play" || (l.action as { target: number | null }).target !== sal.uid) return false;
      const r = stepGame(noir, save as never, l.action, { events: true }) as { ok: boolean; events?: readonly Ev[] };
      return r.ok && flat(r.events ?? []).some(({ ev }) => ev.e === "defeated" && ev["enemy"] === sal.uid);
    });
    if (kill !== undefined) found = { save, key: kill.key };
  }
  test.skip(found === null, "no recorded fight with Big Sal");
  const errors = await open(page, found!.save);
  test.skip(!(await listed(page, "big_sal")).includes("defeat"), "the art has no fall for Big Sal");
  await press(page, found!.key);
  for (let ms = 0; ms < 8000; ms += FRAME) {
    await advance(page, FRAME);
    const sal = (await probe(page)).figures.find((f) => f.id === "big_sal" && f.kind === "fighter");
    if (sal?.leaving === true) {
      expect(sal.pose).toBe("defeat");
      expect(errors).toEqual([]);
      return;
    }
  }
  throw new Error("Big Sal never fell");
});
