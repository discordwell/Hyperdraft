// An Observation as plain text for a person or a model player (bible part 3
// Tier 2). Unit: protocol (U7).

import type { BoardView, CardFaceView, CardView, EncounterView, FenceView, IntentView, Observation, RewardView, Statuses, StepView } from "@yard/core";
import { STATUSES } from "@yard/core";
import { actionNames } from "./names.ts";

function capital(s: string): string {
  return s.length === 0 ? s : s[0]!.toUpperCase() + s.slice(1);
}

function statusText(s: Statuses): string {
  return STATUSES.filter((id) => s[id] > 0)
    .map((id) => `${capital(id)} ${s[id]}`)
    .join(", ");
}

/** Ends a clause with one period. */
function sentence(s: string): string {
  return s.endsWith(".") ? s : `${s}.`;
}

/** "Jab #1 (1) [boot]"; an offered card has no uid yet. */
function cardHead(c: CardFaceView | CardView): string {
  const name = `${c.name}${c.upgraded ? "+" : ""}${"uid" in c ? ` #${c.uid}` : ""}`;
  const cost = c.cost === null ? "" : ` (${c.cost})`;
  const symbols = c.symbols.length === 0 ? "" : ` [${c.symbols.join(", ")}]`;
  return `${name}${cost}${symbols}`;
}

function card(c: CardView): string {
  return `${cardHead(c)}: ${c.text}`;
}

function cardList(label: string, cards: readonly CardView[]): string[] {
  if (cards.length === 0) return [`${label}: empty`];
  return [`${label}:`, ...cards.map((c) => `  ${card(c)}`)];
}

/** "intends Bite 2"; an actor with no shown intent (a Scene without a pattern, an arrival before rule 53) does nothing. */
function intent(i: IntentView | null): string {
  if (i === null) return "does nothing";
  // The intent's text already carries its numbers ("Two Swings 7x2").
  return `intends ${i.text}`;
}

function step(s: StepView, n: string): string {
  const mark = s.filled ? "[done]" : s.current ? "[now] " : "      ";
  const progress = s.filled ? "" : s.size !== null ? `, ${s.placed} of ${s.size}` : s.survived > 0 ? `, survived ${s.survived}` : "";
  return `  ${mark} ${n}${s.name}: ${s.text}${progress}`;
}

function encounter(v: EncounterView): string[] {
  const you = [`Energy ${v.energy}`, `Block ${v.block}`, `Drunk ${v.drunk}`, `Spend limit ${v.spendLimit}`];
  const st = statusText(v.statuses);
  if (st !== "") you.push(st);
  const lines = [`${v.case.name}, turn ${v.turn} (Heat on turn ${v.heatTurn})`, `You: ${you.join(", ")}`, "Case:"];
  v.steps.forEach((s, i) => lines.push(step(s, `${i + 1}. `)));
  if (v.optional !== null) lines.push(`${step(v.optional, "Optional: ")}. Reward: ${sentence(v.optional.reward)}`);
  if (v.meter !== null) lines.push(`  Rival: ${v.meter.name}: ${sentence(v.meter.result)} Meter ${v.meter.filled} of ${v.meter.size}`);
  lines.push("Enemies:");
  if (v.enemies.length === 0) lines.push("  none");
  for (const e of v.enemies) {
    const st = statusText(e.statuses);
    const who = e.cast === null ? `${e.name} ${e.uid}` : `${e.cast} (${e.name}) ${e.uid}`;
    lines.push(`  ${who}: HP ${e.hp}/${e.maxHp}, Block ${e.block}${st === "" ? "" : `, ${st}`}; ${intent(e.intent)}`);
  }
  lines.push(`Scene: ${v.scene.name}; ${intent(v.scene.intent)}`);
  if (v.stalling !== null) lines.push(`${v.stalling.text} at the end of the enemy turn (no enemy on the board)`);
  lines.push(`Incoming: ${v.incoming.total}, ${v.incoming.afterBlock} after Block`);
  lines.push("Hand:");
  if (v.hand.length === 0) lines.push("  empty");
  for (const h of v.hand) lines.push(`  ${card(h)}${h.paired ? " [Paired]" : ""}${h.playable ? "" : " [cannot play]"}`);
  lines.push(...cardList("Window", v.window));
  if (v.habits.length > 0) lines.push(...cardList("Habits in play", v.habits));
  lines.push(`Draw pile: ${v.window.length + v.unseenCount} (${v.unseenCount} unseen). Discard: ${v.discard.length}. Exhausted: ${v.exhausted.length}.`);
  if (v.intentsHidden) lines.push("Enemy intents are hidden.");
  for (const n of v.nextTurn) lines.push(n);
  if (v.nextPlayHasBoth) lines.push("Your next card has Both.");
  if (v.bothSpends.length > 0) lines.push(`Spent at the end of the turn (Both): ${v.bothSpends.map(cardHead).join(", ")}.`);
  if (v.floorOff) lines.push("No Floor this turn: something already went onto a step (rule 29).");
  const current = v.steps.find((s) => s.current);
  if (current !== undefined && current.size === null) {
    const optional = v.optional !== null && !v.optional.filled && v.optional.size !== null;
    lines.push(`The current step takes no symbols: symbols spent now are lost${optional ? " unless the optional step takes them" : ""} (rules 28, 33).`);
  }
  if (v.energyCarry !== null) lines.push(`Energy carried to next turn if you end now: ${v.energyCarry}`);
  const p = v.pending;
  if (p !== null) {
    if (p.choice === "scryPlace") lines.push(`Scry: place ${card(p.card)} (${p.remaining} more to reveal)`);
    else if (p.choice === "topdeck") lines.push(`Choose ${p.remaining === 1 ? "a card" : `${p.remaining} cards`} of your hand to put on top of your draw pile.`);
    else lines.push(`Choose up to ${p.remaining === 1 ? "1 card" : `${p.remaining} cards`} of your hand to Exhaust.`);
  }
  return lines;
}

function board(v: BoardView): string[] {
  const lines = [`Leads (${v.offDutyLeft} off-duty actions left):`];
  if (v.leads.length === 0) lines.push("  none");
  for (const l of v.leads) {
    const tags = [l.redPencil ? "red pencil" : "", l.soured ? "soured" : ""].filter((t) => t !== "");
    lines.push(`  ${l.title}${tags.length === 0 ? "" : ` (${tags.join(", ")})`}: ${l.text}`);
    lines.push(`    Hints: ${l.hints.join(", ")}. Open until day ${l.lastDay}. Reward: ${sentence(l.reward)} Cold: ${sentence(l.cold)}`);
    if (l.routes.length > 0) lines.push(`    Routes: ${l.routes.join(" or ")}`);
  }
  return lines;
}

function reward(v: RewardView): string[] {
  if (v.choice.choice === "card") return ["Choose a card:", ...v.choice.options.map((c) => `  ${cardHead(c)}: ${c.text}`)];
  return ["Choose a relic:", ...v.choice.options.map((r) => `  ${r.name}: ${r.text}`)];
}

function fence(v: FenceView): string[] {
  return [
    "The Fence:",
    ...v.cards.map((c) => `  ${cardHead(c.card)}, ${c.sold ? "sold" : `${c.price} gold`}: ${c.card.text}`),
    ...v.relics.map((r) => `  ${r.name}, ${r.sold ? "sold" : `${r.price} gold`}: ${r.text}`),
    `  Remove a card: ${v.removalUsed ? "done this visit" : `${v.removalPrice} gold`}`,
  ];
}

/**
 * The whole screen: run line (act, day, HP, gold, Drunk), the case track with
 * the current step marked, enemies with intents and computed numbers, the
 * hand left to right with Paired marks, the window, and the numbered legal
 * actions by name.
 */
export function renderObservation(obs: Observation): string {
  const r = obs.run;
  const relics = r.relics.length === 0 ? "" : `, relics: ${r.relics.map((x) => x.name).join(", ")}`;
  const lines = [`Act ${r.act}, day ${r.day} (${r.difficulty}). HP ${r.hp}/${r.maxHp}, gold ${r.gold}, deck ${r.deck.length}${relics}`];
  const s = obs.screen;
  switch (s.view) {
    case "encounter":
      lines.push(...encounter(s));
      break;
    case "board":
      lines.push(...board(s));
      break;
    case "reward":
      lines.push(...reward(s));
      break;
    case "fence":
      lines.push(...fence(s));
      break;
    case "study":
      lines.push(`Study: ${s.left} upgrades left. Upgraded, they read:`);
      for (const c of s.upgrades) lines.push(`  ${cardHead(c)}: ${c.text}`);
      break;
    case "over":
      lines.push(s.result === "won" ? "The run is won." : "The run is lost.");
      break;
  }
  const named = actionNames(obs);
  if (named.length > 0) {
    lines.push("Actions:");
    named.forEach((n, i) => lines.push(`  ${i + 1}. ${n.name}`));
  }
  return lines.join("\n");
}
