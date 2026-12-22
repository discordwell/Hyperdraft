// A fight from its first turn to the card it pays, all of it by a real mouse at 1728 by 934: a source laid and cards cast
// by a drag onto the water or a foe, fish carried to their places, END TURN, and the reward's card taken; then a fight of
// Act 2, whose stones are chosen first. The sim's player plays on a headless copy of the engine, and the page's observation is
// held to it after each. With --loose, random fights in their place, by their seeds: any cards, plays, Acts and orders (loose.ts). On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/played.browser.ts [--url http://127.0.0.1:5301/] [--shots DIR] [--frame encounter-…] [--turns 30] [--fast] [--loose 4]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { perform, still } from "../../../../packages/shell/gfx/drive.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { ActionKey, GameClient } from "../../../../packages/shell/src/game.ts";
import type { FrameRecord, ShellHooks } from "../../../../packages/shell/src/page.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { gameRefOf, loadGame, makeBot } from "../../../../packages/sim/src/index.ts";
import type { PgState, Shape } from "../shape.tsx";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, shots: { type: "string" }, frame: { type: "string", multiple: true }, turns: { type: "string", default: "30" }, fast: { type: "boolean", default: false }, loose: { type: "string", multiple: true } } });
const manifest = readManifest("pelagic");
const loaded = await loadClientWith<typeof import("./loose.ts")>(manifest, join(import.meta.dirname, "loose.ts"));
const { engine } = loaded.client as unknown as GameClient<Shape>;
const { dice, looseFight, looseKeys } = loaded.other;
const pack = await loadGame(gameRefOf(manifest));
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

/** Whether a mouse can do it yet: a card with several ways at one target and an ink cannot, and are taken by the page's hook and counted apart. */
function byMouse(s: PgState, key: string): boolean {
  if (key.startsWith("mech:fall:ink:")) return false;
  if (!key.startsWith("play:")) return true;
  const at = (k: string): string => k.split(">")[0]!;
  const ways = engine.legal(engine.observe(s)).map((l) => l.key as string).filter((k) => at(k) === at(key));
  const whole = ways.filter((k) => !k.includes(">young"));
  const one = whole.length > 0 ? whole : ways;
  return one.length === 1 && one[0] === key;
}

type Player = (s: PgState) => readonly ActionKey[];
const bot = (): Player => {
  const player = enginePlayer(engine, pack, makeBot(pack, { bot: "greedy" }));
  return (s) => player.next(s);
};
/** Anything the engine takes: two or three plays, Acts and inks a turn, then an order for each of hers, then the turn's end. */
function anyhow(seed: number): Player {
  const r = dice(seed);
  let plays = 3;
  return (s) => {
    const o = engine.observe(s);
    const sent = looseKeys(r, o).filter((k) => engine.step(s, k).ok);
    if (sent.length > 0 && (plays > 0 || o.turn === null || o.turn.end.why !== null)) {
      plays--;
      return [sent[r(sent.length)]!];
    }
    if (o.turn === null) return [];
    plays = 2 + r(2);
    const keys: ActionKey[] = [];
    let q = s;
    const send = (k: ActionKey): void => {
      const next = engine.step(q, k);
      if (next.ok) q = (keys.push(k), next.state);
    };
    for (const id of Object.keys(o.turn.choices)) {
      const ways = (engine.observe(q).turn?.choices[Number(id)] ?? []).flatMap((w) => (w.key === null ? [] : [w.key]));
      if (ways.length > 0) send(ways[r(ways.length)]!);
    }
    if (engine.observe(q).turn!.end.key === "spend:open") send("spend:open" as ActionKey);
    return [...keys, engine.observe(q).turn!.end.key];
  };
}

async function playFrom(name: string, start: PgState, next: Player): Promise<void> {
  let s = start;
  await page.evaluate((x: unknown) => (window as unknown as Win).__yard.loadSave(x), s as unknown);
  if (o.fast) await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("fast"));
  await still(page);
  await see(`${name}-opens`);
  const made: Record<string, number> = {};
  let turns = 0;
  for (let over = false; !over && turns < Number(o.turns); ) {
    const keys = next(s);
    if (keys.length === 0) break;
    for (const key of keys) {
      const r = engine.step(s, key);
      if (!r.ok) { fault(name, key, "the copy refused", r); over = true; break; }
      const hand = byMouse(s, key);
      try {
        const how = hand ? await perform(page, key) : "hook";
        if (!hand) await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key as string);
        await still(page);
        const what = `${key.split(":").slice(0, key.startsWith("mech") ? 3 : 1).join(":")} by ${how}`;
        made[what] = (made[what] ?? 0) + 1;
      } catch (e) {
        fault(name, key, (e as Error).message.split("\n")[0]);
        await see(`${name}-fault`);
        over = true;
        break;
      }
      s = r.state;
      const copy = engine.observe(s);
      const mine = await page.evaluate(() => (window as unknown as Win).__yard.observation());
      if (JSON.stringify(mine) !== JSON.stringify(copy)) { fault(name, key, "the page and the copy differ", differs(mine, copy)); over = true; break; }
      if (/^(endTurn|order|mech|take)/.test(key)) await see(`${name}-t${turns}-${key.slice(0, 30)}`);
      if (key.startsWith("endTurn")) turns++;
      // The fight won and its reward taken: the next page is the slope.
      if (copy.screen.view !== "encounter" && copy.screen.view !== "reward") { over = true; break; }
    }
  }
  await see(`${name}-ends`);
  console.log(name, "ends after", turns, "turns at", engine.observe(s).screen.view, "health", engine.observe(s).run.hp, "made", made, "said by the page", await page.evaluate(() => (window as unknown as Win).__yard.errors()));
}

await page.goto(`${o.url}index.html?hooks=1`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames()) as readonly FrameRecord[];
console.log(frames.length, "frames,", frames.filter((f) => f.tags.includes("act:3")).length, "of Act 3");
const first = (act: number): string[] => frames.filter((f) => f.id.startsWith("encounter-") && f.tags.includes(`act:${act}`)).slice(0, 1).map((f) => f.id);
for (const seed of o.loose ?? []) await playFrom(`loose-${seed}`, looseFight(Number(seed)), anyhow(Number(seed)));
for (const id of o.frame ?? (o.loose === undefined ? [...first(1), ...first(2)] : [])) {
  const f = frames.find((x) => x.id === id);
  if (f === undefined) fault("no frame", id);
  else await playFrom(id, f.save as PgState, bot());
}
await browser.close();
console.log("faults", faults);
process.exit(faults === 0 ? 0 : 1);
