// A fight from its first turn to the card it pays, all of it by a real mouse at 1728 by 934: a source laid and cards cast
// by a drag onto the water or a foe, fish carried to their places, END TURN, and the reward's card taken; then a fight of
// Act 2, whose stones are chosen first. A headless copy of the engine plays the same keys, and the page's observation is
// held to it after each. On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/played.browser.ts [--url http://127.0.0.1:5301/] [--shots DIR] [--frame encounter-…] [--turns 30]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { perform, still } from "../../../../packages/shell/gfx/drive.ts";
import { loadShellClient } from "../../../../packages/shell/node/load.ts";
import type { ActionKey, GameClient } from "../../../../packages/shell/src/game.ts";
import type { FrameRecord, ShellHooks } from "../../../../packages/shell/src/page.ts";
import type { Outcome, PgObs, PgState, Shape } from "../shape.tsx";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, shots: { type: "string" }, frame: { type: "string", multiple: true }, turns: { type: "string", default: "30" } } });
const { engine } = (await loadShellClient(readManifest("pelagic"))) as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };

const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));
page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
let shot = 0;
const see = async (name: string): Promise<void> => {
  if (o.shots === undefined) return;
  mkdirSync(o.shots, { recursive: true });
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(o.shots, `${String(shot++).padStart(3, "0")}-${name.replace(/[^a-z0-9-]+/gi, "_")}.jpg`), type: "jpeg", quality: 86 });
};

/** Where two observations first part, and what each says there. */
function differs(a: unknown, b: unknown, at = ""): string {
  if (JSON.stringify(a) === JSON.stringify(b)) return "";
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return `${at}: ${JSON.stringify(a)?.slice(0, 120)} / ${JSON.stringify(b)?.slice(0, 120)}`;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const d = differs((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${at}.${k}`);
    if (d !== "") return d;
  }
  return at;
}

/** How a turn that ends so is liked: her health first, then the hunter's, then her fish. */
const worth = (x: Outcome): number => 4 * x.after.hp - Object.values(x.after.foes).reduce((n, f) => n + f.hp, 0) - 2 * Object.values(x.after.followers).filter((f) => f.dies !== null).length + (x.after.hp <= 0 ? -1000 : 0);
const outcome = (s: PgState): Outcome | null => engine.observe(s).turn?.outcome ?? null;

/** The next key of her turn: the stones, then cards of one way at one foe, then each fish to its best place, then END TURN. */
function nextKey(s: PgState, tried: Set<string>): ActionKey | null {
  const obs = engine.observe(s) as PgObs;
  const legal = engine.legal(obs).map((l) => l.key);
  const stones = legal.find((k) => k.startsWith("mech:fall:stones:"));
  if (stones !== undefined) return stones;
  if (obs.screen.view === "reward") return legal.find((k) => k.startsWith("takeCard") || k.startsWith("takeRelic")) ?? legal[0] ?? null;
  if (obs.screen.view !== "encounter") return null;
  const t = obs.turn;
  if (t === null) return legal[0] ?? null;
  if (t.spend?.open === true) return t.end.key;
  const plays = legal.filter((k) => k.startsWith("play:"));
  const at = (k: string): string => k.split(">")[0]!;
  const one = plays.find((k) => !tried.has(k) && plays.filter((q) => at(q) === at(k)).length === 1);
  if (one !== undefined) return one;
  const now = outcome(s);
  for (const [id, ways] of Object.entries(t.choices)) {
    if (now === null || tried.has(`fish:${id}`)) continue;
    tried.add(`fish:${id}`);
    const best = ways.flatMap((c) => {
      if (c.key === null || c.order.kind === "r") return [];
      const r = engine.step(s, c.key);
      const x = r.ok ? outcome(r.state) : null;
      return x === null ? [] : [{ key: c.key, n: worth(x) }];
    }).sort((a, b) => b.n - a.n)[0];
    if (best !== undefined && best.n > worth(now)) return best.key;
  }
  return t.end.key;
}

async function playFrom(name: string, start: PgState): Promise<void> {
  let s = start;
  await page.evaluate((x: unknown) => (window as unknown as Win).__yard.loadSave(x), s as unknown);
  await still(page);
  await see(`${name}-opens`);
  let tried = new Set<string>();
  const made: Record<string, number> = {};
  for (let i = 0, turns = 0; i < 400 && turns < Number(o.turns); i++) {
    const key = nextKey(s, tried);
    if (key === null) break;
    tried.add(key);
    const r = engine.step(s, key);
    if (!r.ok) { fault(name, key, "the copy refused", r); break; }
    try {
      const how = await perform(page, key);
      await still(page);
      const what = `${key.split(":").slice(0, key.startsWith("mech") ? 3 : 1).join(":")} by ${how}`;
      made[what] = (made[what] ?? 0) + 1;
    } catch (e) {
      fault(name, key, (e as Error).message.split("\n")[0]);
      await see(`${name}-fault`);
      break;
    }
    s = r.state;
    const ends = key.startsWith("endTurn");
    if (ends || key.startsWith("order") || key.startsWith("mech")) await see(`${name}-t${turns}-${key.slice(0, 30)}`);
    if (ends) { turns++; tried = new Set(); }
    const mine = await page.evaluate(() => (window as unknown as Win).__yard.observation());
    const copy = engine.observe(s);
    if (JSON.stringify(mine) !== JSON.stringify(copy)) { fault(name, key, "the page and the copy differ", differs(mine, copy)); await see(`${name}-differs`); break; }
    const view = engine.observe(s).screen.view;
    if (view !== "encounter" && view !== "reward") break;
  }
  await see(`${name}-ends`);
  console.log(name, "ends at", engine.observe(s).screen.view, "health", engine.observe(s).run.hp, "made", made, "said by the page", await page.evaluate(() => (window as unknown as Win).__yard.errors()));
}

await page.goto(`${o.url}index.html?hooks=1`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames()) as readonly FrameRecord[];
console.log(frames.length, "frames,", frames.filter((f) => f.tags.includes("act:3")).length, "of Act 3");
const first = (act: number): string[] => frames.filter((f) => f.id.startsWith("encounter-") && f.tags.includes(`act:${act}`)).slice(0, 1).map((f) => f.id);
for (const id of o.frame ?? [...first(1), ...first(2)]) {
  const f = frames.find((x) => x.id === id);
  if (f === undefined) fault("no frame", id);
  else await playFrom(id, f.save as PgState);
}
await browser.close();
console.log("faults", faults);
process.exit(faults === 0 ? 0 : 1);
