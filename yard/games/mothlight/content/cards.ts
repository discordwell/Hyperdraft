import type { ActionCardDef, Amount, CardDef, CardFace, Condition, Count, HabitCardDef, HabitFace, Keyword, Op, RelicDef, Trigger } from "../../../packages/core/src/index.ts";
import { cardId, opsIn, relicId } from "../../../packages/core/src/index.ts";

export const cardKey = (key: string) => cardId(`moth_${key}`);
const hit = (amount: Amount, times: Amount = 1): Op => ({ op: "damage", amount, times, target: { sel: "chosen" } });
const sweep = (amount: Amount, times: Amount = 1): Op => ({ op: "damage", amount, times, target: { sel: "allEnemies" } });
const block = (amount: Amount): Op => ({ op: "block", amount });
const draw = (count: number): Op => ({ op: "draw", n: count });
const oil = (count: number): Op => ({ op: "gainEnergy", n: count });
const status = (status: "shaken" | "exposed" | "bleeding", stacks: Amount, sel: "chosen" | "allEnemies" = "chosen"): Op =>
  ({ op: "applyStatus", status, stacks, target: { sel } });
const grit = (n: Amount): Op => ({ op: "gainGrit", n });
const next = (...effect: Op[]): Op => ({ op: "delay", effect });
const chooseAsh = (n: number): Op => ({ op: "exhaustFromHand", n });
const onTop: Op = { op: "topdeck", n: 1 };
const pause = (sel: "chosen" | "allEnemies"): Op => ({ op: "changeIntent", to: "hesitate", target: { sel } });
const when = (cond: Condition, ...then: Op[]): Op => ({ op: "if", cond, then, else: [] });
const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
const left = (exactly: number): Condition => ({ cond: "compare", of: { count: "energy" }, exactly });
const sparked = left(1);
const opener: Condition = { cond: "compare", of: { count: "playedThisTurn" }, exactly: 0 };
const kill: Condition = { cond: "targetDefeated" };
const guard: Count = { count: "block" };
const burns: Count = { count: "exhausted" };
const marks: Count = { count: "differentStatusesOn", target: { sel: "chosen" } };
const brine: Count = { count: "statusStacks", status: "bleeding", target: { sel: "chosen" } };
const heat: Count = { count: "statusStacks", status: "grit", target: { sel: "player" } };
const scale = (of: Count, base: number, per = 1): Amount => ({ base, per, of });
const glow = (base: number, per: number): Amount => ({ base, per, of: { count: "energy" } });
const trail = (base: number, per: number): Amount => ({ base, per, of: { count: "playedThisTurn" } });
const ash = (base: number, per: number): Amount => ({ base, per, of: { count: "exhausted" } });

function card(key: string, name: string, rarity: ActionCardDef["rarity"], cost: number, effects: (upgrade: number) => Op[], ...keywords: Keyword[]): ActionCardDef {
  const face = (upgrade: number): CardFace => ({ cost, keywords, effect: effects(upgrade) });
  const base = face(0);
  return { id: cardKey(key), name, rarity, archetype: rarity === "starter" ? "starter" : "neutral", symbols: [],
    type: opsIn(base.effect).some(effect => effect.op === "damage" || (effect.op === "applyStatus" && effect.target.sel === "chosen")) ? "attack" : "skill",
    base, upgraded: face(1) };
}

// A Habit enters play after its immediate effect. Its trigger lasts only for this fight.
function habit(key: string, name: string, rarity: "uncommon" | "rare", cost: number, trigger: (up: number) => Trigger, ...effect: Op[]): HabitCardDef {
  const face = (up: number): HabitFace => ({ cost, effect, keywords: [], passives: { statics: [], triggers: [trigger(up)] } });
  return { id: cardKey(key), name, type: "habit", rarity, archetype: "neutral", symbols: [], base: face(0), upgraded: face(1) };
}

export const cards: CardDef[] = [
  card("beam", "First Light", "starter", 1, up => [hit(glow(4, 3 + up * 2))]),
  card("wake", "Afterglow", "starter", 1, up => [hit(trail(4, 4 + up * 2))]),
  card("fold", "Cocoon", "starter", 1, up => [block(6 + 3 * up)]),
  card("dust", "Wing Dust", "starter", 0, up => [block(2 + 2 * up), draw(1)], "exhaust"),
  card("flash", "Flashbulb", "common", 0, up => [hit(5 + up * 3)], "exhaust"),
  card("mist", "Mist Veil", "common", 1, up => [block(glow(4, 3 + up))]),
  card("foam", "Sea Foam", "common", 1, up => [block(trail(4, 3 + up))]),
  card("skim", "Skim", "common", 1, up => [hit(7 + up * 3), draw(1)]),
  card("wisp", "Marsh Wisp", "common", 0, up => [oil(1 + up)], "exhaust"),
  card("fan", "Fan the Wick", "common", 1, up => [draw(2 + up), oil(1)], "exhaust"),
  card("fog", "Fog Horn", "common", 1, up => [status("shaken", 1 + up), hit(7)]),
  card("sweep", "Searchlight", "common", 2, up => [sweep(13 + up * 5)]),
  card("prism", "Prism", "uncommon", 1, up => [status("exposed", 2), hit(6 + up * 3)]),
  card("sun", "Sun Fleck", "uncommon", 0, up => [hit(glow(1, 2 + up))], "exhaust"),
  card("arc", "Arc Lamp", "uncommon", 1, up => [sweep(trail(4, 4 + 2 * up))]),
  card("ember", "Live Ember", "uncommon", 1, up => [hit(ash(6, 5 + 2 * up))]),
  card("cinder", "Cinder Coat", "uncommon", 1, up => [block(ash(6, 3 + up))]),
  card("spark", "Spark Shower", "uncommon", 1, up => [hit(3 + up, 3)]),
  card("salt", "Salt Spray", "uncommon", 1, up => [status("bleeding", 5 + up * 2), block(5)]),
  card("sunrise", "Daybreak", "rare", 2, up => [sweep(ash(16, 7 + up * 3))]),
  card("bell", "Bell Buoy", "rare", 0, up => [draw(3 + up), oil(1)], "exhaust"),
  card("echo", "Echo Chamber", "rare", 1, up => [hit(trail(2, 2 + up), 3)]),
  card("lens", "Fresnel Lens", "rare", 1, up => [hit(glow(3, 7 + up * 2)), block(6)]),
  // Keep the wick lit, spend the last drop, or wait for a bigger opening.
  card("locket", "Match Safe", "common", 0, up => [oil(1), block(3 + 3 * up)], "pocket", "exhaust"),
  card("pilot", "Lantern Spark", "common", 1, up => [hit(8 + 3 * up), when(sparked, grit(2))]),
  card("trim", "Trim the Wick", "common", 1, up => [block(7 + 3 * up), when(sparked, draw(2))]),
  card("stump", "Candle Stub", "common", 1, up => [hit(8 + 4 * up), when(left(0), oil(1))], "exhaust"),
  card("flurry", "Wing Beats", "common", 1, up => [hit(4 + up, 2), when(sparked, hit(4 + up, 2))]),
  card("dusk", "Dusk Oil", "common", 0, up => [block(4 + 3 * up), next(oil(2))], "exhaust"),
  card("gale", "Gale Lantern", "uncommon", 2, up => [grit(2 + up), sweep(8), when(sparked, block(9))], "exhaust"),
  card("keeper", "Lightkeeper", "uncommon", 1, up => [block(scale(heat, 5, 2 + up)), draw(1)]),
  habit("anchor", "Anchor Light", "uncommon", 1, up => ({
    on: "statusApplied", to: "player", status: "grit", when: null, effect: [block(7 + 3 * up)],
  }), block(4)),
  habit("vigil", "Night Watch", "rare", 1, up => ({
    on: "turnEnd", when: sparked, effect: [next(oil(1), draw(2 + up))],
  }), draw(1)),
  card("furnace", "White Flame", "rare", 1, up => [grit(scale(heat, 0)), hit(4 + up, 3)], "exhaust"),

  // Block is still there to stop the attack after it powers a hit.
  card("shellback", "Shellback", "common", 1, up => [hit(scale(guard, 5 + 4 * up))], "pocket"),
  card("jetty", "Breakwater", "common", 2, up => [block(11 + 4 * up), hit(scale(guard, 0))]),
  card("reef", "Reef Knot", "common", 1, up => [block(7 + 3 * up), when(atLeast(guard, 12), oil(1))], "exhaust"),
  card("raft", "Life Raft", "common", 1, up => [block(8), next(block(7 + 5 * up))]),
  card("silk", "Spun Silk", "common", 0, up => [block(3 + 2 * up), when(atLeast(guard, 9), draw(2))], "exhaust"),
  card("glass", "Sea Glass", "uncommon", 1, up => [block(scale(guard, 5 + 4 * up))], "exhaust"),
  card("breakers", "Breakers", "uncommon", 1, up => [sweep(scale(guard, 4 + 4 * up)), when(atLeast(guard, 14), status("shaken", 1, "allEnemies"))]),
  card("tiller", "Hard to Port", "uncommon", 1, up => [block(6 + 3 * up), when(atLeast(guard, 12), grit(3))]),
  habit("wall", "Sea Wall", "rare", 2, up => ({
    on: "turnEnd", when: null, effect: [sweep(scale(guard, 0, 1 + up))],
  }), block(8)),
  card("mirror", "Mirror Bay", "rare", 2, up => [hit(scale(guard, 3 + 2 * up), 3)], "pocket"),

  // Choose what to burn. Soot is fuel, but so is the attack needed next turn.
  card("moult", "Moult", "common", 1, up => [chooseAsh(2), block(ash(5 + 3 * up, 3))]),
  card("kindling", "Kindling", "common", 0, up => [chooseAsh(1), draw(1 + up)], "exhaust"),
  card("hull", "Hollow Hull", "common", 1, up => [hit(10 + 4 * up), chooseAsh(1), draw(1)]),
  card("sootfall", "Sootfall", "common", 0, up => [status("shaken", 1, "allEnemies"), sweep(3 + 2 * up)], "exhaust"),
  card("char", "Charcoal", "common", 1, up => [status("bleeding", ash(2 + 2 * up, 1))], "exhaust"),
  card("shavings", "Lamp Shavings", "uncommon", 1, up => [draw(2), chooseAsh(2), when(atLeast(burns, 3), oil(1 + up))], "exhaust"),
  card("kiln", "Salt Kiln", "uncommon", 1, up => [chooseAsh(2), grit(ash(1 + up, 1))], "exhaust"),
  card("fireflies", "Fireflies", "uncommon", 2, up => [hit(4 + up, ash(2, 1))]),
  habit("tinder", "Tinderbox", "uncommon", 1, up => ({
    on: "turnStart", when: atLeast(burns, 3), effect: [draw(1 + up), block(6)],
  }), chooseAsh(2)),
  card("bonfire", "Beach Fire", "rare", 1, up => [chooseAsh(3), sweep(ash(5, 7 + 3 * up))], "exhaust"),

  // Bleeding ticks through Block. Other marks buy time or turn each cut into more hits.
  card("barb", "Fishhook", "common", 0, up => [status("bleeding", 3 + 2 * up)], "exhaust"),
  card("sting", "Nettle Sting", "common", 1, up => [hit(7 + 3 * up), status("bleeding", 4)]),
  card("drift", "Drift Net", "common", 1, up => [status("shaken", 1, "allEnemies"), block(6 + 4 * up)]),
  card("buoy", "Red Buoy", "common", 1, up => [status("exposed", 1), draw(1 + up)]),
  card("rust", "Rust Water", "common", 1, up => [hit(scale(brine, 6, 2 + up))]),
  card("squid", "Ink Cloud", "common", 1, up => [status("shaken", 1), status("bleeding", 5 + 2 * up)]),
  card("tangle", "Kelp Forest", "uncommon", 1, up => [status("bleeding", 4 + up, "allEnemies"), status("exposed", 1, "allEnemies")], "exhaust"),
  card("spines", "Urchin Spines", "uncommon", 1, up => [hit(4 + up, scale(marks, 1, 2))]),
  card("shells", "Razor Shells", "uncommon", 1, up => [block(scale(brine, 4 + 4 * up)), status("bleeding", 3)]),
  habit("shoal", "Feeding Frenzy", "uncommon", 1, up => ({
    on: "statusApplied", to: "enemy", when: null, effect: [{ op: "damage", amount: 6 + 3 * up, times: 1, target: { sel: "subject" } }],
  }), draw(1)),
  habit("red", "Red Tide", "rare", 1, up => ({
    on: "turnStart", when: null, effect: [status("bleeding", 5 + 2 * up, "allEnemies")],
  }), status("bleeding", 3, "allEnemies")),
  card("shark", "Blood Moon", "rare", 1, up => [status("bleeding", 3 + 3 * up), status("bleeding", scale(brine, 0))], "exhaust"),

  // Leave something on the draw pile, in hand, or waiting for the tide to turn.
  card("soundings", "Soundings", "common", 1, up => [draw(3 + up), onTop]),
  card("mooring", "Mooring Line", "common", 1, up => [block(10 + 3 * up), onTop, next(draw(1))]),
  card("flare", "Signal Flare", "common", 1, up => [hit(8 + 4 * up), next(draw(2))]),
  card("shoals", "Shallows", "common", 1, up => [block(6 + 3 * up), draw(1)], "pocket"),
  card("ripples", "Ripples", "common", 1, up => [sweep(6 + 2 * up), next(sweep(8 + 2 * up))]),
  card("hush", "Hush", "uncommon", 1, up => [pause("chosen"), draw(1 + up)], "pocket", "exhaust"),
  card("highwater", "Flood Tide", "uncommon", 1, up => [block(8 + 3 * up), next(oil(2), draw(2))], "exhaust"),
  card("comet", "Comet Tail", "uncommon", 2, up => [status("exposed", 1, "allEnemies"), next(sweep(8 + 2 * up, 3))]),
  card("tonight", "Moonrise", "uncommon", 0, up => [next(grit(3 + up), draw(2))], "exhaust"),
  card("still", "Dead Calm", "rare", 2, up => [pause("allEnemies"), next(oil(2 + up), draw(3))], "exhaust"),

  // Choose who to finish first and which card gets to lead.
  card("diver", "Kingfisher", "common", 1, up => [hit(12 + 4 * up), when(kill, oil(1), draw(2))]),
  card("shard", "Bottle Shard", "common", 0, up => [hit(4 + 2 * up), when(opener, status("exposed", 1))], "exhaust"),
  card("launch", "Cast Off", "common", 1, up => [block(7 + 3 * up), when(opener, oil(1))]),
  card("swoop", "Low Flight", "common", 1, up => [hit(6 + 2 * up), when(left(0), hit(6 + 2 * up, 2))]),
  card("twins", "Twin Stars", "uncommon", 1, up => [hit(6 + 2 * up), sweep(6 + 2 * up)]),
  card("hail", "Hailstorm", "uncommon", 2, up => [hit(7 + 2 * up, 3), when(kill, sweep(25 + up * 10))], "pocket"),
  card("stream", "Slipstream", "uncommon", 1, up => [hit(9 + 3 * up), when(atLeast({ count: "playedThisTurn" }, 3), draw(2), oil(1))], "exhaust"),
  card("full", "Full Sail", "uncommon", 1, up => [hit(6 + up, 2), when(atLeast({ count: "energy" }, 3), grit(3 + up))]),
  card("swarm", "Moth Swarm", "rare", 2, up => [hit(4 + up, glow(2, 1))], "pocket"),
  habit("chorus", "Dawn Chorus", "rare", 1, up => ({
    on: "cardDrawn", when: null, effect: [sweep(2 + up)],
  }), draw(2)),

  { type: "junk", id: cardKey("shadow"), name: "Shadow", rarity: "special", leaves: "encounter" },
  { type: "junk", id: cardKey("soot"), name: "Soot", rarity: "special", leaves: "never" },
];

function relic(key: string, name: string, rarity: RelicDef["rarity"], passives: RelicDef["passives"]): RelicDef {
  return { id: relicId(`moth_${key}`), name, rarity, passives };
}
const first = (...effect: Op[]): RelicDef["passives"] => ({ statics: [], triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 1 }, effect }] });
export const lanterns = [
  relic("jar", "Oil Jar", "rare", { statics: [{ mod: "energyCarry", cap: 10 }], triggers: [] }),
  relic("flint", "Twin Flint", "rare", first(oil(1), draw(2))),
  relic("coal", "Hot Coals", "rare", { statics: [], triggers: [{ on: "turnStart", when: { cond: "compare", of: { count: "exhausted" }, atLeast: 2 }, effect: [oil(1)] }] }),
];
export const relics = [
  ...lanterns,
  relic("shell", "Limpet", "common", first(block(10))),
  relic("kite", "Paper Kite", "common", first(draw(2))),
  relic("wick", "Dry Wick", "common", first(oil(1))),
  relic("flame", "Blue Flame", "uncommon", first({ op: "gainGrit", n: 2 })),
  relic("tide", "Rip Tide", "uncommon", first(sweep(9))),
  relic("star", "North Star", "boss", { statics: [{ mod: "energyPerTurn", delta: 1 }], triggers: [] }),
  relic("crown", "Coral Crown", "boss", first({ op: "gainGrit", n: 4 })),
  relic("coat", "Storm Glass", "boss", { statics: [], triggers: [{ on: "turnStart", when: null, effect: [block(5)] }] }),
  relic("chart", "Star Chart", "boss", { statics: [], triggers: [{ on: "turnStart", when: null, effect: [draw(2)] }] }),
];
