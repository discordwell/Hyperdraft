// Proofs of wiki/questions.ts: fights with each foe's own rules, a run's own stops for what lies between two fights, and the page's own
// session for Undo.

import { expect } from "vitest";
import type { GameState, RunState } from "../../../../packages/core/src/index.ts";
import { legalActions, observe, relicPool } from "../../../../packages/core/src/index.ts";
import { EVENTS } from "../../content/events.ts";
import { GRUB_BITES } from "../../mechanics/beasts.ts";
import { TUNING } from "../../mechanics/moult.ts";
import { FOR_FIGHTS } from "../../wiki/questions.ts";
import { N, blowsOf as blows, ruleOf as rule } from "../../wiki/reads.ts";
import type { Proofs } from "../wiki.test.ts";
import { able, can, cardOf, costs, deck, does, enc, end, fight, foe, foes, game, go, hand, her, holding, inFight, jar, mark, might, moult, page, pile, play, shell, shows, sum, until, view, wears } from "../helpers/fight.ts";
import { back, chose, depths, first, into, meets, onPage, onward, run, stops, to, win } from "../helpers/run.ts";

const { economy: eco, tuning } = game.content;
const takesOut = (s: GameState): readonly string[] => legalActions(game, s).flatMap(({ action: a }) => (a.t === "removeCard" ? [cardOf(s, a.card)] : []));

export const PROOFS: Proofs = {
  // ---- any fight ------------------------------------------------------------------------------------------------------
  "winds-and-moult": ["yes", () => {
    const s = fight("a1_watchman", "", { shell: 20 }), [charge] = blows("watchman", "charge"), [lunge] = blows("watchman", "lunge");
    expect([shows(s, "watchman"), costs(wears(s, 0)), costs(moult(s))]).toEqual(["wings", 0, lunge]);
    for (const next of [end(s), end(moult(s))]) expect([shows(next, "watchman"), costs(wears(next, 0))]).toEqual(["charge", charge]);
  }],
  "jar-is-no-card": ["no", () => {
    const splitter = until(fight("a2_thumb", "", { jars: ["spirit"] }), "thumb_splitter", "blow", 60), arm = (s: GameState): string | null => shows(s, "thumb_splitter");
    expect([arm(splitter), arm(jar(splitter, "spirit")), arm(moult(splitter)), arm(play(splitter, "cut"))]).toEqual(["blow", "blow", "blow", null]);
    const taster = fight("a3_table", "plate plate", { jars: ["spirit"], shell: 20 }), drunk = moult(jar(taster, "spirit")), eaten = play(drunk, "plate");
    expect([enc(jar(taster, "spirit")).player.energy > enc(taster).player.energy, might(drunk) > 0]).toEqual([true, true]);
    expect([shell(eaten), shell(play(eaten, "plate")) > 0]).toEqual([0, true]);
    const watch = fight("a2_deathwatch", "plate", { jars: ["spirit"], shell: 20 }), count = (s: GameState): number | undefined => mark(s, "death_watch", "count"), { first } = rule("death_watch", "knocks");
    expect([count(watch), count(jar(watch, "spirit")), count(moult(watch)), count(play(watch, "plate"))]).toEqual([first, first, first - 1, first - 1]);
    const stool = fight("a1_watchman", "stool plate", { jars: ["spirit"], shell: 20 }), deals = (s: GameState): number => foe(s, "watchman").hp - foe(play(s, "stool"), "watchman").hp, after = moult(jar(stool, "spirit"));
    expect([deals(after), deals(play(stool, "plate"))]).toEqual([2 * (N.stool + might(after)), N.stool]);
    const heap = fight("a1_heap", "", { jars: ["lime"] }), left = (s: GameState): number | undefined => mark(s, "corpse_carrier", "bodiesLeft"), { n } = rule("corpse_carrier", "bodies");
    expect([left(heap), left(jar(heap, "lime"))]).toEqual([n, n - 1]);
  }],
  "nobody-dead-yet": ["fact", () => {
    const alone = fight("a1_watchman", "cut", { might: 900 }), { maxHp } = foe(alone, "watchman"), won = play(alone, "cut", "watchman");
    expect([inFight(won), maxHp > 45]).toEqual([false, true]);
    const stands = (s: GameState): number | undefined => her(play(holding(meets(s, "a1_heap"), "drag"), "drag")).stand?.hp;
    expect([stands(won), stands(fight("a1_heap"))]).toEqual([Math.floor(maxHp / 5), 9]);
  }],
  "who-waits": ["no", () => {
    for (const n of [3, 11, 20]) {
      const s = run("hard", n), told = observe(game, s).run.map!.stops, fights = told.filter((x) => x.kind === "fight" || x.kind === "hard");
      expect(fights.length).toBeGreaterThan(5);
      expect(fights.filter((x) => x.name !== undefined)).toEqual([]);
      expect(told.find((x) => x.kind === "last")!.name).toEqual(expect.any(String));
      const at = does(s, (l) => l.key.startsWith("travel:")), here = at.run.map!.at!;
      expect(observe(game, at).run.map!.stops.find((x) => x.id === here)!.name).toBe(game.content.cases[enc(at).caseId]!.name);
    }
  }],
  "next-act": ["fact", () => {
    for (const on of ["regular", "hard"] as const) {
      const s = to(run(on), "last");
      Object.assign(s.run, { hp: 20, favors: ["slime"], relics: [...s.run.relics, "steel"] });
      const after = onward(win(s)), heals = Math.floor(((s.run.maxHp - 20) * eco.bossHealMissing[on]) / 10000);
      expect([after.run.act, after.run.hp, after.run.relics, deck(after)]).toEqual([2, 20 + heals, s.run.relics, deck(s)]);
      expect(after.run.favors).toEqual(expect.arrayContaining(["slime"]));
      expect(after.run.gold).toBeGreaterThan(s.run.gold);
    }
  }],
  "undo-far": ["fact", async () => {
    const start = run("regular"), s = await onPage(start), seen = JSON.stringify(s.obs());
    depths(s, "travel:");
    let steps = 1;
    for (; steps < 200 && s.obs().screen.view === "encounter"; steps++) depths(s, s.legal().some((l) => l.key.startsWith("play:")) ? "play:" : "endTurn");
    expect(s.obs().screen.view).toBe("reward");
    depths(s, "skipCard", "travel:");
    expect([back(s), JSON.stringify(s.obs()) === seen]).toEqual([steps + 2, true]);
    for (const [hard, reach] of [[false, 1], [true, 0]] as const) {
      const dies = await onPage(fight("a1_antlion", "", { hard, hp: 1 }));
      expect([depths(dies, "endTurn"), dies.obs().screen.view]).toEqual([[reach], "over"]);
    }
    const boss = holding(first((n) => to(run("regular", n), "last"), (s) => foes(s, "stag").length > 0), "cut cut");
    foe(boss, "stag").hp = 2 * (foe(boss, "stag").hp - foe(play(boss, "cut"), "stag").hp);
    // It has thrown her once: before that it does not fall.
    her(boss).beasts.foes[foe(boss, "stag").uid]!.made = { throws: 1 };
    const beaten = await onPage(boss);
    expect([depths(beaten, "play:", "play:"), beaten.obs().screen.view]).toEqual([[1, 0], "reward"]);
  }],
  "undo-hard": ["fact", async () => {
    const at = (hard: boolean): GameState => fight("a1_antlion", "cut comeon", { hard, shell: 5 }), key = (card: string): string => legalActions(game, at(true)).find(({ action: a }) => a.t === "play" && cardOf(at(true), a.card) === card)!.key;
    const after = async (hard: boolean): Promise<number[][]> => [depths(await onPage(at(hard)), key("cut")), depths(await onPage(at(hard)), key("comeon")), depths(await onPage(at(hard)), key("cut"), "endTurn"), depths(await onPage(run(hard ? "hard" : "regular")), "travel:")];
    expect(await after(true)).toEqual([[1], [0], [1, 0], [0]]);
    expect(await after(false)).toEqual([[1], [1], [1, 2], [1]]);
  }],

  // ---- the wood -------------------------------------------------------------------------------------------------------
  "sexton-dies-digging": ["no", () => {
    const s = play(fight("a1_sextons", "cut cut", { might: 99 }), "cut", "sexton"), at = "sexton_hen", two = holding(end(s), "cut"), grubs = (x: GameState): number => foes(x, "grub").length, { count } = rule("sexton", "buries");
    expect([shows(s, at), grubs(two), grubs(end(two))]).toEqual(["buries", 0, count]);
    for (const x of [s, two]) expect(inFight(play(x, "cut", at))).toBe(false);
    const later = end(moult(wears(two, 10)));
    expect([grubs(later), grubs(end(later))]).toEqual([0, count]);
  }],
  "squire-and-standing": ["yes", () => {
    const s = moult(fight("a1_seam", "stand", { shell: 60 })), lies = end(s);
    expect([her(s).cast, her(lies).cast, foe(lies, "squire").block]).toEqual([60, 0, 60]);
    let up = play(s, "stand");
    for (let turn = 1, left = 60; turn <= 3; turn++) {
      up = end(up);
      const now = her(up).stand!.hp;
      expect([now < left, foe(up, "squire").block]).toEqual([true, 0]);
      left = now;
    }
  }],
  "annis-and-moult": ["fact", () => {
    const { soft } = rule("annis", "either");
    for (const [inShell, bare] of Object.entries(soft)) {
      const s = holding(until(fight("a1_annis"), "annis", inShell, 20), "plate"), shed = moult(s), clad = play(shed, "plate");
      expect([s, shed, clad].map((x) => shows(x, "annis"))).toEqual([inShell, bare, inShell]);
      for (const x of [shed, clad]) expect(costs(x) > 0, shows(x, "annis")!).toBe(sum(blows("annis", shows(x, "annis")!)) > shell(x));
    }
    expect(shows(moult(fight("a1_watchman", "", { shell: 20 })), "watchman")).toBe("lunge");
  }],
  "kill-before-the-door": ["no", () => {
    const s = fight("a1_wallfish", "crusher crusher crusher", { might: 200 }), at = "wallfish", shut = play(s, "crusher"), open = play(shut, "crusher");
    expect(foe(shut, at)).toMatchObject({ hp: Math.floor(foe(s, at).maxHp / 2), block: rule(at, "lid").shell });
    expect(foe(open, at)).toMatchObject({ hp: foe(shut, at).hp, block: 0 });
    expect([shows(shut, at), shows(open, at), inFight(play(open, "crusher"))]).toEqual(["shut", "rolls", false]);
  }],
  "vinegar-and-lid": ["yes", () => {
    const at = "wallfish", shut = wears(play(fight("a1_wallfish", "crusher cut", { might: 200, jars: ["vinegar"] }), "crusher"), 0, 0), open = jar(shut, "vinegar", at), hp = foe(shut, at).hp;
    expect([shut, open].map((s) => [foe(s, at).block, shows(s, at), costs(s), foe(play(s, "cut"), at).hp < hp, shows(end(s), at)])).toEqual([
      [rule(at, "lid").shell, "shut", sum(blows(at, "shut")), false, "shut"], [0, "rolls", sum(blows(at, "rolls")), true, "rasps"],
    ]);
  }],
  "carried-off": ["fact", () => {
    const s = fight("a1_hornet"), [stopped, past] = blows("hornet", "carries") as [number, number];
    her(s).lost = TUNING.limbs - 1;
    const now = until(s, "hornet", "carries", 20), free = moult(now);
    expect([costs(wears(now, 0)), costs(now)]).toEqual([stopped + past, past]);
    expect(her(free).lost).toBe(0);
    expect(shows(free, "hornet")).not.toBe("carries");
  }],
  "leaking-and-legs": ["no", () => {
    const s = fight("a1_forty", "cut", { jars: ["lime"], shell: 60 }), at = "forty_legs", legs = (x: GameState): number => mark(x, at, "pairsLeft")!, { n } = rule(at, "pairs");
    foe(s, at).statuses.bleeding = 5;
    expect([foe(s, at).hp - foe(end(s), at).hp, legs(s), legs(end(s))]).toEqual([5, n, n]);
    expect([legs(play(s, "cut")), legs(jar(s, "lime"))]).toEqual([n - 1, n - 1]);
  }],

  // ---- Hasp -----------------------------------------------------------------------------------------------------------
  "grub-for-good": ["no", () => {
    const bitten = (s: GameState): readonly [GameState, number] => { const on = wears(s, 400), next = end(on); return [next, on.run.hp - next.run.hp]; }, has = (s: GameState): boolean => hand(s).includes("grub_in");
    let [s, bite] = bitten(until(fight("a2_drill"), "sabre_wasp", "drill", 60));
    const drawn = s;
    expect([has(s), bite]).toEqual([true, GRUB_BITES]);
    for (let k = 0; k === 0 || (k < 8 && !has(s)); k++) [s, bite] = bitten(s);
    expect([has(s), bite % GRUB_BITES, bite > 0]).toEqual([true, 0, true]);
    const out = moult(wears(drawn, 10));
    expect([has(out), pile(out, "exhausted")]).toEqual([false, ["grub_in"]]);
    expect([deck(drawn).includes("grub_in"), deck(win(drawn)).includes("grub_in")]).toEqual([true, false]);
  }],
  "glue-stays": ["no", () => {
    const spat = holding(until(fight("a2_tank"), "spitter", "spit", 60), "cut cut cut"), uids = enc(spat).piles.hand.map((h) => h.uid), stuck = wears(end(spat), 10), later = wears(end(stuck), 10);
    const playable = (s: GameState): number => uids.filter((uid) => can(s, ({ action: a }) => a.t === "play" && a.card === uid)).length;
    for (const s of [stuck, later]) expect([view(s).beasts.glued, playable(s), hand(s).length, uids.every((uid) => enc(s).piles.hand.some((h) => h.uid === uid))]).toEqual([uids, 0, tuning.draw, true]);
    expect([view(moult(stuck)).beasts.glued, playable(moult(stuck))]).toEqual([[], 3]);
  }],
  "last-headless": ["no", () => {
    const s = fight("a2_cavity", "cut cut cut", { might: 200 }), last = wears(play(play(s, "cut", "earwig"), "cut", "blackbeetle"), 0), kick = blows("blackbeetle", "kicks")[0]!;
    expect([shows(last, "blackbeetle"), page(last).incoming.total, can(last, ({ action: a }) => a.t === "play")]).toEqual(["kicks", kick, false]);
    const over = end(last);
    expect([over.screen.screen, last.run.hp - over.run.hp]).toEqual(["reward", kick - Math.min(kick, eco.healAfterCase.regular)]);
  }],
  "earwig-smells": ["no", () => {
    const s = fight("a2_cavity", "cut", { shell: 20 });
    enc(s).enemies.splice(1);
    const shed = moult(s);
    expect([costs(s), shows(shed, "earwig"), costs(shed), shows(end(shed), "earwig")]).toEqual([0, "lunge", blows("earwig", "lunge")[0], "cleans"]);
    expect(shows(end(play(s, "cut")), "earwig")).toBe("nips");
  }],
  "arm-comes-once": ["no", () => {
    const at = "thumb_splitter", s = holding(until(fight("a2_thumb"), at, "blow"), "cut"), down = play(s, "cut"), falls = sum(blows(at, "blow"));
    expect([s.run.hp - down.run.hp, shows(down, at), costs(down), costs(s)]).toEqual([falls, null, 0, falls]);
  }],
  "queue-two-at-once": ["fact", () => {
    const { suits } = rule("queue_1", "queues"), whole = enc(fight("a2_queue")).enemies.map((e) => e.hp);
    const hurt = (hp: readonly number[]) => enc(play(fight("a2_queue", "swing", { might: 10, foes: hp }), "swing")).enemies.map((e) => [e.enemy as string, e.maxHp - e.hp]);
    const moved = suits.slice(0, 3).map((suit) => [suit, 15]);
    expect([hurt([5, 5, 5, 5]), hurt([whole[0]!, whole[1]!, 5, 5])]).toEqual([moved, moved]);
  }],
  "ceiling-kills": ["no", () => {
    const { first, at, falls, more } = rule("death_watch", "knocks"), id = "death_watch", cut = ((x) => foe(x, id).hp - foe(play(x, "cut"), id).hp)(fight("a2_deathwatch", "cut"));
    /** One Cut short of it, with no Shell on. */
    const ready = (s: GameState, due: number): GameState => { for (let n = 1; n < due; n++) s = play(holding(s, "cut"), "cut"); return holding(wears(s, 0), "cut"); };
    const knock = (s: GameState): readonly number[] => { const after = play(s, "cut"); return [mark(s, id, "count")!, s.run.hp - after.run.hp, foe(s, id).hp - foe(after, id).hp]; };
    const once = ready(fight("a2_deathwatch"), first), twice = ready(play(once, "cut"), at), next = falls + more;
    expect([knock(once), knock(twice)]).toEqual([[1, falls, cut + falls], [1, next, cut + next]]);
    const low = structuredClone(once);
    foe(low, id).hp = cut + falls;
    expect(play(low, "cut").screen.screen).toBe("reward");
    low.run.hp = falls;
    expect(play(low, "cut").screen).toMatchObject({ screen: "over", result: "lost" });
  }],
  "counted-after-moult": ["yes", () => {
    const s = fight("a2_nine", "cut cut cut", { shell: 20 }), at = "number_nine", { each } = rule(at, "door"), three = play(play(play(s, "cut"), "cut"), "cut"), hits = blows(at, "comes");
    expect([costs(moult(s)), costs(moult(three))]).toEqual([sum(blows(at, "lunge")), sum(blows(at, "lunge"))]);
    for (const [x, n] of [[moult(s), 0], [moult(three), 3], [three, 3]] as const) {
      const next = wears(end(x), 0);
      expect([shows(next, at), costs(next)]).toEqual(["comes", sum(hits.map((h) => h + n * each))]);
    }
  }],
  "robbed-cards-back": ["yes", () => {
    const s = fight("a2_robber", "plate cut"), took = end(play(play(s, "cut"), "plate")), more = end(play(took, "cut")), all = (x: GameState): number => hand(x).length + pile(x, "discard").length + pile(x, "unseen").length;
    expect([mark(took, "robber", "took"), [...hand(took), ...pile(took, "discard"), ...pile(took, "unseen")].includes("plate"), all(took)]).toEqual([1, false, all(s) - 1]);
    expect([mark(more, "robber", "took")! > 1, all(more) < all(took)]).toEqual([true, true]);
    expect(deck(win(more))).toEqual(deck(s));
  }],
  "measured-first": ["fact", () => {
    const s = end(fight("a2_upholsterer", "", { shell: 30 })), at = "upholsterer", n = mark(s, at, "named")!, blow = sum(blows(at, shows(s, at)!));
    expect(n).toBeGreaterThan(6);
    for (const off of [0, 6, -6]) expect(costs(wears(s, n + off)), `${off}`).toBe(Math.abs(off) + Math.max(0, blow - (n + off)));
  }],
  "porter-relics": ["yes", () => {
    const relics = ["wedge", "stone", "steel", "bud"], s = fight("a2_porter", "cut", { relics, might: 60 }), on = (x: GameState): readonly string[] => view(x).beasts.carried!.relics;
    const one = does(play(s, "cut"), (l) => l.key === "mech:moult:back:steel"), over = win(one), next = meets(over, "a2_men");
    expect([on(s), on(one), over.run.relics]).toEqual([relics, ["wedge", "stone", "bud"], relics]);
    expect([view(s).limbs, view(next).limbs, hand(next).length]).toEqual([TUNING.limbs, TUNING.limbs + 1, tuning.draw + 1]);
  }],

  // ---- the King -------------------------------------------------------------------------------------------------------
  "sewn-and-moult": ["yes", () => {
    const s = fight("a3_stall", "", { shell: 20 });
    // The two Gentlemen beside him would drink of the Might.
    enc(s).enemies.splice(1);
    const sewn = wears(end(s), 25, 0), free = moult(sewn), later = wears(end(wears(free, 25)), 25, 0), gave = might(free);
    expect([gave >= 5, sewn.run.hp - free.run.hp, view(sewn).beasts.sewn, view(free).beasts.sewn]).toEqual([true, gave, true, false]);
    expect([view(later).beasts.sewn, later.run.hp - moult(later).run.hp]).toEqual([false, 0]);
    const weak = structuredClone(sewn);
    weak.run.hp = gave;
    expect(moult(weak).screen).toMatchObject({ screen: "over", result: "lost" });
  }],
  "eaten-card": ["yes", () => {
    const s = holding(fight("a3_table"), "plate cut"), ate = play(s, "plate");
    expect([shell(ate), enc(s).player.energy - enc(ate).player.energy, pile(ate, "discard")]).toEqual([0, 1, ["plate"]]);
    let later = ate;
    for (let k = 0; k < 8 && !hand(later).includes("plate"); k++) later = end(wears(later, 200));
    const fed = play(wears(later, 0), "cut");
    expect(shell(play(fed, "plate"))).toBeGreaterThan(0);
  }],
  "only-the-sac": ["yes", () => {
    const s = fight("a3_aubrey", "cut cut", { might: 400 }), sac = play(s, "cut", "sac"), both = play(play(s, "cut", "sir_aubrey"), "cut", "sac"), { min, max } = eco.gold.elite as { readonly min: number; readonly max: number };
    const pays = (x: GameState): readonly unknown[] => { if (x.screen.screen !== "reward") throw new Error(x.screen.screen); return [...x.screen.queue, ...(x.screen.later ?? [])].map((q) => q.choice); };
    expect(pays(sac)).toEqual(pays(both));
    expect(pays(sac)).toEqual(expect.arrayContaining(["eliteRelic", "card"]));
    expect([sac.run.lastEncounter!.result, sac.run.gold - s.run.gold >= min, sac.run.gold - s.run.gold <= max]).toEqual(["victory", true, true]);
  }],
  "dowager-sizes": ["fact", () => {
    let s = fight("a3_dowager");
    const had: number[] = [], sizes = ["dowager_1", "dowager_2", "dowager_3"];
    for (const [i, size] of sizes.entries()) {
      const { hp, maxHp } = foe(s, size);
      expect(hp).toBe(maxHp);
      had.push(maxHp);
      // In the turn in which it steps out no hit takes it below a quarter, nor the last one before it has struck.
      for (let turn = 0; turn < i; turn++) s = end(wears(s, 200));
      s = holding(wears(s, 200, 900), "cut");
      foe(s, size).block = 0;
      s = play(s, "cut", size);
    }
    expect([had[0]! < had[1]! && had[1]! < had[2]!, s.screen.screen]).toEqual([true, "reward"]);
  }],

  // ---- relics ---------------------------------------------------------------------------------------------------------
  "cord-from-now": ["no", () => {
    const more = (id: string, relics: readonly string[]): number => {
      const next = end(wears(meets(win(fight(id, "", { relics })), "a1_antlion"), 60));
      const gives = (on: readonly string[]): number => { const x = wears(next, shell(next)); x.run.relics = [...on] as never; return might(moult(x)) - might(x); };
      expect(shell(next)).toBeGreaterThan(20);
      return gives(["cord"]) - gives([]);
    };
    expect([more("a1_slater", []), more("a1_watchman", ["cord"]), more("a1_stag", ["cord"]), more("a1_slater", ["cord"])]).toEqual([0, 0, 0, 2]);
  }],

  // ---- the road -------------------------------------------------------------------------------------------------------
  "relic-left-behind": ["yes", () => {
    const s = to(run("regular"), "chest"), three = legalActions(game, s).flatMap(({ action: a }) => (a.t === "takeRelic" ? [a.relic] : []));
    const given = (x: GameState): readonly boolean[] => { const all = relicPool(game, x.run, ["common", "uncommon", "rare", "fence"]); return three.map((r) => all.includes(r)); };
    const took = does(s, (l) => l.key === `takeRelic:${three[0]}`), after = onward(win(to(took, "last")));
    expect([three.length, given(s), given(took), after.run.act, given(after)]).toEqual([3, [true, true, true], [false, false, false], 2, [false, true, true]]);
  }],
  "limb-for-good": ["yes", () => {
    let s = chose("scales", 1);
    for (const id of ["a1_watchman", "a1_slater"]) {
      s = meets(s, id);
      const whole = end(moult(s));
      expect([her(s).lost, hand(s).length, her(whole).lost, hand(whole).length]).toEqual([1, tuning.draw - 1, 0, tuning.draw]);
      s = win(whole);
    }
  }],
  "next-fights": ["yes", () => {
    const { choices } = EVENTS.find((x) => x.id === "weight")!, i = choices.findIndex((c) => c.gets.some((g) => "stands" in g)), gives = choices[i]!.gets.flatMap((g) => ("stands" in g ? [g] : []))[0]!;
    expect(gives.lasts).toBe(FOR_FIGHTS);
    const had: (number | null)[] = [], stood = (s: GameState): GameState => { had.push(her(s).stand?.hp ?? null); return win(s); };
    let s = stood(meets(chose("weight", i), "a1_watchman"));
    s = onward(stood(meets(s, "a1_slater")));
    s = onward(stood(to(s, "last")));
    expect(s.run.act).toBe(2);
    s = stood(does(s, (l) => l.key.startsWith("travel:")));
    stood(meets(s, "a2_men"));
    expect(had).toEqual([gives.stands, gives.stands, gives.stands, gives.stands, null]);
  }],
  "one-card-a-shop": ["no", () => {
    let s = first((n) => run("hard", n), (x) => stops(x, "shop").length >= 3);
    const prices: number[] = [], three = stops(s, "shop").slice(0, 3);
    for (const stop of three) {
      s = into(s, stop);
      if (s.screen.screen !== "fence") throw new Error("no shop");
      prices.push(s.screen.stock.removalPrice);
      const less = does(s, ({ action: a }) => a.t === "removeCard");
      expect([takesOut(s).length > 1, less.run.gold > 100, takesOut(less)]).toEqual([true, true, []]);
      s = does(less, (l) => l.key === "leaveFence");
    }
    expect(prices).toEqual([0, 1, 2].map((n) => eco.removal.base + n * eco.removal.step));
  }],
  "undo-shop": ["yes", async () => {
    for (const on of ["hard", "regular"] as const) {
      const s = await onPage(to(run(on), "shop")), had = s.obs().run.gold;
      expect(depths(s, "buyCard", "buyRelic", "leaveFence")).toEqual([1, 2, 3]);
      expect([s.obs().run.gold < had, back(s), s.obs().run.gold]).toEqual([true, 3, had]);
      expect(depths(s, "buyCard", "leaveFence", "travel:")).toEqual([1, 2, on === "hard" ? 0 : 3]);
    }
  }],
};
