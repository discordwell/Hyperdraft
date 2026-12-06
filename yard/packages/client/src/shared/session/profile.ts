// The player's profile (SPEC §3.6): core's Profile (rule 150), which newRun
// reads to choose Act 1's cold open, plus what Room 9 needs. Applied once,
// when `runEnded` commits.

import type { ActNo, GameState, Profile } from "@yard/core";
import { NEW_PROFILE, profileAfterRun } from "@yard/core";

export type ClientProfile = Profile & {
  /** One entry per lost run, in order: the act it ended in (Room 9's scene order, SPEC §7.8). */
  readonly deaths: readonly { readonly act: ActNo }[];
  /** Room 9 scenes already played; each plays once. */
  readonly room9Seen: readonly string[];
  /** The run's opening panels have played (office-and-city.md §1.2): a returning player gets the freeze and the card. */
  readonly introSeen: boolean;
  /** First-time teaching lines already shown, by id (§8); each shows once a profile. */
  readonly taught: readonly string[];
};

export const NEW_CLIENT_PROFILE: ClientProfile = { ...NEW_PROFILE, deaths: [], room9Seen: [], introSeen: false, taught: [] };

/** The profile once a run has ended. */
export function afterRunEnded(profile: ClientProfile, state: GameState, result: "won" | "lost"): ClientProfile {
  const core = profileAfterRun(profile, state);
  return { ...profile, ...core, deaths: result === "lost" ? [...profile.deaths, { act: state.run.act }] : profile.deaths };
}

/** A profile read from storage, with any missing field filled in. */
export function parseProfile(raw: unknown): ClientProfile {
  if (typeof raw !== "object" || raw === null) return NEW_CLIENT_PROFILE;
  const r = raw as Partial<ClientProfile>;
  return {
    runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0,
    coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [],
    deaths: Array.isArray(r.deaths) ? r.deaths : [],
    room9Seen: Array.isArray(r.room9Seen) ? r.room9Seen : [],
    introSeen: r.introSeen === true,
    taught: Array.isArray(r.taught) ? r.taught.filter((t): t is string => typeof t === "string") : [],
  };
}
