// A run somebody has begun goes on in the next build (the owner). Runs are played in the older build and kept every nine
// steps, and the newer one opens each, goes back as far as UNDO goes, and plays 25 steps on. older.sh does both.
//
//   node older.mjs make --out DIR [--seeds 1,2,3] [--difficulty hard] [--secs 40]     (bundled in the tree of the older build)
//   node older.mjs open --dir DIR [--part 0/3]                                        (bundled in the tree of the newer one)
//
// Wanted: as many "opens" and "plays on" as "saves", no "undo LOST", no "THROWS".

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { enginePlayer } from "../../../loops/player.ts";
import { NARROW } from "../../../packages/lookback/src/play.ts";
import { openEnvelope } from "../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../packages/shell/src/session/session.ts";
import { SearchBot } from "../../../packages/sim/src/bots.ts";
import { defaultsFor } from "../../../packages/sim/src/index.ts";
import client from "../client/index.tsx";
import { game } from "../content/index.ts";

const arg = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : (process.argv[i + 1] ?? or);
};
const { engine } = client as any, alone = { runlog: null, client: null, kept: () => null, at: () => null };

function make(): void {
  const out = arg("out", "older"), difficulty = arg("difficulty", "hard"), secs = Number(arg("secs", "40"));
  mkdirSync(out, { recursive: true });
  for (const seed of arg("seeds", "1").split(",").map(Number)) {
    const store = memoryStore(), bot = new SearchBot(game, { ...defaultsFor(game), t2: { ...NARROW, maxSteps: 150 } });
    const player = enginePlayer(engine, game, bot as any);
    const run: any = Session.newRun(client as any, { seed, difficulty, variant: null } as any, { ...alone, mode: "run", store, by: "public", profile: engine.profiles.fresh } as any);
    const began = Date.now();
    let steps = 0, kept = 0;
    while (!run.over() && Date.now() - began < secs * 1000) {
      for (const key of player.next(run.now.state)) {
        run.act(key);
        steps += 1;
        if (run.over()) break;
        if (steps % 9 === 0) writeFileSync(`${out}/${difficulty}-${seed}-${String(++kept).padStart(3, "0")}.json`, JSON.stringify({ depth: run.undoDepth(), data: Object.fromEntries((store as any).data) }));
      }
    }
    console.log(`${difficulty} ${seed}: ${steps} steps, act ${run.now.state.inner.run.act}, ${kept} kept`);
  }
}

function open(): void {
  const dir = arg("dir", "older"), [part, of] = arg("part", "0/1").split("/").map(Number) as [number, number];
  const now = expectOf({ ns: "pelagic", engine } as never), n: Record<string, number> = {}, said: string[] = [];
  const add = (k: string): void => void (n[k] = (n[k] ?? 0) + 1);
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json")).sort().filter((_, i) => i % of === part)) {
    add("saves");
    try {
      const { depth, data } = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
      const slot = Object.keys(data).find((k) => k.endsWith(".save"))!, opened: any = openEnvelope(data[slot], now);
      if (opened.kind !== "ok") {
        add(`not opened: ${opened.kind}`);
        continue;
      }
      const resume = (): any => Session.resume(client as any, opened.envelope, { ...alone, store: memoryStore(), by: "new" } as any);
      const back = resume(), at = back.undoDepth();
      add("opens");
      add(at === depth ? "undo as deep" : at === 0 && depth > 0 ? "undo LOST" : "undo shorter");
      for (let i = 0; back.undoDepth() > 0 && i < 2000 && back.undo() !== false; i++);
      add(back.undoDepth() === 0 ? "goes all the way back" : "STOPS on the way back");
      const on = resume();
      let i = 0;
      for (; i < 25 && !on.over(); i++) {
        const legal = on.legal(), r = on.act((legal.find((x: any) => x.key.startsWith("endTurn")) ?? legal[(i * 7) % legal.length]).key);
        if (r?.ok === false) {
          said.push(`${f} refused: ${r.reason}`);
          break;
        }
      }
      add(i === 25 || on.over() ? "plays on" : "STOPS");
    } catch (e) {
      add("THROWS");
      said.push(`${f} ${String((e as Error).stack).slice(0, 300)}`);
    }
  }
  console.log(JSON.stringify(n));
  if (said.length > 0) console.log(said.slice(0, 25).join("\n"));
}

if (process.argv[2] === "make") make();
else open();
process.exit(0);
