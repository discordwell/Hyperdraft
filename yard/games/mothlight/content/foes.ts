// Everyone who waits on the crossing: their health, their moves and the one rule each has about you (mechanics/foes.ts).
// Numbers are Hard's. Regular is one small step below, in health and in hits.

import type { ActNo, ActionDef, ActionId, EnemyDef, EnemyId, Json, Op } from "../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../packages/core/src/index.ts";
import type { Rise, Trait } from "../mechanics/foes.ts";
import { PLANKS, traitDef } from "../mechanics/foes.ts";
import { cardKey } from "./cards.ts";

export const enemies: EnemyDef[] = [];

type Role = "regular" | "elite" | "boss";
/** How much harder the foes of an act hit than they were first written: a foe that stands must be felt, and one hand must not settle a hard fight. */
const HARDER: Readonly<Partial<Record<ActNo, Readonly<Record<Role, number>>>>> = { 1: { regular: 1, elite: 1.2, boss: 1.4 }, 2: { regular: 1.1, elite: 1.25, boss: 1.3 }, 3: { regular: 1.25, elite: 1.35, boss: 1.45 } };
/**
 * And on Hard again, in the last act alone. People who had never seen the game won five of six Hard runs, so every act struck harder there
 * (2026-12-22). Then 35 of a beginner's 40 runs ended in Act 1, and the strongest test player won one in five: in Acts 1 and 2 the foes of
 * Hard have more health than on Regular and strike no harder (the owner's side, 2026-12-24). The runs a strong player lost in Act 3 then ended in
 * its ordinary rooms, 22 of 80, and 4 at the last boss: the last boss alone strikes harder there now (the same day).
 */
const FIERCER: Readonly<Partial<Record<ActNo, Readonly<Record<Role, number>>>>> = { 3: { regular: 1, elite: 1, boss: 1.3 } };
/** How much more they stand. Three first players of three won on Hard and were hardly touched in Act 3, where a hand felled 270 to 400 health (2026-12-23). */
const STOUTER: Readonly<Partial<Record<ActNo, Readonly<Record<Role, number>>>>> = { 1: { regular: 1, elite: 1.1, boss: 1.25 }, 2: { regular: 1.05, elite: 1.15, boss: 1.1 }, 3: { regular: 1.25, elite: 1.3, boss: 1.2 } };
const hit = (amount: number, times = 1): Op => ({ op: "attack", amount, times });
/** A blow with all it has nailed on behind it. */
const planks = (amount: number): Op => ({ op: "attack", amount, times: 1, flags: [PLANKS] });
const block = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "self" } });
const shield = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "leftOfSelf" } });
const flame = (stacks: number): Op => ({ op: "applyStatus", status: "grit", stacks, target: { sel: "self" } });
const rally = (stacks: number): Op => ({ op: "applyStatus", status: "grit", stacks, target: { sel: "allEnemies" } });
const on = (status: "shaken" | "exposed" | "bleeding", stacks = 2): Op => ({ op: "applyStatus", status, stacks, target: { sel: "player" } });
const shadow: Op = { op: "addJunk", card: cardKey("shadow"), to: "drawTop" };
const steal: Op = { op: "mech", id: "foes", ev: "steal", n: 1 };
const sleep: Op = { op: "mech", id: "foes", ev: "sleep", n: 1 };

type Move = readonly [name: string, ...effect: Op[]];
/** What it does after anything else, and what it does after an attack. */
type Either = { readonly after: Move; readonly attack: Move };
/** The rules that read the foe's own moves are named alone here, and `foe` finds the moves. */
type Rule = Exclude<Trait, { readonly is: "cornered" | "asleep" | "answers" }> | { readonly is: "cornered" } | { readonly is: "asleep" } | { readonly is: "answers" };

function foe(act: ActNo, key: string, name: string, role: Role, written: number, rules: readonly Rule[], ...moves: readonly (Move | Either)[]): EnemyId {
  const id = enemyId(`moth_${act}_${key}`);
  const hp = Math.round(written * (STOUTER[act]?.[role] ?? 1));
  const actions = [] as unknown as [ActionDef, ...ActionDef[]];
  const softer = (op: Op): Op => (op.op === "attack" && typeof op.amount === "number" && typeof op.times === "number" ? { ...op, amount: op.amount - Math.floor((act - 1) / op.times) } : op);
  const by = (more: number) => (op: Op): Op => (op.op === "attack" && typeof op.amount === "number" ? { ...op, amount: Math.round(op.amount * more) } : op);
  const harder = HARDER[act]?.[role] ?? 1, onHard = harder * (FIERCER[act]?.[role] ?? 1);
  const move = ([label, ...written]: Move): ActionId => {
    const made = actionId(`${id}_${actions.length}`);
    actions.push({ id: made, name: label, effect: written.map(by(harder)).map(softer), hardEffect: written.map(by(onHard)) });
    return made;
  };
  const attack: Record<ActionId, ActionId> = {};
  const twice: Record<ActionId, ActionId> = {};
  const order = moves.map((m) => {
    if (!("after" in m)) return move(m);
    const base = move(m.after);
    attack[base] = move(m.attack);
    return base;
  }) as [ActionId, ...ActionId[]];
  const traits = rules.map((r): Trait => {
    if (r.is === "answers") return { is: "answers", attack };
    if (r.is === "asleep") return { is: "asleep", action: move(["Asleep", sleep]) };
    if (r.is !== "cornered") return r;
    moves.forEach((m, i) => {
      const [label, ...effect] = "after" in m ? m.after : m;
      twice[order[i]!] = move([label, ...effect.map((op) => (op.op === "attack" ? { ...op, times: 2 * (op.times as number) } : op))]);
    });
    return { is: "cornered", twice };
  });
  enemies.push({
    id, name, acts: [act], role, triggers: [],
    hp: Math.round(hp * 0.85),
    // The economy gives an elite and a boss 1.9 times their Hard health (economy.ts eliteBossHp).
    hardBaseHp: role === "regular" ? hp : Math.floor(hp / 1.9),
    pattern: { actions, opener: [], swaps: [], then: { kind: "cycle", order } },
    ...(traits.length === 0 ? {} : { mech: { foes: traits as unknown as Json }, traits: traits.map((t) => traitDef(t, name)) }),
  });
  return id;
}

// `line` stands beside the keeper from the start. Regression (a newcomer on Hard, 2026-12-24): that the last boss has three shapes stood behind a small sign.
const returns = (line: string, says: string, ...then: readonly Rise[]) => ({ is: "returns", then, says, line }) as const;

// ---- Act 1, Glass Harbour: one plain question each ----

/** The Harbour Master's, each with a lamp of the quay. */
const ARMS = 8;

const harbour = {
  // The cap turns with every card: to hold the last energy back leaves its claw raised, and to spend it brings the soft side round.
  bottlecap: foe(1, "crab", "Bottlecap", "regular", 49, [{ is: "dial" }], ["Tuck in", block(4), hit(3)], ["Scuttle", hit(4, 2)], ["Pincer", hit(10)]),
  dewbell: foe(1, "jelly", "Dewbell", "regular", 27, [{ is: "mourns", n: 2 }], ["Pulse", hit(4)], ["Sting", on("bleeding"), hit(2)]),
  thief: foe(1, "gull", "Bread Thief", "regular", 54, [{ is: "thief" }], ["Screech", on("exposed"), hit(3)], ["Snatch", steal, hit(6)], ["Dive", hit(14)]),
  // The third blow of these is one that three Cocoons do not hold: behind them one waited unhurt until the sum came out at one (a stranger, 2026-12-23).
  bollard: foe(1, "post", "Bollard", "regular", 40, [{ is: "guard" }], ["Lean", hit(4)], ["Stand fast", block(6), hit(3)], ["Topple", hit(15)]),
  clam: foe(1, "clam", "Penny Clam", "regular", 40, [{ is: "shut", n: 2 }], ["Snap", hit(10)], ["Spit", hit(3, 2)], ["Clap shut", hit(16)]),
  sprat: foe(1, "sprat", "Sprat", "regular", 13, [{ is: "shoal", n: 1 }], ["Nip", hit(2)], ["Dart", hit(3)]),
  bellows: foe(1, "puff", "Bellows", "regular", 42, [{ is: "swells", n: 3 }], ["Blow", hit(6)], ["Gulp", block(5), hit(5)], ["Gale", hit(14)]),
  seal: foe(1, "seal", "Harbour Seal", "regular", 60, [{ is: "flinches", n: 22 }], ["Slap", hit(9)], ["Belly flop", hit(18)], ["Bark", on("shaken", 1), hit(5)]),
  ray: foe(1, "ray", "Velvet Ray", "elite", 101, [{ is: "answers" }],
    { after: ["Undertow", hit(8), on("shaken")], attack: ["Breach", hit(7, 2)] }, { after: ["Sink", block(12), hit(5)], attack: ["Lash", hit(15)] }),
  port: foe(1, "port", "Port", "elite", 48, [{ is: "twin", n: 18 }], ["Red glare", hit(8)], ["Swing", hit(5), block(5)]),
  starboard: foe(1, "star", "Starboard", "elite", 48, [{ is: "twin", n: 18 }], ["Green glare", hit(3, 2)], ["Swing", hit(9)]),
  snuffer: foe(1, "snuff", "Old Snuffer", "elite", 98, [{ is: "drinks", n: 3 }], ["Pinch", hit(10)], ["Smother", block(8), hit(7)], ["Snuff", hit(13)]),
  // Each card that shields you boards it up, and every fourth turn all of that comes down on you: what you knock off it before then is worth as much as Block.
  wright: foe(1, "wright", "The Shipwright", "elite", 84, [{ is: "nails" }], ["Hammer down", hit(12)], ["Plank up", block(8), hit(5)], ["Down the slip", planks(6)], ["Tacks", hit(3, 3)]),
  // All wave in your first turn, so there is light to hold back for the next, when it stands there on four legs.
  horse: foe(1, "horse", "The White Horse", "elite", 94, [{ is: "tide" }], ["Trample", hit(14)], ["Toss its mane", on("shaken", 1), hit(4)], ["Gallop", hit(4, 3)], ["Draw back", block(8), hit(4)]),
  // Break the eggs and she is the worse for each; leave them and there are three of them.
  // The best decks lost 6 health to her where the other hard rooms took 18 (twenty runs, 2026-12-23): she strikes harder from the first turn on, since a few more health alone ends the weaker decks.
  blackback: foe(1, "nest", "Old Blackback", "elite", 66, [{ is: "mourns", n: 2 }], ["Mob", hit(5, 2)], ["Shriek", on("exposed", 1), hit(6)], ["Swoop", hit(13)]),
  // He took half as much health as the other two, from the strongest test player and from a beginner (2026-12-24).
  king: foe(1, "boss", "The Buoy King", "boss", 150, [{ is: "rights", n: 60 }], ["Black tide", hit(11), block(6)], ["Shipwreck", hit(6, 2)], ["Low water", block(8), hit(8)], ["High water", hit(20)]),
  // Two hard turns, then three light ones that leave you worse off for the next two: waiting him out costs more each round.
  master: foe(1, "master", "The Harbour Master", "boss", 160, [{ is: "arms", n: ARMS }],
    ["Harbour dues", hit(2, ARMS)], ["All hands", hit(3, ARMS)], ["Ink", on("shaken", 1), hit(1, ARMS)], ["Batten down", block(8), hit(1, ARMS)], ["Roll call", hit(1, ARMS), flame(1)]),
  // Most decks here build up to their heaviest blow; it asks for that one first, while the light is still held.
  whiskers: foe(1, "catfish", "Grey Whiskers", "boss", 115, [{ is: "fog", n: 2 }],
    ["Whiskers", hit(4, 3)], ["Roll over", hit(16)], ["Stir the mud", block(8), flame(1), hit(6)], ["Barb", on("bleeding"), hit(8)]),
};

// ---- Act 2, the Drowned Choir: a shell, a hide, and foes who listen to what you play ----

const choir = {
  barnacle: foe(2, "crab", "Barnacle", "regular", 72, [{ is: "crust", n: 6 }], ["Pincer", hit(12)], ["Tuck in", block(8), hit(7)], ["Scuttle", hit(7, 2)]),
  chime: foe(2, "jelly", "Blue Chime", "regular", 58, [{ is: "rings", n: 2 }], ["Peal", hit(7), shield(11)], ["Sting", on("bleeding"), hit(7)]),
  gull: foe(2, "gull", "Choir Gull", "regular", 112, [{ is: "answers" }],
    { after: ["Updraft", flame(2), block(8)], attack: ["Dive", hit(18)] }, { after: ["Screech", on("exposed"), hit(6)], attack: ["Dive", hit(18)] }),
  acolyte: foe(2, "wax", "Wax Acolyte", "regular", 84, [{ is: "fears" }], ["Snuff", hit(16)], ["Drip", hit(7, 2)]),
  leech: foe(2, "leech", "Font Leech", "regular", 92, [{ is: "drinks", n: 4 }], ["Sip", hit(8)], ["Gulp", block(6), hit(6)]),
  beadle: foe(2, "beadle", "Beadle", "regular", 80, [{ is: "counts", every: 5, hit: 6 }], ["Tut", on("shaken", 1), hit(6)], ["Rap", hit(10)]),
  gargoyle: foe(2, "stone", "Gargoyle", "regular", 78, [{ is: "hide", n: 4 }], ["Grind", hit(14)], ["Perch", block(9), hit(6)]),
  effigy: foe(2, "effigy", "Effigy", "regular", 105, [{ is: "asleep" }], ["Topple", hit(18)], ["Grope", hit(8, 2)]),
  // It played as the Sprat of Act 1 did (three guests, 2026-12-23): now many light hits are safe, or one that fells it, and with the
  // Great Bell after them, who minds many hits, the two ask for opposite things. The Flame grows each time round: with the Great Bell to come at once after the last of them, one alone was let sing for a hundred turns (a test player, 2026-12-23).
  chorister: foe(2, "chorister", "Chorister", "regular", 38, [{ is: "echoes" }], ["Sing", hit(7)], ["Descant", hit(5), on("exposed", 1), flame(1)]),
  ray: foe(2, "ray", "Organ Ray", "elite", 165, [{ is: "tolls", n: 2 }], ["Undertow", hit(11), on("shaken")], ["Breach", hit(12)], ["Bass note", on("exposed"), block(12)]),
  pane: foe(2, "pane", "Pane", "regular", 75, [], ["Shard", hit(13)], ["Glint", hit(9), on("bleeding")]),
  precentor: foe(2, "cantor", "Precentor", "elite", 136, [{ is: "leads" }], ["Give the note", rally(2), hit(9)], ["Beat time", hit(20)]),
};
const window = foe(2, "window", "Rose Window", "elite", 164, [{ is: "splits", into: choir.pane }], ["Lead lines", block(10), hit(20)], ["Glare", hit(28)]);
// It began with three hits while two cards of the first hand were locked, and ended 6 of the 14 runs that met it (test players, 2026-12-24).
const verger = foe(2, "verger", "The Verger", "elite", 190, [{ is: "locks", n: 2 }],
  ["Shoot the bolts", block(16), flame(2), hit(10)], ["Rattle", hit(6, 3)], ["Slam the door", hit(24)], ["Put out the candles", on("shaken"), hit(16)]);
const bell = foe(2, "bell", "The Great Bell", "boss", 190, [{ is: "swells", n: 2 }], ["Toll", hit(18)], ["Boom", hit(9, 2)], ["Hum", block(12), hit(10)]);
// A keeper who comes back grows while you wait, or fills your deck: felling the first shape is your choice, and Flame comes
// to you every quiet turn, so without it the safe way was to sit still for good (a reading, 2026-12-22: a hundred turns).
const mother = foe(2, "boss", "Mother of Bells", "boss", 140, [
  { is: "answers" }, returns("3 Choristers come next", "When it falls, 3 Choristers rise. When they fall, the Great Bell.", [choir.chorister, choir.chorister, choir.chorister], [bell])],
  { after: ["Refrain", hit(7, 2)], attack: ["Toll", hit(17)] }, { after: ["Undersong", block(12), flame(1), hit(9)], attack: ["Final chord", hit(22)] });
const organist = foe(2, "organist", "The Organist", "boss", 185, [{ is: "dial" }], ["Bass", hit(24)], ["Rest", block(10), hit(5)], ["Trill", hit(6, 3)]);
const eel = foe(2, "pipe", "Pipe Eel", "boss", 38, [{ is: "shoal", n: 2 }], ["Blast", hit(5)], ["Wheeze", hit(3), on("shaken", 1)]);
const organ = foe(2, "organ", "The Drowned Organ", "boss", 145, [
  { is: "counts", every: 5, hit: 8 }, returns("3 Pipe Eels come next", "When it falls, 3 Pipe Eels swim free. When they fall, the Organist.", [eel, eel, eel], [organist])],
  ["Prelude", hit(16)], ["Stops out", hit(7, 2)], ["Swell", block(10), flame(2), hit(12)]);
// Two who sing by turns: while one strikes hard the other catches breath, so whom to fell first is a question of whose blows you would rather keep.
const ebb = foe(2, "ebb", "Brother Ebb", "boss", 125, [{ is: "calls", n: 3 }], ["Long note", hit(13)], ["Undertone", on("shaken", 1), hit(5)], ["Breathe out", block(9), flame(1), hit(4)]);
const flow = foe(2, "flow", "Brother Flow", "boss", 125, [{ is: "calls", n: 3 }], ["Run of notes", hit(3, 3)], ["High note", hit(12)], ["Breathe in", block(9), flame(1), hit(4)]);
const abbot = foe(2, "abbot", "The Abbot", "boss", 180, [{ is: "withdraws" }], ["Crozier", hit(22)], ["Rosary", hit(6, 3)], ["Kneel", block(14), flame(2), hit(9)], ["Penance", on("exposed"), hit(14)]);

// ---- Act 3, Midnight Sound: the same questions with more at stake ----

const sound = {
  droplet: foe(3, "drop", "Droplet", "regular", 24, [{ is: "joins", into: enemyId("moth_3_jelly"), name: "Moon Drop" }], ["Drip", hit(8)], ["Burst", hit(11)]),
  pearl: foe(3, "crab", "Black Pearl", "regular", 142, [{ is: "hide", n: 8, cracks: 20 }], ["Pincer", hit(21)], ["Black nacre", block(16), shadow], ["Scuttle", hit(10, 2)]),
  heron: foe(3, "gull", "Night Heron", "regular", 172, [{ is: "cornered" }], ["Snatch", shadow, hit(13)], ["Stab", hit(18)], ["Bank", block(8), hit(13)]),
  angler: foe(3, "angler", "Angler", "regular", 155, [{ is: "baits", n: 4 }], ["Lure", hit(13)], ["Bite", hit(18)], ["Hang still", block(12), hit(5)]),
  // Thicken came on 2026-12-24: it struck for 20 or 32 every turn, and Two Lights and Black Kelp ended 5 of the 16 runs that came to them, all by
  // turn 2 (the players' lead). Its soft turn is also the one to fell it on, since it still makes its move.
  gloam: foe(3, "gloam", "Gloam", "regular", 144, [{ is: "last" }], ["Smother", on("bleeding"), hit(16)], ["Close in", hit(26)], ["Thicken", block(14), hit(6)]),
  urchin: foe(3, "urchin", "Black Urchin", "regular", 112, [{ is: "spines", n: 3 }], ["Roll", hit(16)], ["Bristle", block(12), hit(9)]),
  // Two of three guests struck 200 to 300 with a dozen small hits and never met its blow (2026-12-22): here a few great ones count.
  weight: foe(3, "weight", "Deadweight", "regular", 180, [{ is: "heavy", n: 5 }], ["Haul up", block(14), hit(8)], ["Drop", hit(24)]),
  // It struck for 20 or more every turn, and beside another foe that was 96 on Hard in two turns, in an ordinary room: of the 21 that
  // ended a run on equal decks 18 did so by turn 2 (2026-12-24). Now it holds on every third turn, and begins with that where it has company.
  lamprey: foe(3, "lamprey", "Lamprey", "regular", 130, [{ is: "mends", n: 8 }], ["Latch", hit(16)], ["Gnaw", hit(6, 3)], ["Hold on", block(12), hit(6)]),
  ray: foe(3, "ray", "Noon Eater", "elite", 262, [{ is: "eats", n: 3 }], ["Undertow", hit(28), on("shaken")], ["Breach", hit(15, 2)], ["Swallow the sun", flame(3), hit(21)]),
  dial: foe(3, "dial", "Star Dial", "elite", 280, [{ is: "dial" }], ["North", hit(44)], ["East", block(18), hit(20)], ["South", hit(11, 3)], ["West", on("exposed"), shadow, hit(15)]),
  mourner: foe(3, "mourner", "The Mourner", "elite", 190, [{ is: "last" }], ["Veil", block(12), hit(13)], ["Lament", hit(22)], ["Wail", hit(10, 2)]),
  // A thin deck of one good blow has to find another: many copies of a small one do half after the first.
  nautilus: foe(3, "nautilus", "The Nautilus", "elite", 280, [{ is: "learns" }], ["Jet", hit(25), on("shaken")], ["Ninety arms", hit(6, 5)], ["Hood", block(22), flame(1), hit(18)], ["Beak", hit(42)]),
};
const moon = foe(3, "jelly", "Moon Drop", "regular", 88, [{ is: "falls", into: sound.droplet, count: 2, name: "Droplet" }], ["Moonburn", on("bleeding"), hit(11)], ["Falling stars", hit(5, 3)]);
// The last fight of every run is the Eclipse, in one of three ways, and the chart says which from the act's first stop (the
// owner, 2026-12-24: one villain for a game): over the last beacon, in a lighthouse that walks, or in a whale.
const last = foe(3, "last", "The Last Dark", "boss", 240, [{ is: "dims" }], ["Nightfall", hit(27)], ["No stars", hit(12, 2)], ["Hush of the sea", block(18), hit(19)]);
const ring = foe(3, "ring", "The Diamond Ring", "boss", 185, [{ is: "spines", n: 2 }], ["Glitter", hit(6, 4)], ["Flare", hit(26)]);
const total = foe(3, "total", "Totality", "boss", 175, [{ is: "hide", n: 5 }], ["Black noon", hit(30)], ["Cold wind", hit(12, 2)]);
const eclipse = foe(3, "boss", "The Last Eclipse", "boss", 215, [
  returns("First of three shapes", "When it falls, the Diamond Ring (spines) comes if you have energy left, Totality (a hide) if you have none. Then the Last Dark, who puts out Flame.", { held: [ring], spent: [total] }, [last])],
  ["Black tide", hit(22), on("bleeding")], ["Penumbra", hit(9, 3), shadow], ["Waxing dark", flame(2), block(15), hit(12)]);
// It struck for a third more than the last shapes of the other two, and cost twice the health (test players, 2026-12-24).
const lit = foe(3, "lit", "The Ring of Fire", "boss", 250, [{ is: "drinks", n: 8 }], ["Beam", hit(28)], ["Sweep", hit(14, 2)]);
// Under half its health it strikes twice, and that was 76 damage on Hard, to 64 health: with it this one ended 9 of the 11 runs that came to it,
// and the other two 9 of 27 (the strongest test player on the bold road, 2026-12-24).
const keeper = foe(3, "keeper", "The Keeper", "boss", 190, [{ is: "cornered" }], ["Bare claw", hit(13)], ["Scrabble", hit(7, 2)]);
const lighthouse = foe(3, "light", "The Walking Eclipse", "boss", 195, [
  { is: "crust", n: 10 }, returns("First of three shapes", "When it falls, the Keeper leaves the shell. When the Keeper falls, the Ring of Fire comes.", [keeper], [lit])],
  ["Slam", hit(22)], ["Grind", hit(11, 2), shadow], ["Dig in", block(16), hit(16)]);

const rib = foe(3, "rib", "Rib", "boss", 80, [], ["Press", hit(10)], ["Splinters", hit(4, 3)], ["Close up", block(10), hit(6)]);
const heart = foe(3, "heart", "The Swallowed Eclipse", "boss", 300, [{ is: "caged", by: rib, n: 3, name: "Rib" }, { is: "leads" }],
  ["Beat", hit(7)], ["Flutter", on("shaken", 1), hit(4, 2)], ["Quicken", block(14), flame(1), hit(6)]);
const whale = foe(3, "whale", "The Eclipse's Whale", "boss", 440, [
  { is: "swallows", n: 2, every: 80, hits: 3 },
  { ...returns("Swallows you when it falls", "When it falls, it swallows you. The Swallowed Eclipse is inside, behind 3 Ribs. The cards the whale still holds cost you nothing there.", [rib, rib, rib, heart]), apart: true }],
  ["Fluke", hit(5, 3)], ["Come down", hit(26)], ["Old song", on("exposed"), hit(13)], ["Draw breath", block(20), flame(2), hit(13)]);

// ---- The hard rooms that had only the act's ordinary foes in them (2026-12-23) ----

const egg = foe(1, "egg", "Gull's Egg", "regular", 14, [{ is: "hatches", n: 3, into: harbour.thief, name: "Bread Thief" }], ["Rock", block(3)]);
// To wait makes it smaller and worse.
const candle = foe(2, "candle", "The Great Candle", "elite", 185, [{ is: "burns", n: 20, flame: 3 }], ["Drip", hit(5, 2)], ["Gutter", on("shaken", 1), hit(8)], ["Flare", hit(14)]);
// What you play last is gone until it falls: a card you would rather not draw again, or the best one, once.
const sexton = foe(2, "sexton", "The Sexton", "elite", 150, [{ is: "buries" }], ["Spade", hit(15)], ["Fill in", block(12), hit(8)], ["Knell", hit(5, 3)]);
// A hand of 300 settled the late hard fights in one turn; here light kept for the next turn is worth more than what is spent in this.
const albatross = foe(3, "albatross", "The Albatross", "elite", 235, [{ is: "wing", n: 110 }], ["Stoop", hit(30)], ["Long glide", block(20), hit(16)], ["Wingbeats", hit(11, 3)], ["Ill wind", on("exposed"), hit(17)]);
const fallen = foe(3, "fallen", "The Fallen Moon", "elite", 270, [{ is: "pulls", draw: 2, energy: 1 }], ["High water", hit(15, 2)], ["Cold face", hit(36)], ["Wane", block(24), hit(16)], ["Far side", shadow, hit(20)]);

export const cast = {
  1: { ...harbour, egg },
  2: { ...choir, window, verger, candle, sexton, mother, organ, ebb, flow, abbot },
  3: { ...sound, moon, albatross, fallen, eclipse, lighthouse, whale },
} as const;
