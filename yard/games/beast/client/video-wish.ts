// The videos' switch: `?video` in the page's address has every new run begin with them (mechanics/cage/videos.ts), and
// `?video=last-to-leave` has Act 1 shot as that one, with nothing to pick. `?video=pick` asks before Act 1 in a first run too.
// Without it a run is begun as it always was.
//
// The wish goes with the profile a run starts from, for that is what a run is told again by (the shell's kept runs): the engine
// reads it there (acts.ts `runOf`), and it is taken off the profile that is kept, so that the next run asks the address again.

import type { FlagId, Profile } from "../../../packages/core/src/index.ts";
import { flagId } from "../../../packages/core/src/index.ts";
import { VIDEO_FLAGS, videoFlag } from "../mechanics/cage/videos.ts";
import { VIDEOS } from "../videos/index.ts";

type Wishing = Profile & { readonly video?: string };

/** What the address asks: nothing, or what stands behind `video`, "" where nothing does. */
function asked(): string | undefined {
  if (typeof location === "undefined") return undefined;
  return new URLSearchParams(location.search).get("video") ?? undefined;
}

/** A profile with the wish the address makes now, or the one it came with (`raw`: a kept run's own start). */
export function wishing(profile: Profile, raw: unknown = null): Profile {
  const own = (raw as Partial<Wishing> | null)?.video, video = typeof own === "string" ? own : asked();
  return video === undefined ? profile : ({ ...profile, video } as Wishing);
}

/** The profile as it is kept: without the wish. */
export function unwished(profile: Profile): Profile {
  if (!("video" in profile)) return profile;
  const { video: _, ...rest } = profile as Wishing;
  return rest;
}

/** The flags a new run starts with for the wish of its profile; none where it has none. */
export function videoFlags(profile: Profile): { readonly flags?: readonly FlagId[] } {
  const { video, met = {}, runsPlayed } = profile as Wishing;
  if (video === undefined) return {};
  const before = Object.entries(met).filter(([id]) => VIDEOS[id] !== undefined).sort((a, b) => a[1] - b[1]).map(([id]) => videoFlag("before", id));
  const first = VIDEOS[video] !== undefined ? [videoFlag("first", video)] : video !== "pick" && runsPlayed === 0 && Object.keys(met).length === 0 ? [VIDEO_FLAGS.late] : [];
  return { flags: [VIDEO_FLAGS.on, ...first, ...before].map((f) => flagId(f)) };
}
