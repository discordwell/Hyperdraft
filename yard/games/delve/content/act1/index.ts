// Act one, the Long Meadow (A4, the acts rough, the act-one author, 2026-12-18): every encounter of the act, staged,
// with its foes, its people, its words and its place on the act's map, written from the story's Act 1 (bible/story.ts
// 7.1; docs/yard/delve/story/synthesis.md 7.1 and 12) and the pool A3 wrote. The pack's shared files join it:
// `ACT_ONE.cases` are the act's cases (content/fights.ts keeps the other acts'), `ACT_ONE.enemies` its new kinds beside
// content/foes.ts's table, `ACT_ONE.act` and `ACT_ONE.leads` its act (content/acts.ts), `ACT_ONE.people` the people it
// stages, and `ACT_ONE.caseRows` and `ACT_ONE.follows` its rows of the run's map (content/map.ts).
//
// The seven fights the probe pack built keep their ids and their foes, so every frame, fixture and measure that plays
// one still plays it (client/facts.tsx, client/test/rendered.test.tsx and the first-minute tests read fights 1, 2, 3, 5
// and 7). Each takes the story's name where the story names it: fight 2, one of the act's three middles, is An Old
// Tunnel, where the rock has Marl cornered (story 7.1's midpoint); fight 3's two Diggers are The Burrow, dug toward the house (the cold
// open Under the Floor is a fight of its own, one Digger at a time); and fight 5, Three Wolves, is the wolves come up
// after the wild sheep.
//
// Staging. A fight has no steps here: the cleared room wins it (rule 181), so its stages are its waves, in order. Wren
// stands at the left of every picture facing right, the course running from her to the foes; the foes stand at her
// right facing her, the first listed nearest (the front foe her lamp lights and her row strikes first), the rest behind
// in their order. A wave comes in at the back of the room, by the way named where the picture has one. A bystander
// stands where `people` puts them, never in the fight. The pictures are each fight's own plate (`bg/case/<id>`), a
// variant of the meadow's night plate (art/tables.ts), which the acts' art stage paints.
//
// Words. Each fight opens on its story piece's opening, narrated (LN227: narration is marked, so Wren's own words keep
// her name), read here from the bible, their one home; each is 12 words or fewer (core `Line`, lint 20; ask
// G2-piece-lines). The boss opens on Wren's own line (content/told.ts, kept from the join, LN306). Block world has no
// story pages (LN370): no closing, opening or row scene is written here. A fight's close stays in the bible.
//
// The map. The act's three cold opens stand on its first row, one a run; its three middle fights on the middle row, one a run; its two
// harder fights and its plain fights where the map draws them, each no higher than its own row (`caseRows`, from the
// story's days): a piece that names Marl stands below the middle, where he is met. Two plain pieces follow another
// (`follows`, L14): the map deals each only once its first piece is closed, where a kind of stop is dealt as it is
// entered; read alone, each opening still reads as intended.
//
// Every number of a fight here is a draft; A6 tunes it.

import type { ActDef, ActionId, CaseDef, CaseId, CaseTier, EnemyDef, EnemyId, EnemySlot, LeadDef, LeadId, LeadKind, Line, Mark, Person, PersonDef, Way, WaveDef } from "../../../../packages/core/src/index.ts";
import { HERO, caseId, leadId, personId, wayId } from "../../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../../packages/lint/src/story/types.ts";
import { story } from "../../bible/story.ts";
import type { CourseCaseData, NoiseCaseData, Tier } from "../../mechanics/types.ts";
import type { FoeKey } from "../foes.ts";
import { ENEMIES, foeId } from "../foes.ts";
import { bossOpening } from "../told.ts";
import type { ActOneFoeKey } from "./foes.ts";
import { ACT_ONE_ENEMIES, actOneFoeId } from "./foes.ts";

/** The act's place, as the course and the noise name it. */
const PLACE = "fell" as const;

/** The act's title, and every fight's scene: the place's name (content/fights.ts `PLACE_NAMES.fell`). */
export const MEADOW = "The Long Meadow";

/** What the meadow's noise sends: a Starving Wolf (6.2; content/fights.ts `SENDS.fell`). */
const SENDS: EnemyId = foeId("wolf");

// ---- the people it stages --------------------------------------------------------------------------------------

const MARL = personId("delve_surveyor");
const TINKER = personId("delve_tinker");
const FLOCK = personId("delve_flock");
const MULE = personId("delve_mule");

/**
 * The people of the act's fights, each in the picture and never in the fight: Marl (the story's surveyor; art id
 * `surveyor`), cornered at the back of his old tunnel; the tinker up his tree; the wild sheep the wolves came for; and
 * Tansy's mule, cornered down Wren's tunnel. Each is a figure of its own for the art plan.
 */
export const PEOPLE: readonly PersonDef[] = [
  { id: MARL, name: "Marl" },
  { id: TINKER, name: "The tinker" },
  { id: FLOCK, name: "The wild sheep" },
  { id: MULE, name: "Tansy's mule" },
];

const at = (who: PersonDef["id"], mark: Mark): Person => ({ who, at: mark });

// ---- the ways in ---------------------------------------------------------------------------------------------------

/** The path down off the hill behind the foes, where the first night's last wolf comes from. */
const HILL: Way = { id: wayId("hill"), at: { x: 0.96, lift: 0.12 } };
/** The open field behind the rocks, where the third rock gets up. */
const FIELD: Way = { id: wayId("field"), at: 0.97 };
/** The hole in the house's floor, behind the first Digger, where the second comes up. */
const FLOOR: Way = { id: wayId("floor"), at: 0.8 };

// ---- the act's fights ------------------------------------------------------------------------------------------

/** A foe of the act, by its key: a kept kind of content/foes.ts, or a new kind of act1/foes.ts. */
type Foe = { readonly kept: FoeKey } | { readonly own: ActOneFoeKey; readonly opensOn?: ActionId; readonly late?: true };
const kept = (k: FoeKey): Foe => ({ kept: k });
const own = (k: ActOneFoeKey): Foe => ({ own: k });
/** One that sits the foes' first turn out. */
const waits = (k: ActOneFoeKey): Foe => ({ own: k, late: true });
/** One that opens on a later move of its order, by the move's name. */
const opensOn = (k: ActOneFoeKey, move: string): Foe => ({ own: k, opensOn: ACT_ONE_ENEMIES.find((e) => e.id === actOneFoeId(k))!.pattern.actions.find((a) => a.name === move)!.id });
const enemyOf = (f: Foe): EnemyId => ("kept" in f ? foeId(f.kept) : actOneFoeId(f.own));

/** Where a fight stands in the act: one of its cold opens, one of its middles, its boss, a harder fight, or a plain one. */
type Role = "open" | "middle" | "boss" | "elite" | "pool";

type Fight = {
  readonly id: CaseId;
  /** The story's scene it tells (bible/story.ts): its name and its opening line. */
  readonly scene: string;
  readonly role: Role;
  /** Front first. */
  readonly foes: readonly [Foe, ...Foe[]];
  /** A written wave (rule 180): the foes the cleared room brings in, by `via`; `turn` brings it sooner, and with `after` they stand up once the Work is done, so the rest of the row strikes none of them (core `WaveDef.afterTurnEnd`). */
  readonly wave?: { readonly foes: readonly [Foe, ...Foe[]]; readonly turn?: number; readonly via?: Way; readonly after?: true };
  readonly people?: readonly Person[];
  /** The fight's own seam, where the piece is about one (`mech.course.seam`); else the meadow's. */
  readonly seam?: { readonly metal: Tier; readonly ore: number };
  /** What a kind of foe asks here in place of its own question (`mech.course.asks`). */
  readonly asks?: Readonly<Partial<Record<FoeKey, string>>>;
  /** The lowest row of the act's map it may stand on, from 0 (`MapRules.caseRows`); absent, any. */
  readonly row?: number;
  /** The piece it follows (`MapRules.follows`, L14). */
  readonly follows?: CaseId;
};

const kase = (key: string): CaseId => caseId(`delve_${key}`);
/** The probe pack's fights keep their ids: `delve_fight_<n>`. */
const probe = (n: number): CaseId => caseId(`delve_fight_${n}`);

// Rows of the act's map (content/map.ts): 0 the cold open, 3 the middle fight, 5 the bunk; plain fights and harder
// fights on 1, 2 and 4. A piece of the story's day 4 or 5 stands from row 2; one of day 7 or later, or that names Marl,
// stands below the middle, from row 4.
const ROW = { second: 1, third: 2, afterMiddle: 4 } as const;

export const IDS = {
  wolves: probe(1),
  tunnel: probe(2),
  bearDigger: kase("a1_mid_bear"),
  cavein: kase("a1_mid_cave"),
  burrow: probe(3),
  bear: probe(4),
  flock: probe(5),
  ice: probe(6),
  tor: probe(7),
  walking: kase("a1_open_rocks"),
  floor: kase("a1_open_floor"),
  rock: kase("a1_rock"),
  rocks: kase("a1_rocks"),
  orchard: kase("a1_orchard"),
  vein: kase("a1_vein"),
  tinker: kase("a1_tinker"),
  down: kase("a1_down"),
  diggers: kase("a1_diggers"),
  ring: kase("a1_ring"),
  diggings: kase("a1_diggings"),
  mule: kase("a1_mule"),
  late: kase("a1_late"),
} as const;

const FIGHTS: readonly Fight[] = [
  // The cold opens, one a run: the first night, at Wren's door.
  // T5 r3 (LN32 (1)): the third wolf comes in on turn 2, or at once when the first two fall, so the first fight is never
  // won on turn 1. Kept as tuned.
  { id: IDS.wolves, scene: "a1.open.wolves", role: "open", foes: [kept("wolf"), kept("wolf")], wave: { foes: [kept("wolf")], turn: 2, via: HILL } },
  // Two rocks get up, and a third when they fall: the first night's rocks, a light's lesson (they shy from a Lampstone).
  // One rolls on the first turn; the other settles and rolls harder on the next (2026-12-22, as asked: one Roll at most).
  { id: IDS.walking, scene: "a1.open.rocks", role: "open", foes: [own("pebble"), opensOn("pebble", "Settle")], wave: { foes: [own("pebble")], via: FIELD } },
  // A blind Digger comes up through the floor, and a second on turn 2 or when the first falls, as the wolves' third
  // comes (T5 r3's first fight): no light means anything to them, so the first night's answer here is a wall or Guard
  // (story 5.3, "Which things are night things"). Two at once struck 20 on the first turn, past the other cold opens.
  { id: IDS.floor, scene: "a1.open.floor", role: "open", foes: [own("noonman")], wave: { foes: [own("noonman")], turn: 2, via: FLOOR } },

  // The middles, one a run (2026-12-23, as asked: the same fight stood there on day 4 of every run). Marl is met in each,
  // cornered at the back, and each asks another thing of the row she lays.
  //
  // Which cards she lays first: the rock keeps the first to strike it each Work, and the third splits it. Then what chewed
  // the props comes up the tunnel at what she built against the rock (2026-12-22).
  { id: IDS.tunnel, scene: "a1.mid", role: "middle", foes: [own("stone")], wave: { foes: [own("gnawer")], after: true }, people: [at(MARL, 0.9)] },
  // How loud the row is: the Digger carries off her ore, a turn at a time, and every ore she digs to be first gives the bear
  // behind him one more blow. Both sit turn one out, so she has one Work to be loud in.
  { id: IDS.bearDigger, scene: "a1.mid.bear", role: "middle", foes: [waits("noonman"), waits("bear")], people: [at(MARL, 0.9)] },
  // Where her cards stand: on turn two the rock rolls down one marked block as the Great Digger breaks up through another.
  { id: IDS.cavein, scene: "a1.mid.cave", role: "middle", foes: [own("delver"), waits("pebble")], people: [at(MARL, 0.9)] },

  // The plain fights, from the second row.
  { id: IDS.rock, scene: "a1.rock", role: "pool", foes: [own("stone")], row: ROW.second },
  // The flock grazes behind Wren, and the wolves come at them through her.
  { id: IDS.flock, scene: "a1.flock", role: "pool", foes: [kept("wolf"), kept("wolf"), kept("wolf")], people: [at(FLOCK, 0.05)], row: ROW.second },
  // A Great Digger under the orchard's trees: a lone big one.
  { id: IDS.orchard, scene: "a1.orchard", role: "pool", foes: [own("delver")], row: ROW.second },
  { id: IDS.bear, scene: "a1.bear", role: "pool", foes: [own("bear")], row: ROW.second },
  // The vein rings, and the rocks that come to it have it in them (2026-12-23, mechanics/course/foes/veined.ts). Its seam is
  // the meadow's: the ore it held over that is in the rocks.
  { id: IDS.vein, scene: "a1.vein", role: "pool", foes: [own("pebble"), own("pebble")], asks: { pebble: "veined" }, row: ROW.second },
  // Two roll on the first turn, as in the vein, and the third settles (2026-12-22: with three at once, 7 openings of 40 lost
  // health whatever she laid).
  { id: IDS.rocks, scene: "a1.rocks", role: "pool", foes: [own("pebble"), own("pebble"), opensOn("pebble", "Settle")], row: ROW.third, follows: IDS.rock },
  // The tinker sits up his tree behind the night's things. The rock settles while the wolves come first.
  { id: IDS.tinker, scene: "a1.tinker", role: "pool", foes: [kept("wolf"), kept("wolf"), opensOn("pebble", "Settle")], people: [at(TINKER, { x: 0.86, lift: 0.3 })], row: ROW.third },
  { id: IDS.down, scene: "a1.down", role: "pool", foes: [own("dam"), kept("wolf")], row: ROW.third },
  // Two Diggers dug the hollow toward the house (the probe pack's Under the Floor: client/facts.tsx reads its two
  // Diggers, the front one read and the one behind unread).
  { id: IDS.burrow, scene: "a1.burrow", role: "pool", foes: [own("noonman"), own("noonman")], row: ROW.third },
  // Below the middle.
  // The burrow's diggers, grown: a small one stands firm in front of a Great Digger, so one blow lands on the first turn
  // (2026-12-22: both struck then, and 9 openings of 40 had no row that lost nothing; now 1 has none).
  { id: IDS.diggers, scene: "a1.diggers", role: "pool", foes: [opensOn("noonman", "Stand Firm"), own("delver")], row: ROW.afterMiddle, follows: IDS.burrow },
  { id: IDS.diggings, scene: "a1.diggings", role: "pool", foes: [own("gnawer"), own("gnawer"), own("gnawer")], row: ROW.afterMiddle },
  // The mule is cornered at the far end, behind the things that have it.
  { id: IDS.mule, scene: "a1.mule", role: "pool", foes: [own("gnawer"), own("gnawer"), kept("wolf")], people: [at(MULE, 0.93)], row: ROW.afterMiddle },
  // Rocks round something much bigger: the Great Tor's ring, the last fight before the bunk's row.
  { id: IDS.late, scene: "a1.late", role: "pool", foes: [own("stone"), opensOn("pebble", "Settle")], row: ROW.afterMiddle },

  // The harder fights.
  { id: IDS.ice, scene: "a1.ice", role: "elite", foes: [own("thaw")], row: ROW.third },
  { id: IDS.ring, scene: "a1.ring", role: "elite", foes: [own("ringstone"), own("ringstone"), own("ringstone")], row: ROW.third },

  // The boss.
  { id: IDS.tor, scene: "a1.boss", role: "boss", foes: [kept("tor")] },
];

// ---- the words -------------------------------------------------------------------------------------------------

/** A story scene, by its key. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`content/act1/index.ts: the story has no scene ${key}`);
  return s;
}

/** A story line as said over a fight: the narrator's marked narrated, Wren's her own (LN227). */
function said(l: StoryLine): Line {
  if (l.by === "narrator") return { who: HERO, says: l.text, narrated: true };
  if (l.by === "player") return { who: HERO, says: l.text };
  throw new Error(`content/act1/index.ts: nobody in the act's fights says the story's ${l.by}`);
}

/** A fight's opening: the boss's own (told.ts), else its piece's way in. */
function openingOf(f: Fight): Line {
  if (f.role === "boss") return bossOpening(1);
  const o = sceneOf(f.scene).opening;
  if (o === undefined) throw new Error(`content/act1/index.ts: the story's ${f.scene} has no opening`);
  return said(o);
}

/** A fight's way out as the log says it: its piece's close, where the narrator says it. */
function closeOf(f: Fight): string | null {
  const c = sceneOf(f.scene).close;
  return c === undefined || c.by !== "narrator" ? null : c.text;
}

// ---- the cases -------------------------------------------------------------------------------------------------

const TIER: Readonly<Record<Role, CaseTier>> = { open: "normal", middle: "normal", pool: "normal", elite: "elite", boss: "boss" };

const slot = (f: Foe): EnemySlot => ({ enemy: enemyOf(f), cast: null, ownStep: null, ...("own" in f && f.opensOn !== undefined ? { opensOn: f.opensOn } : {}), ...("own" in f && f.late === true ? { late: true } : {}) });

function caseOf(f: Fight): CaseDef {
  const waves: WaveDef[] =
    f.wave === undefined
      ? []
      : [{ enemies: f.wave.foes.map(slot) as [EnemySlot, ...EnemySlot[]], turn: f.wave.turn ?? null, ...(f.wave.via === undefined ? {} : { via: f.wave.via.id }), ...(f.wave.after === true ? { afterTurnEnd: true } : {}) }];
  const course: CourseCaseData = { place: PLACE, ...(f.seam === undefined ? {} : { seam: f.seam }), ...(f.asks === undefined ? {} : { asks: f.asks }) };
  const noise: NoiseCaseData = { sends: SENDS };
  return {
    id: f.id,
    name: sceneOf(f.scene).title,
    act: 1,
    tier: TIER[f.role],
    street: false,
    place: { plate: `bg/case/${f.id}`, mirror: false, ways: f.wave?.via === undefined ? [] : [f.wave.via] },
    opening: openingOf(f),
    people: f.people ?? [],
    enemies: f.foes.map(slot),
    waves,
    scene: { name: MEADOW, pattern: null },
    // No step: the cleared room passes the case (rule 181).
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    // Its way out, said in the log as it closes (L111), where the narrator says it (A4 r1, the integrator: as act two's
    // and act three's fights say theirs; a close in a person's mouth stays the bible's).
    ...(closeOf(f) === null ? {} : { told: closeOf(f)! }),
    mech: { course, noise },
  };
}

const CASES: readonly CaseDef[] = FIGHTS.map(caseOf);

// ---- the act and its leads -------------------------------------------------------------------------------------

/** Every foe the act's fights hold, kept and new, by id. */
const FOE_DEFS: ReadonlyMap<string, EnemyDef> = new Map(ENEMIES.map((e) => [e.id, e]));
const foeName = (id: EnemyId): string => FOE_DEFS.get(id)?.name ?? id;

/** What a lead holds after its title: each foe once with its count, then the wave (content/acts.ts `holds`). */
function holds(c: CaseDef): string {
  const named = (slots: readonly EnemySlot[]): string => {
    const counts = new Map<string, number>();
    for (const s of slots) counts.set(foeName(s.enemy), (counts.get(foeName(s.enemy)) ?? 0) + 1);
    return [...counts].map(([name, n]) => (n === 1 ? name : `${name} x${n}`)).join(", ");
  };
  return c.waves.length === 0 ? named(c.enemies) : `${named(c.enemies)}, then ${c.waves.map((w) => named(w.enemies)).join(", then ")}`;
}

/** A case's lead id: `delve_lead_<n>` for the probe pack's (content/acts.ts), `delve_lead_a1_<piece>` for the act's own. */
const leadIdOf = (id: CaseId): LeadId => leadId(id.replace(/^delve_(fight_)?/, "delve_lead_"));

const leadOf = (c: CaseDef, kind: LeadKind, id: LeadId = leadIdOf(c.id)): LeadDef => ({
  id, act: 1, kind, title: c.name, text: holds(c), lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: c.id }, reads: [],
});

const byRole = (role: Role): readonly CaseDef[] => FIGHTS.flatMap((f, i) => (f.role === role ? [CASES[i]!] : []));

const opens = byRole("open");
const middles = byRole("middle");
const boss = byRole("boss")[0]!;
const elites = byRole("elite");
const pool = byRole("pool");

// The chassis asks every act for the lead board's parts; on a map run nothing reads its leads (content/acts.ts).
const street = leadOf(opens[0]!, "street", leadId("delve_street_1"));
const midLead = leadOf(middles[0]!, "midpoint");
const eliteLeads = elites.map((c) => leadOf(c, "elite"));
const poolLeads = pool.map((c) => leadOf(c, "pool"));

const ACT: ActDef = {
  act: 1,
  name: MEADOW,
  coldOpens: opens.map((c) => c.id) as [CaseId, ...CaseId[]],
  boss: { variants: [], fallback: boss.id },
  midpoint: midLead.id,
  elites: eliteLeads.map((l) => l.id) as [LeadId, ...LeadId[]],
  pool: poolLeads.map((l) => l.id),
  street: [street.id],
};

/** The act's lowest rows on its map, by case: only where a piece has one. */
const CASE_ROWS: Readonly<Record<CaseId, number>> = Object.fromEntries(FIGHTS.flatMap((f) => (f.row === undefined ? [] : [[f.id, f.row] as const])));

/** Each follow-up and the piece it follows. */
const FOLLOWS: Readonly<Record<CaseId, CaseId>> = Object.fromEntries(FIGHTS.flatMap((f) => (f.follows === undefined ? [] : [[f.id, f.follows] as const])));

/** Each case's story scene, by case: where its name and its words come from. */
export const SCENE_OF: Readonly<Record<CaseId, string>> = Object.fromEntries(FIGHTS.map((f) => [f.id, f.scene] as const));

/** Act one, for the pack's shared files to join. */
export const ACT_ONE = {
  /** The act's new foe kinds (act1/foes.ts); the six kept kinds stay in content/foes.ts. */
  enemies: ACT_ONE_ENEMIES,
  /** Every case of the act: cold opens, middles, plain, harder and boss. */
  cases: CASES,
  people: PEOPLE,
  act: ACT,
  leads: [street, midLead, ...eliteLeads, ...poolLeads] as readonly LeadDef[],
  coldOpens: ACT.coldOpens,
  middles: middles.map((c) => c.id),
  boss: boss.id,
  elites: elites.map((c) => c.id),
  pool: pool.map((c) => c.id),
  caseRows: CASE_ROWS,
  follows: FOLLOWS,
} as const;
