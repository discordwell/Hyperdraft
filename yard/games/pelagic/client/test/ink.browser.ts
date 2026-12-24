// The ink and the stones by a real mouse at 1728 by 934 (client/ink.tsx, client/stones.tsx): a card let go over Maren, or pressed and then her; one before
// the last stays in an arm, over another card's play too, and comes back by a press; a card of no colour goes to one of
// three; and once she has inked she takes none. After each the page's observation is held to the engine's own step. On a
// page served by `pnpm yard play --game pelagic --port 5301`, from yard/:
//   node games/pelagic/client/test/ink.browser.ts [--url http://127.0.0.1:5301/] [--shots DIR] [--phone] [--only ink|stones]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import type { PgState, Shape } from "../shape.tsx";
import { game } from "../../content/index.ts";
import { cardOf } from "../../mechanics/fall/data.ts";
import type { CardId } from "../../../../packages/core/src/index.ts";
import { afterInks, busyTurn, fallView, holding, withStones } from "./held.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, shots: { type: "string" }, phone: { type: "boolean", default: false }, only: { type: "string" } } });
const manifest = readManifest("pelagic");
const loaded = await loadClientWith<typeof import("../play.ts")>(manifest, join(import.meta.dirname, "../play.ts"));
const { engine } = loaded.client as unknown as GameClient<Shape>;
const { inkKey } = loaded.other;
type Win = { __yard: ShellHooks };

const browser = await launch();
const page = await (await browser.newContext(o.phone ? { viewport: { width: 852, height: 393 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1728, height: 934 } })).newPage();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));
page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
let shot = 0;
const see = async (name: string): Promise<void> => {
  if (o.shots === undefined) return;
  mkdirSync(o.shots, { recursive: true });
  await page.screenshot({ path: join(o.shots, `${String(shot++).padStart(2, "0")}-${name}.jpg`), type: "jpeg", quality: 88 });
};
const yard = <T>(fn: string, arg?: unknown): Promise<T> => page.evaluate(([f, a]) => ((window as unknown as Win).__yard as unknown as Record<string, (x: unknown) => unknown>)[f as string]!(a), [fn, arg] as const) as Promise<T>;
const mid = async (sel: string, up = 0.5) => {
  const b = await page.locator(sel).last().boundingBox({ timeout: 8000 });
  if (b === null) throw new Error(`nothing at ${sel}`);
  return { x: b.x + b.width / 2, y: b.y + b.height * up };
};
const load = async (s: PgState): Promise<void> => {
  await yard("loadSave", s);
  await still(page);
};
/** Takes a card up and holds it over a drop. */
const carry = async (uid: number, drop: string): Promise<void> => {
  const a = await mid(`[data-hand-card="${uid}"]`, 0.4);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + 6, a.y - 60, { steps: 4 });
  await page.mouse.move(700, 480, { steps: 4 });
  const p = await mid(`[data-drop="${drop}"]`);
  await page.mouse.move(p.x, p.y, { steps: 5 });
  await page.waitForTimeout(500);
};
const press = async (sel: string): Promise<void> => {
  const p = await mid(sel, 0.4);
  await page.mouse.move(p.x, p.y, { steps: 3 });
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(400);
};
const same = async (what: string, from: PgState, key: string): Promise<PgState> => {
  await still(page);
  const r = engine.step(from, key as never);
  if (!r.ok) { fault(what, "the engine refuses", key); return from; }
  if (JSON.stringify(await yard("observation")) !== JSON.stringify(engine.observe(r.state))) fault(what, "the page is not where", key, "leads");
  else console.log("ok", what);
  return r.state;
};

await page.goto(`${o.url}index.html?hooks=1&nowebgl`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
const start = busyTurn(engine);
/** A card of the pack with that colour alone, no source. */
const of = (colour: string): string => Object.keys(game.content.cards).find((id) => { const c = cardOf(game, id as CardId); return c !== null && c !== undefined && c.kind !== "source" && c.colours.join() === colour; })!;
const hand = (s: PgState) => fallView(engine, s).hand;

if (o.only !== "stones") {
  {
    const { s, uid } = holding(afterInks(start, 0), of("glow"));
    await load(s);
    await see("one-rest");
    await carry(uid, "stage");
    await see("one-held");
    await page.mouse.up();
    await load(s);
    await carry(uid, "maren");
    await see("one-over-her");
    await page.mouse.up();
    for (const ms of [120, 250, 350]) { await page.waitForTimeout(ms); await see("one-goes"); }
    const next = await same("a card let go over her", s, inkKey([{ card: uid }]));
    await see("one-done");
    const other = hand(next)[0]!.card;
    await carry(other, "maren");
    await page.mouse.up();
    await page.waitForTimeout(250);
    await see("one-again");
    if (JSON.stringify(await yard("observation")) !== JSON.stringify(engine.observe(next))) fault("she inked twice in a turn");
  }
  {
    const { s, uid } = holding(afterInks(start, 0), of("heat"));
    await load(s);
    await press(`[data-hand-card="${uid}"]`);
    await see("one-picked");
    await press(`[data-spot="maren"]`);
    await same("a card pressed, then her", s, inkKey([{ card: uid }]));
  }
  {
    const { s, uid } = holding(afterInks(start, 1), of("glow"));
    const second = hand(s).find((h) => h.card !== uid && h.clouds.length > 0)!.card;
    await load(s);
    await see("two-rest");
    await carry(uid, "maren");
    await page.mouse.up();
    await page.waitForTimeout(500);
    await see("two-one-in");
    if ((await page.locator(`[data-in-arm="${uid}"]`).count()) !== 1) fault("the first card stands in no arm");
    // Regression (a stranger's play, 2026-12-23): pressed while she waited for the second card, Maren opened the rules.
    const her = await mid('[data-region="ink"] > span');
    await page.mouse.move(her.x, her.y, { steps: 4 });
    await page.mouse.down();
    await page.mouse.up();
    const risen = await page.evaluate(() => document.getAnimations().filter((a) => a.effect instanceof KeyframeEffect && a.effect.target instanceof HTMLElement && a.effect.target.dataset["handCard"] !== undefined && a.effect.getKeyframes().some((k) => "translate" in k || "filter" in k)).length);
    if (risen !== hand(s).length - 1) fault("a press on her while the ink waits calls", risen, "cards of", hand(s).length - 1);
    await page.waitForTimeout(400);
    await see("two-called");
    if ((await page.locator('[role="dialog"]').count()) > 0) fault("a press on her while the ink waits opens a page");
    await press(`[data-in-arm="${uid}"]`);
    if ((await page.locator(`[data-hand-card="${uid}"]`).count()) !== 1) fault("a press on a card in an arm does not bring it back");
    await carry(uid, "maren");
    await page.mouse.up();
    await carry(second, "maren");
    await see("two-second-over");
    await page.mouse.up();
    await same("two cards, the first in an arm", s, inkKey([{ card: uid }, { card: second }]));
    await see("two-done");
  }
  {
    const { s, uid } = holding(afterInks(start, 0), "wreckfish");
    await load(s);
    await carry(uid, "pearl:drift");
    await see("plain-drift");
    await page.mouse.up();
    await same("a card of no colour, as Drift", s, inkKey([{ card: uid, colour: "drift" }]));
  }
  {
    // A card nothing can pay for is still ink.
    const { s: rich, uid } = holding(afterInks(start, 0), of("drift"));
    const s = structuredClone(rich) as PgState;
    (s.inner as unknown as { screen: { enc: { mech: { fall: { mana: object } } } } }).screen.enc.mech.fall.mana = { glow: 0, drift: 0, heat: 0, any: 0 };
    await load(s);
    await see("poor-rest");
    await carry(uid, "maren");
    await see("poor-over-her");
    await page.mouse.up();
    await same("a card she cannot pay for", s, inkKey([{ card: uid }]));
    await page.waitForTimeout(900);
    await press(`[data-control="undo"]`);
    await still(page);
    if (JSON.stringify(await yard("observation")) !== JSON.stringify(engine.observe(s))) fault("UNDO does not take the ink back");
    await see("poor-undone");
  }
}
if (o.only !== "ink") {
  // Her two stones of Act 3: one colour dragged into the pool, the other pressed.
  const s = withStones(start, 2);
  await load(s);
  await see("stones-wait");
  const a = await mid(`[data-control="stone:heat"]`);
  const b = await mid(`[data-hole="0"]`);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await see("stones-dragged");
  await page.mouse.up();
  await page.waitForTimeout(200);
  await see("stones-one");
  await press(`[data-control="stone:glow"]`);
  await same("her stones, one dragged and one pressed", s, "mech:fall:stones:heat.glow");
  await see("stones-done");
}
if (o.only !== "ink") {
  // What a card held would draw, and what is left to spend.
  const { s, uid } = holding(start, "feel_around");
  await load(s);
  await press(`[data-hand-card="${uid}"]`);
  await press(`[data-spot="card:${hand(s).find((h) => h.card !== uid)!.card}"]`);
  await page.mouse.move(860, 420);
  await page.waitForTimeout(500);
  await see("held-draws");
}
if (o.only !== "ink") {
  // A source carried to the mana, where a player takes it first.
  const { s, uid } = holding(start, "source_glow");
  await load(s);
  await carry(uid, "pool");
  await see("source-over-mana");
  await page.mouse.up();
  await same("a source let go over the mana", s, `play:${uid}`);
  await see("source-laid");
}
await browser.close();
console.log("faults", faults);
process.exit(faults === 0 ? 0 : 1);
