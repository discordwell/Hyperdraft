// The fight by hand, in a real browser with real pointer events (the owner, 2026-12-21: three ways to give an order, one
// result): on turns the sim's players reach, each fish is carried over every place by a mouse, or by a finger on a phone;
// is taken up by a click or a tap and put down by the next; and by its number and a letter. While it is still in the hand
// the page's numbers are held to the engine's answer for that order, and once let go its draft to the engine's own step.
// Escape, a press let go where it began and UNDO are held to leave the turn as it was. On a page served by
// `pnpm yard play --game pelagic --build --port 5301`, from yard/:
//   node games/pelagic/client/test/hands.browser.ts [--url http://127.0.0.1:5301/] [--turns 12] [--form desk|phone] [--shots DIR] [--flat]
// The cards of the hand are played so in cards.browser.ts, the ink and the stones in ink.browser.ts.
// `--flat` draws the animals flat: with no graphics card the 3D ones stall the page, and a finger's tap lasts long enough to be a hold.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { Page } from "@playwright/test";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import type { Finger } from "../../../../packages/shell/gfx/input/finger.ts";
import { finger } from "../../../../packages/shell/gfx/input/finger.ts";
import { loadShellClient } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { gameRefOf, loadGame, makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import type { Outcome, PgState, Shape, TurnView } from "../shape.tsx";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, turns: { type: "string", default: "12" }, form: { type: "string" }, flat: { type: "boolean", default: false }, shots: { type: "string" } } });
const manifest = readManifest("pelagic");
const client = (await loadShellClient(manifest)) as unknown as GameClient<Shape>;
const { engine } = client;
const pack = await loadGame(gameRefOf(manifest));

/** Turns with fish to move: each of a run's fights with the most ways to put them. */
function turnsOf(n: number): PgState[] {
  const out: { readonly s: PgState; readonly ways: number }[] = [];
  for (const [seed, bot] of [[1, "greedy"], [2, "greedy"], [4, "greedy"]] as readonly (readonly [number, BotKind])[]) {
    const player = enginePlayer(engine, pack, makeBot(pack, { bot }));
    let s = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
    let last = "";
    for (let i = 0; i < 700; i++) {
      const keys = player.next(s);
      if (keys.length === 0) break;
      for (const key of keys) {
        const t = engine.observe(s).turn;
        // Just before the turn ends: what she had to place that turn is there, a turn once.
        if (t !== null && t.spend === null && key.startsWith("endTurn:")) {
          const at = `${seed}/${i}`;
          const ways = Object.values(t.choices).reduce((a, cs) => a + cs.filter((c) => c.key !== null).length, 0);
          if (at !== last) out.push({ s: { ...s, draft: { orders: [], spend: [] } }, ways });
          last = at;
        }
        const r = engine.step(s, key);
        if (!r.ok) break;
        s = r.state;
      }
      if (s.inner.screen.screen === "over") break;
    }
  }
  const best = out.sort((a, b) => b.ways - a.ways);
  return Array.from({ length: Math.min(n, best.length) }, (_, i) => best[Math.floor((i * best.length * 0.6) / n)]!.s);
}

let faults = 0;
const done: Record<string, number> = {};
const fault = (...a: unknown[]): void => {
  faults++;
  console.log("FAULT", ...a);
};
const count = (what: string): void => void (done[what] = (done[what] ?? 0) + 1);
const nameOf = (c: { readonly kind: string; readonly guards?: unknown }): string => `place:${c.kind}${c.kind === "g" ? `>${String(c.guards)}` : ""}`;

/** What the page says of the turn now, and what the engine says of an outcome, in the same words. */
const saidOn = (page: Page): Promise<Record<string, unknown>> =>
  page.evaluate(() => {
    const v = (f: string): string | null => document.querySelector(`[data-value-of="${f}"]`)?.textContent?.trim() ?? null;
    return { hp: v("hp:after") ?? v("hero.hp"), fall: v("fall:after") ?? v("fall"), dies: [...document.querySelectorAll('[data-plate-of][data-dies], [data-plate-of]:has([data-goes="in"])')].map((e) => e.getAttribute("data-plate-of")).sort(), verdict: document.querySelector('[data-region="verdict"]')?.getAttribute("data-verdict") ?? null };
  });
function saidBy(s: PgState, x: Outcome): Record<string, unknown> {
  const enc = engine.observe(s).screen;
  const kin = new Set(enc.view === "encounter" ? ((enc as unknown as { mech: { fall: { kin: { uid: number }[] } } }).mech.fall.kin.map((k) => k.uid)) : []);
  const hunter = Object.keys(x.after.foes).map(Number).find((u) => !kin.has(u));
  return {
    hp: String(x.after.hp),
    fall: String(x.after.fall),
    dies: [...Object.entries(x.after.followers).flatMap(([id, f]) => (f.dies === null ? [] : [`f${id}`])), ...Object.entries(x.after.foes).flatMap(([u, f]) => (f.dies === null || Number(u) === hunter ? [] : [`e${u}`]))].sort(),
    verdict: x.after.hp === 0 ? "dies" : hunter !== undefined && x.after.foes[hunter]!.dies !== null ? "wins" : null,
  };
}

const states = turnsOf(Number(o.turns));
const browser = await launch();
for (const form of (["desk", "phone"] as const).filter((x) => o.form === undefined || o.form === x)) {
  const touch = form === "phone";
  const ctx = await browser.newContext(touch ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => fault(form, "page error", e.message));
  await page.goto(`${o.url}index.html?hooks=1${o.flat ? "&nowebgl" : ""}`);
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
  await page.evaluate(() => (window as unknown as { __yard: { ready(): Promise<void> } }).__yard.ready());
  const f: Finger | null = touch ? await finger(page, "chromium") : null;
  const mid = async (sel: string): Promise<{ x: number; y: number } | null> => {
    const b = await page.locator(sel).first().boundingBox();
    return b === null ? null : { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  /** Where a thing stands once it has stopped swimming: a fish under the mouse stops its nosing at the attack zone. */
  const rested = async (sel: string): Promise<{ x: number; y: number } | null> => {
    let was = await mid(sel);
    if (f === null && was !== null) await page.mouse.move(was.x, was.y);
    for (let k = 0; k < 24 && was !== null; k++) {
      await page.waitForTimeout(90);
      const now = await mid(sel);
      if (now !== null && Math.hypot(now.x - was.x, now.y - was.y) < 6) return now;
      was = now;
    }
    return was;
  };
  const draftNow = (): Promise<string> => page.evaluate(() => JSON.stringify((window as unknown as { __yard: { observation(): { turn: { draft: unknown } | null } } }).__yard.observation().turn?.draft ?? null));
  const down = async (p: { x: number; y: number }): Promise<void> => { if (f !== null) await f.down(p); else { await page.mouse.move(p.x, p.y); await page.mouse.down(); } };
  const move = async (a: { x: number; y: number }, b: { x: number; y: number }): Promise<void> => {
    if (f === null) return page.mouse.move(b.x, b.y, { steps: 9 });
    for (let i = 1; i <= 9; i++) await f.move({ x: a.x + ((b.x - a.x) * i) / 9, y: a.y + ((b.y - a.y) * i) / 9 });
  };
  const up = (): Promise<void> => (f !== null ? f.up() : page.mouse.up());
  const press = async (p: { x: number; y: number }): Promise<void> => { await down(p); await up(); };

  for (const [n, s0] of states.entries()) {
    await page.evaluate((x: unknown) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(x), s0 as unknown);
    await still(page);
    await page.waitForTimeout(300);
    // A card nothing plays now says why: pressed on a desk, in its words, open at once; tapped on a phone, on its own face,
    // which a tap puts back. No drag beside the cards selects the page's words (Pelagic's screen, 2026-12-22).
    const shaded = await page.evaluate(() => {
      const r = document.querySelector("[data-hand-card]:has([aria-disabled])")?.getBoundingClientRect();
      return r === undefined ? null : { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    if (shaded !== null) {
      await press(shaded);
      const why = touch ? '[data-peek] [data-words="why"]' : '[role="tooltip"]';
      const said = await page.waitForSelector(why, { timeout: 3000 }).then((e) => e.textContent(), () => null);
      if (said === null || said.trim() === "") fault(form, n, "a card that can't be played said nothing");
      else count(`${form} refused`);
      if (touch) {
        await press((await mid("[data-peek]"))!);
        await page.waitForTimeout(120);
        if ((await page.locator("[data-peek]").count()) !== 0) fault(form, n, "a tap on the picked card did not put it back");
      }
    }
    if (!touch) {
      await page.mouse.move(1290, 900);
      await page.mouse.down();
      await page.mouse.move(500, 300, { steps: 6 });
      await page.mouse.up();
      const chosen = await page.evaluate(() => getSelection()?.toString() ?? "");
      if (chosen !== "") fault(form, n, "a drag selected", chosen.slice(0, 60));
    }
    let s = s0;
    const fish = (engine.observe(s).screen as unknown as { mech: { fall: { followers: { id: number }[] } } }).mech.fall.followers;
    for (const [i, x] of fish.entries()) {
      const t: TurnView = engine.observe(s).turn!;
      const from = JSON.stringify(t.draft);
      const all = (t.choices[x.id] ?? []).filter((c) => c.key !== null);
      const had = t.draft.orders.find((q) => q.follower === x.id) ?? { kind: "w" as const, guards: undefined };
      const acts = (kind: string): boolean => kind === "s" || kind === "e";
      // A place is a lane, or strike, eat and rest. One that may strike or eat and still guard (the Grouper,
      // practised) keeps the other half of what it does, its guard also as it goes home (turn.tsx `putAt`).
      const given = (c: (typeof all)[number]): (typeof all)[number] => {
        const both = c.order.kind === "g" && acts(had.kind) ? { kind: had.kind, guards: c.order.guards } : acts(c.order.kind) && had.guards !== undefined ? { kind: c.order.kind, guards: had.guards } : c.order.kind === "w" && acts(had.kind) && had.guards !== undefined ? { kind: "g" as const, guards: had.guards } : null;
        return all.find((q) => both !== null && q.order.kind === both.kind && q.order.guards === both.guards) ?? c;
      };
      const ways = all.filter((c) => (c.order.kind === "g" || c.order.guards === undefined) && nameOf(c.order) !== nameOf(had) && !(c.order.kind === "g" && c.order.guards === had.guards));
      for (const [w, place] of ways.entries()) {
        const c = given(place);
        const next = engine.step(s, c.key!);
        if (!next.ok) continue;
        const want = engine.observe(next.state).turn!;
        const how = (["drag", "press, press", "keys"] as const)[touch ? w % 2 : (w + i + n) % 3]!;
        const at = `${form} turn ${n} fish ${x.id} ${nameOf(place.order)} by ${how}`;
        // A strike whose kin will be dead by then is a place only right on it.
        // The strikes too swim to their places as one more or fewer comes, and a fish is put in one where it is drawn.
        await page.waitForTimeout(800);
        const a = await rested(`[data-control="follower:${x.id}"]`);
        const b = await mid(`[data-drop="${nameOf(place.order)}"]`);
        if (a === null || b === null) { fault(at, "nothing drawn"); continue; }
        if (how === "keys") {
          await page.keyboard.press(String(i + 1));
          if (place.order.kind === "g") {
            const guards = ways.filter((q) => q.order.kind === "g");
            for (let k = 0; k <= guards.indexOf(place); k++) {
              if (k > 0) await page.keyboard.press(String(i + 1));
              await page.keyboard.press("g");
            }
          } else await page.keyboard.press({ s: "a", w: "w", e: "e" }[place.order.kind as "s"]);
        } else if (how === "drag") {
          await down(a);
          await move(a, b);
          await page.waitForTimeout(90);
          // Still in the hand: every number on the page is the engine's for this order.
          const seen = await saidOn(page);
          const truth = saidBy(s, want.outcome!);
          if (JSON.stringify(seen) !== JSON.stringify(truth)) fault(at, "in the hand the page says", seen, "the engine", truth);
          if ((await draftNow()) !== from) fault(at, "gave an order before it was let go");
          if (o.shots !== undefined && w === 0) {
            mkdirSync(o.shots, { recursive: true });
            await page.waitForTimeout(500);
            await page.screenshot({ path: join(o.shots, `${form}-${n}-${x.id}-${place.order.kind}.jpg`), type: "jpeg", quality: 84 });
          }
          await up();
        } else {
          await press(a);
          await page.waitForTimeout(60);
          // The same place, pressed where it stands: a finger that taps carries nothing over itself.
          const over = touch ? { x: b.x, y: b.y - 28 } : b;
          await press(over);
        }
        await still(page);
        const now = await draftNow();
        if (now !== JSON.stringify(want.draft)) fault(at, "left", now, "not", JSON.stringify(want.draft));
        else {
          const seen = await saidOn(page);
          const truth = saidBy(next.state, want.outcome!);
          if (JSON.stringify(seen) !== JSON.stringify(truth)) fault(at, "let go the page says", seen, "the engine", truth);
          count(`${form} ${how}`);
        }
        // UNDO, by its button or its key, puts the turn back as it was.
        // By keys a guard is given place by place, each an order of its own.
        for (let k = 0; k <= ways.length && (await draftNow()) !== from; k++) {
          if (!touch && w % 2 === 0) await page.keyboard.press("Control+z");
          else {
            const u = (await mid('[data-control="undo"]'))!;
            await press(u);
          }
          await still(page);
          await page.waitForTimeout(60);
        }
        if ((await draftNow()) !== from) {
          fault(at, "UNDO left", await draftNow());
          if (o.shots !== undefined) await page.screenshot({ path: join(o.shots, `fault-${faults}.jpg`), type: "jpeg", quality: 84 });
        }
        else count(`${form} undone`);
      }
      // Taken up and carried, then Escape or the mouse's other button: nothing is given, and nothing opens. Regression (the
      // lead, 2026-12-24): with the other button the fish stayed on the pointer, and went wherever that came up.
      const a = await rested(`[data-control="follower:${x.id}"]`);
      const z = await mid('[data-drop="place:s"]');
      for (const by of touch || a === null || z === null ? [] : (["Escape", "other button"] as const)) {
        await down(a!);
        await move(a!, z!);
        if (by === "Escape") await page.keyboard.press("Escape");
        else {
          await page.mouse.down({ button: "right" });
          await page.mouse.up({ button: "right" });
        }
        await up();
        await still(page);
        if ((await draftNow()) !== from) fault(form, n, x.id, by, "gave an order");
        else count(`home by ${by}`);
      }
      // Left at one of its ways, so the next fish meets a fuller board.
      const keep = ways[(i + n) % Math.max(1, ways.length)];
      if (keep === undefined) continue;
      const r = engine.step(s, keep.key!);
      if (!r.ok) continue;
      s = r.state;
      await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), keep.key as string);
      await still(page);
      await page.waitForTimeout(120);
    }
  }
  await ctx.close();
}
await browser.close();
console.log("turns", states.length, "made", done, "faults", faults);
process.exit(faults === 0 ? 0 : 1);
