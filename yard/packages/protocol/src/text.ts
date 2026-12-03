// An Observation as plain text for a person or a model player (bible part 3
// Tier 2). Unit: protocol (U7).

import type { BoardView, CardFaceView, CardView, EncounterView, FenceView, IntentView, Observation, RewardView, Statuses, StepView } from "@yard/core";
import { STATUSES, midSentence } from "@yard/core";
import { actionNames } from "./names.ts";
import type { NamedAction } from "./names.ts";

export type RenderOptions = {
  /**
   * The brief form: card texts already shown (as `cardTextKey` gives them),
   * which the encounter screen leaves out. A card whose text changed since
   * (new combat numbers) is shown again.
   */
  readonly known?: ReadonlySet<string>;
  /**
   * Lists the spend actions as one line, "spend 1 to 2 of: ...", when they
   * are exactly every set of 1 to k of some cards; otherwise lists each.
   */
  readonly compactSpends?: boolean;
};

/** A card's identity for the brief form: its name and its text as now rendered. */
export function cardTextKey(c: CardFaceView): string {
  return `${c.name}${c.upgraded ? "+" : ""}: ${c.text}`;
}

/** The card texts an encounter screen shows: hand, window, Habits and a card a scry is placing. */
export function shownCardTexts(obs: Observation): string[] {
  const s = obs.screen;
  if (s.view !== "encounter") return [];
  const cards: CardFaceView[] = [...s.hand, ...s.window, ...s.habits];
  if (s.pending !== null && s.pending.choice === "scryPlace") cards.push(s.pending.card);
  return cards.map(cardTextKey);
}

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

/** A card with its text, or its head alone when the brief form already showed that text. */
type CardLine = (c: CardView) => string;

const fullCard: CardLine = (c) => `${cardHead(c)}: ${c.text}`;

function cardList(label: string, cards: readonly CardView[], card: CardLine): string[] {
  if (cards.length === 0) return [`${label}: empty`];
  return [`${label}:`, ...cards.map((c) => `  ${card(c)}`)];
}

/** "intends Bite 2"; an actor with no shown intent (a Scene without a pattern, an action that does nothing, rule 155) does nothing; under V34f an enemy's intent is hidden. */
function intent(i: IntentView | null, hidden: boolean): string {
  if (hidden) return "intent hidden";
  if (i === null) return "does nothing";
  // The intent's text already carries its numbers ("Two Swings 7x2"); "The Peacoat arrives" reads "intends the Peacoat arrives".
  return `intends ${midSentence(i.text)}`;
}

function step(s: StepView, n: string): string {
  const mark = s.filled ? "[done]" : s.current ? "[now] " : "      ";
  const progress = s.filled ? "" : s.size !== null ? `, ${s.placed} of ${s.size}` : s.survived > 0 ? `, survived ${s.survived}` : "";
  // Rule 138: a filled step's on-fill effect has happened, so only an open step says it.
  const onFill = s.filled || s.onFill === null ? "" : `. ${s.onFill}`;
  return `  ${mark} ${n}${s.name}: ${s.text}${progress}${onFill}`;
}

function encounter(v: EncounterView, known: ReadonlySet<string> | undefined): string[] {
  const card: CardLine = known === undefined ? fullCard : (c) => (known.has(cardTextKey(c)) ? cardHead(c) : fullCard(c));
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
    lines.push(`  ${who}: HP ${e.hp}/${e.maxHp}, Block ${e.block}${st === "" ? "" : `, ${st}`}; ${intent(e.intent, v.intentsHidden)}`);
  }
  lines.push(`Scene: ${v.scene.name}; ${intent(v.scene.intent, false)}`);
  if (v.stalling !== null) lines.push(`${v.stalling.text} at the end of the enemy turn (${v.stalling.why === "longFight" ? "the fight has gone on too long" : "no enemy on the board"})`);
  // V34f: the enemies' hits are not known, so neither is Incoming; the Scene and Stalling still show on their own lines.
  lines.push(v.intentsHidden && v.enemies.length > 0 ? "Incoming: unknown, enemy intents are hidden" : `Incoming: ${v.incoming.total}, ${v.incoming.afterBlock} after Block`);
  if (known !== undefined) lines.push("(Brief: a card's text shown earlier this encounter is left out; `show` prints every text.)");
  lines.push("Hand:");
  if (v.hand.length === 0) lines.push("  empty");
  for (const h of v.hand) lines.push(`  ${card(h)}${h.paired ? " [Paired]" : ""}${h.playable ? "" : " [cannot play]"}`);
  lines.push(...cardList("Window", v.window, card));
  if (v.habits.length > 0) lines.push(...cardList("Habits in play", v.habits, card));
  lines.push(`Draw pile: ${v.window.length + v.unseenCount} (${v.unseenCount} unseen). Discard: ${v.discard.length}. Exhausted: ${v.exhausted.length}.`);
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
  // Rule 160: shown once the count nears the limit.
  if (v.plays !== null) lines.push(`${v.plays.text}.`);
  const p = v.pending;
  if (p !== null) {
    if (p.choice === "scryPlace") {
      lines.push(`Scry: place ${card(p.card)} (${p.remaining} more to reveal)`);
      // A model player had to guess where "scry: window 1" puts the card (playtest smoke-2026-12-03, line 11).
      const after = v.window.map((c, i) => `window ${i + 1} puts it after ${c.name}${c.upgraded ? "+" : ""} #${c.uid}`);
      lines.push(`  window 0 puts it on top of the draw pile, drawn next; ${[...after, "discard puts it in the discard pile"].join("; ")}.`);
    }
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
export function renderObservation(obs: Observation, opts: RenderOptions = {}): string {
  const r = obs.run;
  const relics = r.relics.length === 0 ? "" : `, relics: ${r.relics.map((x) => x.name).join(", ")}`;
  const lines = [`Act ${r.act}, day ${r.day} (${r.difficulty}). HP ${r.hp}/${r.maxHp}, gold ${r.gold}, deck ${r.deck.length}${relics}`];
  const s = obs.screen;
  switch (s.view) {
    case "encounter":
      lines.push(...encounter(s, opts.known));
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
  if (named.length > 0) lines.push("Actions:", ...(opts.compactSpends === true ? compactActions(named) : named.map((n, i) => `  ${i + 1}. ${n.name}`)));
  return lines.join("\n");
}

function choose(n: number, k: number): number {
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return c;
}

/**
 * The action list with each group of spends (same "optional step first"
 * flag) on one line when the group is exactly every set of 1 to k of its
 * cards. Other actions keep the numbers parseCommand reads.
 */
function compactActions(named: readonly NamedAction[]): string[] {
  type Group = { cards: string[]; most: number; count: number; first: number; plain: boolean };
  const groups = new Map<boolean, Group>();
  named.forEach((n, i) => {
    const a = n.legal.action;
    if (a.t !== "endTurn" || a.spend.length === 0) return;
    const g = groups.get(a.optionalFirst) ?? { cards: [], most: 0, count: 0, first: i, plain: true };
    // A name made unique with its key cannot be typed from a compact line.
    if (n.name.includes(" [")) g.plain = false;
    // The name lists the cards in the spend's order: "spend Jab #2 + Duck #3[, optional step first]".
    const names = n.name.replace(/^spend /, "").replace(/, optional step first$/, "").split(" + ");
    for (const c of names) if (!g.cards.includes(c)) g.cards.push(c);
    g.most = Math.max(g.most, a.spend.length);
    g.count += 1;
    groups.set(a.optionalFirst, g);
  });
  const whole = (g: Group) => {
    if (!g.plain) return false;
    let all = 0;
    for (let k = 1; k <= g.most; k++) all += choose(g.cards.length, k);
    return all === g.count;
  };
  const lines: string[] = [];
  named.forEach((n, i) => {
    const a = n.legal.action;
    const g = a.t === "endTurn" && a.spend.length > 0 ? groups.get(a.optionalFirst) : undefined;
    if (g === undefined || !whole(g)) {
      lines.push(`  ${i + 1}. ${n.name}`);
      return;
    }
    if (g.first !== i) return;
    const how = g.most === 1 ? "1" : `1 to ${g.most}`;
    const first = a.t === "endTurn" && a.optionalFirst ? ", optional step first" : "";
    const typed = g.most === 1 ? "spend A" : "spend A + B";
    lines.push(`  spend ${how} of: ${g.cards.join(", ")}${first} (ends the turn; type "${typed}${first}" with the cards' names)`);
  });
  return lines;
}
