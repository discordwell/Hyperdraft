// An Observation as plain text for a person or a model player (bible part 3
// Tier 2). Unit: protocol (U7).

import type { BoardView, CardFaceView, CardView, EncounterView, FenceView, IntentView, Observation, RewardView, StatusId, Statuses, StepView } from "@yard/core";
import { STATUSES, midSentence } from "@yard/core";
import { actionNames } from "./names.ts";
import type { NamedAction } from "./names.ts";

export type RenderOptions = {
  /**
   * The brief form: card texts already shown (as `cardTextKey` gives them)
   * and status notes already shown (as `statusNoteKey` gives them), which the
   * encounter screen leaves out. A card whose text changed since (new combat
   * numbers) is shown again.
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

/** A status note's identity for the brief form. */
export function statusNoteKey(id: StatusId): string {
  return `status: ${id}`;
}

/** The card texts and status notes an encounter screen shows: hand, window, Habits, a card a scry is placing, and each status on the board. */
export function shownCardTexts(obs: Observation): string[] {
  const s = obs.screen;
  if (s.view !== "encounter") return [];
  const cards: CardFaceView[] = [...s.hand, ...s.window, ...s.habits];
  if (s.pending !== null && s.pending.choice === "scryPlace") cards.push(s.pending.card);
  return [...cards.map(cardTextKey), ...statusesOnBoard(s).map(statusNoteKey)];
}

/**
 * What each status does, in the words of rules 73 to 77, for the note under
 * the enemies. Players read "Exposed 3" as three times the damage and could
 * not see why a number moved (tier 2 pilot 1, missing information 7 and 17).
 */
const STATUS_NOTES: Readonly<Record<StatusId, string>> = {
  grit: "Grit adds 1 damage per stack to each hit of its owner's attacks, until the encounter ends (rule 73).",
  exposed: "Exposed makes its owner take 50% more attack damage, and loses 1 stack at the end of its owner's side's turn (rules 74, 76).",
  shaken: "Shaken makes its owner deal 25% less attack damage, and loses 1 stack at the end of its owner's side's turn (rules 75, 76).",
  bleeding: "Bleeding makes its owner lose HP equal to its stacks as its turn starts, and then loses 1 stack (rule 77).",
};

/** The statuses on you or any enemy, in rule 78's order. */
function statusesOnBoard(v: EncounterView): StatusId[] {
  const all = [v.statuses, ...v.enemies.map((e) => e.statuses)];
  return STATUSES.filter((id) => all.some((st) => st[id] > 0));
}

/** "*cufflink*" in a printed reward or result, with what the flag records (rule 103) after it. */
function withFlagMeanings(text: string, meanings: Readonly<Record<string, string>>): string {
  return text.replace(/\*([a-z0-9_]+)\*/g, (whole, id: string) => {
    const meaning = meanings[id];
    return meaning === undefined ? whole : `${whole} (${meaning.replace(/\.$/, "")})`;
  });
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

/**
 * "intends Bite 2", with the statuses its hit counts that differ from the
 * screen's (rule 47); an action that does nothing shows no intent (rule 155)
 * but is named, since players read a bare "does nothing" as Hesitate (tier 2
 * pilot 1, wording 3); a Scene without a pattern does nothing; under V34f an
 * enemy's intent is hidden.
 */
function intent(i: IntentView | null, idle: string | null, hidden: boolean): string {
  if (hidden) return "intent hidden";
  if (i === null) return idle === null ? "does nothing" : `no intent: “${idle}” does nothing now (rule 155)`;
  // The intent's text already carries its numbers ("Two Swings 7x2"); "The Peacoat arrives" reads "intends the Peacoat arrives".
  const counts = i.byThen.length === 0 ? "" : ` (counts ${i.byThen.join(" and ")} by then, rule 47)`;
  return `intends ${midSentence(i.text)}${counts}`;
}

function step(s: StepView, n: string): string {
  const mark = s.filled ? "[done]" : s.current ? "[now] " : "      ";
  const progress = s.filled ? "" : s.size !== null ? `, ${s.placed} of ${s.size}` : s.survived > 0 ? `, survived ${s.survived}` : "";
  // Rule 138: a filled step's on-fill effect has happened, so only an open step says it.
  const onFill = s.filled || s.onFill === null ? "" : `. ${s.onFill}`;
  return `  ${mark} ${n}${s.name}: ${s.text}${progress}${onFill}`;
}

function encounter(v: EncounterView, flagMeanings: Readonly<Record<string, string>>, known: ReadonlySet<string> | undefined): string[] {
  const card: CardLine = known === undefined ? fullCard : (c) => (known.has(cardTextKey(c)) ? cardHead(c) : fullCard(c));
  // Rule 13: the energy you have over the energy each turn starts with, as the screen's "3/3" shows it.
  const you = [`Energy ${v.energy}/${v.energyPerTurn}`, `Block ${v.block}`, `Drunk ${v.drunk} (free to ${v.bill.free}, cap ${v.bill.cap})`, `Spend limit ${v.spendLimit}`];
  const st = statusText(v.statuses);
  if (st !== "") you.push(st);
  const lines = [`${v.case.name}, turn ${v.turn} (Heat on turn ${v.heatTurn})`, `You: ${you.join(", ")}`, "Case:"];
  v.steps.forEach((s, i) => lines.push(step(s, `${i + 1}. `)));
  if (v.optional !== null) lines.push(`${step(v.optional, "Optional: ")}. Reward: ${sentence(withFlagMeanings(v.optional.reward, flagMeanings))}`);
  if (v.meter !== null) lines.push(`  Rival: ${v.meter.name}: ${sentence(withFlagMeanings(v.meter.result, flagMeanings))} Meter ${v.meter.filled} of ${v.meter.size}`);
  lines.push("Enemies:");
  if (v.enemies.length === 0) lines.push("  none");
  for (const e of v.enemies) {
    const st = statusText(e.statuses);
    const who = e.cast === null ? `${e.name} ${e.uid}` : `${e.cast} (${e.name}) ${e.uid}`;
    lines.push(`  ${who}: HP ${e.hp}/${e.maxHp}, Block ${e.block}${st === "" ? "" : `, ${st}`}; ${intent(e.intent, e.idle, v.intentsHidden)}`);
  }
  lines.push(`Scene: ${v.scene.name}; ${intent(v.scene.intent, v.scene.idle, false)}`);
  // Rule 153's "ever": two players could not tell whether it meant that turn or the whole encounter (tier 2 pilot 1, wording 16).
  if (v.stalling !== null) lines.push(`${v.stalling.text} at the end of the enemy turn (${v.stalling.why === "longFight" ? "the fight has gone on too long" : "no enemy will be on the board at any point in that enemy turn"})`);
  for (const id of statusesOnBoard(v)) if (known === undefined || !known.has(statusNoteKey(id))) lines.push(`Note: ${STATUS_NOTES[id]}`);
  // V34f: the enemies' hits are not known, so neither is Incoming; the Scene and Stalling still show on their own lines.
  lines.push(v.intentsHidden && v.enemies.length > 0 ? "Incoming: unknown, enemy intents are hidden" : `Incoming: ${v.incoming.total}, ${v.incoming.afterBlock} after Block`);
  if (known !== undefined) lines.push("(Brief: a card's text shown earlier this encounter is left out; `show` prints every text.)");
  // Rules 166-171 (2026-12-03): this turn's bill, shown before you act.
  if (v.bill.reeling) lines.push(`Reeling: ${reelingMisses(v.bill)}: it deals no damage and does the rest of its text (rules 169, 170).`);
  lines.push("Hand:");
  if (v.hand.length === 0) lines.push("  empty");
  for (const h of v.hand) lines.push(`  ${card(h)}${h.paired ? " [Paired]" : ""}${h.blurred ? " [Blurred]" : ""}${h.why === null ? "" : ` [cannot play: ${h.why}]`}`);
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
  // Rule 172: what the next turn pays if you end your turn now.
  if (v.bill.next !== null) lines.push(`${v.bill.next.text} (rules 165-172).`);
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

/** Rules 120 and 132, said where the board offers only one lead (tier 2 pilot 1, missing information 11). */
const MUST_FOLLOW: Readonly<Record<120 | 132, string>> = {
  120: "the act's midpoint lead must be followed on day 11 if it is still open (rule 120)",
  132: "on Hard the act's first elite lead must be followed by day 10 (rule 132)",
};

function board(v: BoardView): string[] {
  const lines = [`Leads (${v.offDutyLeft} off-duty actions left):`];
  if (v.leads.length === 0) lines.push("  none");
  const forced = v.mustFollow === null ? undefined : v.leads.find((l) => l.lead === v.mustFollow!.lead);
  if (v.mustFollow !== null && forced !== undefined) lines.push(`  Today you can only follow ${forced.title}: ${MUST_FOLLOW[v.mustFollow.rule]}.`);
  for (const l of v.leads) {
    const tags = [l.redPencil ? "red pencil" : "", l.soured ? "soured" : ""].filter((t) => t !== "");
    lines.push(`  ${l.title}${tags.length === 0 ? "" : ` (${tags.join(", ")})`}: ${l.text}`);
    // Rule 116: a lead's last day is not a promise while the board is full (tier 2 pilot 1, wording 9).
    const pushed = l.pushedOutNext ? " Tomorrow's new lead pushes it off the board if the board is still full then (rule 116)." : "";
    lines.push(`    Hints: ${l.hints.join(", ")}. Open until day ${l.lastDay}.${pushed} Reward: ${sentence(l.reward)} Cold: ${sentence(l.cold)}`);
    if (l.routes.length > 0) lines.push(`    Routes: ${l.routes.join(" or ")}`);
    // Rule 122: players counted two texts of one case as two cases (tier 2 pilot 1, missing information 6).
    if (l.sameCase.length > 0) lines.push(`    Leads to the same case as ${l.sameCase.join(" and ")}, and a case is played only once (rule 122).`);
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
      lines.push(...encounter(s, r.flagMeanings, opts.known));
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
      // Four players batched "finish studying" after the last upgrade, which had already ended it (tier 2 pilot 1, missing information 10).
      lines.push(`Study: ${s.left} ${s.left === 1 ? "upgrade" : "upgrades"} left. Study ends by itself after the last one, or now with "finish studying". Upgraded, they read:`);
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

/** Rule 170 in words, as Tuning.reelMisses reads it: "the first Attack card you play this turn misses" as written. */
export function reelingMisses(bill: { readonly misses: number | "all"; readonly reelMisses: "first" | "bill" | "all" }): string {
  if (bill.misses === "all") return "every Attack card you play this turn misses";
  if (bill.reelMisses !== "bill") return "the first Attack card you play this turn misses";
  return bill.misses === 1 ? "the next Attack card you play this turn misses" : `the next ${bill.misses} Attack cards you play this turn miss`;
}
