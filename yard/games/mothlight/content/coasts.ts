// The three coasts: which foes meet you together, and where. No foe is in more than a third of a coast's fights, and
// each pair is picked so that one makes the other harder.

import type { ActDef, ActNo, BossDef, CaseDef, CaseId, EnemyId, LeadDef } from "../../../packages/core/src/index.ts";
import { caseId, leadId } from "../../../packages/core/src/index.ts";
import { cast, enemies } from "./foes.ts";
import type { Bare, Room } from "../mechanics/foes.ts";

export { enemies };
export const fights: CaseDef[] = [];
export const leads: LeadDef[] = [];

/**
 * `more`: how much more health its foes have here than elsewhere, in hundredths. A foe that stands alone
 * meets a whole turn alone. `then`: who comes once these have fallen (mechanics/foes.ts `Room`), picked to ask for something else than the first did.
 */
type Fight = { readonly tier: CaseDef["tier"]; readonly key: string; readonly title: string; readonly foes: readonly Stands[]; readonly more: number; readonly then: readonly EnemyId[] };
/** One who stands there, or one who is that many of its moves further in: of two together one winds up while the other strikes, so the first turn is not the worst. */
type Stands = EnemyId | readonly [foe: EnemyId, moved: number];
const of = (tier: CaseDef["tier"]) => (key: string, title: string, foes: readonly Stands[], more = 0, ...then: readonly EnemyId[]): Fight => ({ tier, key, title, foes, more, then });
const plain = of("normal"), hard = of("elite"), boss = of("boss");

/**
 * Flame each foe starts with while the lantern is dark (mechanics/wick.ts `darkRule`), by act: an ordinary one that
 * stands alone, whom a whole hand meets, one in company, one of a hard fight, a boss.
 */
const DARK: Readonly<Partial<Record<ActNo, { readonly alone: number; readonly normal: number; readonly elite: number; readonly boss: number }>>> = {
  2: { alone: 5, normal: 3, elite: 3, boss: 3 }, 3: { alone: 8, normal: 4, elite: 4, boss: 4 },
};

/**
 * The health that waits in every ordinary room at the end of an act, on Hard: from its third stop to its eighth each room's
 * foes grow towards it, the small ones most. A lantern kept lit has 7 Flame by the seventh fight, and with it real decks
 * ended a third of the first act's late rooms on turn 1 ("The next two groups each died in one turn": a stranger who kept
 * theirs lit, 2026-12-23); now 6 in 100, and 2 in 100 in the dark. The other acts have foes who come after the first: 17 and 11 in 100 there, and runs
 * end in their ordinary rooms as it is (`players`, who has a test player that keeps its lantern now, the same day).
 */
const LATE: Readonly<Partial<Record<ActNo, number>>> = { 1: 140 };
const GROWS = [3, 8] as const;
/** No foe grows to more than so many times itself, or a Sprat would come to what a Bollard is. */
const MOST = 2.5;

/** What to hold back as the first foes fall, by who comes after them. Those who fear the light come bare to 1 energy, as anyone does who is not named. */
const BARE: Readonly<Partial<Record<EnemyId, Bare>>> = {
  [cast[2].chorister]: { hold: "cards", n: 2 }, [cast[2].beadle]: { hold: "cards", n: 2 }, [cast[2].leech]: { hold: "block", n: 15 },
  [cast[3].urchin]: { hold: "cards", n: 3 }, [cast[3].lamprey]: { hold: "cards", n: 3 }, [cast[3].pearl]: { hold: "block", n: 20 },
};

/**
 * Who comes after on Hard, where nobody does on Regular or somebody else: the rooms of two or three whom a good hand felled in
 * two turns, and those that asked nothing of a good player (5 health or less in 89 of 200 fights of Act 2, the players' lead,
 * 2026-12-24). Each asks for what the first of them did not: many small foes and then one that counts cards, a hide after those who
 * fall to light hits.
 */
const HARD_THEN: Readonly<Partial<Record<ActNo, Readonly<Record<string, readonly EnemyId[]>>>>> = {
  2: {
    mast: [cast[2].leech, cast[2].chorister], shoal: [cast[2].beadle, cast[2].chorister],
    pier: [cast[2].acolyte], pool: [cast[2].beadle], font: [cast[2].gargoyle], nave: [cast[2].chorister, cast[2].chorister], crypt: [cast[2].barnacle],
    aisle: [cast[2].gull], jetty: [cast[2].chorister, cast[2].chorister], reef: [cast[2].chorister, cast[2].chorister], racks: [cast[2].leech], vestry: [cast[2].beadle],
    rafters: [cast[2].barnacle], pulpit: [cast[2].gargoyle], gate: [cast[2].acolyte], stoup: [cast[2].effigy], evensong: [cast[2].gargoyle], bones: [cast[2].gull],
  },
  3: {
    shore: [cast[3].gloam, cast[3].droplet], drop: [cast[3].gloam, cast[3].droplet], vent: [cast[3].pearl, cast[3].droplet],
    pier: [cast[3].urchin], pool: [cast[3].urchin], lights: [cast[3].pearl], trench: [cast[3].moon], kelp: [cast[3].pearl], fall: [cast[3].urchin], bank: [cast[3].lamprey],
  },
};

/** A coast and its fights: the road (content/road.ts) deals them by act and tier, the heavier half of the plain ones later. */
function coast(act: ActNo, name: string, ...list: readonly Fight[]): ActDef {
  const cases = new Map<Fight, CaseId>();
  for (const f of list) {
    const id = caseId(`moth_${act}_${f.key}`);
    cases.set(f, id);
    const written = 10_000 + 100 * f.more, waits = f.foes.reduce((sum, at) => sum + enemies.find((e) => e.id === (typeof at === "string" ? at : at[0]))!.hardBaseHp!, 0);
    const late = f.tier === "normal" ? Math.max(written, Math.round(Math.min(MOST, (LATE[act] ?? 0) / waits) * 100) * 100) : written;
    const comes = (then: readonly EnemyId[]) => ({ then: [then], ...(BARE[then[0]!] === undefined ? {} : { bare: BARE[then[0]!]! }) }), onHard = HARD_THEN[act]?.[f.key];
    const dark = DARK[act]?.[f.tier === "normal" && f.foes.length === 1 && f.then.length < 2 ? "alone" : f.tier as "normal" | "elite" | "boss"] ?? 0;
    fights.push({
      id, name: f.title, act, tier: f.tier, street: false,
      place: { plate: `bg/district/moth_${act}_coast`, mirror: false, ways: [] }, opening: null, people: [],
      enemies: f.foes.map((at) => (typeof at === "string" ? { enemy: at, cast: null, ownStep: null } : { enemy: at[0], cast: null, ownStep: null, skip: at[1] })), waves: [], scene: { name, pattern: null }, beats: [], optional: null, rival: null,
      onClose: [], followUps: [],
      ...(dark === 0 && f.then.length === 0 && onHard === undefined ? {} : { mech: { foes: { dark, ...(f.then.length === 0 ? {} : comes(f.then)), ...(onHard === undefined ? {} : { onHard: comes(onHard) }) } satisfies Room } }),
      ...(late === 10_000 ? {} : { grows: { days: late === written ? [1, 1] : GROWS, healthBps: [written, late], everybody: true } }),
    });
  }
  const all = (tier: CaseDef["tier"]) => list.filter((f) => f.tier === tier).map((f) => cases.get(f)!) as [CaseId, ...CaseId[]];
  const [keeper, ...others] = all("boss").map((fallback): BossDef => ({ variants: [], fallback }));
  const open = all("normal")[0];
  // Core still asks each act for a lead board, which nothing on the road reads.
  const lead = leadId(`moth_${act}_lead`);
  leads.push({ id: lead, act, kind: "street", title: name, text: "", lifespan: 1, cold: { cold: "vanish" }, target: { kind: "case", case: open }, reads: [] });
  return {
    act, name, coldOpens: [open], boss: keeper!, ...(others.length === 0 ? {} : { others: { bosses: others } }),
    midpoint: lead, elites: [lead], pool: [], street: [lead],
  };
}

const [a, b, c] = [cast[1], cast[2], cast[3]];

export const acts = [
  coast(1, "Glass Harbour",
    plain("shore", "Glass Harbour", [a.bottlecap], 15),
    plain("slip", "The Slipway", [a.clam], 35),
    plain("pier", "Broken Pier", [a.bollard, a.bottlecap]),
    plain("mast", "Crow's Nest", [a.thief], 20),
    plain("pool", "Tide Pools", [a.dewbell, a.dewbell], 25),
    plain("nets", "Drying Nets", [a.sprat, a.sprat, a.sprat], 35),
    plain("steps", "Harbour Steps", [a.seal], 15),
    plain("lock", "The Lock", [a.clam, a.dewbell]),
    plain("jetty", "Old Jetty", [a.bollard, a.thief]),
    plain("buoys", "Marker Buoys", [a.bellows, a.sprat, a.sprat]),
    plain("reef", "White Reef", [a.seal, a.dewbell]),
    plain("shoal", "The Shoal", [a.bellows], 35),
    plain("market", "Fish Market", [a.thief, a.sprat, a.sprat]),
    plain("dock", "Dry Dock", [a.bollard, a.bellows]),
    plain("beds", "Oyster Beds", [a.clam, a.sprat], 15),
    plain("gate", "Tide Gate", [a.bottlecap, a.dewbell]),
    plain("rocks", "Seal Rocks", [a.seal, a.sprat], 10),
    plain("walk", "Rope Walk", [a.bollard, a.clam]),
    plain("fairway", "The Fairway", [a.bellows, a.dewbell]),
    plain("bar", "Harbour Bar", [a.bottlecap, a.sprat, a.sprat]),
    plain("loft", "Net Loft", [a.thief, a.dewbell]),
    hard("deep", "Deep Channel", [a.ray]),
    hard("lamps", "Harbour Mouth", [a.port, a.starboard]),
    hard("cellar", "Lamp Store", [a.snuffer]),
    hard("roost", "Gulls' Roost", [a.egg, a.blackback, a.egg], -8),
    hard("race", "The Tide Race", [a.horse]),
    hard("yard", "The Boatyard", [a.wright]),
    boss("beacon", "Harbour Light", [a.king]),
    boss("quay", "The Master's Quay", [a.master]),
    boss("fog", "The Fog Bank", [a.whiskers])),
  coast(2, "The Drowned Choir",
    plain("shore", "The Drowned Choir", [b.barnacle], 20, b.acolyte),
    plain("porch", "The Porch", [b.gargoyle], 36, b.chorister, b.chorister),
    plain("pier", "Fallen Arch", [b.barnacle, b.chime], 5),
    plain("mast", "Weathercock", [b.gull], -3, b.leech),
    plain("pool", "Choir Stalls", [b.chorister, b.chorister, b.chorister], 50),
    plain("font", "The Font", [b.leech, b.acolyte], 10),
    // The dearest room of the act for a player with a person's habits: 16 health in 23 meetings, a sixth of all they lost in it (2026-12-23). The crab begins tucked in, so the two do not strike their hardest together. That alone moved nothing (17.6 in 11 meetings, the same day): both are lighter.
    plain("nave", "The Nave", [b.beadle, [b.barnacle, 1]], -28),
    plain("crypt", "The Crypt", [b.effigy, b.chime]),
    plain("aisle", "Side Aisle", [b.acolyte, b.beadle], -12),
    plain("jetty", "Bell Loft", [b.gull, b.chime], 30),
    plain("reef", "The Tombs", [b.effigy, b.gargoyle]),
    plain("shoal", "The Cistern", [b.leech], 25, b.beadle),
    plain("racks", "Candle Racks", [b.acolyte, b.acolyte], -14),
    plain("vestry", "The Vestry", [b.leech, b.gargoyle]),
    plain("rafters", "The Rafters", [[b.gargoyle, 1], b.chorister, b.chorister], -8),
    plain("stair", "The Long Stair", [b.effigy], -10, b.gull),
    plain("pulpit", "The Pulpit", [b.beadle, b.chime]),
    plain("gate", "Lych Gate", [b.gull, b.barnacle]),
    plain("stoup", "The Stoup", [b.leech, b.chime], 15),
    plain("evensong", "Evensong", [b.acolyte, b.chorister, b.chorister], 20),
    plain("bones", "The Reliquary", [b.effigy, b.leech]),
    hard("deep", "Organ Pit", [b.ray], 15, b.gull),
    hard("window", "West Window", [b.window], -10),
    hard("stalls", "First Rehearsal", [b.precentor, b.chorister, b.chorister], -12, b.chorister, b.chorister, b.chorister),
    hard("candles", "Candlemas", [b.candle, b.acolyte]),
    hard("under", "The Undercroft", [b.sexton, b.effigy]),
    hard("doors", "Locked Doors", [b.verger], -12),
    boss("beacon", "The Bell Tower", [b.mother]),
    boss("organ", "The Organ Loft", [b.organ]),
    boss("choirs", "The Two Choirs", [b.ebb, [b.flow, 2]], 0, b.abbot)),
  coast(3, "Midnight Sound",
    plain("shore", "Midnight Sound", [c.pearl], 25, c.gloam),
    plain("lure", "One Small Light", [c.angler], 50, c.lamprey),
    plain("pier", "Last Pier", [[c.pearl, 1], [c.moon, 1]], 5),
    plain("mast", "Dead Mast", [c.heron], 15, c.pearl),
    // Regression (players' lead, 2026-12-23): it ended 4 of 8 runs, one from 52 health on turn 2, when both threw Falling Stars at once.
    plain("pool", "Moon Pools", [c.moon, [c.moon, 1]], -32),
    // Two ordinary rooms that cost what a hard fight costs, 28 and 22 health, and each ended 2 of the few runs that met it (players' lead, 2026-12-23): Two Lights was at -20, Glass Shallows at -8.
    // At -30 Two Lights cost as much: both struck on turn 1 in 80 of 80 fights, and every fight lost was lost there (players' lead, 2026-12-23). So the Angler hangs still in that turn.
    plain("lights", "Two Lights", [[c.angler, 2], [c.gloam, 2]], -20),
    plain("trench", "The Trench", [[c.urchin, 1], c.lamprey], -22),
    plain("wreck", "The Wreck", [c.weight, c.urchin], -10),
    plain("kelp", "Black Kelp", [[c.lamprey, 2], [c.gloam, 2]], -12),
    plain("jetty", "Cold Mooring", [[c.heron, 1], [c.pearl, 1]], -22),
    // It ended 9 of the strongest player's 18 (2026-12-24), one from 46 health on turn 2, when the Drop and the Stab came down together. So the Heron begins with Bank.
    plain("reef", "Anchor Ground", [c.weight, [c.heron, 2]], -30),
    plain("shoal", "Dark Shoal", [c.gloam], 25, c.urchin),
    plain("drop", "The Drop", [c.weight], 0, c.gloam),
    plain("glass", "Glass Shallows", [c.urchin, c.moon], -16),
    plain("vent", "The Cold Vent", [c.lamprey], 25, c.pearl),
    plain("line", "The Long Line", [c.angler, c.urchin]),
    plain("rock", "Feather Rock", [c.heron], 0, c.urchin),
    plain("bank", "Moonlit Bank", [c.angler, c.moon]),
    plain("fall", "The Long Drop", [c.weight, [c.lamprey, 2]], -22),
    plain("pale", "Pale Water", [c.moon], 25, c.gloam),
    plain("carrion", "Carrion Reef", [[c.heron, 2], [c.lamprey, 2]], -25),
    hard("deep", "Noon Hole", [c.ray], -25, c.urchin),
    hard("compass", "The Still Point", [c.dial], 20),
    hard("wake", "The Wake", [c.mourner, c.moon], 5),
    hard("rookery", "The Rookery", [c.albatross]),
    hard("sunk", "Sunken Moon", [c.fallen]),
    hard("chambers", "Many Chambers", [c.nautilus]),
    boss("beacon", "The Last Beacon", [c.eclipse]),
    boss("light", "The Light That Walks", [c.lighthouse]),
    boss("whale", "The Whale", [c.whale])),
] as const;
