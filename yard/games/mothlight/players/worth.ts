// Measures what each card and relic is worth to a deck, and writes mechanics/measured.ts, which the test players draft by.
// Run it after a change to a card, a relic or the foes:
//
//   node games/mothlight/players/worth.ts [--samples 8] [--workers 8] [--only pilot,storm]
//
// Seven decks, one with no plan and one for each kind, go through every fight of Act 2 with the searching player. Then
// each goes again with two more copies of a card (one of a Power), or with a relic. The gain is the health a fight costs
// less, for one copy, over the fights of an act as a run meets them. `--only` measures those and keeps the rest; `--rows`
// writes every fight's loss to a file.

import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createLog, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { CardDef, GameState, RelicId } from "../../../packages/core/src/index.ts";
import { makeBot, parseFlags, publicModel } from "../../../packages/sim/src/index.ts";
import { GONE } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { ownKind } from "../content/deck-kinds.ts";
import { WICK } from "../mechanics/kinds.ts";
import * as before from "../mechanics/measured.ts";

const HEALTH = 160;
/** The lights a run's fights of Acts 2 and 3 begin with: most of them in the dark. One for each sample, round and round. */
const LIGHTS = [0, 3, 0, 1, 0, 0, 2, 0];
const ACT = 2;
const TIERS = ["normal", "elite", "boss"] as const;
/** About how many fights of each a run has in an act. */
const MET = { normal: 5, elite: 2, boss: 1 } as const;
/** What each deck adds to the starting one: cards, a starting card upgraded (^), a lantern (@). */
const DECKS: Readonly<Record<string, string>> = {
  none: "^beam trim boat salt bow diver @kite",
  wick: "^beam pilot trim pilotlight stump @flint",
  wall: "^fold shellback raft jetty wave @storm",
  ash: "^wake ember driftwood sootfall kindling @coal",
  brine: "^beam salt rust barb buoy @storm",
  tide: "^wake ripples mooring dusk under @jar",
  wings: "^wake openjar swoop launch foam @paper",
};
type Deck = { readonly name: string; readonly words: string };
type Row = { readonly deck: string; readonly tier: (typeof TIERS)[number]; readonly lost: number };

const argv = process.argv.slice(2);
const flag = (name: string): string | null => { const i = argv.indexOf(`--${name}`); return i < 0 ? null : argv[i + 1]!; };
const samples = Number(flag("samples") ?? 8);
const workers = Number(flag("workers") ?? 8);
const only = flag("only")?.split(",") ?? null;

const short = (id: string): string => id.slice("moth_".length);
const wanted = (key: string): boolean => only === null || only.includes(key);
/** Every card a deck can hold: a Firefly and a Shadow leave with their fight. */
const cards = Object.values(game.content.cards).filter(({ id }) => !GONE.includes(id) && !["firefly", "shadow"].includes(short(id)) && wanted(short(id)));
const relics = Object.keys(game.content.relics).map(short).filter(wanted);
const copies = (c: CardDef): number => (c.type === "habit" ? 1 : 2);

function decks(): Deck[] {
  const out: Deck[] = Object.entries(DECKS).map(([name, words]) => ({ name, words }));
  for (const c of cards) for (const plan of ["none", ownKind(c)]) if (plan !== null) for (const up of c.type === "junk" ? [""] : ["", "+"])
    out.push({ name: `${plan}.${short(c.id)}${up}`, words: `${DECKS[plan]!} ${Array(copies(c)).fill(short(c.id) + up).join(" ")}` });
  for (const r of relics) for (const plan of Object.keys(DECKS)) out.push({ name: `${plan}.@${r}`, words: `${DECKS[plan]!} @${r}` });
  return out;
}

function start({ words }: Deck, sample: number): GameState {
  const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
  const held: RelicId[] = [];
  for (const w of [...words.split(" "), "soot"]) {
    const id = `moth_${w.replace(/[@^+]/, "")}`;
    if (w.startsWith("@")) held.push(id as RelicId);
    else if (w.startsWith("^")) deck.find((c) => c.card === id)!.upgraded = true;
    else deck.push({ card: id as CardDef["id"], upgraded: w.endsWith("+") });
  }
  const state = newRun(game, { seed: seed(9000 + sample), difficulty: "hard", relics: held, deck });
  Object.assign(state.run, { act: ACT, hp: HEALTH, maxHp: HEALTH, mech: { ...state.run.mech, [WICK]: { lit: LIGHTS[sample % LIGHTS.length], last: "lit" } } });
  return state;
}

/** Every deck through every fight, this worker's share of them, a line of JSON for each. */
function shard(k: number, n: number): void {
  const bot = makeBot(game, parseFlags(["--bot", "t2"]).spec);
  const cases = Object.values(game.content.cases).filter((c) => c.id.split("_")[1] === String(ACT));
  let i = 0;
  for (const deck of decks()) for (const c of cases) for (let s = 1; s <= samples; s++) {
    if (i++ % n !== k) continue;
    let state = start(deck, s);
    startEncounter({ game, state, log: createLog(false) }, { caseId: c.id, soured: false, street: null });
    for (let guard = 0; state.screen.screen === "encounter" && guard < 700; guard++) {
      const { key } = bot.decide(observe(game, state), publicModel(game, state));
      const next = step(game, state, legalAction(game, state, key)!.action);
      if (!next.ok) throw new Error(`${deck.name} ${c.id}: ${key}`);
      state = next.state;
    }
    process.stdout.write(`${JSON.stringify({ deck: deck.name, tier: c.tier, lost: HEALTH - Math.max(0, state.run.hp) })}\n`);
  }
}

async function measure(): Promise<Row[]> {
  const parts = Array.from({ length: workers }, (_, k) => new Promise<Row[]>((ok, no) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv, "--shard", `${k}/${workers}`], { stdio: ["ignore", "pipe", "inherit"] });
    let said = "";
    child.stdout.on("data", (x) => (said += x));
    child.on("close", (code) => (code === 0 ? ok(said.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l) as Row)) : no(new Error(`worker ${k} stopped`))));
  }));
  return (await Promise.all(parts)).flat();
}

const part = flag("shard");
if (part !== null) {
  const [k, n] = part.split("/").map(Number);
  shard(k!, n!);
} else {
  const rows = await measure();
  const to = flag("rows");
  if (to !== null) writeFileSync(to, rows.map((r) => `${JSON.stringify(r)}\n`).join(""));
  const lost = new Map<string, number>();
  for (const { name } of decks()) {
    const mine = rows.filter((r) => r.deck === name);
    lost.set(name, TIERS.reduce((n, t) => { const at = mine.filter((r) => r.tier === t); return n + (MET[t] * at.reduce((m, r) => m + r.lost, 0)) / at.length; }, 0) / TIERS.reduce((n, t) => n + MET[t], 0));
  }
  const gain = (plan: string, what: string, n: number): number => Math.round((10 * (lost.get(plan)! - lost.get(`${plan}.${what}`)!)) / n) / 10;
  const CARDS: Record<string, readonly number[]> = only === null ? {} : { ...before.CARDS };
  for (const c of cards) {
    const [k, n, plan] = [short(c.id), copies(c), ownKind(c)];
    CARDS[k] = c.type === "junk" ? [gain("none", k, n)] : [gain("none", k, n), gain("none", `${k}+`, n), ...(plan === null ? [] : [gain(plan, k, n), gain(plan, `${k}+`, n)])];
  }
  const RELICS: Record<string, readonly number[]> = only === null ? {} : { ...before.RELICS };
  for (const r of relics) RELICS[r] = Object.keys(DECKS).map((plan) => gain(plan, `@${r}`, 1));
  const table = (rows: Record<string, readonly number[]>): string => Object.entries(rows).map(([k, v]) => `  ${k}: [${v.join(", ")}],`).join("\n");
  writeFileSync(new URL("../mechanics/measured.ts", import.meta.url), `// Written by players/worth.ts: the health a fight costs less with one more of a card, or with a relic. Do not edit by hand.

/** In a deck with no plan, as it comes and upgraded; then in a deck of the card's own kind. */
export const CARDS: Readonly<Record<string, readonly number[]>> = {
${table(CARDS)}
};

/** In a deck with no plan, then in one of each kind, in the order of content/deck-kinds.ts. */
export const RELICS: Readonly<Record<string, readonly number[]>> = {
${table(RELICS)}
};
`);
  console.log([...Object.keys(DECKS)].map((k) => `${k} ${lost.get(k)!.toFixed(1)}`).join("  "));
}
