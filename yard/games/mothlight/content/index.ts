import type { ActDef, ActNo, CaseDef, EnemyDef, LeadDef, Game, Op, Tuning } from "../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, leadId, indexById, CHASSIS_WORDS, CLASSIC_STATUSES } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { cards, cardKey, lanterns, relics } from "./cards.ts";
import { WICK_TUNING, wick } from "../mechanics/wick.ts";

const enemies: EnemyDef[] = [];
const fights: CaseDef[] = [];
const leads: LeadDef[] = [];
const attack = (amount: number, times = 1): Op => ({ op: "attack", amount, times });
const shell = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "self" } });
const grow = (stacks: number): Op => ({ op: "applyStatus", status: "grit", stacks, target: { sel: "self" } });
const shadow: Op = { op: "addJunk", card: cardKey("shadow"), to: "drawTop" };
const curse = (status: "shaken" | "exposed" | "bleeding"): Op => ({ op: "applyStatus", status, stacks: 2, target: { sel: "player" } });
type Move = [string, ...Op[]];

function coast(act: ActNo, name: string, cast: [string, string, string, string, string], signal: string): ActDef {
  const prefix = `moth_${act}_`;
  function foe(key: string, title: string, hp: number, first: Move, ...moves: Move[]) {
    const id = enemyId(prefix + key);
    const role = key === "boss" ? "boss" : key === "ray" ? "elite" : "regular";
    const pressure = (act - 1) * 2;
    // Ordinary foes have 1.7 times the health they were first given on Hard, so a fight outlasts its first turn; the
    // elites and bosses get theirs from the economy's eliteBossHp. Regular is one small step below, in health and in hits.
    const ordinary = role === "regular";
    const hardBaseHp = Math.round(hp * (ordinary ? 1.7 * (1 + pressure * 0.28) : 1 + pressure * 0.09));
    const regularHp = Math.round(hardBaseHp * (ordinary ? 0.85 : 1.9 * 0.85));
    const harder = (label: string, effect: Op[], extra: number) => effect.map(op => {
      if (op.op !== "attack") return op;
      if (typeof op.amount !== "number" || typeof op.times !== "number") throw new Error(`Expected fixed hits for ${label}`);
      return attack(op.amount + Math.ceil(extra / op.times), op.times);
    });
    const moveOf = ([label, ...effect]: Move, index: number) => ({
      id: actionId(`${id}_${index}`), name: label, effect: harder(label, effect, pressure), hardEffect: harder(label, effect, pressure * 1.5),
    });
    const opening = moveOf(first, 0);
    const rest = moves.map((move, index) => moveOf(move, index + 1));
    enemies.push({ id, name: title, hp: regularHp, hardBaseHp, role, acts: [act], triggers: [],
      pattern: { actions: [opening, ...rest], opener: [], swaps: [], then: { kind: "cycle", order: [opening.id, ...rest.map(move => move.id)] } } });
    return { enemy: id, cast: null, ownStep: null };
  }
  const surge = 4 + act * 3;
  // Glass Harbour teaches the alternating attack and guard. In the Choir, a
  // chime to the right of another foe protects it. In the Sound, a missed
  // chance to interrupt a foe costs the next draw or powers up its next hit.
  const crab = foe("crab", cast[0], 19 + act * 10, ["Pincer", attack(surge)],
    act === 3 ? ["Black nacre", shell(16), shadow] : ["Tuck in", shell(4 * act), attack(4)],
    ["Scuttle", attack(act + 3, 2)]);
  const jelly = foe("jelly", cast[1], 10 + act * 6,
    act === 2 ? ["Peal", attack(4), { op: "gainBlock", target: { sel: "leftOfSelf" }, amount: 11 }] :
    act === 3 ? ["Moonburn", curse("bleeding"), attack(3)] : ["Pulse", attack(4)],
    act === 3 ? ["Falling stars", attack(3, 3)] : ["Sting", curse("bleeding"), attack(2 * act)]);
  const gull = foe("gull", cast[2], 21 + act * 13,
    act === 3 ? ["Snatch", shadow, attack(6)] : ["Screech", curse("exposed"), attack(3)],
    ["Dive", attack(surge + 5)],
    act === 2 ? ["Updraft", grow(3), shell(8)] : ["Bank", attack(surge), shell(4)]);
  const ray = foe("ray", cast[3], 29 + act * 24, ["Undertow", attack(surge + 3), curse("shaken")],
    ["Breach", attack(5 + act, 2)],
    act === 1 ? ["Sink", shell(9), attack(surge)] :
    act === 2 ? ["Bass note", curse("exposed"), shell(12)] : ["Swallow the sun", grow(3), attack(9)]);

  // The three keepers ask for different answers. Save Block for the King's
  // high water, clear the Choir's reinforcements, race the growing eclipse.
  const boss = act === 1 ? foe("boss", cast[4], 88,
    ["Black tide", attack(10), shell(5)], ["Shipwreck", attack(5, 2)],
    ["Low water", shell(5), attack(6)], ["High water", attack(16)]) :
    act === 2 ? foe("boss", cast[4], 141,
      ["Toll", attack(13), curse("exposed")],
      ["Refrain", attack(6, 2), { op: "summon", enemy: jelly.enemy, count: 1, upTo: 1 }],
      ["Undersong", shell(10), attack(5)], ["Final chord", attack(19)]) :
    foe("boss", cast[4], 219,
      ["Black tide", attack(16), curse("bleeding")], ["Penumbra", attack(7, 3), shadow],
      ["Waxing dark", grow(2), shell(15), attack(6)], ["Totality", attack(28)]);
  // The extra gold is visible before committing to the tougher detours.
  const salvage = (key: string) => key === "reef" ? 25 : key === "jetty" ? 12 : 0;
  function fight(key: string, title: string, tier: CaseDef["tier"], ...slots: typeof crab[]) {
    const id = caseId(prefix + key);
    fights.push({ id, name: title, act, tier, street: false, place: { plate: `bg/district/${prefix}coast`, mirror: false, ways: [] },
      opening: null, people: [], enemies: slots, waves: [], scene: { name, pattern: null }, beats: [], optional: null, rival: null,
      onClose: salvage(key) ? [{ op: "reward", grant: { grant: "gold", amount: salvage(key) } }] : [], followUps: [] });
    return id;
  }
  function route(kind: LeadDef["kind"], key: string, title: string, ...slots: typeof crab[]) {
    const id = leadId(prefix + key);
    const target = fight(key, title, kind === "elite" ? "elite" : "normal", ...slots);
    const foes = slots.map(slot => enemies.find(enemy => enemy.id === slot.enemy)!.name).join(" + ");
    const text = salvage(key) ? `${foes} · +${salvage(key)} gold` : foes;
    leads.push({ id, act, kind, title, text, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: target }, reads: [] });
    return id;
  }
  return { act, name, coldOpens: [fight("shore", name, "normal", crab)],
    boss: { variants: [], fallback: fight("beacon", signal, "boss", boss) },
    midpoint: route("midpoint", "pier", "Broken Pier", crab, jelly),
    elites: [route("elite", "deep", "Deep Channel", ray)],
    pool: [route("pool", "mast", "Crow's Nest", gull), route("pool", "pool", "Tide Pools", jelly, jelly),
      route("pool", "jetty", "Old Jetty", gull, jelly), route("pool", "reef", "White Reef", gull, crab)],
    street: [route("street", "shoal", "The Shoal", crab)] };
}

const acts = [
  coast(1, "Glass Harbour", ["Bottlecap", "Dewbell", "Bread Thief", "Velvet Ray", "The Buoy King"], "Strike the Match"),
  coast(2, "The Drowned Choir", ["Barnacle", "Blue Chime", "Choir Gull", "Organ Ray", "Mother of Bells"], "Wake the Choir"),
  coast(3, "Midnight Sound", ["Black Pearl", "Moon Drop", "Night Heron", "Noon Eater", "The Last Eclipse"], "Call Them Home"),
] as const;

// The wick's own numbers sit under `mech`, where an override reaches them by path (mech.wick.carry=0).
const tuning: Tuning & { readonly mech: { readonly wick: typeof WICK_TUNING } } = {
  spendLimit: 0, draw: 5, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10,
  missByDrunk: Array(11).fill(0), deadByDrunk: Array(11).fill(0), margin: null, substitution: null, pairs: false, waveOffset: 0,
  mech: { wick: WICK_TUNING },
};

export const game: Game = {
  rules: { ...rules, mechanics: { defining: wick } }, statuses: CLASSIC_STATUSES.map(status => status.id === "grit" ? { ...status, name: "Flame" } : status),
  words: { ...CHASSIS_WORDS, hero: "Pip", health: "health", foeNumbers: "twins", notesOnIntent: true, statusEnds: "ends", hits: "reached", opening: "Choose a lantern for the crossing." },
  content: {
    name: "mothlight", acts, cards: indexById(cards), relics: indexById(relics), enemies: indexById(enemies), cases: indexById(fights), leads: indexById(leads), flags: {}, people: {},
    firstChoice: { at: "start", relics: lanterns.map(lantern => lantern.id) },
    starterDeck: ["beam", "beam", "beam", "wake", "wake", "fold", "fold", "fold", "fold", "dust"].map(cardKey), hardJunk: cardKey("soot"),
    economy: {
      maxHp: 64, startGold: 75, energy: 3, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
      healAfterCase: { regular: 7, hard: 3 }, bossHealMissing: { regular: 10000, hard: 7000 }, restHeal: 3000,
      gold: { normal: 18, elite: 35, boss: 65 }, cardPrice: { common: 40, uncommon: 60, rare: 90 }, relicPrice: { common: 90, uncommon: 125, rare: 150 },
      removal: { base: 50, step: 20 }, fence: { cards: 3, relics: 0, halfPrice: 0 },
      offerOdds: { normal: { common: 6000, uncommon: 3500, rare: 500 }, elite: { common: 3000, uncommon: 5000, rare: 2000 } },
      rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 1000, 2000], offerSize: 3, eliteRelicOffer: 2,
      daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 2,
      hard: { leadLifespan: 0, eliteBossHp: 19000, elites: 1, firstEliteBy: 4, largestStepExtra: 0, waveEarlier: 0 },
    },
    tuning,
  },
};
