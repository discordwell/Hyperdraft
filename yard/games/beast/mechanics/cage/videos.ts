// The videos (../../videos; 2026-12-27): before each act he picks one of three to shoot in it. Each is one rule for that
// act's cage and one thing it counts, and pays a gift for each plaque it reached as the act's boss falls. Their numbers are
// in videos-numbers.ts.
//
// - What the run keeps is `CageRun.video`. It is there only in a run begun with the videos on (`startVideos`), so every other
//   run is what it was: nothing here is asked, nothing is written.
// - The pick is an act of the board that has to be taken before anything else is offered (core `HubOffer.forced`).
// - What a fight keeps is `CageState.video`, there while a video's rule holds in it (`videoInto`). The rules ask it in one
//   line each: rules.ts (the door, the burst, the push, the turn's end), pays.ts and words.ts.

import type { EncSim, EnemyId, HubOffer, RngKey, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, caseDef, enemyId, gainGold, relicPool, rngKeys, rollOffered } from "../../../../packages/core/src/index.ts";
import { VIDEOS } from "../../videos/index.ts";
import type { CageRun, CageState } from "../types.ts";
import { lastActOf } from "./last-fight.ts";
import { oneHandOf } from "./one-hand.ts";
import type { Plaque } from "./videos-numbers.ts";
import { COUNTS_TO, GIFTS, LAST_TO_LEAVE, PLAQUES } from "./videos-numbers.ts";

/** Whoever sits in the cage all act (LAST TO LEAVE THE CAGE): by enemy id, and the rooms he has come through since he was shut in. */
export type Sitter = { readonly enemy: string; readonly rooms: number };

/** The video of one act: what it has counted, whether its rule is over before the act is, and who sits in the cage. */
export type Shooting = { readonly id: string; readonly act: number; readonly n: number; readonly over?: true; readonly sits?: Sitter };

/** What a run with videos keeps. */
export type VideoRun = {
  /** Those he shot in earlier runs, the longest ago first. */
  readonly before: readonly string[];
  /** Those shot in this run, in order. */
  readonly shot: readonly string[];
  /** His first run of all: none is asked for before Act 1. */
  readonly late?: true;
  /** The one of the act he is in, or of the act before it while he has not picked. */
  readonly now?: Shooting;
};

/** What a fight keeps of the video shot in it. `n`: what it has counted in this fight. */
export type VideoFight = {
  readonly id: string;
  n: number;
  /** LAST TO LEAVE THE CAGE: nobody sits there yet, and the first thing a door shuts in will. */
  waits?: true;
  /** Who sits in the cage, by uid, and how much harder he pushes than he would. */
  sits?: { readonly uid: number; readonly enemy: string; readonly harder: number };
  /** He got out, so the video is over with what it had counted. */
  over?: true;
};

const LAST = "last-to-leave";

// ---- the run ---------------------------------------------------------------------------------------------------------

/** The flags a new run starts with where the videos are on (client/video-wish.ts): on; his first run; the one Act 1 is shot as; and one for each he has shot, the longest ago first. */
export const VIDEO_FLAGS = { on: "beast_video", late: "beast_video_late" } as const;
/** The flag that names one of them: a flag's name has no dash (core `flagId`). */
export const videoFlag = (what: "first" | "before", id: string): string => `${VIDEO_FLAGS.on}_${what}_${id.replaceAll("-", "_")}`;

/** What a new run keeps of the videos: nothing where they are off. */
export function startVideos(run: Pick<RunState, "flags" | "act">): Pick<CageRun, "video"> {
  const flags = run.flags as readonly string[], named = (what: "first" | "before"): string[] => flags.flatMap((f) => Object.keys(VIDEOS).filter((id) => f === videoFlag(what, id)));
  if (!flags.includes(VIDEO_FLAGS.on)) return {};
  const [first] = named("first");
  return {
    video: {
      before: named("before"),
      shot: first === undefined ? [] : [first],
      ...(flags.includes(VIDEO_FLAGS.late) ? { late: true as const } : {}),
      ...(first === undefined ? {} : { now: { id: first, act: run.act, n: 0 } }),
    },
  };
}

/** The video shot in the act he is in, or undefined. */
export const shootingIn = (video: VideoRun | undefined, act: number): Shooting | undefined => (video?.now?.act === act ? video.now : undefined);

/** Three to pick from: those never shot first, then those shot longest ago, none shot in this run, and no two that ask the same of him. */
export function videosOffered({ before, shot }: Pick<VideoRun, "before" | "shot">): readonly string[] {
  const left = Object.keys(VIDEOS).filter((id) => !shot.includes(id));
  const inTurn = [...left.filter((id) => !before.includes(id)), ...before.filter((id) => left.includes(id))];
  const out: string[] = [];
  for (const id of inTurn) if (out.length < 3 && !out.some((x) => VIDEOS[x]!.asks === VIDEOS[id]!.asks)) out.push(id);
  return out;
}

/** What the board's act that shoots a video is called: `mech:cage:shoot-<id>`. */
export const SHOOT = "shoot-";

/** The videos the board asks for now: before an act's first room, in a run with videos, until he has picked. */
export const picksVideo = {
  menu: (run: RunState, kept: CageRun | null): readonly HubOffer[] => {
    const video = kept?.video;
    if (video === undefined || run.map === undefined || run.map.at !== null || shootingIn(video, run.act) !== undefined || (video.late === true && run.act === 1)) return [];
    return videosOffered(video).map((id) => ({ payload: `${SHOOT}${id}`, name: VIDEOS[id]!.name, price: "", gives: VIDEOS[id]!.rule, forced: true }));
  },
  /** Shoots one, or null for a payload that is none of them. What was shot is remembered past the run as whatever a run has asked him is (core `RunState.asked`). */
  apply: (sim: Sim, kept: CageRun, payload: string): CageRun | null => {
    const id = payload.startsWith(SHOOT) ? payload.slice(SHOOT.length) : null, { run } = sim.state;
    if (id === null || kept.video === undefined || VIDEOS[id] === undefined) return null;
    run.asked = [...(run.asked ?? []), id];
    return { ...kept, video: { ...kept.video, shot: [...kept.video.shot, id], now: { id, act: run.act, n: 0 } } };
  },
};

// ---- a fight ---------------------------------------------------------------------------------------------------------

/** What a fight starts with of the act's video, and who sits in the cage as it opens. None in a room one hand long, where everybody sleeps. */
export function videoInto(es: EncSim, s: CageState, kept: CageRun | null): void {
  const now = shootingIn(kept?.video, es.run.act);
  if (now === undefined || now.over === true || oneHandOf(es.game, es.enc.caseId) !== null) return;
  const video: VideoFight = { id: now.id, n: 0 };
  s.video = video;
  if (now.id !== LAST) return;
  if (now.sits !== undefined) {
    const id: EnemyId = enemyId(now.sits.enemy);
    const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, left: 0, beside: true }) as unknown as number;
    video.sits = { uid, enemy: now.sits.enemy, harder: now.sits.rooms * LAST_TO_LEAVE.harder };
    s.inCage.push(uid);
  } else if (caseDef(es.game.content, es.enc.caseId).tier !== "boss") video.waits = true;
}

/** Whether a thing sits in the cage all act: no door shuts it in, and only a burst lets it out. */
export const sits = (s: Pick<CageState, "video">, uid: number): boolean => s.video?.sits?.uid === uid;
/** The heads he counts as beside whoever a door shuts in. */
export const sitsHeads = (s: Pick<CageState, "video">): number => (s.video?.sits === undefined ? 0 : LAST_TO_LEAVE.heads);
/** How much harder than its own a thing pushes. */
export const sitsHarder = (s: Pick<CageState, "video">, uid: number): number => (sits(s, uid) ? s.video!.sits!.harder : 0);
/** What of these a door that shuts now leaves sitting in the cage: the first that ran in, where nobody sits there yet. */
export const sitsDown = (s: Pick<CageState, "video">, who: readonly number[]): number | undefined => (s.video?.waits === true ? who[0] : undefined);
/** He calms down as a turn starts: he pushes harder for that turn's noise alone. */
export function sitsCalm(s: CageState): void {
  if (s.video?.sits !== undefined) delete s.panic[String(s.video.sits.uid)];
}

/** What losing him is worth to the players that search. */
export const videoValue = (s: Pick<CageState, "video">): number => (s.video?.sits === undefined ? 0 : LAST_TO_LEAVE.worth);

// ---- what it counted, and what that pays ----------------------------------------------------------------------------------

/** The plaques a count has reached. */
export const plaquesAt = (id: string, n: number): readonly Plaque[] => PLAQUES.filter((p) => n >= COUNTS_TO[id]![p]);

/** The act's video as this fight leaves it, won or lost. */
function after(s: CageState | null, now: Shooting, won: boolean): Shooting {
  const fight = s?.video;
  if (fight === undefined || !won) return now;
  const n = now.n + fight.n + (fight.sits === undefined ? 0 : 1);
  const { sits: _, ...rest } = now;
  if (fight.over === true) return { ...rest, n, over: true };
  return { ...rest, n, ...(fight.sits === undefined ? {} : { sits: { enemy: fight.sits.enemy, rooms: (now.sits?.rooms ?? 0) + 1 } }) };
}

/** Two trophies on the act's own roll. */
const trophyKey = (act: number): RngKey => rngKeys.dealGives("video", act);

/**
 * The run's videos as a fight closes: what this one counted, and, as the act's boss falls, a gift for each plaque reached.
 * The last act's boss ends the run and pays nothing, so there each plaque pays in the room that reached it.
 * They come as every other of the game's do, on its own pages after the fight's own (core `RewardGrant`); `paid` is the prize money.
 */
export function closeVideo(es: EncSim, s: CageState | null, kept: CageRun): { readonly video?: VideoRun; readonly paid: number } {
  const { video } = kept, now = shootingIn(video, es.run.act), won = es.enc.outcome === "victory";
  if (video === undefined) return { paid: 0 };
  if (now === undefined) return { video, paid: 0 };
  const then = after(s, now, won), boss = won && caseDef(es.game.content, es.enc.caseId).tier === "boss";
  const paidBefore = plaquesAt(now.id, now.n), last = es.run.act === lastActOf(es.game);
  const reached = last ? plaquesAt(then.id, then.n).filter((p) => !paidBefore.includes(p)) : boss ? plaquesAt(then.id, then.n) : [];
  if (reached.includes("gold")) {
    const relics = rollOffered(es.game, es.run, trophyKey(es.run.act), relicPool(es.game, es.run, ["common", "uncommon", "rare"]), GIFTS.gold.trophies, 0);
    es.enc.bonusRewards.push({ grant: "relicOf", relics });
  }
  if (reached.includes("diamond")) es.enc.bonusRewards.push({ grant: "card", tier: "rare" });
  const paid = reached.includes("silver") ? GIFTS.silver.money : 0;
  if (paid > 0) gainGold(es, paid);
  return { video: { ...video, now: then }, paid };
}

/** The act's video as a page shows it now: what it has counted, this fight's in it, and whether it is over. Null with none. */
export type VideoView = { readonly id: string; readonly n: number; readonly over: boolean; readonly sits: string | null };
export function videoView(run: Pick<RunState, "act">, kept: CageRun | null, s: CageState | null): VideoView | null {
  const now = shootingIn(kept?.video, run.act);
  if (now === undefined) return null;
  return { id: now.id, n: now.n + (s?.video?.n ?? 0), over: now.over === true || s?.video?.over === true, sits: s?.video?.sits?.enemy ?? now.sits?.enemy ?? null };
}
