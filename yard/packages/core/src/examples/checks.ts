// What an example's checks read, shared by the encounter runner (run.ts) and
// the run-level runner (run-level.ts): card and enemy labels, and each
// encounter check against the state, the view and what the player sees.

import type { EventLog } from "../rules.ts";
import type { GameState } from "../state.ts";
import type { CardUid, EnemyUid } from "../ids.ts";
import { cardUid, enemyUid } from "../ids.ts";
import type { View } from "../view.ts";
import type { HandCardView, Observation } from "../observe.ts";
import type { CardLabel, Check, EnemyLabel, ExampleSetup, StepCheck } from "./types.ts";
import { OBSERVED_CHECKS } from "./types.ts";
import { parseSpendPayload } from "../engine/turn.ts";

/** A log that records nothing: building an example's start needs no events. */
export const quietLog: EventLog = {
  enabled: false,
  emit() {},
  open() {},
  close() {},
  take: () => [],
};

/** Label -> uid. Deck labels are uids 1..n in the listed order (initialRun's contract). */
export type Labels = {
  readonly cards: ReadonlyMap<CardLabel, CardUid>;
  readonly enemies: ReadonlyMap<EnemyLabel, EnemyUid>;
  readonly cardOf: ReadonlyMap<number, CardLabel>;
  readonly enemyOf: ReadonlyMap<number, EnemyLabel>;
};

export function labelsOf(setup: ExampleSetup): Labels {
  const cards = new Map<CardLabel, CardUid>();
  setup.deck.forEach((d, i) => {
    if (cards.has(d.label)) throw new Error(`example deck repeats the label ${d.label}`);
    cards.set(d.label, cardUid(i + 1));
  });
  const enemies = new Map<EnemyLabel, EnemyUid>();
  for (const [label, n] of Object.entries(setup.enemies)) enemies.set(label, enemyUid(n));
  const flip = <K, V>(m: ReadonlyMap<K, V>) => new Map([...m].map(([k, v]) => [v, k] as const));
  return { cards, enemies, cardOf: flip(cards), enemyOf: flip(enemies) };
}

/** A card by its label; one made in the fight, which has none, by its uid as an event prints it ("#14"). */
export function cardLabel(labels: Labels, label: CardLabel): CardUid {
  const made = /^#(\d+)$/.exec(label);
  const uid = made === null ? labels.cards.get(label) : cardUid(Number(made[1]));
  if (uid === undefined) throw new Error(`unknown card label ${label}`);
  return uid;
}

export function enemyLabel(labels: Labels, label: EnemyLabel): EnemyUid {
  const uid = labels.enemies.get(label);
  if (uid === undefined) throw new Error(`unknown enemy label ${label}`);
  return uid;
}

export function showStep(c: StepCheck): string {
  return c === "done" || c === "open" ? c : `${c[0]}/${c[1]}`;
}

/** Returns null when the check holds, or what was found instead. `obs` is what the player sees, when the step can show it (`expect` only). */
export function failsCheck(check: Check, view: View, state: GameState, labels: Labels, obs: Observation | null): string | null {
  const enc = view.encounter;
  const ended = state.run.lastEncounter;
  const cardNames = (uids: readonly CardUid[]) => uids.map((u) => labels.cardOf.get(u) ?? `#${u}`).join(", ");
  const differs = (found: string, want: string) => (found === want ? null : found);
  switch (check.check) {
    case "hp":
      return differs(`hp ${view.hp}`, `hp ${check.is}`);
    case "gold":
      return differs(`gold ${view.gold}`, `gold ${check.is}`);
    case "ended":
      if (state.screen.screen === "encounter" || ended === null) return "the encounter has not ended";
      if (check.way !== undefined) return differs(`ended ${ended.result} ${ended.way ?? "-"}`, `ended ${check.result} ${check.way}`);
      return differs(`ended ${ended.result}`, `ended ${check.result}`);
    case "turn":
      if (enc !== null) return differs(`turn ${enc.turn}`, `turn ${check.is}`);
      if (ended === null) return "no encounter";
      return differs(`turn ${ended.turns}`, `turn ${check.is}`);
  }
  if (enc === null) return "no encounter";
  if (OBSERVED_CHECKS.has(check.check) && obs === null) return `${check.check} checks need the state, so they go in an expect`;
  const screen = obs?.screen;
  if (OBSERVED_CHECKS.has(check.check) && screen?.view !== "encounter") return "no encounter";
  const seen = screen?.view === "encounter" ? screen : null;
  const enemyIn = (label: EnemyLabel) => enc.enemies.find((e) => e.uid === enemyLabel(labels, label));
  switch (check.check) {
    case "incoming":
      if (check.afterBlock !== undefined && seen!.incoming.afterBlock !== check.afterBlock) return `incoming ${seen!.incoming.total}, ${seen!.incoming.afterBlock} after Block`;
      return differs(`incoming ${seen!.incoming.total}`, `incoming ${check.is}`);
    case "intent": {
      const shown = check.actor === "scene" ? seen!.scene.intent : seen!.enemies.find((e) => e.uid === enemyLabel(labels, check.actor))?.intent;
      // Rule 155: an action that would do nothing now shows, with 0, and says so.
      const text = shown === null || shown === undefined ? "none" : shown.nothing === null ? shown.text : `${shown.text} (does nothing now)`;
      return differs(`intent ${text}`, `intent ${check.is}`);
    }
    case "canPlay": {
      const uid = cardLabel(labels, check.card);
      const playable = obs!.legal.some((l) => l.action.t === "play" && l.action.card === uid);
      return differs(`canPlay ${check.card} ${playable}`, `canPlay ${check.card} ${check.is}`);
    }
    case "canSpend": {
      const uid = cardLabel(labels, check.card);
      const spendable = obs!.legal.some((l) => l.action.t === "endTurn" && (parseSpendPayload(l.action.payload)?.spend.includes(uid) ?? false));
      return differs(`canSpend ${check.card} ${spendable}`, `canSpend ${check.card} ${check.is}`);
    }
    case "cast": {
      const e = seen!.enemies.find((x) => x.uid === enemyLabel(labels, check.enemy));
      if (e === undefined) return `${check.enemy} is not on the board`;
      return differs(`${check.enemy} cast ${e.cast ?? "none"}`, `${check.enemy} cast ${check.is ?? "none"}`);
    }
    case "nextTurn":
      return differs(`nextTurn [${seen!.nextTurn.join("; ")}]`, `nextTurn [${check.are.join("; ")}]`);
    case "spendLimit":
      return differs(`spendLimit ${seen!.spendLimit}`, `spendLimit ${check.is}`);
    case "misses":
    case "dead": {
      const marked = (h: HandCardView) => (check.check === "misses" ? h.miss === "misses" || h.miss === "sweeps" : h.deadSymbols.length > 0);
      const found = seen!.hand.filter(marked).map((h) => h.uid).sort((a, b) => a - b);
      const want = check.are.map((l) => cardLabel(labels, l)).sort((a, b) => a - b);
      return differs(`${check.check} {${cardNames(found)}}`, `${check.check} {${cardNames(want)}}`);
    }
    case "debuff":
      return differs(`debuff ${seen!.drinking.debuff ?? "none"}`, `debuff ${check.is ?? "none"}`);
    case "scry": {
      const p = seen!.pending;
      if (p?.choice !== "scryPlace") return "no scry is pending";
      const at = (x: number | null | undefined) => (x === undefined ? "" : ` shuffled at ${x ?? "none"}`);
      const found = `scry [${cardNames(p.window.map((c) => c.uid))}] + [${cardNames(p.revealed.map((c) => c.uid))}]${at(check.shuffledAt === undefined ? undefined : p.shuffledAt)}`;
      return differs(found, `scry [${cardNames(check.window.map((l) => cardLabel(labels, l)))}] + [${cardNames(check.revealed.map((l) => cardLabel(labels, l)))}]${at(check.shuffledAt)}`);
    }
    case "nextDrunk":
      return differs(`nextDrunk ${seen!.drinking.next?.text ?? "none"}`, `nextDrunk ${check.is ?? "none"}`);
    case "tell":
      return differs(`tell ${seen!.scene.tell?.text ?? "none"}`, `tell ${check.is ?? "none"}`);
    case "line": {
      const line = seen!.stage.line;
      return differs(`line ${line === null ? "none" : `${line.name}: ${line.says}`}`, `line ${check.is ?? "none"}`);
    }
    case "people":
      return differs(`people [${seen!.stage.people.map((p) => p.name).join(", ")}]`, `people [${check.are.join(", ")}]`);
    case "optional": {
      const o = seen!.optional;
      if (o === null) return "no optional step";
      return differs(`optional ${o.filled ? "done" : check.is === "open" ? "open" : `${o.placed}/${o.size ?? "-"}`}`, `optional ${showStep(check.is)}`);
    }
    case "enemyHp": {
      const e = enemyIn(check.enemy);
      return e === undefined ? `${check.enemy} is not on the board` : differs(`${check.enemy} hp ${e.hp}`, `${check.enemy} hp ${check.is}`);
    }
    case "enemyBlock": {
      const e = enemyIn(check.enemy);
      return e === undefined ? `${check.enemy} is not on the board` : differs(`${check.enemy} block ${e.block}`, `${check.enemy} block ${check.is}`);
    }
    case "pile": {
      const uids = check.pile === "draw" ? [...enc.window, ...enc.unseen] : check.pile === "habits" ? enc.habits : enc[check.pile];
      return differs(`${check.pile} [${cardNames(uids)}]`, `${check.pile} [${cardNames(check.is.map((l) => cardLabel(labels, l)))}]`);
    }
    case "meter":
      return enc.meter === null ? "no rival" : differs(`meter ${enc.meter}`, `meter ${check.is}`);
    case "status": {
      const statuses = check.unit === "player" ? enc.statuses : enemyIn(check.unit)?.statuses;
      if (statuses === undefined) return `${check.unit} is not on the board`;
      return differs(`${check.status} ${statuses[check.status]}`, `${check.status} ${check.is}`);
    }
    case "block":
      return differs(`block ${enc.block}`, `block ${check.is}`);
    case "drunk":
      return differs(`drunk ${enc.drunk}`, `drunk ${check.is}`);
    case "energy":
      return differs(`energy ${enc.energy}`, `energy ${check.is}`);
    case "case": {
      // An "open" check matches any unfilled step; the others match its progress.
      // The steps in the case's order, beat after beat (rule 183).
      const found = enc.beats.flatMap((b) => b.steps).map((s, i) => (s.filled ? "done" : check.steps[i] === "open" ? "open" : `${s.placed}/${s.size ?? "-"}`)).join(", ");
      return differs(`case [${found}]`, `case [${check.steps.map(showStep).join(", ")}]`);
    }
    case "enemies": {
      const found = enc.enemies.map((e) => labels.enemyOf.get(e.uid) ?? `e${e.uid}`).join(", ");
      const want = check.are.map((l) => labels.enemyOf.get(enemyLabel(labels, l))).join(", ");
      return differs(`enemies [${found}]`, `enemies [${want}]`);
    }
    case "paired": {
      const found = enc.hand.filter((h) => h.paired).map((h) => h.uid).sort((a, b) => a - b);
      const want = check.are.map((l) => cardLabel(labels, l)).sort((a, b) => a - b);
      return differs(`paired {${cardNames(found)}}`, `paired {${cardNames(want)}}`);
    }
    case "hand":
      return differs(`hand [${cardNames(enc.hand.map((h) => h.uid))}]`, `hand [${cardNames(check.is.map((l) => cardLabel(labels, l)))}]`);
  }
}
