// The videos (../../videos; 2026-12-27): before each act he picks one of three to shoot in it. Each is one rule for that
// act's cage and one thing it counts, and pays a gift for each plaque it reached as the act's boss falls. Their numbers are
// in videos-numbers.ts.
//
// - What the run keeps is `CageRun.video`. It is there only in a run begun with the videos on (`startVideos`), so every other
//   run is what it was: nothing here is asked, nothing is written.
// - The pick is an act of the board that has to be taken before anything else is offered (core `HubOffer.forced`).
// - What a fight keeps is `CageState.video`, there while a video's rule holds in it (`videoInto`). The rules ask it in one
//   line each: rules.ts (the door, the burst, the push, the turn's end), pays.ts and words.ts.

import type { CardUid, Effect, EncSim, EnemyId, HubOffer, RelicId, RngKey, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, canPlayCard, caseDef, defOf, enemyId, faceNow, gainGold, relicPool, rngKeys, rollFrom, rollOffered, toExhausted } from "../../../../packages/core/src/index.ts";
import { PREFIX } from "../../content/keys.ts";
import { VIDEOS } from "../../videos/index.ts";
import type { CageRun, CageState } from "../types.ts";
import { DARE } from "../types.ts";
import { ruleCtx } from "./data.ts";
import { foesEnter } from "./foes/index.ts";
import { lastActOf } from "./last-fight.ts";
import { isLetIn, placesLeft } from "./let-in.ts";
import { oneHandOf } from "./one-hand.ts";
import { pointOf } from "./point.ts";
import { cagePort, sizeOf } from "./port.ts";
import { caged, headsOf, loose, short } from "./rules.ts";
import { goesOn } from "./to-come.ts";
import { cellPay } from "./value.ts";
import type { Plaque } from "./videos-numbers.ts";
import { COUNTS_TO, GIFTS, LAST_TO_LEAVE, ONE_MORE, PLAQUES } from "./videos-numbers.ts";

/** One who stays in the cage (LAST TO LEAVE THE CAGE): by enemy id, and the rooms it has come through since it was shut in. */
export type Sitter = { readonly enemy: string; readonly rooms: number };

/** The video of one act: what it has counted, who stays in the cage, and while nobody does, who got out last. LAST TO LEAVE counts the longest stay of the act. `gold`: the trophies its gold plaque gave. */
export type Shooting = { readonly id: string; readonly act: number; readonly n: number; readonly sits?: Sitter; readonly left?: Sitter; readonly gold?: readonly RelicId[] };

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
  /** LAST TO LEAVE THE CAGE: nobody stays there now, and the next thing a door shuts in will. Never against the act's boss, with whom the act ends. */
  waits?: true;
  /** Who stays in the cage, by uid. */
  sits?: Sitter & { readonly uid: number };
  /** Who got out in this fight, the last of them. */
  left?: Sitter;
  /** The act ends with this room, so nobody else stays after whoever does. */
  final?: true;
  /** ONE MORE!: those he has called to the door who are in the room still, by uid; how many he has called in this fight, and the last one's kind. */
  called?: number[];
  calls?: { readonly n: number; readonly last: string };
  /** SUBSCRIBERS PICK: the card of his hand the viewers have marked, by uid, until he has played one this turn. */
  marked?: number;
  /** The card he plays works twice: true until its first noise has landed, and then what that one was. */
  twice?: true | Noise;
};
/** What a card's Loud came to: how loud it landed, and how much of it was held back. */
type Noise = { readonly landed: number; readonly hushed: number };

const LAST = "last-to-leave", MORE = "one-more", PICK = "subscribers-pick";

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

/** Three to pick from: those never shot first, then those shot longest ago, none shot in this run, and no two that ask the same of him. Where only one is left, the first he shot in this run is there again, so he has a choice. */
export function videosOffered({ before, shot }: Pick<VideoRun, "before" | "shot">): readonly string[] {
  const left = Object.keys(VIDEOS).filter((id) => !shot.includes(id));
  const inTurn = [...left.filter((id) => !before.includes(id)), ...before.filter((id) => left.includes(id))];
  const out: string[] = [];
  for (const id of inTurn) if (out.length < 3 && !out.some((x) => VIDEOS[x]!.asks === VIDEOS[id]!.asks)) out.push(id);
  return out.length === 1 ? [...out, ...shot.slice(0, 1)] : out;
}

/** Those shot in this run that are not offered before act `act`, each with the act it was shot in: one an act up to this one, but for a first run's first. */
export function videosShot(video: Pick<VideoRun, "before" | "shot">, act: number): readonly { readonly id: string; readonly act: number }[] {
  const offered = videosOffered(video);
  return video.shot.map((id, i) => ({ id, act: act - video.shot.length + i })).filter((x) => !offered.includes(x.id));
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

/** What a fight starts with of the act's video, and who stays in the cage as it opens. None in a room one hand long, where everybody sleeps. */
export function videoInto(es: EncSim, s: CageState, kept: CageRun | null): void {
  const now = shootingIn(kept?.video, es.run.act);
  if (now === undefined || oneHandOf(es.game, es.enc.caseId) !== null) return;
  const video: VideoFight = { id: now.id, n: 0 };
  s.video = video;
  if (now.id !== LAST) return;
  if (caseDef(es.game.content, es.enc.caseId).tier === "boss") video.final = true;
  if (now.sits !== undefined) {
    const id: EnemyId = enemyId(now.sits.enemy);
    const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, left: 0, beside: true }) as unknown as number;
    video.sits = { ...now.sits, uid };
    s.inCage.push(uid);
  } else if (video.final !== true) video.waits = true;
}


/** Whether a thing sits in the cage all act: no door shuts it in, and only a burst lets it out. */
export const sits = (s: Pick<CageState, "video">, uid: number): boolean => s.video?.sits?.uid === uid;
/** The heads he counts as beside whoever a door shuts in. */
export const sitsHeads = (s: Pick<CageState, "video">): number => (s.video?.sits === undefined ? 0 : LAST_TO_LEAVE.heads);
/** How much harder than its own a thing pushes. */
export const sitsHarder = (s: Pick<CageState, "video">, uid: number): number => (sits(s, uid) ? s.video!.sits!.rooms * LAST_TO_LEAVE.harder : 0);
/** What of these a door that shuts now leaves sitting in the cage: the first that ran in, where nobody sits there yet. */
export const sitsDown = (s: Pick<CageState, "video">, who: readonly number[]): number | undefined => (s.video?.waits === true ? who[0] : undefined);
/** Whoever stays in the cage gets out, and the next thing shut in takes its place where the act goes on past this room. */
export function sitsNoMore(video: VideoFight): void {
  if (video.sits === undefined) return;
  const { enemy, rooms } = video.sits;
  delete video.sits;
  video.left = { enemy, rooms };
  if (video.final !== true) video.waits = true;
}
/** He calms down as a turn starts: he pushes harder for that turn's noise alone. */
export function sitsCalm(s: CageState): void {
  if (s.video?.sits !== undefined) delete s.panic[String(s.video.sits.uid)];
}

/**
 * ONE MORE!: who would come if he called one now, by enemy id, seen before he calls; null while he can't. He can while
 * everything is in, the bars hold, nobody is still to come and the floor has a place left. Never the one he called last.
 */
export function callsNow(es: EncSim, s: CageState): EnemyId | null {
  if (s.video?.id !== MORE || s.gate !== undefined || goesOn(es, s) || placesLeft(es, s) === 0) return null;
  const port = cagePort(es, null);
  if (loose(s, port).length > 0 || caged(s, port).length === 0 || short(s, port, ruleCtx(es)) > 0) return null;
  const { n, last } = s.video.calls ?? { n: 0, last: null };
  const pool = (ONE_MORE.calls[es.run.act] ?? []).map((k) => enemyId(`${PREFIX}${k}`)).filter((id) => id !== last);
  return rollFrom(es.run, rngKeys.calls(es.enc.key, CALLS_FROM + n), pool, String) ?? null;
}
/** Its rolls stand apart from those of what calls somebody in by a move of its own (rng-keys.ts `calls`). */
const CALLS_FROM = 1000;

/** The act that calls one more, in his turn: `mech:cage:one-more`. */
export const callsMore = {
  menu: (es: EncSim, s: CageState): readonly string[] => (callsNow(es, s) === null ? [] : [MORE]),
  problem: (es: EncSim, s: CageState, payload: string): string | null => (payload === MORE && callsNow(es, s) !== null ? null : "you can call one more once everything is in the cage, nobody is still to come and the bars hold"),
  name: (es: EncSim, s: CageState): string => ((id) => (id === null ? "One more" : `One more: call ${es.game.content.enemies[id]!.name} to the door`))(callsNow(es, s)),
  /** Whoever comes is none of the room's own, as whoever moved in from an earlier fight is not. */
  apply: (es: EncSim, s: CageState): void => {
    const enemy = callsNow(es, s);
    if (enemy === null) return;
    const port = cagePort(es, null), uid = port.bring(enemy);
    (s.video!.called ??= []).push(uid);
    s.video!.calls = { n: (s.video!.calls?.n ?? 0) + 1, last: enemy };
    s.cameAlong = [...(s.cameAlong ?? []), { uid, enemy }];
    foesEnter(pointOf(es, s));
    port.emit("arrived", 1, uid);
  },
};

/** Whom he called that is not in the cage yet: the door stays open for it, and with nobody it shuts as ever. */
export const awaited = (s: Pick<CageState, "video" | "inCage">): number | null => s.video?.called?.find((uid) => !s.inCage.includes(uid)) ?? null;
/** Whether he called this one to the door. */
export const isCalled = (s: Pick<CageState, "video">, uid: number): boolean => s.video?.called?.includes(uid) === true;
/** The heads a thing counts as in the cage before any card makes it more. */
export const ownHeads = (s: Pick<CageState, "video">, uid: number): number => (isCalled(s, uid) ? ONE_MORE.heads : 1);
/** A door shuts on these: those he called among them are what the video counts. */
export function countsShut(s: Pick<CageState, "video">, who: readonly number[]): void {
  if (s.video?.called !== undefined) s.video.n += who.filter((uid) => isCalled(s, uid)).length;
}

/**
 * SUBSCRIBERS PICK: once his hand is dealt the viewers mark one card in it that he can play now. Never one that is only in his
 * way, nor one that takes a dare, which taken twice is still one dare.
 */
export function viewersMark(es: EncSim, s: CageState): void {
  if (s.video?.id !== PICK) return;
  const pool = es.enc.piles.hand.map((h) => h.uid).filter((uid) => defOf(es.game, es.run, uid).type !== "junk" && canPlayCard(es, uid) && faceNow(es, uid)?.effect.some((op) => op.op === "mech" && op.id === DARE) === false);
  const card = rollFrom(es.run, rngKeys.calls(es.enc.key, MARKS_FROM + es.enc.turn), pool, String);
  if (card === undefined) delete s.video.marked;
  else s.video.marked = card as unknown as number;
}
/** Its rolls stand apart from those of ONE MORE! too. */
const MARKS_FROM = 2000;
/** The marked card, while it is in his hand. */
const markedIn = (es: EncSim, s: Pick<CageState, "video">): CardUid | undefined => es.enc.piles.hand.find((h) => (h.uid as unknown as number) === s.video?.marked)?.uid;
/** What a card of his does as he plays it: the turn's first all it says twice where it is the marked one, and any other uses that one up. */
export function viewersPlay(es: EncSim, s: CageState, card: CardUid, effect: Effect): Effect {
  if (s.video?.marked === undefined) return effect;
  const other = markedIn(es, s), first = s.video.marked === (card as unknown as number);
  delete s.video.marked;
  if (first) {
    s.video.n += 1;
    s.video.twice = true;
    cagePort(es, card).emit("worksTwice", 2);
    return [...effect, ...effect];
  }
  if (other !== undefined) {
    cagePort(es, other).emit("passedOver", 1);
    toExhausted(es, other);
  }
  return effect;
}

/** Whether the card he plays has worked once and works once more. */
export const worksOnceMore = (s: Pick<CageState, "video">): boolean => s.video?.twice !== undefined;
/**
 * A card is done with its noise: what it made, as loud as it got; null after the first of two, for a card that works twice is one card.
 * Regression (2026-12-28): it was two to whoever counts his cards, so SCP-966 was gone for the second half, and SCP-3125 took twice as many.
 */
export function doneWith({ video }: Pick<CageState, "video">, noise: Noise): Noise | null {
  const first = video?.twice;
  if (video === undefined || first === undefined) return noise;
  if (first === true) {
    video.twice = noise;
    return null;
  }
  delete video.twice;
  return { landed: Math.max(first.landed, noise.landed), hushed: first.hushed + noise.hushed };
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
  const { sits: _, left: __, ...rest } = now, left = fight.left ?? now.left;
  if (fight.sits === undefined) return { ...rest, n: now.n + fight.n, ...(left === undefined ? {} : { left }) };
  // One more room for whoever stays, and never less than the longest before it.
  const rooms = fight.sits.rooms + 1;
  return { ...rest, n: Math.max(now.n, rooms), sits: { enemy: fight.sits.enemy, rooms } };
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
  const gold = !reached.includes("gold") ? null : rollOffered(es.game, es.run, trophyKey(es.run.act), relicPool(es.game, es.run, ["common", "uncommon", "rare"]), GIFTS.gold.trophies, 0);
  if (gold !== null) es.enc.bonusRewards.push({ grant: "relicOf", relics: gold });
  if (reached.includes("diamond")) es.enc.bonusRewards.push({ grant: "card", tier: "rare" });
  const paid = reached.includes("silver") ? GIFTS.silver.money : 0;
  if (paid > 0) gainGold(es, paid);
  return { video: { ...video, now: gold === null ? then : { ...then, gold } }, paid };
}

/** Whom he can call to the door now, seen before he does (ONE MORE!); `pays`: what the cell pays with it in there too. */
export type Call = { readonly enemy: string; readonly name: string; readonly nerve: number; readonly push: number; readonly pays: number };
function callView(es: EncSim, s: CageState): Call | null {
  const enemy = es.enc.outcome !== null ? null : callsNow(es, s);
  if (enemy === null) return null;
  const port = cagePort(es, null), ctx = ruleCtx(es);
  const heads = caged(s, port).reduce((n, th) => n + (isLetIn(s, th.uid) ? 0 : headsOf(s, th, ctx)), ONE_MORE.heads);
  return { enemy, name: es.game.content.enemies[enemy]!.name, ...sizeOf(es, enemy), pays: cellPay({ heads }) };
}

/** The act's video as a page shows it now: what it has counted, this fight's in it; who stays in the cage, by uid in a fight; and while nobody does, who got out last, `last` where the act ends with this room; and the trophies its gold plaque gave. Null with none. */
export type VideoView = { readonly id: string; readonly n: number; readonly sits?: Sitter & { readonly uid?: number }; readonly left?: Sitter & { readonly last?: true }; readonly calls?: Call; /** The card of his hand the viewers have marked. */ readonly marked?: number; readonly gold?: readonly string[] };
export function videoView(run: Pick<RunState, "act">, kept: CageRun | null, s: CageState | null, es: EncSim | null): VideoView | null {
  const now = shootingIn(kept?.video, run.act);
  if (now === undefined) return null;
  const calls = es === null || s === null ? null : callView(es, s), fight = s?.video, marked = es === null || s === null ? undefined : (markedIn(es, s) as unknown as number | undefined);
  const sits = fight === undefined ? now.sits : fight.sits, left = sits === undefined ? (fight?.left ?? now.left) : undefined;
  return { ...(calls === null ? {} : { calls }), ...(marked === undefined ? {} : { marked }), ...(now.gold === undefined ? {} : { gold: now.gold }), id: now.id, n: now.n + (fight?.n ?? 0), ...(sits === undefined ? {} : { sits }), ...(left === undefined ? {} : { left: { ...left, ...(fight?.final === true ? { last: true as const } : {}) } }) };
}
