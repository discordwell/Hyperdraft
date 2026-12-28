// The screen tells the truth, as properties over random encounter states:
//
// 1. Every number in a playable hand card's shown text is what playing it
//    did: the play runs through the real rules, and each event is tagged with
//    the operation that made it, so a relic's or a Habit's trigger never
//    counts as the card's.
// 2. The shown intents and Incoming are what the enemy turn did after ending
//    the turn with no spend: every part of every intent lands as its number
//    says, Incoming by source too, and an intent shown doing nothing did
//    nothing (rule 155).
//
// Hits on an enemy: a number shown before the target's statuses lands as
// rule 65 makes it on that target, so a hit on an Exposed target must be the
// shown number with Exposed's half added (one rounding).

import type { CardUid, EnemyUid, EventBlock, Game, GameEvent, GameState, HandCardView, IntentView, LegalAction, LogEntry, Observation, Op, PartView, StatusId, Statuses } from "@yard/core";
import { answersToTry, chooseCard, cloneState, computeHit, doneChoosing, encSim, endTurnPlan, endTurnThroughEnemyTurn, legalActions, noStatuses, observe, opsIn, passivesText, placeScried, playCard, scryMenu, step } from "@yard/core";
import { fillStep } from "../../../mechanics/src/case/steps.ts";
import type { Rand } from "./helpers.ts";
import { encounterOf, noir, rand, randomAction, randomSetup, screen } from "./helpers.ts";
import type { Instrumented, Started, Tagged } from "./instrument.ts";
import { instrument } from "./instrument.ts";

/** The game as it is told, its operations reporting who ran them. */
export const told: Instrumented = instrument(noir);

/** Player-phase states with no choice pending, from random encounters played by the random policy. */
export function* states({ game }: Instrumented, seedBase: number, encounters: number): Generator<{ state: GameState; seed: number; r: Rand }> {
  for (let i = 0; i < encounters; i++) {
    const r = rand(seedBase + i);
    const setup = randomSetup(game, r);
    // More cards, so the cards under test come up often.
    const extra = Array.from({ length: 8 }, () => ({ card: Object.values(game.content.cards).filter((c) => c.type !== "junk")[r.below(150)]?.id ?? setup.deck[0]!.card, upgraded: r.chance(0.3) }));
    let s = encounterOf(game, { ...setup, deck: [...setup.deck, ...extra], hp: 999 }, seedBase + i);
    for (let n = 0; n < 160 && s.screen.screen === "encounter"; n++) {
      const enc = s.screen.enc;
      if (enc.turn > 14) break;
      if (enc.pending === null) yield { state: s, seed: seedBase + i, r };
      const res = step(game, s, randomAction(r, legalActions(game, s)).action, { events: false });
      if (!res.ok) throw new Error("rejected");
      s = res.state;
    }
  }
}

// ---------------------------------------------------------------------------
// 1. Hand cards

type Expect =
  // `listed`: the hits as they land, one number each (a trigger between two hits changed them), not one number every hit lands as (rule 65).
  | { readonly kind: "hit"; readonly ns: readonly number[]; readonly all: boolean; readonly listed: boolean }
  | { readonly kind: "block" | "heal" | "energy" | "gold" | "draw" | "scry" | "fill" | "fillOptional" | "drunk" | "drunkTo" | "spendLimit" | "meter"; readonly n: number }
  // Rules 167, 170 (2026-12-04): an Attack card marked to miss reads "Miss." where its damage would be and deals nothing.
  | { readonly kind: "miss"; readonly n: 0 }
  // Switcheroo: your energy becomes `n` and your spend limit for the turn `limit`.
  | { readonly kind: "places"; readonly n: number; readonly limit: number }
  | { readonly kind: "status"; readonly status: StatusId; readonly n: number; readonly on: "target" | "all" | "you" };

const STATUS: Record<string, StatusId> = { Grit: "grit", Exposed: "exposed", Shaken: "shaken", Bleeding: "bleeding" };

/** What one sentence of a card's text promises, or "none" for a sentence with no number to check, or null for one this test does not read. */
function promises(sentence: string): Expect[] | "none" | null {
  // A counted number is held to as any other: how it is worked out is said beside the card (`HandCardView.rule`).
  const s = sentence.replace(/ (instead|again)\.$/, ".").replace(/\$(\d+)( more)?/g, "$1$2 gold");
  let m: RegExpExecArray | null;
  // Rounds of hits as they land: "Deal 4 damage 5 times, then 3 twice"; a round against several is one number for each of them.
  const list = String.raw`\d+(?:, \d+)*(?: and \d+)?`;
  const times = String.raw`(?:,? (?:twice|\d+ times)(?: more)?)?`;
  if ((m = new RegExp(String.raw`^Deal (${list}) damage( to all enemies)?(${times}(?:, then ${list}(?: damage)?${times})*)\.$`).exec(s))) {
    const rounds = `${m[1]}${m[3]}`.split(", then ").map((r) => {
      const [, ns, n] = new RegExp(String.raw`^(${list})(?: damage)?(?:,? (twice|\d+)(?: times)?(?: more)?)?$`).exec(r)!;
      return Array<number[]>(n === undefined ? 1 : n === "twice" ? 2 : Number(n)).fill(ns!.split(/, | and /).map(Number)).flat();
    });
    return [{ kind: "hit", ns: rounds.flat(), all: m[2] !== undefined, listed: rounds.length > 1 || m[1]!.includes(" and ") }];
  }
  if (s === "Miss." || s === "Miss twice more.") return [{ kind: "miss", n: 0 }];
  // Throw Him Out's kill (2026-12-06): a splash and a Fill in one sentence.
  if ((m = /^Deal (\d+) damage( to all enemies)? and Fill (\d+)\.$/.exec(s))) {
    return [{ kind: "hit", ns: [Number(m[1])], all: m[2] !== undefined, listed: false }, { kind: "fill", n: Number(m[3]) }];
  }
  if ((m = /^Miss and Fill (\d+)\.$/.exec(s))) return [{ kind: "miss", n: 0 }, { kind: "fill", n: Number(m[1]) }];
  // Throw Him Out, upgraded: the splash, a Fill and an energy.
  if ((m = /^Deal (\d+) damage to all enemies, Fill (\d+) and gain (\d+) (energy|gold)\.$/.exec(s))) {
    return [{ kind: "hit", ns: [Number(m[1])], all: true, listed: false }, { kind: "fill", n: Number(m[2]) }, { kind: m[4] as "energy" | "gold", n: Number(m[3]) }];
  }
  // A clause for each thing done, in one sentence: "Deal 24 damage and Fill 2", "Draw 1 card and Fill 1", "Deal 6 damage again and apply 2 Exposed".
  if ((m = /^((?:Deal|Draw|Gain) \d+ [^,]+?) and ((?:apply|Fill|fill) .+\.)$/.exec(s))) {
    const first = promises(`${m[1]}.`);
    const second = promises(`${m[2]!.charAt(0).toUpperCase()}${m[2]!.slice(1)}`);
    return Array.isArray(first) && Array.isArray(second) ? [...first, ...second] : null;
  }
  if ((m = /^Gain (\d+) (energy|gold) and your spend limit is (\d+) higher this turn\.$/.exec(s))) return [{ kind: m[2] as "energy" | "gold", n: Number(m[1]) }, { kind: "spendLimit", n: Number(m[3]) }];
  // Sucker Punch, upgraded: both parts, that many times over.
  if ((m = /^Apply 1 (\w+) and deal (\d+) damage, (\d+) times\.$/.exec(s)) && STATUS[m[1]!] !== undefined) {
    return [{ kind: "status", status: STATUS[m[1]!]!, n: Number(m[3]), on: "target" }, { kind: "hit", ns: Array<number>(Number(m[3])).fill(Number(m[2])), all: false, listed: false }];
  }
  // The same where the hits land otherwise than each other: "Apply 1 Exposed and deal damage, 3 times: 4, 1 and 1."
  if ((m = new RegExp(String.raw`^Apply 1 (\w+) and deal damage, (\d+) times: (${list})\.$`).exec(s)) && STATUS[m[1]!] !== undefined) {
    return [{ kind: "status", status: STATUS[m[1]!]!, n: Number(m[2]), on: "target" }, { kind: "hit", ns: m[3]!.split(/, | and /).map(Number), all: false, listed: true }];
  }
  // The same card when it will miss: "Miss. Apply 1 Exposed, 3 times."
  if ((m = /^Apply (\d+) (\w+), (\d+) times\.$/.exec(s)) && STATUS[m[2]!] !== undefined) return [{ kind: "status", status: STATUS[m[2]!]!, n: Number(m[1]) * Number(m[3]), on: "target" }];
  if ((m = /^This turn, your energy \((\d+)\) and your spend limit \((\d+)\) change places\.$/.exec(sentence))) return [{ kind: "places", n: Number(m[2]), limit: Number(m[1]) }];
  if ((m = /^This turn, the lower of your energy \((\d+)\) and your spend limit \((\d+)\) rises to match the other\.$/.exec(sentence))) {
    const n = Math.max(Number(m[1]), Number(m[2]));
    return [{ kind: "places", n, limit: n }];
  }
  // Where the rules or the room let the limit go no further, each says where it comes to.
  if ((m = /^This turn, your energy \(\d+\) (?:becomes|stays) (\d+) and your spend limit \(\d+\) (?:becomes|stays) (\d+)\.$/.exec(sentence))) return [{ kind: "places", n: Number(m[1]), limit: Number(m[2]) }];
  // Two Fingers Paired (the doubled pool, 2026-12-19): an energy and a draw in one sentence.
  if ((m = /^Gain (\d+)(?: more)? energy and draw (\d+) cards?\.$/.exec(s))) return [{ kind: "energy", n: Number(m[1]) }, { kind: "draw", n: Number(m[2]) }];
  if ((m = /^Heal (\d+)\.$/.exec(s))) return [{ kind: "heal", n: Number(m[1]) }];
  if ((m = /^Gain (\d+) Block\.$/.exec(s))) return [{ kind: "block", n: Number(m[1]) }];
  if ((m = /^Gain (\d+)(?: more)? energy\.$/.exec(s))) return [{ kind: "energy", n: Number(m[1]) }];
  // A status on you: Grit, and the doubled pool's Lead With Your Chin, "Gain 2 Exposed." (the engine's words for a status you put on yourself).
  if ((m = /^Gain (\d+) (Grit|Exposed|Shaken|Bleeding)\.$/.exec(s))) return [{ kind: "status", status: STATUS[m[2]!]!, n: Number(m[1]), on: "you" }];
  if ((m = /^Gain (\d+)(?: more)? gold(?: and draw (\d+) cards?)?\.$/.exec(s))) return m[2] === undefined ? [{ kind: "gold", n: Number(m[1]) }] : [{ kind: "gold", n: Number(m[1]) }, { kind: "draw", n: Number(m[2]) }];
  if ((m = /^Draw (\d+) cards?(?: that costs? nothing and stays? in your hand until you use (?:it|them))?\.$/.exec(s))) return [{ kind: "draw", n: Number(m[1]) }];
  if ((m = /^Scry (\d+)\.$/.exec(s))) return [{ kind: "scry", n: Number(m[1]) }];
  if ((m = /^Fill (\d+)\.$/.exec(s))) return [{ kind: "fill", n: Number(m[1]) }];
  if ((m = /^Fill (\d+) on the optional step\.$/.exec(s))) return [{ kind: "fillOptional", n: Number(m[1]) }];
  if (s === "Does nothing now: no optional step is open.") return [{ kind: "fillOptional", n: 0 }];
  if ((m = /^Drink( (\d+))?\.$/.exec(s))) return [{ kind: "drunk", n: m[2] === undefined ? 1 : Number(m[2]) }];
  if ((m = /^Your Drunk becomes (\d+)\.$/.exec(s))) return [{ kind: "drunkTo", n: Number(m[1]) }];
  // Big Score (the doubled pool, 2026-12-19): a raise for the encounter changes this turn's limit as one for the turn does.
  if ((m = /^Your spend limit is (\d+) (higher|lower) this (turn|encounter|case)\.$/.exec(s))) return [{ kind: "spendLimit", n: (m[2] === "higher" ? 1 : -1) * Number(m[1]) }];
  if ((m = /^Take (\d+) box(es)? off (?:the rival's meter|it)\.$/.exec(s))) return [{ kind: "meter", n: Number(m[1]) }];
  if ((m = /^Apply (.+?)( to all enemies)?\.$/.exec(s)) && !/equal to|for each/.test(s)) {
    const on = m[2] === undefined ? "target" : "all";
    const parts = m[1]!.split(/, | and /).map((p) => /^(\d+) (\w+)$/.exec(p));
    if (parts.some((p) => p === null || STATUS[p[2]!] === undefined)) return null;
    return parts.map((p) => ({ kind: "status", status: STATUS[p![2]!]!, n: Number(p![1]), on }));
  }
  // "Make it Hesitate and deal 24 damage": the number is the second half's.
  if ((m = /^Make (?:.+? Hesitate|it flee)(?:(?: and|,) (.+))?\.$/.exec(s))) return m[1] === undefined ? "none" : promises(`${m[1].charAt(0).toUpperCase()}${m[1].slice(1)}.`);
  // What a card does if you still hold it, and that it will not keep: read as Incoming, below. What it puts on a page you owe on.
  if (/^Still in your hand when your turn ends: |^Gone when your turn ends\.$/.test(s)) return "none";
  if (/^Owe \d+\.$|^The others swing at him, not at you\.$|^Captain Royce holds back one blow this turn\.$/.test(s)) return "none";
  // Sentences with no number to keep, or whose number is a rule ("equal to", "for each"), a choice or a later turn.
  if (/equal to|for each|^Double |^Exhaust up to|^Put |^Shake off your |^Take (?:all of the target's|every enemy's) Grit|^Exhaust any number|^You may |^The next card|^Every card you play this turn has Both|^Cards you draw this turn are Paired|^The cards left in your hand stay|^Never misses|^No card in your hand misses|^The target bleeds at once|^This goes (?:back to your hand|on top of your draw pile)|^(?:Next|Each of your next \d+) turns?|^The cards you spent last turn come back| comes? back to your hand, Paired|^Every symbol in your hand is wild|^Your Block stays next turn|^Has Both\.$|^Pocket\.$|^Exhaust\.$|^Once a turn\.$|^Spent:|^At |^Whenever |^When |^Start each |^Get a Hunch|^Every card in your hand is Paired|^Draw (?:cards )?until |^Add a |^Its attack lands |^Empty any number of circles |^They fill\.$|^The (?:next|last|next of \d+) waves?(?:, the last of the case,)? comes (?:in|back) now(?:; then .+)?\.$|^The .+ (?:is|are) yours\.$|^Every enemy about to do something else attacks you| next turn counts? twice\.$/.test(s)) return "none";
  // Come On In: whom it hits is whoever came in with it.
  if (/^Deal \d+ damage to each of them\.$/.test(s)) return "none";
  return null;
}

/** Words that say one number for several foes ("Deal 8 to 12 damage.", core `leastToMost`), read as the least of them: aimed at one, a card says that one's, and `checkPlay` holds it to what comes. */
const leastOf = (text: string): string => text.replace(/(\d+) to \d+/g, "$1");

/** The text's promises for this play: a "Paired:" sentence applies only to a Paired card, an "instead" one replaces the one before it, and an "If" sentence's kinds go unchecked. */
export function promisesOf(game: Game, card: HandCardView): { expects: Expect[]; unchecked: Set<string>; unread: string[] } {
  const expects: Expect[][] = [];
  const unchecked = new Set<string>();
  const unread: string[] = [];
  let sentences = card.text.split(/(?<=\.) /);
  // A Habit's passives close its text (before "Exhaust."): what it does in play, not what playing it does.
  const def = game.content.cards[card.card]!;
  if (def.type === "habit") {
    const passives = passivesText({ game, combat: null }, (card.upgraded ? def.upgraded : def.base).passives).split(/(?<=\.) /).filter((x) => x !== "").length;
    const end = sentences[sentences.length - 1] === "Exhaust." ? sentences.length - 1 : sentences.length;
    sentences = [...sentences.slice(0, end - passives), ...sentences.slice(end)];
  }
  for (const sentence of sentences) {
    const paired = /^Paired: (.*)$/.exec(sentence);
    const cond = /^(?:If|Unless) [^,]+, (.*)$/.exec(sentence) ?? /^Otherwise, (.*)$/.exec(sentence);
    const body = paired?.[1] ?? cond?.[1] ?? sentence;
    const p = promises(body.charAt(0).toUpperCase() + body.slice(1));
    // "Double your Grit." and "Double the target's Bleeding." (2026-12-06): a rule, so the card's status numbers are not
    // all shown and its statuses go unchecked.
    // Rumor Mill puts the same statuses on others too, so what lands is more than what it applies to the target.
    if (/^Double |^Put the target's /.test(body)) unchecked.add("status");
    // How many it takes to show the symbols is not known, so the card's draws are not all shown.
    if (/^Draw (?:cards )?until /.test(body)) unchecked.add("draw");
    if (/ to each of them\.$/.test(body)) unchecked.add("hit");
    if (p === null) {
      unread.push(sentence);
      continue;
    }
    if (p === "none") continue;
    if (cond !== null) {
      for (const e of p) unchecked.add(e.kind);
      continue;
    }
    if (paired === null) expects.push(p);
    else if (card.paired && / instead\.$/.test(sentence)) expects[expects.length - 1] = p;
    else if (card.paired) expects.push(p);
  }
  return { expects: expects.flat(), unchecked, unread };
}

/**
 * Whether a hit of `amount` is what a shown `n` lands as (rule 65, one
 * rounding): the very number (shown as it lands on every target you could
 * choose), or some base that gives `n` with your statuses and none on the
 * target, and `amount` with yours and the target's, all as the hit lands.
 */
function lands(n: number, amount: number, you: Statuses, target: Statuses): boolean {
  if (amount === n) return true;
  for (let w = 0; w <= 4 * n + 8; w++) if (computeHit(w, you, noStatuses(), true) === n && computeHit(w, you, target, true) === amount) return true;
  return false;
}

/**
 * Plays the card on a copy with the tagged game, answering each choice at random, and returns the events, the
 * operations started, and for each of those whether the hand could know the state it started in (text/hand.ts): not
 * after the play first waited for a choice, nor after it met unseen cards (a draw from the unseen pile, a shuffle), so
 * a part there prints as its rule.
 */
function playTagged(on: Instrumented, state: GameState, uid: CardUid, target: EnemyUid | null, r: Rand): { events: Tagged[]; started: (Started & { known: boolean })[]; after: GameState } {
  const s = cloneState(state);
  const es = encSim({ game: on.game, state: s, log: on.log });
  on.take();
  on.started();
  playCard(es, uid, target);
  const beforeChoice = on.started();
  const waited = es.enc.pending !== null;
  for (let k = 0; k < 30 && es.enc.pending !== null && es.enc.outcome === null; k++) {
    if (es.enc.pending.choice.choice === "scryPlace") {
      const options = scryMenu(es.enc);
      placeScried(es, options[r.below(options.length)]!);
    } else {
      const options = answersToTry(es);
      const a = options[r.below(options.length)]!;
      if (a.t === "chooseCard") chooseCard(es, a.card);
      else doneChoosing(es);
    }
  }
  const events = on.take();
  const unseen = events.findIndex((t) => (t.e.e === "cardMoved" && t.e.from === "unseen") || t.e.e === "shuffled");
  const known = (x: Started, firstStop: boolean) => firstStop && (unseen === -1 || x.seq <= unseen);
  const started = [...beforeChoice.map((x) => ({ ...x, known: known(x, true) })), ...on.started().map((x) => ({ ...x, known: known(x, !waited) }))];
  return { events, started, after: s };
}

const once = new WeakMap<Instrumented, Instrumented>();
/** The same game with nothing landing twice. */
function onceOf(on: Instrumented): Instrumented {
  const { landsTwice: _twice, ...dealRules } = on.game.content.dealRules ?? {};
  if (!once.has(on)) once.set(on, instrument({ ...on.game, content: { ...on.game.content, dealRules } }));
  return once.get(on)!;
}

export function checkPlay(on: Instrumented, seen: Observation, card: HandCardView, play: LegalAction, state: GameState, r: Rand): string[] {
  if (play.action.t !== "play") return [];
  const { game } = on;
  // Of a card that does it all twice (Old Tuesday's telling, `HandCardView.twice`) the words say the one time, so one is played.
  if (card.twice !== undefined) {
    const { twice: _twice, ...single } = card;
    return checkPlay(onceOf(on), seen, single, play, state, r);
  }
  // Double Shift said that this card happens twice; the card says what it does once.
  if (state.screen.screen === "encounter" && state.screen.enc.turnState.nextPlayTwice === true) return [];
  const target = play.action.target;
  // Aimed at him, the card reads what it does to him where that is not its text (core `HandCardView.against`).
  const said = card.against?.find((a) => a.target === target)?.text ?? card.text;
  const { expects: all, unchecked } = promisesOf(game, { ...card, text: said });
  // With nobody in the room an aimed card is played for what it gives you (core `playsAlone`): its blow is for nobody.
  const alone = target === null && seen.screen.view === "encounter" && seen.screen.enemies.length === 0;
  const expects = alone ? all.filter((x) => !(x.kind === "hit" && !x.all) && !(x.kind === "status" && x.on === "target")) : all;
  const { events, started, after } = playTagged(on, state, card.uid, target, r);
  const def = game.content.cards[card.card]!;
  const printed = new Set<Op>(def.type === "junk" ? [] : opsIn((card.upgraded ? def.upgraded : def.base).effect));
  // A play that ends the encounter stops there (rule 39): what its later parts promised never happens.
  if (after.screen.screen !== "encounter" || after.screen.enc.outcome !== null) return [];
  // The card's own events: its operations', and those outside any operation (its start, its end, a choice answered).
  const mine = events.filter((t) => t.by === null || (t.by.src === "card" && t.by.card === card.uid));
  const bad: string[] = [];
  const say = (what: string) => bad.push(`${card.name}${card.upgraded ? "+" : ""} "${said}" (paired ${card.paired}, target ${target ?? "-"}): ${what}`);
  const of = <K extends GameEvent["e"]>(e: K) => mine.filter((t): t is Tagged & { e: Extract<GameEvent, { e: K }> } => t.e.e === e);
  const kinds = new Set(expects.map((x) => x.kind));
  for (const kind of kinds) {
    if (unchecked.has(kind)) continue;
    const want = expects.filter((x) => x.kind === kind);
    const total = want.reduce((n, x) => n + (x.kind === "hit" ? 0 : x.n), 0);
    switch (kind) {
      case "hit": {
        const hits = of("hit").filter((t) => t.e.target.unit === "enemy");
        const aimed = want.flatMap((x) => (x.kind === "hit" && !x.all ? x.ns.map((n) => ({ n, listed: x.listed })) : []));
        // A hit on a man with somebody in front of him lands on that one, as his plate says (EnemyView `coveredBy`), until the card itself Shakes him.
        const front = seen.screen.view === "encounter" ? seen.screen.enemies.find((e) => e.uid === target)?.coveredBy : undefined;
        // Its number then meets that one's statuses.
        const met = (t: Tagged & { e: Extract<GameEvent, { e: "hit" }> }): Statuses | null | undefined =>
          front != null && t.e.target.unit === "enemy" && t.e.target.uid === front && seen.screen.view === "encounter" ? seen.screen.enemies.find((e) => e.uid === front)?.statuses : t.at?.target;
        const shows = (n: number, t: Tagged & { e: Extract<GameEvent, { e: "hit" }> }, listed: boolean) => (listed ? t.e.amount === n : lands(n, t.e.amount, t.at?.you ?? noStatuses(), met(t) ?? noStatuses()));
        // Under Drunk and Disorderly a card that will miss is aimed at him and hits everybody, as it says.
        const sweeps = card.miss === "sweeps";
        const onTarget = hits.filter((t) => !sweeps && t.e.target.unit === "enemy" && (t.e.target.uid === target || t.e.target.uid === front));
        // The target may fall to anything on the way, a trigger included (Con Artist on Sucker Punch's own Exposed).
        const fell = events.some((t) => t.e.e === "defeated" && (t.e.enemy === target || t.e.enemy === front));
        if (onTarget.length !== aimed.length && !(fell && onTarget.length < aimed.length)) say(`${onTarget.length} hits on the target, shown ${aimed.length}`);
        onTarget.forEach((t, i) => {
          const a = aimed[i];
          if (a !== undefined && !shows(a.n, t, a.listed)) say(`hit ${i + 1} landed ${t.e.amount}, shown ${a.n}`);
        });
        // Each part that hits everybody by its own hits, in the order the card says them: the second may land otherwise
        // than the first (Knock Heads, Paired, on Soldier Dace).
        const spreads = want.flatMap((x) => (x.kind === "hit" && x.all ? [x] : []));
        const unlisted = spreads.filter((x) => !x.listed).length;
        const free = hits.length - spreads.reduce((n, x) => n + (x.listed ? x.ns.length : 0), 0);
        if (spreads.length > 0 && (unlisted === 0 ? free !== 0 : free < 0)) say(`${hits.length} hits on all enemies, shown ${hits.length - free}`);
        // Where the first of them empties the room and the next men come in, they are not as many for each part: a part is over
        // when it comes round to somebody it has hit, or when the hit is the next part's.
        const parts = spreads.length > 1 && unlisted === spreads.length ? spreads.flatMap((x) => x.ns) : null;
        if (parts !== null) {
          let [k, met] = [0, new Set<number>()];
          for (const t of hits) {
            const uid = t.e.target.unit === "enemy" ? (t.e.target.uid as number) : -1;
            if (met.has(uid) || (!shows(parts[k]!, t, false) && parts[k + 1] !== undefined && shows(parts[k + 1]!, t, false))) [k, met] = [Math.min(k + 1, parts.length - 1), new Set()];
            met.add(uid);
            if (!shows(parts[k]!, t, false)) say(`a hit on all enemies landed ${t.e.amount}, shown ${parts[k]}`);
          }
        }
        let at = 0;
        for (const spread of parts === null ? spreads : []) {
          const its = hits.slice(at, (at += spread.listed ? spread.ns.length : Math.ceil(Math.max(0, free) / unlisted)));
          its.forEach((t, i) => {
            const n = spread.listed ? spread.ns[i] : spread.ns[0];
            if (n !== undefined && !shows(n, t, spread.listed)) say(`a hit on all enemies landed ${t.e.amount}, shown ${n}`);
          });
        }
        break;
      }
      case "block": {
        // Where your Block covers somebody else, what the card says lands on him, from you (Walk Tuesday Home, The Other Mr. Sloane,
        // 2026-12-24); what comes back to you from him is no card's.
        const got = of("block").filter((t) => t.e.delta > 0 && (t.e.from ?? t.e.unit).unit === "player").reduce((n, t) => n + t.e.delta, 0);
        if (got !== total) say(`gained ${got} Block, shown ${total}`);
        break;
      }
      case "heal": {
        const got = of("hp").filter((t) => t.e.unit.unit === "player" && t.e.delta > 0).reduce((n, t) => n + t.e.delta, 0);
        // It stops at your full health.
        if (got !== total && !(got < total && after.run.hp === after.run.maxHp)) say(`healed ${got}, shown ${total}`);
        break;
      }
      case "energy": {
        const got = of("energy").filter((t) => t.e.delta > 0).reduce((n, t) => n + t.e.delta, 0);
        if (got !== total) say(`gained ${got} energy, shown ${total}`);
        break;
      }
      case "gold": {
        const got = of("gold").filter((t) => t.op !== null && t.e.delta > 0).reduce((n, t) => n + t.e.delta, 0);
        if (got !== total) say(`gained ${got} gold, shown ${total}`);
        break;
      }
      case "draw": {
        const drawn = of("cardMoved").filter((t) => t.e.to === "hand" && (t.e.from === "window" || t.e.from === "unseen")).length;
        // Rule 20: a draw ends when the draw pile and the discard pile are both empty.
        const reach = started.find((x) => x.op.op === "draw" && x.by.src === "card" && x.by.card === card.uid)?.at.drawable ?? total;
        if (drawn !== total && !of("handFull").length && drawn !== Math.min(total, reach)) say(`drew ${drawn}, shown ${total}`);
        break;
      }
      case "scry": {
        // The card's own scries: the one a static adds after a Drink card's play (form F6) is the relic's to say.
        const scries = started.filter((x) => x.op.op === "scry" && x.by.src === "card" && x.by.card === card.uid && printed.has(x.op));
        const revealed = of("cardMoved").filter((t) => t.e.to === "revealed" && t.op !== null && printed.has(t.op)).length;
        // Rule 90: a scry reveals the unseen cards and then, shuffled in, the discard pile's, as many as it holds as it starts.
        // Each scry of the card on its own (the doubled pool's Second Look makes two, three upgraded: 2026-12-19). A scry
        // the hand could not know printed as its rule: a bonus with a condition (F1) is read as it begins, so it comes
        // on top of the number shown (Crime Scene's Put may take the Paired cards Shiner reads, or leave them).
        const bonus = (i: number): number => (scries[i] === undefined || scries[i]!.known ? 0 : scries[i]!.at.scryWhen);
        const reach = want.reduce((n, x, i) => n + Math.min((x.kind === "hit" ? 0 : x.n) + bonus(i), scries[i]?.at.revealable ?? Infinity), 0);
        const unshown = scries.reduce((n, _x, i) => n + bonus(i), 0);
        if (revealed !== reach) say(`revealed ${revealed}, shown scry ${total}${unshown > 0 ? ` and ${unshown} a condition adds` : ""}`);
        break;
      }
      case "fill": {
        // Rule 28: a wild no open step takes is held for a later one, and symbols held before are placed as a beat the
        // Fill opens; the held count's change keeps the Fill's own wilds apart from them. What the case has no use for
        // goes on the optional step (rule 42: the Croupier's wheel, with only his Defeat left open).
        const placed =
          of("placed").filter((t) => t.op !== null && !(t.op.op === "fill" && t.op.on === "optional")).reduce((n, t) => n + t.e.n, 0) + of("held").reduce((n, t) => n + t.e.added, 0);
        if (placed !== total) say(`placed ${placed}, shown Fill ${total}`);
        break;
      }
      case "fillOptional": {
        const placed = of("placed").filter((t) => t.e.optional && t.op?.op === "fill" && t.op.on === "optional").reduce((n, t) => n + t.e.n, 0);
        if (placed !== total) say(`placed ${placed} on the optional step, shown Fill ${total}`);
        break;
      }
      case "drunk": {
        const got = of("drunk").reduce((n, t) => n + t.e.delta, 0);
        // Rule 81: nothing takes Drunk above the cap, so a drink at 9 drinks 1 (Act 2's Bootleggers pour random encounters there).
        const capped = of("drunk").some((t) => t.e.after === game.content.tuning.drunkCap);
        if (got !== total && !(capped && got < total)) say(`Drunk changed by ${got}, shown Drink ${total}`);
        break;
      }
      case "spendLimit": {
        const got = of("spendLimit").reduce((n, t) => n + t.e.delta, 0);
        if (got !== total) say(`spend limit changed by ${got}, shown ${total}`);
        break;
      }
      case "places": {
        for (const x of want) {
          if (x.kind !== "places" || seen.screen.view !== "encounter") continue;
          const own = events.filter((t) => t.op?.op === "changePlaces").map((t) => t.e);
          const energy = own.flatMap((e) => (e.e === "energy" ? [e.after] : [])).at(-1) ?? seen.screen.energy;
          const limit = own.reduce((n, e) => n + (e.e === "spendLimit" ? e.delta : 0), seen.screen.spendLimit);
          if (energy !== x.n || limit !== x.limit) say(`energy ${energy} and a spend limit of ${limit}, shown ${x.n} and ${x.limit}`);
        }
        break;
      }
      case "status": {
        for (const x of want) {
          if (x.kind !== "status") continue;
          const changes = of("status").filter((t) => t.e.status === x.status && t.e.delta > 0);
          const on = changes.filter((t) => (x.on === "you" ? t.e.unit.unit === "player" : x.on === "target" ? t.e.unit.unit === "enemy" && t.e.unit.uid === target : t.e.unit.unit === "enemy"));
          // The target is one of all enemies, so it takes a sentence's for all enemies too (the doubled pool's Shell Game,
          // Paired: "Apply 3 Bleeding. Paired: apply 3 Bleeding to all enemies.").
          const shown = x.on === "target" ? want.reduce((n, y) => n + (y.kind === "status" && y.status === x.status && (y.on === "target" || y.on === "all") ? y.n : 0), 0) : x.n;
          if (x.on !== "all" && on.reduce((n, t) => n + t.e.delta, 0) !== shown && !events.some((t) => t.e.e === "defeated" && t.e.enemy === target)) say(`${x.status} +${on.reduce((n, t) => n + t.e.delta, 0)}, shown ${shown}`);
          if (x.on === "all") for (const t of on) if (t.e.delta !== x.n) say(`${x.status} +${t.e.delta} on an enemy, shown ${x.n}`);
        }
        break;
      }
      case "miss": {
        const hits = of("hit").length;
        if (hits > 0) say(`shown to miss and landed ${hits} hits`);
        break;
      }
      case "drunkTo":
      case "meter":
        break;
    }
  }
  return bad;
}

// ---------------------------------------------------------------------------
// 2. Intents and Incoming

/**
 * What an actor's shown intent promised against what its act did, part by
 * part (ui-v2 D1 to D5, A4 2026-12-04): every number an intent carries is the
 * number that lands. Hits in order, each its own number; Block, statuses on
 * you and on itself, arrivals by type, those who flee, Junk, Drunk poured and
 * boxes advanced, each summed. Rule 155: an intent with nothing set, or no
 * intent, did nothing, and its numbers are all 0.
 */
function intentLanded(who: string, intent: IntentView | null, by: readonly Tagged[], self: EnemyUid | null): string[] {
  if (intent === null || intent.hesitate) {
    // One who goes by his own reaction as a step fills at the end of your turn (the Guest from Below) has made no move.
    const did = by.filter((t) => !(t.e.e === "defeated" && t.e.enemy === self && t.e.how === "fled"));
    return did.length === 0 ? [] : [`${who} showed no action and did ${did.map((t) => t.e.e).join(", ")}`];
  }
  const bad: string[] = [];
  const parts = intent.parts;
  const zeroes = parts.every((p) => (p.part === "hit" ? p.hits === 0 && p.perHit === 0 : p.part === "block" ? p.amount === 0 : p.part === "status" ? p.stacks === 0 : p.part === "arrives" ? p.arrivals.every((a) => a.count === 0) : p.part === "flees" ? p.count === 0 : p.part === "drinks" || p.part === "advance" ? p.n === 0 : true));
  if (intent.nothing !== null) {
    // One that falls before it acts may go by its own reaction (Act 3's Guest from Below flees as a step fills at the end
    // of your turn, rule 140): its going is the falling, not its intent, and so is what its going settles inside that
    // operation: the last one's going clears the room, and the next wave comes in (rules 180 to 182).
    const going = intent.nothing === "falls" ? by.find((t) => t.e.e === "defeated" && t.e.enemy === self)?.op ?? null : null;
    const did = intent.nothing === "falls" ? by.filter((t) => t.e.e !== "defeated" && (going === null || t.op !== going)) : by;
    if (did.length > 0) bad.push(`${who} showed "${intent.text}" doing nothing (${intent.nothing}) and did ${did.map((t) => t.e.e).join(", ")}`);
    if (!zeroes) bad.push(`${who} showed "${intent.text}" doing nothing with numbers ${JSON.stringify(parts)}`);
    return bad;
  }
  const say = (what: string, shown: unknown, landed: unknown) => {
    if (JSON.stringify(shown) !== JSON.stringify(landed)) bad.push(`${who} showed "${intent.text}": ${what} ${JSON.stringify(shown)}, landed ${JSON.stringify(landed)}`);
  };
  const of = (op: string) => by.filter((t) => t.op?.op === op);
  const sum = (ns: readonly number[]) => ns.reduce((a, b) => a + b, 0);
  const shownHits = parts.flatMap((p) => (p.part === "hit" ? Array<number>(p.hits).fill(p.perHit) : []));
  const landedHits = by.filter((t) => t.e.e === "hit" && t.e.target.unit === "player" && (t.op?.op === "attack" || t.op?.op === "damage" || t.op?.op === "playsYours")).map((t) => (t.e as Extract<GameEvent, { e: "hit" }>).amount);
  say("hits", shownHits, landedHits);
  // Rule 47's "by then": your Exposed as each hit's operation started.
  for (const p of parts) if (p.part === "hit") for (const b of p.byThen) if (b.on === "you") {
    const at = by.find((t) => t.e.e === "hit" && t.at !== null)?.at;
    if (at !== undefined && at !== null && at.you[b.status] !== b.stacks) bad.push(`${who} showed your ${b.status} ${b.stacks} by then, and it was ${at.you[b.status]}`);
  }
  // Block to itself, and Block to another: the enemy on its left, or the one it names (the Divers' Mayor Hale, 4d item 5).
  const blocks = (to: "self" | "other") => sum([...of("gainBlock"), ...of("playsYours")].flatMap((t) => (t.e.e === "block" && t.e.unit.unit === "enemy" && t.e.delta > 0 && (t.e.unit.uid === self) === (to === "self") ? [t.e.delta] : [])));
  // Block to all of them is what each gets, the one acting among them (Arne Skog's Stacks the Ice).
  const others = new Set(of("gainBlock").flatMap((t) => (t.e.e === "block" && t.e.unit.unit === "enemy" && t.e.unit.uid !== self ? [t.e.unit.uid] : []))).size;
  for (const to of ["self", "other"] as const) say(`Block to ${to}`, sum(parts.flatMap((p) => (p.part !== "block" ? [] : p.to === "all" || p.to === "named" ? [p.amount * (to === "self" ? (p.to === "all" ? 1 : 0) : others)] : (p.to === "self") === (to === "self") ? [p.amount] : []))), blocks(to));
  for (const on of ["you", "self"] as const) for (const status of ["grit", "exposed", "shaken", "bleeding"] as const) {
    // "Every enemy" includes the one acting (Act 2's Picket Captain's Rally, the first such intent the content's cases hold).
    const shown = sum(parts.flatMap((p) => (p.part === "status" && (p.on === on || (on === "self" && self !== null && p.on === "enemies")) && p.status === status ? [p.stacks] : [])));
    const landed = sum(of("applyStatus").flatMap((t) => (t.e.e === "status" && t.e.status === status && (on === "you" ? t.e.unit.unit === "player" : t.e.unit.unit === "enemy" && t.e.unit.uid === self) ? [t.e.delta] : [])));
    say(`${status} on ${on}`, shown, landed);
  }
  const arrivals = (list: readonly string[]) => [...list].sort().join(",");
  say("arrivals", arrivals(parts.flatMap((p) => (p.part === "arrives" ? p.arrivals.flatMap((a) => Array<string>(a.count).fill(a.enemy)) : []))), arrivals(of("summon").flatMap((t) => (t.e.e === "arrived" ? [t.e.def] : []))));
  say("flees", sum(parts.flatMap((p) => (p.part === "flees" ? [p.count] : []))), of("flee").filter((t) => t.e.e === "defeated").length);
  say("Junk", parts.filter((p) => p.part === "junk").length, of("addJunk").filter((t) => t.e.e === "cardGained").length);
  say("drinks", sum(parts.flatMap((p) => (p.part === "drinks" ? [p.n] : []))), sum(of("addDrunk").flatMap((t) => (t.e.e === "drunk" ? [t.e.delta] : []))));
  say("advance", sum(parts.flatMap((p) => (p.part === "advance" ? [p.n] : []))), sum(of("advance").flatMap((t) => (t.e.e === "meter" ? [t.e.delta] : []))));
  return bad;
}

export function checkEnemyTurn(on: Instrumented, state: GameState): { checked: boolean; bad: string[] } {
  const { game } = on;
  const v = screen(game, state);
  const s = cloneState(state);
  const es = encSim({ game, state: s, log: on.log });
  on.take();
  const unseenBefore = es.enc.piles.unseen.length;
  endTurnThroughEnemyTurn(es, "");
  const events = on.take();
  // Out of scope for the screen's promise: you fall (the forecast counts every hit), or ending the turn met unseen cards.
  if (s.run.hp <= 0 || es.enc.piles.unseen.length < unseenBefore - events.filter((t) => t.e.e === "cardMoved" && t.e.from === "unseen").length) return { checked: false, bad: [] };
  if (events.some((t) => t.e.e === "cardMoved" && t.e.from === "unseen") || events.some((t) => t.e.e === "shuffled")) return { checked: false, bad: [] };
  // What you find out only by ending the turn changes what they do (Knock Three Times), and the page says so.
  if (v.incoming.unknown.some((u) => u.why === "foundOut")) return { checked: false, bad: [] };
  const bad: string[] = [];
  const where = `${v.case.id} turn ${v.turn}`;
  const isHit = (t: Tagged): t is Tagged & { e: Extract<GameEvent, { e: "hit" }> } => t.e.e === "hit" && t.e.target.unit === "player";
  const acting = events.filter((t) => t.by !== null && (t.by.src === "enemy" || t.by.src === "scene"));
  // What goes off in your hand as the turn ends comes before anybody acts (core engine/held.ts).
  const fromHand = events.filter((t) => t.by?.src === "card").filter(isHit);
  const shownInHand = (v.incoming.fromHand ?? []).map((x) => [x.card as number, x.total]);
  if (JSON.stringify(shownInHand) !== JSON.stringify(fromHand.map((t) => [t.by?.src === "card" ? (t.by.card as number) : 0, t.e.amount]))) bad.push(`${where}: from your hand ${JSON.stringify(shownInHand)}, landed ${fromHand.map((t) => t.e.amount).join("+")}`);
  const hits = [...fromHand, ...acting.filter(isHit)];
  const total = hits.reduce((n, t) => n + t.e.amount, 0);
  // What a room's rule took of a hit before it was felt is not past your Block: it went for money (Dips on the Trolley).
  const pastOf = (t: (typeof hits)[number]): number => t.e.amount - (t.e.taken ?? 0) - t.e.absorbed;
  const past = hits.reduce((n, t) => n + pastOf(t), 0);
  // The purse itself, not what a hit says of it: whatever leaves it while somebody has at you.
  const purse = events.filter((t) => t.by !== null && ["card", "enemy", "scene"].includes(t.by.src)).reduce((n, t) => n + (t.e.e === "gold" && t.e.delta < 0 ? -t.e.delta : 0), 0);
  if (!(v.intentsHidden && v.enemies.length > 0)) {
    if (v.incoming.total !== total) bad.push(`${where}: Incoming ${v.incoming.total}, landed ${total}`);
    if (v.incoming.afterBlock !== past) bad.push(`${where}: Incoming after Block ${v.incoming.afterBlock}, got past Block ${past}`);
    if ((v.incoming.gold ?? 0) !== purse) bad.push(`${where}: Incoming takes $${v.incoming.gold ?? 0}, and $${purse} went`);
  }
  for (const e of v.enemies) {
    const by = acting.filter((t) => t.by?.src === "enemy" && t.by.enemy === e.uid);
    if (v.intentsHidden) {
      if (e.intent !== null) bad.push(`${where}: ${e.name} ${e.uid} shows an intent under Smoked Glasses`);
      continue;
    }
    if (e.justIn) {
      // Rule 54: one just in sits this enemy turn out, and its intent is its move in the turn after (just-in.test.ts).
      const did = by.filter((t) => t.e.e !== "defeated");
      if (did.length > 0) bad.push(`${where}: ${e.name} ${e.uid} is just in and did ${did.map((t) => t.e.e).join(", ")}`);
      continue;
    }
    bad.push(...intentLanded(`${where}: ${e.name} ${e.uid}`, e.intent, by, e.uid));
  }
  // Under Smoked Glasses the Scene's move is what is known: whatever a foe does unseen changes the room it then acts in.
  if (!v.intentsHidden || !acting.some((t) => t.by?.src === "enemy")) bad.push(...intentLanded(`${where}: the Scene`, v.scene.intent, acting.filter((t) => t.by?.src === "scene"), null));
  // Rule 154 by source: each actor's hits, and what of them got past your Block.
  if (!(v.intentsHidden && v.enemies.length > 0)) {
    const landed = new Map<number | null, { total: number; afterBlock: number }>();
    for (const t of acting.filter(isHit)) {
      const who = t.by?.src === "enemy" ? (t.by.enemy as number) : null;
      const x = landed.get(who) ?? { total: 0, afterBlock: 0 };
      landed.set(who, { total: x.total + t.e.amount, afterBlock: x.afterBlock + pastOf(t) });
    }
    const shown = v.incoming.bySource.map((x) => [x.actor as number | null, x.total, x.afterBlock]);
    const real = [...landed].map(([who, x]) => [who, x.total, x.afterBlock]);
    if (JSON.stringify(shown) !== JSON.stringify(real)) bad.push(`${where}: Incoming by source ${JSON.stringify(shown)}, landed ${JSON.stringify(real)}`);
  }
  return { checked: true, bad };
}

/**
 * What a fight's own rule, printed over it, takes from a card: Ten Cards draws and looks at nothing, and the Professor,
 * behind his boys, takes half. An attack's words have his half in them (text/hand.ts); these three are no attacks.
 */
export const FIGHT_TAKES: Readonly<Record<string, RegExp>> = { ten_cards: /: (?:drew|revealed) 0, /, the_school_on_cable_street: /^(?:Mop the Floor|Everybody Gets Theirs|Firewater)\+ .* landed / };

// ---------------------------------------------------------------------------
// 3. The end of a turn with cards spent

const flat = (blocks: readonly LogEntry[], out: GameEvent[] = []): GameEvent[] => {
  for (const x of blocks) {
    if ("block" in x) flat(x.children, out);
    else out.push(x);
  }
  return out;
};
/** What comes of the steps that fill among these. */
const ofSteps = (blocks: readonly LogEntry[]): GameEvent[] => blocks.flatMap((x) => (!("block" in x) ? [] : x.block === "caseStep" ? flat(x.children) : ofSteps(x.children)));

/** The action taken; null where it closes the last act's boss case, which only a run that came that far can end on. */
export function stepped(game: Game, state: GameState, did: LegalAction): { readonly state: GameState; readonly events: readonly EventBlock[] } | null {
  try {
    const res = step(game, state, did.action);
    if (!res.ok) throw new Error(`rejected ${did.key}`);
    return res;
  } catch (e) {
    if (e instanceof Error && e.message.includes("is the last act")) return null;
    throw e;
  }
}

/**
 * What the page says ending the turn with this spend does, before he ends it (core's endTurnPlan), against the real
 * step: the health lost by his next turn, each foe's as that turn begins, what his purse pays, the rival's meter, the
 * cards that stay, and whether the case closes or he falls.
 */
export function checkEnd({ game }: Instrumented, state: GameState, end: LegalAction): { checked: boolean; bad: string[] } {
  if (end.action.t !== "endTurn" || state.screen.screen !== "encounter") return { checked: false, bad: [] };
  const plan = endTurnPlan(game, state, end.action.payload);
  const bad: string[] = [];
  const say = (what: string) => bad.push(`${end.key}: ${what}`);
  if (plan === null) return { checked: true, bad: [`${end.key}: a legal end of turn has no plan`] };
  // Something in it nobody can know: what is said is the known part, and says so.
  if (plan.unknown.length > 0) return { checked: false, bad: [] };
  const real = stepped(game, state, end);
  if (real === null) return { checked: false, bad: [] };
  const events = flat(real.events);
  const { enc } = state.screen;
  // Up to the draw of the next turn: what comes after it nobody knows yet, and it can close the case too (a Habit that hits
  // for each pair, or as each turn starts). A step that fills as the turn opens is told, with what your Habits make of it.
  const filled = new Set(ofSteps(real.events));
  const opens = events.findIndex((e) => e.e === "turnStarted");
  const draws = events.findIndex((e, i) => i > opens && (e.e === "energy" || (e.e === "shuffled" && e.from === "discard") || (e.e === "triggered" && !filled.has(e)) || (e.e === "cardMoved" && e.to === "hand")));
  const known = opens === -1 || draws === -1 ? events : events.slice(0, draws);
  const ended = known.find((e) => e.e === "encounterEnded");
  // A closed case can begin the next at once: the act's boss.
  const goesOn = ended === undefined;
  if (plan.falls !== (ended?.e === "encounterEnded" && ended.result === "loss")) say(`${plan.falls ? "says you fall" : "says you stand"}, and the case ${ended === undefined ? "goes on" : `ends in a ${ended.e === "encounterEnded" ? ended.result : ""}`}`);
  if (plan.falls) return { checked: true, bad };
  // What a Habit does as the turn starts comes after the draw, and is told where no draw changes it.
  const opened = events.some((e) => e.e === "encounterEnded" && e.result === "victory");
  if (goesOn && (plan.closes || (plan.closesThen === true && !opened))) say("says the case closes, and it goes on");
  // One who is taken in is out of the case, and nothing of it is closed.
  if (!plan.closes && plan.closesThen !== true && ended?.e === "encounterEnded" && ended.way !== "unpaid") say("says nothing of it, and the case closes");
  // What a won case mends is the close's, and the receipt says it.
  const close = known.findIndex((e) => e.e === "encounterEnded");
  const until = close === -1 ? known : known.slice(0, close);
  const lost = until.reduce((n, e) => n - (e.e === "hp" && e.unit.unit === "player" ? e.delta : 0), 0);
  if (plan.lost !== lost) say(`says ${plan.lost} health lost, and ${lost} went`);
  const paid = until.reduce((n, e) => n + (e.e === "hit" ? (e.gold ?? 0) : 0), 0);
  if ((plan.gold ?? 0) !== paid) say(`says $${plan.gold ?? 0} goes, and $${paid} went`);
  if (!goesOn) return { checked: true, bad };
  for (const e of enc.enemies) {
    const then = until.reduce((x, y) => {
      if (y.e === "hp" && y.unit.unit === "enemy" && y.unit.uid === e.uid) return { ...x, hp: y.after };
      if (y.e === "block" && y.unit.unit === "enemy" && y.unit.uid === e.uid) return { ...x, block: y.after };
      if (y.e === "defeated" && y.enemy === e.uid) return { hp: 0, block: 0 };
      if (y.e === "stoodUp" && y.enemy === e.uid) return { hp: y.hp, block: 0 };
      return x;
    }, { hp: e.hp, block: e.block });
    const said = plan.foes[e.uid];
    if (said === undefined || said.hp !== then.hp || said.block !== then.block) say(`says ${e.enemy} ${e.uid} has ${JSON.stringify(said)} then, and has ${JSON.stringify(then)}`);
  }
  const meter = until.reduce<number | null>((n, e) => (e.e === "meter" ? e.after : n), enc.progress.meter?.filled ?? null);
  if (plan.meter !== meter) say(`says the meter is at ${plan.meter}, and it is at ${meter}`);
  const enemyTurn = real.events.findIndex((b) => b.block === "enemyTurn");
  const hand = new Set(enc.piles.hand.map((h) => h.uid));
  for (const e of flat(enemyTurn === -1 ? real.events : real.events.slice(0, enemyTurn))) if (e.e === "cardMoved" && e.from !== e.to) e.to === "hand" ? hand.add(e.card) : hand.delete(e.card);
  const kept = [...hand].filter((u) => enc.piles.hand.some((h) => h.uid === u));
  if (JSON.stringify([...plan.kept].sort()) !== JSON.stringify([...kept].sort())) say(`says ${JSON.stringify(plan.kept)} stay in hand, and ${JSON.stringify(kept)} did`);
  return { checked: true, bad };
}

// ---------------------------------------------------------------------------
// 4. What a step gives as it fills

/** Each open step filled now, and the optional one: what its tab says it does against what it did. */
export function checkFills(on: Instrumented, state: GameState): { checked: number; bad: string[] } {
  const { game } = on;
  const v = screen(game, state);
  const bad: string[] = [];
  let checked = 0;
  const open = [
    // One that is somebody's life fills when the case has seen to him, and not before.
    ...v.beats.flatMap((b) => b.steps).filter((s) => s.life === undefined).map((s) => ({ key: s.key, name: s.name, filled: s.filled, parts: s.onFillParts, optional: false })),
    ...(v.optional === null ? [] : [{ key: v.optional.key, name: v.optional.name, filled: v.optional.filled, parts: v.optional.rewardParts, optional: true }]),
  ].filter((s) => !s.filled && s.parts.length > 0);
  for (const s of open) {
    const es = encSim({ game, state: cloneState(state), log: on.log });
    on.take();
    fillStep(es, s.key, s.optional);
    const all = on.take();
    const events = all.filter((t) => t.by !== null && (t.by.src === "step" || t.by.src === "optional") && t.by.step === s.key);
    // The case over in the middle of it: what was still to come of it matters to nobody.
    if (es.enc.outcome !== null) continue;
    checked++;
    const say = (what: string, shown: unknown, did: unknown) => {
      if (JSON.stringify(shown) !== JSON.stringify(did)) bad.push(`${s.name} says it gives ${JSON.stringify(s.parts)}: ${what} ${JSON.stringify(shown)}, came to ${JSON.stringify(did)}`);
    };
    const sum = (ns: readonly number[]) => ns.reduce((a, b) => a + b, 0);
    const of = <K extends PartView["part"]>(part: K) => s.parts.filter((p): p is Extract<PartView, { part: K }> => p.part === part);
    // Whoever of them lies beaten goes for good with the rest, and is no figure on the board.
    const board = new Map(v.enemies.map((e) => [e.uid, e.enemy as string]));
    // One of them that a Habit of yours fells as the first runs (Mop the Floor) is gone all the same.
    const runs = new Set<string>(of("flees").map((p) => p.who));
    say("flees", sum(of("flees").map((p) => p.count)), all.filter((t) => t.e.e === "defeated" && board.has(t.e.enemy) && ((events.includes(t) && t.e.how === "fled") || (t.e.how === "killed" && runs.has(board.get(t.e.enemy)!)))).length);
    const comes = [...of("arrives"), ...of("call")].flatMap((p) => p.arrivals.flatMap((a) => Array<string>(a.count).fill(a.enemy)));
    // Those it calls may come before it does: it sends the last man here away, and an empty room brings them.
    const brings = (t: (typeof events)[number]) => t.op?.op === "summon" || t.op?.op === "call" || (t.op?.op === "flee" && of("call").length > 0);
    const came = (ts: typeof all) => ts.flatMap((t) => (t.e.e === "arrived" ? [t.e.def as string] : [])).sort();
    // Another step filled in the middle of it (the Gold Tooth, as its men run) has called the next in the line, and this one who stands behind them.
    const other = all.some((t) => t.e.e === "stepFilled" && t.e.step !== s.key);
    say("arrivals", comes.sort(), other && of("call").length > 0 && comes.every((x) => came(all).includes(x)) ? comes : came(events.filter(brings)));
    const heal = events.reduce((n, t) => n + (t.e.e === "hp" && t.e.unit.unit === "player" && t.e.delta > 0 ? t.e.delta : 0), 0);
    // It stops at your full health.
    if (es.run.hp < es.run.maxHp) say("heals", sum(of("heal").map((p) => p.amount)), heal);
    say("damage", sum(of("hit").map((p) => p.hits * p.perHit)), sum(events.flatMap((t) => (t.e.e === "hit" && t.e.target.unit === "player" ? [t.e.amount] : []))));
    say("Block", sum(of("block").map((p) => p.amount)), sum(events.flatMap((t) => (t.e.e === "block" && t.e.delta > 0 && t.e.from === undefined ? [t.e.delta] : []))));
    say("flags", of("flag").map((p) => p.flag as string).filter((f) => !state.run.flags.includes(f as never)).sort(), events.flatMap((t) => (t.e.e === "flag" ? [t.e.flag as string] : [])).sort());
    for (const p of of("status")) {
      const got = events.filter((t) => t.e.e === "status" && t.e.status === p.status && (p.on === "you" ? t.e.unit.unit === "player" : t.e.unit.unit === "enemy")).map((t) => (t.e.e === "status" ? t.e.delta : 0));
      if (got.some((n) => n !== p.stacks)) say(`${p.status} on ${p.on}`, p.stacks, got);
    }
    const gold = of("reward").flatMap((p) => (p.grant.grant === "gold" ? [p.grant.amount] : []));
    if (gold.length > 0) say("gold", sum(gold), sum(events.flatMap((t) => (t.e.e === "gold" ? [t.e.delta] : []))));
  }
  return { checked, bad };
}

// ---------------------------------------------------------------------------
// 5. What a scry leaves

/** Any answer to the scry that waits, not only those the menu lists: the window is what was left in it, front first, the rest is thrown away, and the next draw takes them in that order. */
export function checkScry({ game }: Instrumented, state: GameState, r: Rand): { checked: boolean; bad: string[] } {
  const v = screen(game, state);
  // Where the draw pile lies face up its top card shows whatever you did.
  if (v.pending?.choice !== "scryPlace" || game.content.cases[v.case.id]?.faceUp !== undefined) return { checked: false, bad: [] };
  const left = [...v.pending.window, ...v.pending.revealed].map((c) => c.uid);
  const window: CardUid[] = [];
  while (left.length > 0) {
    const [card] = left.splice(r.below(left.length), 1);
    if (r.chance(0.7)) window.push(card!);
  }
  const bad: string[] = [];
  const res = step(game, state, { t: "scryPlace", window });
  if (!res.ok) return { checked: true, bad: [`the answer ${window.join(",")} is refused`] };
  // Whatever the scry was part of may go on to draw or look again, or shuffle: the cards then come off the front in that order.
  const events = flat(res.events);
  const drawn = events.flatMap((e) => (e.e === "cardMoved" && e.from === "window" && e.to === "hand" ? [e.card] : []));
  const after = observe(game, res.state).screen;
  if (after.view !== "encounter" || events.some((e) => e.e === "shuffled" || (e.e === "cardMoved" && e.from === "window" && e.to !== "hand" && e.to !== "discard"))) return { checked: false, bad };
  const now = after.window.map((c) => c.uid);
  const more = events.flatMap((e) => (e.e === "cardMoved" && e.from === "unseen" && e.to === "window" ? [e.card] : []));
  const want = [...window.slice(drawn.length), ...more];
  if (JSON.stringify(drawn.slice(0, window.length)) !== JSON.stringify(window.slice(0, drawn.length))) bad.push(`left ${window.join(",")} on the pile, and drew ${drawn.join(",")}`);
  if (JSON.stringify(now) !== JSON.stringify(want)) bad.push(`left ${window.join(",")} on the pile, drew ${drawn.length}, and it shows ${now.join(",")}`);
  return { checked: true, bad };
}

/** What a state can be asked: its cards' numbers, the enemy turn with nothing spent, ends of turn with something spent, what its steps say they do as they fill, what a scry leaves. */
export const KINDS = ["plays", "turns", "ends", "fills", "scries"] as const;
export type Kind = (typeof KINDS)[number];

/** Every fault of the kind in this state, and how many promises were held to what came. */
export function ask(what: Kind, on: Instrumented, state: GameState, r: Rand): { readonly checked: number; readonly bad: readonly string[] } {
  const v = observe(on.game, state);
  if (v.screen.view !== "encounter") return { checked: 0, bad: [] };
  const one = (res: { checked: boolean; bad: string[] }) => ({ checked: res.checked ? 1 : 0, bad: res.bad });
  switch (what) {
    case "plays": {
      const { hand, case: at } = v.screen;
      const bad: string[] = [];
      let checked = 0;
      for (const l of v.legal) {
        const card = l.action.t === "play" ? hand.find((h) => l.action.t === "play" && h.uid === l.action.card) : undefined;
        // A favor is thrown from the rack beside the hand.
        if (card === undefined) continue;
        bad.push(...promisesOf(on.game, { ...card, text: leastOf(card.text) }).unread.map((u) => `unread: ${u}`));
        bad.push(...checkPlay(on, v, card, l, state, r).filter((b) => FIGHT_TAKES[at.id as string]?.test(b) !== true));
        checked++;
      }
      return { checked, bad };
    }
    case "turns":
      return one(checkEnemyTurn(on, state));
    case "ends": {
      const ends = v.legal.filter((l) => l.action.t === "endTurn");
      const all = Array.from({ length: Math.min(3, ends.length) }, () => one(checkEnd(on, state, ends[r.below(ends.length)]!)));
      return { checked: all.reduce((n, x) => n + x.checked, 0), bad: all.flatMap((x) => x.bad) };
    }
    case "fills":
      return checkFills(on, state);
    case "scries":
      return one(checkScry(on, state, r));
  }
}
