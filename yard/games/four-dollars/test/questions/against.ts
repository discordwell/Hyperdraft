// The proofs of the answers about the people against you and the run between two fights (wiki/questions.ts), in the words
// of test/wiki-questions.test.ts: a case of the pack through the real `step`, the contrast included, so that one would fail
// were the answer wrong. Most are played as `pack`: somebody worn down already, a visitor, a lead's kind or a run a few days
// on is nothing an example can state.

import { expect } from "vitest";
import type { Action, ActNo, BoardLead, CardUid, CaseDef, CaseStepDef, DeckEntry, Difficulty, EnemyState, EventBlock, FlagId, GameState, RunExampleSetup } from "../../../../packages/core/src/index.ts";
import { bossCase, buildRunExampleState, callerNow, dealtAct, favorId, fightHeal, flagId, goldRange, jobId, leadId, legalActions, newRun, observe, progressSteps, relicId, seed, spendAction, step } from "../../../../packages/core/src/index.ts";
import { noir } from "../../../../packages/content-noir/src/index.ts";
import type { InCase } from "../../../../packages/wiki/src/examples/dsl.ts";
import { after, card, endTurn, expect as check, play } from "../../../../packages/wiki/src/examples/dsl.ts";
import { ON_HIM, eco } from "../../wiki/numbers.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { A_BOX, ERRAND_PAYS, GUARD, INTEREST, KID, LAST_CALL, LIES, PAPER, PLUMB, PROOF, TAGS, hug } from "../../wiki/reads.ts";
import { RAGMAN_WARNED } from "../../../../packages/content-noir/src/act1/flags.ts";
import type { Proofs } from "../helpers/proof.ts";
import { SOURED_FOR, inCase, level, playedOn } from "../helpers/proof.ts";

const HP = eco.maxHp;
const ROYCE = "captain_royce";
const TESTIMONY = "read_him_his_testimony";

// ---- a fight, played by hand ------------------------------------------------------------------------------------------------

type Setup = RunExampleSetup;
/** A deck of these cards. Five of them are the same hand every turn. */
const deckOf = (...ids: readonly string[]): DeckEntry[] => ids.map((id, i) => card(`${id}${i + 1}`, id));
/** Two cards that fill nearly any step between them, all five symbols and a Hunch, and whatever else. */
const SOLVE = ["cross_reference", "index_cards"] as const;
const solving = (...ids: readonly string[]): DeckEntry[] => deckOf(...SOLVE, ...ids);

const stateOf = (s: Setup): GameState => structuredClone(buildRunExampleState(noir, s).state);
/** A case whose people have been in the room a turn, so they act from turn 1. */
export const inside = (c: string, deck: readonly DeckEntry[], more: Partial<InCase> = {}): GameState => stateOf(inCase(c, { deck, shuffles: [], enemies: {}, ...more }));
/** A case as the game starts it. */
function starting(c: string, deck: readonly DeckEntry[], more: Partial<InCase> = {}): GameState {
  const s = inCase(c, { deck, shuffles: [], enemies: {}, ...more });
  if (s.start.at !== "case") throw new Error("not a case");
  return stateOf({ ...s, start: { at: "case", day: s.start.day, case: s.start.case, soured: s.start.soured } });
}
const relics = (...ids: readonly string[]) => ids.map(relicId);

const going = (s: GameState): boolean => s.screen.screen === "encounter";
export const fightOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`no fight on the screen: ${s.screen.screen}`);
  return s.screen.enc;
};
const seen = (s: GameState) => {
  const { screen } = observe(noir, s);
  if (screen.view !== "encounter") throw new Error("no fight on the screen");
  return screen;
};
const legal = (s: GameState): readonly Action[] => legalActions(noir, s).map((x) => x.action);
function taken(s: GameState, a: Action): GameState {
  const r = step(noir, s, a);
  if (!r.ok) throw new Error(`refused: ${JSON.stringify(a)}`);
  return r.state;
}
/** The first of what can be done now that is this. */
function take(s: GameState, is: (a: Action) => boolean): GameState {
  const a = legal(s).find(is);
  if (a === undefined) throw new Error(`nothing of the kind can be done now: ${legal(s).map((x) => x.t).join(", ")}`);
  return taken(s, a);
}

const standing = (s: GameState, id: string): readonly EnemyState[] => fightOf(s).enemies.filter((e) => e.enemy === id);
const foe = (s: GameState, id: string): EnemyState => {
  const [e] = standing(s, id);
  if (e === undefined) throw new Error(`no ${id} stands: ${fightOf(s).enemies.map((x) => x.enemy).join(", ")}`);
  return e;
};
const lying = (s: GameState, id: string): boolean => (fightOf(s).down ?? []).some((d) => d.enemy.enemy === id);
/** Somebody worn down to this, as if he had been hit for the rest before. */
export function worn(s: GameState, id: string, hp = 1): GameState {
  const n = structuredClone(s);
  for (const e of fightOf(n).enemies) if (e.enemy === id) e.hp = hp;
  return n;
}
/** What he is put back to as a proof only waits: on Hard a turn of blows late in a run is more than a whole life. */
const lives = (): number => 5 * HP;
const rested = (s: GameState, hp = lives()): GameState => {
  const n = structuredClone(s);
  n.run.hp = hp;
  return n;
};
export const cardIn = (s: GameState, uid: CardUid): string => String(s.run.deck[uid]?.card);
/** A card of the hand, or somebody who owes you one, by its id, at this enemy where it wants one. */
export function plays(s: GameState, id: string, at?: string): GameState {
  const { piles, rack } = fightOf(s);
  const uid = [...piles.hand.map((h) => h.uid), ...(rack ?? []).map((r) => r.card)].find((u) => cardIn(s, u) === id);
  if (uid === undefined) throw new Error(`no ${id} to play`);
  const target = at === undefined ? null : ((fightOf(s).enemies.find((e) => e.enemy === at) ?? (fightOf(s).down ?? []).find((d) => d.enemy.enemy === at)?.enemy)?.uid ?? null);
  return taken(s, { t: "play", card: uid, target });
}
/** Beats him: he is worn down, and a Jab does the rest. */
const beats = (s: GameState, id: string): GameState => plays(worn(s, id), "jab", id);
/** Ends the turn on these cards of the hand. */
function ends(s: GameState, ...ids: readonly string[]): GameState {
  const hand = fightOf(s).piles.hand.map((h) => h.uid);
  const spent = ids.map((id) => {
    const at = hand.findIndex((u) => cardIn(s, u) === id);
    if (at === -1) throw new Error(`no ${id} to spend`);
    return hand.splice(at, 1)[0]!;
  });
  return taken(s, spendAction(spent));
}
/** Turns gone by with nothing done, back on his feet each time (`lives`). */
function waits(s: GameState, turns: number): GameState {
  for (let i = 0; i < turns; i++) s = ends(rested(s));
  return s;
}
/** Ends the turn on the two that solve, as many as he may spend. */
const spends = (s: GameState): GameState => ends(s, ...SOLVE.filter((id) => fightOf(s).piles.hand.some((h) => cardIn(s, h.uid) === id)).slice(0, seen(s).spendLimit));
/** Solves on, back on his feet each turn, until this holds. */
function solves(s: GameState, until: (s: GameState) => boolean): GameState {
  for (let i = 0; !until(s); i++) {
    if (i > 25) throw new Error("it never comes to that");
    s = spends(rested(s));
  }
  return s;
}
const PRICE = "every_man_has_his_price";
/** How often this one can still be paid off with any card. */
const left = (s: GameState, id: string): number => seen(s).enemies.find((e) => e.enemy === id)?.bribe?.left ?? 0;
/** This card of the hand, spent on him. */
const gives = (s: GameState, id: string, to: string): GameState => take(s, (a) => a.t === "answer" && a.enemy === foe(s, to).uid && a.card !== null && cardIn(s, a.card) === id);
/** Ninth Street with Every Man Has His Price in play and these in hand. */
const priced = (...ids: string[]): GameState => plays(inside("ninth_street_shakedown", [card("Price", PRICE), ...ids.map((id, i) => card(`${id}${i}`, id))]), PRICE);
/** The turn on which spending those two closes the case. */
function lastTurn(s: GameState): GameState {
  for (let i = 0; i < 25; i++) {
    const next = spends(rested(s));
    if (!going(next)) return s;
    s = next;
  }
  throw new Error("the case doesn't close");
}
const stepOf = (s: GameState, key: string) => {
  const it = progressSteps(fightOf(s).progress).find((x) => x.key === key);
  if (it === undefined) throw new Error(`no step ${key}`);
  return it;
};
const filled = (s: GameState, key: string): boolean => stepOf(s, key).filled;
const statuses = (s: GameState, id: string): Readonly<Record<string, number>> => Object.fromEntries(Object.entries(foe(s, id).statuses).filter(([, n]) => (n ?? 0) > 0)) as Record<string, number>;
const grit = (s: GameState, id: string): number => statuses(s, id)["grit"] ?? 0;
/** What the room is about to do to you, and everybody together. */
const roomHits = (s: GameState): number => seen(s).incoming.bySource.find((x) => x.actor === null)?.total ?? 0;
const lost = (s: GameState): number => s.run.hp - ends(s).run.hp;

// ---- the run ----------------------------------------------------------------------------------------------------------------

const open = (lead: string, lastDay: number): BoardLead => ({ lead: leadId(lead), lastDay, soured: false });
const board = (more: Partial<Setup> = {}): GameState => stateOf({ difficulty: level.now, seed: 1, start: { at: "board", day: 3 }, ...more });
const TAR = "a1_7_tar_street";
const TOWER = "a1_3_chalk_on_the_water_tower";
const SAL = "a1_9_big_sal";
const MIDPOINT = "a1_midpoint_the_jungle_under_the_viaduct";
const NEW_LAMP = "a3_2_the_lamplighters_round";
const onMap = (s: GameState): readonly string[] => s.run.leads.map((l) => String(l.lead));
/** A lead followed, with these people owing him one, and of this kind where it has one, paying the first thing the kind pays in. */
function follows(lead: string, more: { readonly setup?: Partial<Setup>; readonly favors?: readonly string[]; readonly kind?: string } = {}): GameState {
  const s = board({ board: [open(lead, 9)], ...more.setup });
  s.run.favors = (more.favors ?? []).map(favorId);
  const { kind } = more;
  if (kind !== undefined) s.run.leads = s.run.leads.map((l) => ({ ...l, job: { id: jobId(kind), since: s.run.day, ...(noir.content.jobs!.kinds[jobId(kind)]!.inKind === undefined ? {} : { inKind: 0 }) } }));
  return take(s, (a) => a.t === "follow");
}
const cards = (s: GameState): readonly string[] => Object.values(s.run.deck).map((c) => String(c.card));
/** The rewards of a case walked past, up to the map. */
function pastRewards(s: GameState, takes: (a: Action) => boolean = () => false): GameState {
  for (let i = 0; i < 12 && s.screen.screen === "reward"; i++) s = take(s, (a) => takes(a) || !legal(s).some(takes));
  return s;
}

const CALLERS = noir.content.callers!.list;
/** Who has been at the office already: everybody but these, and these with this answer. */
function calls(s: GameState, who: readonly string[], answered: Readonly<Record<string, string>> = {}): GameState {
  const n = structuredClone(s);
  n.run.called = CALLERS.filter((c) => !who.includes(c.id)).map((c) => ({ id: c.id, way: answered[c.id] ?? "", act: 1, day: 0 }));
  return n;
}
const inTheChair = (s: GameState): string | null => callerNow(noir, s.run)?.id ?? null;
const answers = (s: GameState, who: string, way: string): GameState => take(s, (a) => a.t === "mech" && a.payload === `caller:${who}:${way}`);

const cases: readonly CaseDef[] = Object.values(noir.content.cases);
const stepsOf = (c: CaseDef): CaseStepDef[] => c.beats.flatMap((b) => b.steps);
const tierOf = (s: GameState): CaseDef["tier"] => noir.content.cases[seen(s).case.id]!.tier;
const NINTH = "ninth_street_shakedown";
const LAMP = "the_lamplighters_round";
const LOFT = "the_ledger_cage";
const HOUSE = "the_ashworth_house_candle_chalk";
/** The steps in court before the last ones. */
const WITNESSES = ["swear_nell", "swear_doc", "swear_rosa", "swear_sorkin", "swear_ida"];
/** The last act's court with everybody heard, and one card spent a turn, so that the last steps open with symbols still to come. */
function inCourt(): GameState {
  let s = inside("pruitt_against_the_ashworth_trust", solving("jab", "jab", "jab"), { act: 3 });
  for (let i = 0; !WITNESSES.every((w) => filled(s, w)); i++) s = ends(rested(s), SOLVE[i % 2]!);
  return s;
}
/** Ninth Street, everybody in the room a turn already: a Mugger (Swing 4, and 2 Grit to himself) and a Pickpocket (Jostle 6, then 6 Block). */
const ninth = (...ids: readonly string[]): Setup => {
  const deck = deckOf(...ids);
  return inCase(NINTH, { deck, shuffles: [deck.map((d) => d.label)], enemies: { Mugger: 1, Pickpocket: 2, Mack: 3, Second: 4 } });
};

/** A case of nearly any kind closed by its last step, everybody in the room a turn already: what its people showed as he ended that turn at 65 HP, what he then lost to them, and what happened. */
export function asItCloses(c: string, act: ActNo, difficulty: Difficulty): { readonly shown: number; readonly lost: number; readonly events: readonly EventBlock[] } {
  const last = rested(lastTurn(playedOn(difficulty, () => inside(c, solving("duck", "duck", "duck"), { act }))), 65);
  const both = SOLVE.flatMap((id) => fightOf(last).piles.hand.filter((h) => cardIn(last, h.uid) === id).map((h) => h.uid)).slice(0, seen(last).spendLimit);
  const end = step(noir, last, spendAction(both));
  if (!end.ok || end.state.screen.screen !== "reward") throw new Error(`${c} doesn't close with a reward`);
  return { shown: seen(last).incoming.total, lost: 65 + fightHeal(noir.content, act)[difficulty] - end.state.run.hp, events: end.events };
}

/** The Ragman's Loft closed at this much HP, on the page that pays; and the morning Act 2 starts. */
function loftClosed(hp: number, ...ids: readonly string[]): GameState {
  const boss = solves(inside(LOFT, solving("jab", "jab", "jab"), { day: eco.daysPerAct, relics: relics(...ids) }), (x) => filled(x, "the_wire_cage"));
  return beats(rested(boss, hp), "ragman");
}
export const afterTheLoft = (hp: number): GameState => pastRewards(loftClosed(hp));

export const AGAINST: Proofs = {
  // ---- who gets up again ------------------------------------------------------------------------------------------------------
  "getup-why": {
    says: "fact",
    shows: "A Lamplighter and Victor beaten on turn 1 lie through turns 2 and 3, stand as turn 4 starts with half their HP, and hit again; the sign beside each says so. Ninth Street's Pickpocket never comes back. Most of Act 3's people get up, few before it, and nearly all alike.",
    plays: [],
    pack: () => {
      for (const [c, id, act] of [[LAMP, "lamplighter", 3], ["three_minutes_with_victor", "victor", 1]] as const) {
        const start = inside(c, deckOf("jab", "jab", "jab", "duck", "duck"), { act });
        let s = beats(start, id);
        const { maxHp } = fightOf(s).down![0]!.enemy;
        expect(seen(start).enemies.find((e) => e.enemy === id)?.traits?.find((t) => t.id === "gets_up")?.says, id).toContain(`lies still for your next ${LIES} turns, then stands with ${Math.floor(maxHp / 2)} health`);
        for (let turn = 1; turn <= LIES; turn++) {
          s = waits(s, 1);
          expect([lying(s, id), standing(s, id).length], `${id} on your turn ${turn + 1}`).toEqual([true, 0]);
        }
        s = waits(s, 1);
        expect(foe(s, id).hp, id).toBe(Math.floor(maxHp / 2));
        expect(seen(s).incoming.bySource.some((x) => x.actor === foe(s, id).uid && x.total > 0), `${id} swings again`).toBe(true);
      }
      const gone = waits(beats(inside(NINTH, deckOf("jab", "jab", "jab", "duck", "duck")), "pickpocket"), 1);
      expect([lying(gone, "pickpocket"), standing(waits(gone, 1), "pickpocket").length]).toEqual([false, 0]);
      const all = Object.values(noir.content.enemies);
      const act3 = all.filter((e) => e.acts.includes(3));
      expect(act3.filter((e) => e.getsUp !== undefined).length).toBeGreaterThan(act3.length / 2);
      const before = all.filter((e) => !e.acts.includes(3));
      expect(before.filter((e) => e.getsUp !== undefined).length).toBeLessThan(before.length / 10);
      // "Most": the Judge's nephews lie one turn, the Drowned Miners stand up whole, and on Hard two are up sooner.
      const up = all.flatMap((e) => (e.getsUp === undefined ? [] : [e.getsUp]));
      expect(up.filter((u) => u.after === LIES && u.healthBps === 5000 && u.soon === undefined).length).toBeGreaterThan(0.8 * up.length);
    },
  },
  "getup-clean": {
    says: "no",
    shows: "An Usher who has swung once and has Grit is made Exposed, Shaken and Bleeding and beaten. He stands up with none of them.",
    plays: [],
    pack: () => {
      let s = waits(inside("the_man_in_the_rain", deckOf("cheap_shot", "bad_alibi", "sweet_talk", "jab", "jab", "jab"), { act: 3 }), 1);
      for (const id of ["cheap_shot", "bad_alibi", "sweet_talk"]) if (fightOf(s).piles.hand.some((h) => cardIn(s, h.uid) === id)) s = plays(s, id, "usher");
      expect(Object.keys(statuses(s, "usher")).sort()).toEqual(["bleeding", "exposed", "grit", "shaken"]);
      const { maxHp } = foe(s, "usher");
      const n = structuredClone(s);
      fightOf(n).player.energy = 3;
      s = waits(beats(n, "usher"), LIES + 1);
      expect(foe(s, "usher").hp).toBe(Math.floor(maxHp / 2));
      expect([statuses(s, "usher"), foe(s, "usher").block]).toEqual([{}, 0]);
    },
  },
  "getup-keep": {
    says: "fact",
    shows: "The man in the rain, whom a step asks for, stays down, and the Usher beside him gets up. Lt. Strand and Mr. Plumb take a Lamplighter off the floor, and with A Broken Mirror he never lies there.",
    plays: [],
    pack: () => {
      const rain = inside("the_man_in_the_rain", deckOf("jab", "jab", "jab", "duck", "duck"), { act: 3 });
      expect(stepOf(rain, "say_his_name").def.goals.some((g) => g.goal === "defeat")).toBe(true);
      const named = beats(rain, "hollow_man");
      expect(lying(named, "hollow_man")).toBe(false);
      expect(standing(waits(named, LIES + 2), "hollow_man")).toEqual([]);
      expect(standing(waits(beats(rain, "usher"), LIES + 1), "usher")).toHaveLength(1);
      for (const [who, asked] of [["lt_strand", "owed_lt_strand"], ["mr_plumb", "owed_mr_plumb_3"]] as const) {
        const down = beats(follows(NEW_LAMP, { favors: [who], setup: { act: 3, deck: deckOf("jab", "jab", "jab", "jab", "jab") } }), "lamplighter");
        expect(lying(down, "lamplighter")).toBe(true);
        const s = plays(down, asked, "lamplighter");
        expect(lying(s, "lamplighter")).toBe(false);
        expect(fightOf(s).defeated.map((d) => String(d.enemy))).toEqual(["lamplighter"]);
      }
      const mirror = beats(inside(LAMP, deckOf("jab", "jab", "jab", "duck", "duck"), { act: 3, relics: relics("a_broken_mirror") }), "lamplighter");
      expect([lying(mirror, "lamplighter"), standing(mirror, "lamplighter").length]).toEqual([false, 0]);
    },
  },
  "floor-over": {
    says: "yes",
    shows: "Around the Block and The Last Car up the Hill have the fist, and nobody is left to come: they close as the last one falls. The New Lamp has an Usher still to come, Lot Thirty-One no way to close but its steps, and Ashworth's Mirrors is an elite case: no fist open there, the case goes on, and they stand again.",
    plays: [],
    pack: () => {
      /** Everybody worn down, and one Bar Brawl for them all. */
      const everybody = (s: GameState): GameState => plays(fightOf(s).enemies.reduce((n, e) => worn(n, e.enemy), s), "bar_brawl");
      const at = (c: string): GameState => inside(c, deckOf("bar_brawl", "bar_brawl", "bar_brawl", "bar_brawl", "bar_brawl"), { act: 3 });
      for (const c of ["around_the_block", "the_last_car_up_the_hill_act3"]) {
        const s = at(c);
        expect(fightOf(s).enemies.every((e) => noir.content.enemies[e.enemy]!.getsUp !== undefined), c).toBe(true);
        expect(seen(s).fightThrough?.standing, c).toBe(fightOf(s).enemies.length);
        const over = everybody(s);
        expect(over.screen.screen, c).toBe("reward");
        expect(over.run.lastEncounter, c).toMatchObject({ result: "victory", way: "passed" });
      }
      for (const [c, who] of [[LAMP, "lamplighter"], ["lot_thirty_one", "mr_thorne"], ["ashworths_mirrors", "masked_guest"]] as const) {
        expect(seen(at(c)).fightThrough, c).toBeNull();
        const s = everybody(at(c));
        expect([going(s), fightOf(s).enemies.length], c).toEqual([true, 0]);
        expect(standing(waits(s, LIES + 1), who).length, c).toBeGreaterThan(0);
      }
    },
  },

  // ---- the people -------------------------------------------------------------------------------------------------------------
  "nightbird-mack": {
    says: "no",
    shows: "Night Court with June's story filled on turn 1. The Nightbird beaten on turn 2, before she whistles: no Mack. Beaten on turn 3: her Mack stays and cuts you.",
    plays: [],
    pack: () => {
      const told = ends(starting("night_court", deckOf("canvass", "every_angle", "jab", "jab", "duck")), "canvass", "every_angle");
      expect(filled(told, "junes_story")).toBe(true);
      const early = beats(told, "nightbird");
      expect([standing(early, "nightbird").length, standing(waits(early, 1), "mack").length, standing(waits(early, 2), "mack").length]).toEqual([0, 0, 0]);
      const late = beats(waits(told, 1), "nightbird");
      expect([standing(late, "nightbird").length, standing(late, "mack").length]).toEqual([0, 1]);
      expect(seen(late).incoming.bySource.some((x) => x.actor === foe(late, "mack").uid && x.total > 0)).toBe(true);
      expect(standing(waits(late, 1), "mack")).toHaveLength(1);
    },
  },
  "sal-goons": {
    says: "yes",
    shows: "Big Sal calls on turns 3 and 6. The Goon beaten, the call brings another; a Goon standing, it brings none. With the ledger read his Goons leave, and three rounds later nobody has come.",
    plays: [],
    pack: () => {
      const calling = (s: GameState): boolean => foe(s, "big_sal").intent?.action === "call_the_boys";
      let s = beats(inside("big_sals_back_office", solving("jab", "jab", "jab")), "goon");
      const called: number[] = [];
      for (let i = 0; i < 6; i++) {
        if (calling(s)) called.push(fightOf(s).turn);
        // Whoever came is beaten before the next call.
        const n = standing(s, "goon").length > 0 ? beats(s, "goon") : s;
        s = waits(n, 1);
        if (called.at(-1) === fightOf(n).turn) expect(standing(s, "goon").length, `called on turn ${fightOf(n).turn}`).toBeGreaterThan(0);
      }
      expect(called).toEqual([3, 6]);
      let kept = beats(inside("big_sals_back_office", solving("jab", "jab", "jab")), "goon");
      kept = waits(kept, 5);
      const stand = standing(kept, "goon").length;
      expect([calling(kept), stand > 0]).toEqual([true, true]);
      expect(standing(waits(kept, 1), "goon")).toHaveLength(stand);
      const read = solves(s, (x) => filled(x, "the_ledger"));
      for (let i = 0; i <= 9; i++) expect(standing(waits(read, i), "goon"), `${i} turns after the ledger`).toEqual([]);
    },
  },
  "professor-half": {
    says: "fact",
    shows: "A Jab takes 3 from the Professor with his boy up and 6 with the boy beaten. He calls on turns 4 and 7: the turn after the first call the next boy is in, and a Jab takes 3 again.",
    plays: [],
    pack: () => {
      const jab = (s: GameState): number => foe(s, "professor").hp - foe(plays(s, "jab", "professor"), "professor").hp;
      const calling = (s: GameState): boolean => foe(s, "professor").intent?.action === "class_is_in_session";
      let s = waits(inside("the_school_on_cable_street", deckOf("jab", "jab", "jab", "duck", "duck")), 1);
      expect(jab(s)).toBe(3);
      s = beats(s, "pickpocket");
      expect([standing(s, "pickpocket").length, jab(s)]).toEqual([0, 6]);
      const called: number[] = [];
      for (let i = 0; i < 6; i++) {
        const calls = calling(s);
        if (calls) called.push(fightOf(s).turn);
        s = waits(s, 1);
        if (calls && called.length === 1) expect([standing(s, "pickpocket").length > 0, jab(s)]).toEqual([true, 3]);
      }
      expect(called).toEqual([4, 7]);
    },
  },
  "victor-block": {
    says: "yes",
    shows: "The Hug with no Block costs 6. Behind two Ducks it hits for 26, and 16 get through.",
    plays: [],
    pack: () => {
      const s = rested(ends(inside("three_minutes_with_victor", deckOf("duck", "duck", "jab", "jab", "jab"))));
      expect(foe(s, "victor").intent?.action).toBe("the_hug");
      expect(lost(s)).toBe(hug(0));
      const guarded = plays(plays(s, "duck"), "duck");
      expect(fightOf(guarded).player.block).toBe(GUARD);
      expect(seen(guarded).incoming.total).toBe(hug(GUARD));
      expect(lost(guarded)).toBe(hug(GUARD) - GUARD);
      expect(hug(GUARD) - GUARD).toBeGreaterThan(hug(0));
    },
  },
  "interest-due": {
    says: "fact",
    shows: "The Ragman's Loft counts from 3 to 1 on turns 1 to 3. He gains no Grit of it till then, 2 on turn 4 and 3 on turn 5. Bluffed on turn 6, or frozen with everybody, he doesn't swing and is 4 Grit stronger all the same.",
    plays: [],
    pack: () => {
      let s = starting(LOFT, deckOf("jab", "jab", "jab", "duck", "duck"));
      const gives: number[] = [];
      for (let turn = 1; turn <= INTEREST.from + 1; turn++) {
        expect(fightOf(s).turn).toBe(turn);
        const shown = seen(s).scene.intent?.text ?? "";
        if (turn < INTEREST.from) expect(shown).toBe(`Interest due in ${INTEREST.from - turn}`);
        else gives.push(Number(/gains (\d+) Grit/.exec(shown)?.[1]));
        if (turn === INTEREST.from) expect(grit(s, "ragman")).toBe(0);
        s = waits(s, 1);
      }
      expect(gives).toEqual([INTEREST.grit, INTEREST.grit + 1]);
      const due = rested(waits(starting(LOFT, deckOf("bluff", "everybody_freeze", "duck", "jab", "jab")), INTEREST.from + 1));
      const [bluffed, frozen] = [plays(due, "bluff", "ragman"), plays(due, "everybody_freeze")];
      expect(lost(bluffed)).toBeLessThan(lost(due));
      expect(lost(frozen)).toBe(0);
      for (const x of [bluffed, frozen]) expect(grit(ends(x), "ragman") - grit(due, "ragman")).toBe(INTEREST.grit + 2);
    },
  },
  "any-on-him": {
    says: "fact",
    shows: "With his drawer and the keys done Captain Royce takes nothing. His testimony read, two Ducks on him leave two fewer to go, and a Jab leaves fewer too.",
    plays: [],
    pack: () => {
      const toGo = (s: GameState): number | null => seen(s).enemies.find((e) => e.enemy === ROYCE)?.lays?.toGo ?? null;
      const before = solves(starting(ROYCE, solving("jab", "duck", "duck")), (x) => filled(x, "the_captains_drawer") && filled(x, "the_keys_to_the_cells"));
      expect([filled(before, TESTIMONY), toGo(before)]).toEqual([false, null]);
      const s = rested(solves(before, (x) => filled(x, TESTIMONY)));
      expect(toGo(ends(s, "duck", "duck"))).toBe(toGo(s)! - 2);
      expect(toGo(plays(s, "jab", ROYCE))).toBeLessThan(toGo(s)!);
    },
  },
  "one-two-him": {
    says: "yes",
    shows: "Captain Royce has 14 health left. The Old One-Two hits him, and the card beside it on him closes the case, with nothing spent yet of the turn's two.",
    plays: [],
    pack: () => {
      // Two of them, so that one is always at hand.
      const s = solves(starting(ROYCE, solving("the_old_one_two", "the_old_one_two", "duck")), (x) => filled(x, TESTIMONY));
      const low = worn(s, ROYCE, 14);
      stepOf(low, "defeat_captain_royce").placed = 0;
      const hit = plays(low, "the_old_one_two", ROYCE);
      expect(foe(hit, ROYCE).hp).toBeGreaterThan(0);
      expect(going(take(hit, (x) => x.t === "chooseCard"))).toBe(false);
    },
  },
  "hale-water": {
    says: "fact",
    shows: "At Sluice Gate Nine the water is 2 harder each time Mayor Hale has opened the gate, and the same on the turns between. With the gate closed all you lose is what the people hit for.",
    plays: [],
    pack: () => {
      let s = starting("sluice_gate_nine", solving("duck", "duck", "duck"), { act: 2 });
      s = waits(s, 1);
      const base = roomHits(s) - A_BOX;
      let opened = 0;
      for (let i = 0; i < 7; i++) {
        const opens = foe(s, "mayor_hale").intent?.action === "open_the_gate";
        if (opens) opened++;
        // His move comes before the water's.
        expect(roomHits(s), `${opened} boxes`).toBe(base + A_BOX * opened);
        s = waits(s, 1);
        expect(fightOf(s).progress.meter?.filled).toBe(opened);
      }
      expect(opened).toBeGreaterThan(1);
      const shut = rested(solves(s, (x) => filled(x, "close_it")));
      expect(roomHits(shut)).toBe(0);
      const people = seen(shut).incoming.bySource.reduce((n, x) => n + (x.actor === null ? 0 : x.total), 0);
      expect(lost(shut)).toBe(Math.min(shut.run.hp, people));
    },
  },
  "ashworth-on": {
    says: "fact",
    shows: "Ashworth falls the turn he steps out: the case goes on, the house hits harder each turn, and it is won only once the windows and then the glass are done.",
    plays: [],
    pack: () => {
      const out = solves(starting(HOUSE, solving("jab", "jab", "jab"), { act: 3 }), (x) => standing(x, "ashworth").length > 0);
      let s = beats(out, "ashworth");
      expect([going(s), standing(s, "ashworth").length, lying(s, "ashworth"), filled(s, "defeat_alderman_ashworth")]).toEqual([true, 0, false, true]);
      const hits: number[] = [];
      for (let i = 0; i < 3; i++) {
        hits.push(roomHits(s));
        s = waits(s, 1);
      }
      expect(hits[0]).toBeGreaterThan(0);
      expect(hits[1]).toBeGreaterThan(hits[0]!);
      expect(hits[2]).toBeGreaterThan(hits[1]!);
      expect(filled(s, "back_through_the_glass")).toBe(false);
      const last = lastTurn(s);
      expect(filled(last, "back_through_the_glass")).toBe(false);
      expect(spends(rested(last)).screen).toMatchObject({ screen: "over", result: "won" });
    },
  },
  "reflection-beat": {
    says: "no",
    shows: "The Reflection is out, Ashworth falls and it stays. The run is won with it still standing.",
    plays: [],
    pack: () => {
      let s = solves(starting(HOUSE, solving("jab", "jab", "jab"), { act: 3 }), (x) => standing(x, "ashworth").length > 0);
      for (let i = 0; standing(s, "ashworths_reflection").length === 0; i++) {
        if (i > 14) throw new Error("it never steps out");
        s = waits(s, 1);
      }
      expect(progressSteps(fightOf(s).progress).some((x) => x.def.goals.some((g) => g.goal === "defeat" && String(g.enemy) === "ashworths_reflection"))).toBe(false);
      s = beats(s, "ashworth");
      expect(standing(waits(s, 1), "ashworths_reflection")).toHaveLength(1);
      const last = lastTurn(s);
      expect(standing(last, "ashworths_reflection")).toHaveLength(1);
      expect(spends(rested(last)).screen).toMatchObject({ screen: "over", result: "won" });
    },
  },
  "tags-back": {
    says: "yes",
    shows: "Two relics tagged and the case closed: all are there. Left to tag six, the Bailiff leaves with the sixth, and there is no money.",
    plays: [],
    pack: () => {
      const HAD = ["brass_knuckles", "umbrella", "lead_pipe", "press_card", "gold_tooth", "thermos", "dime_novel"];
      const lott = (n: number): GameState => starting("the_bailiff_calls", solving("jab", "jab", "duck"), { act: 3, relics: relics(...HAD.slice(0, n)) });
      let s = waits(lott(3), 2);
      expect(fightOf(s).tagged).toHaveLength(2);
      s = solves(beats(s, "ezra_lott"), (x) => !going(x));
      expect(s.run.relics.map(String)).toEqual(HAD.slice(0, 3));
      let left = lott(HAD.length);
      const { gold } = left.run;
      for (let i = 0; going(left); i++) {
        if (i > 9) throw new Error("he never leaves");
        if (fightOf(left).tagged !== undefined) expect(fightOf(left).tagged!.length).toBeLessThan(TAGS);
        left = waits(left, 1);
      }
      // The newest first: the sixth tag goes on the second he ever got.
      expect(left.run.relics.map(String)).toEqual(HAD.filter((r) => r !== HAD[HAD.length - TAGS]));
      expect([left.screen.screen, left.run.gold]).toEqual(["board", gold]);
    },
  },
  "gate-card": {
    says: "yes",
    shows: "The card he wants, handed over at the first gate, is gone from the deck once the case has closed. Paid in money instead, the whole deck is there.",
    plays: [],
    pack: () => {
      const gate = waits(starting("the_toll_on_hill_road", solving("rough_up", "jab", "duck"), { act: 3 }), 1);
      const pays = (withCard: boolean): readonly string[] => {
        const s = take(gate, (a) => a.t === "answer" && (a.card !== null) === withCard);
        return cards(solves(s, (x) => !going(x)));
      };
      const deck = cards(gate), given = legal(gate).find((a) => a.t === "answer" && a.card !== null);
      const his = given?.t === "answer" && given.card !== null ? cardIn(gate, given.card) : null;
      expect(pays(true)).toEqual(deck.filter((c) => c !== his));
      expect(pays(false)).toEqual(deck);
    },
  },

  // ---- their turn -------------------------------------------------------------------------------------------------------------
  "block-his": {
    says: "fact",
    shows: "The Pickpocket's 6 Block of turn 2 takes a whole Jab on turn 3. Left alone it is gone by the time he has jostled again.",
    plays: [
      { setup: ninth("jab", "jab", "jab", "jab", "jab"), script: [endTurn(), endTurn(), check({ check: "turn", is: 3 }, { check: "enemyBlock", enemy: "Pickpocket", is: 6 }, { check: "enemyHp", enemy: "Pickpocket", is: 18 }), play("jab1", "Pickpocket"), check({ check: "enemyHp", enemy: "Pickpocket", is: 18 })] },
      { setup: ninth("jab", "jab", "jab", "jab", "jab"), script: [endTurn(), endTurn(), check({ check: "enemyBlock", enemy: "Pickpocket", is: 6 }, { check: "intent", actor: "Pickpocket", is: "Jostle 6" }), endTurn(), after({ check: "enemyBlock", enemy: "Pickpocket", is: 0 })] },
    ],
  },
  "hesitate-all": {
    says: "no",
    shows: "The Mugger swings and gains 2 Grit, and bluffed he does neither. The Pickpocket's turn to duck gives him 6 Block, and bluffed none.",
    plays: [
      { setup: ninth("bluff", "jab", "jab", "jab", "jab"), script: [endTurn(), after({ check: "hp", is: HP - 10 }, { check: "status", unit: "Mugger", status: "grit", is: 2 })] },
      { setup: ninth("bluff", "jab", "jab", "jab", "jab"), script: [play("bluff1", "Mugger"), endTurn(), after({ check: "hp", is: HP - 6 }, { check: "status", unit: "Mugger", status: "grit", is: 0 })] },
      { setup: ninth("bluff", "jab", "jab", "jab", "jab"), script: [endTurn(), endTurn(), after({ check: "enemyBlock", enemy: "Pickpocket", is: 6 })] },
      { setup: ninth("bluff", "jab", "jab", "jab", "jab"), script: [endTurn(), play("bluff1", "Pickpocket"), endTurn(), after({ check: "enemyBlock", enemy: "Pickpocket", is: 0 })] },
    ],
  },
  "scene-them": {
    says: "no",
    shows: "Of the rooms that hurt, only the water at Sluice Gate Nine reaches enemies, and the truck on the picket line the strikers. The water takes HP from the Deep Shift and none from Mayor Hale.",
    plays: [],
    pack: () => {
      const targets = (c: CaseDef): string[] => (c.scene.pattern?.actions ?? []).flatMap((a) => (a.effect as readonly { readonly op: string; readonly target?: { readonly sel: string; readonly enemy?: string } }[]).filter((p) => p.op === "damage" || p.op === "attack").map((p) => (p.target === undefined || p.target.sel === "player" ? "you" : (p.target.enemy ?? p.target.sel))));
      const hurting = cases.filter((c) => targets(c).length > 0);
      const both = hurting.filter((c) => targets(c).some((t) => t !== "you"));
      expect(both.map((c) => [String(c.id), [...new Set(targets(c))].filter((t) => t !== "you").sort()])).toEqual([["sluice_gate_nine", ["deep_shift", "torpedo"]], ["both_sides_of_the_street", ["striker"]]]);
      expect(hurting.length).toBeGreaterThan(5 * both.length);
      const s = waits(starting("sluice_gate_nine", deckOf("jab", "jab", "jab", "duck", "duck"), { act: 2 }), 2);
      const next = waits(s, 1);
      expect(foe(next, "deep_shift").hp).toBeLessThan(foe(s, "deep_shift").hp);
      expect(foe(next, "mayor_hale").hp).toBe(foe(s, "mayor_hale").hp);
    },
  },

  // ---- the boss ---------------------------------------------------------------------------------------------------------------
  "ragman-calls": {
    says: "yes",
    shows: "In his loft, with every Debtor out of the room as he comes, the Ragman brings one on turns 2 and 5 and on none of the next ten; on the roofs on none at all. With the debts read inside those first turns the Debtors are gone, and none comes again.",
    plays: [],
    pack: () => {
      /** The Debtors put out of the room, as if each had been beaten. */
      const alone = (s: GameState): GameState => {
        const n = structuredClone(s), fight = fightOf(n) as { enemies: EnemyState[] };
        fight.enemies = fight.enemies.filter((e) => e.enemy !== "debtor");
        return n;
      };
      /** The turns on which one comes. */
      const calls = (c: string, more: Partial<InCase> = {}): number[] => {
        const called: number[] = [];
        let s = alone(starting(c, deckOf("duck", "duck", "duck", "duck", "duck"), more));
        for (let turn = 1; turn <= 14; turn++) {
          s = ends(rested(s, 9999)); // his Grit grows every turn
          if (standing(s, "debtor").length > 0) called.push(turn);
          s = alone(s);
        }
        return called;
      };
      expect(calls(LOFT)).toEqual([2, LAST_CALL]);
      expect(calls("the_roofs", { flags: [RAGMAN_WARNED] })).toEqual([]);
      let s = solves(inside(LOFT, solving("jab", "jab", "jab")), (x) => filled(x, "read_the_debts"));
      expect(fightOf(s).turn).toBeLessThanOrEqual(4);
      for (let i = 0; i < 6; i++) {
        expect(standing(s, "debtor")).toHaveLength(0);
        s = ends(rested(s, 9999));
      }
    },
  },
  "ragman-how": {
    says: "fact",
    shows: "In his loft, on the roofs and in Sorkin's vault: with the steps before the last ones filled he falls, and the case closes with a step beside his empty. Beaten in the loft on turn 1, it doesn't.",
    plays: [],
    pack: () => {
      const his = cases.filter((c) => c.tier === "boss" && stepsOf(c).some((x) => x.key === "defeat_the_ragman"));
      expect(his.map((c) => String(c.id)).sort()).toEqual(["sorkins_vault", LOFT, "the_roofs"]);
      for (const c of his) {
        const before = c.beats.slice(0, -1).flatMap((b) => b.steps).map((x) => x.key);
        // One card a turn, so that the last steps open with none of them filled.
        let s = inside(c.id, solving("jab", "jab", "jab"));
        for (let i = 0; !before.every((k) => filled(s, k)); i++) s = ends(rested(s), fightOf(s).piles.hand.some((h) => cardIn(s, h.uid) === SOLVE[i % 2]) ? SOLVE[i % 2]! : SOLVE[(i + 1) % 2]!);
        expect(progressSteps(fightOf(s).progress).filter((x) => !x.filled).length, c.id).toBeGreaterThan(1);
        const over = beats(s, "ragman");
        expect([over.screen.screen, over.run.lastEncounter?.result], c.id).toEqual(["reward", "victory"]);
      }
      expect(going(beats(inside(LOFT, solving("jab", "jab", "jab")), "ragman"))).toBe(true);
    },
  },
  "boss-how": {
    says: "fact",
    shows: "The Ragman beaten with Dot's page open and not filled: the case is closed. In court Ashworth gets up once first, and his second fall closes it with your own step open. Only the Ashworth House goes on without its boss, and says so.",
    plays: [],
    pack: () => {
      const s = solves(inside(LOFT, solving("jab", "jab", "jab")), (x) => filled(x, "the_wire_cage"));
      expect([filled(s, "dots_page"), filled(s, "defeat_the_ragman")]).toEqual([false, false]);
      const over = beats(s, "ragman");
      expect(over.screen.screen).toBe("reward");
      expect(over.run.lastEncounter).toMatchObject({ result: "victory" });
      const once = beats(inCourt(), "ashworth_in_court");
      expect([going(once), lying(once, "ashworth_in_court"), filled(once, "what_i_signed")]).toEqual([true, true, false]);
      const twice = waits(once, LIES + 1);
      expect(filled(twice, "what_i_signed")).toBe(false);
      expect(beats(twice, "ashworth_in_court").screen).toMatchObject({ screen: "over", result: "won" });
      const bosses = cases.filter((c) => c.tier === "boss");
      const goesOn = bosses.filter((c) => c.goesOn !== undefined);
      expect([...new Set(goesOn.map((c) => c.name))]).toEqual(["The Ashworth House"]);
      // Everywhere else a boss's fall is among the last steps, and every boss's case asks for symbols too.
      for (const c of bosses.filter((x) => x.goesOn === undefined)) expect(c.beats.at(-1)!.steps.some((x) => x.goals.some((g) => g.goal === "defeat" && typeof g.enemy === "string" && noir.content.enemies[g.enemy]!.role === "boss")), c.id).toBe(true);
      expect(bosses.filter((c) => !stepsOf(c).some((x) => x.goals.some((g) => g.goal === "symbols"))).map((c) => c.id)).toEqual([]);
    },
  },
  "boss-down": {
    says: "yes",
    shows: "The Ragman and Captain Royce with every other step full: two Ducks laid on a man with two symbols of health left close the case, and on one with three they don't. Every boss of Act 1 is so and none after it, and Election Night closes on symbols with its boss on his feet.",
    plays: [],
    pack: () => {
      for (const c of [LOFT, ROYCE]) {
        const him = c === ROYCE ? ROYCE : "ragman", own = c === ROYCE ? "defeat_captain_royce" : "defeat_the_ragman";
        const open = solves(inside(c, solving("duck", "duck", "duck")), (x) => progressSteps(fightOf(x).progress).every((q) => q.filled || q.key === own));
        const left = (hp: number): GameState => {
          const s = rested(worn(open, him, hp));
          stepOf(s, own).placed = 0;
          return s;
        };
        expect(going(ends(left(2 * ON_HIM), "duck", "duck")), c).toBe(false);
        expect(going(ends(left(3 * ON_HIM), "duck", "duck")), c).toBe(true);
      }
      const bosses = cases.filter((c) => c.tier === "boss");
      const byHand = (c: CaseDef): boolean => stepsOf(c).some((x) => x.goals.some((g) => g.goal === "defeat" && g.symbolWorth === ON_HIM));
      expect(bosses.filter((c) => byHand(c) !== (c.act === 1)).map((c) => c.id)).toEqual([]);
      const without = bosses.filter((c) => stepsOf(c).every((x) => x.goals.some((g) => g.goal === "symbols")));
      expect(new Set(without.map((c) => c.name)).size).toBeGreaterThan(1);
      const last = lastTurn(inside("election_night", solving("jab", "jab", "jab"), { act: 2 }));
      expect(fightOf(last).enemies.filter((e) => noir.content.enemies[e.enemy]!.role === "boss").length).toBeGreaterThan(0);
      expect(spends(rested(last)).run.lastEncounter).toMatchObject({ result: "victory" });
    },
  },
  "boss-early": {
    says: "yes",
    shows: "A Jab on turn 1 is still off the Ragman when his step opens. Beaten on turn 1, his case stays open until the debts and the cage are done, and closes there with Dot's page empty.",
    plays: [],
    pack: () => {
      const start = inside(LOFT, solving("jab", "jab", "jab"));
      const full = foe(start, "ragman").hp;
      const opens = solves(plays(start, "jab", "ragman"), (x) => filled(x, "the_wire_cage"));
      expect(foe(opens, "ragman").hp).toBe(full - 6);
      let s = beats(inside(LOFT, deckOf("jab", "sweet_talk", "sweet_talk", "sweet_talk", "duck")), "ragman");
      expect([going(s), filled(s, "read_the_debts"), filled(s, "the_wire_cage")]).toEqual([true, false, false]);
      s = ends(ends(rested(s), "sweet_talk", "sweet_talk"), "sweet_talk");
      expect([going(s), filled(s, "read_the_debts"), filled(s, "the_wire_cage")]).toEqual([true, true, false]);
      s = ends(rested(s), "duck");
      expect([going(s), stepOf(s, "the_wire_cage").placed, stepOf(s, "dots_page").placed]).toEqual([true, 1, 0]);
      expect(ends(rested(s), "duck").screen.screen).toBe("reward");
    },
  },
  "win-how": {
    says: "fact",
    shows: "The boss of Act 1 beaten opens day 1 of Act 2. In court, the last act's, the case closed wins the run.",
    plays: [],
    pack: () => {
      const next = afterTheLoft(HP);
      expect([next.screen.screen, next.run.act, next.run.day]).toEqual(["board", 2, 1]);
      expect(beats(waits(beats(inCourt(), "ashworth_in_court"), LIES + 1), "ashworth_in_court").screen).toMatchObject({ screen: "over", result: "won" });
      expect(noir.content.acts.at(-1)!.act).toBe(3);
    },
  },
  "boss-when": {
    says: "fact",
    shows: "In each act the day after day 11 opens the boss's case by itself, whatever he did that day. No lead on the map leads to a boss's case.",
    plays: [],
    pack: () => {
      for (const { act } of noir.content.acts) {
        const eve = stateOf({ difficulty: level.now, seed: 1, start: { at: "board", day: eco.daysPerAct - 1 }, act, board: [open(TAR, eco.daysPerAct - 1)], offDutyLeft: 2 });
        const next = take(eve, (a) => a.t === "offDuty" && a.what === "rest");
        expect([act, next.run.day, tierOf(next)]).toEqual([act, eco.daysPerAct, "boss"]);
      }
      expect(Object.values(noir.content.leads).filter((l) => l.kind === "pool" && l.target.kind === "case" && noir.content.cases[l.target.case]!.tier === "boss").map((l) => l.id)).toEqual([]);
    },
  },
  "money-how": {
    says: "fact",
    shows: "A Pickpocket beaten pays nothing. The coal cellar, the School on Cable Street and Captain Royce closed each pay what cases of their kind pay.",
    plays: [],
    pack: () => {
      const fought = inside(NINTH, deckOf("jab", "jab", "jab", "duck", "duck"));
      expect(beats(fought, "pickpocket").run.gold).toBe(fought.run.gold);
      for (const [c, tier] of [["rats_in_the_coal_cellar_act1", "normal"], ["the_school_on_cable_street", "elite"], [ROYCE, "boss"]] as const) {
        const last = lastTurn(inside(c, solving("jab", "jab", "jab"), tier === "boss" ? { day: eco.daysPerAct } : {})), { lo, hi } = goldRange(eco, tier, 1, noir.content.acts[0]!);
        const paid = spends(rested(last)).run.gold - last.run.gold;
        expect(tierOf(last)).toBe(tier);
        expect([c, paid >= lo && paid <= hi]).toEqual([c, true]);
      }
    },
  },
  "boss-same": {
    says: "no",
    shows: "Forty runs: two bosses for Act 1 and more than one for each act after. The Ragman's case is the roofs, the vault or the loft by what the run knows.",
    plays: [],
    pack: () => {
      const runs = Array.from({ length: 40 }, (_, i) => newRun(noir, { seed: seed(i + 1), difficulty: level.now }).run);
      const bosses = noir.content.acts.map((act) => new Set(runs.map((r) => String(dealtAct(act, r).boss.fallback))));
      expect([...bosses[0]!].sort()).toEqual(["captain_royce", LOFT]);
      for (const of of bosses) expect(of.size).toBeGreaterThan(1);
      const his = runs.find((r) => String(dealtAct(noir.content.acts[0]!, r).boss.fallback) === LOFT)!;
      const met = (...flags: readonly string[]): string => String(bossCase(noir, { ...his, act: 1, flags: flags.map(flagId) }));
      expect([met("ragman_warned"), met("ragman_warned", "sorkin_tickets"), met("sorkin_tickets"), met()]).toEqual(["the_roofs", "the_roofs", "sorkins_vault", LOFT]);
    },
  },
  "errand-what": {
    says: "fact",
    shows: "The same case on day 3 as a Walk-in and as a Crook's Errand: the errand pays more, and no card. Nobody of his is promised for the boss after the Walk-in, and a Mugger after the errand. In each act it pays more than the one before.",
    plays: [],
    pack: () => {
      const { pays, sends } = noir.content.jobs!.kinds[jobId("errand")]!;
      const did = (kind: string) => {
        const s = follows(TAR, { kind, setup: { deck: solving("jab", "jab", "duck") } });
        const won = solves(s, (x) => !going(x));
        return { paid: won.run.gold - s.run.gold, card: won.screen.screen === "reward" && won.screen.queue.some((q) => q.choice === "card"), sent: won.run.sent ?? null };
      };
      const errand = did("errand"), walkIn = did("walk_in");
      const [least, most] = [...ERRAND_PAYS.matchAll(/\d+/g)].map(Number) as [number, number];
      expect(errand.paid).toBeGreaterThanOrEqual(least);
      expect(errand.paid).toBeLessThanOrEqual(most);
      expect(walkIn.paid).toBeLessThan(least);
      expect([errand.card, walkIn.card]).toEqual([false, true]);
      expect(errand.sent).toMatchObject({ act: 1, enemy: "mugger" });
      expect(walkIn.sent).toBeNull();
      const lows = pays!.map((ways) => (ways[0]!.gold as { readonly min: number }).min);
      expect(lows.every((n, i) => i === 0 || n > lows[i - 1]!)).toBe(true);
      expect([lows.length, sends!.length]).toEqual([3, 3]);
    },
  },
  "errand-man": {
    says: "no",
    shows: "A Crook's Errand closed on day 3 puts a Mugger beside the boss of day 12. No step asks for him, and the case closes with him standing.",
    plays: [],
    pack: () => {
      let s = pastRewards(solves(follows(TAR, { kind: "errand", setup: { deck: solving("jab", "jab", "duck") } }), (x) => !going(x)));
      expect(s.run.sent).toMatchObject({ act: 1, enemy: "mugger" });
      s = structuredClone(s);
      s.run.day = eco.daysPerAct - 1;
      s.run.leads = [];
      s = take(s, (a) => a.t === "offDuty" && a.what === "rest");
      const boss = fightOf(s).enemies.find((e) => noir.content.enemies[e.enemy]!.role === "boss")!.enemy;
      expect(standing(s, "mugger")).toHaveLength(1);
      expect(progressSteps(fightOf(s).progress).some((x) => x.def.goals.some((g) => g.goal === "defeat" && String(g.enemy) === "mugger"))).toBe(false);
      const his = (x: GameState): boolean => progressSteps(fightOf(x).progress).filter((q) => !q.filled && q.def.goals.every((g) => g.goal === "symbols")).length === 0;
      s = solves(s, his);
      expect(standing(s, "mugger")).toHaveLength(1);
      expect(beats(s, boss).screen.screen).toBe("reward");
    },
  },
  "hard-last": {
    says: "fact",
    shows: "The Bag Man closed on Hard with four swings shown: they land first. A case of Act 2 on Regular, and one of Act 1 on Hard, close with swings shown and nothing lands. Most ordinary cases from Act 2 on are like it, and no other but those the answer names.",
    plays: [],
    pack: () => {
      // Every swing he saw, less the 4 Block that Index Cards gives as it is spent.
      const hard = asItCloses("the_bag_man_act2", 2, "hard");
      expect(hard.shown).toBeGreaterThan(4);
      expect(hard.lost).toBe(hard.shown - 4);
      for (const [c, act, difficulty] of [["crates_off_the_molly_b", 2, "regular"], ["rats_in_the_coal_cellar_act1", 1, "hard"]] as const) {
        const { shown, lost: took } = asItCloses(c, act, difficulty);
        expect([shown > 0, took], c).toEqual([true, 0]);
      }
      const later = cases.filter((c) => c.act > 1 && c.tier === "normal");
      const lands = cases.filter((c) => c.lastBlows === true);
      const answer = Object.values(QUESTIONS).flat().find((x) => x.id === "hard-last")!.a;
      expect(lands.filter((c) => !later.includes(c) && !answer.includes(c.name)).map((c) => c.name)).toEqual([]);
      expect(lands.length).toBeGreaterThan(0.8 * later.length);
    },
  },
  "hard-last-die": {
    says: "yes",
    shows: "At 5 HP the last step of The Bag Man filled on Hard loses the run. Two Ducks before it cost 10 less. In Act 1 the same 5 HP are safe.",
    plays: [],
    pack: () => {
      const last = lastTurn(inside("the_bag_man_act2", solving("duck", "duck", "duck"), { act: 2, difficulty: "hard" }));
      expect(spends(rested(last, 5)).screen).toMatchObject({ screen: "over", result: "lost" });
      const bare = spends(rested(last, 65)).run.hp;
      expect(spends(plays(plays(rested(last, 65), "duck"), "duck")).run.hp - bare).toBe(10);
      const act1 = lastTurn(inside("rats_in_the_coal_cellar_act1", solving("duck", "duck", "duck"), { difficulty: "hard" }));
      expect(seen(act1).incoming.total).toBeGreaterThan(5);
      expect(spends(rested(act1, 5)).screen.screen).toBe("reward");
    },
  },

  // ---- the relics and the papers ----------------------------------------------------------------------------------------------
  "pipe-again": {
    says: "yes",
    shows: "The same Lamplighter beaten on turn 1 and again on turn 4, once with each relic: Grit, a filled circle, Exposed on the other man and a card with one more to spend, both times.",
    plays: [],
    pack: () => {
      const JABS = Array.from({ length: 12 }, () => "jab");
      const gains: Readonly<Record<string, (before: GameState, after: GameState) => unknown>> = {
        lead_pipe: (b, a) => (fightOf(a).player.statuses.grit ?? 0) - (fightOf(b).player.statuses.grit ?? 0),
        gold_tooth: (b, a) => stepOf(a, "put_out_the_lamp").placed - stepOf(b, "put_out_the_lamp").placed,
        fight_card: (b, a) => (statuses(a, "masked_guest")["exposed"] ?? 0) - (statuses(b, "masked_guest")["exposed"] ?? 0),
        prize_belt: (b, a) => [fightOf(a).piles.hand.length - fightOf(b).piles.hand.length, seen(a).spendLimit - seen(b).spendLimit],
      };
      const each: Readonly<Record<string, unknown>> = { lead_pipe: 2, gold_tooth: 1, fight_card: 2, prize_belt: [0, 1] };
      for (const [id, gain] of Object.entries(gains)) {
        const first = inside(LAMP, deckOf(...JABS), { act: 3, relics: relics(id) });
        const down = beats(first, "lamplighter");
        const up = waits(down, LIES + 1);
        expect(gain(first, down), `${id}, the first time`).toEqual(each[id]);
        expect(gain(up, beats(up, "lamplighter")), `${id}, the second time`).toEqual(each[id]);
      }
    },
  },
  "headstart-heal": {
    says: "no",
    shows: "The wine cellar closed at 40 HP: 45 (on Hard 43), or more with the Shoeshine Kit, and 40 with Head Start whatever else there is. With it a rest heals less, and Act 2 starts at full HP, or on Hard with its share of what was lost.",
    plays: [],
    pack: () => {
      const closed = (...ids: readonly string[]): number => ends(inside("wine_cellar", solving("jab", "jab", "jab"), { day: 5, hp: 40, relics: relics(...ids) }), ...SOLVE).run.hp;
      expect([closed(), closed("float")]).toEqual([40 + eco.healAfterCase[level.now], 40]);
      for (const id of ["shoeshine_kit", "dime_novel"]) expect([closed(id) > closed(), closed("float", id)], id).toEqual([true, 40]);
      const rested = (...ids: readonly string[]): number => take(board({ hp: 10, relics: relics(...ids), board: [open(TAR, 9)] }), (a) => a.t === "offDuty" && a.what === "rest").run.hp;
      expect([rested("float") > 10, rested("float") < rested()]).toEqual([true, true]);
      const over = loftClosed(30, "float");
      expect([over.screen.screen, over.run.hp]).toEqual(["reward", 30]);
      const next = pastRewards(over);
      expect([next.run.act, next.run.hp]).toEqual([2, 30 + Math.floor(((HP - 30) * eco.bossHealMissing[level.now]) / 10_000)]);
    },
  },
  "ticket-back": {
    says: "no",
    shows: "The Lead Pipe left on a ticket is off the bar at once. On Act 3's first morning Sorkin gives a choice of 3 boss relics, and the Lead Pipe is not back. Pawned for money, nobody comes.",
    plays: [],
    pack: () => {
      const s = answers(calls(board({ relics: relics("umbrella", "lead_pipe"), board: [open(TAR, 9)] }), ["sorkins_window"]), "sorkins_window", "ticket");
      expect(s.run.relics.map(String)).toEqual(["umbrella"]);
      const morning = (way: string): GameState => calls(board({ act: 3, start: { at: "board", day: 1 }, relics: relics("umbrella") }), ["the_ticket"], { sorkins_window: way });
      expect([inTheChair(morning("ticket")), inTheChair(morning("pawn"))]).toEqual(["the_ticket", null]);
      const offered = answers(morning("ticket"), "the_ticket", "redeem");
      const options = legal(offered).flatMap((a) => (a.t === "takeRelic" ? [a.relic] : []));
      expect(options).toHaveLength(3);
      expect(options.every((r) => noir.content.relics[r]!.rarity === "boss")).toBe(true);
      const got = take(offered, (a) => a.t === "takeRelic");
      expect(got.run.relics.map(String)).toEqual(["umbrella", String(options[0])]);
    },
  },
  "letter-gone": {
    says: "no",
    shows: "The letter kept in Act 1. Still in the deck on Act 3's first morning it brings a choice of cards. With the shop's removal nobody comes that morning.",
    plays: [],
    pack: () => {
      const kept = answers(calls(board({ gold: 300, board: [open(TAR, 9)] }), ["the_sealed_letter"]), "the_sealed_letter", "keep");
      expect(cards(kept)).toContain("sealed_letter");
      const out = take(take(kept, (a) => a.t === "offDuty" && a.what === "fence"), (a) => a.t === "removeCard" && cardIn(kept, a.card) === "sealed_letter");
      expect(cards(out)).not.toContain("sealed_letter");
      const morning = (s: GameState): GameState => {
        const n = calls(board({ act: 3, start: { at: "board", day: 1 } }), ["the_letter_opens"], { the_sealed_letter: "keep" });
        n.run.deck = structuredClone(s.run.deck);
        return n;
      };
      expect(inTheChair(morning(out))).toBeNull();
      const opened = answers(morning(kept), "the_letter_opens", "open");
      expect(legal(opened).filter((a) => a.t === "takeCard")).toHaveLength(3);
    },
  },
  "statement-gone": {
    says: "no",
    shows: "One statement in the deck and the biggest step of each last boss's case asks 1 more, two and it asks 2 more. Act 1's boss asks no more. The shop takes one out.",
    plays: [],
    pack: () => {
      const asks = (c: string, act: ActNo, n: number): number => progressSteps(fightOf(inside(c, deckOf("jab", "jab", "jab", "duck", "duck", ...Array.from({ length: n }, () => "signed_statement")), { act })).progress).reduce((sum, x) => sum + x.def.goals.reduce((m, g) => m + (g.goal === "symbols" ? g.count : 0), 0), 0);
      for (const c of [HOUSE, "pruitt_against_the_ashworth_trust", "the_midnight_incline"]) for (const n of [1, 2]) expect(asks(c, 3, n) - asks(c, 3, 0), `${c}, ${n}`).toBe(PAPER * n);
      expect(asks(LOFT, 1, 2)).toBe(asks(LOFT, 1, 0));
      const shop = take(board({ gold: 300, deck: deckOf("jab", "jab", "duck", "duck", "signed_statement"), board: [open(TAR, 9)] }), (a) => a.t === "offDuty" && a.what === "fence");
      expect(cards(take(shop, (a) => a.t === "removeCard" && cardIn(shop, a.card) === "signed_statement"))).not.toContain("signed_statement");
    },
  },

  // ---- the days and the leads -------------------------------------------------------------------------------------------------
  "visitor-day": {
    says: "no",
    shows: "Every answer to every visitor of the game: the day is the same after it, but for the few that name days as their price. After Rosa a lead can be followed as before.",
    plays: [],
    pack: () => {
      const costly: string[] = [];
      let asked = 0;
      for (const c of CALLERS.filter((x) => x.on === undefined)) {
        const s = calls(board({ act: c.act, gold: 400, hp: 20, relics: relics("umbrella", "lead_pipe"), board: [] }), [c.id]);
        s.run.favors = [favorId("kid_donnelly")];
        expect(inTheChair(s), c.id).toBe(c.id);
        for (const a of legal(s)) {
          if (a.t !== "mech" || !a.payload.startsWith(`caller:${c.id}:`)) continue;
          asked++;
          const w = c.ways.find((x) => a.payload === `caller:${c.id}:${x.id}`)!;
          const days = (w.pays ?? []).reduce((n, p) => n + ("days" in p ? p.days : 0), 0);
          if (days > 0) costly.push(a.payload);
          expect(taken(s, a).run.day - s.run.day, a.payload).toBe(days);
        }
      }
      expect(costly.length).toBeGreaterThan(0);
      expect(costly.length).toBeLessThan(asked / 10);
      const after = answers(calls(board({ board: [open(TAR, 9)] }), ["rosa_wants_a_partner"]), "rosa_wants_a_partner", "supper");
      expect(legal(after).some((a) => a.t === "follow")).toBe(true);
    },
  },
  "visitor-again": {
    says: "no",
    shows: "Rosa turned down is not in the chair on any later morning, and neither is any other visitor who has had an answer, on any day of any act. Whoever has stood at the door this act is not there again in it; an act later he can be.",
    plays: [],
    pack: () => {
      const rosa = calls(board({ board: [open(TAR, 9)] }), ["rosa_wants_a_partner"]);
      expect(inTheChair(rosa)).toBe("rosa_wants_a_partner");
      let s = answers(rosa, "rosa_wants_a_partner", "supper");
      expect(inTheChair(s)).toBeNull();
      for (let i = 0; i < 6; i++) {
        s = take(s, (a) => a.t === "offDuty" && a.what === "rest");
        expect(inTheChair(s), `day ${s.run.day}`).toBeNull();
        s = structuredClone(s);
        s.run.offDutyLeft = 4;
        s.run.actLog = { followed: 3, lastOffDuty: 0 };
      }
      for (const c of CALLERS.filter((x) => x.on === undefined)) {
        const met = board({ relics: relics("umbrella"), hp: 20 });
        met.run.called = [{ id: c.id, way: c.ways.at(-1)!.id, act: c.act, day: 3 }];
        for (const act of [1, 2, 3] as const) for (let day = 1; day < eco.daysPerAct; day++) expect(callerNow(noir, { ...met.run, act, day })?.id, `${c.id} on day ${day} of Act ${act}`).not.toBe(c.id);
      }
      const door = (n: number, act: ActNo, came: NonNullable<GameState["run"]["door"]>): string | undefined => {
        const m = stateOf({ difficulty: level.now, seed: n, act, start: { at: "board", day: 5 }, gold: 400, board: [open(act === 1 ? TAR : "a2_25_on_the_book", 11)] });
        m.run.called = CALLERS.map((c) => ({ id: c.id, way: "", act: 1, day: 0 }));
        m.run.door = came;
        return take(m, (a) => a.t === "offDuty" && a.what === "rest").run.door?.now?.id;
      };
      const everybody = noir.content.door!.list.map((d) => d.id);
      const seeds = Array.from({ length: 10 }, (_, i) => i + 1);
      expect(seeds.map((n) => door(n, 1, { act: 1, came: everybody }))).toEqual(seeds.map(() => undefined));
      expect(seeds.map((n) => door(n, 2, { act: 1, came: everybody })).filter((id) => id !== undefined).length).toBeGreaterThan(5);
    },
  },
  "proof-where": {
    says: "fact",
    shows: "Each case Act 3 can open with has Serve the papers. With no proof it starts empty, with one 1 is filled, and with four 3. Strand at the door has a step that starts with all four. A lead stamped Evidence gives one.",
    plays: [],
    pack: () => {
      const kinds = noir.content.jobs!.kinds;
      const proof: FlagId[] = (Object.values(kinds).find((k) => String(k.id) === "evidence")!.inKind ?? []).flatMap((g) => ("flag" in g ? [g.flag] : []));
      expect(proof).toHaveLength(3);
      const all = [...proof, flagId("felds_names")];
      const act3 = noir.content.acts[2]!;
      const opens = new Set(Array.from({ length: 40 }, (_, i) => dealtAct(act3, newRun(noir, { seed: seed(i + 1), difficulty: level.now }).run).opensOn ?? []).flat());
      expect(opens.size).toBeGreaterThan(1);
      for (const lead of opens) {
        const { target } = noir.content.leads[lead]!;
        if (target.kind !== "case") throw new Error(`${lead} goes two ways`);
        for (let n = 0; n <= all.length; n++) {
          const s = inside(target.case, deckOf("jab", "jab", "jab", "duck", "duck"), { act: 3, day: 1, flags: all.slice(0, n) });
          const papers = progressSteps(fightOf(s).progress).find((x) => x.key === "serve_the_papers")!;
          expect(papers.placed, `${lead} with ${n}`).toBe(Math.min(n, PROOF));
        }
      }
      for (let n = 0; n <= all.length; n++) expect(progressSteps(fightOf(inside("strand_at_my_door", deckOf("jab", "jab", "jab", "duck", "duck"), { act: 3, flags: all.slice(0, n) })).progress)[0]!.placed, `Strand with ${n}`).toBe(n);
      const found = pastRewards(solves(follows(TAR, { kind: "evidence", setup: { deck: solving("jab", "jab", "duck") } }), (x) => !going(x)));
      expect(found.run.flags.filter((f) => proof.includes(f))).toHaveLength(1);
    },
  },
  "pushed-off": {
    says: "no",
    shows: "Tar Street on a full map, a day before its last: a new lead pushes it off, and the casebook has nothing of it. Left to go cold on its last day, the fire is in the casebook. Big Sal's lead pushed off never comes back; gone cold it is there the next day, soured.",
    plays: [],
    pack: () => {
      const rest = (leads: readonly BoardLead[]): GameState => take(board({ start: { at: "board", day: 5 }, board: leads }), (a) => a.t === "offDuty" && a.what === "rest");
      const others = [open(TOWER, 9), open(SAL, 8), open(MIDPOINT, 11)];
      const pushed = rest([open(TAR, 6), ...others]);
      expect(pushed.run.day).toBe(6);
      expect([onMap(pushed).includes(TAR), onMap(pushed).length]).toEqual([false, eco.leadCap]);
      expect(pushed.run.flags.map(String)).not.toContain("fire_unanswered");
      const cold = rest([open(TAR, 5), open(TOWER, 9), open(MIDPOINT, 11)]);
      expect(onMap(cold)).not.toContain(TAR);
      expect(cold.run.flags.map(String)).toContain("fire_unanswered");
      const sal = rest([open(SAL, 6), open(TOWER, 9), open(TAR, 8), open(MIDPOINT, 11)]);
      expect([onMap(sal).includes(SAL), onMap(sal).length]).toEqual([false, eco.leadCap]);
      expect(rest([open(SAL, 5), open(TOWER, 9), open(MIDPOINT, 11)]).run.leads.find((l) => l.lead === leadId(SAL))?.soured).toBe(true);
    },
  },
  "rest-leads": {
    says: "yes",
    shows: "Big Sal's lead on its last day has gone sour after a rest, a study or the shop, and a lead with a day more is on its last.",
    plays: [],
    pack: () => {
      for (const what of ["rest", "study", "fence"] as const) {
        let s = take(board({ start: { at: "board", day: 5 }, hp: 40, gold: 400, board: [open(SAL, 5), open(TOWER, 6), open(MIDPOINT, 11)] }), (a) => a.t === "offDuty" && a.what === what);
        if (what === "study") s = take(s, (a) => a.t === "finishStudy");
        if (what === "fence") s = take(s, (a) => a.t === "leaveFence");
        expect(s.run.day, what).toBe(6);
        expect(s.run.leads.find((l) => l.lead === leadId(SAL)), what).toMatchObject({ soured: true, lastDay: 6 + SOURED_FOR[level.now] - 1 });
        expect(s.run.leads.find((l) => l.lead === leadId(TOWER))?.lastDay, what).toBe(s.run.day);
      }
    },
  },
  "favor-later": {
    says: "fact",
    shows: "Of all who can owe you one only two have a second strength. Kid Donnelly takes 30 HP from the Ragman in Act 1 and 60 from a Dead Man in Act 3. Mr. Plumb takes away a Mugger with 20 HP and not with 21, and in Act 3 a man with 40.",
    plays: [],
    pack: () => {
      const all = Object.values(noir.content.favors ?? {});
      expect(all.filter((f) => f.cards.length > 1).map((f) => String(f.id)).sort()).toEqual(["kid_donnelly", "mr_plumb"]);
      expect(all.length).toBeGreaterThan(10);
      const DECK = deckOf("jab", "jab", "jab", "duck", "duck");
      const act3 = (who: string): GameState => follows("a3_1_the_man_in_the_rain", { favors: [who], setup: { act: 3, deck: DECK } });
      const act1 = (who: string): GameState => {
        const s = structuredClone(follows("a1_6_ninth_street", { favors: [who], setup: { deck: DECK } }));
        for (const e of fightOf(s).enemies) if (e.enemy === "mugger") e.hp = 32;
        return s;
      };
      const hit = (s: GameState, asked: string, at: string): number => foe(s, at).hp - foe(plays(s, asked, at), at).hp;
      expect(hit(act1("kid_donnelly"), "owed_kid_donnelly", "mugger")).toBe(KID[0]);
      expect(hit(act3("kid_donnelly"), "owed_kid_donnelly_3", "hollow_man")).toBe(KID[2]);
      const takesAway = (s: GameState, asked: string, who: string, hp: number): boolean => {
        const n = worn(s, who, hp);
        const { uid } = foe(n, who);
        return legal(n).some((a) => a.t === "play" && cardIn(n, a.card) === asked && a.target === uid);
      };
      expect([takesAway(act1("mr_plumb"), "owed_mr_plumb", "mugger", PLUMB[0]!), takesAway(act1("mr_plumb"), "owed_mr_plumb", "mugger", PLUMB[0]! + 1)]).toEqual([true, false]);
      expect([takesAway(act3("mr_plumb"), "owed_mr_plumb_3", "hollow_man", PLUMB[2]!), takesAway(act3("mr_plumb"), "owed_mr_plumb_3", "hollow_man", PLUMB[2]! + 1)]).toEqual([true, false]);
    },
  },
  "toomey-cost": {
    says: "fact",
    shows: "Tar Street left with Captain Toomey: the next day, the lead gone, and money, deck and HP as they were. On day 12 he can't be asked.",
    plays: [],
    pack: () => {
      const before = board({ hp: 50, board: [open(TAR, 9), open(TOWER, 9)] });
      before.run.favors = [favorId("captain_toomey")];
      const s = plays(take(before, (a) => a.t === "follow" && a.lead === leadId(TAR)), "owed_captain_toomey");
      expect([s.screen.screen, s.run.day, s.run.hp, s.run.gold]).toEqual(["board", before.run.day + 1, 50, before.run.gold]);
      expect(cards(s)).toEqual(cards(before));
      expect([onMap(s).includes(TAR), onMap(s).includes(TOWER)]).toEqual([false, true]);
      const eve = board({ start: { at: "board", day: eco.daysPerAct - 1 }, board: [] });
      eve.run.favors = [favorId("captain_toomey")];
      const boss = take(eve, (a) => a.t === "offDuty" && a.what === "rest");
      expect(fightOf(boss).tier).toBe("boss");
      expect(fightOf(boss).rack).toHaveLength(1);
      expect(legal(boss).some((a) => a.t === "play" && cardIn(boss, a.card) === "owed_captain_toomey")).toBe(false);
    },
  },

  // ---- Every Man Has His Price ------------------------------------------------------------------------------------------------
  "price-own": {
    says: "no",
    shows: "At the Gilded Bell the Bouncer asks for lips. Given a Duck, which has them, he can still be paid off the turn after; given a Jab he cannot. At Five at Table each takes any card, and there is no envelope.",
    plays: [],
    pack: () => {
      const bell = plays(inside("last_call_at_the_gilded_bell", [card("Price", PRICE), card("D", "duck"), card("J", "jab"), card("J2", "jab"), card("J3", "jab")]), PRICE);
      expect(left(bell, "bouncer")).toBe(1);
      expect(["duck", "jab"].map((id) => left(ends(gives(bell, id, "bouncer")), "bouncer"))).toEqual([1, 0]);
      const table = seen(plays(inside("five_at_table", [card("Price", PRICE), card("D", "duck"), card("J", "jab")]), PRICE)).enemies;
      expect(new Set(table.map((e) => [e.answer?.symbol, e.bribe?.left].join()))).toEqual(new Set(["wild,"]));
    },
  },
  "price-spent": {
    says: "yes",
    shows: "On Ninth Street the Mugger is given Loose Lips: everybody is Exposed at once, a spend is gone, he does nothing, and nothing lies on the case.",
    plays: [],
    pack: () => {
      const street = priced("loose_lips", "jab");
      const paid = gives(street, "loose_lips", "mugger");
      expect(["mugger", "pickpocket"].map((id) => statuses(paid, id)["exposed"] ?? 0)).toEqual([1, 1]);
      expect(seen(street).spendLimit - seen(paid).spendLimit).toBe(1);
      expect(foe(paid, "mugger").intent?.hesitate).toBe(true);
      expect(fightOf(paid).progress).toEqual(fightOf(street).progress);
    },
  },
  "price-two": {
    says: "yes",
    shows: "How often the Mugger can be paid off with one in play, with two, and with an upgraded one beside it.",
    plays: [],
    pack: () => {
      const often = (...ups: boolean[]): number => left(ups.reduce((s) => plays(s, PRICE), inside("ninth_street_shakedown", [...ups.map((up, i) => card(`P${i}`, PRICE, up)), card("J", "jab")])), "mugger");
      expect([often(false), often(false, false), often(false, true)]).toEqual([1, 2, 3]);
    },
  },
  "price-late": {
    says: "yes",
    shows: "On the first turn in the wine cellar everybody is just in, and none can be paid off. Another rat comes in later: he can be, though the one who was paid before can't.",
    plays: [],
    pack: () => {
      const deck = [card("Price", PRICE), ...Array.from({ length: 4 }, (_, i) => card(`J${i}`, "jab"))];
      const open = (s: GameState) => seen(s).enemies.map((e) => (e.justIn ? "just in" : (e.bribe?.left ?? 0)));
      expect(new Set(open(plays(starting("wine_cellar", deck), PRICE)))).toEqual(new Set(["just in"]));
      const cellar = plays(inside("wine_cellar", deck), PRICE);
      const paid = gives(cellar, "jab", "sewer_rat");
      expect([open(paid), open(ends(rested(paid)))]).toEqual([[0, 1, 1, 1], [0, 1, 1, 1, 1]]);
    },
  },
};
