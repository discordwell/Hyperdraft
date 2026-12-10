// Walls that make a fight unlosable: a fight set up on Hard with two Drystone Walls in the first hand at a tier, laid on
// the first Work at blocks 1 and 2; then every later Work lays nothing (the walls stand and mend). Wren's health and the
// walls' after each of N Works, through the real step (players/record.ts fightStart; the foes act as they will).
//
//   node notes/delve-balance/walls.ts
import type { CardId, CaseId, GameState } from "../../packages/core/src/index.ts";
import { legalAction, step } from "../../packages/core/src/index.ts";
import { game } from "../../games/delve/content/index.ts";
import { fightStart } from "../../games/delve/players/record.ts";
import { STARTER } from "../../games/delve/mechanics/course/kinds.ts";

const id = (k: string) => `delve_${k}` as CardId;

function run(n: number, tier: number, works: number, seed: number): string {
  const deck = [...STARTER.filter((k) => k !== "wall").map((k) => ({ card: id(k), tier: 1 })), { card: id("wall"), tier }, { card: id("wall"), tier }];
  let s: GameState = fightStart(game, { caseId: `delve_fight_${n}` as CaseId, deck, hp: 70, maxHp: 70, mech: null, seed, difficulty: "hard" });
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  // Both walls into the first hand, laid on blocks 1 and 2.
  const enc = s.screen.enc;
  const walls = Object.values(s.run.deck).filter((c) => c.card === id("wall")).map((c) => c.uid);
  const all = [...enc.piles.hand.map((h) => h.uid), ...enc.piles.window, ...enc.piles.unseen];
  const size = enc.piles.hand.length;
  const hand = [...walls, ...all.filter((u) => !walls.includes(u))].slice(0, size);
  enc.piles.hand = hand.map((uid) => ({ uid, paired: false })) as typeof enc.piles.hand;
  enc.piles.window = [];
  enc.piles.unseen = all.filter((u) => !hand.includes(u)) as typeof enc.piles.unseen;
  const hp0 = s.run.hp;
  const trail: number[] = [];
  for (let w = 0; w < works; w++) {
    if (s.screen.screen !== "encounter") break;
    const payload = w === 0 ? `${walls[0]}@0,${walls[1]}@1` : "";
    const legal = legalAction(game, s, `endTurn:${payload}`) ?? legalAction(game, s, "endTurn");
    if (legal === null) throw new Error(`no end of turn "${payload}"`);
    const r = step(game, s, legal.action);
    if (!r.ok) throw new Error("refused");
    s = r.state;
    trail.push(s.run.hp);
  }
  const over = s.screen.screen === "over" ? `${(s.screen as { result: string }).result} after ${trail.length} Works, health ${s.run.hp}` : s.screen.screen === "encounter" ? `still fighting after ${trail.length}` : `${s.screen.screen} after ${trail.length} Works, health ${s.run.hp}`;
  return `| ${n} | ${tier} | ${seed} | ${hp0} | ${trail.filter((_, i) => i % 5 === 4).join(" ")} | ${over} |`;
}

console.log("| fight | wall tier | seed | health before | health every 5th Work (no card laid after the first Work) | ended |");
console.log("|---|---|---|---|---|---|");
for (const n of [15, 16, 18, 19, 17, 11, 13, 14, 7, 6]) for (const tier of [3, 4]) console.log(run(n, tier, 30, 1));
