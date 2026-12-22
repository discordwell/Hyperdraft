// Every way to play a card that names something, by a real mouse at 1728 by 934: each card of the pack that asks, or that
// may come young, is put in the hand of a turn with fish, kin, sources and a spent pile, and played by a drag onto what it
// is for and by a press on it and then on that (client/play.ts `dropsFor`); while it is held the page's numbers are held
// to the engine's answer for the play, and once let go its observation to the engine's own step. On a page served by
// `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/cards.browser.ts [--url http://127.0.0.1:5301/] [--card nip] [--shots DIR]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import type { Shape } from "../shape.tsx";
import { ASKING, busyTurn, fallView, holding, playsToTry } from "./held.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, card: { type: "string", multiple: true }, shots: { type: "string" } } });
const manifest = readManifest("pelagic");
const loaded = await loadClientWith<typeof import("../play.ts")>(manifest, join(import.meta.dirname, "../play.ts"));
const { engine } = loaded.client as unknown as GameClient<Shape>;
const { placesTo, namesOf } = loaded.other;
type Win = { __yard: ShellHooks };
const cards = ASKING.filter((id) => o.card === undefined || o.card.includes(id));

const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
let faults = 0;
let made = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));
page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
let shot = 0;
const see = async (name: string): Promise<void> => {
  if (o.shots === undefined) return;
  mkdirSync(o.shots, { recursive: true });
  await page.screenshot({ path: join(o.shots, `${String(shot++).padStart(3, "0")}-${name.replace(/[^a-z0-9-]+/gi, "_")}.jpg`), type: "jpeg", quality: 86 });
};
const yard = <T>(fn: string, arg?: unknown): Promise<T> => page.evaluate(([f, a]) => ((window as unknown as Win).__yard as unknown as Record<string, (x: unknown) => unknown>)[f as string]!(a), [fn, arg] as const) as Promise<T>;

/** The fish on her side in an observation, by id: what a play that went wrong did. */
const idsOf = (obs: unknown): readonly number[] => (obs as { screen: { mech: { fall: { followers: { id: number }[] } } } }).screen.mech.fall.followers.map((f) => f.id);
type At = { readonly x: number; readonly y: number };
/** The middle of a drop's place, or, of the open water, a point with nothing on it that the card could be for. */
async function placeOf(drop: string): Promise<At | null> {
  if (drop === "stage") return { x: 860, y: 150 };
  const el = page.locator(`:is([data-drop="${drop}"], [data-spot="${drop}"], [data-play-ring="${drop}"])`).last();
  await el.waitFor({ state: "attached", timeout: 6000 }).catch(() => undefined);
  // A fish may still be on its way to its berth: it is pressed where it has come to rest.
  let b = await el.boundingBox({ timeout: 6000 }).catch(() => null);
  for (let was = null as typeof b, i = 0; b !== null && i < 20 && (was === null || Math.hypot(b.x - was.x, b.y - was.y) > 1); i++) {
    was = b;
    await page.waitForTimeout(120);
    b = await el.boundingBox({ timeout: 6000 }).catch(() => null);
  }
  return b === null ? null : { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

// Its animals drawn flat: with no graphics card the 3D ones take seconds a frame.
await page.goto(`${o.url}index.html?hooks=1&nowebgl`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
console.log("the page is up");
const start = busyTurn(engine);
const f0 = fallView(engine, start);
console.log(`the turn: ${f0.followers.length} followers, ${f0.kin.length} kin, ${f0.sources.length} sources; ${cards.length} cards`);

for (const id of cards)
  for (const tier of [0, 1]) {
    const { s, uid } = holding(start, id, tier);
    const h = fallView(engine, s).hand.find((x) => x.card === uid)!;
    for (const key of playsToTry(engine, s, h, loaded.other))
      for (const how of ["drag", "press"] as const) {
        const what = `${id}${tier > 0 ? "+" : ""} ${key} by ${how}`;
        await yard("loadSave", s);
        await still(page);
        const from = await page.locator(`[data-hand-card="${uid}"]`).boundingBox();
        if (from === null) { fault(what, "no card in the hand"); continue; }
        const a: At = { x: from.x + from.width / 2, y: from.y + from.height * 0.4 };
        const places = placesTo(h, (k) => engine.step(s, k).ok, key);
        // Its first drop on open water leaves a card that may name something up, to say what.
        const drops = how === "drag" && places[0] === "stage" && namesOf(h).length > 0 ? ["stage", ...places] : places;
        const want = engine.step(s, key as never);
        let lost = false;
        for (const [i, drop] of drops.entries()) {
          if (i === 0) {
            await page.mouse.move(a.x, a.y);
            await page.mouse.down();
            if (how === "drag") {
              await page.mouse.move(a.x + 6, a.y - 60, { steps: 4 });
              await page.mouse.move(700, 500, { steps: 4 });
            } else await page.mouse.up();
          }
          const p = await placeOf(drop);
          if (p === null) { fault(what, "no place for", drop); await see(`${what}-no-place`); lost = true; break; }
          await page.mouse.move(p.x, p.y, { steps: 5 });
          await page.waitForTimeout(60);
          if (i === drops.length - 1) await see(what);
          if (how === "press" || i > 0) await page.mouse.down();
          await page.mouse.up();
          await page.waitForTimeout(30);
        }
        if (lost) { await page.mouse.up(); continue; }
        await still(page);
        const mine = await yard<unknown>("observation");
        made++;
        if (!want.ok || JSON.stringify(mine) !== JSON.stringify(engine.observe(want.state))) {
          const same = JSON.stringify(mine) === JSON.stringify(engine.observe(s));
          fault(what, `drops ${drops.join(" then ")}`, same ? "nothing was played" : "another play was made", "followers", JSON.stringify(idsOf(mine)), "for", want.ok ? JSON.stringify(idsOf(engine.observe(want.state))) : "no play the engine takes");
          await see(`${what}-fault`);
        }
      }
  }
await browser.close();
console.log("plays made", made, "faults", faults);
process.exit(faults === 0 ? 0 : 1);
