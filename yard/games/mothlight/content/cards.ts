import type { ActionCardDef, Amount, CardDef, CardFace, Condition, Count, Keyword, Op, RelicDef } from "../../../packages/core/src/index.ts";
import { cardId, relicId } from "../../../packages/core/src/index.ts";

export const cardKey = (key: string) => cardId(`moth_${key}`);
const chosen = { sel: "chosen" } as const;
const hit = (amount: Amount, times: Amount = 1): Op => ({ op: "damage", amount, times, target: chosen });
const sweep = (amount: Amount, times: Amount = 1): Op => ({ op: "damage", amount, times, target: { sel: "allEnemies" } });
const scorch = (amount: number): Op => ({ op: "damage", amount, times: 1, target: { sel: "player" } });
const block = (amount: Amount): Op => ({ op: "block", amount });
const draw = (count: Amount): Op => ({ op: "draw", n: count });
const oil = (count: Amount): Op => ({ op: "gainEnergy", n: count });
const grit = (count: Amount): Op => ({ op: "gainGrit", n: count });
type Mark = "shaken" | "exposed" | "bleeding";
const status = (status: Mark, stacks: Amount, sel: "chosen" | "allEnemies" | "player" = "chosen"): Op =>
  ({ op: "applyStatus", status, stacks, target: { sel } });
const later = (...effect: Op[]): Op => ({ op: "delay", effect });
const onTop = (count: number): Op => ({ op: "topdeck", n: count });
const burn = (count: number): Op => ({ op: "exhaustFromHand", n: count });
const add = (key: string, upgraded: boolean): Op => ({ op: "addCard", card: cardKey(key), upgraded, temporary: true });
const hesitate: Op = { op: "changeIntent", target: chosen, to: "hesitate" };
/** A card word the wick module does (mechanics/wick.ts `cardOp`). */
const wickDoes = (ev: "relight" | "ebb"): Op => ({ op: "mech", id: "wick", ev, n: 0 });
const when = (cond: Condition, then: Op[], otherwise: Op[] = []): Op => ({ op: "if", cond, then, else: otherwise });

const per = (of: Count) => (base: number, by: number): Amount => ({ base, per: by, of });
const ENERGY: Count = { count: "energy" };
const PLAYED: Count = { count: "playedThisTurn" };
const EXHAUSTED: Count = { count: "exhausted" };
const MY_GRIT: Count = { count: "statusStacks", status: "grit", target: { sel: "player" } };
const onTarget = (mark: Mark): Count => ({ count: "statusStacks", status: mark, target: chosen });
const glow = per(ENERGY);
const trail = per(PLAYED);
const ash = per(EXHAUSTED);
const atMost = (of: Count, n: number): Condition => ({ cond: "compare", of, atMost: n });
const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
const BLINDED: Condition = { cond: "statusesOnEnemies", statuses: ["exposed", "shaken"] };

type Opts = { readonly exhaust?: boolean; readonly pocket?: boolean; readonly type?: ActionCardDef["type"]; readonly upCost?: number };
function card(key: string, name: string, rarity: ActionCardDef["rarity"], cost: number, effects: (upgrade: number) => Op[], o: Opts = {}): ActionCardDef {
  const keywords: Keyword[] = [...(o.pocket ? ["pocket" as const] : []), ...(o.exhaust ? ["exhaust" as const] : [])];
  const face = (upgrade: number): CardFace => ({ cost: upgrade > 0 && o.upCost !== undefined ? o.upCost : cost, keywords, effect: effects(upgrade) });
  const base = face(0);
  const aimed = base.effect.some(effect => (effect.op === "damage" && effect.target.sel !== "player") || (effect.op === "applyStatus" && effect.target.sel === "chosen"));
  return { id: cardKey(key), name, rarity, archetype: rarity === "starter" ? "starter" : "neutral", symbols: [],
    type: o.type ?? (aimed ? "attack" : "skill"), base, upgraded: face(1) };
}
const spent = { exhaust: true } as const;

export const cards: CardDef[] = [
  card("beam", "First Light", "starter", 1, up => [hit(glow(4, 3 + up * 2))]),
  card("wake", "Afterglow", "starter", 1, up => [hit(trail(4, 4 + up * 2))]),
  card("fold", "Cocoon", "starter", 1, up => [block(6 + 3 * up)]),
  card("dust", "Wing Dust", "starter", 0, up => [block(2 + 2 * up), draw(1)], spent),
  card("flash", "Flashbulb", "common", 0, up => [hit(5 + up * 3)], spent),
  card("mist", "Mist Veil", "common", 1, up => [block(glow(4, 3 + up))]),
  card("foam", "Sea Foam", "common", 1, up => [block(trail(4, 3 + up))]),
  card("skim", "Skim", "common", 1, up => [hit(7 + up * 3), draw(1)]),
  card("wisp", "Marsh Wisp", "common", 0, up => [oil(1 + up)], spent),
  card("fan", "Fan the Wick", "common", 1, up => [draw(2 + up), oil(1)], spent),
  card("fog", "Fog Horn", "common", 1, up => [status("shaken", 1 + up), hit(7)]),
  card("sweep", "Searchlight", "common", 2, up => [sweep(13 + up * 5)]),
  card("prism", "Prism", "uncommon", 1, up => [status("exposed", 2), hit(6 + up * 3)]),
  card("sun", "Sun Fleck", "uncommon", 0, up => [hit(glow(1, 2 + up))], spent),
  card("arc", "Arc Lamp", "uncommon", 1, up => [sweep(trail(4, 4 + 2 * up))]),
  card("ember", "Live Ember", "uncommon", 1, up => [hit(ash(6, 5 + 2 * up))]),
  // Exhaust since 2026-12-13 (moth-pool-plan.md 4.4): one large Block a fight, which feeds the count it reads.
  card("cinder", "Cinder Coat", "uncommon", 1, up => [block(ash(6, 3 + up))], spent),
  // 3 -> 4 a hit (2026-12-13, the pool's tuner): at 3 it cost HP when added to any deck; with Grit makers it pays.
  card("spark", "Spark Shower", "uncommon", 1, up => [hit(4 + up, 3)]),
  card("salt", "Salt Spray", "uncommon", 1, up => [status("bleeding", 5 + up * 2), block(5)]),
  card("sunrise", "Daybreak", "rare", 2, up => [sweep(ash(16, 7 + up * 3))]),
  card("bell", "Bell Buoy", "rare", 0, up => [draw(3 + up), oil(1)], spent),
  card("echo", "Echo Chamber", "rare", 1, up => [hit(trail(2, 2 + up), 3)]),
  card("lens", "Fresnel Lens", "rare", 1, up => [hit(glow(3, 7 + up * 2)), block(6)]),

  // The pool of 2026-12-13 (yard/notes/moth-pool-plan.md section 4). Commons.
  // The Wick's numbers (2026-12-13, the pool's tuner; moth-pool-tune.md): the Wick deck died 40 of 40 at the Act 3
  // boss, its Grit too slow to cash. Candle End and Lamp Wick give more, the many-hit cards hit harder, Moth to the
  // Flame burns (played again, its self-Bleeding stacked), Kindle costs 0.
  card("candle", "Candle End", "common", 0, up => [grit(3 + up)], spent),
  card("lampwick", "Lamp Wick", "common", 1, up => [hit(7 + 3 * up), when(atMost(ENERGY, 1), [grit(2)])]),
  card("lastdrop", "Last Drop", "common", 0, up => [when(atMost(ENERGY, 1), [oil(1 + up)])]),
  card("flotsam", "Flotsam", "common", 0, up => [onTop(1), oil(1 + up)]),
  card("singe", "Singe", "common", 0, up => [scorch(4 - up), oil(2)], { type: "skill" }),
  card("tern", "Tern", "common", 1, up => [hit(7 + 2 * up, 2)]),
  card("wingbeat", "Wingbeat", "common", 0, up => [hit(3 + up, 2)], spent),
  // Draws before it burns (2026-12-13, the builder; the plan's face burns first): a draw after a pause is planned as
  // seen by the sim's closing line (packages/sim/src/turn-search.ts closingLine), and c3 crashed on the plan's face.
  card("kindling", "Kindling", "common", 0, up => [draw(2 + up), burn(2)], spent),
  card("rocket", "Signal Rocket", "common", 1, up => [sweep(12 + 4 * up)], spent),
  card("ashflurry", "Ash Flurry", "common", 1, up => [hit(3 + up, ash(0, 1))]),
  card("hook", "Fish Hook", "common", 0, up => [status("bleeding", 2 + up)], spent),
  card("glass", "Broken Glass", "common", 1, up => [status("bleeding", 3 + up), hit(5 + 2 * up)]),
  card("lash", "Brine Lash", "common", 1, up => [hit(per(onTarget("bleeding"))(4, 3 + up))]),
  card("swing", "Lantern Swing", "common", 1, up => [hit(9 + 3 * up), when(atLeast(PLAYED, 3), [oil(1)])]),
  card("lowtide", "Low Tide", "common", 1, up => [block(6 + 3 * up), later(oil(1))]),
  card("nightjar", "Nightjar", "common", 1, up => [hit(9 + 3 * up), later(oil(1))]),
  card("drift", "Driftwood", "common", 1, up => [block(8 + 3 * up)], { pocket: true }),
  card("lampoil", "Lamp Oil", "common", 0, up => [when(atMost(PLAYED, 1), [oil(2), ...(up > 0 ? [draw(1)] : [])])]),
  card("tidemark", "Tide Mark", "common", 0, up => [draw(2 + up), onTop(1)], spent),
  card("fogbank", "Fog Bank", "common", 1, up => [status("shaken", 1 + up, "allEnemies"), block(4)]),
  card("kingfisher", "Kingfisher", "common", 1, up => [when(atLeast(onTarget("exposed"), 1), [hit(16 + 4 * up)], [status("exposed", 2)])], { type: "attack" }),

  // Uncommons.
  card("moonglass", "Moon Glass", "uncommon", 1, up => [status("exposed", 2 + up, "allEnemies"), draw(1)]),
  card("mothflame", "Moth to the Flame", "uncommon", 0, up => [grit(3 + up), status("bleeding", 2, "player")], spent),
  card("swarm", "Moth Swarm", "uncommon", 1, up => [hit(2, 5 + 2 * up)]),
  card("plumb", "Plumb Line", "uncommon", 1, up => [hit(per(MY_GRIT)(6, 5 + 2 * up))]),
  card("gutter", "Gutter", "uncommon", 0, up => [hit(glow(18 + 6 * up, -6))]),
  card("fireflies", "Fireflies", "uncommon", 1, up => [sweep(3 + up, 3)]),
  card("tallow", "Tallow", "uncommon", 1, up => [block(5 + 3 * up), when(atMost(ENERGY, 0), [oil(1)])]),
  card("hatch", "Hatch", "uncommon", 0, up => [add("swarm", up > 0)], spent),
  card("smoke", "Smoke Signal", "uncommon", 0, up => [burn(3), oil(1 + up)], spent),
  // Cost 0 (2026-12-13, the pool's tuner): at 1 it cost HP in every deck it joined.
  card("shatter", "Shatter", "uncommon", 0, up => [add("flash", up > 0), add("flash", up > 0)]),
  card("relight", "Relight", "uncommon", 1, up => [wickDoes("relight"), ...(up > 0 ? [draw(1)] : [])], spent),
  card("ebb", "Ebb Tide", "uncommon", 0, up => [wickDoes("ebb"), ...(up > 0 ? [draw(1)] : [])], spent),
  card("ghost", "Ghost Light", "uncommon", 0, up => [status("exposed", 1 + up), status("shaken", 1)], spent),
  card("shingle", "Shingle", "uncommon", 1, up => [status("bleeding", trail(2, 1 + up))]),
  card("saltfog", "Salt Fog", "uncommon", 1, up => [status("bleeding", 2 + up, "allEnemies"), status("shaken", 1, "allEnemies")]),
  card("squall", "Brine Squall", "uncommon", 1, up => [status("bleeding", 3 + 2 * up, "allEnemies")]),
  card("chorus", "Dawn Chorus", "uncommon", 0, up => [draw(glow(up, 1))], spent),
  card("flask", "Oil Flask", "uncommon", 0, up => [later(oil(2 + up))]),
  card("moonjar", "Moon Jar", "uncommon", 1, up => [hit(glow(2, 5 + 2 * up))], { pocket: true }),
  card("watch", "Night Watch", "uncommon", 1, up => [block(6 + 3 * up), later(draw(2))]),
  card("corposant", "Corposant", "uncommon", 1, up => [hit(per({ count: "differentStatusesOn", target: chosen })(4, 6 + 2 * up))]),

  // Rares.
  // Cost 3, up 2 (2026-12-13, the pool's tuner): two Bells and two Relights made the old Block wall safer and longer
  // (10.4 HP over 9.4 turns at the Act 3 boss, against 14.1 over 8.9); at 3 they add nothing to it (14.7).
  card("shipbell", "Ship's Bell", "rare", 3, () => [hesitate], { pocket: true, exhaust: true, upCost: 2, type: "skill" }),
  card("kindle", "Kindle", "rare", 0, up => [grit(glow(up, 1))], spent),
  card("pyre", "Pyre", "rare", 1, up => [burn(2 + up), grit(ash(0, 1))], spent),
  card("bellows", "Bellows", "rare", 1, () => [grit(per(MY_GRIT)(0, 1))], { exhaust: true, upCost: 0 }),
  card("rain", "Moth Rain", "rare", 0, up => [hit(4 + up, glow(0, 1))]),
  card("wound", "Salt the Wound", "rare", 1, () => [status("bleeding", per(onTarget("bleeding"))(0, 1))], { exhaust: true, upCost: 0 }),
  card("seafire", "Sea Fire", "rare", 2, up => [hit(10 + 3 * up), when(BLINDED, [hit(10 + 3 * up, 2)])]),
  card("lighthouse", "Lighthouse", "rare", 3, up => [hit(15 + 3 * up, 3)]),

  { type: "junk", id: cardKey("soot"), name: "Soot", rarity: "special", leaves: "never" },
];

function relic(key: string, name: string, rarity: RelicDef["rarity"], passives: RelicDef["passives"], says?: string): RelicDef {
  return { id: relicId(`moth_${key}`), name, rarity, passives, ...(says === undefined ? {} : { says }) };
}
const on = (trigger: "turnStart" | "turnEnd", when: Condition | null, ...effect: Op[]): RelicDef["passives"] => ({ statics: [], triggers: [{ on: trigger, when, effect }] });
const first = (...effect: Op[]): RelicDef["passives"] => on("turnStart", { cond: "turnIs", turn: 1 }, ...effect);
export const lanterns = [
  relic("jar", "Oil Jar", "rare", { statics: [{ mod: "energyCarry", cap: 10 }], triggers: [] }),
  relic("flint", "Twin Flint", "rare", first(oil(1), draw(2))),
  relic("coal", "Hot Coals", "rare", on("turnStart", atLeast(EXHAUSTED, 2), oil(1))),
  relic("slowmatch", "Slow Match", "rare", on("turnStart", { cond: "turnIs", turn: 2 }, oil(2), draw(2))),
];
export const relics = [
  ...lanterns,
  relic("shell", "Limpet", "common", first(block(10))),
  relic("kite", "Paper Kite", "common", first(draw(2))),
  relic("wick", "Dry Wick", "common", first(oil(1))),
  relic("flame", "Blue Flame", "uncommon", first(grit(2))),
  relic("tide", "Rip Tide", "uncommon", first(sweep(9))),
  relic("star", "North Star", "boss", { statics: [{ mod: "energyPerTurn", delta: 1 }], triggers: [] }),
  relic("crown", "Coral Crown", "boss", first(grit(4))),
  relic("coat", "Storm Glass", "boss", on("turnStart", null, block(5))),
  relic("chart", "Star Chart", "boss", on("turnStart", null, draw(2))),

  // The pool of 2026-12-13 (yard/notes/moth-pool-plan.md section 5).
  relic("stub", "Candle Stub", "common", { statics: [{ mod: "energyCarry", cap: 1 }], triggers: [] }),
  // Its own words (2026-12-13, the pool's check): the renderer's "the leftmost card left in your hand that is not Junk"
  // ran 97 letters and named a workshop word.
  relic("lanternhook", "Lantern Hook", "common", { statics: [{ mod: "endOfTurnKeep", which: "leftmost", to: "hand" }], triggers: [] },
    "At the end of your turn, your leftmost card stays in your hand. Soot does not."),
  relic("ashpan", "Ash Pan", "common", on("turnStart", atLeast(EXHAUSTED, 5), draw(1))),
  relic("chimney", "Glass Chimney", "uncommon", on("turnStart", atLeast(MY_GRIT, 4), oil(1))),
  relic("barrel", "Brine Barrel", "uncommon", on("turnStart", null, status("bleeding", 1, "allEnemies"))),
  relic("foglamp", "Fog Lamp", "uncommon", on("turnStart", BLINDED, oil(1))),
  relic("urn", "Ash Urn", "uncommon", on("turnStart", atLeast(EXHAUSTED, 4), grit(1))),
  relic("emberpot", "Ember Pot", "uncommon", on("turnEnd", null, sweep(glow(0, 4)))),
  relic("chime", "Wind Chime", "uncommon", on("turnEnd", null, sweep(trail(0, 2)))),
  relic("slack", "Slack Water", "uncommon", on("turnEnd", null, when(atMost(PLAYED, 2), [later(oil(1))])),
    "At the end of your turn, if you played 2 or fewer cards, gain 1 energy next turn."),
  relic("sounding", "Sounding Line", "rare", { statics: [], triggers: [{ on: "statusApplied", to: "enemy", when: null, effect: [grit(1)] }] }),
  relic("pilot", "Pilot Light", "rare", on("turnStart", null, grit(1))),
  relic("tideclock", "Tide Clock", "boss", { statics: [{ mod: "energyPerTurn", delta: 2 }, { mod: "drawPerTurn", delta: -1 }], triggers: [] }),
  relic("night", "Long Night", "boss", { statics: [{ mod: "enemyStatusesStay" }, { mod: "hideIntents" }], triggers: [] }),
];
