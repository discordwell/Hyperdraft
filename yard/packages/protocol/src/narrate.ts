// What happened in one step, as short lines a player reads before the new
// screen ("Sewer Rat 3 hits you for 2", "Calm her is filled"). Built from the
// step's events and the observations before and after it, so it names only
// what the player could see.

import type { BlockKind, CardUid, EncounterView, EventBlock, GameEvent, Line, LogEntry, Observation, TriggerSource, UnitRef, WaveWhy } from "@yard/core";
import { playerEvents, statusName } from "@yard/core";
import { heldText } from "./text.ts";

// The event log names enemies by uid; `namesOf` turns them into the names the screens use.

type Names = {
  card(uid: CardUid): string;
  unit(u: UnitRef): string;
  enemy(uid: number): string;
  step(key: string): string;
  goals(key: string): string | null;
  relic(id: string): string;
  caseName(id: string): string;
  lead(id: string): string;
  /** The intent an enemy shows on the later screen, or null. */
  intentNow(uid: number): string | null;
  /** Rule 103: what a flag records, or null. */
  flagMeaning(id: string): string | null;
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
  const cases = new Map<string, string>();
  const leads = new Map<string, string>();
  const intents = new Map<number, string | null>();
  for (const obs of [before, after]) {
    for (const c of obs.run.deck) cards.set(c.uid, `${c.name}${c.upgraded ? "+" : ""}`);
    for (const r of obs.run.relics) relics.set(r.relic, r.name);
    if (obs.screen.view === "board") for (const l of obs.screen.leads) leads.set(l.lead, l.title);
    if (obs.screen.view === "encounter") {
      cases.set(obs.screen.case.id, obs.screen.case.name);
      for (const e of obs.screen.enemies) {
        enemies.set(e.uid, `${e.cast ?? e.name} ${e.uid}`);
        // The later screen's intent wins: it is the one a card just changed.
        intents.set(e.uid, e.intent === null ? null : e.intent.text);
      }
      for (const s of obs.screen.beats.flatMap((b) => b.steps)) {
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
    caseName: (id) => cases.get(id) ?? id,
    lead: (id) => leads.get(id) ?? id,
    intentNow: (uid) => intents.get(uid) ?? null,
    flagMeaning: (id) => after.run.flagMeanings[id] ?? before.run.flagMeanings[id] ?? null,
  };
}

/** Rules 175 and 183: a line as said, named as the screen names its speaker. */
function said(line: Line, before: Observation, after: Observation): string {
  let name: string | null = null;
  for (const obs of [after, before]) {
    if (obs.screen.view !== "encounter" || name !== null) continue;
    const st = obs.screen.stage;
    if (st.line !== null && st.line.says === line.says) name = st.line.name;
    else if (line.who.by === "person") {
      const who = line.who.person;
      name = st.people.find((p) => p.who === who)?.name ?? null;
    }
  }
  const who = line.who;
  return `${name ?? (who.by === "augie" ? "Augie" : who.by === "person" ? who.person : who.enemy)}: “${line.says}”`;
}

/** Rules 176, 180, 182: why a wave comes in, in a few words. */
const WAVE_IN: Readonly<Record<WaveWhy, string>> = {
  turn: "More come in.",
  called: "More are called in.",
  cleared: "The room is cleared: more come in.",
  again: "The room is cleared: they come back.",
};

function triggerName(n: Names, by: TriggerSource): string {
  switch (by.src) {
    case "relic":
      return n.relic(by.relic);
    case "habit":
      return `${n.card(by.card)} (Habit)`;
    case "enemy":
      return n.enemy(by.enemy);
  }
}

type Flat = { readonly e: GameEvent; readonly actor: string; readonly within: readonly BlockKind[] };

/** Where a pool of symbols and wilds being placed came from: spent cards (with Hunch's wilds or not), the Floor, or a Fill as a card or trigger runs (rule 38). */
type PoolFrom = "spent" | "spentHunch" | "floor" | "fill";

/** Rule 28's loss, saying what was lost: a wild lost on a step that takes no symbols read as a spent symbol (tier 2 pilot 1, wording 8). */
function lostLine(n: number, from: PoolFrom): string {
  const what =
    from === "spent"
      ? `${n} spent ${n === 1 ? "symbol" : "symbols"}`
      : from === "spentHunch"
        ? `${n} of the spent symbols and Hunch's wilds`
        : `${n} ${from === "floor" ? "Floor " : "Fill "}${n === 1 ? "wild" : "wilds"}`;
  return `${what} lost: no step could take ${n === 1 ? "it" : "them"}.`;
}

/** Where a card that joins the deck mid-encounter lands. */
function pileName(to: string): string | null {
  switch (to) {
    case "discard":
      return "into your discard pile";
    case "hand":
      return "into your hand";
    case "window":
    case "unseen":
      return "on top of your draw pile";
    default:
      return null;
  }
}

/** Events in order, each with who is acting (an enemy's or the Scene's block label, else "") and the blocks around it, outermost first. */
function flatten(entries: readonly LogEntry[], actor: string, within: readonly BlockKind[], out: Flat[]): Flat[] {
  for (const e of entries) {
    if ("block" in e) flatten(e.children, e.block === "enemyAct" || e.block === "sceneAct" ? e.label : actor, [...within, e.block], out);
    else out.push({ e, actor, within });
  }
  return out;
}

/**
 * Rule 167 as the relics leave it: "no play or spend this turn" was said even
 * where Iron Liver lets a Blurred card be played or Rosa's Tab lets it be spent
 * (drunk verify, finding 1).
 */
function blurredMeans(b: EncounterView["bill"]["blurred"]): string {
  const play = b.playExtra === null ? "no play" : `it costs ${b.playExtra} more to play`;
  if (b.spend === "no") return b.playExtra === null ? "no play or spend this turn" : `${play} and cannot be spent this turn`;
  return `${play} this turn, and it ${b.spend === "wild" ? "spends as a wild" : "can still be spent"}`;
}

/** The step's lines, from what the player may see of its events (core's playerEvents): never the unseen order or a hidden intent. */
export function narrate(events: readonly EventBlock[], before: Observation, after: Observation): string[] {
  const n = namesOf(before, after);
  const lines: string[] = [];
  let drawn: string[] = [];
  // Rules 166-171 (2026-12-03): a turn start's bill is said once the turn has started, from the later screen.
  let billDue = false;
  const sayBill = () => {
    billDue = false;
    if (after.screen.view !== "encounter") return;
    const blurred = after.screen.hand.filter((h) => h.blurred).map((h) => n.card(h.uid));
    if (blurred.length > 0) lines.push(`${blurred.join(" and ")} ${blurred.length === 1 ? "comes" : "come"} up Blurred: ${blurredMeans(after.screen.bill.blurred)}.`);
    if (after.screen.bill.reeling) lines.push("You are Reeling: your first Attack card this turn misses.");
  };
  const flushDraws = () => {
    if (drawn.length > 0) lines.push(`You draw ${drawn.join(", ")}.`);
    drawn = [];
  };
  // Rule 170: while Reeling, the first Attack card played misses; the earlier screen says which cards are Attacks.
  const attacks = new Set(before.screen.view === "encounter" ? before.screen.hand.filter((h) => h.type === "attack").map((h) => h.uid as number) : []);
  let reeling = before.screen.view === "encounter" && before.screen.bill.reeling;
  // Rule 170's "an effect ends it": the line after the trigger whose text speaks of Reeling (Hair of the Dog), said
  // once the step shows Reeling gone with no miss (drunk verify, finding 5).
  let steadiedAt: number | null = null;
  const speaksOfReeling = (by: TriggerSource) => by.src === "relic" && before.run.relics.some((r) => r.relic === by.relic && r.text.includes("Reeling"));
  // Rule 13's energy refill opens each turn and the screen shows it; a gain a trigger makes after it is news.
  let triggeredThisTurnStart = false;
  let pool: PoolFrom = "spent";
  // A card that just joined the deck: its line waits for the move that puts it in a pile.
  const joined = new Map<number, { readonly at: number; readonly by: string; readonly leaves: string }>();
  for (const { e, actor, within } of flatten(playerEvents(events, before, after), "", [], [])) {
    if (e.e !== "cardMoved" || e.to !== "hand") flushDraws();
    if (billDue && !within.includes("turnStart")) sayBill();
    const by = actor === "" ? "" : `${actor}: `;
    const inSpend = within.includes("spend");
    switch (e.e) {
      case "cardMoved": {
        const join = joined.get(e.card);
        const pile = join === undefined || e.from !== "deck" ? null : pileName(e.to);
        if (join !== undefined && pile !== null) {
          // The Ragpicker's Rags said only "Bruise joins your deck", naming neither who nor which pile (tier 2 pilot 1, wording 14).
          lines[join.at] = `${join.by}${n.card(e.card)} goes ${pile}${join.leaves}.`;
          joined.delete(e.card);
        } else if (e.to === "hand" && (e.from === "window" || e.from === "unseen")) drawn.push(n.card(e.card));
        else if (e.to === "resolving" && reeling && attacks.has(e.card)) {
          reeling = false;
          lines.push(`${n.card(e.card)} misses: you are Reeling.`);
        }
        else if (e.to === "revealed") lines.push(`Scry reveals ${n.card(e.card)}.`);
        break;
      }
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
        // A model player read "you take 5 (all into Block)" as 5 HP lost (playtest smoke-2026-12-03, line 3), so a hit says what reached HP.
        const you = e.target.unit === "player";
        const kind = e.attack ? "" : " (not an attack)";
        const hp = e.amount - e.absorbed;
        if (e.absorbed === 0) lines.push(`${by}${you ? "you take" : `${n.unit(e.target)} takes`} ${e.amount}${kind}.`);
        else if (hp === 0) lines.push(`${by}${you ? "your" : `${n.unit(e.target)}'s`} Block stops all ${e.amount}${kind}; no HP lost.`);
        else lines.push(`${by}${you ? "you take" : `${n.unit(e.target)} takes`} ${e.amount}${kind}: ${e.absorbed} into Block, ${hp} off ${you ? "your" : "its"} HP.`);
        break;
      }
      case "hp":
        if (e.cause === "bleeding") lines.push(`${n.unit(e.unit)} ${e.unit.unit === "player" ? "lose" : "loses"} ${-e.delta} to Bleeding.`);
        if (e.cause === "heal") lines.push(`You heal ${e.delta}, to ${e.after}.`);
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
      case "waveIn":
        lines.push(WAVE_IN[e.why]);
        break;
      case "beatOpened": {
        // Rule 183: the next steps open; the picture or who is in it may change with them (encounter v2 2.6).
        // A spend that opens the last beat can close the case in the same step, so the screen after it shows no beats: the
        // names come from the screen before it then (a Rewrite in between would change only the steps' goals).
        const shown = after.screen.view === "encounter" ? after.screen : before.screen.view === "encounter" ? before.screen : null;
        const opened = shown?.beats[e.beat]?.steps.map((x) => x.name) ?? [];
        lines.push(`Next: ${opened.join(" + ")}.${e.place === null ? "" : " The picture changes."}`);
        if (e.line !== null) lines.push(said(e.line, before, after));
        break;
      }
      case "defeated":
        lines.push(`${n.enemy(e.enemy)} ${e.how === "fled" ? "flees" : "is defeated"}.`);
        break;
      case "spent":
        pool = "spent";
        lines.push(`Spent ${e.cards.map(n.card).join(" + ")}: ${e.symbols.length === 0 ? "no symbols" : e.symbols.join(", ")}.`);
        break;
      case "hunch":
        pool = "spentHunch";
        lines.push(`Hunch: ${e.wilds} wild.`);
        break;
      case "floor":
        pool = "floor";
        lines.push(`The Floor: ${e.wilds} wild.`);
        break;
      case "placed":
        // Outside the spend, only a Fill places wilds (rule 38); a player could not tell whether a card's Fill had happened.
        lines.push(`${inSpend ? "" : "Fill: "}${e.n} on ${n.step(e.step)} (${e.after}).`);
        break;
      case "symbolsLost":
        lines.push(lostLine(e.n, inSpend ? pool : "fill"));
        break;
      case "held":
        // Rule 28: what no open step took, held for a later step; taken out again as a beat opens, where its placings follow.
        if (e.added > 0) lines.push(`${e.added} held for a later step (${heldText(e.symbols, e.wilds)} in all).`);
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
        triggeredThisTurnStart = false;
        billDue = true;
        reeling = false;
        lines.push(`Turn ${e.turn}.`);
        break;
      case "encounterEnded":
        // Rule 181: a case passed by fighting closes too, for the same rewards.
        lines.push(e.result === "loss" ? `You go down on turn ${e.turn}.` : e.way === "passed" ? `Case passed by fighting on turn ${e.turn}.` : `Case closed on turn ${e.turn}.`);
        break;
      case "gold":
        lines.push(`${e.delta >= 0 ? "+" : ""}${e.delta} gold, ${e.after} in all.`);
        break;
      case "flag": {
        // Players saw only the flag's id (tier 2 pilot 1, missing information 4).
        const meaning = n.flagMeaning(e.flag);
        lines.push(`Flag set: *${e.flag}*${meaning === null ? "." : `: ${meaning}`}`);
        break;
      }
      case "relic":
        // Rule 100: a case's relic is drawn, not chosen; players read "a relic" on the lead as a choice (tier 2 pilot 1, wording 13).
        lines.push(within.includes("encounterEnd") ? `Relic, drawn at random (rule 100): ${n.relic(e.relic)}.` : `Relic: ${n.relic(e.relic)}.`);
        break;
      case "cardGained": {
        const leaves = e.lifetime === "run" ? "" : ` (it leaves at the end of the ${e.lifetime})`;
        joined.set(e.card, { at: lines.length, by, leaves });
        lines.push(`${by}${n.card(e.card)} joins your deck${leaves}.`);
        break;
      }
      case "day":
        lines.push(`Act ${e.act}, day ${e.day}.`);
        break;
      case "leadGone":
        if (e.why !== "followed") lines.push(leadGone(`“${e.title}”`, e.why));
        break;
      case "runEnded":
        lines.push(e.result === "won" ? "The run is won." : "The run is over.");
        break;
      case "block":
        // A loss of Block is a hit's "(n into Block)" or the turn's reset, which the screen shows.
        if (e.delta > 0) lines.push(e.unit.unit === "player" ? `${by}you gain ${e.delta} Block (${e.after}).` : `${n.unit(e.unit)} gains ${e.delta} Block (${e.after}).`);
        break;
      case "energy":
        if (e.delta > 0 && (within[within.length - 1] !== "turnStart" || triggeredThisTurnStart)) lines.push(`You gain ${e.delta} energy (${e.after}).`);
        break;
      case "triggered":
        triggeredThisTurnStart = true;
        lines.push(`${triggerName(n, e.by)} triggers.`);
        if (reeling && steadiedAt === null && speaksOfReeling(e.by)) steadiedAt = lines.length;
        break;
      case "intent":
        // Intents rolled at a turn's start are on the screen; one a card changes mid-turn is news.
        if (within.includes("play") && e.actor !== null) {
          const now = n.intentNow(e.actor);
          lines.push(`${n.enemy(e.actor)} ${e.hesitate ? "will Hesitate" : "changes its intent"}${now === null ? "" : `: now ${now}`}.`);
        }
        break;
      case "encounterStarted":
        lines.push(`A case begins: ${n.caseName(e.case)}.`);
        // Rule 175: the opening line, before your first turn.
        if (e.opening !== null) lines.push(said(e.opening, before, after));
        break;
      case "leadArrived":
        lines.push(`New lead: ${n.lead(e.lead)}${e.soured ? " (soured)" : ""}, open until day ${e.lastDay}.`);
        break;
      case "cardRemoved":
        lines.push(`${n.card(e.card)} leaves your deck.`);
        break;
      case "cardUpgraded":
        lines.push(`${n.card(e.card)} is upgraded.`);
        break;
      default:
        break;
    }
  }
  flushDraws();
  if (billDue) sayBill();
  if (reeling && after.screen.view === "encounter" && !after.screen.bill.reeling) lines.splice(steadiedAt ?? lines.length, 0, "You are no longer Reeling.");
  return lines.map((l) => l.charAt(0).toUpperCase() + l.slice(1));
}
