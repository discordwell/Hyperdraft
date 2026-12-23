// doors.ts <doors.json> <t2|presser|presser-alone> <out.jsonl> [samples]: from `yard/`, plays each door of a file on Hard by the
// strongest test player that chooses its rows by itself (t2, the runs' policy), or by the presser (presser.ts), and
// writes a line a fight. `presser` climbs from t2's own row and from the empty one; `presser-alone` from the empty one.
//
// Health is counted as the runs count it (packages/sim kit-record.ts): `hits` is what the foes' hits took. `net` is the
// door's health less the health after the fight, which holds the 12 a won fight mends on Hard, so it is no measure of a
// fight. A door is a deck, its trophies and the health a run stood there with; its rolls are its own, the same for both.

import { appendFileSync, readFileSync } from "node:fs";
import type { EventBlock, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { applyOverrides, encounterState, loadGame, makeBot, parseFlags, publicModel } from "../../../packages/sim/src/index.ts";
import type { Row } from "./presser.ts";
import { inFight, payloadOf, pressRow } from "./presser.ts";

type Door = { readonly seed: number; /** The kind the run was held to. */ readonly kind: string; readonly room: string; readonly case: string; readonly act: number; readonly health: number; readonly relics: readonly string[]; readonly deck: readonly string[] };

const [file, player, out, samples] = process.argv.slice(2);
if (file === undefined || out === undefined || !["t2", "presser", "presser-alone"].includes(player ?? "")) throw new Error("doors.ts <doors.json> <t2|presser|presser-alone> <out.jsonl> [samples]");

const flags = parseFlags(["--game", "delve", "--bot", "t2", "--policy", "games/delve/players/run-policy.json", "--probes", "1", "--distinct", "1", "--max-steps", "50000"]);
const game = applyOverrides(await loadGame(flags.game), flags.overrides);
const bot = makeBot(game, flags.spec);

/** A card as a door writes it: each `+` a tier above the plain card; Rubble has none. */
const cardOf = (d: string) => {
  const card = d.replace(/\+/g, "");
  const tier = card === "delve_rubble" ? 0 : 1 + d.length - card.length;
  return { card, upgraded: tier > 0, tier };
};
const flatten = (blocks: readonly (GameEvent | EventBlock)[]): GameEvent[] => blocks.flatMap((x) => ("block" in x ? flatten(x.children) : [x]));
const rowOf = (key: string): Row => (key.split(":")[1] ?? "").split(",").filter(Boolean).map((x) => x.split("@").map(Number) as [number, number]);

for (const door of JSON.parse(readFileSync(file, "utf8")) as readonly Door[]) {
  bot.reset();
  const setup = { caseId: door.case, difficulty: "hard", soured: false, deck: door.deck.map(cardOf), relics: door.relics, flags: [], hp: door.health, act: door.act };
  let s: GameState = encounterState(game, setup as never, 1000 + (door.seed % 1000));
  let hits = 0;
  let past = 0;
  const turns: { readonly health: number; hits: number; readonly foes: readonly string[]; readonly hand: readonly string[]; readonly laid: readonly string[] }[] = [];
  for (let i = 0; i < 400 && inFight(s) && s.screen.enc.turn <= 30; i++) {
    const { key } = bot.decide(observe(game, s), publicModel(game, s));
    let action = legalAction(game, s, key)!.action;
    if (key.startsWith("endTurn")) {
      const row: Row = player === "t2" ? rowOf(key) : pressRow(game, s, player === "presser" ? rowOf(key) : [], Number(samples ?? 3));
      if (player !== "t2") action = { t: "endTurn", payload: payloadOf(row) } as typeof action;
      const deck = s.run.deck as unknown as Record<number, { readonly card: string }>;
      const name = (uid: number): string => deck[uid]!.card.replace("delve_", "");
      turns.push({ health: s.run.hp, hits: 0, foes: s.screen.enc.enemies.map((e) => `${String(e.enemy).replace("delve_", "")} ${e.hp}`), hand: s.screen.enc.piles.hand.map((h) => name(h.uid as unknown as number)), laid: [...row].sort((a, b) => a[1] - b[1]).map(([uid, at]) => `${name(uid)}@${at}`) });
    }
    const r = step(game, s, action, { events: true });
    if (!r.ok) throw new Error(`${door.seed} ${door.room}: ${key} was refused`);
    for (const e of flatten(r.events)) {
      if (e.e !== "hp" || e.unit.unit !== "player" || e.delta > 0) continue;
      if (e.cause === "damage") {
        hits -= e.delta;
        const turn = turns.at(-1);
        if (turn !== undefined) turn.hits -= e.delta;
      }
      else past -= e.delta;
    }
    s = r.state;
  }
  appendFileSync(out, `${JSON.stringify({ player, seed: door.seed, kind: door.kind, room: door.room, health: door.health, hits, past, net: door.health - Math.max(0, s.run.hp), ended: s.run.hp <= 0, stuck: inFight(s), turns })}\n`);
}
