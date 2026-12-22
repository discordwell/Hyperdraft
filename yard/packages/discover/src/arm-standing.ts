// Changed-only arms (harness unit HZ-b, LN378; standing.ts says what a reading rests on): the census's and the growth
// measure's arms of whole runs, each kept from the result it replaces where what it rests on stands, played where not.

import { existsSync, readFileSync } from "node:fs";
import type { BotSpec, GameRef } from "@yard/sim";
import type { ArmSample, Stood } from "./breadth.ts";
import type { ArmResult, CensusArm, PackedArm } from "./census.ts";
import type { CensusRun } from "./census.ts";
import { packArms, scoreOf, unpackArms, wonOf } from "./census.ts";
import type { CensusInput } from "./census-read.ts";
import { playArms } from "./census-read.ts";
import { estimate } from "./stats.ts";
import type { ContentParts, Fate, MakeMode, Making, ReadOn, RestsOn, SampleRead } from "./standing.ts";
import { allWhy, fateOf, howOf, makingLines, sampleRead } from "./standing.ts";

/** Arms of a paired sample: at most this many readings, on the measure's first blocks of seeds. */
export const SAMPLE_READINGS = 4;
export const SAMPLE_BLOCKS = 3;
/** Kept arms played again, one block each, to prove a kept reading is the one a play now makes. */
export const REPLAY_ARMS = 2;

/**
 * An arm as a result keeps it, with what it rests on, what it was read on (absent in a result made before), and how far
 * its sample went (breadth.ts, harness unit IB: its runs of the full sample, its interval, settled or not; absent in a
 * result made before). Kept beside census.ts's own shapes, not in them, so that a change here is no change to the
 * players' code.
 */
export type StampedArm = ArmResult & { readonly rests?: RestsOn; readonly read?: ReadOn; readonly sample?: ArmSample };

type Stamps = { readonly rests?: RestsOn; readonly read?: ReadOn; readonly sample?: ArmSample };
const stampsOf = (a: Stamps): Stamps => ({ ...(a.rests === undefined ? {} : { rests: a.rests }), ...(a.read === undefined ? {} : { read: a.read }), ...(a.sample === undefined ? {} : { sample: a.sample }) });

/** Arms packed as a result file keeps them (census.ts packArms), each with its stamps. */
export function packStamped(arms: readonly StampedArm[]): (PackedArm & Stamps)[] {
  return packArms(arms).map((p, i) => ({ ...p, ...stampsOf(arms[i]!) }));
}

/** Arms read from a result file (census.ts unpackArms), each with its stamps. */
export function unpackStamped(arms: readonly (PackedArm & Stamps)[]): StampedArm[] {
  return unpackArms(arms).map((a, i) => ({ ...a, ...stampsOf(arms[i]!) }));
}

/** The cards an arm's runs can hold: its own, and the whole pool for a drafter that takes cards. */
export const ownCardsOf = (arm: CensusArm, pool: readonly string[]): readonly string[] => (arm.draft === "none" ? arm.added : [...arm.added, ...pool]);

/**
 * What one chunk of an arm rests on of the content (harness unit IB, item 3): what every run meets and the arm's own
 * cards, as a reading does (standing.ts). A fix round that retunes one card leaves every chunk of every other arm in the
 * cache; the whole content's hash, which keyed them before, sent all of them cold.
 */
export function armContent(parts: ContentParts): (arm: CensusArm) => string {
  const memo = new Map<string, string>();
  return (arm) => {
    const k = JSON.stringify([arm.added, arm.draft === "none" ? "none" : "takes"]);
    let v = memo.get(k);
    if (v === undefined) memo.set(k, (v = `${parts.base}|${parts.own(ownCardsOf(arm, parts.pool))}`));
    return v;
  };
}

type Want = { readonly arm: CensusArm; readonly bot: BotSpec };
type Play = Pick<CensusInput, "pool" | "ref" | "difficulty" | "runs" | "seedPool" | "from" | "per" | "engine" | "parts">;

export type ArmStanding = {
  readonly tool: string;
  readonly mode: MakeMode;
  readonly parts: ContentParts;
  readonly engine: string;
  readonly players: string;
  /** The result this one replaces (its arms unpacked), or null. */
  readonly was: {
    readonly engineHash: string;
    readonly playerHash: string;
    readonly contentHash: string;
    readonly seeds: { readonly pool: string; readonly from: number; readonly runs: number };
    readonly players: readonly { readonly name: string; readonly spec: BotSpec }[];
    readonly arms: readonly StampedArm[];
  } | null;
  /**
   * The content an earlier result that names nothing it rests on was read on (made before changed-only measures), when
   * it is known (`--was`): its arms are stamped from it. With none, such a result stands only on the tree's own content.
   */
  readonly wasParts?: ContentParts;
  /** The arm a reading of `id` is taken against (the census's dead card, the growth's taking none), or null for none. */
  readonly against: (id: string) => string | null;
  readonly now: string;
};

/** Keeps or plays arms, wave after wave, and says how each was come by. */
export class ArmStander {
  private readonly s: ArmStanding;
  private readonly old: ReadonlyMap<string, StampedArm>;
  /** The content an unstamped earlier result was read on, to stamp its arms from; null where it is stamped or unknown. */
  private readonly legacy: ContentParts | null;
  private whyAll: string | null;
  private sharedStands: boolean | null = null;
  private readonly made: { id: string; why: string }[] = [];
  private readonly stood: { id: string; on: string; at: string; same: boolean }[] = [];
  private sample: SampleRead | null = null;
  private replay: Making["replay"] = null;

  constructor(s: ArmStanding) {
    this.s = s;
    this.old = new Map((s.was?.arms ?? []).map((a) => [a.arm.id, a] as const));
    const stamped = s.was !== null && s.was.arms.length > 0 && s.was.arms.every((a) => a.rests !== undefined);
    this.legacy = stamped || s.was === null ? null : s.was.contentHash === s.parts.hash ? s.parts : (s.wasParts ?? null);
    this.whyAll = allWhy(s.was, s.engine, s.players, stamped || this.legacy !== null);
  }

  /** What a kept arm rests on: its own stamp, or one made from the content an unstamped result was read on. */
  private wasRests(x: Play, w: Want, now: RestsOn): RestsOn | undefined {
    const was = this.old.get(w.arm.id);
    if (was === undefined) return undefined;
    if (was.rests !== undefined || this.legacy === null) return was.rests;
    const r = this.s.was!;
    const asked = JSON.stringify(was.arm) === JSON.stringify(w.arm) && r.seeds.pool === x.seedPool && r.seeds.from === x.from && r.seeds.runs === x.runs && JSON.stringify(r.players.find((p) => p.name === w.arm.player)?.spec) === JSON.stringify(w.bot);
    return { how: asked ? now.how : "another", own: this.legacy.own(this.ownCards(w.arm)), base: this.legacy.base, engine: r.engineHash, players: r.playerHash };
  }

  private ownCards(arm: CensusArm): readonly string[] {
    return ownCardsOf(arm, this.s.parts.pool);
  }

  /** What an arm asked of `x` rests on. */
  restsOf(x: Play, w: Want): RestsOn {
    const ref: GameRef = x.ref;
    const how = howOf({ tool: this.s.tool, ref, arm: w.arm, bot: w.bot, difficulty: x.difficulty, seeds: { pool: x.seedPool, from: x.from, runs: x.runs }, per: x.per, engine: x.engine, parts: x.parts?.file ?? null });
    // A drafter that takes cards may take any card of the pool: its arm rests on all of them.
    const own = this.s.parts.own(this.ownCards(w.arm));
    return { how, own, base: this.s.parts.base, engine: this.s.engine, players: this.s.players };
  }

  /**
   * The arms of one wave, each kept from the result this one replaces or to be played (breadth.ts plays them, pass by
   * pass): a kept arm whose stamp is the tree's may be widened, its runs being the runs a play now makes; one standing
   * on changed shared content stays as it was read.
   */
  async stand(x: Play, wants: readonly Want[]): Promise<Stood[]> {
    const rests = wants.map((w) => this.restsOf(x, w));
    const was = wants.map((w, i) => this.wasRests(x, w, rests[i]!));
    let fates: Fate[] = wants.map((_, i) => (this.whyAll !== null ? { kind: "make", why: this.whyAll } : fateOf(rests[i]!, was[i])));
    if (this.whyAll === null && this.replay === null) {
      const same = wants.filter((_, i) => fates[i]!.kind === "same");
      if (same.length > 0) await this.replayKept(x, same);
      if (this.whyAll !== null) fates = wants.map(() => ({ kind: "make", why: this.whyAll! }));
    }
    const shared = wants.filter((_, i) => fates[i]!.kind === "shared");
    if (shared.length > 0 && this.s.mode === "changed" && this.sharedStands === null) await this.sampleShared(x, shared);
    const read: ReadOn = { on: this.s.parts.hash, at: this.s.now };
    return wants.map((w, i): Stood => {
      const f = fates[i]!;
      const kept = this.old.get(w.arm.id);
      if (kept !== undefined && kept.runs.length > 0 && (f.kind === "same" || (f.kind === "shared" && this.s.mode === "changed" && this.sharedStands === true))) {
        this.stood.push({ id: w.arm.id, on: kept.read?.on ?? this.s.was!.contentHash, at: kept.read?.at ?? "", same: f.kind === "same" });
        // A reading standing on changed shared content keeps its old stamp, so the next round weighs it again.
        return { kept: { ...kept, rests: was[i]!, read: kept.read ?? { on: this.s.was!.contentHash, at: "" } }, widen: f.kind === "same", rests: rests[i]!, read };
      }
      const why = kept !== undefined && kept.runs.length === 0 && f.kind !== "make" ? "not read before: the earlier start's budget ended first" : f.kind === "make" ? f.why : f.kind === "shared" ? (this.s.mode === "full" ? "what every run meets changed, and the measure was asked in full" : "what every run meets changed past the noise") : "kept reading not found";
      this.made.push({ id: w.arm.id, why });
      return { kept: null, widen: true, rests: rests[i]!, read };
    });
  }

  /** Plays up to REPLAY_ARMS kept arms on their first block and holds each to its kept runs; any difference makes all again. */
  private async replayKept(x: Play, same: readonly Want[]): Promise<void> {
    const n = Math.min(x.runs, Math.max(1, x.per));
    // Only an arm that holds its first block can be held to it: a result written part way through a pass (breadth.ts)
    // keeps arms with no runs yet, and one of them played again would differ from its nothing (the IB check).
    const held = same.filter((w) => (this.old.get(w.arm.id)?.runs.length ?? 0) >= n);
    const pick = [...held.filter((w) => /:base$|:draft:none$/.test(w.arm.id)), ...held.filter((w) => !/:base$|:draft:none$/.test(w.arm.id))].slice(0, REPLAY_ARMS);
    if (pick.length === 0) return;
    const again = await playArms({ ...x, runs: n }, pick);
    const differs = again.filter((a) => {
      const was = this.old.get(a.arm.id)!;
      return JSON.stringify(a.runs) !== JSON.stringify(was.runs.slice(0, n));
    });
    this.replay = { ids: pick.map((w) => w.arm.id), runs: n, same: differs.length === 0 };
    if (differs.length > 0) this.whyAll = `a kept reading played again on this tree came out otherwise (${differs.map((a) => a.arm.id).join(", ")}), so what it rests on is not all named: every reading made again`;
  }

  /** The paired sample: a few shared readings and the arms they are read against, played again on their first seeds. */
  private async sampleShared(x: Play, shared: readonly Want[]): Promise<void> {
    const ids = new Set(shared.map((w) => w.arm.id));
    const readable = shared.filter((w) => {
      const ref = this.s.against(w.arm.id);
      return this.old.has(w.arm.id) && (ref === null || (ids.has(ref) && this.old.has(ref)));
    });
    const step = Math.max(1, Math.floor(readable.length / SAMPLE_READINGS));
    const picked = readable.filter((_, i) => i % step === 0).slice(0, SAMPLE_READINGS);
    const refs = [...new Set(picked.map((w) => this.s.against(w.arm.id)).filter((r): r is string => r !== null))];
    const arms = [...picked, ...shared.filter((w) => refs.includes(w.arm.id) && !picked.includes(w))];
    const runs = Math.min(x.runs, Math.max(1, x.per) * SAMPLE_BLOCKS);
    const played = arms.length === 0 ? [] : await playArms({ ...x, runs }, arms);
    const now = new Map(played.map((a) => [a.arm.id, a] as const));
    // Each arm carries two readings the checks read: its pay (fights a run) and its runs won (the dud census, the
    // no-cruise read). Both are weighed: a foe at a run's end moves runs won past their noise while pay stays inside its
    // own (the checker's foe round on the probe pack, 2026-12-14: a card's runs won +50 kept where the new content reads
    // +5, its pay within the noise).
    const MEASURES: readonly (readonly [string, (r: CensusRun) => number])[] = [["", scoreOf], [" (runs won)", wonOf]];
    const by = (a: ArmResult, seeds: ReadonlySet<number>, f: (r: CensusRun) => number): Map<number, number> => new Map(a.runs.filter((r) => seeds.has(r.seed)).map((r) => [r.seed, f(r)] as const));
    const readings = picked.flatMap((w) => {
      const id = w.arm.id;
      const ref = this.s.against(id);
      const seeds = new Set(now.get(id)!.runs.map((r) => r.seed));
      const was = this.old.get(id)!;
      return MEASURES.map(([said, f]) => {
        const [an, ao] = [by(now.get(id)!, seeds, f), by(was, seeds, f)];
        const [rn, ro] = ref === null ? [null, null] : [by(now.get(ref)!, seeds, f), by(this.old.get(ref)!, seeds, f)];
        const d = [...seeds].map((s) => (an.get(s)! - (rn?.get(s) ?? 0)) - (ao.get(s)! - (ro?.get(s) ?? 0)));
        // The measure's own noise for this reading: the half-width of its interval over every run it was read on.
        const full = ref === null ? was.runs.map(f) : pairedBy(was, this.old.get(ref)!, f);
        const e = estimate(full);
        return { id: `${ref === null ? id : `${id} against ${ref}`}${said}`, shift: estimate(d).mean, noise: Number.isFinite(e.hi) ? (e.hi - e.lo) / 2 : 0 };
      });
    });
    this.sample = sampleRead(readings, runs, "arm");
    this.sharedStands = !this.sample.moved;
  }

  making(unit: string): Making {
    const m = { mode: this.s.mode, whyAll: this.whyAll, made: this.made, stood: this.stood, sample: this.sample, replay: this.replay };
    return { version: 1, ...m, lines: makingLines(this.s.tool, unit, m) };
  }
}

/** An arm's reading `f` less its fellow's, run by run on the seeds both played. */
function pairedBy(a: ArmResult, b: ArmResult, f: (r: CensusRun) => number): number[] {
  const by = new Map(b.runs.map((r) => [r.seed, f(r)] as const));
  return a.runs.flatMap((r) => (by.has(r.seed) ? [f(r) - by.get(r.seed)!] : []));
}

/**
 * The result at `file` a measure is about to replace, read at the boundary, its arms unpacked: null when there is none,
 * it does not parse, or it is another tool's or another game's.
 */
export function wasOf(file: string, tool: string, game: string): ArmStanding["was"] {
  if (!existsSync(file)) return null;
  try {
    const r = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    if (r["tool"] !== tool || r["game"] !== game || !Array.isArray(r["arms"])) return null;
    const seeds = r["seeds"] as { pool: string; from: number; runs: number };
    const players = (Array.isArray(r["players"]) ? r["players"] : []) as { name: string; spec: BotSpec }[];
    return { engineHash: String(r["engineHash"]), playerHash: String(r["playerHash"]), contentHash: String(r["contentHash"]), seeds, players, arms: unpackStamped(r["arms"] as PackedArm[]) };
  } catch {
    return null;
  }
}

/** What a census reading is taken against: a card's arm and the bare starter's, each against the dead card's. */
export function censusAgainst(id: string): string | null {
  const m = /^([^:]+):(?:base|card:[^:]+)$/.exec(id);
  return m === null ? null : `${m[1]}:dead`;
}

/** What a growth reading is taken against: every drafter and every size against taking none. */
export function growthAgainst(id: string): string | null {
  const m = /^([^:]+):(?:draft:(?!none$)[^:]+|dead:\d+|live:\d+)$/.exec(id);
  return m === null ? null : `${m[1]}:draft:none`;
}

/** The runs a making played: those of the arms it made on this content. */
export const runsPlayed = (arms: readonly ArmResult[], m: Making): number => {
  const made = new Set(m.made.map((x) => x.id));
  return arms.reduce((n, a) => n + (made.has(a.arm.id) ? a.runs.length : 0), 0);
};
