// Everybody Back In's terms (the YARD kit's design 2.1; packages/wiki/src/registry.ts): every word a player reads that
// names a rule (each status and mark on a thing, each of the cage's counts, the words the cards say their rules in, the
// plan's rooms), each with its popout (`short`), its page (how it works, with its numbers, one rule a sentence, each
// naming its subject), the rules it rests on, and the cards, trophies and foes that make it and read it.
//
// Every number is read from the game's data (the cage's and the dare's tuning, the statuses' notes, the economy, a
// cell's pay), never typed. Makers and readers come from the cards' words to the cage (`CARD_ROLES`, each of the
// cage's words read once), core's own ops (packages/wiki/src/roles.ts), the trophies the cage reads by their keys
// (`TROPHY_ROLES`) and the things' own cage data: `wiki.term-figures` holds the numbers to the words of what each term
// rests on, and `wiki.term-makers` holds the makers to the engine's fights. A maker the probe of the engine never reaches
// is in `reading.unseen` with why, and each such entry is played on the real engine by test/wiki-unseen.test.ts.
//
// The client marks every term in every sentence it draws (client/index.tsx `words.terms`); the names of the game's
// things are read first (`names`), so "Steel Bars" or "The Quiet Thing" is a name and never a term's word.

import type { CardDef, Effect, EnemyDef, RelicDef } from "../../../packages/core/src/index.ts";
import { statusTableOf, wordsOf } from "../../../packages/core/src/index.ts";
import { statusNote } from "../../../packages/protocol/src/index.ts";
import type { GameTerm, GameTerms, Ref } from "../../../packages/wiki/src/registry.ts";
import { statusRow, thingNames } from "../../../packages/wiki/src/registry.ts";
import type { RoleOf, RoleReading, Unseen } from "../../../packages/wiki/src/roles.ts";
import { makerLines, rolesOf } from "../../../packages/wiki/src/roles.ts";
import { game } from "../content/index.ts";
import { STARSTRUCK_BPS } from "../content/statuses.ts";
import { CAGE_POOL, cageTuning } from "../mechanics/cage/tuning.ts";
import { cellPay } from "../mechanics/cage/value.ts";
import { dareTuning } from "../mechanics/dare/tuning.ts";
import type { CageCardEv, ThingData } from "../mechanics/types.ts";
import { POWER_EVS } from "../mechanics/types.ts";

const GAME = "beast";
const cage = cageTuning(game);
const dare = dareTuning(game);
const economy = game.content.economy;
/** The cards more Reading Glasses has Read make better (its passive on the economy's `studyUpgrades`). */
const glasses = game.content.relics["beast_reading_glasses" as keyof typeof game.content.relics]?.passives.statics.flatMap((x) => (x.mod === "economy" && x.field === "studyUpgrades" ? [x.delta] : []))[0] ?? 0;

/** A share in basis points as a person says it. */
function share(bps: number): string {
  const said: Readonly<Record<number, string>> = { 2500: "a quarter", 3333: "a third", 5000: "half", 7500: "three quarters", 10000: "all" };
  return said[bps] ?? `${bps / 100} percent`;
}

// ---- what each of the cage's words does to the terms ------------------------------------------------------------------

/** A term a word makes, and a term it reads, as lists: `[makes, reads]`. */
type Says = readonly [makes: readonly string[], reads: readonly string[]];

/** Fright on what a card frightens: it fills the nerve, runs a thing in (its push) and past the nerve is panic. */
const FRIGHT = ["fright", "panic", "push"] as const;

/**
 * Every word a card says to the cage (mechanics/types.ts `CageCardEv`), and what it makes and reads, as its rule does it
 * (mechanics/cage/rules.ts and ops/<family>.ts). A word a test or a new card adds and this table lacks is a type error.
 */
const CARD_ROLES: Readonly<Record<CageCardEv, Says>> = {
  // The probe's words.
  aimed: [[], ["hiding"]],
  scare: [FRIGHT, []],
  spook: [["spooked"], []],
  star: [["starstruck"], []],
  prize: [["prize"], []],
  scareByHype: [FRIGHT, ["hype"]],
  scareByPush: [FRIGHT, ["push"]],
  scareByStatuses: [FRIGHT, ["cornered", "spooked", "starstruck", "prize", "jittery", "on-camera", "creeped-out", "special-guest"]],
  doubleFright: [FRIGHT, ["fright"]],
  loud: [[], []],
  scareLoose: [FRIGHT, ["loose"]],
  bars: [["bar"], []],
  hype: [["hype"], []],
  draw: [[], []],
  calm: [[], ["panic"]],
  prizeAll: [["prize"], ["loose"]],
  scaffold: [["bar"], ["bar", "door"]],
  echo: [FRIGHT, ["nerve"]],
  wild: [["hype"], ["door", "head"]],
  amp: [[], ["loud"]],
  megaphone: [FRIGHT, ["hype"]],
  louder: [[], ["loud"]],
  barsByHype: [["bar"], ["hype"]],
  reveal: [FRIGHT, ["hype"]],
  cooldown: [["block"], ["hype"]],
  doubleHype: [["hype"], ["hype"]],
  hypeByPanic: [["hype"], ["panic"]],
  scareByNoise: [FRIGHT, ["big-noise"]],
  barsByNoise: [["bar"], ["big-noise"]],
  double: [["bar"], ["bar"]],
  rattle: [FRIGHT, ["bar"]],
  behind: [["block"], ["bar"]],
  drawByBars: [[], ["bar"]],
  drawByHype: [[], ["hype"]],
  barsByPush: [["bar"], ["push"]],
  drawByHeads: [[], ["head"]],
  barsByClasses: [["bar"], ["class"]],
  drawByDrawn: [[], []],
  runNow: [["push"], ["nerve"]],
  shutNow: [[], ["bar", "door"]],
  lockOne: [[], ["push", "cell"]],
  dared: [[], []],
  // The pool's marks.
  jitter: [["jittery"], []],
  jitterLoose: [["jittery"], ["loose"]],
  starLoose: [["starstruck"], ["loose"]],
  scareByStar: [FRIGHT, ["starstruck"]],
  unstar: [[], ["starstruck"]],
  scareByEscapes: [FRIGHT, ["cornered"]],
  uncorner: [[], ["cornered"]],
  uncount: [[], ["grit"]],
  unbonus: [[], ["cornered", "grit"]],
  spookLoose: [["spooked"], ["loose"]],
  findAll: [[], ["hiding"]],
  weld: [[], ["bar"]],
  hushNext: [[], ["quiet"]],
  drawMore: [[], []],
  barsByHundreds: [["bar"], ["cell"]],
  // The Show.
  // Thumbnail Face: its own Loud reaches the thing it just put On Camera, and that pays Hype.
  onCamera: [["on-camera", "hype"], []],
  onCameraLoose: [["on-camera"], ["loose"]],
  stream: [["hype"], ["on-camera"]],
  hypeByNoise: [["hype"], ["big-noise"]],
  hypeBlock: [["block"], ["hype"]],
  // Superfan: each card that gives Hype is Loud more by it, itself too (Loud 2 and 2 Hype: Loud 4, a big noise).
  hypeLoud: [["big-noise"], ["hype", "loud"]],
  premiere: [FRIGHT, ["hype"]],
  blockByHype: [["block"], ["hype"]],
  // The Volume.
  mosh: [FRIGHT, ["panic"]],
  aimByNoise: [FRIGHT, ["big-noise"]],
  stack: [["bar"], ["loud"]],
  loudUp: [[], ["loud"]],
  calmAfter: [[], ["panic"]],
  // The Dread.
  creep: [["creeped-out"], []],
  creepLoose: [["creeped-out"], ["loose"]],
  creepOthers: [["creeped-out"], ["loose"]],
  doubleCreep: [["creeped-out"], ["creeped-out"]],
  haunt: [["creeped-out"], []],
  tickNow: [FRIGHT, ["creeped-out"]],
  scareByCreep: [FRIGHT, ["creeped-out"]],
  creepByFright: [["creeped-out"], ["fright"]],
  blockByCreep: [["block"], ["creeped-out"]],
  copyCreep: [["creeped-out"], ["creeped-out"]],
  contagion: [["creeped-out"], ["creeped-out"]],
  creepOnDoor: [["creeped-out"], ["door"]],
  doubleTick: [[], ["creeped-out"]],
  creepLooseByNoise: [["creeped-out"], ["big-noise"]],
  barsOnOwnRun: [["bar"], ["push"]],
  // The Crowd.
  guest: [["special-guest"], []],
  blockByHeads: [["block"], ["head"]],
  hypeByHeads: [["hype"], ["head"]],
  barsByHeads: [["bar"], ["head"]],
  barsOnRun: [["bar"], ["push"]],
  scareByHeads: [FRIGHT, ["head"]],
  scareClass: [FRIGHT, ["class"]],
  passOn: [FRIGHT, ["fright"]],
  runAll: [["push"], ["nerve"]],
  // The Build.
  spareTurn: [["bar"], ["door"]],
  cheapHold: [[], ["door"]],
  releaseOne: [[], ["push"]],
  blockToBars: [["bar"], ["block"]],
  aimRattle: [FRIGHT, ["bar"]],
  barsUp: [["bar"], ["bar"]],
  holdNow: [[], ["door", "bar"]],
  // The Giveaway.
  scareByUsed: [FRIGHT, ["used-up"]],
  barsByUsed: [["bar"], ["used-up"]],
  hypeByUsed: [["hype"], ["used-up"]],
  scareLooseByUsed: [FRIGHT, ["used-up"]],
  giveAll: [["used-up"], []],
  giveaway: [FRIGHT, ["used-up"]],
};

/** How a word gives a status to a thing: on foes, put on from nothing or added to what it holds. */
const STATUS_WAYS: Partial<Record<CageCardEv, readonly RoleOf[]>> = {
  star: [{ term: "starstruck", role: "makes", on: "foes", way: "puts" }, { term: "starstruck", role: "makes", on: "foes", way: "adds" }],
  starLoose: [{ term: "starstruck", role: "makes", on: "foes", way: "puts" }, { term: "starstruck", role: "makes", on: "foes", way: "adds" }],
};

/** The cage's words in an effect: `{ op: "mech", id: "cage", ev, n }`. */
const cageOps = (effect: Effect): { readonly ev: CageCardEv; readonly n: number }[] =>
  (effect as readonly { readonly op: string; readonly id?: string; readonly ev?: string; readonly n?: number }[]).filter((o) => o.op === "mech" && o.id === "cage").map((o) => ({ ev: o.ev as CageCardEv, n: o.n ?? 0 }));

/** What a card's words do to the terms at a tier: its words to the cage, its Loud, its keywords and core's ops it says. */
function cardRoles(def: CardDef, tier: number): RoleOf[] {
  if (def.type === "junk") return [];
  const face = tier > 0 ? def.upgraded : def.base;
  const out: RoleOf[] = [];
  const make = (...ts: readonly string[]) => out.push(...ts.map((term) => ({ term, role: "makes" as const })));
  const read = (...ts: readonly string[]) => out.push(...ts.map((term) => ({ term, role: "reads" as const })));
  for (const { ev, n } of cageOps(face.effect)) {
    const ways = STATUS_WAYS[ev];
    const [makes, reads] = CARD_ROLES[ev];
    if (ways !== undefined) out.push(...ways);
    else make(...makes);
    read(...reads);
    // Its Loud lands on everything not shut in, in the cage too: Fright, and past a nerve panic; a big one is big noise.
    // Mic Drop calms the cage after its noise, and what its noise runs in runs in after that calm: it leaves no panic.
    if (ev === "loud" && n > 0) make(...FRIGHT.filter((t) => t !== "panic" || !cageOps(face.effect).some((o) => o.ev === "calmAfter")), ...(n >= cage.bigLoud ? ["big-noise"] : []));
    // A power is used up as it is played (its words say so), and stays down for the fight.
    if (POWER_EVS.includes(ev)) make("used-up");
  }
  for (const op of face.effect as readonly { readonly op: string; readonly id?: string; readonly ev?: string }[]) {
    // You may use up a card from your hand (core `exhaustFromHand`).
    if (op.op === "exhaustFromHand") make("used-up");
    // A dare card's bet (mechanics/dare): one more dare open.
    if (op.op === "mech" && op.id === "dare" && op.ev === "bet") make("dare");
  }
  // A card that says Used up is out once played (core `exhaust`): one more card used up this fight.
  if (face.keywords.includes("exhaust")) make("used-up");
  // Lights Flicker gives Creeped Out and cashes all of it in at once: it leaves none.
  if (cageOps(face.effect).some((o) => o.ev === "tickNow")) return out.filter((r) => !(r.term === "creeped-out" && r.role === "makes"));
  return out;
}

/** What each trophy the cage reads by its key does to the terms, as its words say it (content/relics.ts; mechanics/cage/trophies.ts). */
const TROPHY_ROLES: Readonly<Record<string, Says>> = {
  beast_indoor: [[], ["loud"]],
  beast_bullhorn: [[...FRIGHT, "big-noise"], ["loud"]],
  beast_earplugs: [[], ["loud", "cage"]],
  beast_padlock: [["bar"], ["bar", "door"]],
  beast_spare_key: [[], ["door"]],
  beast_padded: [["fright"], ["nerve"]],
  beast_chalk: [FRIGHT, ["door", "head"]],
  beast_popper: [[], ["loud"]],
  beast_biscuit: [["hype"], []],
  beast_ring_light: [["hype"], ["door"]],
  beast_confetti: [[], ["hype"]],
  beast_pleaser: [["hype"], ["dare"]],
  beast_stunt_mat: [[], ["dare", "forfeit"]],
  beast_double: [["prize-money"], ["dare"]],
  beast_mixed_bag: [["prize-money"], ["cell", "class"]],
  beast_boombox: [["big-noise"], []],
  beast_creepy_doll: [["creeped-out"], []],
  beast_bedtime: [["creeped-out"], ["creeped-out"]],
  beast_glow_stick: [["creeped-out"], []],
  beast_clicker: [["block"], []],
  beast_toolbox: [["bar"], []],
  beast_hard_hat: [["block"], ["door"]],
  beast_poker_chip: [["bar"], ["dare"]],
  beast_gift_bag: [["block"], ["used-up"]],
  beast_donation_box: [["prize-money"], ["used-up"]],
  beast_night_vision: [[], ["hiding"]],
  beast_whistle: [["bar"], ["loud"]],
  beast_laugh_track: [["hype"], ["panic"]],
  beast_catch_release: [["hype"], []],
  beast_foam_finger: [["hype"], []],
  beast_velvet_rope: [[], ["special-guest", "push"]],
  beast_name_tags: [["special-guest"], []],
  beast_folding_chairs: [["bar"], ["door", "head"]],
  // A cut takes fewer bars, so more stand: the engine reads it as bars made.
  beast_gaffer: [["bar"], ["bar"]],
  beast_tally_wall: [["block"], ["cell"]],
  beast_prop_box: [FRIGHT, ["cornered", "spooked", "starstruck", "prize", "jittery", "on-camera", "creeped-out", "special-guest"]],
  beast_teleprompter: [[], ["hype"]],
  beast_studio_audience: [["hype"], ["cell", "head"]],
  beast_echo_chamber: [["big-noise"], ["big-noise"]],
  beast_night_light: [[], ["creeped-out", "panic"]],
  beast_blackout: [FRIGHT, ["creeped-out", "spooked"]],
  beast_collector_shelf: [[], ["special-guest", "head"]],
  beast_prize_wheel: [[], ["used-up"]],
  beast_turnstile: [[], ["door"]],
  beast_reading_glasses: [[], ["rest"]],
  beast_second_camera: [FRIGHT, ["hype"]],
  beast_seekers_lamp: [["push"], ["jittery"]],
  beast_clown_car: [[], ["push", "door"]],
  beast_commentary: [FRIGHT, ["hype"]],
  beast_late_checkout: [["block"], ["door"]],
  beast_prize_budget: [[], ["prize", "forfeit"]],
  // Its Creeped Out past one nerve moves to another thing (no more Fright in all); its price pushes harder in the cage.
  beast_found_footage: [["push"], ["creeped-out"]],
  beast_clearance: [[], ["used-up"]],
  beast_feedback_loop: [[...FRIGHT, "big-noise"], ["big-noise"]],
  beast_must_go: [["used-up"], ["used-up"]],
};

function trophyRoles(def: RelicDef): RoleOf[] {
  const [makes, reads] = TROPHY_ROLES[def.id as string] ?? [[], []];
  return [...makes.map((term) => ({ term, role: "makes" as const })), ...reads.map((term) => ({ term, role: "reads" as const }))];
}

/** What a thing's own cage data does to the terms: a hider hides; a thing that counts gains its count by its own moves; a cut reads the bars. */
function foeRoles(def: EnemyDef): RoleOf[] {
  const data = (def.mech as Readonly<Record<string, unknown>> | undefined)?.["cage"] as ThingData | undefined;
  const out: RoleOf[] = [];
  if (data?.hides === true) out.push({ term: "hiding", role: "makes" });
  if ((data?.counts ?? 0) > 0) out.push({ term: "grit", role: "makes", on: "foes", way: "puts" });
  for (const a of def.pattern.actions)
    for (const op of cageOps(a.effect)) {
      if (op.ev === ("cut" as CageCardEv)) out.push({ term: "bar", role: "reads" });
      if (op.ev === ("forget" as CageCardEv)) out.push({ term: "fright", role: "reads" }, { term: "hiding", role: "makes" });
    }
  return out;
}

/** One maker of these terms the probe never reaches, and why. */
const unseen = (kind: "card" | "trophy", id: string, ts: readonly string[], why: string): Unseen[] => ts.map((term) => ({ ref: { kind, id: `beast_${id}` }, term, why }));

/**
 * Makers the engine's probe never reaches (harness/checks/wiki/makers-probe.ts), each played on the real engine by
 * test/wiki-unseen.test.ts, which fails for an entry it has no play of.
 */
export const UNSEEN: readonly Unseen[] = [
  // A card that asks the player for a card first (use one up, put one back): the probe reads it while it still asks.
  ...unseen("card", "bargain_bin", [...FRIGHT, "used-up"], "it asks which card to use up before it frightens, and the probe reads it while it asks"),
  ...unseen("card", "triple_dog", [...FRIGHT, "used-up"], "it asks which card to put back before its noise lands, and the probe reads it while it asks"),
  ...unseen("card", "over_shoulder", ["push"], "it asks which card to put back before its noise lands, and the probe reads it while it asks"),
  ...unseen("card", "clear_shelves", ["block", "used-up"], "it asks which cards to use up first, and the probe reads it while it asks"),
  ...unseen("card", "give_away", ["used-up"], "it asks which card to use up, and the probe reads it while it asks"),
  ...unseen("card", "bury_tape", ["used-up"], "it asks which card to use up, and the probe reads it while it asks"),
  // A card whose noise lands where the probe's fights stood no thing for it.
  ...unseen("card", "final_round", [...FRIGHT], "its door shuts first, so its Loud 1 lands only on things loose after it: a thing one short of its nerve runs in, past it when Spooked"),
  ...unseen("card", "final_round", ["block"], "upgraded it gains Block as it shuts the door, and the probe's fights read the door's going first"),
  ...unseen("card", "prize", ["panic"], "its Loud 1 lands on what is in the cage, and the probe's states had the cage empty when it was played"),
  ...unseen("card", "across_hall", ["panic"], "its Loud 1 lands on what is in the cage, and the probe's states had the cage empty when it was played"),
  ...unseen("card", "warehouse", ["big-noise"], "it uses up the hand the probe gave it a reader in, so the big noise is read with none"),
  // A card whose making comes on a later turn or at a door.
  ...unseen("card", "front_row", ["block"], "its Block comes at the next turn's start, after the foes' turn the probe does not read"),
  ...unseen("card", "nightmare_fuel", ["creeped-out"], "its Creeped Out comes when a later door shuts"),
  // A trophy whose moment the replayed fights never met.
  ...unseen("trophy", "bullhorn", [...FRIGHT, "big-noise"], "it acts only on a card of Loud 3 or more as printed"),
  ...unseen("trophy", "chalk", FRIGHT, "it acts on the card after a door of two or more heads"),
  ...unseen("trophy", "prop_box", FRIGHT, "it acts only on an aimed card at a thing with a status or mark on it"),
  ...unseen("trophy", "blackout", FRIGHT, "it acts only on a thing both Creeped Out and Spooked"),
  ...unseen("trophy", "commentary", FRIGHT, "its price acts only on a card that gives Hype"),
  ...unseen("trophy", "feedback_loop", [...FRIGHT, "big-noise"], "it acts only on a card of Loud 3 or more"),
  ...unseen("trophy", "echo_chamber", ["big-noise"], "it acts only on a big noise carried into the next turn"),
  ...unseen("trophy", "found_footage", ["push"], "its price acts only on a Creeped Out thing in the cage"),
  ...unseen("trophy", "poker_chip", ["bar"], "it acts only on a dare taken"),
  ...unseen("trophy", "pleaser", ["hype"], "it acts only on a dare taken"),
  ...unseen("trophy", "whistle", ["bar"], "it acts only on a card of Loud 3 or more"),
  ...unseen("trophy", "gift_bag", ["block"], "it acts only on a card used up"),
  ...unseen("trophy", "late_checkout", ["block"], "it acts only on a held door"),
  ...unseen("trophy", "tally_wall", ["block"], "it acts only when A Hundred Days shut a cell in an earlier fight"),
  ...unseen("trophy", "must_go", ["used-up"], "it acts on the draw after a card is used up"),
  ...unseen("trophy", "bedtime", ["creeped-out"], "it acts only on a card that gives Creeped Out"),
  ...unseen("trophy", "name_tags", ["special-guest"], "it acts only on a thing Everybody Back In frightens into the cage"),
];

/** What the cage's own data does to the terms, beside core's ops (packages/wiki/src/roles.ts); core's Block is its Block. */
export const reading: RoleReading = {
  block: "block",
  card: (def, tier) => cardRoles(def, tier),
  trophy: (def) => trophyRoles(def),
  foe: (def) => foeRoles(def),
  unseen: UNSEEN,
};

const roles = rolesOf(game, reading);

// ---- the terms --------------------------------------------------------------------------------------------------------

/** A term: its popout, its page (the popout first), its forms and rules, its makers and readers from the reading, and the rules that make it. */
function term(id: string, name: string, kind: GameTerm["kind"], forms: readonly string[], short: string, more: readonly string[], rules: readonly string[], ruleMakers: readonly string[] = []): GameTerm {
  const makes: Ref[] = [...roles.makes(id), ...ruleMakers.map((r) => ({ kind: "rule" as const, id: r }))];
  return { id, name, kind, forms, short, page: [short, ...more], rules, makes, reads: roles.reads(id) };
}

const nameOf = (r: Ref): string =>
  (r.kind === "card" ? game.content.cards[r.id as keyof typeof game.content.cards]?.name : r.kind === "trophy" ? game.content.relics[r.id as keyof typeof game.content.relics]?.name : r.kind === "foe" ? game.content.enemies[r.id as keyof typeof game.content.enemies]?.name : r.id) ?? r.id;
const say = (r: Ref): string => (r.kind === "card" ? `play ${nameOf(r)}` : r.kind === "trophy" ? `hold ${nameOf(r)}` : nameOf(r));
const THING = { one: "thing", many: "things" } as const;

/** A status's term: its note as the game says it, with the forms and the rules, and how a player comes by it (roles.ts `makerLines`) unless `own` says it in the page's own words. */
function status(id: string, forms: readonly string[], more: readonly string[], rules: readonly string[], ruleMakers: readonly string[] = [], own = false): GameTerm {
  const d = statusTableOf(game).find((x) => x.id === id)!;
  const row = statusRow(d, statusNote(d, wordsOf(game)));
  return term(row.id, row.name, "status", forms, row.short, [...more, ...(own ? [] : makerLines(d.name, roles.made(row.id), say, THING))], rules, ruleMakers);
}

/** A mark the cage keeps on a thing: its page, then how a player gives it (roles.ts `makerLines`, from its makers). */
function mark(id: string, name: string, forms: readonly string[], short: string, more: readonly string[], rules: readonly string[]): GameTerm {
  const by = roles.made(id).filter((m) => m.ref.kind === "card" || m.ref.kind === "trophy").map((m) => nameOf(m.ref));
  const line = by.length === 0 ? [] : [`${and(by)} ${by.length === 1 ? "gives" : "give"} ${name === "prize" ? "a prize" : name}.`];
  return term(id, name, "keyword", forms, short, [...more, ...line], rules);
}

/** "a, b and c". */
const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

export const terms: GameTerms = {
  game: GAME,
  names: thingNames(game),
  terms: [
    // ---- the statuses on a thing (content/statuses.ts) ----
    status("cornered", ["Cornered"], ["A burst lets everything in the cage out, and each thing it lets out is Cornered once more.", "A Cornered thing stays Cornered until it is shut in."], ["cage.cornered", "cage.short"], ["cage.short"]),
    status("starstruck", ["Starstruck"], ["Starstruck stacks, but a Starstruck thing's hits are softer by the same share at any number."], []),
    // Every act's boss counts (content/enemies.ts `counts`), and SCP-3125's name would read as a figure to the figures'
    // check, so the page says who in its own words.
    status("grit", ["Counted", "(?<=(?:its|thing's|the) )count"], ["A thing that counts raises its count after each of its moves, a move a prize takes too.", "A Counted thing's hits each land harder by its count.", "The boss of each act gains Counted by its own moves."], ["cage.count"], ["cage.count"], true),
    // ---- the marks the cage keeps on a thing ----
    mark("spooked", "Spooked", ["Spooked"], "Every Loud number lands on it once more for each Spooked.", ["A Spooked thing takes each card's Loud once more for each Spooked it holds, in the cage or out.", "A Spooked thing stays Spooked until it is shut in."], ["cage.loud"]),
    mark("prize", "prize", ["prizes?"], "It loses its next move.", ["A thing holding a prize loses its next move."], ["cage.their-turn"]),
    term("hiding", "Hiding", "keyword", ["Hiding", "hid(?:es?|ing|er)"], "Its intent stays hidden until you aim a card at it.", ["A hiding thing shows its intent from the moment a card is aimed at it.", "A card's Loud alone does not find a hiding thing.", "Night-Vision Camera shows the intent of every thing that hides."], ["cage.hider"]),
    mark("jittery", "Jittery", ["Jittery"], "Each card you aim at it frightens it more, by its Jittery.", ["Each card you aim at a Jittery thing frightens it 1 more for each Jittery, as Peekaboo says.", "The Seeker's Lamp counts each Jittery 3 times.", "A Jittery thing keeps its Jittery until it is shut in."], []),
    mark("on-camera", "On Camera", ["On Camera"], "Each card that frightens it gives you Hype, by its On Camera.", ["Each card whose Fright or Loud reaches an On Camera thing gives you 1 Hype for each On Camera on it, as Thumbnail Face says.", "An On Camera thing pays once a card, however much of the card reaches it.", "An On Camera thing keeps its On Camera until it is shut in."], []),
    mark("creeped-out", "Creeped Out", ["Creeped Out"], "With your first card each turn, it takes its Creeped Out as Fright.", ["A Creeped Out thing takes Fright equal to its Creeped Out when you play your first card each turn.", "A Creeped Out thing keeps its Creeped Out until it is shut in or a card cashes it in.", "A burst halves the Creeped Out on each thing it lets out, rounded down."], ["cage.short"]),
    mark("special-guest", "Special Guest", ["Special Guests?"], "In the cage it counts as more heads, by its Special Guest.", ["A Special Guest counts 1 more head in the cage, as Plus One says.", "Collector's Shelf makes each Special Guest count as two more heads, not one.", "A Special Guest's heads count at its door, in its cell's pay and in a dare."], ["cage.win"]),
    // ---- a thing and the cage ----
    term("frighten", "Frighten", "keyword", ["[Ff]righten(?:s|ed)?"], "Gives a thing that much Fright.", ["To frighten a thing, play a card that says Frighten, or any Loud card.", "Selfie frightens a thing 4: it gives that thing 4 Fright.", "A thing runs into the cage the moment its Fright reaches its nerve."], ["cage.nerve", "cage.run-in"]),
    term("fright", "Fright", "keyword", ["Fright"], "What fills a thing's nerve. Once it reaches the nerve, the thing runs into the cage.", ["A thing runs into the cage the moment its Fright reaches its nerve, after the card that did it.", "Fright past a thing's nerve is panic.", "Fright falls only when the cage is calmed or bursts, or when a card lets a thing out."], ["cage.nerve", "cage.panic", "cage.run-in"]),
    term("nerve", "nerve", "keyword", ["nerve"], "How much Fright a thing takes before it runs into the cage.", ["A thing's nerve is the bar under it, and its Fright fills that bar.", "Nothing is killed: a thing whose Fright reaches its nerve runs into the cage."], ["cage.nerve"]),
    term("panic", "panic", "keyword", ["panic"], "Fright past a thing's nerve. In the cage, each point of panic pushes the bars 1 harder.", ["To make a thing panic, frighten it past its nerve.", "In the cage, every point of panic adds 1 to the push.", "Calming the cage takes all its panic off."], ["cage.panic"]),
    // "Calm the cage: ..." opens Duck's sentence, and "Calming the cage ..." the panic rule's (beast-wiki verify r1).
    term("calm", "calm", "keyword", ["[Cc]alm(?:s|ed|ing)?"], "Everything in the cage falls back to its nerve: its panic is gone.", ["Calming the cage takes off every point of panic in it.", "A calmed thing stays in the cage."], ["cage.panic"]),
    term("push", "push", "keyword", ["push(?:es)?"], "How hard what is in the cage pushes on the bars.", ["Each thing in the cage pushes with its own push, which is shown on it.", "Each point of a thing's panic adds 1 to its push.", "The push in the cage is the push of everything in it, added up."], ["cage.push", "cage.panic"]),
    term("bar", "bar", "keyword", ["bars?"], "What the cage holds with. The door shuts when the bars cover the push.", ["As your turn ends with something in the cage, the door shuts on it if the bars are at least the push.", "A shut door takes every bar, unless a card or a trophy says it leaves some.", `If the bars are short, you can hold the door for ${cage.doorPrice} health for each bar short.`, "If the bars are short and you do not hold the door, the cage bursts."], ["cage.door", "cage.short"]),
    term("cage", "cage", "keyword", ["cages?", "caged"], "The open cage in the room. A thing runs into it when its Fright reaches its nerve.", ["A thing runs into the cage the moment its Fright reaches its nerve.", "No card can aim at a thing in the cage.", "A card's Loud still reaches a thing in the cage, unless you hold Earplugs."], ["cage.run-in", "cage.loud"]),
    term("door", "door", "keyword", ["doors?"], "The cage's door. When it shuts, everything in the cage goes into one cell.", ["To shut the door, end your turn with the bars at least the push, or play a card that shuts it now, such as Slam the Door.", "The door shuts as your turn ends when the bars are at least the push.", "Everything in the cage goes into one cell when the door shuts, out of the fight.", "A new cage stands open after the door shuts.", "An empty cage keeps its bars as your turn ends."], ["cage.door"]),
    term("burst", "burst", "keyword", ["bursts?"], "When the bars are short and you do not hold the door, the cage bursts.", ["A burst takes down every bar.", `A burst lets everything in the cage out at ${share(cage.burstBps)} its nerve, rounded down, with no panic.`, "A thing a burst lets out is Cornered.", "The Padded Cage lets things out at three quarters of their nerve instead."], ["cage.short"]),
    term("cell", "cell", "keyword", ["cells?"], "Where a shut door puts what was in the cage, out of the fight.", ["A shut door puts everything in the cage into one cell.", "When you win the fight, each cell pays prize money by the square of its heads.", "A big cell pays far more than the same heads in small cells."], ["cage.door", "cage.win"]),
    term("head", "head", "keyword", ["heads?"], "A thing in the cage counts as a head.", ["A Special Guest counts as more heads.", "A cell pays prize money by its heads, and a dare counts the heads its door shuts on."], ["cage.win", "dare.bet"]),
    term("loose", "loose", "keyword", ["loose"], "In the room: not in the cage and not shut in a cell.", ["A card you aim can go on any loose thing.", "Every loose thing acts on the things' turn."], ["cage.picks", "cage.their-turn"]),
    term("class", "class", "keyword", ["class(?:es)?"], "How hard a thing pushes: Safe, Euclid or Keter.", ["Each thing has a class, shown by its mark.", "A Keter thing pushes hardest."], ["cage.push"]),
    term("loud", "Loud", "keyword", ["Loud"], "When the card has done its act, everything not shut in takes this much Fright.", ["A Loud card's number lands as Fright on everything not shut in, in the cage or out, its own target too.", "Earplugs keeps your noise off what is in the cage."], ["cage.loud"]),
    // Each sentence names its card (the ask-mend lesson: a packed "It" is misread). A line saying Quiet is no thing's
    // was measured and did not keep the ask's model from reading Peekaboo's "Frighten it 3. Quiet." as making the thing
    // Quiet (beast-wiki verify r2, 2026-12-20: 8 questions before and after), so the page does not say it.
    term("quiet", "Quiet", "keyword", ["Quiet", "quiet"], "A Quiet card makes no noise: it frightens only what its words say.", ["A Quiet card has no Loud number, so nothing takes Fright from its noise."], ["cage.loud"]),
    term("big-noise", "big noise", "keyword", ["big noise"], `The Loud of your cards of Loud ${cage.bigLoud} or more played this turn, added up.`, [`The big noise counts the Loud of each card of Loud ${cage.bigLoud} or more played this turn, as it landed.`, "The big noise is gone when the turn ends."], ["cage.big-noise"]),
    term("hype", "Hype", "keyword", ["Hype"], "A count you build up in a fight. Cards that name it turn it into Fright, bars, Block or cards drawn.", ["To gain Hype, play a card that gives it, such as Turn It Up, or hold a trophy that does, such as The Biscuit Tin.", "Hype never falls but by a card that spends it.", `A fight starts with no Hype, unless you hold The Biscuit Tin, which starts each fight with ${cage.tin}.`, "Only the cards and trophies that name Hype read it."], ["cage.hype"]),
    term("block", "Block", "keyword", ["Block"], "Hits take Block before health.", ["Block lasts until the start of your next turn.", "Block does not stop the health that holding the door costs."], ["cage.short"]),
    // ---- your cards ----
    term("used-up", "Used up", "keyword", ["[Uu]sed up", "use up"], "Once played, it's out until the fight ends.", ["To use up a card, play a card that says Used up, or a card that lets you use up cards from your hand.", "Some cards count the cards used up this fight."], []),
    term("dare", "dare", "keyword", ["[Dd]ares?"], "A bet on your next door: it catches that many things, or more.", ["The next door that shuts judges a dare, held or not.", "A burst before that door loses the dare.", `A dare won pays ${dare.paysPerHead} prize money for each thing it bets on.`, `A dare lost costs ${dare.forfeit} health at the start of your next turn, and ${dare.step} more for each other dare still open when you took it.`], ["dare.bet", "dare.door", "dare.burst", "dare.won", "dare.lost", "dare.step"]),
    term("forfeit", "forfeit", "keyword", ["forfeits?"], "What a lost dare costs you: health, taken at the start of your next turn.", [`A forfeit is ${dare.forfeit} health, and ${dare.step} more for each dare still open when you took the dare.`, "Nothing forgives a forfeit."], ["dare.lost", "dare.step", "dare.cleared"]),
    term("prize-money", "prize money", "keyword", ["prize money"], "The run's money. Cells and won dares pay it, and the Shop takes it.", ["Each cell pays prize money when you win the fight.", "A dare won pays prize money."], ["cage.win", "dare.won"]),
    // ---- the plan's rooms the game's words name (the map's other rooms say themselves on the map) ----
    term("rest", "Rest", "term", ["Rest"], "A Rest room: sleep and heal, or Read.", ["Sleeping in a Rest room heals a share of your health, and the room says how much before you choose.", "A Rest room lets you sleep or Read, not both."], []),
    term("read", "Read", "term", ["(?<=\\S )Read\\b"], "The Rest room's other choice: Ruth makes some of your cards better.", [`Choosing Read makes ${economy.studyUpgrades} of your cards better, and Reading Glasses makes it ${economy.studyUpgrades + glasses}.`, "You pick each card that Read makes better."], []),
    term("shop", "Shop", "term", ["Shop", "shop"], "Nan's hatch: buy cards and trophies, or pay to take a card out of your deck.", ["The Shop sells cards and trophies for prize money.", "The Shop takes a card out of your deck for prize money, and the price rises each time."], []),
  ],
};
