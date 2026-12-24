// The rest of a position: what the search's keys (model.ts nodeKey, outcomeKey) once left out, so that two plays that
// differed only there counted as one position and the search dropped the second unseen (found 2026-12-22). Above all it is
// what a game's own rules keep. A module's state is plain data the engine never reads (core state.ts `mech`), and it decides
// what a play does next: the bars of a cage, where a card was laid, the tricks landed in a row.

import type { CardUid, EncSim, Json, Mechanic } from "@yard/core";
import { deckKey } from "./deck-change.ts";
import type { JsonRecord } from "./fingerprint.ts";
import { Fingerprint, RECORD } from "./fingerprint.ts";

/** The engine's part for modules; the oldest builds this file is laid into (kit-mend.ts) have none. */
const modulesIn = (es: EncSim) => (es.game.rules as Partial<EncSim["game"]["rules"]>).mechanics;

type Kept = { readonly mech?: Readonly<Record<string, Json>>; readonly held?: Json };

/**
 * A record of a card, or of what a card made, says what it is in words (`card` or `key`) and which one it is by numbers:
 * its uid in this deck (`uid`, or `card` beside a `key`), and a number the module gave it (`id` beside a `key`). Two
 * copies of one card are one outcome, so the numbers go. In a game whose modules list moves of their own, a record that
 * has the card's number alone says which card it is by its name and tier; the others' keys stay as they were.
 */
class WithoutCopies extends Fingerprint {
  /** Whether what was put in hangs on the deck too, a card's number having been read there. */
  readDeck = false;
  private readonly deck: EncSim["run"]["deck"];
  private readonly named: boolean;

  constructor(es: EncSim) {
    super();
    this.deck = es.run.deck;
    // moves.ts `listsMoves`, said here: this file is laid into builds that have no moves.ts (kit-mend.ts).
    this.named = modulesIn(es)?.defining.plays !== undefined;
  }

  protected override byName(v: JsonRecord, names: readonly string[]): this {
    const { card } = v;
    const keyed = typeof v["key"] === "string";
    if (keyed || typeof card === "string") {
      const which = (k: string): boolean => typeof v[k] === "number" && (k === "uid" || (keyed && (k === "card" || k === "id")));
      const left = names.filter((k) => v[k] !== undefined && !which(k));
      return this.members(left, left.map((k) => v[k]));
    }
    if (this.named && typeof card === "number") {
      const is = this.deck[card as CardUid];
      this.readDeck = true;
      if (is !== undefined) return super.byName({ ...v, card: `${is.card}@${is.tier}` }, names);
    }
    return super.byName(v, names);
  }
}

// A module's state in the run is given anew and never changed in place (core clone.ts), so it is read once.
const runParts = new WeakMap<object, Fingerprint>();
const runPartsAlike = new WeakMap<object, Fingerprint>();

/** A module's part of the run, by itself. */
function runPart(es: EncSim, part: Json, alike: boolean): Fingerprint {
  if (typeof part !== "object" || part === null) return new Fingerprint().json(part);
  const read = alike ? runPartsAlike : runParts;
  const known = read.get(part);
  if (known !== undefined) return known;
  const f = alike ? new WithoutCopies(es) : new Fingerprint();
  f.json(part);
  if (!(f instanceof WithoutCopies && f.readDeck)) read.set(part, f);
  return f;
}

/** The modules' states in this fight and in the run; `alike`, each as its module says they decide the rest (core mechanic.ts `position`), or whole. */
function putModules(f: Fingerprint, es: EncSim, alike: boolean): void {
  const fight = (es.enc as Kept).mech;
  const run = (es.run as Kept).mech;
  const modules = alike ? modulesIn(es) : undefined;
  /** What the module says of itself in place of both its states, where it does. */
  const says = (id: string): Mechanic["position"] => (modules === undefined || fight?.[id] === undefined ? undefined : modules.defining.id === id ? modules.defining.position : modules.risk?.id === id ? modules.risk.position : undefined);
  f.whole(fight === undefined ? 0 : RECORD);
  for (const id in fight) {
    const position = says(id);
    f.text(id).json(position === undefined ? fight[id]! : position(es, fight[id]!, run?.[id] ?? null));
  }
  f.whole(run === undefined ? 0 : RECORD);
  for (const id in run) if (says(id) === undefined) f.text(id).other(runPart(es, run[id]!, alike));
}

/**
 * Every module's state, in the fight and in the run, the rooms the modules hold open, the effects stored for a later turn,
 * the cards a shuffle leaves out this turn, the gold a play can move, and the cards it takes from the run for good.
 * `alike` reads two copies of one card as the same (for outcomeKey), so a stored effect goes by what it does and the cards
 * left out by how many they are, and takes a module's word for what of its state decides the rest.
 */
export function restKey(es: EncSim, alike = false): string {
  const { delayed, turnState } = es.enc;
  const out = turnState.out ?? [];
  const f = alike ? new WithoutCopies(es) : new Fingerprint();
  f.json(es.run.gold);
  if (alike) f.whole(out.length);
  else f.wholes(out.length < 2 ? out : [...out].sort((a, b) => a - b));
  f.whole(delayed.length);
  if (delayed.length > 0) f.other(new Fingerprint().json((alike ? delayed.map((d) => [d.effect, d.turn]) : delayed) as unknown as Json));
  putModules(f, es, alike);
  f.json((es.enc as Kept).held);
  return `|${f}${deckKey(es, alike)}`;
}
