// Beast's fixture (the G2 architect, 2026-12-17; harness/stages/G2.md: "Build every screen of the game ... before the
// content exists"; G4.wire.md wires painted art "into fixture screens"): the three acts, standing in for what A3 and A4
// write, so every screen of the screen list is built and drawn now. delve's G2 is the worked example
// (games/delve/client/fixtures.ts); beast's state is the pack's own (shape.tsx `BeastState`), so the fixture is carried
// as a run flag (`ACTS_FIXTURE`) and not in a wrapper: core keeps a run's flags through every step, and nothing the
// pack's engine makes sets this one.
//
// The fixture's game is the pack with, added and nothing of it changed (the G2 fixtures unit, 2026-12-17):
// - Act 2, The Offices, and Act 3, The Yard (story 7.2, 7.3): each act's rooms are the bible's own scenes of that act
//   (bible/story.ts a2-*, a3-*: their titles, his ways in and out, their rows and follow-ups), each holding things of the
//   pack's eight (`ROOMS`), since core deals a stop only from its own act's cases. Its bosses are the story's: The
//   Director, and SCP-3125 at the Front Gate (LN196, LN197), each on the nearest thing the pack has;
// - each act's seams as content writes them (`ActDef.closing`, `ActDef.opening`, Act 3's `ending`: Day One) and its row
//   scenes (`MapRules.scenes` of acts 2 and 3), the bible's lines as written;
// - three boss trophies (rarity "boss"), so a boss but the last offers one of three or none (screens.json "Boss relic
//   choice");
// - `RUTH_HELD`, set as Act 2's middle room closes (story 6.4: "While she is held in Act 2 he reads it himself");
// - a Hard room's thing walked past waits at the front gate (story 6.2; content `MapRules.passed`, `EnemySlot.ifFlag`),
//   every act's.
//
// Each part names the stage whose content replaces it (`FIXTURE.stands`). When A4's acts are in the pack, this file
// goes, and every frame made on it is made on the pack (G4).

import type {
  ActDef,
  ActNo,
  CaseDef,
  CaseId,
  Difficulty,
  EndingSays,
  EndingSlot,
  EnemyDef,
  EnemyId,
  EnemySlot,
  FlagDef,
  FlagId,
  Game,
  GameState,
  LeadDef,
  LeadKind,
  Line,
  MapRules,
  NonEmpty,
  PersonDef,
  RelicDef,
  RelicId,
  RowScene,
  RunState,
  Speaker,
  StopKindDef,
} from "../../../packages/core/src/index.ts";
import {
  HERO,
  NEW_PROFILE,
  actKeepsKit,
  actionId,
  caseId,
  createLog,
  economyValue,
  enemyId,
  flagId,
  gameForRun,
  indexById,
  leadId,
  newRun,
  personId,
  relicId,
  seed,
  spacingOf,
  startDay,
  startKit,
} from "../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { HARD, LOOSE, SAID_BY_ROW } from "../content/fights.ts";
import type { PieceKind } from "../content/fights.ts";
import type { ThingKey } from "../content/keys.ts";
import { PREFIX, thingId } from "../content/keys.ts";
import { CAGE } from "../mechanics/types.ts";
import type { ThingData } from "../mechanics/types.ts";

/** The run flag a state on the three-act fixture carries. Nothing the pack's engine makes sets it (test/fixtures.test.tsx). */
export const ACTS_FIXTURE: FlagId = flagId("beast_fixture_acts");

/**
 * Ruth is held (story 6.4, 7.2: Act 2's midpoint, "Held", to its close): the flag Act 2's midpoint sets on the fixture,
 * and the id the pack's Act 2 is asked to set (ask G2-ruth-flag). Core keeps flags for the run, so she is held while the
 * run is in Act 2 and holds this flag (`ruthHeld`).
 */
export const RUTH_HELD: FlagId = flagId("beast_ruth_held");

/**
 * What the fixture adds that a frame asks for by name, and the stages whose content replaces each part (never a
 * player's words): Act 2's boss (The Director) and Act 3's last fight at the front gate, by case id; the two bosses'
 * things, by enemy id; the three boss trophies, by relic id.
 */
export type Fixture = {
  readonly cases: { readonly director: CaseId; readonly gate: CaseId };
  readonly enemies: { readonly director: EnemyId; readonly scp3125: EnemyId };
  readonly trophies: readonly [RelicId, RelicId, RelicId];
  readonly stands: readonly string[];
};

export const FIXTURE: Fixture = {
  cases: { director: caseId("beast_fx_director"), gate: caseId("beast_fx_gate") },
  enemies: { director: enemyId("beast_fx_director"), scp3125: enemyId("beast_fx_scp3125") },
  trophies: [relicId("beast_fx_trophy_1"), relicId("beast_fx_trophy_2"), relicId("beast_fx_trophy_3")],
  stands: ["A3 (the boss trophies)", "A4 (Acts 2 and 3, their seams, the last boss and Day One)"],
};

/** Whether a run is on the fixture: it carries the fixture's flag. */
export const onFixture = (run: Pick<RunState, "flags">): boolean => run.flags.includes(ACTS_FIXTURE);

// ---- the bible's lines as the content's ---------------------------------------------------------------------------------

/** A scene of the bible by its key, of any act; a key the bible lacks fails as the client loads. */
function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`fixtures.ts: the bible has no scene ${key}`);
  return s;
}

/** A person of the pack by the bible's role, as content/map.ts keys them. */
const personKey = (role: string): string => `${PREFIX}${role.replace(/-/g, "_")}`;

/**
 * The bible's speaker as the content's, as content/map.ts says Act 1's: the Beast is the hero; a boss that is a thing of
 * the fight is that thing (the Counting Man in Act 1, SCP-3125 in Act 3); everyone else is a person. No line of the
 * acts is the narrator's (story 5.3).
 */
function speakerOf(by: StoryLine["by"]): Speaker {
  if (by === "player") return HERO;
  if (by === "boss-1") return { by: "enemy", enemy: thingId("counting") };
  if (by === "boss-3") return { by: "enemy", enemy: FIXTURE.enemies.scp3125 };
  if (by === "narrator") throw new Error("fixtures.ts: no line of the acts is the narrator's (story 5.3)");
  return { by: "person", person: personId(personKey(by)) };
}

const lineOf = (l: StoryLine): Line => ({ who: speakerOf(l.by), says: l.text });

/** A scene's lines as its pictures, as content/map.ts makes Act 1's: one picture, its lines two at a time. */
function panelsOf(key: string, lines: readonly StoryLine[]): EndingSlot[] {
  const out: EndingSlot[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    const two = lines.slice(i, i + 2).map(lineOf);
    const says: EndingSays = two.length === 1 ? [two[0]!] : [two[0]!, two[1]!];
    out.push([{ when: [], panel: `scene/${key}`, says }]);
  }
  return out;
}

/** The lines a room's scene says before its fight: its way in, then its lines up to the first after the fight (content/map.ts). */
function beforeTheFight(s: Scene): StoryLine[] {
  const lines = s.lines ?? [];
  const after = lines.findIndex((l) => /^after the fight/i.test(l.when ?? ""));
  return [...(s.opening === undefined ? [] : [s.opening]), ...(after < 0 ? lines : lines.slice(0, after))];
}

/** A cutscene's pictures (an act's closing or opening, Act 3's ending): every line of its scene. */
const cutscene = (key: string): EndingSlot[] => panelsOf(key, sceneOf(key).lines ?? []);

/** His own line of a scene's way in or out; another speaker's is said in the row's scene or not at all, as in Act 1. */
const his = (l: Scene["opening"]): string | null => (l?.by === "player" ? l.text : null);

/** A list the content's types want never empty. */
function nonEmpty<T>(xs: readonly T[], what: string): NonEmpty<T> {
  if (xs.length === 0) throw new Error(`fixtures.ts: ${what} is empty`);
  return xs as NonEmpty<T>;
}

// ---- the rooms of Acts 2 and 3 ------------------------------------------------------------------------------------------

/** A room of a later act: the bible's scene it plays and the things in it, of the pack's eight (keys.ts `THING_KEYS`). */
type Room = { readonly scene: string; readonly things: NonEmpty<ThingKey> };

/**
 * Every scene of Acts 2 and 3 with a stop of its own (story 7.2, 7.3: the cold opens, the middle room, the last guard post
 * and the pool) but the bosses', each with things that fit its story at Act 1's size, two or three heads a room as Act 1
 * holds (synthesis 12.5), an Unknown room one or two small things as Act 1's. A4 writes the acts' own things and sizes.
 */
const ROOMS: Readonly<Record<2 | 3, readonly Room[]>> = {
  2: [
    { scene: "a2-first-nets", things: ["guard", "guard"] },
    { scene: "a2-first-rats", things: ["rats", "moth"] },
    { scene: "a2-mid", things: ["guard", "guard", "moth"] },
    { scene: "a2-late", things: ["guard", "guard", "guard"] },
    { scene: "a2-typing", things: ["chair", "chair", "moth"] },
    { scene: "a2-filing", things: ["chair"] },
    { scene: "a2-meeting", things: ["chair", "guard"] },
    { scene: "a2-overtime", things: ["guard", "guard"] },
    { scene: "a2-lab", things: ["moth", "moth", "moth"] },
    { scene: "a2-lab-last", things: ["rats", "moth"] },
    { scene: "a2-white-room", things: ["hands"] },
    { scene: "a2-desk", things: ["moth"] },
    { scene: "a2-quiet", things: ["hands", "moth"] },
    { scene: "a2-department", things: ["chair"] },
    { scene: "a2-burned", things: ["guard", "guard"] },
    { scene: "a2-copier", things: ["monitor", "chair"] },
    { scene: "a2-choir", things: ["eyes", "moth"] },
    { scene: "a2-burn-team", things: ["rats", "guard"] },
  ],
  3: [
    { scene: "a3-first-dogs", things: ["rats", "moth"] },
    { scene: "a3-first-dock", things: ["hands", "hands", "moth"] },
    { scene: "a3-mid", things: ["hands", "guard", "moth"] },
    { scene: "a3-late", things: ["guard", "rats", "moth"] },
    { scene: "a3-fence", things: ["hands", "hands"] },
    { scene: "a3-floodlights", things: ["moth", "moth", "moth"] },
    { scene: "a3-kennels", things: ["rats", "guard"] },
    { scene: "a3-extra-dog", things: ["rats"] },
    { scene: "a3-storm-drains", things: ["hands", "hands", "hands"] },
    { scene: "a3-gatehouse", things: ["guard", "guard", "guard"] },
    { scene: "a3-motor-pool", things: ["monitor", "guard"] },
    { scene: "a3-radio", things: ["chair"] },
    { scene: "a3-watchtower", things: ["moth"] },
    { scene: "a3-pole", things: ["hands", "rats"] },
    { scene: "a3-still", things: ["eyes", "moth"] },
    { scene: "a3-fog", things: ["rats", "rats"] },
  ],
};

/** A scene's kind on the plan, as Act 1's pieces are kinded (content/fights.ts `PieceKind`; story.ts `fight`, `elite`, `find`). */
function kindOf(s: Scene): Exclude<PieceKind, "boss"> {
  switch (s.slot) {
    case "cold-open":
      return "open";
    case "midpoint":
      return "middle";
    case "late":
      return "post";
    case "elite":
      return "hard";
    case "follow-up":
      return "fight";
    case "pool":
      return s.fight ? "fight" : "odd";
    default:
      throw new Error(`fixtures.ts: ${s.key} (${s.slot}) is no room of the plan`);
  }
}

const TIER: Readonly<Record<PieceKind, CaseDef["tier"]>> = { open: "normal", fight: "normal", odd: "normal", middle: "normal", post: "normal", hard: "elite", boss: "boss" };

/** A room's case id: the pack's prefix, `fx_`, and the bible's key. */
const roomId = (scene: string): CaseId => caseId(`${PREFIX}fx_${scene.replace(/-/g, "_")}`);

const slotOf = (enemy: EnemyId, ifFlag?: FlagId): EnemySlot => ({ enemy, cast: null, ownStep: null, ...(ifFlag === undefined ? {} : { ifFlag }) });

/** A case as content/fights.ts writes Act 1's: no step, won by clearing the room; his way in unless a row's scene says it, and his way out. */
function caseOf(id: CaseId, s: Scene, act: ActNo, kind: PieceKind, enemies: readonly EnemySlot[], onClose: CaseDef["onClose"] = []): CaseDef {
  const opening = SAID_BY_ROW.includes(kind) ? null : his(s.opening);
  const told = his(s.close);
  return {
    id,
    name: s.title,
    act,
    tier: TIER[kind],
    street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
    opening: opening === null ? null : { who: HERO, says: opening },
    people: [],
    enemies,
    waves: [],
    scene: { name: s.title, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose,
    followUps: [],
    ...(told === null ? {} : { told }),
  };
}

/** A room of the later acts as the plan deals it: its case, its kind, the bible's row less one, and what it follows. */
type Placed = { readonly room: Room; readonly act: 2 | 3; readonly kind: Exclude<PieceKind, "boss">; readonly row: number; readonly follows: CaseId | null; readonly case: CaseDef };

const PLAN = game.content.map!;

/**
 * The lowest row a kind's stop stands on (the spacing's `from`, past a row of one stop of another kind): its pool holds a
 * room no higher, or a stop there holds none (`mapFaults`).
 */
function firstRow(kind: string): number {
  const sp = spacingOf(PLAN);
  for (let r = sp.from[kind] ?? 0; r < PLAN.rows; r++) if (sp.through[r] === undefined || sp.through[r] === kind) return r;
  return PLAN.rows;
}

/** The kinds the plan deals as he enters (content/map.ts `PLAN.kinds`, `dealt`): a stop of one must find a room of its row in its pool. */
const ENTERED: readonly string[] = Object.entries(PLAN.kinds).flatMap(([k, d]) => (d.dealt === "entered" ? [k] : []));

function placed(act: 2 | 3): Placed[] {
  const out: Placed[] = ROOMS[act].map((room) => {
    const s = sceneOf(room.scene);
    if (s.act !== act) throw new Error(`fixtures.ts: ${room.scene} is Act ${s.act}'s, not Act ${act}'s`);
    const kind = kindOf(s);
    const id = roomId(room.scene);
    const enemies = room.things.map((k) => slotOf(thingId(k)));
    // Story 6.4: Ruth is held from Act 2's middle room on.
    const onClose = act === 2 && kind === "middle" ? [{ op: "setFlag" as const, flag: RUTH_HELD }] : [];
    return { room, act, kind, row: Math.ceil(s.day) - 1, follows: s.follows === undefined ? null : roomId(s.follows), case: caseOf(id, s, act, kind, enemies, onClose) };
  });
  // A kind dealt as he enters whose rooms all stand above its first row would leave its stops there empty: the first of its
  // lowest stands on that row. The bible's Act 3 has no Unknown room below row 5 (ask G2-act3-unknown).
  for (const kind of ENTERED) {
    const own = out.filter((p) => p.kind === kind && p.follows === null);
    if (own.length === 0) continue;
    const low = Math.min(...own.map((p) => p.row));
    const first = firstRow(kind);
    if (low > first) {
      const i = out.indexOf(own.find((p) => p.row === low)!);
      out[i] = { ...out[i]!, row: first };
    }
  }
  return out;
}

const PLACED: readonly Placed[] = [...placed(2), ...placed(3)];
const roomsOf = (act: 2 | 3, kind: PieceKind): CaseId[] => PLACED.filter((p) => p.act === act && p.kind === kind).map((p) => p.case.id);

/** A room of the fixture's later acts by its case id: the bible's scene it plays and its kind, as content/fights.ts `PIECES` gives Act 1's. */
export type FixtureRoom = { readonly case: CaseId; readonly scene: string; readonly kind: PieceKind };

// ---- the hard rooms walked past ------------------------------------------------------------------------------------------

/** Each act's Hard rooms, in order: Act 1's the pack's (content/fights.ts `HARD`), the later acts' the fixture's. */
const HARD_BY_ACT: Readonly<Record<ActNo, readonly CaseId[]>> = { 1: HARD, 2: roomsOf(2, "hard"), 3: roomsOf(3, "hard") };

/** The flag each later act's Hard room sets when it is walked past, as content/fights.ts `LOOSE` names Act 1's. */
const FX_LOOSE: Readonly<Record<CaseId, FlagId>> = Object.fromEntries([...HARD_BY_ACT[2], ...HARD_BY_ACT[3]].map((c) => [c, flagId(`${c}_loose`)]));

/** Every Hard room's flag, the pack's and the fixture's. */
const PASSED: Readonly<Record<CaseId, FlagId>> = { ...LOOSE, ...FX_LOOSE };

const FX_FLAGS: readonly FlagDef[] = [
  // The player reads `meaning` and `name` (content/fights.ts FLAGS): the room, and where its thing goes (story 6.2).
  ...PLACED.filter((p) => p.kind === "hard").map((p) => ({
    id: FX_LOOSE[p.case.id]!,
    meaning: `you walked past ${p.case.name}, and what was in it ${p.act === 2 ? "climbs the stairs" : "goes on"} ahead of you to the front gate.`,
    name: `${p.case.name}, loose ahead`,
  })),
  { id: RUTH_HELD, meaning: "the Director had Ruth held in a cell, from the middle of the Offices to their end.", name: "Ruth, held" },
];

// ---- the bosses ------------------------------------------------------------------------------------------------------------

/**
 * A boss of the later acts on the nearest thing the pack has (content/things.ts): its numbers and the order of its moves,
 * under its own name and its moves' own names; no count of the Counting Man's (A4 writes each boss's own).
 */
function bossThing(base: Game, from: ThingKey, id: EnemyId, name: string, act: ActNo, moves: NonEmpty<string>): EnemyDef {
  const d = base.content.enemies[thingId(from)];
  if (d === undefined) throw new Error(`fixtures.ts: the pack has no ${from}`);
  if (d.pattern.actions.length !== moves.length) throw new Error(`fixtures.ts: ${name} names ${moves.length} moves, ${from} has ${d.pattern.actions.length}`);
  const actions = nonEmpty(d.pattern.actions.map((a, i) => ({ ...a, id: actionId(`${id}_${i + 1}`), name: moves[i]! })), `${name}'s moves`);
  const { counts: _count, ...data } = (d.mech?.[CAGE] ?? {}) as ThingData;
  return {
    ...d,
    id,
    name,
    acts: [act],
    role: "boss",
    pattern: { ...d.pattern, actions, opener: [], then: { kind: "cycle", order: nonEmpty(actions.map((a) => a.id), `${name}'s order`) } },
    mech: { ...d.mech, [CAGE]: data },
  };
}

/** The Director (story 7.2): the Hall Monitor's numbers, her orders on the speakers. SCP-3125 (LN196): the Counting Man's. */
const bossesOf = (base: Game): readonly EnemyDef[] => [
  bossThing(base, "monitor", FIXTURE.enemies.director, "The Director", 2, ["On the Speakers", "Shutters Down", "Hold Them"]),
  bossThing(base, "counting", FIXTURE.enemies.scp3125, "SCP-3125", 3, ["It Comes", "Unseen", "Out of Mind", "Every Speaker"]),
];

/** The Director's room (story 7.2, *The Director*): her, and two of her guards. */
const DIRECTOR_ROOM: CaseDef = caseOf(FIXTURE.cases.director, sceneOf("a2-boss"), 2, "boss", [slotOf(FIXTURE.enemies.director), slotOf(thingId("guard")), slotOf(thingId("guard"))]);

/**
 * The Front Gate (story 6.2, 7.3, *The Front Gate*): SCP-3125, and the thing of every Hard room of the three acts walked
 * past, each by the flag its room set (`EnemySlot.ifFlag`). How many come through at once is A4's (story 6.2).
 */
const GATE: CaseDef = caseOf(FIXTURE.cases.gate, sceneOf("a3-boss"), 3, "boss", [
  slotOf(FIXTURE.enemies.scp3125),
  ...([1, 2, 3] as const).flatMap((act) => HARD_BY_ACT[act].map((c) => slotOf(firstThing(c), PASSED[c]))),
]);

/**
 * Every room of the fixture's later acts, its two bosses' among them, with the bible's scene it plays (the G2 fixer,
 * 2026-12-17): the fight's captions read each room's lines here as Act 1's read `PIECES` (dress.tsx `FIGHT_LINES`).
 */
export const FIXTURE_ROOMS: readonly FixtureRoom[] = [
  ...PLACED.map((p) => ({ case: p.case.id, scene: p.room.scene, kind: p.kind })),
  { case: FIXTURE.cases.director, scene: "a2-boss", kind: "boss" },
  { case: FIXTURE.cases.gate, scene: "a3-boss", kind: "boss" },
];

/** A Hard room's thing: the first in its room. */
function firstThing(c: CaseId): EnemyId {
  const pack = game.content.cases[c];
  const thing = pack?.enemies[0]?.enemy ?? PLACED.find((p) => p.case.id === c)?.case.enemies[0]?.enemy;
  if (thing === undefined) throw new Error(`fixtures.ts: no Hard room ${c}`);
  return thing;
}

// ---- the boss trophies -----------------------------------------------------------------------------------------------------

/** The Night Shift's Thermos's heal after a fight won. */
const THERMOS_HEAL = 5;

/**
 * Three trophies from the Counting Man's room at the end of the block (screens.json "Boss relic choice": "one of three
 * trophies from the boss's own room, or none"), each doing what it says through the core's own statics, so its words are
 * true wherever it is shown. A3 writes the bosses' own (ask G2-boss-trophies).
 */
const TROPHIES: readonly RelicDef[] = [
  { id: FIXTURE.trophies[0], name: "A Brick off Its Wall", rarity: "boss", passives: { triggers: [], statics: [{ mod: "drawPerTurn", delta: 1 }] }, says: "You draw one more card each turn." },
  { id: FIXTURE.trophies[1], name: "The Peephole", rarity: "boss", passives: { triggers: [], statics: [{ mod: "economy", field: "offerSize", delta: 1 }] }, says: "Every card reward shows one more card." },
  {
    id: FIXTURE.trophies[2],
    name: "The Night Shift's Thermos",
    rarity: "boss",
    passives: { triggers: [], statics: [{ mod: "economy", field: "healAfterCase", delta: THERMOS_HEAL }] },
    says: `After each fight you win, you heal ${THERMOS_HEAL} health.`,
  },
];

// ---- the acts ----------------------------------------------------------------------------------------------------------------

/** A board lead an act must name (core `ActDef`), pointing at the act's own room of its kind; a run on the plan reads none (content/index.ts). */
const lead = (act: ActNo, key: string, kind: LeadKind, target: CaseId): LeadDef => ({
  id: leadId(`${PREFIX}fx_lead_${act}_${key}`),
  act,
  kind,
  title: key,
  lifespan: 6,
  cold: { cold: "vanish" },
  target: { kind: "case", case: target },
  reads: [],
});

/** A later act's leads: its middle room, its first Hard room and its first cold open, as Act 1's (content/index.ts `LEADS`). */
const leadsOf = (act: 2 | 3): readonly LeadDef[] => [lead(act, "middle", "midpoint", roomsOf(act, "middle")[0]!), lead(act, "hard", "elite", roomsOf(act, "hard")[0]!), lead(act, "street", "street", roomsOf(act, "open")[0]!)];

const LEADS: readonly LeadDef[] = [...leadsOf(2), ...leadsOf(3)];

/** A later act: its name (its opening cutscene's title, story 8), its cold opens and boss, its leads and its seams. */
function actOf(act: 2 | 3, boss: CaseId, seams: Pick<ActDef, "opening" | "closing" | "ending">): ActDef {
  const own = LEADS.filter((l) => l.act === act);
  return {
    act,
    name: sceneOf(`a${act}-open`).title,
    coldOpens: nonEmpty(roomsOf(act, "open"), `Act ${act}'s cold opens`),
    boss: { variants: [], fallback: boss },
    midpoint: own[0]!.id,
    elites: [own[1]!.id],
    pool: [],
    street: [own[2]!.id],
    ...seams,
  };
}

/** The scenes of Acts 2 and 3 played as he comes to a row: the call and home, the middle room's and the last guard post's before their fights, and the room by the gatehouse on the way to the gate. */
const SCENES: readonly RowScene[] = story.scenes
  .filter((s) => (s.act === 2 || s.act === 3) && ["call", "office", "midpoint", "late"].includes(s.slot))
  .sort((a, b) => a.act - b.act || a.day - b.day)
  .map((s): RowScene => ({ id: s.key, act: s.act as ActNo, row: Math.ceil(s.day) - 1, panels: panelsOf(s.key, s.slot === "midpoint" || s.slot === "late" ? beforeTheFight(s) : (s.lines ?? [])) }));

/** The people who speak in the later acts' scenes and seams whom the pack does not hold, keyed as content/map.ts keys them. */
function peopleOf(base: Game): readonly PersonDef[] {
  const said = [...SCENES.map((s) => s.id), "a1-close", "a2-open", "a2-close", "a3-open", "a3-end"].flatMap((k) => (sceneOf(k).lines ?? []).concat(sceneOf(k).opening ?? []));
  const roles = new Set(said.map((l) => l.by as string).filter((by) => !["player", "boss-1", "boss-3", "narrator"].includes(by)));
  return [...roles].flatMap((role) => {
    const id = personId(personKey(role));
    if (base.content.people[id] !== undefined) return [];
    const who = story.cast.find((c) => c.id === role);
    if (who === undefined) throw new Error(`fixtures.ts: the bible's cast has no ${role}`);
    return [{ id, name: who.name }];
  });
}

/** The plan with the later acts' rooms in their kinds' pools, rows and follow-ups, their Hard rooms' flags and their row scenes. */
function planOf(plan: MapRules): MapRules {
  const more = (k: string): CaseId[] => PLACED.filter((p) => p.kind === k).map((p) => p.case.id);
  const kinds = Object.fromEntries(
    Object.entries(plan.kinds).map(([k, d]): [string, StopKindDef] => [k, d.does.does === "fight" && d.does.cases !== undefined ? { ...d, does: { ...d.does, cases: [...d.does.cases, ...more(k)] } } : d]),
  );
  const pool = PLACED.filter((p) => p.kind === "fight" || p.kind === "odd" || p.kind === "hard");
  return {
    ...plan,
    kinds,
    passed: { ...plan.passed, ...FX_LOOSE },
    scenes: [...(plan.scenes ?? []), ...SCENES],
    caseRows: { ...plan.caseRows, ...Object.fromEntries(pool.map((p) => [p.case.id, p.row])) },
    follows: { ...plan.follows, ...Object.fromEntries(PLACED.flatMap((p) => (p.follows === null ? [] : [[p.case.id, p.follows]]))) },
  };
}

/** `base` (the pack, or the pack under a run's tuning) with the three acts: everything `base` holds kept as it is. */
function withActs(base: Game): Game {
  const c = base.content;
  if (c.map === undefined) throw new Error("fixtures.ts: the pack has no plan");
  const act1: ActDef = { ...c.acts[0], closing: cutscene("a1-close") };
  const act2 = actOf(2, FIXTURE.cases.director, { opening: cutscene("a2-open"), closing: cutscene("a2-close") });
  const act3 = actOf(3, FIXTURE.cases.gate, { opening: cutscene("a3-open"), ending: cutscene("a3-end") });
  return {
    ...base,
    content: {
      ...c,
      cases: { ...c.cases, ...indexById([...PLACED.map((p) => p.case), DIRECTOR_ROOM, GATE]) },
      enemies: { ...c.enemies, ...indexById(bossesOf(base)) },
      relics: { ...c.relics, ...indexById(TROPHIES) },
      people: { ...c.people, ...indexById(peopleOf(base)) },
      leads: { ...c.leads, ...indexById(LEADS) },
      flags: { ...c.flags, ...indexById(FX_FLAGS) },
      acts: [act1, act2, act3],
      map: planOf(c.map),
    },
  };
}

// ---- the game a state is played against -------------------------------------------------------------------------------------

const made = new WeakMap<Game, Game>();

/** `base` with the three acts, one Game object for each base. Made over a run's tuning, never before it (core `withNamedTuning` starts from the pack as written). */
function fixtureGame(base: Game): Game {
  let out = made.get(base);
  if (out === undefined) made.set(base, (out = withActs(base)));
  return out;
}

/**
 * The game a state is observed and stepped against: the pack under the run's tuning (core `gameForRun`), with the
 * fixture's acts where the run is on the fixture. One Game object for each tuning, so a page reads the same object on
 * every call. The engine (engine.tsx) and the frames (facts.tsx) read every state's game here.
 */
export function gameOf(s: Pick<GameState, "run">): Game {
  return gameUnder(s.run.tuning, s.run.flags);
}

/** The pack under a tuning (absent: the game's default), with the three acts where `flags` hold the fixture's. */
function gameUnder(tuning: string | undefined, flags: readonly string[]): Game {
  const base = gameForRun(game, tuning === undefined ? {} : { tuning });
  return flags.includes(ACTS_FIXTURE) ? fixtureGame(base) : base;
}

/**
 * The same game for a page, read off an observation's run (its flags and its tuning): every page that reads content
 * (an act's name, a case, an enemy, the act count) reads it here and not from the pack, so a page on the fixture finds
 * the fixture's acts. A state's run reads the same. Null (no run): the pack.
 */
export function gameAt(o: { readonly run: { readonly flags: readonly string[]; readonly tuning?: string | { readonly name: string } | null } } | null): Game {
  if (o === null) return game;
  const t = o.run.tuning;
  // An observation names its run's tuning as an object (core `RunView.tuning`); a state's run by its name.
  return gameUnder(t === undefined || t === null ? undefined : typeof t === "string" ? t : t.name, o.run.flags);
}

/** Whether Ruth is held now: the run is in Act 2 and holds `RUTH_HELD`. */
export function ruthHeld(o: { readonly run: { readonly act: number; readonly flags: readonly string[] } } | null): boolean {
  return o !== null && o.run.act === 2 && o.run.flags.includes(RUTH_HELD);
}

// ---- the builders --------------------------------------------------------------------------------------------------------------

/**
 * A new run on the fixture: the pack's own new run (the engine's, with a fresh profile) with the fixture's flag; the same
 * setup gives the same state. Act 1 is the pack's on the fixture (test/fixtures.test.tsx: its plan, seed for seed), so the
 * run starts as the pack's does, and its content hash stays the pack's.
 */
export function fixtureRun(setup: { readonly seed: number; readonly difficulty: Difficulty; readonly variant: string | null }): GameState {
  return newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile: NEW_PROFILE, flags: [ACTS_FIXTURE], ...(setup.variant === null ? {} : { tuning: setup.variant }) });
}

/**
 * `s` (a state of the pack's, in Act 1) put on the fixture: the same state with the fixture's flag, so from here it is
 * stepped against the fixture's game. Act 1 is the pack's on the fixture, so the state reads the same; only what comes
 * after Act 1's boss differs (a boss's trophies and a seam, not the run's end).
 */
export function putOnFixture(s: GameState): GameState {
  if (s.run.act !== game.content.acts[0].act) throw new Error(`fixtures.ts: a state is put on the fixture in Act 1, not Act ${s.run.act}`);
  const out = structuredClone(s);
  if (!onFixture(out.run)) out.run.flags.push(ACTS_FIXTURE);
  return out;
}

/** The Hard rooms of the acts before `act`, in order: those `atAct`'s `walked` counts from. */
const hardBefore = (act: ActNo): CaseId[] => ([1, 2, 3] as const).filter((a) => a < act).flatMap((a) => HARD_BY_ACT[a]);

/**
 * `s` (on the fixture) moved to the start of `act` as the core starts an act, with no seam told: the act's plan made
 * from the run's seed (core `makeMap`), its day 1, its first row open; health, deck, prize money, trophies and flags
 * kept. For a page of Act 2 or 3 that no frame needs the acts before it played for. `walked`: Hard rooms walked past in
 * the acts before, the first `walked` of them in order, whose things then wait at the front gate (their flags set).
 *
 * The act starts as core's `endDay` starts the next act, less the seam and its heal (core run/days.ts): the act's own
 * counts reset, a card that lasts an act gone, and day 1 started, whose row scenes then show and whose one stop (the
 * cold open) is gone straight on to.
 */
export function atAct(s: GameState, act: 2 | 3, walked = 0): GameState {
  if (!onFixture(s.run)) throw new Error("fixtures.ts: atAct moves a state on the fixture (fixtureRun, putOnFixture)");
  const before = hardBefore(act);
  if (!Number.isInteger(walked) || walked < 0 || walked > before.length) throw new Error(`fixtures.ts: Act ${act} has 0 to ${before.length} Hard rooms behind it, not ${walked}`);
  const g = gameOf(s);
  const def = g.content.acts.find((a) => a.act === act)!;
  const out = structuredClone(s);
  const run = out.run;
  for (const c of before.slice(0, walked)) if (!run.flags.includes(PASSED[c]!)) run.flags.push(PASSED[c]!);
  run.act = act;
  run.day = 1;
  delete run.map;
  run.leads = [];
  run.offDutyLeft = economyValue(g, run, "offDutyPerAct");
  run.actLog = { followed: 0, lastOffDuty: 0 };
  run.fenceVisits = 0;
  for (const card of Object.values(run.deck)) if (card.lifetime === "act") delete run.deck[card.uid];
  out.screen = { screen: "board" };
  const sim = { game: g, state: out, log: createLog(false) };
  if (actKeepsKit(g, run)) startKit(sim, def);
  startDay(sim);
  return out;
}
