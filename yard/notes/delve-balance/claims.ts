// The lookers' claims, checked on the engine itself: a fight set up as a run reaches it (players/record.ts
// `fightStart`, Hard, Rubble in the deck), the named cards put in the first hand, and one Work stepped through the
// course's own turn end (`forecastWork`, which is the step's Work on a copy). Deterministic: the Work has no chance in it.
//
//   node notes/delve-balance/claims.ts
//
// Prints, for each fight of the three acts and each named row, the foes' health before and after the row's one Work,
// and whether the room is clear.

import type { CardId, CaseId, GameState } from "../../packages/core/src/index.ts";
import { encSim, createLog } from "../../packages/core/src/index.ts";
import { game } from "../../games/delve/content/index.ts";
import { forecastWork } from "../../games/delve/content/index.ts";
import { fightStart } from "../../games/delve/players/record.ts";
import { flat } from "../../packages/sim/src/index.ts";
import { STARTER } from "../../games/delve/mechanics/course/kinds.ts";

type Entry = { readonly card: CardId; readonly tier: number };
const id = (k: string) => `delve_${k}` as CardId;

/** The fight's first state with `deck` (kind@tier) on Hard, the named cards moved into the hand in that order (the hand keeps its size). */
function setUp(n: number, deck: readonly string[], hand: readonly string[], seed = 1): GameState {
  const entries: Entry[] = deck.map((x) => {
    const [k, t] = x.split("@");
    return { card: id(k!), tier: Number(t ?? 1) };
  });
  const s = fightStart(game, { caseId: `delve_fight_${n}` as CaseId, deck: entries, hp: 70, maxHp: 70, mech: null, seed, difficulty: "hard" });
  if (s.screen.screen !== "encounter") throw new Error("not a fight");
  const piles = s.screen.enc.piles;
  const want: number[] = [];
  for (const k of hand) {
    const uid = Object.values(s.run.deck).find((c) => c.card === id(k) && !want.includes(c.uid))?.uid;
    if (uid === undefined) throw new Error(`no ${k} in the deck`);
    want.push(uid);
  }
  const size = piles.hand.length;
  const all = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen, ...piles.discard] as number[];
  const others = all.filter((u) => !want.includes(u));
  const handUids = [...want, ...others].slice(0, size);
  const rest = all.filter((u) => !handUids.includes(u));
  piles.hand = handUids.map((uid) => ({ uid, paired: false })) as unknown as typeof piles.hand;
  piles.window = [] as typeof piles.window;
  piles.unseen = rest as typeof piles.unseen;
  piles.discard = [] as typeof piles.discard;
  return s;
}

const foes = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e) => `${e.enemy.replace("delve_", "")}:${e.hp}${e.block > 0 ? `+${e.block}g` : ""}`) : []);

/** One Work of the row (kinds laid left to right from block 0, each at the next free block), from the set-up state. */
function work(s: GameState, row: readonly string[]): { readonly after: string[]; readonly clear: boolean; readonly hpLost: number } {
  const es = encSim({ game, state: s, log: createLog(false) });
  const used: number[] = [];
  let at = 0;
  const parts: string[] = [];
  for (const k of row) {
    const h = es.enc.piles.hand.find((x) => s.run.deck[x.uid]?.card === id(k) && !used.includes(x.uid));
    if (h === undefined) throw new Error(`no ${k} in hand`);
    used.push(h.uid);
    parts.push(`${h.uid}@${at}`);
    at += game.content.cards[id(k)]!.base.cost;
  }
  const f = forecastWork(game, s, parts.join(","));
  if (f === null) throw new Error(`row ${row.join(" ")} refused`);
  if (process.env["CLAIMS_DEBUG"] !== undefined) console.log(JSON.stringify(flat(f.events).filter((e) => e.e !== "mech" || (e as { ev?: string }).ev !== "fired")).slice(0, 4000));
  const after = f.after;
  const enc = after.screen.screen === "encounter" ? after.screen.enc : null;
  return { after: enc === null ? [] : foes(after), clear: enc === null || enc.enemies.length === 0 || enc.outcome === "victory", hpLost: s.run.hp - after.run.hp };
}

const starter = (tier = 1) => STARTER.map((k) => `${k}@${tier}`);

function show(title: string, n: number, deck: readonly string[], row: readonly string[]) {
  const s = setUp(n, deck, row);
  const before = foes(s);
  const r = work(s, row);
  console.log(`| ${title} | ${n} | ${row.join(" ")} | ${before.join(" ")} | ${r.after.join(" ") || "-"} | ${r.clear ? "yes" : "no"} | ${r.hpLost} |`);
}

console.log("| claim | fight | row (blocks from 1) | foes before (kind:hp) | after the one Work | room clear | Wren's health lost in the Work |");
console.log("|---|---|---|---|---|---|---|");
// A. Swing Through then Pail of Daylight: the Pail fires twice, 10 a fire to every night thing, any tier.
for (const n of [1, 2, 4, 5, 6, 7, 8, 9, 10, 12, 13]) show("Swing + Pail (slate)", n, [...starter(), "pail@1"], ["swing", "pail"]);
// B. The Drive Home row: Drive reads every fire to its left, and Swing fires it twice.
for (const tier of [1, 2])
  for (const n of [1, 2, 3, 4, 5, 6, 7]) {
    const deck = [...starter(), ...(tier === 2 ? [] : [])].map((x) => (x.startsWith("drive@") ? `drive@${tier}` : x));
    show(`Cairn Grain Swing Drive (Drive at tier ${tier})`, n, deck, ["cairn", "grain", "swing", "drive"]);
  }
// C. The starter's own five raisers and hitters in the Salt (five blocks): Drive at salt-iron, the most the Salt's ore buys.
const at = (tier: number, extra: readonly string[] = []) => [...starter(), ...extra].map((x) => (x.startsWith("drive@") ? `drive@${tier}` : x));
for (const n of [8, 9, 10, 11, 12, 13, 14]) show("starter row: Cairn Grain Chisel Swing Drive (Drive salt-iron)", n, at(3), ["cairn", "grain", "chisel", "swing", "drive"]);
// D. The Noon Hall (six blocks), the starter alone: a Pick laid among the raisers adds one fire; Drive at salt-iron and at roots-metal.
for (const tier of [3, 4]) for (const n of [15, 16, 17, 18, 19, 20]) show(`starter row: Cairn Grain Chisel Pick Swing Drive (Drive tier ${tier})`, n, at(tier), ["cairn", "grain", "chisel", "pick", "swing", "drive"]);
