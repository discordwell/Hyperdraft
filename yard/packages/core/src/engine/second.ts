// A second move (docs/yard/four-dollars/fights.md, part 3): an action may name another of its pattern's that he does
// instead, this turn only, once you hit him, hit anybody, or put a symbol on a step he guards (content
// ActionDef.second). The screen shows it small beside the first. The pattern goes on after it as if he had done the
// first. Unit: engine (U1).

import type { ActionDef, SecondMove } from "../content.ts";
import type { EnemyId, EnemyUid, StepKey } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { EffectSource, EnemyState } from "../state.ts";
import { actionDef, intentHidden, patternOf } from "./intents.ts";

/** What this enemy does instead, and what makes him; null when nothing does, or he is not about to act. It holds whether his intent shows or not (V34f); a screen that hides the first move hides this one. */
export function secondOf(es: EncSim, e: EnemyState): { readonly when: SecondMove["when"]; readonly but: readonly EnemyId[]; readonly does: ActionDef } | null {
  if (e.intent === null || e.intent.hesitate || e.justIn) return null;
  const pattern = patternOf(es.game, es, { actor: "enemy", uid: e.uid });
  const second = actionDef(pattern, e.intent.action, es.run.difficulty).second;
  return second === undefined ? null : { when: second.when, but: second.but ?? [], does: actionDef(pattern, second.to, es.run.difficulty) };
}

/** Whether you did this yourself, with a card: nobody minds what a habit in play or a relic does of its own accord, for you cannot stop it. */
export const yourDoing = (source: EffectSource): boolean => source.src !== "habit" && source.src !== "relic";

/** What you did in your turn that somebody may mind. */
export type Did = { readonly hit: EnemyUid } | { readonly reach: StepKey };

const minds = (es: EncSim, e: EnemyState, { when, but }: Pick<NonNullable<ReturnType<typeof secondOf>>, "when" | "but">, did: Did): boolean =>
  "hit" in did ? (when === "anyHit" && !but.some((b) => b === es.enc.enemies.find((x) => x.uid === did.hit)?.enemy)) || (when === "hit" && did.hit === e.uid) : typeof when === "object" && when.reach.includes(did.reach);

/** Everybody who minds what you did shows his second move, at once. */
export function provoke(es: EncSim, did: Did): void {
  if (es.enc.phase !== "player") return;
  for (const e of es.enc.enemies) {
    const second = secondOf(es, e);
    if (second === null || !minds(es, e, second, did)) continue;
    e.intent!.action = second.does.id;
    es.log.emit({ e: "intent", actor: e.uid, action: second.does.id, hesitate: false, ...(intentHidden(es, e.uid) ? {} : { second: true as const }) });
  }
}
