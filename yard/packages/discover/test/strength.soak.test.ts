// The strength measure by play (src/strength.ts; harness `bold.far-stronger`, ledger LN70), on the planted games of
// fixtures/strength.ts, at the line in targets.ts: a pool card far stronger than the rest with nothing arranged is
// caught, and so is the same card in the starter; a centrepiece with its partners in the pool, and a pool of equals,
// pass. The readings print, so the line can be read again from them when the measure changes.

import { appendFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { contentHash } from "@yard/core";
import { makeBot } from "@yard/sim";
import { LIMITS } from "../../../harness/targets.ts";
import { walkStep } from "../../../harness/stop/balance.ts";
import type { Gauntlet, Pilot } from "../src/index.ts";
import { Lab, Pool, rewardPool, startOf } from "../src/index.ts";
import type { StrengthLine, StrengthMeasured } from "../src/strength.ts";
import { STRENGTH_SHAPE, judgeStrength, measureStrength, starterWork, strengthSeedBase } from "../src/strength.ts";
import { CRESCENDO, HAMMER, centre, equal, hammer, hammerStart } from "./fixtures/strength.ts";

const LINE: StrengthLine = { times: LIMITS["strength.times"].value, bound: LIMITS["strength.bound"].value, share: LIMITS["strength.share"].value, group: LIMITS["strength.group"].value, work: LIMITS["strength.work"].value };
// The seed pool: 1 (dev) by default; STRENGTH_SEED=2 reads the confirm pool.
const SEED = Number(process.env["STRENGTH_SEED"] ?? 1);
const MODULE = fileURLToPath(new URL("./fixtures/strength.ts", import.meta.url));
const pools: Pool[] = [];
afterAll(async () => Promise.all(pools.map((p) => p.close())));

async function measure(game: Game, name: string): Promise<StrengthMeasured> {
  const start = startOf(game, "hard");
  const defs = game.content.cards as Record<string, { readonly name: string; readonly type: string; readonly rarity: string }>;
  const pool = rewardPool(game);
  const ids = [...new Set([...start.build.deck.map(([c]) => c).filter((c) => defs[c]?.type !== "junk"), ...pool])];
  const cases = Object.keys(game.content.cases);
  const shuffles = Math.max(1, Math.floor(48 / cases.length));
  const gauntlet: Gauntlet = { fights: cases.map((c) => ({ case: c, difficulty: "hard", hp: start.hp })), shuffles, seedBase: strengthSeedBase(SEED, shuffles), death: Math.round(start.hp * STRENGTH_SHAPE.death) };
  const pilot: Pilot = { bot: { bot: "t2" }, rules: [] };
  const p = new Pool(2, null, contentHash(game.content));
  pools.push(p);
  const lab = new Lab(p, { module: MODULE, export: name }, gauntlet, pilot);
  const starter = { deck: start.build.deck, relics: [] };
  const shape = { ...STRENGTH_SHAPE, drafts: 2 };
  const m = await measureStrength({ lab, gauntlet, starter, pool, dead: (game.content as { readonly hardJunk: string }).hardJunk, cards: ids.map((c) => ({ card: c, name: defs[c]!.name, kind: defs[c]!.type, rarity: defs[c]!.rarity })), shape, seed: SEED, log: () => {} });
  const work = starterWork({ game, bot: makeBot(game, pilot.bot), starter, gauntlet, credit: walkStep as never });
  return { tool: "discover:strength", game: name, contentHash: "", engineHash: "", difficulty: "hard", pilot: "t2", shape, seed: SEED, cases, hp: start.hp, starter: [], pool, drafts: m.drafts, cards: m.cards, work, spent: { fights: 0, threadHours: 0 } };
}

const said = (name: string, m: StrengthMeasured): ReturnType<typeof judgeStrength> => {
  const j = judgeStrength(m, LINE);
  const s = j.contexts[0]!;
  const w = j.work;
  const line = `${name}: starter ${s.cards.slice(0, 3).map((x) => `${x.name} ${x.excess.toFixed(1)}`).join(", ")} (${s.times.toFixed(2)} times, bound ${s.timesLo}); work ${w.cards.slice(0, 2).map((x) => `${x.name} ${(100 * x.excess).toFixed(1)}`).join(", ")}; fails ${j.fails.map((f) => `${f.name} in the ${f.context}`).join(", ") || "none"}; work fails ${j.workFails.map((f) => f.name).join(", ") || "none"}`;
  console.log(line);
  // STRENGTH_LOG names a file the readings are kept in, for setting the line again.
  if (process.env["STRENGTH_LOG"] !== undefined) appendFileSync(process.env["STRENGTH_LOG"], `seed ${SEED} ${line}\n`);
  return j;
};

describe("the strength measure, by play", () => {
  it("catches a pool card far stronger than the rest with nothing arranged", async () => {
    const j = said("hammer", await measure(hammer, "hammer"));
    expect(j.fails.some((f) => f.card === HAMMER && f.context === "starter")).toBe(true);
  }, 1_800_000);

  it("catches the same card in the starter", async () => {
    const j = said("hammerStart", await measure(hammerStart, "hammerStart"));
    expect(j.fails.some((f) => f.card === HAMMER) || j.workFails.some((f) => f.card === HAMMER)).toBe(true);
  }, 1_800_000);

  it("passes a centrepiece with its partners in the pool, and a pool of equals", async () => {
    const c = said("centre", await measure(centre, "centre"));
    expect(c.fails.filter((f) => f.context === "starter")).toEqual([]);
    expect(c.workFails).toEqual([]);
    expect(c.contexts[0]!.cards.findIndex((x) => x.card === CRESCENDO)).toBeGreaterThan(0);
    const e = said("equal", await measure(equal, "equal"));
    expect(e.fails.filter((f) => f.context === "starter")).toEqual([]);
    expect(e.workFails).toEqual([]);
  }, 1_800_000);
});
