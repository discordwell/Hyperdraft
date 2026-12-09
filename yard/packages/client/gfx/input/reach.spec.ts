// A blow reaches the man it hits, in the built page with the real art (the owner, 2026-12-07, BRIEF 5.16: "the same for
// attacking"; BRIEF 5.4: staging must make sense). The second pass's look found every blow from the back of the row
// landing in the air, 300 to 700 px short of Augie, with its mark on him. On recorded fights, on a clock the test holds:
// for a small, a medium, a heavy and a boss figure striking from behind another in the row, every blow of the enemy
// turn that gets through lands its painting's end (the probe's `tip`) in Augie's body on the frame its number first shows,
// and while the figures step out and walk home every intent chip and number stays drawn over the stage (the stage's
// canvas is under the page: no figure covers one). test/stage/reach.test.ts holds every figure at every place of every
// act's rows on the paintings' measures.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { GameState, Observation } from "@yard/core";
import { gameForRun, observe, parseSpendPayload, step as stepGame } from "@yard/core";
import { noir } from "@yard/content-noir";
import { watchErrors } from "../../e2e/helpers.ts";
import { weightOf } from "../../src/shared/theme/weight.ts";
import { allFrames } from "./frames.ts";

const FRAME = 1000 / 60;
/** The weapon end lands at most this far into Augie (px at 1440 wide), and never short of him. */
const DEEP = 48;
const STRIKES = new Set(["attack", "attack1", "attack2", "contact"]);
const MELEE = new Set(["fist", "knife", "club", "hook", "bite", "flame", "water", "earth", "reach"]);

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Figure = { readonly who: string | number; readonly kind: string; readonly id: string; readonly pose: string; readonly x: number; readonly box: Box | null; readonly tip: { readonly x: number; readonly y: number } | null };
type Probe = { readonly t: number; readonly lamp: string | number | null; readonly figures: readonly Figure[] };
type Win = {
  __yard: {
    ready(): Promise<void>;
    setSpeed(s: string): void;
    loadSave(s: unknown): Promise<void>;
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

type Ev = { readonly e?: string; readonly block?: string; readonly label?: string; readonly children?: readonly Ev[]; readonly [k: string]: unknown };
const flat = (xs: readonly Ev[], act: string | null = null): { readonly ev: Ev; readonly act: string | null }[] => xs.flatMap((x) => (x.block !== undefined ? flat(x.children ?? [], x.block === "enemyAct" ? (x.label ?? null) : act) : [{ ev: x, act }]));
const gameOf = (s: GameState) => gameForRun(noir, s.run);
const endOf = (o: Observation) => o.legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0 && !parseSpendPayload(l.action.payload)!.optionalFirst);
const meleeKind = (id: string) => (noir.content.enemies[id as keyof typeof noir.content.enemies]?.pattern.actions ?? []).some((a) => a.how !== undefined && MELEE.has(a.how));

/**
 * The first recorded turn start (or one up to three empty ends of turn on, Augie's HP kept full) whose empty end of turn
 * has a hand-to-hand blow of class `w` get through to Augie from behind another enemy of the row.
 */
function backRow(w: string): GameState | null {
  for (const f of allFrames().filter((x) => x.tags.includes("turn-start"))) {
    let s: GameState | null = JSON.parse(JSON.stringify(f.save)) as GameState;
    for (let turn = 0; turn < 4 && s !== null; turn++) {
      (s as unknown as { run: { hp: number; maxHp: number } }).run.hp = (s as unknown as { run: { maxHp: number } }).run.maxHp;
      const o = observe(gameOf(s), s as never);
      const end = o.screen.view === "encounter" ? endOf(o) : undefined;
      if (o.screen.view !== "encounter" || end === undefined) break;
      const row = o.screen.enemies.filter((e) => !e.justIn);
      const r = stepGame(gameOf(s), s as never, end.action, { events: true }) as { ok: boolean; events?: readonly Ev[]; state?: GameState };
      if (!r.ok) break;
      const hit = flat(r.events ?? []).some(({ ev, act }) => {
        const at = act === null ? -1 : row.findIndex((e) => [noir.content.enemies[e.enemy as keyof typeof noir.content.enemies]?.name.toLowerCase(), e.cast?.toLowerCase()].includes(act.toLowerCase()));
        const e = row[at];
        const target = ev["target"] as { unit: string } | undefined;
        return ev.e === "hit" && target?.unit === "player" && at >= 1 && e !== undefined && meleeKind(e.enemy) && weightOf(e.enemy, noir.content.enemies[e.enemy as keyof typeof noir.content.enemies]?.role ?? "") === w && (ev["amount"] as number) > (ev["absorbed"] as number);
      });
      if (hit) return s;
      s = r.state ?? null;
    }
  }
  return null;
}

const probe = (page: Page): Promise<Probe> => page.evaluate(() => (window as unknown as Win).__yardStage!.probe());
const advance = (page: Page, ms: number): Promise<void> => page.evaluate((m) => (window as unknown as Win).__yard.clock.advance(m), ms);

/** Each number and intent chip row on the page now, and whether the page draws it over the stage at its middle. */
const overStage = (page: Page): Promise<{ readonly n: number; readonly under: readonly string[] }> =>
  page.evaluate(() => {
    // The numbers' layer takes no pointer, and the page's hit test skips what takes none: let it take them while it is read.
    const layer = document.querySelector<HTMLElement>("[data-region=fx]");
    const was = layer?.style.pointerEvents ?? "";
    if (layer !== null) layer.style.pointerEvents = "auto";
    const els = [...document.querySelectorAll<HTMLElement>("[data-fx=pop], [data-intent-of], [data-scene-chips]")].filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== "hidden");
    const under = els.filter((e) => {
      const r = e.getBoundingClientRect();
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return top === null || top.tagName === "CANVAS";
    });
    if (layer !== null) layer.style.pointerEvents = was;
    return { n: els.length, under: under.map((e) => e.getAttribute("data-intent-of") ?? e.textContent ?? "?") };
  });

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

for (const level of ["light", "lively"] as const)
  for (const w of ["small", "medium", "heavy", "boss"] as const) {
    test(`lands every blow of a turn with a ${w} figure striking from the back of the row in Augie, at ${level}`, async ({ page }) => {
      // A whole enemy turn stepped a frame at a time.
      test.setTimeout(240_000);
      const save = backRow(w);
      test.skip(save === null, `no recorded turn with a ${w} blow from the back of the row`);
      const errors = watchErrors(page);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`index.html?hooks=1&motion=${level}`);
      await page.evaluate(() => (window as unknown as Win).__yard.ready());
      await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
      await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save as unknown);
      await page.evaluate(() => (window as unknown as Win).__yard.settle());
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      // Every painting loaded before the clock is held, as in play.
      await page.waitForTimeout(1500);
      await page.evaluate(() => (window as unknown as Win).__yard.clock.freeze());
      await advance(page, 400);
      for (let i = 0; i < 600 && !(await page.evaluate(() => ((window as unknown as Win).__yard.select(null), (window as unknown as Win).__yard.idle()))); i++) await advance(page, FRAME);
      const o = await page.evaluate(() => (window as unknown as Win).__yard.observation());
      await page.evaluate((k) => void (window as unknown as Win).__yard.act(k), endOf(o)!.key);
      await page.waitForTimeout(100);
      let n0 = await pops(page);
      const landed: string[] = [];
      const under = new Set<string>();
      for (let ms = 0, f = 0; ms < 15000; ms += FRAME, f++) {
        await advance(page, FRAME);
        const p = await probe(page);
        if (typeof p.lamp === "number" && f % 4 === 0) for (const u of (await overStage(page)).under) under.add(u);
        const n = await pops(page);
        if (n > n0 && typeof p.lamp === "number") {
          const s = p.figures.find((f) => f.who === p.lamp);
          const a = p.figures.find((f) => f.who === "augie");
          if (s !== undefined && a?.box != null && s.box !== null && STRIKES.has(s.pose) && meleeKind(s.id) && s.x > a.x && ["hurt", "stagger", "guard"].includes(a.pose)) {
            // Its painting's end as drawn, its lean included (the box's near edge on a page whose probe has no `tip`).
            const short = (s.tip?.x ?? s.box.x) - (a.box.x + a.box.w);
            landed.push(`${s.id} ${Math.round(short)}`);
            expect(short, `${s.id}'s ${s.pose} ends ${Math.round(short)} px from Augie's front`).toBeLessThanOrEqual(2);
            expect(short, `${s.id}'s ${s.pose} ends ${Math.round(-short)} px into Augie`).toBeGreaterThanOrEqual(-DEEP - 2);
          }
        }
        n0 = n;
        if (ms > 2000 && (await page.evaluate(() => ((window as unknown as Win).__yard.select(null), (window as unknown as Win).__yard.idle())))) break;
      }
      expect(landed.length, "blows landed").toBeGreaterThan(0);
      expect([...under], "chips or numbers drawn under the stage").toEqual([]);
      expect(errors).toEqual([]);
    });
  }
