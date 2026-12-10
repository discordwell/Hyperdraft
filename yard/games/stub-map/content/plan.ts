// A settled plan of an act's map, on the map's fixture pack: the worked example of everything a game can declare of a
// run travelled on a map (packages/core/src/run/map.ts), the whole plan of a floor as a story settles it. The start is
// the row the plan is taken up on; then one stop every path runs through (the cold open, dealt from a small set); rows
// of every kind on branching paths, with no harder fight, rest or shop on the two rows after it; one stop every path
// runs through in the middle (the midpoint) and another near the end (the late scene); a row of rests; the last fight.
// Seven kinds a player sees: Fight, Hard fight, Unknown (hidden on purpose), Stores (a prize with no fight), Rest, Shop
// and the last fight. Only a hard fight walked past sets a flag, and the last fight holds an enemy by it: hard fights
// are dealt as the map is made, and fights and Unknown rooms as the player enters them, so a follow-up stands only
// after its first piece and a pool piece never below its own row. A scene plays as the run comes to each of five rows,
// whatever stop it takes. A floor holds three hard fights, each reached by more than one way (`counts`). Every key
// keeps the scaffold's mark, so no check mistakes it for a game's content.

import type { CaseDef, Content, EnemySlot, FlagDef, FlagId, Game, MapRules, RelicDef, RowScene } from "../../../packages/core/src/index.ts";
import { caseId, flagId, relicId } from "../../../packages/core/src/index.ts";
import { SCAFFOLD_PREFIX } from "../../../harness/scaffold/content/index.ts";
import { game as base } from "./index.ts";

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;
const plain = base.content.cases[caseId(id("first"))]!;
const harder = base.content.cases[caseId(id("pair"))]!;
const boss = base.content.cases[caseId(id("last"))]!;

/** A case like `from` under a new id and name. */
const like = (from: CaseDef, key: string, name: string, over: Partial<CaseDef> = {}): CaseDef => ({ ...from, id: caseId(id(key)), name, place: { ...from.place, plate: `bg/case/${id(key)}` }, ...over });

/** The hard fights, each with the flag its stop sets when walked past. */
export const HARD = ["hard_eyes", "hard_monitor", "hard_doors"].map((k) => caseId(id(k)));
export const LOOSE: Readonly<Record<string, FlagId>> = Object.fromEntries(HARD.map((c) => [c, flagId(`${c}_loose`)]));

const cases: CaseDef[] = [
  like(plain, "open_moths", "Scaffold Moths"),
  like(plain, "open_guards", "Scaffold Guards"),
  like(plain, "open_drain", "Scaffold Drain"),
  like(plain, "pool_rack", "Scaffold Rack"),
  like(plain, "pool_laundry", "Scaffold Laundry"),
  like(plain, "pool_drains", "Scaffold Drains"),
  like(plain, "odd_tenant", "Scaffold Tenant"),
  like(plain, "odd_mirror", "Scaffold Mirror"),
  like(plain, "mid_lockers", "Scaffold Lockers"),
  like(plain, "late_cell", "Scaffold Cell"),
  ...HARD.map((c, i) => like(harder, c.slice(SCAFFOLD_PREFIX.length), `Scaffold Hard ${i + 1}`)),
];
const own = (prefix: string) => cases.filter((c) => c.id.startsWith(id(prefix))).map((c) => c.id);

/** The last fight holds one more enemy for each hard fight walked past: a later fight's slot by the flag (rule 105). */
const gate: CaseDef = { ...boss, enemies: [...boss.enemies, ...HARD.map((c): EnemySlot => ({ ...boss.enemies[0]!, ifFlag: LOOSE[c]! }))] };

const flags: FlagDef[] = HARD.map((c) => ({ id: LOOSE[c]!, meaning: `the hard fight ${c} was walked past and is loose ahead` }));
const relics: RelicDef[] = ["crate_cup", "crate_keys", "crate_shoe"].map((k) => ({ id: relicId(id(k)), name: `Scaffold ${k.slice(6)}`, rarity: "common", passives: { triggers: [], statics: [] } }) as unknown as RelicDef);

/** The scenes: one before the cold open, one after it, one on the way, and the midpoint's and the late scene's. */
const scene = (key: string, row: number, says: string): RowScene => ({ id: id(key), act: 1, row, panels: [[{ when: [], panel: `scene/${id(key)}`, says: { who: { by: "augie" }, says } }]] });
export const SCENES: readonly RowScene[] = [
  scene("call", 0, "Everybody back in."),
  scene("home", 1, "This is home."),
  scene("shut_out", 2, "She came back."),
  scene("midpoint", 5, "Every locker is open."),
  scene("late", 9, "The walls are counting."),
];

/** The settled plan: rows 1 to 11 of stops, the last fight at 12; the start, before row 1, is where the plan is taken up. */
export const PLAN: MapRules = {
  kinds: {
    fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 5, dealt: "entered" },
    hard: { does: { does: "fight", tier: "elite", cases: HARD }, word: "Hard fight", weight: 2 },
    odd: { does: { does: "fight", tier: "normal", cases: own("odd_") }, word: "Unknown", weight: 2, hidden: true, dealt: "entered" },
    stores: { does: { does: "prize", relics: 1 }, word: "Stores", weight: 1 },
    rest: { does: { does: "rest" }, word: "Rest", weight: 2 },
    shop: { does: { does: "fence" }, word: "Shop", weight: 1 },
    open: { does: { does: "fight", tier: "normal", cases: own("open_") }, word: "Fight", weight: 0 },
    mid: { does: { does: "fight", tier: "normal", cases: own("mid_") }, word: "Fight", weight: 0 },
    late: { does: { does: "fight", tier: "normal", cases: own("late_") }, word: "Fight", weight: 0 },
  },
  last: { word: "Boss" },
  unknown: "Unknown",
  rows: 11,
  width: [2, 4],
  spacing: { through: { 0: "open", 5: "mid", 9: "late" }, from: { hard: 3, rest: 3, shop: 3 } },
  passed: LOOSE,
  scenes: SCENES,
  // A pool piece's own row (from 0: the map's row 4 and 5), and a follow-up that stands only after its first piece.
  caseRows: { [caseId(id("pool_laundry"))]: 3, [caseId(id("odd_mirror"))]: 4 },
  follows: { [caseId(id("pool_drains"))]: caseId(id("pool_rack")) },
  // Three hard fights a floor, one for each hard case, each reached by more than one way (the generator places them).
  counts: { hard: { least: 3, most: 3, ways: 2 } },
};

const content: Content = {
  ...base.content,
  cases: { ...base.content.cases, ...Object.fromEntries(cases.map((c) => [c.id, c])), [gate.id]: gate },
  flags: { ...base.content.flags, ...Object.fromEntries(flags.map((f) => [f.id, f])) },
  relics: { ...base.content.relics, ...Object.fromEntries(relics.map((r) => [r.id, r])) },
  map: PLAN,
};

/** The fixture pack with the settled plan. */
export const game: Game = { ...base, content };
