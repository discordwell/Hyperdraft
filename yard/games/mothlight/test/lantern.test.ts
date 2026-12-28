import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState, gameForRun, legalAction, mechOfferCards, observe, relicId, relicPool, rewardCards, roadRelics, seed, step } from "../../../packages/core/src/index.ts";
import { aheadText, renderObservation } from "../../../packages/protocol/src/index.ts";
import { goOn } from "../client/saved.ts";
import { game } from "../content/index.ts";
import { LIGHT_TRIAL, wickOf } from "../mechanics/wick.ts";
import { begin, enc, fight, FILL, flame, legal, page, play, quiet, withEnergy } from "./table.ts";

/** The Flame the next fight starts with: the lantern's. */
const lit = (won: GameState): boolean => flame(begin(structuredClone(won), "1_mast")) > 0;

// KEEP 13 (2026-12-25): the one rule of the game. The lantern once went out when Bleeding or a set blow won after a turn that ended on exactly 1.
it("a fight won on exactly 1 energy keeps the lantern lit, however it is won, and won on any other the light goes out", () => {
  const weak = (energy: number, bleeding = 0) => {
    const s = withEnergy(fight(["ripples", "firefly", "beam", ...FILL], { room: "1_shore", lit: 2, foes: [1] }), energy);
    enc(s).enemies[0]!.statuses.bleeding = bleeding;
    return s;
  };
  const wins: Record<string, (energy: number) => GameState> = {
    "by a free card": (energy) => play(weak(energy), "play:2:e1"),
    "by a card that costs 1": (energy) => play(weak(energy + 1), "play:3:e1"),
    "by Bleeding": (energy) => play(weak(energy, 5), "endTurn:"),
    "by a blow set before": (energy) => { const s = play(quiet(fight(["ripples", ...FILL, ...FILL], { room: "1_shore", lit: 2 })), "play:1"); enc(s).enemies[0]!.hp = 1; return play(withEnergy(s, energy), "endTurn:"); },
  };
  for (const [how, win] of Object.entries(wins)) for (const energy of [0, 1, 2, 3]) {
    const won = win(energy);
    expect(won.screen.screen, how).not.toBe("encounter");
    expect(lit(won), `${how}, on ${energy}`).toBe(energy === 1);
  }
});

// KEEP 58 (2026-12-22): with Double Wick and Smoulder 37 fights of 38 were won lit, and three first players had 16 to 28 Flame at every start of Act 3.
it("what counts as 1 energy in a turn does not at a win, a beacon leaves one light, and staying brings no more of them", () => {
  const starts = (won: GameState): number => flame(begin(structuredClone(won), "1_mast"));
  const win = (cards: readonly string[], energy: number, set: object = {}, room = "1_shore") => withEnergy(fight([...cards, ...FILL], { room, lit: 2, foes: [1], ...set }), energy);
  const out = starts(play(win(["firefly"], 2), "play:1:e1")), one = starts(play(win(["firefly"], 1, { lit: 0 }), "play:1:e1"));
  expect(starts(play(win(["firefly"], 2, { relics: ["doublewick"] }), "play:1:e1"))).toBe(out);
  expect(starts(play(withEnergy(play(win(["smoulder", "firefly"], 5), "play:1"), 0), "play:2:e1"))).toBe(out);
  // Kingfisher costs 1, and felling the foe gives 1 back.
  expect([1, 2].map((energy) => starts(play(win(["diver"], energy), "play:1:e1")) > out)).toEqual([true, false]);
  expect(starts(play(win(["firefly"], 1, { lit: 5 }, "1_quay"), "play:1:e1"))).toBe(one);
  const more = starts(play(win(["firefly"], 1), "play:1:e1"));
  // Leave a Light On is held, and was worth Flame for each energy saved up.
  expect([1, 9].map((energy) => starts(play(win(["firefly", "leftlight"], energy), "play:1:e1")))).toEqual([more, more]);
});

/** The line of the text game that says this of the fight as it stands. */
const line = (s: GameState, of: string): string => renderObservation(observe(game, s), {}).split("\n").find((l) => l.includes(of)) ?? "";

// KEEP 69 (2026-12-25): "that is Choir Gull" was said of all the blows, the gull felled itself, and the next foe hit Pip for 12; "your
// lantern is lit" of a win on the energy one had, before its card was paid for; "You draw Afterglow next" of a card The Whale took first.
it("the text says whom each blow goes to, what a win leaves on what energy, and who takes a known card first", () => {
  // The first of the two has the most Flame and too little health for its own blow; or gets its Flame by a blow of its own; or neither.
  for (const [health, theirs, mine] of [[1, 9, 0], [400, 9, 0], [400, 0, 9], [1, 9, 9]] as const) {
    const s = play(fight(["lookthere", ...FILL], { room: "1_lock", foes: [health, 400] }), "play:1:e1");
    enc(s).enemies[0]!.statuses.grit = theirs;
    enc(s).player.statuses.grit = mine;
    const r = step(game, s, legalAction(game, s, "endTurn:")!.action), names = Object.fromEntries(page(s).enemies.map((e) => [e.uid, e.name]));
    if (!r.ok) throw new Error(r.rejected.reason);
    const to = r.events.flatMap((b) => b.children).flatMap((b) => ("children" in b && b.block === "enemyAct" ? b.children : [])).flatMap((e) => ("e" in e && e.e === "hit" ? [e.target.unit === "player" ? "you" : names[e.target.uid]!] : []));
    expect(to.length, `${health}, ${theirs}, ${mine}`).toBeGreaterThan(1);
    expect(/that is (.+)\.$/.exec(line(s, "As it stands"))![1]!.split(", then ")).toEqual(to.filter((x, i) => x !== to[i - 1]));
  }
  for (const lights of [0, 2]) for (const relics of [[], ["fee"]]) for (const energy of [1, 2, 3]) {
    const s = withEnergy(fight(["beam", ...FILL], { room: "1_shore", foes: [1], lit: lights, relics }), energy), [, on, other] = /^Win with exactly 1 energy left .*?: (.+)\. Win with any other: (.+)\.$/.exec(line(s, "Win with"))!, where = `${lights} lights, ${energy} energy, ${relics.join()}`;
    expect(/ lit/.test(energy === 2 ? on! : other!), where).toBe(lit(play(s, "play:1:e1")));
    expect(aheadText(game, s, "1").some((l) => /Your lantern/.test(l)), where).toBe(true);
  }
  for (const room of ["3_whale", "3_light"]) {
    const s = fight(["beam", "wake", "salt", "dust", "beam", "stream", ...FILL], { room, foes: [] }), { piles } = enc(s), [top] = piles.unseen.splice(0, 1);
    piles.window = [top!];
    const then = page(play(s, "endTurn:")).hand.some((c) => c.uid === top);
    expect(line(s, "You draw") !== "", room).toBe(then);
  }
});

// KEEP 76 (2026-12-28).
it("what an Oilskin Bag held at a win is drawn first in the next fight, after a save too: each card that is still in the deck, upgraded or not", () => {
  const hand = (s: GameState) => page(begin(structuredClone(s), "1_mast")).hand.map((c) => c.uid as number), without = (s: GameState) => { const bare = structuredClone(s); bare.run.relics = []; return bare; };
  const won = goOn(JSON.parse(JSON.stringify(play(fight(["beam", "wake", "salt", "dusk", ...FILL, ...FILL, ...FILL], { room: "1_shore", relics: ["bag"], foes: [1] }), "play:1:e1"))))!;
  delete won.run.deck[3 as never];
  Object.assign(won.run.deck[4 as never]!, { tier: 1 });
  expect(hand(won).slice(0, 3)).toEqual([2, 4, 5]);
  expect(hand(won).length).toBe(hand(without(won)).length);
  // Won with nothing in the hand, it holds nothing, and not what it held before.
  const next = begin(won, "1_steps", [1]), { piles } = enc(next);
  piles.discard.push(...piles.hand.splice(0).map((h) => h.uid));
  enc(next).enemies[0]!.statuses.bleeding = 5;
  const again = play(next, "endTurn:");
  expect(hand(again)).toEqual(hand(without(again)));
});

// KEEP 77 (2026-12-28).
it("the text names the card an Old Cork brings back, and none where a Power stays, a card has burned or a foe digs it up", () => {
  const ends = (card: string, room = "1_mast", ...relics: string[]) => {
    const laid = withEnergy(quiet(fight([card, ...FILL, ...FILL, ...FILL], { room, relics: ["cork", ...relics] })), 9);
    enc(laid).player.statuses.grit = 5;
    const s = play(laid, legal(laid).find((k) => `${k}:`.startsWith("play:1:"))!), then = page(play(s, "endTurn:"));
    return [line(s, "goes on top of your draw pile") !== "", then.hand.some((c) => c.uid as number === 1)];
  };
  // Drink the Lamp Dry is back in the hand by then, which the Grate burns.
  for (const [card, ...where] of [["beam"], ["fold"], ["drink"], ["drink", "1_mast", "grate"]] as const) expect(ends(card, ...where), card).toEqual([true, true]);
  for (const [card, ...where] of [["pilotlight"], ["firefly"], ["beam", "2_under"]] as const) expect(ends(card, ...where), card).toEqual([false, false]);
});

// KEEP 78 (2026-12-28).
it("a Harbour Wall deals what the text says of it, to the foe it names, and nothing where the Block stays", () => {
  const ends = (cards: readonly string[], foes: readonly number[], ...relics: string[]) => {
    let s = withEnergy(fight([...cards, ...FILL, ...FILL], { room: "1_bar", relics: ["harbour", ...relics], foes }), 9);
    for (const uid of cards.keys()) s = play(s, legal(s).find((k) => `${k}:`.startsWith(`play:${uid + 1}:`))!);
    enc(s).enemies[0]!.statuses.bleeding = 2;
    const [, to = "", n = "0"] = /hits (.+) for (\d+)\.$/.exec(line(s, "The Block you lose")) ?? [], was = page(s).enemies, then = page(play(s, "endTurn:")).enemies;
    const lost = was.map((e) => e.hp - (then.find((x) => x.uid === e.uid)?.hp ?? 0) - (e.statuses["bleeding"] ?? 0));
    return { said: was.map((e) => (to !== "" && (to === e.name || to === `${e.name} ${e.uid}`) ? Number(n) : 0)), lost };
  };
  for (const [foes, at] of [[[400, 400, 400], 0], [[1, 400, 400], 1]] as const) {
    const { said, lost } = ends(["fold", "fold", "fold", "fold", "fold"], foes);
    expect(said[at], `${foes}`).toBeGreaterThan(0);
    expect(lost.slice(at), `${foes}`).toEqual(said.slice(at));
  }
  for (const { said, lost } of [ends(["fold", "fold", "fold", "fold", "fold"], [400, 400, 400], "chain"), ends(["fold", "fold", "fold", "fold", "raft"], [400, 400, 400])]) expect([said, lost]).toEqual([[0, 0, 0], [0, 0, 0]]);
});

// KEEP 79 (2026-12-28).
it("a Candle Snuffer gives the Flame of a foe that falls once the card is done: the next foe takes no more for it", () => {
  const after = (...relics: string[]) => {
    const s = withEnergy(quiet(fight(["ripples", ...FILL], { room: "1_bar", relics, foes: [1, 400, 400] })), 9);
    enc(s).enemies[0]!.statuses.grit = 5;
    const was = flame(s), then = play(s, "play:1");
    return { flame: flame(then) - was, left: page(then).enemies.map((e) => e.hp) };
  };
  const bare = after();
  expect(bare.left.length).toBe(2);
  expect(after("snuffer")).toEqual({ flame: bare.flame + 5, left: bare.left });
  // Of the blows set for a turn each has its number on a sign: whoever the first fells makes the second no stronger.
  const starts = (...relics: string[]) => {
    const s = withEnergy(quiet(fight(["comet", "comet", ...FILL], { room: "1_bar", relics, foes: [1, 400, 400] })), 9);
    enc(s).enemies[0]!.statuses.grit = 5;
    const was = flame(s), then = play(play(play(s, "play:1"), "play:2"), "endTurn:");
    return { flame: flame(then) - was, left: page(then).enemies.map((e) => e.hp) };
  };
  const without = starts();
  expect(without.left.length).toBe(2);
  expect(starts("snuffer")).toEqual({ flame: without.flame + 5, left: without.left });
});

// KEEP 16 (2026-12-24): "This leads to optimal play being unfun." Whoever can win does not stay for what the run keeps.
it("no card and no relic gives health, buttons, cards or relics to the run before the fight is won", () => {
  const kept = ({ run }: GameState) => ({ health: run.hp, most: run.maxHp, buttons: run.gold, relics: run.relics.length, cards: Object.values(run.deck).filter((c) => c.lifetime === "run").length });
  const better = (was: GameState, is: GameState) => { const a = kept(was), b = kept(is); return Object.keys(a).filter((k) => b[k as keyof typeof b] > a[k as keyof typeof a]); };
  const hurt = (s: GameState) => { s.run.hp -= 200; return s; };
  for (const { name, id } of Object.values(game.content.relics)) {
    let s = hurt(fight(["beam", "wake", "salt", "fold", "dust", "beam", "wake", "salt", "fold", "firefly"], { room: "1_steps", foes: [900], relics: [id.slice("moth_".length)], lit: 2 }));
    for (let turn = 0; turn < 3; turn++) for (const next of ["play:", "play:", "endTurn:"]) {
      const was = s, key = legal(s).find((k) => k.startsWith(next));
      if (key === undefined) continue;
      s = play(s, key);
      while (page(s).pending) s = play(s, legal(s)[0]!);
      expect(better(was, s), `${name}, turn ${turn + 1}`).toEqual([]);
    }
  }
  const base = withEnergy(hurt(fight(["fold", ...FILL, ...FILL], { room: "1_steps", foes: [900], lit: 2 })), 4);
  for (const { name, id } of Object.values(game.content.cards)) for (const tier of [0, 1]) {
    const was = cloneState(base);
    Object.assign(was.run.deck[1 as never]!, { card: id, tier });
    const key = legal(was).find((k) => `${k}:`.startsWith("play:1:"));
    if (key === undefined) continue;
    let s = play(was, key);
    while (page(s).pending) s = play(s, legal(s)[0]!);
    expect([...better(was, s), ...better(was, play(s, "endTurn:"))], name).toEqual([]);
  }
});

// KEEP 32 (2026-12-23): a run met 5 energy with 3 cards in hand, and was over in that first turn.
it("the dark takes no card from a hand that a relic has made short, and nothing from whoever holds the Dark Lantern", () => {
  const starts = (at: number, ...relics: string[]) => {
    const p = page(fight([...FILL, ...FILL, ...FILL, ...FILL], { room: "2_pier", lit: at, relics }));
    return { hand: p.hand.length, foesFlame: Math.max(...p.enemies.map((e) => e.statuses["grit"] ?? 0)) };
  };
  const dark = starts(0), bright = starts(1);
  expect(dark.hand).toBeLessThan(bright.hand);
  expect(dark.foesFlame).toBeGreaterThan(bright.foesFlame);
  for (const relics of [["clock"], ["candle"], ["clock", "candle"], ["clock", "owl"]]) expect(starts(0, ...relics).hand, relics.join(" and ")).toBeGreaterThanOrEqual(dark.hand);
  const holder = starts(0, "dark");
  expect(holder.hand).toBeGreaterThanOrEqual(bright.hand);
  expect(holder.foesFlame).toBe(bright.foesFlame);
});

// KEEP 65 (the owner, 2026-12-27).
it("Act 1 offers what a deck can be built on, whatever the run has already", () => {
  const run = { ...fight([...FILL, "sunrise"], { relics: ["fireflyjar"] }).run, act: 1 as const };
  expect(mechOfferCards(game, run, rewardCards(game)).some((c) => c.rarity === "rare")).toBe(true);
  // A beacon's relic lies on the road of an act too, one and no second, and none that only pays.
  const lies = Array.from({ length: 80 }, (_, n) => roadRelics(game, { ...run, seed: seed(n + 1) }));
  for (const road of lies) { expect(road).toContain(relicId("moth_doublewick")); expect(road.filter((r) => game.content.relics[r]!.rarity === "boss")).toHaveLength(1); }
  expect(new Set(lies.flat())).toEqual(new Set([...relicPool(game, run, ["common", "uncommon", "rare"]), ...["dark", "candle", "bell", "coat", "grate", "glass", "chain"].map((r) => relicId(`moth_${r}`))]));
});

// KEEP 41 (2026-12-24).
it("a Dark Lantern run is offered nothing that needs a light", () => {
  const all = rewardCards(game), offered = (act: 1 | 2, deck: string[], relics: string[] = []) => mechOfferCards(game, { ...fight([...deck, ...FILL], { relics }).run, act }, all).map((c) => c.name);
  for (const name of ["Leave a Light On", "Blow Out the Lamp", "Lightkeeper"]) expect([offered(1, []).includes(name), offered(1, [], ["dark"]).includes(name)], name).toEqual([true, false]);
  const relics = relicPool(game, fight(FILL, { relics: ["dark"] }).run, ["common", "uncommon", "rare", "boss"]).map((r) => game.content.relics[r]!);
  expect(relics.filter((r) => /your lantern/.test(r.says ?? "")).map((r) => r.name)).toEqual([]);
});

// KEEP 81 (2026-12-28): on trial. Whoever has won five fights on exactly 1 energy has one great turn for them, and a dark road after it.
it("the lights spent at a beacon give what the press says, each more than the one before, once, and leave the lantern dark", () => {
  const trial = gameForRun(game, { tuning: LIGHT_TRIAL }), press = "mech:wick:spend";
  const begun = (lit: number, room = "1_quay") => { const s = fight(["firefly", ...FILL, ...FILL, ...FILL, "beam"], { room, lit, foes: [1] }); return { ...s, run: { ...s.run, tuning: LIGHT_TRIAL } }; };
  const can = (s: GameState): boolean => legalAction(trial, s, press) !== null;
  const does = (s: GameState, key: string): GameState => { const r = step(trial, s, legalAction(trial, s, key)!.action); if (!r.ok) throw new Error(r.rejected.reason); return r.state; };
  const at = (s: GameState) => { const { screen } = observe(trial, s); if (screen.view !== "encounter") throw new Error(screen.view); return { energy: screen.energy, hand: screen.hand.length, wick: wickOf(screen)! }; };
  let last = 0, grew = 0;
  for (const lit of [1, 2, 3, 4, 5, 6, 7]) {
    const s = begun(lit), was = at(s), says = was.wick.spend!, after = does(s, press), is = at(after);
    expect([is.energy - was.energy, is.hand - was.hand, is.wick.due]).toEqual([says.energy, says.cards - says.waits, says.waits]);
    expect([says.lights, says.energy - last > grew, can(after)]).toEqual([lit, true, false]);
    [last, grew] = [says.energy, says.energy - last];
    // A card that has no room comes as one is played.
    if (says.waits > 0) expect(at(does(after, "play:2"))).toMatchObject({ hand: is.hand, wick: { due: says.waits - 1 } });
    for (const energy of [0, 1, 2]) {
      const won = does(withEnergy(structuredClone(after), energy), "play:1:e1");
      expect([flame(begin(won, "1_mast")), won.run.maxHp, won.run.hp]).toEqual([0, s.run.maxHp, s.run.hp]);
    }
  }
  expect([can(begun(0)), can(begun(3, "1_shore")), legal(fight(FILL, { room: "1_quay", lit: 3 })).includes(press)]).toEqual([false, false, false]);
});
