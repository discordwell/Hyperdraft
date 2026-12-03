// Legal actions by name, and parsing a typed command back to one (Tier 2:
// "the legal actions by name"). Unit: protocol (U7).
//
// Names are built from the Observation alone, so a player is never told a
// name for something it cannot see.

import type { Action, Game, GameState, LegalAction, Observation } from "@yard/core";
import { observe } from "@yard/core";

export type NamedAction = { readonly name: string; readonly legal: LegalAction };

type Lookup = {
  readonly card: (uid: number) => string;
  readonly enemy: (uid: number) => string;
};

function lookupOf(obs: Observation): Lookup {
  const cards = new Map<number, string>();
  for (const c of obs.run.deck) cards.set(c.uid, `${c.name}${c.upgraded ? "+" : ""} #${c.uid}`);
  const enemies = new Map<number, string>();
  if (obs.screen.view === "encounter") for (const e of obs.screen.enemies) enemies.set(e.uid, `${e.cast ?? e.name} ${e.uid}`);
  return {
    card: (uid) => cards.get(uid) ?? `card #${uid}`,
    enemy: (uid) => enemies.get(uid) ?? `enemy ${uid}`,
  };
}

function nameOf(obs: Observation, look: Lookup, a: Action): string {
  const screen = obs.screen;
  switch (a.t) {
    case "play":
      return `play ${look.card(a.card)}${a.target === null ? "" : ` -> ${look.enemy(a.target)}`}`;
    case "endTurn": {
      const first = a.optionalFirst ? ", optional step first" : "";
      if (a.spend.length === 0) return `end turn${first}`;
      return `spend ${a.spend.map(look.card).join(" + ")}${first}`;
    }
    case "scryPlace":
      return a.at === "discard" ? "scry: discard" : `scry: window ${a.at}`;
    case "chooseCard": {
      const pending = screen.view === "encounter" ? screen.pending : null;
      const verb = pending?.choice === "exhaustFromHand" ? "exhaust" : "put on top";
      return `${verb} ${look.card(a.card)}`;
    }
    case "doneChoosing":
      return "exhaust no more";
    case "follow": {
      const lead = screen.view === "board" ? screen.leads.find((l) => l.lead === a.lead) : undefined;
      const title = lead?.title ?? a.lead;
      const route = a.route === null ? undefined : (lead?.routes[a.route] ?? `route ${a.route + 1}`);
      return route === undefined ? `follow ${title}` : `follow ${title} by ${route}`;
    }
    case "offDuty":
      return a.what;
    case "walkBeat":
      return "walk the beat";
    case "takeCard": {
      const offer = screen.view === "reward" && screen.choice.choice === "card" ? screen.choice.options.find((o) => o.card === a.card) : undefined;
      return `take ${offer === undefined ? a.card : `${offer.name}${offer.upgraded ? "+" : ""}`}`;
    }
    case "skipCard":
      return "skip the card";
    case "takeRelic": {
      const relic = screen.view === "reward" && screen.choice.choice === "bossRelic" ? screen.choice.options.find((r) => r.relic === a.relic) : undefined;
      return `take ${relic?.name ?? a.relic}`;
    }
    case "buyCard": {
      const item = screen.view === "fence" ? screen.cards.find((c) => c.card.card === a.card && !c.sold) : undefined;
      return item === undefined ? `buy ${a.card}` : `buy ${item.card.name}${item.card.upgraded ? "+" : ""} for ${item.price}`;
    }
    case "buyRelic": {
      const item = screen.view === "fence" ? screen.relics.find((r) => r.relic === a.relic) : undefined;
      return item === undefined ? `buy ${a.relic}` : `buy ${item.name} for ${item.price}`;
    }
    case "removeCard": {
      const price = screen.view === "fence" ? ` for ${screen.removalPrice}` : "";
      return `remove ${look.card(a.card)}${price}`;
    }
    case "leaveFence":
      return "leave the fence";
    case "upgrade":
      return `upgrade ${look.card(a.card)}`;
    case "finishStudy":
      return "finish studying";
  }
}

/** Names for the observation's legal actions, in their order. A name two actions share gets the action's key appended. */
export function actionNames(obs: Observation): NamedAction[] {
  const look = lookupOf(obs);
  const named = obs.legal.map((legal) => ({ name: nameOf(obs, look, legal.action), legal }));
  const seen = new Map<string, number>();
  for (const n of named) seen.set(n.name, (seen.get(n.name) ?? 0) + 1);
  return named.map((n) => ((seen.get(n.name) ?? 0) > 1 ? { name: `${n.name} [${n.legal.key}]`, legal: n.legal } : n));
}

/**
 * Stable, readable names: "play Jab #3 -> Sewer Rat 1", "spend Snoop #6 + Shot of Rye #7",
 * "end turn", "scry: window 0", "follow The Gray Homburg", "rest". Unique within a state.
 */
export function nameActions(game: Game, state: GameState, legal: readonly LegalAction[]): NamedAction[] {
  return actionNames({ ...observe(game, state), legal });
}

export type ParseResult = { readonly ok: true; readonly legal: LegalAction } | { readonly ok: false; readonly error: string };

/** Accepts the action's number in the list (from 1, as the screen shows it), its exact name, or its ActionKey. */
export function parseCommand(input: string, named: readonly NamedAction[]): ParseResult {
  const s = input.trim();
  if (s === "") return { ok: false, error: "empty command" };
  if (/^\d+$/.test(s)) {
    const n = Number(s);
    const hit = named[n - 1];
    if (n >= 1 && hit !== undefined) return { ok: true, legal: hit.legal };
    return { ok: false, error: `no action ${s}: choose 1 to ${named.length}` };
  }
  const exact = named.find((n) => n.name === s) ?? named.find((n) => n.legal.key === s);
  if (exact !== undefined) return { ok: true, legal: exact.legal };
  // Case and spacing are loose, and so is the order of spent cards (rule 27: the order never matters).
  const canon = (name: string) => {
    const t = name.toLowerCase().replace(/\s+/g, " ").trim();
    const m = /^spend (.*?)(, optional step first)?$/.exec(t);
    if (m === null) return t;
    return `spend ${m[1]!.split(" + ").map((p) => p.trim()).sort().join(" + ")}${m[2] ?? ""}`;
  };
  const want = canon(s);
  const loose = named.filter((n) => canon(n.name) === want);
  if (loose.length === 1) return { ok: true, legal: loose[0]!.legal };
  return { ok: false, error: `unknown command "${s}": type an action's number, its name, or its key` };
}
