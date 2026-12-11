// Art top-up 4's and 5's paintings on the fight stage, in the built page with the real art (the owner, 2026-12-07, BRIEF
// 5.16: "reaction animations for when they're being hit ... and the same for attacking"): each figure that paints its
// attack as a raise strikes in its contact painting on the frame its number shows; Augie puts his guard up for a Block
// card and meets a blow Block stops whole with it; each heavy with a fall painting falls in it at the kill; the Goon, the
// Mugger and the Pickpocket come back from a hit through their recover paintings. On recorded fights (the
// gameplay loop's frames), on a clock the test holds. A painting the art has not got is skipped: the stage then moves as
// before (test/stage/paintings.test.ts holds that).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { GameState, Observation } from "@yard/core";
import { gameForRun, observe, parseSpendPayload, step as stepGame } from "@yard/core";
import { noir } from "@yard/content-noir";
import { watchErrors } from "../../e2e/helpers.ts";
import { allFrames } from "./frames.ts";
import { artIdOf } from "../../src/shared/assets/catalog.ts";

/** The game a recorded state plays: the default's, or the variant its run names (`YARD_FRAMES` of extra loose). */
const gameOf = (s: GameState) => gameForRun(noir, s.run);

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
    select(uid: number | null): void;
    idle(): boolean;
    clock: { freeze(): void; advance(ms: number): Promise<void> };
  };
  __yardStage?: { probe(): Probe };
};

const probe = (page: Page): Promise<Probe> => page.evaluate(() => (window as unknown as Win).__yardStage!.probe());
const advance = (page: Page, ms: number): Promise<void> => page.evaluate((m) => (window as unknown as Win).__yard.clock.advance(m), ms);
/**
 * How many numbers have shown so far: each pop element is counted once, the first frame it shows. A count of those on
 * the page missed a number that showed on the frame another went (the Flood's 5, then Dunne's 17 at Sluice Gate Nine).
 */
const pops = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const w = window as unknown as { __popsSeen?: number };
    for (const e of document.querySelectorAll<HTMLElement>("[data-fx=pop]")) {
      if (e.dataset["counted"] === undefined) {
        e.dataset["counted"] = "1";
        w.__popsSeen = (w.__popsSeen ?? 0) + 1;
      }
    }
    return w.__popsSeen ?? 0;
  });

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

/**
 * Presses `key` once the page takes presses: a press while a replay runs is skipped (a fight a few turns on opens on its
 * Scene's beat). The store's idle reads a snapshot an empty select rebuilds on the held clock (capture.ts does the same).
 */
async function press(page: Page, key: string): Promise<void> {
  for (let i = 0; i < 600 && !(await page.evaluate(() => ((window as unknown as Win).__yard.select(null), (window as unknown as Win).__yard.idle()))); i++) await advance(page, FRAME);
  await page.evaluate((k) => void (window as unknown as Win).__yard.act(k), key);
  await page.waitForTimeout(100);
}

const endKey = (o: Observation): string | undefined => o.legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0 && !parseSpendPayload(l.action.payload)!.optionalFirst)?.key;

type Ev = { readonly e?: string; readonly block?: string; readonly label?: string; readonly children?: readonly Ev[]; readonly [k: string]: unknown };
const flat = (xs: readonly Ev[], act: string | null = null): { readonly ev: Ev; readonly act: string | null }[] => xs.flatMap((x) => (x.block !== undefined ? flat(x.children ?? [], x.block === "enemyAct" ? (x.label ?? null) : act) : [{ ev: x, act }]));

/**
 * The first recorded turn start whose empty end of turn has `id`'s blow get through to Augie, as its save; else the
 * first that comes to one after empty ends of turn (at most four, Augie's HP kept full): art top-up 5's contact painters
 * strike on no recorded turn start.
 */
function blowBy(id: string): GameState | null {
  const name = noir.content.enemies[id as keyof typeof noir.content.enemies]?.name.toLowerCase();
  const strikes = (s: GameState): { readonly hits: boolean; readonly next: GameState | null } => {
    const o = observe(gameOf(s), s as never);
    const e = o.screen.view === "encounter" ? o.screen.enemies.find((x) => x.enemy === id && !x.justIn) : undefined;
    const end = o.legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0 && !parseSpendPayload(l.action.payload)!.optionalFirst);
    if (e === undefined || end === undefined) return { hits: false, next: null };
    const r = stepGame(gameOf(s), s as never, end.action, { events: true }) as { ok: boolean; events?: readonly Ev[]; state?: GameState };
    if (!r.ok) return { hits: false, next: null };
    // Its name and the name it is cast as, never "no name": a blow of the room (the Flood) is in no enemy's act, and an
    // enemy cast as nobody matched it (Sluice Gate Nine's water read as Dunne's blow).
    const names = [name, e.cast?.toLowerCase()].filter((x) => x !== undefined);
    const hits = flat(r.events ?? []).some(({ ev, act }) => ev.e === "hit" && (ev["target"] as { unit: string }).unit === "player" && (ev["amount"] as number) > (ev["absorbed"] as number) && act !== null && names.includes(act.toLowerCase()));
    return { hits, next: r.state ?? null };
  };
  const starts = allFrames().filter((f) => f.tags.includes("turn-start"));
  for (const f of starts) if (strikes(f.save as GameState).hits) return f.save as GameState;
  for (const f of starts) {
    let s: GameState | null = JSON.parse(JSON.stringify(f.save)) as GameState;
    for (let turn = 0; turn < 4 && s !== null; turn++) {
      const run = (s as unknown as { run: { hp: number; maxHp: number } }).run;
      run.hp = run.maxHp;
      const x = strikes(s);
      if (x.hits && turn > 0) return s;
      s = x.next;
    }
  }
  return null;
}

// Art top-up 4's (a few) and top-up 5's contact painters. Her Mark 4b: Dunne is no enemy now (a person at the rally);
// Act 2's Mayor Hale strikes in Hale's paintings (catalog.ts ART_OF) and the Deep Shift in its own.
for (const id of ["yard_bull", "flatfoot", "sandhog", "bootlegger", "hale", "chorister", "bookkeeper", "professor", "penhallow", "mayor_hale", "deep_shift"]) {
  test(`strikes ${id}'s blow in its contact painting on the frame its number shows, after its raise`, async ({ page }) => {
    const save = blowBy(id);
    test.skip(save === null, `no recorded turn with ${id}'s blow`);
    const errors = await open(page, save!);
    test.skip(!(await listed(page, artIdOf(id))).includes("contact"), `the art has no contact painting for ${id}`);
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

/**
 * A recorded fight with `id` standing, its HP set to `hp`, and the first play aimed at it whose events pass `want`: the
 * save and the play's key, or null.
 */
function aimedAt(id: string, hp: number, want: (evs: ReturnType<typeof flat>, uid: number) => boolean): { readonly save: GameState; readonly key: string; readonly uid: number } | null {
  for (const f of allFrames()) {
    if (!f.tags.includes("turn-start")) continue;
    const o0 = observe(gameOf(f.save as GameState), f.save as never);
    // Drawn as its own kind: one cast as a person with a figure of their own (the school's pickpocket as Stanley
    // Kowalczyk, drawn as his Debtor's figure, resolve.ts castFigure) shows that figure's paintings, not the kind's.
    const e = o0.screen.view === "encounter" ? o0.screen.enemies.find((x) => x.enemy === id && !x.justIn && x.cast === null) : undefined;
    if (e === undefined) continue;
    const save = JSON.parse(JSON.stringify(f.save)) as GameState;
    (save as unknown as { screen: { enc: { enemies: { uid: number; hp: number }[] } } }).screen.enc.enemies.find((x) => x.uid === e.uid)!.hp = hp;
    const o = observe(gameOf(save), save as never);
    const play = o.legal.find((l) => {
      if (l.action.t !== "play" || (l.action as { target: number | null }).target !== e.uid) return false;
      const r = stepGame(gameOf(save), save as never, l.action, { events: true }) as { ok: boolean; events?: readonly Ev[] };
      return r.ok && want(flat(r.events ?? []), e.uid);
    });
    if (play !== undefined) return { save, key: play.key, uid: e.uid };
  }
  return null;
}

// Big Sal's and the Peacoat's falls (art top-up 4) and the five art top-up 5 painted.
for (const id of ["big_sal", "peacoat", "bouncer", "picket_captain", "gus", "penhallow", "sandhog"]) {
  test(`falls ${id} in its defeat painting at the kill`, async ({ page }) => {
    const found = aimedAt(id, 1, (evs, uid) => evs.some(({ ev }) => ev.e === "defeated" && ev["enemy"] === uid));
    test.skip(found === null, `no recorded fight with ${id}`);
    const errors = await open(page, found!.save);
    test.skip(!(await listed(page, id)).includes("defeat"), `the art has no fall for ${id}`);
    await press(page, found!.key);
    for (let ms = 0; ms < 8000; ms += FRAME) {
      await advance(page, FRAME);
      const f = (await probe(page)).figures.find((x) => x.id === id && x.kind === "fighter");
      if (f?.leaving === true) {
        expect(f.pose).toBe("defeat");
        expect(errors).toEqual([]);
        return;
      }
    }
    throw new Error(`${id} never fell`);
  });
}

// Art top-up 5's recover paintings: after Augie's blow the figure comes back from its hit painting through its recover
// painting to rest, and its head (as drawn: the probe's crown) never jumps on the way, where a cut back moved it 13 to
// 47 px in a frame (the owner, 2026-12-07, BRIEF 5.16: "reaction animations for when they're being hit").
for (const id of ["goon", "mugger", "pickpocket"]) {
  test(`brings ${id} back from a hit through its recover painting to rest, its head a few pixels a frame`, async ({ page }) => {
    // A blow that gets through and puts no status on it, which has its own stagger.
    const found = aimedAt(id, 99, (evs, uid) => evs.some(({ ev }) => ev.e === "hit" && (ev["target"] as { uid?: number }).uid === uid && (ev["amount"] as number) > (ev["absorbed"] as number)) && !evs.some(({ ev }) => ev.e === "status"));
    test.skip(found === null, `no recorded fight with ${id}`);
    const errors = await open(page, found!.save);
    test.skip(!(await listed(page, id)).includes("recover"), `the art has no recover painting for ${id}`);
    await press(page, found!.key);
    const seen: string[] = [];
    let was: { readonly x: number; readonly y: number } | null = null;
    let most = 0;
    for (let ms = 0; ms < 5000; ms += FRAME) {
      await advance(page, FRAME);
      // The one the blow is aimed at, by its uid: a row may stand two of a kind.
      const f = (await probe(page)).figures.find((x) => x.who === found!.uid && x.kind === "fighter") as (Figure & { readonly crown: { readonly x: number; readonly y: number } | null }) | undefined;
      if (f === undefined || f.crown === null) continue;
      if (seen[seen.length - 1] !== f.pose) seen.push(f.pose);
      // From the change out of the hit painting on: the way back.
      if (seen.includes("hit") && f.pose !== "hit" && was !== null) most = Math.max(most, Math.hypot(f.crown.x - was.x, f.crown.y - was.y));
      was = f.crown;
      if (seen.includes("recover") && f.pose === "idle" && ms > 2500) break;
    }
    expect(seen.slice(seen.indexOf("hit"))).toEqual(["hit", "recover", "idle"]);
    expect(most).toBeLessThan(7);
    expect(errors).toEqual([]);
  });
}
