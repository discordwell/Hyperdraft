// A real fight with a person in it, at the owner's window, to judge his body where a player meets it:
//
//   node packages/client/scripts/person-fight.ts <out folder> mugger [runner person.lottie ...]
//
//   fight-<id>.png       the first case he fights in, at rest: he is there from the start, comes with a later wave, or is
//                        called (by another, or by what goes on in the room). One whom only your own work in the case
//                        or its rule brings in (the Wrong One, the men under the towels) stands in the first man's place. For someone who only stands by
//                        (`person.<id>`), the first case that is drawn with that painting
//   fight-<id>-blow.png  only with BLOW=yes, for it takes minutes: the moment his blow lands, or his own move where he strikes nobody
//
// With no arguments it lists everyone who fights or stands by in a case and has no body yet, and which of them are painted.
// SIZE=844x390 draws another window. The client must have been built (pnpm client:build --game four-dollars).

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { noir } from "@yard/content-noir";
import { artIdOf, firstOf } from "../src/shared/assets/catalog.ts";
import { figureIn } from "../src/shared/assets/figure-in.ts";
import { firstTurnState } from "../src/shared/hooks/fixtures.ts";

type Figure = { readonly id: string; readonly kind: string; readonly pose: string };
type Hooks = {
  readonly __yard: { ready(): Promise<void>; loadSave(s: object): Promise<void>; settled(): Promise<void>; settle(): Promise<void>; act(key: string): Promise<{ ok: boolean }>; legal(): { key: string }[]; readonly clock: { freeze(): void; advance(ms: number): Promise<void>; release(): void } };
  readonly __yardStage: { probe(): { readonly figures: readonly Figure[] } };
};

const client = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [out = "fights", ...ids] = process.argv.slice(2);
const [width = 1728, height = 934] = (process.env["SIZE"] ?? "1728x934").split("x").map(Number);
const port = Number(process.env["YARD_SHEET_PORT"] ?? 9727);

if (process.argv.length === 2) {
  const { folder } = JSON.parse(readFileSync(join(client, "art/paintings.json"), "utf8")) as { folder: string };
  const { cases, enemies } = noir.content;
  const fighters = Object.keys(enemies).map((e) => [artIdOf(e), `char.${artIdOf(e)}.idle`] as const);
  const standers = Object.values(cases).flatMap((c) => (c.people ?? []).map((p) => [figureIn(String(c.id), p), `person.${figureIn(String(c.id), p)}`] as const));
  for (const [id, painting] of new Map([...fighters, ...standers])) {
    if (existsSync(join(client, "src/stage/cast", `${id}.json`))) continue;
    console.log(painting, existsSync(join(client, "../../..", folder, `${painting}.webp`)) ? "is painted" : "has no painting");
  }
  process.exit();
}
mkdirSync(out, { recursive: true });

/** The cases someone fights in, soonest met first: those he opens before those he joins later, or is called into by another. The second of a trade stands where two of it open the fight. */
const casesOf = (id: string): string[] => {
  const { cases, enemies } = noir.content;
  const first = firstOf(id);
  if (first !== null) return Object.values(cases).filter((c) => c.enemies.filter((e) => artIdOf(e.enemy) === first).length > 1).map((c) => String(c.id));
  const callers = Object.values(enemies).filter((e) => JSON.stringify(e).includes(`"enemy":"${id}"`)).map((e) => String(e.id));
  const has = (part: unknown, who: readonly string[]): boolean => [...JSON.stringify(part ?? null).matchAll(/"enemy":"(\w+)"/g)].some((m) => who.some((w) => m[1] === w || artIdOf(m[1]!) === w));
  const all = Object.values(cases);
  return [...new Set([...all.filter((c) => has(c.enemies, [id])), ...all.filter((c) => has(c.waves, [id])), ...all.filter((c) => has(c.scene, [id])), ...all.filter((c) => has(c.enemies, callers))].map((c) => String(c.id)))];
};

const site = spawn("node", ["e2e/serve.ts", String(port)], { cwd: client, stdio: "ignore" });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"] });
try {
  const page = await browser.newPage({ viewport: { width, height } });
  // A worker that is drawing for others too takes its time over a picture.
  page.setDefaultTimeout(180_000);
  page.on("pageerror", (e) => console.log("page:", e.message));
  const url = `http://127.0.0.1:${port}/play/yard-noir/index.html?hooks=1`;
  for (let i = 0; !(await fetch(url).then((r) => r.ok, () => false)); i++) {
    if (i > 60) throw new Error("the build does not answer: build the client first");
    await new Promise((r) => setTimeout(r, 500));
  }
  await page.goto(url);
  await page.waitForFunction(() => "__yard" in globalThis, null, { timeout: 120_000 });
  await page.evaluate(() => (globalThis as unknown as Hooks).__yard.ready());
  /**
   * Him on the stage, asked for by his own name or by his paintings' (`major_dix_farrell` is `major_farrell` in the fight).
   * Null too where the fight is over before he came: a stage goes with its fight.
   */
  const figure = (id: string) => {
    const names = [id, ...Object.keys(noir.content.enemies).filter((e) => artIdOf(e) === id)];
    return page.evaluate((names) => (globalThis as unknown as Partial<Hooks>).__yardStage?.probe().figures.find((f) => names.includes(f.id)) ?? null, names);
  };
  const load = async (id: string, instead: string | null = null): Promise<void> => {
    const save = firstTurnState(noir, id);
    const { screen } = save;
    if (instead !== null && screen.screen === "encounter") {
      const def = Object.values(noir.content.enemies).find((e) => e.id === instead)!;
      Object.assign(screen.enc.enemies[0]!, { enemy: def.id, hp: def.hp, maxHp: def.hp, intent: { action: def.pattern.actions[0]!.id, hesitate: false } });
    }
    // Nobody plays a card here, and whoever comes on the third turn has to find Augie alive.
    save.run.hp = save.run.maxHp = 900;
    await page.evaluate(async (save: string) => { const y = (globalThis as unknown as Hooks).__yard; await y.loadSave(JSON.parse(save)); await y.settled(); }, JSON.stringify(save));
    await page.waitForFunction(() => "__yardStage" in globalThis, null, { timeout: 60_000 });
    await page.waitForTimeout(1500);
  };
  const endTurn = () => page.evaluate(() => { const keys = (globalThis as unknown as Hooks).__yard.legal().map((l) => l.key); return keys.find((k) => k === "endTurn:") ?? keys.find((k) => k.startsWith("endTurn")) ?? null; });
  for (const id of ids) {
    if (id.startsWith("person.")) {
      const c = Object.values(noir.content.cases).find((c) => c.people?.some((p) => `person.${figureIn(String(c.id), p)}` === id));
      if (c === undefined) {
        console.log(`${id}: stands in no fight`);
        continue;
      }
      await load(String(c.id));
      await page.waitForTimeout(1200);
      await page.screenshot({ path: join(out, `fight-${id.slice(7)}.png`) });
      console.log(join(out, `fight-${id.slice(7)}.png`), c.id);
      continue;
    }
    let found = false;
    const only = Object.values(noir.content.cases).find((c) => JSON.stringify(c.beats).includes(`"enemy":"${id}"`) || JSON.stringify(c.mech ?? null).includes(`"${id}"`));
    for (const [c, instead] of [...casesOf(id).map((c) => [c, null] as const), ...(only === undefined ? [] : [[String(only.id), id] as const])]) {
      await load(c, instead);
      for (let turn = 1; turn <= 5; turn++) {
        if ((await figure(id)) !== null) { found = true; break; }
        const key = await endTurn();
        if (key === null) break;
        await page.evaluate(async (key) => { const y = (globalThis as unknown as Hooks).__yard; await y.act(key); await y.settle(); await y.settled(); }, key);
        await page.waitForTimeout(800);
      }
      if (!found) continue;
      await page.waitForTimeout(1200);
      await page.screenshot({ path: join(out, `fight-${id}.png`) });
      console.log(join(out, `fight-${id}.png`), c);
      if (process.env["BLOW"] !== "yes") break;
      // Turn after turn until he makes his move.
      for (let turn = 0, struck = false; turn < 4 && !struck; turn++) {
        const key = await endTurn();
        if (key === null) break;
        await page.evaluate((key) => { const y = (globalThis as unknown as Hooks).__yard; y.clock.freeze(); void y.act(key); }, key);
        for (let i = 0; i < 80 && !struck; i++) {
          await page.evaluate(() => (globalThis as unknown as Hooks).__yard.clock.advance(100));
          const pose = (await figure(id))?.pose ?? "";
          if (!/^(attack|contact|move)/.test(pose)) continue;
          // On to where the blow has gone home (a raise is over by then too).
          for (let k = 0; k < 3; k++) await page.evaluate(() => (globalThis as unknown as Hooks).__yard.clock.advance(50));
          await page.screenshot({ path: join(out, `fight-${id}-blow.png`) });
          console.log(join(out, `fight-${id}-blow.png`));
          struck = true;
        }
        await page.evaluate(async () => { const y = (globalThis as unknown as Hooks).__yard; y.clock.release(); await y.settle(); });
      }
      break;
    }
    if (!found) console.log(`${id}: no fight found`);
  }
} finally {
  await browser.close();
  site.kill();
}
