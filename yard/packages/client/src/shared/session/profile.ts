// The player's profile (SPEC §3.6): core's Profile (rule 150), which newRun
// reads to choose Act 1's cold open, plus what Room 9 needs. Applied once,
// when `runEnded` commits.

import type { ActNo, DealId, Game, GameState, LogEntry, Profile } from "@yard/core";
import { NEW_PROFILE, dealNamed, parseDealBook, profileAfterRun } from "@yard/core";

export type ClientProfile = Profile & {
  /** One entry per lost run, in order: the act it ended in (Room 9's scene order, SPEC §7.8). */
  readonly deaths: readonly { readonly act: ActNo }[];
  /** Who struck the blow that ended the last run; none after a won one. He stands in the doorway behind Augie on the title. */
  readonly beatenBy?: Beater | undefined;
  /** Room 9 scenes already played; each plays once. */
  readonly room9Seen: readonly string[];
  /**
   * The version of the run's intro last shown to its last panel (story v3 7.1; `INTRO_VERSION`): 0 for none. The panels
   * play while it is below the content's version, so a new intro reaches every profile once.
   */
  readonly introSeen: number;
  /** The pictures between two acts already shown, each as `sceneKey` names it: a scene plays while one of its pictures is new. */
  readonly scenesSeen?: readonly string[];
  /** First-time teaching lines already shown, by id (§8); each shows once a profile. */
  readonly taught: readonly string[];
  /**
   * The people whose name has shown under their face, by who they are (a person or bust id): a name shows the first time a
   * profile meets that person, on a plate, a line's face or a lead card, and not again (BUILD-WORDS W9, 2026-12-09).
   */
  readonly named: readonly string[];
  /** The last run won as each witness tells it, by who tells it (the game's deal). */
  readonly signed?: Readonly<Record<DealId, Statement>>;
  readonly lately?: Lately;
};

/**
 * Who told the last two runs, newest first (null for Augie), and whom Strand called: over the newest of them (`called`),
 * and the last time before it (`before`). He says no remark twice in a row, and sends nobody back where he has just been.
 */
export type Lately = { readonly tellers: readonly (DealId | null)[]; readonly called?: DealId; readonly before?: DealId };

/** A run a witness has signed: its cases, those closed by beating everybody, its cards, and the kind of deck it mostly was, if it was one. */
export type Statement = { readonly cases: number; readonly byHand: number; readonly cards: number; readonly mostly?: string };

/** An enemy, and the name he was cast under. */
export type Beater = { readonly enemy: string; readonly cast: string | null };

/** The enemy whose act ended a run: the last to act in the step that lost it, from the fight as that step found it. */
export function beaterOf(before: GameState, events: readonly LogEntry[], nameOf: (enemy: string) => string): Beater | undefined {
  if (before.screen.screen !== "encounter") return undefined;
  const acts = (entries: readonly LogEntry[]): readonly string[] => entries.flatMap((e) => ("block" in e ? (e.block === "enemyAct" ? [e.label] : acts(e.children)) : []));
  const last = acts(events).at(-1);
  const his = before.screen.enc.enemies.find((e) => !e.justIn && nameOf(e.enemy) === last);
  return his === undefined ? undefined : { enemy: his.enemy, cast: his.cast };
}

/**
 * The profile has pressed an enemy and seen its moves: its plates stop saying so (VOICE.md rule 7, a note that teaches
 * shows once a profile; the words build's cold look, 2026-12-09: every enemy hover repeated it).
 */
export const ENEMY_PRESS = "enemy-press";

export const NEW_CLIENT_PROFILE: ClientProfile = { ...NEW_PROFILE, deaths: [], room9Seen: [], introSeen: 0, taught: [], named: [] };

/** The profile once a run has ended. */
export function afterRunEnded(profile: ClientProfile, state: GameState, result: "won" | "lost", beatenBy: Beater | undefined, game: Game): ClientProfile {
  const core = profileAfterRun(profile, state, game);
  const witness = result === "won" ? dealNamed(game, state.run.tuning) : null;
  const signed = witness === null ? {} : { signed: { ...profile.signed, [witness.id]: statementOf(game, state) } };
  const was = profile.lately;
  const before = was?.called ?? was?.before;
  const lately: Lately = { tellers: [dealNamed(game, state.run.tuning)?.id ?? null, ...(was?.tellers ?? [])].slice(0, 2), ...(before === undefined ? {} : { before }) };
  return { ...profile, ...core, ...signed, lately, beatenBy: result === "lost" ? beatenBy : undefined, deaths: result === "lost" ? [...profile.deaths, { act: state.run.act }] : profile.deaths };
}

/** The share of a deck, in ten, that one kind must hold before it is "mostly" that. */
const MOSTLY = 4;

function statementOf(game: Game, state: GameState): Statement {
  const { closed, byFists } = state.run;
  const deck = Object.values(state.run.deck);
  const kinds = (game.deckKinds ?? []).map((k) => ({ name: k.name, n: deck.filter((c) => k.cards.includes(c.card)).length })).sort((a, b) => b.n - a.n);
  const top = kinds[0];
  return { cases: closed.length, byHand: byFists ?? 0, cards: deck.length, ...(top !== undefined && top.n * 10 >= deck.length * MOSTLY ? { mostly: top.name } : {}) };
}

function parseSigned(raw: unknown): Readonly<Record<DealId, Statement>> {
  if (typeof raw !== "object" || raw === null) return {};
  return Object.fromEntries(
    Object.entries(raw).flatMap(([id, v]) => {
      const s = v as Partial<Statement> | null;
      if (typeof s?.cases !== "number" || typeof s.byHand !== "number" || typeof s.cards !== "number") return [];
      return [[id, { cases: s.cases, byHand: s.byHand, cards: s.cards, ...(typeof s.mostly === "string" ? { mostly: s.mostly } : {}) }]];
    }),
  );
}

function parseLately(raw: unknown): { readonly lately?: Lately } {
  const l = raw as Partial<Lately> | null | undefined;
  if (!Array.isArray(l?.tellers)) return {};
  return { lately: { tellers: l.tellers.map((t: unknown) => (typeof t === "string" ? t : null)).slice(0, 2), ...(typeof l.called === "string" ? { called: l.called } : {}), ...(typeof l.before === "string" ? { before: l.before } : {}) } };
}

/** A profile read from storage, with any missing field filled in. */
export function parseProfile(raw: unknown): ClientProfile {
  if (typeof raw !== "object" || raw === null) return NEW_CLIENT_PROFILE;
  const r = raw as Partial<ClientProfile>;
  return {
    runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0,
    coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [],
    ...(typeof r.met === "object" && r.met !== null ? { met: r.met } : {}),
    ...(r.deals === undefined ? {} : { deals: parseDealBook(r.deals) }),
    ...(r.signed === undefined ? {} : { signed: parseSigned(r.signed) }),
    ...parseLately(r.lately),
    deaths: Array.isArray(r.deaths) ? r.deaths : [],
    ...(typeof r.beatenBy?.enemy === "string" ? { beatenBy: { enemy: r.beatenBy.enemy, cast: r.beatenBy.cast ?? null } } : {}),
    room9Seen: Array.isArray(r.room9Seen) ? r.room9Seen : [],
    // A profile saved before the intro had versions stored `true`, for the first intro.
    introSeen: introSeenOf(r.introSeen),
    ...(Array.isArray(r.scenesSeen) ? { scenesSeen: r.scenesSeen.filter((t): t is string => typeof t === "string") } : {}),
    taught: Array.isArray(r.taught) ? r.taught.filter((t): t is string => typeof t === "string") : [],
    named: Array.isArray(r.named) ? r.named.filter((t): t is string => typeof t === "string") : [],
  };
}

/** The intro version a stored profile saw: a count as stored, `true` from the build before versions as 1, else 0. */
function introSeenOf(v: unknown): number {
  if (v === true) return 1;
  return typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : 0;
}
