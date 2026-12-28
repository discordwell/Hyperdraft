// Proofs of wiki/questions.ts: fights as the game opens them, on Regular, the deck dealt in its listed order, and runs where an answer is
// about more than one fight.

import { expect } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { DRAGS, HITS_MORE } from "../../mechanics/beasts.ts";
import { endCost } from "../../mechanics/ends.ts";
import { FINDS } from "../../mechanics/moult.ts";
import { N, blowOf, hitOf, mightFor, ruleOf } from "../../wiki/reads.ts";
import type { Proofs } from "../wiki.test.ts";
import type { Setup } from "../helpers/fight.ts";
import { Play, able, cardOf, costs, deck, does, enc, end, fight, foes, game, go, hand, her, holding, inFight, mark, might, moult, opens, page, pile, play, seen, shell, shows, sum, until, view, wears as clad } from "../helpers/fight.ts";
import { depths, meets, onPage, onward, run, to, win } from "../helpers/run.ts";

const at = (room: string, deck: string, setup: Setup = {}): Play => new Play(opens(room, deck, setup));
/** The fight is won, and this is the next. */
const next = (p: Play, room = "a1_watchman"): Play => new Play(meets(win(p.state), room));
/** On turn 2 against the Watchman with 5 Might, no Shell and this hand, two Plates in it; the Plates were moulted on turn 1. */
function strong(hand: string): Play {
  const p = at("a1_watchman", hand).go("plate plate moult end");
  expect(p.might).toBe(MIGHT);
  return p;
}
/** The Watchman on its back: her Shell has stopped all of its charge. */
function onItsBack(): Play {
  const p = at("a1_watchman", FULL).go("end end");
  expect(p.shows("watchman")).toBe("back");
  return p;
}
const { wears, holds, per, limbs, plate } = N, MIGHT = N.might, TWO = N.twoPlates;
/** Five cards, so that every hand is all of them: with two Cuts, one is in the hand with a limb gone too. */
const CUT = hitOf("cut").n, FULL = "cut plate crusher cut plate", JAWS = blowOf("trapjaw", "jaws");

export const PROOFS: Proofs = {
  // ---- the moult ------------------------------------------------------------------------------------------------------
  "moult-cannot": ["fact", () => {
    const bare = at("a1_watchman", "pick pick pick plate cut").go("pick pick pick");
    expect([bare.shell, bare.energy, bare.view.moult.why]).toEqual([0, N.energy, "No Shell on."]);
    expect(() => bare.go("moult")).toThrow();
    expect(bare.go("plate moult").view.moults).toBe(1);
    const once = at("a1_watchman", FULL).go("moult plate");
    expect([once.shell, once.energy, once.view.moult.why]).toEqual([plate, N.energy - N.cost - 1, "Moulted this turn."]);
    const spent = at("a1_watchman", FULL).go("plate cut cut");
    expect([spent.shell > 0, spent.energy, spent.view.moult.why]).toEqual([true, 0, `A moult costs ${N.cost} energy.`]);
  }],
  "moult-smell": ["fact", () => {
    const met = () => at("a1_waiting", FULL, { shows: "wings watches" }), quiet = met(), p = met();
    expect(quiet.lost("end")).toMatchObject({ health: 0, shell: 0 });
    p.go("moult");
    expect([p.shows("watchman"), p.shows("squire")]).toEqual(["lunge", "lunge"]);
    expect(p.lost("end").health).toBe(blowOf("watchman", "lunge") + blowOf("squire", "lunge"));
    const down = onItsBack();
    expect(down.lost("moult end").health).toBe(0);
  }],
  "moult-when": ["fact", () => {
    const bites = (s: GameState) => foes(s, "pismire").map((e) => e.intent!.action), s = opens("a1_seam", FULL), out = moult(s);
    expect([bites(s), shows(s, "squire")]).toEqual([["bite", "bite"], "watches"]);
    expect([bites(out), seen(out, "pismire")!.intent!.text, shows(out, "squire")]).toEqual([["bite", "bite"], seen(s, "pismire")!.intent!.text, "lunge"]);
    expect(costs(out)).toBe(2 * blowOf("pismire", "bite") + blowOf("squire", "lunge"));
    expect(costs(moult(opens("a1_pismires", FULL)))).toBe(4 * blowOf("pismire", "bite"));
    expect(onItsBack().go("moult").shows("watchman")).toBe("back");
  }],
  "moult-overnight": ["fact", () => {
    const p = at("a1_watchman", FULL);
    expect([p.shell, p.gives]).toEqual([wears, mightFor(wears)]);
    p.go("end");
    expect([p.shell, p.gives]).toEqual([wears, mightFor(0, wears)]);
    expect(p.go("moult").might).toBe(mightFor(0, wears));
    const hit = at("a1_trapjaw", FULL).go("end"), left = wears - JAWS;
    expect([hit.shell, hit.gives]).toEqual([left, mightFor(0, left)]);
  }],
  "moult-twice": ["yes", () => {
    const own = at("a1_watchman", "split plate plate cut crusher").go("split plate moult");
    expect(own.view.moultsNow).toBe(2);
    expect(own.go("plate").view.moult.why).toBe("Moulted this turn.");
    expect(own.go("end plate").view.moult.why).toBe(null);
    expect(at("a1_watchman", "split plate plate cut crusher").go("moult plate split").view.moultsNow).toBe(2);
  }],
  "moult-broken": ["no", () => {
    const p = at("a1_trapjaw", FULL).go("end end");
    expect(p.shell).toBe(0);
    expect([p.might, p.view.cast, p.view.holds, p.view.moults]).toEqual([0, 0, holds, 0]);
    const own = at("a1_trapjaw", FULL).go("moult");
    expect([own.might, own.view.cast, own.view.holds, own.view.moults]).toEqual([mightFor(wears), wears, holds + N.grows, 1]);
  }],

  // ---- Shell ----------------------------------------------------------------------------------------------------------
  "shell-stays": ["yes", () => {
    const p = at("a1_trapjaw", FULL).go("end"), left = wears - JAWS;
    expect(left).toBeGreaterThan(0);
    expect([p.enc.turn, p.shell]).toEqual([2, left]);
    expect(p.go("moult").might).toBe(mightFor(0, left));
    expect(mightFor(0, left)).toBeGreaterThan(mightFor(left));
  }],
  "shell-most": ["fact", () => {
    const p = at("a1_watchman", "split plate cut crusher bigger"), most = [p.view.holds];
    for (const does of ["split", "plate moult", "end"]) most.push(p.go(does).view.holds);
    expect(most).toEqual([holds, holds + N.grows, holds + 2 * N.grows, holds + 2 * N.grows]);
    expect(p.go("bigger").view.boundless).toBe(true);
    expect(next(p).view.holds).toBe(holds);
  }],
  "shell-triple": ["no", () => {
    const p = at("a1_watchman", "wait plate crusher cut cut").go("wait end");
    expect([p.enc.turn, p.shell, p.gives]).toEqual([2, wears, mightFor(0, wears)]);
    p.go("end");
    expect([p.enc.turn, p.shell, p.gives]).toEqual([3, wears, mightFor(0, wears)]);
    expect(p.go("moult").might).toBe(mightFor(0, wears));
  }],
  "shell-next-fight": ["no", () => {
    for (const does of ["plate plate", "moult"]) {
      const p = at("a1_watchman", FULL).go(does), then = next(p);
      expect([p.shell === wears && p.view.holds === holds, then.shell, then.view.holds]).toEqual([false, wears, holds]);
    }
  }],
  "shell-on-foes": ["fact", () => {
    const p = at("a1_sextons", "cut plate crusher plate plate", { shows: "bite digs" }).go("end");
    expect(p.foe("sexton_hen").block).toBe(N.digs);
    expect(p.took("cut@sexton_hen", "sexton_hen")).toBe(0);
    expect(p.foe("sexton_hen").block).toBe(N.digs - CUT);
    p.go("end");
    expect(p.foe("sexton_hen").block).toBe(N.digs - CUT);
    expect(p.took("cut@sexton_hen", "sexton_hen")).toBe(CUT - (N.digs - CUT));
    expect(p.foe("sexton_hen").block).toBe(0);
  }],
  "end-turn-number": ["fact", () => {
    for (const [does, lost] of [["", 0], ["plate", 0], ["moult", JAWS]] as const) {
      const p = at("a1_trapjaw", FULL).go(does), told = endCost(game, p.state)!;
      expect([p.lost("end").health, told.least, told.most, told.shell]).toEqual([lost, lost, lost, { least: p.shell, most: p.shell }]);
    }
  }],

  // ---- Might ----------------------------------------------------------------------------------------------------------
  "might-left-over": ["fact", () => {
    const p = at("a1_watchman", "split plate plate cut crusher");
    expect(p.lost("split")).toMatchObject({ shell: wears, might: wears / per });
    p.go("plate plate");
    expect(TWO % per).toBeGreaterThan(0);
    expect(p.lost("moult")).toMatchObject({ shell: TWO, might: mightFor(TWO) });
    expect(p.shell).toBe(0);
    const ten = at("a1_watchman", "pick cut plate crusher cut").go("pick");
    expect(ten.shell).toBe(mightFor(TWO) * per);
    expect(ten.go("moult").might).toBe(mightFor(TWO));
  }],
  "hit-harder": ["fact", () => {
    const four = hitOf("four").n, deck = "cut four plate crusher cut", gives = mightFor(wears), cuts = (p: Play) => p.took("cut");
    expect(cuts(at("a1_watchman", deck))).toBe(CUT);
    const p = at("a1_watchman", deck).go("moult");
    expect([p.might, gives > 0]).toEqual([gives, true]);
    expect(cuts(p)).toBe(CUT + gives);
    expect(p.took("four")).toBe(limbs * (four + gives));
    p.go("end");
    expect(cuts(p)).toBe(CUT + gives);
  }],
  "might-next-fight": ["yes", () => {
    const p = at("a1_watchman", FULL).go("moult end end");
    expect([p.might, next(p).might]).toEqual([mightFor(wears), 0]);
  }],
  "might-on-card": ["yes", () => {
    expect(at("a1_watchman", FULL).card("cut").text).toContain(`Deal ${CUT} damage`);
    const p = strong(FULL);
    expect(p.card("cut").text).toContain(`Deal ${CUT + MIGHT} damage`);
    expect(p.took("cut")).toBe(CUT + MIGHT);
  }],
  "might-each-hit": ["yes", () => {
    const four = hitOf("four").n, hand = "plate plate four cut arm";
    const bare = at("a1_watchman", hand);
    expect(bare.took("four")).toBe(limbs * four);
    const p = strong(hand);
    expect(p.took("four")).toBe(limbs * (four + MIGHT));
    const short = strong(hand).go("arm");
    expect(short.took("four")).toBe((limbs - 1) * (four + MIGHT));
  }],

  // ---- limbs ----------------------------------------------------------------------------------------------------------
  "limb-back": ["fact", () => {
    expect(at("a1_watchman", "arm arm cut plate cut").go("arm arm moult").view.limbs).toBe(limbs);
    const p = at("a1_trapjaw", "plate pick arm cut crusher").go("plate pick end arm end");
    expect([p.shell, p.view.limbs, p.gives]).toEqual([1, limbs - 1, 0]);
    p.go("moult");
    expect([p.shell, p.view.limbs, p.might]).toEqual([0, limbs, 0]);
    const twice = at("a1_watchman", "split arm plate cut crusher").go("split arm plate moult");
    expect([twice.view.moults, twice.view.limbs]).toEqual([2, limbs - 1]);
  }],
  "limb-cards": ["fact", () => {
    const deck = "arm cut plate crusher arm cut cut cut cut cut cut cut", p = at("a1_watchman", deck).go("arm end");
    expect([p.view.limbs, p.hand.length]).toEqual([limbs - 1, N.draw - 1]);
    const two = at("a1_watchman", deck).go("arm arm end");
    expect([two.view.limbs, two.hand.length]).toEqual([limbs - 2, N.draw - 2]);
    expect(two.go("end").hand.length).toBe(N.draw - 2);
    expect(at("a1_watchman", deck).go("end").hand.length).toBe(N.draw);
  }],
  "limb-next-fight": ["yes", () => {
    const p = at("a1_watchman", "arm arm cut plate cut cut cut cut").go("arm arm end"), then = next(p);
    expect([p, then].map((x) => [x.view.limbs, x.hand.length])).toEqual([[limbs - 2, N.draw - 2], [limbs, N.draw]]);
  }],

  // ---- Soft, the old shell, Cracked -----------------------------------------------------------------------------------
  "soft-hurts-more": ["no", () => {
    const dressed = at("a1_trapjaw", FULL), naked = at("a1_trapjaw", FULL).go("moult");
    expect(naked.view.soft).toBe(true);
    expect(dressed.lost("end")).toMatchObject({ shell: JAWS, health: 0 });
    expect(naked.lost("end")).toMatchObject({ shell: 0, health: JAWS });
    const p = at("a1_watchman", "slip plate cut crusher plate+", { relics: ["horn"] }).go("moult");
    expect([p.view.soft, p.card("slip").playable]).toEqual([true, true]);
    p.go("plate");
    expect([p.view.soft, p.card("slip").playable, p.card("slip").why]).toEqual([false, false, "You are not Soft."]);
  }],
  "cast-for": ["fact", () => {
    const met = (card: string) => at("a1_watchman", `${card} cut plate crusher cut`).go("moult end");
    expect(met("stand").go("end").view.cast).toBe(wears);
    const stood = met("stand").go("stand"), charge = blowOf("watchman", "charge");
    expect([stood.shell, stood.view.cast, stood.view.stand]).toEqual([0, 0, { hp: wears, of: wears }]);
    expect([stood.lost("end").health, stood.view.stand]).toEqual([0, { hp: wears - charge, of: wears }]);
    const worn = met("climb").go("climb");
    expect([worn.shell, worn.view.cast]).toEqual([wears, 0]);
    const fallen = at("a1_waiting", "topple cut plate crusher cut").go("moult"), might = fallen.might, had = fallen.enc.enemies.map((e) => e.hp);
    fallen.go("topple");
    expect(fallen.enc.enemies.map((e, i) => had[i]! - e.hp)).toEqual([wears + might, wears + might]);
  }],
  "cast-replaced": ["fact", () => {
    const p = at("a1_watchman", "split plate cut crusher stand").go("moult");
    expect(p.view.cast).toBe(wears);
    p.go("plate split");
    expect([p.view.cast, p.view.stand]).toEqual([plate, null]);
    const up = at("a1_watchman", "split plate cut crusher stand").go("moult stand plate split");
    expect([up.view.cast, up.view.stand]).toEqual([plate, { hp: wears, of: wears }]);
  }],
  "cracked-number": ["no", () => {
    const more = Math.floor(CUT * 1.5), p = at("a1_trapjaw", "nut cut plate crusher cut").go("end nut"), cuts = [0, 1, 2, 3].map(() => { const { exposed } = p.foe().statuses, took = p.took("cut"); p.go("end"); return [exposed, took]; });
    expect(cuts).toEqual(cuts.map(([on]) => [on, on! > 0 ? more : CUT]));
    expect(new Set(cuts.map(([on]) => on)).size).toBe(3);
    // Two in one turn: a larger number, the same hit, and it is over later.
    const twice = at("a1_trapjaw", "nut nut plate crusher cut").go("end nut nut");
    expect([twice.foe().statuses.exposed, twice.took("cut")]).toEqual([2 * N.headbutt, more]);
    expect(twice.go("end end end").foe().statuses.exposed).toBeGreaterThan(0);
  }],

  // ---- cards and jars -------------------------------------------------------------------------------------------------
  "plate-full": ["fact", () => {
    const p = at("a1_watchman", "plate plate plate plate cut").go("plate plate end");
    const room = holds - p.shell;
    expect([room > 0, room < plate]).toEqual([true, true]);
    expect(p.lost("plate").shell).toBe(-room);
    expect([p.shell, p.energy > 0]).toEqual([holds, true]);
    expect(p.card("plate")).toMatchObject({ playable: false, why: "Your shell is full." });
    expect(p.card("cut").playable).toBe(true);
    expect(p.go("moult").card("plate").playable).toBe(true);
  }],
  "upgrade-one-copy": ["no", () => {
    const rest = does(to(run("regular"), "rest"), (l) => l.key === "offDuty:study"), ups = (s: GameState) => legalActions(game, s).filter((l) => l.action.t === "upgrade");
    const cuts = (s: GameState) => Object.values(s.run.deck).filter((c) => c.card === "cut").map((c) => c.tier).sort();
    const after = does(rest, ({ action: a }) => a.t === "upgrade" && cardOf(rest, a.card) === "cut");
    expect([cuts(rest), cuts(after)]).toEqual([[0, 0, 0, 0], [0, 0, 0, 1]]);
    expect([ups(rest).length > 0, ups(after)]).toEqual([true, []]);
  }],
  "crusher-three-times": ["fact", () => {
    const { n, might } = hitOf("crusher");
    expect([at("a1_watchman", FULL), at("a1_watchman", FULL).go("moult"), strong(FULL)].map((p) => p.took("crusher"))).toEqual([0, mightFor(wears), MIGHT].map((on) => n + might * on));
    expect(strong(FULL).took("cut")).toBe(CUT + MIGHT);
    // It is one hit: it knocks off one body.
    expect(at("a1_heap", FULL).go("moult crusher@corpse_carrier").mark("corpse_carrier", "bodiesLeft")).toBe(ruleOf("corpse_carrier", "bodies").n - 1);
  }],
  "eyes-wait": ["no", () => {
    const p = at("a1_watchman", "eyes eyes cut plate crusher").go("eyes end");
    expect([p.shell, p.view.moult.after]).toEqual([wears, N.eyes]);
    expect(p.go("moult").shell).toBe(N.eyes);
    const both = at("a1_watchman", "eyes eyes split plate crusher").go("eyes eyes moult");
    expect(both.shell).toBe(2 * N.eyes);
    expect(both.go("split").shell).toBe(0);
  }],
  "pay-took-shell": ["fact", () => {
    const p = at("a1_watchman", "pay crusher cut plate crusher").go("pay");
    expect(p.lost("crusher").shell).toBe(0);
    expect(p.energy).toBe(1);
    expect(p.lost("crusher").shell).toBe(N.pays);
    expect(p.energy).toBe(0);
    expect(p.lost("cut").shell).toBe(N.pays);
    const nothing = at("a1_watchman", "pay crusher arm cut plate").go("pay crusher cut");
    expect(nothing.energy).toBe(0);
    expect(nothing.lost("arm").shell).toBe(0);
    const bare = at("a1_watchman", "pay crusher cut plate crusher").go("crusher");
    expect(bare.card("crusher").playable).toBe(false);
  }],
  "halfway-double": ["yes", () => {
    const p = at("a1_trapjaw", "halfway cut plate crusher plate").go("halfway end");
    expect([p.shell, p.view.moults, p.might]).toEqual([0, 1, mightFor(JAWS, wears - JAWS)]);
    expect(p.might).toBeGreaterThan(mightFor(wears));
    expect(p.might).toBeLessThan(mightFor(0, wears));
    expect(at("a1_trapjaw", "halfway+ cut plate crusher plate").go("halfway+ end").might).toBe(mightFor(2 * JAWS, wears - JAWS));
    expect(at("a1_watchman", "halfway cut plate crusher plate").go("halfway end").might).toBe(mightFor(0, wears));
  }],
  "climb-moult-again": ["no", () => {
    const hand = "climb split plate cut crusher", p = at("a1_trapjaw", hand).go("end");
    const old = p.shell;
    expect(p.lost("moult").might).toBe(mightFor(0, old));
    p.go("climb");
    expect([p.shell, p.gives]).toEqual([old, mightFor(old)]);
    const q = at("a1_trapjaw", hand).go("moult climb");
    expect([q.shell, q.gives]).toEqual([wears, mightFor(wears)]);
    q.go("end");
    const left = wears - JAWS;
    expect([q.shell, q.gives]).toEqual([left, mightFor(0, left)]);
    const again = at("a1_trapjaw", hand).go("moult climb");
    expect(again.lost("split").might).toBe(mightFor(wears));
  }],
  "past-shell-stays": ["no", () => {
    const p = at("a1_trapjaw", "chin plate cut crusher plate").go("chin");
    expect(p.lost("end")).toMatchObject({ health: JAWS, shell: 0 });
    const bare = at("a1_trapjaw", "chin plate cut crusher plate");
    expect(bare.lost("end")).toMatchObject({ health: 0, shell: JAWS });
    const hunter = at("a1_bitten", FULL).go("end");
    expect(hunter.shows("snail_hunter")).toBe("reaches");
    expect(hunter.lost("end")).toMatchObject({ health: blowOf("snail_hunter", "reaches"), shell: blowOf("ked", "bite") });
  }],
  "clove-then-moult": ["yes", () => {
    const deck = `${FULL} cut cut cut cut cut cut`, jars = ["clove"];
    const p = at("a1_watchman", deck, { jars }).go("jar_clove"), had = [p.energy, p.hand.length] as const;
    expect([p.view.limbs, ...had]).toEqual([1, N.energy + limbs - 1, N.draw + limbs - 1]);
    p.go("moult");
    expect([p.view.limbs, p.energy, p.hand.length]).toEqual([limbs, had[0] - 1, had[1]]);
    expect(p.go("end").hand.length).toBe(N.draw);
    expect(at("a1_watchman", deck, { jars }).go("jar_clove end").hand.length).toBe(N.draw - (limbs - 1));
    const late = at("a1_watchman", "split plate crusher cut plate cut cut cut", { jars }).go("split jar_clove plate moult");
    expect(late.view.limbs).toBe(1);
  }],
  "grit-remove": ["fact", () => {
    const shop = to(run("hard"), "shop"), goes = legalActions(game, shop).flatMap(({ action: a }) => (a.t === "removeCard" ? [a.card] : []));
    expect(Object.values(shop.run.deck).filter((c) => !goes.includes(c.uid)).map((c) => c.card)).toEqual(["grit_in"]);
    const s = opens("a1_watchman", "pad grit_in crusher cut plate"), out = go(s, "pad choose:grit_in done"), none = go(s, "pad done");
    expect([able(s, "grit_in"), pile(out, "exhausted"), shell(out) > shell(none)]).toEqual([false, ["grit_in"], true]);
    expect(hand(go(out, "end end"))).not.toContain("grit_in");
    const then = next(new Play(out)).state;
    expect([...hand(then), ...pile(then, "unseen")]).toContain("grit_in");
  }],

  // ---- relics ---------------------------------------------------------------------------------------------------------
  "fence-what": ["fact", () => {
    expect(run("regular").run.relics).toEqual(["wedge"]);
    const stings = blowOf("trapjaw", "stings"), took = (relics: readonly string[]) => { const p = at("a1_trapjaw", FULL, { relics }).go("moult"); return [p.lost("end").health, p.lost("end").health]; };
    expect([took(["wedge"]), took([])]).toEqual([[JAWS / 2, stings], [JAWS, stings]]);
    expect(at("a1_trapjaw", FULL, { relics: ["wedge"] }).lost("end")).toMatchObject({ health: 0, shell: JAWS });
  }],
  "fence-spent": ["yes", () => {
    const charge = blowOf("watchman", "charge"), bare = (p: Play) => p.go("pick pick pick"), given = { relics: ["wedge"] }, deck = "pick pick pick pick pick";
    const early = bare(at("a1_watchman", deck, given));
    expect([early.view.soft, early.lost("end").health]).toEqual([true, 0]);
    expect([early.shell, early.lost("end").health]).toEqual([0, charge]);
    const kept = bare(at("a1_watchman", deck, given).go("end"));
    expect(kept.lost("end").health).toBe(charge / 2);
  }],
  "steel-crusher": ["fact", () => {
    const { n, might } = hitOf("crusher"), up = hitOf("crusher", true), M = mightFor(wears);
    const hits = (hand: string, id: string, relics: readonly string[]) => { const p = at("a1_watchman", hand, { relics }).go("moult"); return p.took(id); };
    expect(hits(FULL, "crusher", ["steel"])).toBe(n + (might + 1) * M);
    expect(hits("cut plate crusher+ cut plate", "crusher+", ["steel"])).toBe(up.n + (up.might + 1) * M);
    expect(hits(FULL, "crusher", [])).toBe(n + might * M);
    expect(hits("cut plate crusher+ cut plate", "crusher+", [])).toBe(up.n + up.might * M);
    const second = at("a1_watchman", "split cut crusher plate cut", { relics: ["steel"] }).go("split cut");
    expect(second.took("crusher")).toBe(n + might * M);
  }],

  // ---- foes -----------------------------------------------------------------------------------------------------------
  "pale-sign": ["fact", () => {
    const charge = blowOf("watchman", "charge"), p = at("a1_watchman", FULL), parts = () => seen(p.state, "watchman")!.intent!.parts;
    expect([parts(), p.mark("watchman", "next"), p.lost("end")]).toMatchObject([[{ part: "mech", ev: "winds", n: charge }], charge, { health: 0, shell: 0 }]);
    expect([parts(), p.lost("end")]).toMatchObject([[{ part: "hit", perHit: charge, hits: 1 }], { health: 0, shell: charge }]);
  }],
  "trapjaw-bites-now": ["fact", () => {
    const p = at("a1_trapjaw", FULL);
    expect(p.shows("trapjaw")).toBe("jaws");
    expect(p.lost("cut").shell).toBe(JAWS);
    expect(p.lost("cut").shell).toBe(0);
    expect(p.lost("end")).toMatchObject({ health: 0, shell: 0 });
    const left = at("a1_trapjaw", FULL);
    expect(left.lost("end").shell).toBe(JAWS);
    expect(left.shows("trapjaw")).toBe("stings");
    expect(left.lost("cut")).toMatchObject({ health: 0, shell: 0 });
  }],
  "corpse-no-damage": ["fact", () => {
    const { n, each } = ruleOf("corpse_carrier", "bodies"), id = "corpse_carrier", hit = `cut@${id}`, p = at("a1_heap", "crusher cut cut plate four", { shows: "refills stab" });
    const took = [p.took(`crusher@${id}`, id), p.took(hit, id)];
    expect(p.mark(id, "bodiesLeft")).toBe(n - 2);
    p.go("end");
    for (let k = 2; k <= n; k++) took.push(p.took(hit, id));
    expect(took).toEqual([...Array.from({ length: n }, () => 0), CUT]);
    // Nobody touched, it stabs twice and then sticks one more on.
    const left = at("a1_heap", FULL, { shows: "refills stab", hp: 900 });
    expect(Array.from({ length: 7 }, () => { const on = left.mark(id, "bodiesLeft"); left.go("end"); return on; })).toEqual([n, n, n, n + 1, n + 1, n + 1, n + 2]);
    const last = at("a1_heap", FULL, { shows: "spray sticks", hp: 900 }).weak("bombardier").go("cut@bombardier");
    expect([last.mark(id, "bodiesLeft"), last.foe(id).statuses.grit, last.took("cut")]).toEqual([undefined, n * each, CUT]);
    expect([0, 1, 2, 3].map(() => { const on = last.shows(id); last.go("end"); return on; })).toEqual(["without", "stab", "stab", "without"]);
  }],
  "ked-drinks": ["fact", () => {
    const { n } = ruleOf("ked", "stays"), sexton = blowOf("sexton", "bite"), on = at("a1_diggers", "pick pick pick plate+ cut plate+ plate+").go("pick pick pick end").state, clad = go(on, "plate+");
    expect([shows(end(opens("a1_diggers", FULL)), "ked"), shows(on, "ked"), shell(clad) > sexton + n]).toEqual(["bite", "drinks", true]);
    expect(new Play(clad).lost("end")).toMatchObject({ health: n, shell: sexton });
    const dead = new Play(clad).weak("ked").go("cut@ked");
    expect([foes(moult(clad), "ked").length, costs(dead.state)]).toEqual([0, 0]);
  }],
  "ked-moulted-off": ["yes", () => {
    const bitten = () => at("a1_diggers", "pick pick pick plate cut plate plate").go("pick pick pick end plate"), there = ({ state: s }: Play) => ["ked", "sexton"].map((id) => foes(s, id).length);
    expect([there(bitten()), there(bitten().go("moult")), there(bitten().go("moult end end"))]).toEqual([[1, 1], [0, 1], [0, 1]]);
    const last = bitten().weak("sexton").go("cut@sexton");
    expect([there(last), inFight(last.go("moult").state)]).toEqual([[1, 0], false]);
    expect(foes(moult(opens("a1_keds", FULL, { shows: "bite bite bite watches" })), "ked").length).toBe(3);
  }],
  "slater-heals": ["fact", () => {
    const deck = "joint joint joint plate cut joint", healed = (p: Play): number => { expect(p.shows("slater")).toBe("front"); while (p.hand.includes("joint") && p.energy > 0) p.go("joint"); return -p.took("end"); };
    const p = at("a1_slater", deck).go("joint joint joint end"), half = p.foe().block;
    expect([half, p.view.cast]).toEqual([Math.floor(ruleOf("slater", "halves").wears / 2), 0]);
    expect(healed(p)).toBe(half);
    const lies = at("a1_slater", deck).go("moult joint joint end"), had = lies.view.cast;
    expect([had, lies.foe().block, healed(lies), lies.view.cast]).toEqual([wears, half, half + Math.floor(had / 2), 0]);
  }],

  // ---- the fight and the run ------------------------------------------------------------------------------------------
  "stag-throw": ["fact", () => {
    const deck = "split plate plate stand cut", thrown = (script: string) => { const p = at("a1_stag", deck).go(script), { shell: worn, view: { stand } } = p; expect(p.shows("stag")).toBe("throws"); return { p, worn, stand, lost: p.lost("end") }; };
    expect(thrown("moult end end").lost).toMatchObject({ health: 0, shell: 0 });
    const clad = thrown("plate plate end end"), behind = thrown("plate plate end end split stand plate plate");
    for (const { worn, lost } of [clad, behind]) expect([worn > 0, lost.health, lost.shell]).toEqual([true, worn, 0]);
    // What stands in front of her takes nothing of it.
    expect([behind.stand!.hp > TWO, behind.p.view.stand]).toEqual([true, behind.stand]);
  }],
  "long-fight": ["fact", () => {
    const TURNS = Array.from({ length: 16 }, (_, k) => k + 1), { from, boss, hard, might, loy } = DRAGS;
    for (const [room, act, onHard, starts] of [["a1_trapjaw", 1, false, from], ["a2_men", 2, false, from], ["a3_seam", 3, false, from], ["a1_stag", 1, false, boss], ["a3_seam", 3, true, hard[2]], ["a2_upholsterer", 2, true, boss], ["a3_loy_you", 3, false, boss], ["a3_loy_you", 3, true, loy]] as const) {
      const p = at(room, FULL, { hp: 9000, hard: onHard });
      expect(TURNS.map(() => { const n = p.foe().statuses.grit; p.go("end"); return n; }), room).toEqual(TURNS.map((turn) => Math.max(0, turn - starts! + 1) * might[act - 1]!));
    }
  }],
  "more-to-come": ["fact", () => {
    const more = (s: GameState) => view(s).beasts.more, cleared: string[] = [];
    for (const room of Object.keys(game.content.cases).filter((id) => /^a[23]_/.test(id))) {
      let s = fight(room, "cut cut cut cut", { hard: true, stop: 8, might: 999 });
      const comes = more(s);
      while (inFight(s) && able(s, "cut")) s = go(s, "cut");
      // Not every room is empty after a Cut for each: some get up again.
      if (comes === null || !inFight(s) || enc(s).enemies.length > 0) continue;
      cleared.push(room);
      expect(more(fight(room, "", { stop: 8 })), room).toBe(null);
      for (let k = 1; k < comes.turn; k++) { s = end(s); expect(enc(s).enemies.length, room).toBe(0); }
      expect(enc(end(s)).enemies.length, room).toBe(comes.n);
    }
    expect(cleared.length).toBeGreaterThan(0);
  }],
  "hard-what-changes": ["fact", async () => {
    const { content: { economy: eco, enemies } } = game, both = [false, true] as const;
    const won = both.map((hard) => win(fight("a1_trapjaw", "", { hard, hp: 30 })).run.hp - 30), beaten = both.map((hard) => { const s = to(run(hard ? "hard" : "regular"), "last"); s.run.hp = 28; return onward(win(s)).run.hp; });
    expect([won, beaten[0], beaten[1]! > 28 && beaten[1]! < eco.maxHp]).toEqual([[eco.healAfterCase.regular, 0], eco.maxHp, true]);
    expect(Object.values(enemies).filter((e) => e.role === "regular" && e.acts.length > 0 && e.hp > 1 && (e.hardBaseHp ?? e.hp) <= e.hp && e.hp !== 400).map((e) => e.id)).toEqual([]);
    expect(both.map((hard) => deck(run(hard ? "hard" : "regular")).includes("grit_in"))).toEqual([false, true]);
    // Once more from one stop of the third act on, and twice more from another, and Loy once more each turn; not before, and not in the second.
    const hits = (room: string, stop?: number): number => sum(page(fight(room, "", stop === undefined ? {} : { hard: true, stop })).enemies[0]!.intent!.parts.map((x) => (x.part === "hit" ? x.hits : 0))), [once, twice] = HITS_MORE.from;
    expect([undefined, once - 1, once, twice - 1, twice].map((stop) => hits("a3_seam", stop))).toEqual([1, 1, 2, 2, 3]);
    expect(hits("a2_men", twice) - hits("a2_men")).toBe(0);
    const byTurn = both.map((hard) => { let s = fight("a3_loy", "", { hard, hp: 9000 }); return Array.from({ length: 6 }, () => { const parts = page(s).enemies[0]!.intent!.parts.map((x) => (x.part === "hit" && x.flags === undefined ? x.hits : 0)); s = end(s); return sum(parts); }); }), more = byTurn[1]!.map((n, i) => n - byTurn[0]![i]!);
    expect([more.slice(0, HITS_MORE.loy + 1).every((n, turn) => n === 0 || n === turn), Math.max(...more)], `${JSON.stringify(byTurn)}`).toEqual([true, HITS_MORE.loy]);
    const [light, heavy] = both.map((hard) => page(fight("a3_loy_squire", "", { hard })).enemies[0]!.intent!.parts.flatMap((x) => (x.part === "hit" ? [x.perHit] : []))[0]!);
    expect(heavy).toBeGreaterThan(light!);
    const slips = end(end(fight("a3_loy_you", "", { hard: true, stop: 15, hp: 9000 }))), [blow] = page(slips).enemies[0]!.intent!.parts;
    her(slips).slip = 9;
    expect(costs(slips)).toBe(FINDS.hard * (blow?.part === "hit" ? blow.perHit : 0));
    expect(await Promise.all(both.map(async (hard) => depths(await onPage(opens("a1_trapjaw", FULL, { hard })), "endTurn")))).toEqual([[1], [0]]);
  }],
  // ---- cards of 2026-12-24 ----------------------------------------------------------------------------------------------------------
  "setting-new-shell": ["no", () => {
    const met = until(play(fight("a1_watchman", "setting"), "setting"), "watchman", "charge"), charge = blowOf("watchman", "charge");
    const into = (old: number): number => { const s = clad(met, 30); Object.assign(her(s), { old }); return 30 - shell(end(s)); };
    expect([into(0), into(30)]).toEqual([charge, Math.ceil(charge / 2)]);
  }],
  "backswing-where": ["fact", () => {
    const s = fight("a1_watchman"), adds = (now: GameState): number => new Play(holding(clad(now, 0), "backswing")).took("backswing"), quiet = until(s, "watchman", "charge");
    expect([mark(s, "watchman", "next"), mark(quiet, "watchman", "next")]).toEqual([blowOf("watchman", "charge"), undefined]);
    expect(adds(s)).toBeGreaterThanOrEqual(adds(quiet) + blowOf("watchman", "charge"));
  }],
  "newone-twogrew": ["no", () => {
    // What the button says it gives with every limb on and with one gone; whether it gives that; and the limbs she has after it.
    const [whole, short] = ["", "arm"].map((first) => { const p = at("a1_watchman", "newone twogrew arm cut plate").go(`newone twogrew ${first}`), { gives, view: { limbs: on, lost } } = p; return [gives, p.go("moult").might - gives, p.view.limbs - on - lost]; }) as [number[], number[]];
    expect([whole!.slice(1), short!.slice(1), short![0]! > whole![0]!]).toEqual([[0, 1], [0, 1], true]);
  }],
  "twomoves-moult": ["no", () => {
    const s = moult(clad(go(opens("a1_trapjaw", "twomoves cut cut cut plate"), "twomoves end"), 10));
    expect([seen(s, "trapjaw")!.intent?.hesitate, costs(s)]).toEqual([true, 0]);
  }],
  "missedme-counts": ["fact", () => {
    const charge = blowOf("watchman", "charge"), half = Math.floor(charge / 2), all = Math.floor(charge / per);
    const after = (card = "", relics: readonly string[] = []): readonly number[] => {
      let s = until(fight("a1_watchman", "", { relics }), "watchman", "charge", 30);
      if (card === "stand") s = moult(clad(s, 30));
      s = go(holding(clad(s, 0, 0), `missedme ${card}`), `missedme ${card}`);
      return [might(end(s)), costs(s)];
    };
    expect(["slip", "stand", "better", ""].map((card) => after(card))).toEqual([[all, 0], [all, 0], [all, 0], [0, charge]]);
    expect(after("", ["wedge"])).toEqual([Math.floor((charge - half) / per), half]);
  }],
  "plenty-twice": ["yes", () => {
    const next = (script: string): number => hand(end(go(opens("a1_watchman", "plenty plenty arm cut plate cut cut cut cut cut cut cut cut"), script))).length;
    expect(["arm", "arm plenty", "arm plenty plenty"].map(next)).toEqual([N.draw - 1, N.draw + 1, N.draw + 2]);
  }],
  "windback-later": ["fact", () => {
    // The moult of When You've Finished comes later in the turn she played it: it pays on the next.
    const then = (script: string) => { const p = new Play(clad(opens("a1_watchman", "windback halfway cut cut plate cut cut cut cut cut cut cut cut"), 30)).go(script); return { more: p.energy - N.energy, hand: p.hand.length, might: p.might }; };
    const { more, ...rest } = then("windback halfway end");
    expect([more > 0, rest]).toEqual([true, { hand: Math.min(10, N.draw + more), might: 0 }]);
    expect(then("halfway end").might).toBeGreaterThan(0);
  }],
  "loaded-what": ["fact", () => {
    const left = (card: string): GameState => {
      const s = clad(fight("a1_pismires", `loaded ${card}`, { foes: [60, 60, 60, 60] }), 0, MIGHT);
      her(s).cast = 1;
      const now = go(s, `loaded choose:${card}`);
      expect(pile(now, "discard")).toContain(card);
      return end(now);
    };
    const hurt = enc(left("nut")).enemies.filter((e) => e.hp < 60);
    expect(hurt.map((e) => [60 - e.hp, e.statuses.exposed! > 0])).toEqual([[hitOf("nut").n + MIGHT, true]]);
    expect(hand(left("left")).length).toBe(N.draw);
  }],
};
