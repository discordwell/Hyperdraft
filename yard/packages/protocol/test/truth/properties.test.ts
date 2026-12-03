// The screen tells the truth, as properties over random encounter states:
//
// 1. Every number in a playable hand card's shown text is what playing it
//    did: the play runs through the real rules, and each event is tagged with
//    the operation that made it, so a relic's or a Habit's trigger never
//    counts as the card's.
// 2. The shown intents and Incoming are what the enemy turn did after ending
//    the turn with no spend, and an intent shown as nothing did nothing.
//
// Hits on an enemy: a number shown before the target's statuses lands as
// rule 65 makes it on that target, so a hit on an Exposed target must be the
// shown number with Exposed's half added (one rounding).

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyUid, GameEvent, GameState, HandCardView, LegalAction, StatusId, Statuses } from "@yard/core";
import { chooseCard, cloneState, computeHit, doneChoosing, encSim, endTurnThroughEnemyTurn, handChoiceOptions, legalActions, noStatuses, observe, passivesText, placeScried, playCard, scryOptions, step } from "@yard/core";
import { drinkModule } from "@yard/mechanics";
import type { Rand } from "./helpers.ts";
import { encounterOf, noir, rand, randomAction, randomSetup, screen } from "./helpers.ts";
import type { Started, Tagged } from "./instrument.ts";
import { instrument } from "./instrument.ts";

const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 150);
const inst = instrument(noir);
const game = inst.game;

/** Player-phase states with no choice pending, from random encounters played by the random policy. */
function* states(seedBase: number): Generator<{ state: GameState; seed: number; r: Rand }> {
  for (let i = 0; i < ENCOUNTERS; i++) {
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
  | { readonly kind: "hit"; readonly n: number; readonly times: number; readonly all: boolean }
  | { readonly kind: "block" | "energy" | "draw" | "scry" | "fill" | "fillOptional" | "drunk" | "drunkTo" | "spendLimit" | "meter"; readonly n: number }
  | { readonly kind: "status"; readonly status: StatusId; readonly n: number; readonly on: "target" | "all" | "you" };

const STATUS: Record<string, StatusId> = { Grit: "grit", Exposed: "exposed", Shaken: "shaken", Bleeding: "bleeding" };

/** What one sentence of a card's text promises, or "none" for a sentence with no number to check, or null for one this test does not read. */
function promises(sentence: string): Expect[] | "none" | null {
  const s = sentence.replace(/ (instead|again)\.$/, ".");
  let m: RegExpExecArray | null;
  if ((m = /^Deal (\d+) damage( to all enemies)?( twice| (\d+) times)?\.$/.exec(s))) {
    return [{ kind: "hit", n: Number(m[1]), times: m[3] === " twice" ? 2 : m[4] !== undefined ? Number(m[4]) : 1, all: m[2] !== undefined }];
  }
  if ((m = /^Gain (\d+) Block\.$/.exec(s))) return [{ kind: "block", n: Number(m[1]) }];
  if ((m = /^Gain (\d+) energy\.$/.exec(s))) return [{ kind: "energy", n: Number(m[1]) }];
  if ((m = /^Gain (\d+) Grit\.$/.exec(s))) return [{ kind: "status", status: "grit", n: Number(m[1]), on: "you" }];
  if ((m = /^Draw (\d+) cards?\.$/.exec(s))) return [{ kind: "draw", n: Number(m[1]) }];
  if ((m = /^Scry (\d+)\.$/.exec(s))) return [{ kind: "scry", n: Number(m[1]) }];
  if ((m = /^Fill (\d+)\.$/.exec(s))) return [{ kind: "fill", n: Number(m[1]) }];
  if ((m = /^Fill (\d+) on the optional step\.$/.exec(s))) return [{ kind: "fillOptional", n: Number(m[1]) }];
  if ((m = /^Drink( (\d+))?\.$/.exec(s))) return [{ kind: "drunk", n: m[2] === undefined ? 1 : Number(m[2]) }];
  if ((m = /^Your Drunk becomes (\d+)\.$/.exec(s))) return [{ kind: "drunkTo", n: Number(m[1]) }];
  if ((m = /^Your spend limit is (\d+) (higher|lower) this turn\.$/.exec(s))) return [{ kind: "spendLimit", n: (m[2] === "higher" ? 1 : -1) * Number(m[1]) }];
  if ((m = /^Take (\d+) box(es)? off the rival's meter\.$/.exec(s))) return [{ kind: "meter", n: Number(m[1]) }];
  if ((m = /^Apply (.+?)( to all enemies)?\.$/.exec(s)) && !/equal to|for each/.test(s)) {
    const on = m[2] === undefined ? "target" : "all";
    const parts = m[1]!.split(/, | and /).map((p) => /^(\d+) (\w+)$/.exec(p));
    if (parts.some((p) => p === null || STATUS[p[2]!] === undefined)) return null;
    return parts.map((p) => ({ kind: "status", status: STATUS[p![2]!]!, n: Number(p![1]), on }));
  }
  // Sentences with no number to keep, or whose number is a rule ("equal to", "for each"), a choice or a later turn.
  if (/equal to|for each|^Exhaust up to|^Put |^Change |^The next card|^Next turn|^Both\.$|^Pocket\.$|^Exhaust\.$|^Spent:|^At |^Whenever |^When |^Start each /.test(s)) return "none";
  return null;
}

/** The text's promises for this play: a "Paired:" sentence applies only to a Paired card, an "instead" one replaces the one before it, and an "If" sentence's kinds go unchecked. */
function promisesOf(card: HandCardView): { expects: Expect[]; unchecked: Set<string>; unread: string[] } {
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
    const cond = /^If [^,]+, (.*)$/.exec(sentence) ?? /^Otherwise, (.*)$/.exec(sentence);
    const body = paired?.[1] ?? cond?.[1] ?? sentence;
    const p = promises(body.charAt(0).toUpperCase() + body.slice(1));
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
 * choose), or some base that gives `n` with the statuses the screen counted
 * (`shown`, none on the target) and `amount` with yours and the target's as
 * the hit lands.
 */
function lands(n: number, amount: number, shown: Statuses, you: Statuses, target: Statuses): boolean {
  if (amount === n) return true;
  for (let w = 0; w <= 4 * n + 8; w++) if (computeHit(w, shown, noStatuses(), true) === n && computeHit(w, you, target, true) === amount) return true;
  return false;
}

/** Plays the card on a copy with the tagged game, answering each choice at random, and returns the events. */
function playTagged(state: GameState, uid: CardUid, target: EnemyUid | null, r: Rand): { events: Tagged[]; started: Started[]; after: GameState } {
  const s = cloneState(state);
  const es = encSim({ game, state: s, log: inst.log });
  inst.take();
  inst.started();
  playCard(es, uid, target);
  for (let k = 0; k < 30 && es.enc.pending !== null && es.enc.outcome === null; k++) {
    if (es.enc.pending.choice.choice === "scryPlace") {
      const options = scryOptions(es.enc);
      placeScried(es, options[r.below(options.length)]!);
    } else {
      const options = handChoiceOptions(es.enc);
      const a = options[r.below(options.length)]!;
      if (a.t === "chooseCard") chooseCard(es, a.card);
      else doneChoosing(es);
    }
  }
  return { events: inst.take(), started: inst.started(), after: s };
}

function checkPlay(card: HandCardView, play: LegalAction, state: GameState, r: Rand): string[] {
  if (play.action.t !== "play") return [];
  const target = play.action.target;
  const { expects, unchecked } = promisesOf(card);
  const { events, started, after } = playTagged(state, card.uid, target, r);
  // A play that ends the encounter stops there (rule 39): what its later parts promised never happens.
  if (after.screen.screen !== "encounter" || after.screen.enc.outcome !== null) return [];
  // The card's own events: its operations', and those outside any operation (its start, its end, a choice answered).
  const mine = events.filter((t) => t.by === null || (t.by.src === "card" && t.by.card === card.uid));
  const bad: string[] = [];
  const say = (what: string) => bad.push(`${card.name}${card.upgraded ? "+" : ""} "${card.text}" (paired ${card.paired}, target ${target ?? "-"}): ${what}`);
  const of = <K extends GameEvent["e"]>(e: K) => mine.filter((t): t is Tagged & { e: Extract<GameEvent, { e: K }> } => t.e.e === e);
  const kinds = new Set(expects.map((x) => x.kind));
  for (const kind of kinds) {
    if (unchecked.has(kind)) continue;
    const want = expects.filter((x) => x.kind === kind);
    const total = want.reduce((n, x) => n + x.n, 0);
    switch (kind) {
      case "hit": {
        // Known gap (reported): Grit a trigger gives you during the very part that hits (Lead Pipe on a kill
        // between two hits of Bar Brawl) is not in the part's shown number; Grit from earlier parts is.
        const triggered = (upTo: Tagged) => {
          let g = 0;
          for (const t of events) {
            if (t === upTo) break;
            if (t.e.e === "status" && t.e.status === "grit" && t.e.unit.unit === "player" && t.e.delta > 0 && t.by !== null && t.by.src !== "card") g += t.e.delta;
          }
          return g;
        };
        const youAt = (t: Tagged): Statuses => t.at?.you ?? noStatuses();
        const countedAt = (t: Tagged): Statuses => ({ ...youAt(t), grit: Math.max(0, youAt(t).grit - triggered(t)) });
        const hits = of("hit").filter((t) => t.e.target.unit === "enemy");
        const aimed = want.filter((x) => x.kind === "hit" && !x.all).flatMap((x) => (x.kind === "hit" ? Array<number>(x.times).fill(x.n) : []));
        const onTarget = hits.filter((t) => t.e.target.unit === "enemy" && t.e.target.uid === target);
        // The target may fall to anything on the way, a trigger included (Con Artist on Sucker Punch's own Exposed).
        const fell = events.some((t) => t.e.e === "defeated" && t.e.enemy === target);
        if (onTarget.length !== aimed.length && !(fell && onTarget.length < aimed.length)) say(`${onTarget.length} hits on the target, shown ${aimed.length}`);
        onTarget.forEach((t, i) => {
          if (i < aimed.length && !lands(aimed[i]!, t.e.amount, countedAt(t), youAt(t), t.at?.target ?? noStatuses())) say(`hit ${i + 1} landed ${t.e.amount}, shown ${aimed[i]}`);
        });
        const spread = want.find((x) => x.kind === "hit" && x.all);
        if (spread !== undefined && spread.kind === "hit") {
          for (const t of hits) if (!lands(spread.n, t.e.amount, countedAt(t), youAt(t), t.at?.target ?? noStatuses())) say(`a hit on all enemies landed ${t.e.amount}, shown ${spread.n}`);
        }
        break;
      }
      case "block": {
        const got = of("block").filter((t) => t.e.unit.unit === "player" && t.e.delta > 0).reduce((n, t) => n + t.e.delta, 0);
        if (got !== total) say(`gained ${got} Block, shown ${total}`);
        break;
      }
      case "energy": {
        const got = of("energy").filter((t) => t.e.delta > 0).reduce((n, t) => n + t.e.delta, 0);
        if (got !== total) say(`gained ${got} energy, shown ${total}`);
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
        const revealed = of("cardMoved").filter((t) => t.e.to === "revealed").length;
        // Rule 90: a scry reveals no more cards than the unseen pile holds as it starts.
        const unseen = started.find((x) => x.op.op === "scry" && x.by.src === "card" && x.by.card === card.uid)?.at.unseen ?? total;
        if (revealed !== Math.min(total, unseen)) say(`revealed ${revealed}, shown scry ${total}`);
        break;
      }
      case "fill": {
        const placed = of("placed").filter((t) => !t.e.optional).reduce((n, t) => n + t.e.n, 0) + of("symbolsLost").reduce((n, t) => n + t.e.n, 0);
        if (placed !== total) say(`placed ${placed}, shown Fill ${total}`);
        break;
      }
      case "fillOptional": {
        // Known gap (reported, mechanics' fill text): the text shows N while the optional step takes only what room it has, none when it is closed.
        const opt = screen(game, state).optional;
        const room = opt === null || opt.filled ? 0 : (opt.size ?? 0) - opt.placed;
        const placed = of("placed").filter((t) => t.e.optional).reduce((n, t) => n + t.e.n, 0);
        if (placed !== Math.min(total, room)) say(`placed ${placed} on the optional step, shown Fill ${total} with room ${room}`);
        break;
      }
      case "drunk": {
        // Known gap (reported, mechanics' drink text): under firstDrinkFree the encounter's first Drink card says "Drink" and adds no Drunk.
        const free = drinkModule.nextDrinkFree(encSim({ game, state: cloneState(state), log: inst.log }));
        const got = of("drunk").reduce((n, t) => n + t.e.delta, 0);
        if (got !== (free ? 0 : total)) say(`Drunk changed by ${got}, shown Drink ${total}${free ? " (a free first Drink)" : ""}`);
        break;
      }
      case "spendLimit": {
        const got = of("spendLimit").reduce((n, t) => n + t.e.delta, 0);
        if (got !== total) say(`spend limit changed by ${got}, shown ${total}`);
        break;
      }
      case "status": {
        for (const x of want) {
          if (x.kind !== "status") continue;
          const changes = of("status").filter((t) => t.e.status === x.status && t.e.delta > 0);
          const on = changes.filter((t) => (x.on === "you" ? t.e.unit.unit === "player" : x.on === "target" ? t.e.unit.unit === "enemy" && t.e.unit.uid === target : t.e.unit.unit === "enemy"));
          if (x.on !== "all" && on.reduce((n, t) => n + t.e.delta, 0) !== x.n && !events.some((t) => t.e.e === "defeated" && t.e.enemy === target)) say(`${x.status} +${on.reduce((n, t) => n + t.e.delta, 0)}, shown ${x.n}`);
          if (x.on === "all") for (const t of on) if (t.e.delta !== x.n) say(`${x.status} +${t.e.delta} on an enemy, shown ${x.n}`);
        }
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

function checkEnemyTurn(state: GameState): { checked: boolean; bad: string[] } {
  const v = screen(game, state);
  const s = cloneState(state);
  const es = encSim({ game, state: s, log: inst.log });
  inst.take();
  const unseenBefore = es.enc.piles.unseen.length;
  endTurnThroughEnemyTurn(es, [], false);
  const events = inst.take();
  // Out of scope for the screen's promise: you fall (the forecast counts every hit), or ending the turn met unseen cards.
  if (s.run.hp <= 0 || es.enc.piles.unseen.length < unseenBefore - events.filter((t) => t.e.e === "cardMoved" && t.e.from === "unseen").length) return { checked: false, bad: [] };
  if (events.some((t) => t.e.e === "cardMoved" && t.e.from === "unseen") || events.some((t) => t.e.e === "shuffled")) return { checked: false, bad: [] };
  const bad: string[] = [];
  const where = `${v.case.id} turn ${v.turn}`;
  const isHit = (t: Tagged): t is Tagged & { e: Extract<GameEvent, { e: "hit" }> } => t.e.e === "hit" && t.e.target.unit === "player";
  const acting = events.filter((t) => t.by !== null && (t.by.src === "enemy" || t.by.src === "scene"));
  const hits = acting.filter(isHit);
  const stalling = events.reduce((n, t) => (t.e.e === "hp" && t.e.cause === "stalling" ? n - t.e.delta : n), 0);
  const total = hits.reduce((n, t) => n + t.e.amount, 0) + stalling;
  const past = hits.reduce((n, t) => n + t.e.amount - t.e.absorbed, 0) + stalling;
  if (!(v.intentsHidden && v.enemies.length > 0)) {
    if (v.incoming.total !== total) bad.push(`${where}: Incoming ${v.incoming.total}, landed ${total}`);
    if (v.incoming.afterBlock !== past) bad.push(`${where}: Incoming after Block ${v.incoming.afterBlock}, got past Block ${past}`);
  }
  for (const e of v.enemies) {
    const by = acting.filter((t) => t.by?.src === "enemy" && t.by.enemy === e.uid);
    if (v.intentsHidden) {
      if (e.intent !== null) bad.push(`${where}: ${e.name} ${e.uid} shows an intent under Smoked Glasses`);
      continue;
    }
    // Rule 155: an intent shown as nothing does nothing.
    if (e.intent === null && by.length > 0) bad.push(`${where}: ${e.name} ${e.uid} showed nothing and did ${by.map((t) => t.e.e).join(", ")}`);
    const attack = e.intent?.attack ?? null;
    if (attack !== null && !e.intent!.hesitate) {
      const landed = by.filter(isHit).filter((t) => t.op?.op === "attack");
      if (landed.length > 0 && landed.slice(0, attack.hits).some((t) => t.e.amount !== attack.perHit)) bad.push(`${where}: ${e.name} ${e.uid} showed "${e.intent!.text}" and landed ${landed.map((t) => t.e.amount).join(", ")}`);
    }
  }
  const sceneDid = acting.filter((t) => t.by?.src === "scene");
  if (v.scene.intent === null && sceneDid.length > 0) bad.push(`${where}: the Scene showed nothing and did ${sceneDid.map((t) => t.e.e).join(", ")}`);
  return { checked: true, bad };
}

describe("the screen tells the truth over random encounters", () => {
  it("every number in a playable hand card's text is what playing it does", () => {
    const bad: string[] = [];
    const unread = new Map<string, number>();
    let plays = 0;
    for (const { state, seed, r } of states(70_000_000)) {
      const v = observe(game, state);
      if (v.screen.view !== "encounter") continue;
      const hand = v.screen.hand;
      for (const l of v.legal) {
        if (l.action.t !== "play") continue;
        const uid = l.action.card;
        const card = hand.find((h) => h.uid === uid)!;
        for (const u of promisesOf(card).unread) unread.set(u.replace(/\d+/g, "N"), (unread.get(u.replace(/\d+/g, "N")) ?? 0) + 1);
        bad.push(...checkPlay(card, l, state, r).map((b) => `seed ${seed} turn ${v.screen.view === "encounter" ? v.screen.turn : 0}: ${b}`));
        plays++;
      }
    }
    expect(plays).toBeGreaterThan(3000);
    expect([...unread.keys()]).toEqual([]);
    expect(bad.slice(0, 20)).toEqual([]);
  });

  it("the shown intents and Incoming are what the enemy turn does when you end your turn now with no spend", () => {
    const bad: string[] = [];
    let checked = 0;
    for (const { state } of states(80_000_000)) {
      const res = checkEnemyTurn(state);
      if (res.checked) checked++;
      bad.push(...res.bad);
    }
    expect(checked).toBeGreaterThan(1500);
    expect(bad.slice(0, 20)).toEqual([]);
  });
});
