// What happened in one step, as short lines a player reads before the new
// screen ("Sewer Rat 3 hits you for 2", "Calm her is filled"). Built from the
// step's events and the observations before and after it, so it names only
// what the player could see.

import type { BlockKind, CardUid, Content, EncounterView, EndingPanel, EventBlock, GameEvent, Line, LogEntry, Observation, TriggerSource, UnitRef, WaveWhy, Words } from "@yard/core";
import { blockWord, cagedWord, cardLabel, defeatHow, healthWord, heroHealthWord, lostWord, midSentence, moveSaid, playerEvents, relicWord, statusKit, statusNameIn, statusSaid, sumSaid, sumShort } from "@yard/core";
import { endingLine } from "./page-between.ts";
import { energyWord, heldText, twiceSaid } from "./page-fight.ts";
import { foeName, vocabularyOf } from "./names.ts";

const capital = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);

// The event log names enemies by uid; `namesOf` turns them into the names the screens use.

type Names = {
  card(uid: CardUid): string;
  /** A card whose doing takes health: one played long ago may lie unseen in the draw pile again, and is known by what it does. */
  source(uid: CardUid): string;
  unit(u: UnitRef): string;
  enemy(uid: number): string;
  /** The verb after a name: "Rattails" is several and "hit" (content `EnemyDef.several`), every other name "hits". */
  does(who: string, one: string, many: string): string;
  /**
   * An enemy that arrives, by its uid and kind: as a screen names it, or by its kind and uid when no screen in the step
   * shows it (a wave that comes in and a case that closes in one spend: "Yard Bull 3", not "enemy 3").
   */
  arrival(uid: number, def: string, name?: string): string;
  step(key: string): string;
  goals(key: string): string | null;
  relic(id: string): string;
  caseName(id: string): string;
  lead(id: string): string;
  /** The intent an enemy shows on the later screen, or null. */
  intentNow(uid: number): string | null;
  /** Rule 103: what a flag records, or null. */
  flagMeaning(id: string): string | null;
  /** The game's name for a flag (FlagDef.name), or null. */
  flagName(id: string): string | null;
};

/**
 * "“A Wedding Band” goes cold and is gone." `why` is a cold outcome, "pushedOut" (rule 116) or "closedRoute" (rule 122),
 * whose reason is told in the game's words for a fight won (ask delve T5-chassis-words-r6: "its case is already closed"
 * was the first game's word on the second game's board).
 */
function leadGone(title: string, why: string, w: Words): string {
  switch (why) {
    case "vanish":
      return `${title} goes cold and is gone.`;
    case "sour":
      return `${title} goes cold: its case sours.`;
    case "consequence":
      return `${title} goes cold, with a consequence.`;
    case "closedRoute":
      return `${title} is gone: its ${w.fight} is already ${w.passed}.`;
    case "pushedOut":
      return `${title} is pushed off the full board.`;
    default:
      return `${title} is gone (${why}).`;
  }
}

/**
 * Every foe either screen stands, and every foe a module has caged this fight, once each: whom a foe's name is told
 * apart from (Words.foeNumbers). A caged foe still stands in its cage, so its twin keeps its number, and so does it (ask
 * beast T5-foe-names: once one Drain Hands was shut in, the other became "Drain Hands" and two shut moths read "Hall
 * Moth is shut in." twice).
 */
function standingOf(before: Observation, after: Observation): readonly { readonly uid: number; readonly name: string; readonly cast: string | null }[] {
  const out = new Map<number, { readonly uid: number; readonly name: string; readonly cast: string | null }>();
  for (const obs of [before, after]) if (obs.screen.view === "encounter") for (const e of [...obs.screen.enemies, ...(obs.screen.caged ?? []), ...(obs.screen.down ?? [])]) if (!out.has(e.uid)) out.set(e.uid, e);
  return [...out.values()];
}

/** A module's sentence with each foe that it numbers among its twins (the names of its own view) by the name the lists give it. */
function listedAs(before: Observation, after: Observation, foe: (uid: number) => string): (told: string) => string {
  const names = new Map<string, string>(), twice = new Set<string>();
  for (const obs of [before, after]) {
    if (obs.screen.view !== "encounter") continue;
    for (const view of Object.values(obs.screen.mech ?? {})) for (const list of Object.values((view ?? {}) as object)) {
      if (!Array.isArray(list)) continue;
      for (const x of list as readonly { readonly uid?: unknown; readonly name?: unknown }[]) {
        if (typeof x?.uid !== "number" || typeof x.name !== "string" || !/ \d+$/.test(x.name)) continue;
        if ((names.get(x.name) ?? foe(x.uid)) !== foe(x.uid)) twice.add(x.name);
        names.set(x.name, foe(x.uid));
      }
    }
  }
  const others = [...names].filter(([own, listed]) => own !== listed && !twice.has(own)).map(([own]) => own.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (others.length === 0) return (told) => told;
  const any = new RegExp(`(?:${others.join("|")})(?!\\d)`, "g");
  return (told) => told.replace(any, (own) => names.get(own)!);
}

/** The words the step is told in: the later screen's, else the earlier's. */
const wordsAt = (before: Observation, after: Observation): Words => vocabularyOf(after.words === undefined ? before : after).words;

/** A card's name at the tier it came at, told from a copy of its kind on a screen: one "+" more for each tier over that copy's. */
const atTier = (face: Observation["run"]["deck"][number], tier: number): string =>
  face.tier === tier ? cardLabel(face) : face.tierMark.word !== null ? face.name : cardLabel({ name: face.name, tierMark: { word: null, plus: Math.max(0, face.tierMark.plus + tier - face.tier) } });

/**
 * The names the step's own events give what neither screen shows (asks last-train T5-lead-id, T5-cinder-name): a lead the
 * day went straight to (its `leadGone` carries its title, where its arrival carries only its id), and a card made and gone
 * within the step (a Cinder a highball threw, drawn, and gone as the fight ended), by a copy of its kind either screen
 * shows, else its name in the content, else its kind's id in words. Both read "lead_a1_heelers" and "card #20" before.
 */
function learned(events: readonly GameEvent[], before: Observation, after: Observation, content: NarrateOpts["content"]): { readonly leads: ReadonlyMap<string, string>; readonly cards: ReadonlyMap<number, string> } {
  const faces = new Map<string, Observation["run"]["deck"][number]>();
  for (const obs of [before, after]) for (const c of obs.run.deck) if (!faces.has(c.card)) faces.set(c.card, c);
  const leads = new Map<string, string>();
  const cards = new Map<number, string>();
  for (const e of events) {
    if (e.e === "leadGone") leads.set(e.lead, e.title);
    else if (e.e === "cardGained") {
      const face = faces.get(e.def);
      const words = defOf(content?.cards, e.def)?.name ?? e.def.replace(/_/g, " ");
      cards.set(e.card, face === undefined ? words.charAt(0).toUpperCase() + words.slice(1) : atTier(face, e.tier));
    }
  }
  return { leads, cards };
}

function namesOf(before: Observation, after: Observation, events: readonly GameEvent[] = [], { foeName: called, content }: Pick<NarrateOpts, "foeName" | "content"> = {}): Names {
  const both = standingOf(before, after);
  const w = wordsAt(before, after);
  const cards = new Map<number, string>();
  const enemies = new Map<number, string>();
  // The names, as they are said, that take "hit" and not "hits".
  const several = new Set<string>();
  const steps = new Map<string, string>();
  // A step's goals as the later screen shows them, so a Rewrite says what the step asks for now.
  const goals = new Map<string, string>();
  const relics = new Map<string, string>();
  const cases = new Map<string, string>();
  const leads = new Map<string, string>();
  const intents = new Map<number, string | null>();
  // Each enemy kind's name, from every place a screen names one before it is on the board (game2-check, 2026-12-04).
  const kinds = new Map<string, string>();
  for (const obs of [before, after]) {
    for (const c of obs.run.deck) cards.set(c.uid, cardLabel(c));
    for (const r of obs.run.relics) relics.set(r.relic, r.name);
    if (obs.screen.view === "board") for (const l of obs.screen.leads) leads.set(l.lead, l.title);
    if (obs.screen.view === "encounter") {
      for (const f of obs.screen.rack ?? []) cards.set(f.card.uid, f.card.name);
      for (const e of obs.screen.down ?? []) enemies.set(e.uid, foeName(e, both, w));
      cases.set(obs.screen.case.id, obs.screen.case.name);
      for (const w of obs.screen.stage.waiting) kinds.set(w.enemy, w.name);
      for (const a of [...(obs.screen.ifCleared?.comes ?? []), ...(obs.screen.scene.tell?.arrivals ?? [])]) kinds.set(a.enemy, a.name);
      for (const e of obs.screen.enemies) {
        kinds.set(e.enemy, e.name);
        // By the game's own name for it, else the screen's (Words.foeNumbers): numbered where a twin stands on either screen.
        enemies.set(e.uid, called?.(e.uid) ?? foeName(e, both, w));
        if (e.several === true) for (const said of [enemies.get(e.uid)!, e.cast ?? e.name]) several.add(said);
        // The later screen's intent wins: it is the one a card just changed.
        intents.set(e.uid, e.intent === null ? null : moveSaid(e.intent.text));
      }
      for (const s of obs.screen.beats.flatMap((b) => b.steps)) {
        steps.set(s.key, s.name);
        goals.set(s.key, s.text);
      }
      if (obs.screen.optional !== null) steps.set(obs.screen.optional.key, obs.screen.optional.name);
    }
  }
  const told = learned(events, before, after, content);
  for (const [uid, name] of told.cards) if (!cards.has(uid)) cards.set(uid, name);
  for (const [id, title] of told.leads) if (!leads.has(id)) leads.set(id, title);
  // A game that numbers only twins names no foe by its number alone: one no screen shows is "an enemy".
  const twins = w.foeNumbers === "twins";
  const enemy = (uid: number) => enemies.get(uid) ?? called?.(uid) ?? (twins ? "an enemy" : `enemy ${uid}`);
  return {
    card: (uid) => cards.get(uid) ?? `card #${uid}`,
    source: (uid) => cards.get(uid) ?? `card #${uid}`,
    enemy,
    does: (who, one, many) => (several.has(who) ? many : one),
    arrival: (uid, def, own) => {
      // A kind no screen named (one called in and beaten within one step) has the name its arrival brings; in an old log, its id in words, "debtor" as "A debtor".
      const kind = kinds.get(def) ?? own ?? defOf(content?.enemies, def)?.name;
      const name = enemies.get(uid) ?? called?.(uid) ?? (kind !== undefined ? foeName({ uid, name: kind, cast: null }, both, w) : twins ? `A ${def.replace(/_/g, " ")}` : `enemy ${uid}`);
      enemies.set(uid, name);
      return name;
    },
    unit: (u) => (u.unit === "player" ? "you" : enemy(u.uid)),
    step: (key) => steps.get(key) ?? key,
    goals: (key) => goals.get(key) ?? null,
    relic: (id) => relics.get(id) ?? defOf(content?.relics, id)?.name ?? id,
    caseName: (id) => cases.get(id) ?? defOf(content?.cases, id)?.name ?? id,
    lead: (id) => leads.get(id) ?? defOf(content?.leads, id)?.title ?? id,
    intentNow: (uid) => intents.get(uid) ?? null,
    flagMeaning: (id) => after.run.flagMeanings[id] ?? before.run.flagMeanings[id] ?? null,
    flagName: (id) => after.run.flagNames?.[id] ?? before.run.flagNames?.[id] ?? null,
  };
}

/** What the content holds under an id the events carry, where the caller gave it. */
const defOf = <T>(of: Readonly<Record<string, T>> | undefined, id: string): T | undefined => of?.[id];

/** Whether two lines have one speaker. */
function sameSpeaker(a: Line["who"], b: Line["who"]): boolean {
  if (a.by === "augie" || b.by === "augie") return a.by === b.by;
  if (a.by === "person" || b.by === "person") return a.by === "person" && b.by === "person" && a.person === b.person;
  return a.enemy === b.enemy && (a.cast ?? null) === (b.cast ?? null);
}

/**
 * Rules 175 and 183: a line as said, named as the screen names its speaker: as the line the stage holds, or one the same
 * speaker says there later (the 4d look: the Ball's eulogy, said by a man the start's own fill took off the stage, was
 * logged under his id, "Ashworth", beside his thanks as "Alderman Ashworth"), or as the person stands there, or by the
 * content's name for one no screen of the step holds.
 */
function said(line: Line, before: Observation, after: Observation, w: Words, content: NarrateOpts["content"]): string {
  let name: string | null = null;
  for (const obs of [after, before]) {
    if (obs.screen.view !== "encounter" || name !== null) continue;
    const st = obs.screen.stage;
    if (st.line !== null && (st.line.says === line.says || sameSpeaker(st.line.who, line.who))) name = st.line.name;
    else if (line.who.by === "person") {
      const who = line.who.person;
      name = st.people.find((p) => p.who === who)?.name ?? null;
    }
  }
  const who = line.who;
  return `${name ?? (who.by === "augie" ? w.hero : who.by === "person" ? (defOf(content?.people, who.person)?.name ?? who.person) : (who.cast ?? defOf(content?.enemies, who.enemy)?.name ?? who.enemy))}: “${line.says}”`;
}

/** Rule 184: the bystanders who leave, named as the screen before named them, or by the content's name for one who came and went within the step. */
function leaving(who: readonly string[], before: Observation, content: NarrateOpts["content"]): string {
  const people = before.screen.view === "encounter" ? before.screen.stage.people : [];
  const names = who.map((p) => people.find((x) => x.who === p)?.name ?? defOf(content?.people, p)?.name ?? p);
  return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]!}`;
}

/** Rules 176, 180, 182: why a wave comes in, in a few words. */
const WAVE_IN: Readonly<Record<WaveWhy, string>> = {
  turn: "More come in.",
  called: "More are called in.",
  cleared: "The room is cleared: more come in.",
  again: "The room is cleared: they come back.",
};

function triggerName(n: Names, by: TriggerSource, w: Words): string {
  switch (by.src) {
    case "relic":
      return n.relic(by.relic);
    case "habit":
      return `${n.card(by.card)} (${w.power})`;
    case "enemy":
      return n.enemy(by.enemy);
  }
}

type Flat = { readonly e: GameEvent; readonly actor: string; readonly within: readonly BlockKind[] };

/**
 * Where a pool of symbols and wilds being placed came from: spent cards (with Hunch's wilds or not), the Floor, a Fill
 * as a card or trigger runs (rule 38), or the symbols held for a later step, placed as its beat opens (rule 28).
 */
type PoolFrom = "spent" | "spentHunch" | "floor" | "fill" | "held";

/** Rule 28's loss, saying what was lost: a wild lost on a step that takes no symbols read as a spent symbol (tier 2 pilot 1, wording 8). */
function lostLine(n: number, from: PoolFrom): string {
  const what =
    from === "spent"
      ? `${n} spent ${n === 1 ? "symbol" : "symbols"}`
      : from === "spentHunch"
        ? `${n} of the spent symbols and Hunch's wilds`
        : from === "held"
          ? `${n} held ${n === 1 ? "symbol" : "symbols"}`
          : `${n} ${from === "floor" ? "" : "Fill "}${n === 1 ? "wild" : "wilds"}`;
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

/**
 * Events in order, each with who is acting (an enemy's or the Scene's block label, else "") and the blocks around it,
 * outermost first. An enemy's block is named as the screen names its enemy (`acting`): the cast name of an enemy shown
 * under one ("Fritz Haller: you take 5.", not "Goon: ...").
 */
function flatten(entries: readonly LogEntry[], actor: string, within: readonly BlockKind[], out: Flat[], acting: ReadonlyMap<EventBlock, string>): Flat[] {
  for (const e of entries) {
    if ("block" in e) flatten(e.children, e.block === "enemyAct" ? (acting.get(e) ?? e.label) : e.block === "sceneAct" ? e.label : actor, [...within, e.block], out, acting);
    else out.push({ e, actor, within });
  }
  return out;
}

/**
 * The enemy each `enemyAct` block belongs to, as the screen names it: the block says whose it is. One that does not (a
 * log written by hand) is read by its place: one block per enemy of the row still on the board, left to right, labelled
 * with its type; the row is the earlier screen's, then whoever came in before the enemy turn at its right end (rule 54).
 * A foe defeated before its block opens has no block, so each block takes the next foe of the row with its type that the
 * log has not felled by then. Regression (ask T7-narrate-felled, the second game's slice, 2026-12-09): a foe felled in
 * the Work stayed in the row, and the next of its kind's act was told as its own ("Salt-Eel 1 is defeated. ... Salt-Eel
 * 1: you take nothing of 12", where Salt-Eel 2 bit).
 */
function actingNames(entries: readonly LogEntry[], before: Observation, after: Observation, numbered: boolean, called?: NarrateOpts["foeName"]): Map<EventBlock, string> {
  const both = standingOf(before, after);
  const w = wordsAt(before, after);
  const row: { readonly uid: number; readonly type: string; readonly shown: string }[] = [];
  const seen = new Set<number>();
  for (const obs of [before, after]) {
    if (obs.screen.view !== "encounter") continue;
    for (const e of obs.screen.enemies) {
      if (seen.has(e.uid)) continue;
      seen.add(e.uid);
      // HG (Words.actorLead "name"): led by the name the screen gives it, its number with it, as `namesOf` names it.
      row.push({ uid: e.uid, type: e.name, shown: numbered ? (called?.(e.uid) ?? foeName(e, both, w)) : (e.cast ?? e.name) });
    }
  }
  const named = new Map<EventBlock, string>();
  const fallen = new Set<number>();
  let at = 0;
  const walk = (list: readonly LogEntry[]): void => {
    for (const x of list) {
      if (!("block" in x)) {
        if (x.e === "defeated") fallen.add(x.enemy);
        continue;
      }
      if (x.block === "enemyAct" && x.actor !== undefined) named.set(x, row.find((r) => r.uid === x.actor)?.shown ?? x.label);
      else if (x.block === "enemyAct") {
        while (at < row.length) {
          const next = row[at++]!;
          if (next.type !== x.label || fallen.has(next.uid)) continue;
          named.set(x, next.shown);
          break;
        }
      }
      walk(x.children);
    }
  };
  walk(entries);
  return named;
}

/** "Jab", "Jab and Duck", "Jab, Duck and Snoop". */
function names(list: readonly string[]): string {
  return list.length <= 1 ? (list[0] ?? "") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
}

/**
 * Rules 166-168 as the relics leave them, said once a turn's draw has been rolled: which cards will miss (or, under
 * Iron Liver, cost more to hit), and which have dead symbols (or, under Rosa's Tab, spend as a wild).
 */
function marksLines(screen: EncounterView, card: (uid: CardUid) => string, w: Words): string[] {
  const out: string[] = [];
  const misses = screen.hand.filter((h) => h.miss === "misses").map((h) => card(h.uid));
  const sweeps = screen.hand.filter((h) => h.miss === "sweeps").map((h) => card(h.uid));
  const paid = screen.hand.filter((h) => h.miss === "paid").map((h) => card(h.uid));
  const dead = screen.hand.filter((h) => h.deadSymbols.length > 0).map((h) => card(h.uid));
  const each = (list: readonly string[], one: string, many: string) => (list.length === 1 ? one : many);
  if (misses.length > 0) out.push(`${names(misses)} ${each(misses, "misses", "miss")} this turn: no damage, the rest of the text happens.`);
  if (sweeps.length > 0) out.push(`${names(sweeps)} ${each(sweeps, "misses", "miss")} this turn, and ${each(sweeps, "hits", "hit")} all enemies instead.`);
  if (paid.length > 0) out.push(`${names(paid)} ${each(paid, "is", "are")} marked to miss: ${screen.drinking.relief.missPaid} more ${energyWord(w)} to play, and ${each(paid, "it hits", "they hit")}.`);
  if (dead.length > 0) {
    const spend = screen.drinking.relief.deadSpendsWild ? `${each(dead, "it spends", "each spends")} as 1 wild` : `${each(dead, "it cannot", "they cannot")} be spent`;
    out.push(`${names(dead)} ${each(dead, "has", "have")} dead symbols this turn: ${spend}.`);
  }
  return out;
}

/** What the events beside a hit say of it: the health it took, whether that was the last there was and less than reached it, and whether something that stands in a place of its own, a carriage or a wall, was struck by it. */
type HitOutcome = { readonly lost: number; readonly last: boolean; readonly struck: boolean };

/**
 * Regressions (three test players of Last Train, 2026-12-25): "Notice Man is hit for 5 and it takes 5" with 1 health left,
 * beside a carriage that said it dealt 1; and "1 taken by your carriage" of a hit a fitting had softened, on a train whose
 * carriages all stood. A module tells the thing struck by its place (core `MechAbout.block`), before the hit or after it.
 */
function hitOutcome(flat: readonly Flat[], at: number, reached: number): HitOutcome {
  const { e: hit, actor } = flat[at]!;
  if (hit.e !== "hit") return { lost: 0, last: false, struck: false };
  const same = (a: UnitRef, b: UnitRef): boolean => a.unit === b.unit && (a.unit !== "enemy" || b.unit !== "enemy" || a.uid === b.uid);
  const beside = (step: 1 | -1): GameEvent[] => {
    const out: GameEvent[] = [];
    for (let i = at + step; flat[i] !== undefined && flat[i]!.actor === actor; i += step) {
      const { e } = flat[i]!;
      if (e.e === "hit" && same(e.target, hit.target)) break;
      out.push(e);
    }
    return out;
  };
  const after = beside(1);
  const loss = after.find((e) => e.e === "hp" && e.cause === "damage" && same(e.unit, hit.target));
  const lost = loss?.e === "hp" ? -loss.delta : reached;
  return { lost, last: loss?.e === "hp" && loss.after === 0 && lost < reached, struck: [...beside(-1), ...after].some((e) => e.e === "mech" && e.about?.block !== undefined) };
}

/**
 * A hit told by what reached health (Words.hits "reached"; asks delve T5-take-partial, beast T5-hit-forms): "you take N"
 * always means N off health, one form whatever stopped part of it. "The Great Tor 1 hits for 16: 13 taken by your walls,
 * and you take 3.", "Night Guard 2 hits for 6 and you take 6.", "Sewer Rat 1 is hit for 6: 5 into Block, and it takes 1."
 */
function reachedLine(e: Extract<GameEvent, { e: "hit" }>, of: HitOutcome, by: string, actor: string, target: string, bw: string, w: Words, does: Names["does"]): string {
  const you = target === "you";
  const kind = e.attack ? "" : " (not an attack)";
  const hp = e.amount - (e.taken ?? 0) - e.absorbed;
  const block = e.absorbed > 0 ? [`${e.absorbed} into ${bw}`] : [];
  const module = (e.taken ?? 0) > 0 ? [`${e.taken} ${w.takenAfterBlock === undefined ? (w.takenBeforeBlock ?? `taken before ${bw}`) : of.struck ? w.takenAfterBlock : "taken off"}`] : [];
  const shares = w.takenAfterBlock === undefined ? [...module, ...block] : [...block, ...module];
  // A hit nothing stopped is said once, as the "taken" form says it, where the game says so (Words.hitOnce; ask delve
  // A1-foe-hit-words: "Starving Wolf 1 is hit for 5 and it takes 5."); a hit something stopped in part leads with the
  // whole hit and says what reached health.
  if (w.hitOnce === true && shares.length === 0 && hp === e.amount && !of.last) return you ? (actor !== "" ? `${actor} ${does(actor, "hits", "hit")} you for ${e.amount}${kind}.` : `You take ${e.amount}${kind}.`) : `${by}${target} ${does(target, "takes", "take")} ${e.amount}${kind}.`;
  // The hitter leads where the line is its act ("The Great Tor 1 hits for 16"); a hit on a foe names the foe.
  const head = you ? (actor !== "" ? `${actor} ${does(actor, "hits", "hit")} for ${e.amount}` : `You are hit for ${e.amount}`) : `${by}${target} ${does(target, "is", "are")} hit for ${e.amount}`;
  // A blow with nothing in it ("Suet the Cook hits for nothing.").
  if (e.amount === 0) return `${head.replace(/0$/, "nothing")}${kind}.`;
  const takes = you ? "you take" : does(target, "it takes", "they take");
  const reached = `${takes} ${hp === 0 ? "nothing" : of.last ? `the ${of.lost} ${you ? "you" : does(target, "it", "they")} had left` : hp}`;
  return `${head}${kind}${shares.length === 0 ? "" : `: ${shares.join(", ")},`} and ${reached}.`;
}

/**
 * The hits, marks, arrivals, deaths and healings a module tells itself, by their place in the step. An event that says it
 * does (core `MechAbout.retells`) tells what the module did to a foe, or what a foe did, right after the chassis did it:
 * "Nip: the hunter takes 2." The chassis's own line for the same is then not said beside it. Every other event tells
 * something else (2026-12-22: Delve's "Risen Stone drops Chisel." took "Risen Stone is defeated." out of the log).
 */
function toldByModule(events: readonly GameEvent[]): ReadonlySet<number> {
  const out = new Set<number>();
  let since = 0;
  for (const [i, e] of events.entries()) {
    if (e.e !== "mech" || e.about?.retells !== true) continue;
    // Health the module gave back, and says why: "Sailor's Ledger: you heal 1, to 51."
    const healed = events[i - 1];
    if (healed?.e === "hp" && healed.cause === "heal" && healed.unit.unit === "player" && healed.delta === e.n && e.told?.includes(` ${e.n}`) === true) out.add(i - 1);
    const foe = e.about.foe;
    if (foe !== undefined && e.told !== undefined && e.told !== "")
      for (let j = since; j < i; j++) {
        const x = events[j]!;
        const onFoe = (x.e === "status" && x.unit.unit === "enemy" && x.unit.uid === foe) || (x.e === "hit" && x.target.unit === "enemy" && x.target.uid === foe) || ((x.e === "arrived" || x.e === "defeated") && x.enemy === foe);
        // A hit on the hero that took health; one that was stopped whole has no event of the module's after it.
        const byFoe = x.e === "hit" && x.target.unit === "player" && x.amount > x.absorbed + (x.taken ?? 0);
        if (onFoe || byFoe) out.add(j);
      }
    since = i + 1;
  }
  return out;
}

/**
 * Health lost that is no hit: an over-time status's (rule 77), or one a module takes and names (core `loseHp`'s `by`),
 * told by what took it and never by a status that did not (ask beast T4-fright-say: a scare read "loses 5 to Bleeding",
 * and "loses 5 to ." where the game has no over-time status).
 */
function lossLine(e: Extract<GameEvent, { e: "hp" }>, n: Names, overTime: string, w: Words): string {
  const lose = e.unit.unit === "player" ? "lose" : "loses";
  const health = lostWord(w, e.unit.unit === "player");
  // Regression (a player, 2026-12-24): a price of 6 max HP was spoken as "You lose 6 to Bleeding".
  if (e.most !== undefined) return `${n.unit(e.unit)} ${lose} ${e.most} max ${health}.`;
  // One that takes its own (a Risen Stone splits) loses it to nobody.
  if (e.by?.src === "enemy" && e.unit.unit === "enemy" && e.by.enemy === e.unit.uid) return `${n.unit(e.unit)} ${lose} ${-e.delta} ${health}.`;
  const by = e.by === undefined ? null : e.by.src === "card" || e.by.src === "habit" ? n.source(e.by.card) : e.by.src === "relic" ? n.relic(e.by.relic) : e.by.src === "enemy" ? n.enemy(e.by.enemy) : null;
  if (by !== null) return `${n.unit(e.unit)} ${lose} ${-e.delta} ${health} to ${by}.`;
  return overTime === "" ? `${n.unit(e.unit)} ${lose} ${-e.delta} ${health}.` : `${n.unit(e.unit)} ${lose} ${-e.delta} to ${overTime}.`;
}

/**
 * A picture of a cutscene as the log says it, one line a picture: its key, then its lines; under the game's
 * `pictureKeys: "unsaid"` its lines alone, and nothing for a picture with none (Words.pictureKeys).
 */
/** The mark of a rule that comes to something the player finds out only by doing it (core engine/public-sample.ts), for the forecast and for `try` (ahead.ts), and no line of a log. */
export const foundOutLater = (e: GameEvent): boolean => e.e === "mech" && e.ev === "foundOut" && e.told === undefined;

function pictureLine(lines: string[], p: EndingPanel, w: Pick<Words, "pictureKeys">): void {
  const said = p.lines.map(endingLine).join("");
  if (w.pictureKeys !== "unsaid") lines.push(`[${p.panel}]${said}`);
  else if (said !== "") lines.push(said.trimStart());
}

/**
 * The line a screen's log draws as a rule between turns (`narrate`'s `turns: "rule"`): the owner, 2026-12-04, "I don't
 * want a timer", so a log a player looks at says when a turn starts without its number. The text game keeps "Turn 6.".
 */
export const TURN_RULE = "\u2014";

/** How a turn's start and an encounter's end are said: with the turn's number (the text game), or as a rule with none (a screen's log). */
export type NarrateOpts = {
  readonly turns?: "number" | "rule";
  /** The name a run gives a case it is in, where it differs from the case's own (a game that names a case by the lead followed into it); null keeps the case's. */
  readonly caseName?: (id: string) => string | null;
  /**
   * The name a game gives a foe (by its uid) for the whole of its fight, where it keeps one from the fight's first line to
   * its last; null, or absent, names it as the screens do (Words.foeNumbers). Delve's (ADDENDUM-16 item 2): numbered by
   * the steps' pages alone, a wolf whose twin had fallen lost its number in the middle of its fight.
   */
  readonly foeName?: (uid: number) => string | null;
  /**
   * The cards nobody has seen as the step begins, for one that is only tried (ahead.ts): none of them is named, nor a card
   * of a pile shuffled in it; they are counted.
   */
  readonly unseen?: ReadonlySet<number>;
  /**
   * A foe in a module's own sentence has the number that the text game's list and its commands give it. Regression (a test
   * player of Everybody Back In, 2026-12-25): a card aimed at Site Security 3 was told as one on Site Security 2, since the
   * cage counts those of a name from 1. A page numbers its figures as the module does.
   */
  readonly asListed?: boolean;
  /**
   * The game's content, for the name of whoever a step's events carry by id alone and neither of its screens shows: a
   * sleeper woken and gone in one step, a foe who says something as his room opens. Regression (a player's log,
   * 2026-12-23): "Ashworth_at_the_top: Keep your voice down..." and "Out of the picture: nell."
   */
  readonly content?: Pick<Content, "people" | "enemies" | "cards" | "relics" | "cases" | "leads">;
};

/** Any symbol goes on the man himself from here on (core `EnemyView.lays`): said as the last other step fills. */
function opensHim(before: Observation, after: Observation): string | null {
  const his = (o: Observation) => (o.screen.view === "encounter" ? o.screen.enemies.find((e) => e.lays !== undefined) : undefined);
  const him = his(after);
  return him?.lays === undefined || his(before) !== undefined ? null : `Every other step is full: any symbol goes on ${midSentence(him.name)} now, each worth ${him.lays.worth} health.`;
}

/** The step's lines, from what the player may see of its events (core's playerEvents): never the unseen order or a hidden intent. */
export function narrate(events: readonly EventBlock[], before: Observation, after: Observation, opts: NarrateOpts = {}): string[] {
  const numbered = opts.turns !== "rule";
  const log = playerEvents(events, before, after);
  const flat = flatten(log, "", [], [], actingNames(log, before, after, wordsAt(before, after).actorLead === "name", opts.foeName));
  const named = namesOf(before, after, flat.map((x) => x.e), opts);
  const paysGold = [before, after].some((o) => o.screen.view === "encounter" && o.screen.paysGold === true);
  const nameless = new Set(opts.unseen ?? []);
  // Regression (a test player of Delve!, 2026-12-25): his own Rock Drill, at work since the turn before and shuffled back,
  // took health as "an unseen card". Only one drawn in this step is unseen as the doer of anything.
  const cameUp = new Set(opts.unseen === undefined ? [] : flat.flatMap((x) => (x.e.e === "cardMoved" && (x.e.from === "unseen" || x.e.from === "window") ? [x.e.card as number] : [])));
  const unseen = (uid: CardUid): string => (nameless.has(uid) ? "an unseen card" : named.card(uid));
  const n: Names = opts.unseen === undefined ? named : { ...named, card: unseen, source: (uid) => (cameUp.has(uid) ? unseen(uid) : named.card(uid)) };
  /** Cards by name, and how many of them nobody has seen. */
  const cardsSaid = (uids: readonly number[], by: string): string => {
    const k = uids.filter((u) => nameless.has(u)).length;
    return [...uids.filter((u) => !nameless.has(u)).map((u) => n.card(u as CardUid)), ...(k === 0 ? [] : [`${k} unseen ${k === 1 ? "card" : "cards"}`])].join(by);
  };
  /** A module's sentence about a card nobody has seen, with no name, tier or number of it. */
  const unnamed = (told: string, card: CardUid): string => {
    const name = before.run.deck.find((c) => c.uid === card)?.name;
    const at = name === undefined ? -1 : told.indexOf(name);
    return at < 0 ? told : capital(`${told.slice(0, at)}an unseen card${told.slice(at + name!.length).replace(/^( \([a-z ]+\))?( #\d+)?/, "")}`);
  };
  const { words: w, statuses } = vocabularyOf(after.words === undefined ? before : after);
  // Rule 77's HP loss names the status that took it: the game's one that does damage over time (or each, if several).
  const overTime = statusKit(statuses).byBehaviour.overTime.map((id) => statusNameIn(statuses, id)).join(" or ");
  const lines: string[] = [];
  let drawn: number[] = [];
  // Rules 166-168 (2026-12-04): a turn start's marks are said once the turn has started, from the later screen.
  let marksDue = false;
  const sayMarks = () => {
    marksDue = false;
    if (after.screen.view !== "encounter") return;
    lines.push(...marksLines(after.screen, n.card, w));
  };
  // A card whose name holds a comma ("Hello, Everybody!") is told apart by semicolons (beast T5 r3, S13: "You draw Duck,
  // Hello, Everybody!, Surprise!." read as two cards called Hello and Everybody!); a turn with none keeps its commas. The
  // separator is the turn's, not the line's: a shuffle in the middle of a draw splits it in two lines, and the second,
  // holding no such card, went back to commas (beast T5 r4, S27; ask T7-draw-separator).
  // Each turn's draw, by its place (the events before the step's first turn starts are the first): whether it says ";".
  const semis: boolean[] = [false];
  let turnAt = 0;
  const flushDraws = () => {
    if (drawn.length > 0) lines.push(`You draw ${cardsSaid(drawn, semis[turnAt] === true ? "; " : ", ")}.`);
    drawn = [];
  };
  // Rule 167: an Attack card marked to miss misses when played; the earlier screen says which.
  const missing = new Set(before.screen.view === "encounter" ? before.screen.hand.filter((h) => h.miss === "misses").map((h) => h.uid as number) : []);
  // Rule 13's energy refill opens each turn and the screen shows it; a gain a trigger makes after it is news.
  let triggeredThisTurnStart = false;
  let pool: PoolFrom = "spent";
  // Outside the spend a placing is a Fill's, unless it is the held symbols a kill's open beat takes (rule 28): from the
  // `held` event that takes them out until the next card is played (game2-check, 2026-12-04).
  let heldOut = false;
  // Said with the last step that fills, before what is put on him of the same spend; where he comes in later, at the end.
  let opens = opensHim(before, after);
  const lastFilled = flat.findLast((x) => x.e.e === "stepFilled")?.e;
  // A card that just joined the deck: its line waits for the move that puts it in a pile.
  const joined = new Map<number, { readonly at: number; readonly by: string; readonly leaves: string }>();
  // Enemies that came in during this step: their first intent is not a change.
  const arrivedNow = new Set<number>();
  for (const { e } of flat) {
    if (e.e === "turnStarted") semis.push(false);
    else if (e.e === "cardMoved" && e.to === "hand" && (e.from === "window" || e.from === "unseen") && n.card(e.card).includes(",")) semis[semis.length - 1] = true;
  }
  // A look that takes one card (core Choice `take`): what it showed, then the card she took; its game says where the rest go.
  const takes = (o: Observation): boolean => o.screen.view === "encounter" && o.screen.pending?.choice === "scryPlace" && o.screen.pending.take === 1;
  const looking = takes(after);
  const taking = takes(before);
  // A card taken from a list (core engine/pick.ts) is chosen and not drawn, from wherever it lay.
  const list = before.screen.view === "encounter" && before.screen.pending !== null && before.screen.pending.choice !== "scryPlace" ? (before.screen.pending.list?.cards.map((x) => x.card.uid) ?? []) : [];
  let took = false;
  /** A number's new total after a change: "(8)", or ", to 8" (Words.totals, HG). */
  const total = (n: number): string => (w.totals === "to" ? `, to ${n}` : ` (${n})`);
  /** Adds a card to the last line when it is the same kind of line ("Scry reveals A, B."), or starts one. */
  let grouped: { at: number; head: string; cards: number[] } | null = null;
  const group = (head: string, card: number): void => {
    if (grouped !== null && grouped.head === head && grouped.at === lines.length - 1) grouped.cards.push(card);
    else grouped = { at: lines.push("") - 1, head, cards: [card] };
    lines[grouped.at] = `${head} ${cardsSaid(grouped.cards, ", ")}.`;
  };
  const told = toldByModule(flat.map((x) => x.e));
  const listed = opts.asListed === true ? listedAs(before, after, n.enemy) : (x: string): string => x;
  for (const [at, { e, actor, within }] of flat.entries()) {
    if (told.has(at)) {
      if (e.e === "arrived") arrivedNow.add(e.enemy);
      continue;
    }
    if (e.e !== "cardMoved" || e.to !== "hand") flushDraws();
    if (marksDue && !within.includes("turnStart")) sayMarks();
    const by = actor === "" ? "" : `${actor}: `;
    const inSpend = within.includes("spend");
    switch (e.e) {
      case "cardMoved": {
        if (e.to === "resolving") heldOut = false;
        const join = joined.get(e.card);
        const pile = join === undefined || e.from !== "deck" ? null : pileName(e.to);
        if (join !== undefined && pile !== null) {
          // The Ragpicker's Rags said only "Bruise joins your deck", naming neither who nor which pile (tier 2 pilot 1, wording 14).
          const goes = ` goes ${pile}${join.leaves}.`, who = `${join.by}${n.card(e.card)}`;
          lines[join.at] = `${who}${goes}`;
          joined.delete(e.card);
          // Several of a kind, one after another, are one line: the four Cinders of a highball said the same four times (2026-12-26).
          const last = join.at === lines.length - 1 ? lines[join.at - 1] : undefined;
          const many = last === `${who}${goes}` ? 1 : last?.startsWith(`${who} ×`) === true && last.endsWith(goes) ? Number(last.slice(who.length + 2, -goes.length)) : 0;
          if (many > 0) lines.splice(join.at - 1, 2, `${who} ×${many + 1}${goes}`);
        } else if (taking && !took && e.from === "window" && e.to === "hand") {
          took = true;
          lines.push(`${n.card(e.card)} comes to your hand.`);
        } else if (list.includes(e.card) && !took && pileName(e.to) !== null) {
          took = true;
          lines.push(`${n.card(e.card)} ${e.to === "hand" ? "comes to your hand" : `goes ${pileName(e.to)!}`}.`);
        } else if (e.to === "hand" && (e.from === "window" || e.from === "unseen")) drawn.push(e.card);
        // A fight that starts with a card in the hand (core `newestInHand`).
        else if (e.to === "hand" && e.from === "deck" && join === undefined) lines.push(`${n.card(e.card)} is in your hand.`);
        else if (e.to === "taken") lines.push(`${n.enemy(e.by!)} takes ${n.card(e.card)}.`);
        else if (e.from === "taken") lines.push(`${n.card(e.card)} comes back${e.to === "hand" ? " to your hand" : ", to your discard pile"}.`);
        else if (e.to === "resolving" && missing.has(e.card)) lines.push(`${n.card(e.card)} misses.`);
        // Rules 86-87 (2026-12-06): a scry's cards show at once, so its reveals are one line, and so are its discards.
        else if (e.to === "revealed") group(looking ? "You look at" : "Scry reveals", e.card);
        else if (taking && e.from === "revealed" && e.to === "discard") break;
        else if (e.to === "discard" && (e.from === "revealed" || (e.from === "window" && !inSpend))) group("Scry discards", e.card);
        // Used up straight from the draw pile: no line of the card played says which card it was (2026-12-23).
        else if (e.to === "exhausted" && (e.from === "window" || e.from === "unseen")) group(`${w.exhaust ?? "Exhausted"}:`, e.card);
        break;
      }
      case "shuffled":
        if (opts.unseen !== undefined) for (const uid of e.order) nameless.add(uid);
        lines.push(e.from === "deck" ? `Your deck is shuffled into a draw pile of ${e.order.length}.` : `The ${w.discardPile?.toLowerCase() ?? "discard pile"} is shuffled into a new draw pile of ${e.order.length}.`);
        break;
      case "paired":
        lines.push(`${e.cards.map(n.card).join(" and ")} ${e.cards.length === 1 ? "is" : "are"} Paired.`);
        break;
      case "marked":
        // Rule 168's "an effect may give them back" (Hair of the Dog); a turn start's marks are said by sayMarks, and
        // marks that end with the turn are not news.
        if (within.includes("play") && !e.dead) lines.push(`${n.card(e.card)} gets its symbols back.`);
        break;
      case "handFull":
        lines.push("Your hand is full.");
        break;
      case "hit": {
        // A model player read "you take 5 (all into Block)" as 5 HP lost (playtest smoke-2026-12-03, line 3), so a hit says what reached HP.
        const you = e.target.unit === "player";
        const kind = e.attack ? "" : " (not an attack)";
        const hp = e.amount - (e.taken ?? 0) - e.absorbed;
        // The game's word for Block (Words.block): delve's Guard (T5 r3, LN32 (3)).
        const bw = blockWord(w);
        if (e.late === true) {
          lines.push(`${by}you are hit for ${e.amount}${kind}: ${[...(e.taken === undefined ? [] : [`${e.taken} ${w.takenBeforeBlock ?? `taken before ${bw}`}`]), ...(e.absorbed > 0 ? [`${e.absorbed} into ${bw}`] : []), `${hp} off your ${lostWord(w, you)} as your next turn ends`].join(", ")}.`);
          break;
        }
        // A module's step before Block (core mechanic.ts, ask T3-contract 1) took part of it first.
        // The game says where that share falls (Words.takenAfterBlock): before Block unless it names it after.
        if (w.hits === "reached") {
          lines.push(reachedLine(e, hitOutcome(flat, at, hp), by, actor, you ? "you" : n.unit(e.target), bw, w, n.does));
          break;
        }
        if (e.taken !== undefined) {
          const parts = w.takenAfterBlock === undefined ? `${e.taken} ${w.takenBeforeBlock ?? `taken before ${bw}`}, ${e.absorbed} into ${bw}` : `${e.absorbed} into ${bw}, ${e.taken} ${w.takenAfterBlock}`;
          // HG (ask T5-chassis-text 3): "you take 4: ..., 0 off your HP" said you took what nothing took off you.
          if (hp === 0) lines.push(`${by}${you ? "you take" : `${n.unit(e.target)} ${n.does(n.unit(e.target), "takes", "take")}`} nothing of ${e.amount}${kind}: ${parts}, 0 off ${you ? "your" : "its"} ${lostWord(w, you)}.`);
          else lines.push(`${by}${you ? "you take" : `${n.unit(e.target)} ${n.does(n.unit(e.target), "takes", "take")}`} ${e.amount}${kind}: ${parts}, ${hp} off ${you ? "your" : "its"} ${lostWord(w, you)}.`);
        }
        else if (e.absorbed === 0) lines.push(`${by}${you ? "you take" : `${n.unit(e.target)} ${n.does(n.unit(e.target), "takes", "take")}`} ${e.amount}${kind}.`);
        else if (hp === 0) lines.push(`${by}${you ? "your" : `${n.unit(e.target)}'s`} ${bw} stops all ${e.amount}${kind}; no ${lostWord(w, you)} lost.`);
        else lines.push(`${by}${you ? "you take" : `${n.unit(e.target)} ${n.does(n.unit(e.target), "takes", "take")}`} ${e.amount}${kind}: ${e.absorbed} into ${bw}, ${hp} off ${you ? "your" : "its"} ${lostWord(w, you)}.`);
        break;
      }
      case "hp":
        if (e.cause === "bleeding") lines.push(lossLine(e, n, overTime, w));
        if (e.cause === "late") lines.push(`You feel the blows of before: ${-e.delta} off your ${lostWord(w, true)}, to ${e.after}.`);
        // A foe's health coming back in the game's words for it (Words.foeRecovers): beast's "gets back 4 nerve".
        if (e.cause === "heal")
          lines.push(e.unit.unit === "player" ? `You heal ${e.delta}, to ${e.after}.` : w.foeRecovers === undefined ? `${n.unit(e.unit)} mends ${e.delta}, to ${e.after}.` : `${n.unit(e.unit)} ${w.foeRecovers} ${e.delta} ${lostWord(w, false)}, to ${e.after}.`);
        break;
      case "status":
        // "Goon 2: you have 2 Exposed." The line opens with a capital when no actor comes before it.
        if (e.delta !== 0) {
          // HG: a foe's own status is not led by its name again ("Salt-Eel 2 has 2 Rise.") where its acts are led by name.
          // A foe's state that ends is said as that foe's alone, never after another's colon (only-skating T5 r2,
          // looker-screen S2: "Sister of the Stair 1: Sister of the Stair 2's Ridden ends.").
          const endsOnFoe = e.after === 0 && w.statusEnds === "ends" && e.unit.unit === "enemy";
          const lead = endsOnFoe || (w.actorLead === "name" && e.unit.unit === "enemy" && n.unit(e.unit) === actor) ? "" : by;
          // A status that ends, said as a person says a state that is over, where the game says so (Words.statusEnds).
          if (e.after === 0 && w.statusEnds === "ends") lines.push(`${lead}${e.unit.unit === "player" ? (lead === "" ? "Your" : "your") : `${n.unit(e.unit)}'s`} ${statusNameIn(statuses, e.status)} ends.`);
          else if (e.after > 0 && w.statusCounts?.[e.status] === "none") {
            // A state on or off is said by its name alone (ask beast T5-status-count: "Hall Moth 1 has 1 Shaken.").
            const who = e.unit.unit === "player" ? `${lead === "" ? "You" : "you"} are` : `${n.unit(e.unit)} is`;
            lines.push(`${lead}${who} ${statusNameIn(statuses, e.status)}.`);
          } else {
            const who = e.unit.unit === "player" ? `${lead === "" ? "You" : "you"} have` : `${n.unit(e.unit)} has`;
            lines.push(`${lead}${who} ${e.after === 0 ? `no ${statusNameIn(statuses, e.status)}` : statusSaid(w, e.status, statusNameIn(statuses, e.status), e.after)}.`);
          }
        }
        break;
      case "drunk":
        lines.push(`Drunk ${e.after}.`);
        break;
      case "answered":
        if (e.bribe === true && e.card !== null) lines.push(`You pay ${n.unit({ unit: "enemy", uid: e.enemy })} off with ${n.card(e.card)}: this turn it does nothing.`);
        else lines.push(e.card === null ? `You pay ${n.unit({ unit: "enemy", uid: e.enemy })} ${sumSaid(w, e.gold)}: this turn it does nothing.` : `You answer ${n.unit({ unit: "enemy", uid: e.enemy })} with ${n.card(e.card)}${e.acts === true ? "." : `: ${e.ahead === true ? "next" : "this"} turn it does nothing.`}`);
        break;
      case "spendLimit":
        lines.push(`Spend limit ${e.delta > 0 ? "+" : ""}${e.delta} this ${e.lasts}.`);
        break;
      case "arrived":
        arrivedNow.add(e.enemy);
        lines.push(`${by}${e.cast ?? n.arrival(e.enemy, e.def, e.name)} arrives (${healthWord(w)} ${e.hp}).`);
        break;
      case "waveIn":
        // A wave that brings no one (rule 55's cap, a slot its flag leaves out) is not said to come in: its enemies are
        // the `arrived` events right after it (core waves.ts bringIn). The maintainer's ruling 20 (2026-12-04): "Words
        // that say something happened when nothing did are a lie."
        if (flat[at + 1]?.e.e === "arrived") lines.push(WAVE_IN[e.why]);
        break;
      case "beatOpened": {
        // Rule 183: the next steps open; the picture or who is in it may change with them (encounter v2 2.6).
        // A spend that opens the last beat can close the case in the same step, so the screen after it shows no beats: the
        // names come from the screen before it then (a Rewrite in between would change only the steps' goals).
        const shown = after.screen.view === "encounter" ? after.screen : before.screen.view === "encounter" ? before.screen : null;
        const opened = shown?.beats[e.beat]?.steps.map((x) => x.name) ?? [];
        lines.push(`Next: ${opened.join(" + ")}.${e.place === null ? "" : " The picture changes."}`);
        if (e.line !== null) lines.push(said(e.line, before, after, w, opts.content));
        break;
      }
      case "defeated": {
        const how = defeatHow(e);
        // Who has it now says so in its own words.
        if (how === "taken") break;
        const down = e.up !== undefined;
        const who = n.enemy(e.enemy);
        lines.push(`${who} ${how === "fled" ? n.does(who, "flees", "flee") : how === "caged" ? cagedWord(w) : down ? n.does(who, `goes down, and gets up as turn ${e.up} starts`, `go down, and get up as turn ${e.up} starts`) : n.does(who, "is defeated", "are defeated")}.`);
        break;
      }
      case "moved":
        lines.push(`${n.enemy(e.enemy)} moves to place ${e.at + 1} in the line.`);
        break;
      case "keptOut":
        lines.push(`Your ${blockWord(w)} keeps ${e.card === null ? "the rest of it" : `the ${e.card}`} out.`);
        break;
      case "stoodUp":
        lines.push(`${n.enemy(e.enemy)} gets up (${healthWord(w)} ${e.hp}).`);
        break;
      case "spent":
        pool = "spent";
        lines.push(`Spent ${e.cards.map(n.card).join(" + ")}: ${e.symbols.length === 0 ? "no symbols" : e.symbols.join(", ")}.`);
        break;
      case "pinned":
        lines.push(`You pin it on ${n.enemy(e.enemy)}: Fill ${e.total} when ${n.enemy(e.enemy)} is defeated or you make it flee.`);
        break;
      case "sleepsOn":
        lines.push(`You mean to sleep on it: end this turn with none of your spend limit used, and next turn ${twiceSaid(e.all)}.`);
        break;
      case "countsTwice":
        lines.push(`You slept on it: this turn ${twiceSaid(e.all)}.`);
        break;
      case "pinPaid":
        lines.push(`You had pinned it on ${n.enemy(e.enemy)}: Fill ${e.n}.`);
        break;
      case "hunch":
        pool = "spentHunch";
        lines.push(`Hunch: ${e.wilds} wild.`);
        break;
      case "floor":
        pool = "floor";
        lines.push(`None of the cards you spent fit: you get ${e.wilds} ${e.wilds === 1 ? "wild" : "wilds"}.`);
        break;
      case "matched":
        if (e.wilds > 0) {
          pool = "floor";
          lines.push(`Symbols that fit nothing, two by two: you get ${e.wilds} ${e.wilds === 1 ? "wild" : "wilds"}.`);
        }
        if (e.left === 1) lines.push("1 symbol that fits nothing waits for another.");
        break;
      case "placed":
        // Outside the spend a Fill places wilds (rule 38), or a beat a kill opened takes the held symbols (rule 28); a player
        // could not tell whether a card's Fill had happened.
        lines.push(`${inSpend ? "" : heldOut ? "Held: " : "Fill: "}${e.n} on ${n.step(e.step)} (${e.after}).`);
        break;
      case "symbolsLost":
        lines.push(lostLine(e.n, inSpend ? pool : heldOut ? "held" : "fill"));
        break;
      case "held":
        // Rule 28: what no open step took, held for a later step; taken out again as a beat opens, where its placings follow.
        if (e.added > 0) lines.push(`${e.added} held for a later step (${heldText(e.symbols, e.wilds)} in all).`);
        else if (e.added < 0 && !inSpend) heldOut = true;
        break;
      case "stepFilled": {
        lines.push(`${n.step(e.step)} is ${e.lost === true ? "lost" : "filled"}.`);
        if (opens !== null && e === lastFilled) {
          lines.push(opens);
          opens = null;
        }
        // Rule 175: a step's own line, said as it fills; rule 184: who it takes out of the picture.
        if (e.line !== undefined) lines.push(said(e.line, before, after, w, opts.content));
        // As the screen lists who stands there ("Not in the fight: ..."), so a name that is a crowd needs no verb of its own.
        if (e.leaves !== undefined) lines.push(`Out of the picture: ${leaving(e.leaves, before, opts.content)}.`);
        break;
      }
      case "rewritten":
        lines.push(`${n.step(e.step)} is Rewritten to ${e.to.name === n.step(e.step) ? (n.goals(e.step) ?? e.to.name) : e.to.name}.`);
        break;
      case "meter":
        lines.push(e.page !== true ? `The rival's meter: ${e.after}.` : e.after === null ? "The page is torn out. You owe nothing, whatever you sign." : e.after === 0 ? "A new page: you owe nothing." : `You owe ${e.after}.`);
        break;
      case "meterFull":
        lines.push("The rival's meter is full.");
        break;
      case "turnStarted":
        turnAt += 1;
        triggeredThisTurnStart = false;
        marksDue = true;
        missing.clear();
        lines.push(numbered ? `Turn ${e.turn}.` : TURN_RULE);
        break;
      case "encounterEnded": {
        // Rule 181: a case passed by fighting closes too, for the same rewards.
        const when = numbered ? ` on turn ${e.turn}` : "";
        lines.push(e.result === "loss" ? `You go down${when}.` : e.way === "unpaid" ? `${w.fightUnpaid ?? "The fight is over, and it pays you nothing"}${when}.` : e.way === "passed" ? `${w.fightPassed}${when}.` : `${w.fightWon}${when}.`);
        break;
      }
      case "gold":
        // A gain of nothing is not told (ask beast T4-money-words: a fight that pays no gold said "+0 gold" every time; the
        // maintainer's ruling 20: words that say something happened when nothing did are a lie). The money by the
        // game's word (Words.money).
        if (e.delta !== 0) lines.push(`${e.delta > 0 ? "+" : "-"}${sumSaid(w, Math.abs(e.delta))}, ${sumShort(w, e.after)} in all.`);
        break;
      case "flag": {
        // Players saw only the flag's id (tier 2 pilot 1, missing information 4).
        const meaning = n.flagMeaning(e.flag);
        // A flag the game names is said by its name, never its id (T5 r3, LN32 (3): "Flag set: *delve_warmth*").
        const name = n.flagName(e.flag);
        if (name === null && meaning !== null && opts.asListed === true) {
          lines.push(`Noted: ${meaning.replace(/\.$/, "")}.`);
          break;
        }
        lines.push(name !== null ? `${name}${meaning === null ? "." : `: ${meaning}`}` : `Flag set: *${e.flag}*${meaning === null ? "." : `: ${meaning}`}`);
        break;
      }
      case "relic":
        // A relic a step's reward gives as the case closes is drawn, not chosen (rule 43), unless the case names it; an elite's
        // is chosen of two on the reward screen since the maintainer's ruling 23 (2026-12-04), as a boss's of three (rules 100, 101).
        // The game's word for a relic (ask beast T7-relic-word: "Relic: The Biscuit Tin." where the game says trophy).
        lines.push(`${capital(relicWord(w))}${e.drawn === true ? ", drawn at random" : ""}: ${n.relic(e.relic)}.`);
        break;
      case "relicWorn":
        lines.push(`${n.relic(e.relic)} is used up.`);
        break;
      case "cardGained": {
        // What a foe set there is no card of hers: its own line says where it stands.
        if (e.foes === true) break;
        const leaves = e.lifetime === "run" ? "" : ` (it leaves at the end of the ${e.lifetime === "encounter" ? w.fight : e.lifetime})`;
        joined.set(e.card, { at: lines.length, by, leaves });
        lines.push(`${by}${n.card(e.card)} joins your deck${leaves}.`);
        break;
      }
      case "day":
        // A map's scenes of the row the day comes to are said by the screen after this step, which shows them (text.ts).
        lines.push(`Act ${e.act}, day ${e.day}.`);
        break;
      case "leadGone":
        if (e.why !== "followed") lines.push(leadGone(`“${e.title}”`, e.why, w));
        // A day whose one way was this lead went straight on to it (content `oneWay`): why, in the rule's own reason.
        else if (e.straightOn !== undefined) lines.push(`“${e.title}” ${e.straightOn === "one" ? "is the one way on today" : "cannot wait past today"}: you go straight to it.`);
        break;
      case "runEnded":
        lines.push(e.result === "won" ? "The run is won." : "The run is over.");
        break;
      case "told":
        // CaseDef.told: what the case's close tells, in the log (run-whole.md R1, R8); the hero's, named as the hero's
        // lines in a fight are, where the game's words say the close is the hero's (ask beast T5-close-speaker).
        lines.push(w.toldBy === "hero" ? `${w.hero}: “${e.says}”` : e.says);
        break;
      case "actEnded":
        // Rule 186: the closing cutscene of the act that ended, one line a picture, as the ending's.
        for (const p of e.panels) pictureLine(lines, p, opts.asListed === true ? { pictureKeys: "unsaid" } : w);
        break;
      case "actStarted":
        // Rule 186: the act card, its number and name, then its opening cutscene.
        lines.push(`ACT ${["ONE", "TWO", "THREE"][e.act - 1] ?? e.act}${w.actNames === false ? "" : `: ${e.name.toUpperCase()}`}.`);
        for (const p of e.panels) pictureLine(lines, p, opts.asListed === true ? { pictureKeys: "unsaid" } : w);
        break;
      case "ending":
        for (const p of e.panels) pictureLine(lines, p, opts.asListed === true ? { pictureKeys: "unsaid" } : w);
        break;
      case "block":
        // A loss of Block is a hit's "(n into Block)" or the turn's reset, which the screen shows.
        if (e.delta > 0) lines.push(e.unit.unit === "player" ? `${by}you gain ${e.delta} ${blockWord(w)}${total(e.after)}.` : `${n.unit(e.unit)} gains ${e.delta} ${blockWord(w)}${total(e.after)}.`);
        break;
      case "energy":
        // Where cards are paid for in money the two are one, and it has just been told (engine/energy.ts `paysGold`).
        if (e.delta > 0 && !paysGold && (within[within.length - 1] !== "turnStart" || triggeredThisTurnStart)) lines.push(`You gain ${e.delta} ${energyWord(w)} (${e.after}).`);
        break;
      case "triggered":
        triggeredThisTurnStart = true;
        lines.push(`${triggerName(n, e.by, w)} triggers.`);
        break;
      case "intent":
        // Intents rolled at a turn's start are on the screen; one a card changes mid-turn is news.
        if (within.includes("play") && e.actor !== null) {
          const now = n.intentNow(e.actor);
          // One that just came in had no intent to change (tune-midcheck, 2026-12-06).
          // A move lost is said in the game's words for it (Words.hesitates, HG), and then says nothing more: "will Hesitate: now
          // Hesitate" stood under Santa Claude's Basket (2026-12-25).
          const hesitates = w.hesitates ?? "will Hesitate";
          // Regression (a test player of Mothlight's, 2026-12-25): "Droplet 3 arrives. Droplet 3 intends Drip 10." read as a
          // blow of this turn, and one that has just come in makes none.
          const justIn = after.screen.view === "encounter" && after.screen.enemies.some((x) => x.uid === e.actor && x.justIn);
          if (arrivedNow.has(e.actor)) lines.push(`${n.enemy(e.actor)} ${e.hesitate ? hesitates : now === null ? "shows its intent" : justIn ? `makes no move this turn, and for the next intends ${now}` : `intends ${now}`}.`);
          else lines.push(`${n.enemy(e.actor)} ${e.hesitate ? hesitates : `changes its intent${now === null ? "" : `: now ${now}`}`}.`);
        }
        break;
      case "encounterStarted":
        lines.push(`${w.fightBegins}: ${opts.caseName?.(e.case) ?? n.caseName(e.case)}.`);
        // Rule 175: the opening line, before your first turn.
        if (e.opening !== null) lines.push(said(e.opening, before, after, w, opts.content));
        break;
      case "leadArrived":
        lines.push(`New lead: ${n.lead(e.lead)}${e.soured ? " (soured)" : ""}, open until day ${e.lastDay}.`);
        break;
      case "favor": {
        const f = (e.how === "owed" ? after.run : before.run).favors?.find((x) => x.favor === e.favor);
        const name = f?.name ?? e.favor;
        lines.push(e.how === "owed" ? `${name} owes you one.` : e.how === "letGo" ? `${name} no longer owes you one.` : `You and ${name} are even.`);
        break;
      }
      case "cardRemoved":
        if (e.foes !== true) lines.push(`${n.card(e.card)} leaves your deck.`);
        break;
      case "cardUpgraded": {
        // HG (ask T5-chassis-text 3): where the game words its tiers, a card raised says the tier it reaches ("Drive Home is
        // raised to bluesilver."); the first game's words none: "Jab+ is upgraded.".
        const raised = after.run.deck.find((c) => c.uid === e.card);
        lines.push(w.upgrade !== undefined ? `${raised?.name ?? n.card(e.card)} is ${w.upgrade.done.toLowerCase()}.` : raised?.tierMark.word == null ? `${n.card(e.card)} is upgraded.` : `${raised.name} is raised to ${raised.tierMark.word}.`);
        break;
      }
      case "mech":
        // A module's public event (core mechanic.ts emitMech), in the module's own words where it gives some (`tell`). An
        // event its module tells as "" is a quiet mark for the log's readers and says no line (last-train's `firing`, T5 r2).
        if (e.told !== "" && !foundOutLater(e)) lines.push(e.told !== undefined && nameless.has(e.about?.card ?? -1) ? unnamed(listed(e.told), e.about!.card!) : (e.told === undefined ? undefined : listed(e.told)) ?? `${e.by}: ${e.ev}${e.n === 1 ? "" : ` ${e.n}`}.`);
        break;
      case "piece":
        // Rules 190-192: a piece goes into the kit (a case's find, the carried chalk, the boss's top-up), and an elite's
        // puts out the one it replaces (rule 191).
        lines.push(e.replaced === null ? `Kit: ${e.piece.name}.` : `Kit: ${e.piece.name}, in place of ${e.replaced.name}.`);
        break;
      case "pieceRefused":
        // Rule 190: the kit did not take the case's find, or you left it for what the full kit holds; its gold follows.
        lines.push(before.screen.view === "study" ? `Left behind: ${e.find.name}.` : `Your kit has no room for ${e.find.name}.`);
        break;
      default:
        break;
    }
  }
  flushDraws();
  if (marksDue) sayMarks();
  if (opens !== null) lines.push(opens);
  return lines.map((l) => l.charAt(0).toUpperCase() + l.slice(1));
}
