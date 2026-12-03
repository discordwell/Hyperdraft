// What happened in one step, as short lines a player reads before the new
// screen ("Sewer Rat 3 hits you for 2", "Calm her is filled"). Built from the
// step's events and the observations before and after it, so it names only
// what the player could see.

import type { CardUid, EventBlock, GameEvent, LogEntry, Observation, UnitRef } from "@yard/core";
import { statusName } from "@yard/core";

// The event log names enemies by uid; `namesOf` turns them into the names the screens use.

type Names = {
  card(uid: CardUid): string;
  unit(u: UnitRef): string;
  enemy(uid: number): string;
  step(key: string): string;
  goals(key: string): string | null;
  relic(id: string): string;
};

/** "“A Wedding Band” goes cold and is gone." `why` is a cold outcome, "pushedOut" (rule 116) or "closedRoute" (rule 122). */
function leadGone(title: string, why: string): string {
  switch (why) {
    case "vanish":
      return `${title} goes cold and is gone.`;
    case "sour":
      return `${title} goes cold: its case sours.`;
    case "consequence":
      return `${title} goes cold, with a consequence.`;
    case "closedRoute":
      return `${title} is gone: its case is already closed.`;
    case "pushedOut":
      return `${title} is pushed off the full board.`;
    default:
      return `${title} is gone (${why}).`;
  }
}

function namesOf(before: Observation, after: Observation): Names {
  const cards = new Map<number, string>();
  const enemies = new Map<number, string>();
  const steps = new Map<string, string>();
  // A step's goals as the later screen shows them, so a Rewrite says what the step asks for now.
  const goals = new Map<string, string>();
  const relics = new Map<string, string>();
  for (const obs of [before, after]) {
    for (const c of obs.run.deck) cards.set(c.uid, `${c.name}${c.upgraded ? "+" : ""}`);
    for (const r of obs.run.relics) relics.set(r.relic, r.name);
    if (obs.screen.view === "encounter") {
      for (const e of obs.screen.enemies) enemies.set(e.uid, `${e.cast ?? e.name} ${e.uid}`);
      for (const s of obs.screen.steps) {
        steps.set(s.key, s.name);
        goals.set(s.key, s.text);
      }
      if (obs.screen.optional !== null) steps.set(obs.screen.optional.key, obs.screen.optional.name);
    }
  }
  const enemy = (uid: number) => enemies.get(uid) ?? `enemy ${uid}`;
  return {
    card: (uid) => cards.get(uid) ?? `card #${uid}`,
    enemy,
    unit: (u) => (u.unit === "player" ? "you" : enemy(u.uid)),
    step: (key) => steps.get(key) ?? key,
    goals: (key) => goals.get(key) ?? null,
    relic: (id) => relics.get(id) ?? id,
  };
}

/** Events in order, each with who is acting: an enemy's or the Scene's block label, else "". */
function flatten(entries: readonly LogEntry[], actor: string, out: { e: GameEvent; actor: string }[]): { e: GameEvent; actor: string }[] {
  for (const e of entries) {
    if ("block" in e) flatten(e.children, e.block === "enemyAct" || e.block === "sceneAct" ? e.label : actor, out);
    else out.push({ e, actor });
  }
  return out;
}

export function narrate(events: readonly EventBlock[], before: Observation, after: Observation): string[] {
  const n = namesOf(before, after);
  const lines: string[] = [];
  let drawn: string[] = [];
  const flushDraws = () => {
    if (drawn.length > 0) lines.push(`You draw ${drawn.join(", ")}.`);
    drawn = [];
  };
  for (const { e, actor } of flatten(events, "", [])) {
    if (e.e !== "cardMoved" || e.to !== "hand") flushDraws();
    const by = actor === "" ? "" : `${actor}: `;
    switch (e.e) {
      case "cardMoved":
        if (e.to === "hand" && (e.from === "window" || e.from === "unseen")) drawn.push(n.card(e.card));
        else if (e.to === "revealed") lines.push(`Scry reveals ${n.card(e.card)}.`);
        break;
      case "shuffled":
        lines.push(e.from === "deck" ? `Your deck is shuffled into a draw pile of ${e.order.length}.` : `The discard pile is shuffled into a new draw pile of ${e.order.length}.`);
        break;
      case "paired":
        lines.push(`${e.cards.map(n.card).join(" and ")} ${e.cards.length === 1 ? "is" : "are"} Paired.`);
        break;
      case "handFull":
        lines.push("Your hand is full.");
        break;
      case "hit": {
        const absorbed = e.absorbed === 0 ? "" : e.absorbed === e.amount ? " (all into Block)" : ` (${e.absorbed} into Block)`;
        lines.push(`${by}${e.target.unit === "player" ? "you take" : `${n.unit(e.target)} takes`} ${e.amount}${e.attack ? "" : " (not an attack)"}${absorbed}.`);
        break;
      }
      case "hp":
        if (e.cause === "bleeding") lines.push(`${n.unit(e.unit)} ${e.unit.unit === "player" ? "lose" : "loses"} ${-e.delta} to Bleeding.`);
        if (e.cause === "heal") lines.push(`You heal ${e.delta}, to ${e.after}.`);
        if (e.cause === "stalling") lines.push(`Stalling: you lose ${-e.delta}.`);
        break;
      case "status":
        // "Goon 2: you have 2 Exposed." The line opens with a capital when no actor comes before it.
        if (e.delta !== 0) {
          const who = e.unit.unit === "player" ? `${by === "" ? "You" : "you"} have` : `${n.unit(e.unit)} has`;
          lines.push(`${by}${who} ${e.after === 0 ? "no" : e.after} ${statusName(e.status)}.`);
        }
        break;
      case "drunk":
        lines.push(`Drunk ${e.after}.`);
        break;
      case "spendLimit":
        lines.push(`Spend limit ${e.delta > 0 ? "+" : ""}${e.delta} this ${e.lasts}.`);
        break;
      case "arrived":
        lines.push(`${by}${e.cast ?? n.enemy(e.enemy)} arrives (HP ${e.hp}).`);
        break;
      case "defeated":
        lines.push(`${n.enemy(e.enemy)} ${e.how === "fled" ? "flees" : "is defeated"}.`);
        break;
      case "spent":
        lines.push(`Spent ${e.cards.map(n.card).join(" + ")}: ${e.symbols.length === 0 ? "no symbols" : e.symbols.join(", ")}.`);
        break;
      case "hunch":
        lines.push(`Hunch: ${e.wilds} wild.`);
        break;
      case "floor":
        lines.push(`The Floor: ${e.wilds} wild.`);
        break;
      case "placed":
        lines.push(`${e.n} on ${n.step(e.step)} (${e.after}).`);
        break;
      case "symbolsLost":
        lines.push(`${e.n} lost.`);
        break;
      case "survived":
        lines.push(`${n.step(e.step)}: ${e.after} survived.`);
        break;
      case "stepFilled":
        lines.push(`${n.step(e.step)} is filled.`);
        break;
      case "rewritten":
        lines.push(`${n.step(e.step)} is Rewritten to ${e.to.name === n.step(e.step) ? (n.goals(e.step) ?? e.to.name) : e.to.name}.`);
        break;
      case "meter":
        lines.push(`The rival's meter: ${e.after}.`);
        break;
      case "meterFull":
        lines.push("The rival's meter is full.");
        break;
      case "turnStarted":
        lines.push(`Turn ${e.turn}.`);
        break;
      case "heat":
        lines.push("Heat: every enemy gains Grit.");
        break;
      case "encounterEnded":
        lines.push(e.result === "victory" ? `Case closed on turn ${e.turn}.` : `You go down on turn ${e.turn}.`);
        break;
      case "gold":
        lines.push(`${e.delta >= 0 ? "+" : ""}${e.delta} gold, ${e.after} in all.`);
        break;
      case "flag":
        lines.push(`Flag set: ${e.flag}.`);
        break;
      case "relic":
        lines.push(`Relic: ${n.relic(e.relic)}.`);
        break;
      case "cardGained":
        lines.push(`${n.card(e.card)} joins your deck${e.lifetime === "run" ? "" : ` (leaves at the end of the ${e.lifetime})`}.`);
        break;
      case "day":
        lines.push(`Act ${e.act}, day ${e.day}.`);
        break;
      case "leadGone":
        if (e.why !== "followed") lines.push(leadGone(`“${e.title}”`, e.why));
        break;
      case "runEnded":
        lines.push(e.result === "won" ? "The run is won." : "The run is over.");
        break;
      default:
        break;
    }
  }
  flushDraws();
  return lines.map((l) => l.charAt(0).toUpperCase() + l.slice(1));
}
