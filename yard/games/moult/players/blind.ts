// A sensible person's first run, in a fight: one card at a time, by the numbers on it and the damage on show. It blocks
// what is coming, hits the weakest, puts down what lasts, and climbs out when the Might on the button looks big. It does
// not think a turn ahead, and it does not know what a foe does next.

import type { EffectCtx, EncSim, Game, GameState, Observation } from "../../../packages/core/src/index.ts";
import { cloneState, evalAmount } from "../../../packages/core/src/index.ts";
import { applyInPlace, resolvePending, simIn } from "../../../packages/sim/src/index.ts";
import { MOULT } from "../mechanics/kinds.ts";
import { viewOf } from "../mechanics/moult.ts";

const HERE: EffectCtx = { source: { src: "module", id: MOULT }, target: null, subject: null, paired: false };
/** The damage on show. */
const incomingNow = (es: EncSim): number => (es.enc.outcome !== null ? 0 : evalAmount(es, { base: 0, per: 1, of: { count: "blows" } }, HERE));

export function fumble(game: Game, state: GameState, obs: Observation, roll: (n: number) => number): string {
  const { legal, screen } = obs;
  if (screen.view !== "encounter") throw new Error("no fight");
  const end = legal.find((l) => l.action.t === "endTurn");
  const plays = legal.filter((l) => l.action.t === "play" || l.action.t === "mech");
  if (plays.length === 0) return (end ?? legal[roll(legal.length)]!).key;
  const v = viewOf(screen as never)!;
  const es0 = simIn(game, cloneState(state));
  const shell = v.shell, coming = incomingNow(es0);
  const foesHp = es0.enc.enemies.reduce((n, e) => n + e.hp + e.block, 0);
  const need = Math.max(0, coming - shell);
  let best: { key: string; score: number } | null = null;
  for (const l of plays) {
    let score: number;
    if (l.action.t === "mech") {
      // "Three Might for all this Shell, and only twelve coming": it looks big, and she can take the blow.
      const gives = v.moult.hurls === undefined ? v.moult.might : v.moult.hurls.n / 5;
      const big = gives >= 3 && obs.run.hp - coming > 0.35 * obs.run.maxHp;
      score = big ? 7 + gives - 0.35 * Math.min(coming, shell) : -5;
    } else if (l.action.t === "play") {
      const played = l.action.card;
      const es = simIn(game, cloneState(state));
      const card = es.run.deck[played]!;
      const def = game.content.cards[card.card]!;
      const jar = (state.screen as { enc: { rack?: readonly { card: number }[] } }).enc.rack?.some((r) => r.card === played) === true;
      const cost = Math.max(0.6, es.enc.player.energy);
      try { applyInPlace(es, l.action); } catch { continue; }
      if (es.enc.outcome === "victory") return l.key;
      if (es.enc.pending !== null) resolvePending(es, { steps: 0 });
      const spent = cost - es.enc.player.energy;
      // Anybody can see a body come off a back.
      const bodies = (x: EncSim): number => x.enc.enemies.reduce((n, e) => n + ((x.enc.mech![MOULT] as unknown as { beasts?: { foes: Record<string, { n: number }> } }).beasts?.foes[e.uid]?.n ?? 0) * (e.enemy === ("corpse_carrier" as never) ? 1 : 0), 0);
      const dealt = foesHp - es.enc.enemies.reduce((n, e) => n + e.hp + e.block, 0) + 6 * Math.max(0, bodies(es0) - bodies(es));
      const fell = es0.enc.enemies.length - es.enc.enemies.length;
      const gained = es.enc.player.block - shell;
      const grit = (es.enc.player.statuses as unknown as { grit: number }).grit - (es0.enc.player.statuses as unknown as { grit: number }).grit;
      const lessComing = coming - incomingNow(es);
      score = dealt + 7 * fell + 1.4 * Math.min(Math.max(0, gained), need) + 0.35 * Math.max(0, gained - need) + Math.min(0, gained) * 0.8 + 3 * grit + lessComing * 0.8 - 1.2 * (obs.run.hp - es.run.hp)
        + (def.type === "habit" ? 9 : 0) + 2.5 * Math.max(0, es.enc.piles.hand.length - (es0.enc.piles.hand.length - 1));
      score = jar ? (coming - shell > 0.4 * obs.run.hp ? 20 : -5) : score / Math.max(0.6, spent) + (score <= 0 ? -3 : 0);
    } else continue;
    score += roll(100) / 100;
    if (best === null || score > best.score) best = { key: l.key, score };
  }
  return best !== null && best.score > 0.9 ? best.key : (end?.key ?? best!.key);
}
