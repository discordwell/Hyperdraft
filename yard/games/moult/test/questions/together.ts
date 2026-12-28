// Proofs of wiki/questions.ts: two things of the pack meeting in a fight, on Regular. The foes are plain ones (helpers/fight.ts), so
// that no rule of a foe's own has a part in it; cards, relics, jars and every number are the pack's.

import { expect } from "vitest";
import type { CardData, Does } from "../../mechanics/kinds.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import { N, opsOf } from "../../wiki/reads.ts";
import type { Proofs } from "../wiki.test.ts";
import type { Setup } from "../helpers/fight.ts";
import { BLOW, FLICK, LEAK, Play, able, fight, game, holding } from "../helpers/fight.ts";

/** Turn 1 with this hand, energy for anything and the Shell she walks in with, before one that stands still or whoever is named. */
const at = (hand: string, { room = "still", ...setup }: Setup & { readonly room?: string } = {}): Play => new Play(fight(`t_${room}`, hand, { shell: wears, hp: 70, draws: "cut cut cut plate cut cut plate cut cut cut", ...setup }));
const { per, limbs, wears, draw: DRAW } = N;
/** What a Cut and a Crusher deal at so much Might. */
const cut = (might: number): number => N.cut + might, crusher = (might: number): number => at("crusher", { might }).took("crusher");

/** The cards in play that hurt a foe, and how each comes to. */
const HURTS: readonly Does[] = ["jab", "jabAll", "hitBack", "grip", "gripMight"];
const IN_PLAY: Readonly<Record<string, readonly [first: string, then: string]>> = {
  spall: ["spall", "moult"], rivets: ["rivets", "plate"], busy: ["busy", "plate"], holding: ["holding arm", "end"], isthat: ["isthat", "end"],
};

export const PROOFS: Proofs = {
  // ---- words --------------------------------------------------------------------------------------------------------------
  "cracked-and-might": ["yes", () => {
    const { might, plain, now } = N.cracked, t = at("nut cut cut", { might });
    expect(at("cut", { might }).took("cut")).toBe(plain);
    expect(t.go("nut").took("cut")).toBe(now);
    expect(now, "half as much again of card and Might").toBe(Math.floor(1.5 * (N.cut + might)));
  }],
  "numb-and-might": ["yes", () => {
    const { might, plain, now } = N.numb;
    expect(at("cut", { might }).took("cut")).toBe(plain);
    expect(at("dead cut", { might }).go("dead").took("cut")).toBe(now);
    expect(now, "more goes than a third of the card").toBe(Math.floor((2 * (N.cut + might)) / 3));
  }],
  "leaking-past-shell": ["no", () => {
    const t = at("", { room: "leaks" });
    expect(t.lost("end").health).toBe(LEAK);
    expect(t.shell).toBe(wears);
    const foe = at("", { room: "plated" }).go("end").finds("cut");
    foe.foe().statuses["bleeding"] = LEAK;
    const { block } = foe.foe();
    expect(foe.took("cut"), "its Shell does stop a Cut").toBe(0);
    expect(foe.took("end")).toBe(LEAK);
    expect(foe.foe().block).toBe(block - N.cut);
  }],
  "moult-takes-off": ["no", () => {
    const t = at("");
    Object.assign(t.on, { exposed: 3, shaken: 3, bleeding: 3 });
    expect(t.go("moult").on).toMatchObject({ exposed: 3, shaken: 3, bleeding: 3 });
    expect(t.go("end").on).toMatchObject({ exposed: 2, shaken: 2, bleeding: 2 });
    expect(t.go("end end").on).toMatchObject({ exposed: 0, shaken: 0, bleeding: 0 });
  }],
  "new-shell-goes-first": ["fact", () => {
    const t = at("").go("end").finds("plate").go("plate"), on = t.shell;
    expect([t.view.old, on > wears]).toEqual([wears, true]);
    const picks = at("pick pick").go("end").finds("plate").finds("pick").go("plate pick");
    expect([picks.shell, picks.view.old], "5 of the Plate's").toEqual([on - 5, wears]);
    expect(picks.view.moult.might).toBe(Math.floor((on - 5 + wears) / per));
    expect(picks.view.moult.might, "more than if the old had gone").toBeGreaterThan(Math.floor((on - 5 + wears - 5) / per));
    picks.finds("pick").go("pick");
    expect([picks.shell, picks.view.old]).toEqual([on - 10, on - 10]);
  }],
  "old-shell-breaks": ["yes", () => {
    const { left, blow } = N.over, t = at("stand", { room: "hard", shell: left }).go("moult stand");
    expect(t.view.stand).toEqual({ hp: left, of: left });
    expect(t.lost("end").health).toBe(blow - left);
    expect(t.view.stand).toBeNull();
    const plated = at("stand plate", { room: "hard", shell: left }).go("moult stand plate"), { shell } = plated;
    expect([plated.lost("end").health, plated.shell]).toEqual([blow - left - shell, 0]);
  }],
  "limb-then-moult": ["no", () => {
    expect(["arm moult end", "arm end", "moult arm end"].map((script) => at("arm").go(script).hand.length)).toEqual([DRAW, DRAW - 1, DRAW - 1]);
  }],

  // ---- cards that hit -----------------------------------------------------------------------------------------------------
  "cracked-one-on-me": ["no", () => {
    const one = at("", { room: "hits", shell: 0 });
    one.on.exposed = 1;
    expect(one.lost("end").health).toBe(BLOW);
    const t = at("nut", { room: "hits", shell: 0 }).go("nut");
    expect(t.on.exposed).toBe(N.headbutt);
    expect([t.lost("end").health, t.lost("end").health]).toEqual([1.5 * BLOW, BLOW]);
  }],
  "backout-twice": ["yes", () => {
    const might = 3, given = { might }, once = at("backout", given).took("backout");
    expect(once).toBeGreaterThan(at("backout").took("backout"));
    for (const t of [at("after backout", given).go("after"), at("backout", { ...given, relics: ["trap"] })]) {
      expect(t.took("backout")).toBe(2 * once);
      expect(t.might).toBe(0);
    }
    const claws = at("milk backout", given).go("milk moult"), after = at("backout", { might: claws.might }).took("backout");
    expect(claws.took("backout")).toBe(2 * after);
    expect(claws.might).toBe(0);
  }],
  "same-place-each-hit": ["yes", () => {
    const after = (hand: string): number => at(`${hand} same`).go(hand).took("same"), none = after(""), one = after("cut") - none;
    expect(one).toBeGreaterThan(0);
    // A card in play hits too; a limb short there are the arm's hit and three.
    expect(["four", "cut cut cut cut", "busy plate", "arm four"].map(after)).toEqual([limbs, limbs, 1, limbs].map((n) => none + n * one));
  }],
  "grip-lets-go": ["no", () => {
    const t = at("busy grip plate cut").go("busy grip"), bite = t.view.held[0]!.n;
    expect(t.took("plate"), "it hits").toBe(1);
    expect(t.view.held).toHaveLength(1);
    expect(t.took("end")).toBe(bite);
    expect(t.finds("cut").go("cut").view.held).toEqual([]);
    expect(t.took("end")).toBe(0);
    const two = at("grip grip", { room: "still_still" }).go("grip grip@2");
    expect(two.view.held.map((h) => h.foe)).toEqual([two.foe(2).uid]);
  }],
  "slab-order": ["fact", () => {
    const two = (hand: string): Play => at(hand, { room: "still_still" }), a = two("slab plate split crusher"), b = two("slab split plate crusher");
    const plate = at("plate").go("plate").shell;
    const dealt = a.took("slab");
    expect(a.foe(2).hp).toBe(a.foe(2).maxHp);
    expect([a.might, a.shell]).toEqual([Math.floor(plate / per), 0]);
    expect(dealt).toBe(crusher(a.might));
    expect(b.took("slab")).toBe(crusher(b.might));
    expect([b.might, b.shell], "the moult first, and the Plate stays on").toEqual([wears / per, plate - wears]);
    const draws = at("slab chin cut");
    expect(draws.took("slab")).toBe(cut(0));
    expect(draws.hand.length, "what Take It on the Chin drew").toBe(3);
    expect(draws.hand).toContain("cut");
  }],

  // ---- twice -----------------------------------------------------------------------------------------------------------------
  "hits-or-happens": ["no", () => {
    const { headbutt: n } = N, nut = (before = "", relics: readonly string[] = []) => { const t = at(`stand rope after nut`, { relics }).go(before); return [t.took("nut"), t.foe().statuses.exposed, t.on.exposed]; }, [once] = nut();
    expect(nut()).toEqual([once, n, n]);
    expect([nut("", ["trap"]), nut("after")]).toEqual([[2 * once!, n, n], [2 * once!, 2 * n, 2 * n]]);
    expect(nut("moult rope").slice(1)).toEqual([n, n]);
    expect(["trap", "sledge"].map((relic) => at("grip", { relics: [relic] }).go("grip").view.held.length)).toEqual([1, 2]);
  }],
  "arm-twice": ["yes", () => {
    const once = at("arm"), dealt = once.took("arm");
    expect(once.view.limbs).toBe(limbs - 1);
    const t = at("after arm").go("after");
    expect(t.view.limbs).toBe(limbs - 1);
    expect(t.took("arm")).toBe(2 * dealt);
    expect(t.view.limbs).toBe(limbs - 3);
    const short = at("arm after arm").go("arm after");
    expect(short.view.limbs).toBe(2);
    expect([short.took("arm"), short.view.limbs]).toEqual([2 * dealt, 1]);
    const trap = at("arm", { relics: ["trap"] });
    expect([trap.took("arm"), trap.view.limbs]).toEqual([2 * dealt, limbs - 1]);
  }],
  "milk-waits": ["yes", () => {
    const t = at("milk cut cut").go("milk moult end end").finds("cut");
    expect(t.took("cut")).toBe(2 * cut(t.might));
    expect(t.finds("cut").took("cut")).toBe(cut(t.might));
  }],
  "pepper-stays-in-play": ["fact", () => {
    for (const [id, [first, then]] of Object.entries(IN_PLAY)) {
      const hurt = (jar: string): number => at(`${id} plate arm`, { room: id === "isthat" ? "hits" : "still", jars: ["pepper"] }).go(`${jar} ${first}`).took(then);
      // The Plate or the arm that is played after it is the card the pepper is for, and a Plate that happens twice sets off what waits for one.
      expect(hurt("jar:pepper"), id).toBe((id === "rivets" || id === "holding" ? 2 : 1) * hurt(""));
    }
    // It is kept for the Cut.
    for (const before of ["jar:pepper spall", "jar:pepper"]) expect(at("spall cut", { jars: ["pepper"] }).go(before).took("cut")).toBe(2 * cut(0));
  }],

  // ---- cards that moult ------------------------------------------------------------------------------------------------------
  "burst-no-might": ["no", () => {
    for (const might of [0, 9]) {
      const t = at("spall", { might, room: "still_still" }).go("spall"), second = t.foe(2).hp;
      expect([t.took("moult"), second - t.foe(2).hp]).toEqual([N.burst, N.burst]);
    }
    const hurts = Object.values(game.content.cards).filter((c) => c.type === "habit" && opsOf(c.id).some((o) => o.op === "damage" || (o.op === "mech" && HURTS.includes(o.ev as Does))));
    expect(hurts.map((c) => c.id as string).sort(), "each of them is played here").toEqual(Object.keys(IN_PLAY).sort());
    for (const c of hurts) for (const [side, up] of ["", "+"].entries()) {
      const [first, then] = IN_PLAY[c.id]!, does = (might: number): number => at(`${c.id}${up} plate arm`, { room: c.id === "isthat" ? "hits" : "still", might }).go(first).took(then), says = ((c as { readonly mech?: Record<string, unknown> }).mech![MOULT] as CardData & { readonly says: readonly string[] }).says[side]!;
      expect(does(6) > does(0), says).toBe(says.includes("Might adds to it"));
    }
  }],
  "half-is-no-moult": ["no", () => {
    const t = at("spall eyes arm first half").go("spall eyes arm first"), half = Math.floor(wears / 2);
    expect(t.took("half")).toBe(0);
    expect({ shell: t.shell, might: t.might, cast: t.view.cast, limbs: t.view.limbs, back: t.hand.includes("first"), can: able(t.state, "moult") }).toEqual({ shell: wears - half, might: Math.floor(half / per), cast: 0, limbs: limbs - 1, back: false, can: true });
    expect(t.took("moult")).toBe(N.burst);
    expect({ cast: t.view.cast, limbs: t.view.limbs, back: t.hand.includes("first"), shell: t.shell > 0 }).toEqual({ cast: wears - half, limbs, back: true, shell: true });
  }],
  "halfway-next-turn": ["fact", () => {
    const t = at("halfway swing", { room: "hits" }).go("halfway");
    expect([t.view.moultsNow, t.shell]).toEqual([0, wears]);
    t.go("end");
    expect([t.view.moultsNow, t.shell]).toEqual([1, 0]);
    const once = at("swing", { might: t.might }).took("swing");
    expect(t.finds("swing").took("swing")).toBe(2 * once);
    expect(able(t.finds("plate").go("plate").state, "moult")).toBe(true);
    expect(t.go("moult").view.moultsNow).toBe(2);
    expect(able(t.finds("plate").go("plate").state, "moult"), "one of her own and no more").toBe(false);
    const trap = at("cut halfway cut", { relics: ["trap"], room: "hits" });
    expect(trap.took("cut")).toBe(2 * cut(0));
    expect(trap.go("halfway end").finds("cut").took("cut")).toBe(cut(trap.might));
    expect(trap.go("end").finds("cut").took("cut")).toBe(2 * cut(trap.might));
  }],
  "lot-counts": ["fact", () => {
    // By a moult, by half of it, by Pick at It, by a foe's hit, and by When You've Finished after that hit.
    const lot = (script: string, room = "still"): number => { const t = at("half pick halfway lot", { room }).go(script).finds("lot"); return t.took("lot") - t.might; }, half = Math.floor(wears / 2);
    expect([lot("moult"), lot("half"), lot("half pick"), lot("half end", "hits"), lot("halfway end", "hits")]).toEqual([wears, half, half, half, wears]);
  }],
  "cant-and-eyes": ["no", () => {
    const t = at("cant eyes plate", { relics: ["stone"] }).go("cant eyes moult"), bare = at("eyes").go("eyes moult").shell;
    expect(t.view.moultsNow).toBe(1);
    expect(t.shell, "the relic's Shell stays on as well").toBeGreaterThan(bare);
    expect(at("cant eyes").go("cant eyes moult").shell).toBe(bare);
    expect(at("cant plate").go("cant plate")).toMatchObject({ shell: 0 });
    expect(t.go("plate").view.moultsNow).toBe(2);
  }],
  "set-second": ["fact", () => {
    const most = (t: Play): number | undefined => t.view.most?.n, t = at("set").go("set"), first = most(t), late = most(t.go("end end"));
    expect([first, late, most(new Play(holding(t.state, "set")).go("set"))]).toEqual([N.most, N.most + 2, N.most]);
  }],
  "tomorrow-deadly": ["yes", () => {
    const given = { room: "early", shell: 0, hp: 5 }, put = (): Play => at("tomorrow half", given).go("tomorrow end");
    expect([at("", given).go("end").dead, put().dead, put().hp, put().go("end").dead]).toEqual([true, false, 5, true]);
    const saved = put().finds("plate").go("plate moult end");
    expect([saved.dead, saved.hp]).toEqual([false, 5]);
    const won = put().finds("cut").weak().go("cut");
    expect([won.state.screen.screen, won.hp >= 5]).toEqual(["reward", true]);
    const half = put().finds("plate").go("plate").finds("plate").go("plate").finds("half").go("half");
    expect([half.view.due, half.go("end").dead]).toEqual([N.over.blow, true]);
  }],
  "miss-new-shell": ["yes", () => {
    const t = at("miss split plate").go("miss moult");
    expect(t.hand).toEqual(["split", "plate"]);
    expect(t.go("plate split").hand).toHaveLength(N.drawn);
    expect(at("miss climb").go("miss moult climb").hand).toHaveLength(N.drawn);
  }],

  // ---- Shell ------------------------------------------------------------------------------------------------------------------
  "rivet-no-double": ["no", () => {
    const t = at("rivet").go("rivet"), each = Math.floor(wears / per);
    expect(t.go("end").might).toBe(each);
    expect([t.shell, t.view.old]).toEqual([wears, wears]);
    expect(t.go("end").might).toBe(2 * each);
    expect(at("").go("end").view.moult.might, "a moult counts it double").toBe(2 * each);
  }],
  "isthat-on-a-miss": ["yes", () => {
    const met = (hand: string, script: string, shell = wears): Play => at(`isthat ${hand}`, { room: "hits", shell }).go(`isthat ${script}`), back = met("", "").took("end");
    expect([back > 0, met("", "", 0).took("end")]).toEqual([true, 0]);
    for (const does of ["slip", "stand"]) { const t = met(does, `moult ${does}`), { might } = t; expect(t.took("end")).toBe(back + might); }
    expect(at("elbow slip", { room: "hits", shell: 0 }).go("slip elbow end").foe().statuses.exposed, "Point of the Elbow, at a miss").toBeGreaterThan(0);
  }],

  // ---- old shells ---------------------------------------------------------------------------------------------------------------
  "stand-how-long": ["fact", () => {
    const t = at("stand").go("moult stand end end end"), whole = { hp: wears, of: wears };
    expect(t.view.stand).toEqual(whole);
    t.finds("plate").go("plate moult");
    expect([t.view.stand, t.view.cast > 0]).toEqual([whole, true]);
    expect(at("stand eat").go("moult stand eat").view.stand).toBeNull();
    expect(at("stand", { room: "hits" }).go("moult stand end").view.stand).toEqual({ hp: wears - BLOW, of: wears });
    expect(at("stand", { room: "hard" }).go("moult stand end").view.stand).toBeNull();
  }],

  // ---- limbs ----------------------------------------------------------------------------------------------------------------------
  "holding-after-moult": ["no", () => {
    const t = at("holding arm", { room: "still_still" }).go("holding arm"), bite = t.took("end");
    expect(bite).toBeGreaterThan(0);
    expect(t.go("moult").view.limbs).toBe(limbs);
    expect([t.took("end"), t.took("end")]).toEqual([bite, bite]);
    t.foe().hp = 1;
    expect(t.go("end").enc.enemies).toHaveLength(1);
    expect(t.took("end")).toBe(0);
  }],
  "five-limbs-draw": ["yes", () => {
    for (const [card, more] of [["twogrew", 1], ["twogrew+", 2]] as const) {
      const t = at(card).go("twogrew moult");
      expect(t.view.limbs).toBe(limbs + more);
      expect([t.go("end").hand.length, t.go("end").hand.length]).toEqual([DRAW + more, DRAW + more]);
    }
    expect(at("").go("moult end").hand).toHaveLength(DRAW);
  }],
  "better-and-shell": ["no", () => {
    const t = at("better", { room: "hits" }).go("better");
    expect([t.lost("end").health, t.view.limbs, t.shell]).toEqual([0, limbs, wears - BLOW]);
    expect([t.lost("end").health, t.view.limbs], "it is over with the turn").toEqual([2 * BLOW - wears, limbs]);
    const thin = at("better", { room: "hits", shell: BLOW - 1 }).go("better");
    expect([thin.lost("end").health, thin.view.limbs]).toEqual([0, limbs - 1]);
    const three = at("better", { room: "thrice", shell: FLICK }).go("better");
    expect([three.lost("end").health, three.view.limbs], "the second took the limb, the third her health").toEqual([FLICK, limbs - 1]);
  }],

  // ---- hits that miss --------------------------------------------------------------------------------------------------------------
  "slip-three-hits": ["no", () => {
    expect(at("", { room: "thrice", shell: 0 }).lost("end").health).toBe(3 * FLICK);
    const t = at("slip", { room: "thrice", shell: 0 }).go("slip");
    expect([t.lost("end").health, t.view.slip]).toEqual([2 * FLICK, 0]);
    const nobody = at("holdit", { room: "thrice" }).go("holdit");
    expect(nobody.lost("end").health, "Nobody In There, too").toBe(2 * FLICK);
  }],
  "slip-unused": ["yes", () => {
    const t = at("slip plate", { room: "late", shell: 0 }).go("slip plate"), { shell } = t;
    expect(t.go("end end").view.slip).toBe(1);
    expect([t.lost("end").health, t.shell, t.view.slip]).toEqual([0, shell, 0]);
    expect(at("plate", { room: "late", shell: 0 }).go("plate end end end").shell).toBe(0);
  }],

  // ---- relics --------------------------------------------------------------------------------------------------------------------------
  "sledge-goes-by-print": ["yes", () => {
    const dear = at("crusher cut", { relics: ["sledge"] });
    expect(dear.took("crusher")).toBe(2 * crusher(0));
    expect(dear.energy).toBe(9 - 3);
    expect(dear.took("cut")).toBe(cut(0));
    const free = at("crusher", { relics: ["sledge", "oil"] }).go("moult").with(0);
    expect(free.took("crusher")).toBe(2 * crusher(free.might));
  }],
  "gaff-paid-in-shell": ["yes", () => {
    const deals = (energy: number, relics: readonly string[] = [], first = "pay cut"): number => at(`${first} crusher`, { relics: ["gaff", ...relics] }).go(first).with(energy).took("crusher");
    expect([deals(0), deals(1), deals(2), deals(0, ["nippers"], "cut")]).toEqual([crusher(0) + N.hook, crusher(0), crusher(0), crusher(0) + N.hook]);
  }],
};
