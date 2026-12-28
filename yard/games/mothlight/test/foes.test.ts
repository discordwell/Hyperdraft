import { expect, it } from "vitest";
import type { ActNo, GameState } from "../../../packages/core/src/index.ts";
import { newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { begin, enc, fight, FILL, legal, page, play, quiet, sign, wick, withEnergy } from "./table.ts";

type Logged = { readonly e?: string; readonly amount?: number; readonly target?: { readonly unit: string; readonly uid?: number }; readonly children?: readonly Logged[] };
const flat = (log: readonly Logged[]): Logged[] => log.flatMap((x) => (x.children === undefined ? [x] : flat(x.children)));

/** The turn ended: what End turn and each foe's sign had said, and what then landed. */
function endTurn(state: GameState) {
  const { incoming, enemies } = page(state);
  // One that bleeds may fall before it strikes, and the Flame a first hit eats is on the next: End turn counts both.
  const plain = enemies.filter((e) => !e.statuses["bleeding"] && sign(state, "eats", e.uid) === undefined);
  const done = step(game, state, observe(game, state).legal.find((l) => l.action.t === "endTurn")!.action);
  if (!done.ok) throw new Error(done.rejected.reason);
  const landed = flat(done.events as readonly Logged[]).filter((e) => e.e === "hit" && e.target!.unit === "player").reduce((n, e) => n + e.amount!, 0);
  return {
    state: done.state,
    said: { hits: incoming.total, health: incoming.lost, each: plain.map((e) => [e.name, incoming.bySource.find((b) => b.actor === e.uid)?.total ?? 0]) },
    was: {
      // A win gives some health back.
      hits: landed, health: done.state.screen.screen === "encounter" ? state.run.hp - done.state.run.hp : incoming.lost,
      each: plain.map((e) => [e.name, e.justIn || e.intent?.hesitate ? 0 : (e.intent?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0)]),
    },
  };
}
/** What the foes' signs say is still to come, and how many. */
const toCome = (s: GameState) => {
  const signs = page(s).enemies.flatMap((e) => ["next", "returns"].flatMap((id) => sign(s, id, e.uid) ?? []));
  return { n: signs[0]?.n ?? 0, says: signs.map((m) => m.says).join(" ") };
};
/** Where one who came in is not what the sign had said: its health, its Block in an ordinary room, which one thing held spares, and whether it strikes at once. `took`: what was left of the blow for it. */
function notAsTold(s: GameState, came: readonly { readonly uid: number }[], says: string, normal: boolean, took: (uid: number) => number): string[] {
  const { enemies, hand, energy, block } = page(s), blocks = (/with ([\d and]+) Block/.exec(says)?.[1] ?? "").split(" and ").map(Number);
  const spared = /or with none if you (?:hold (\d+) or more cards|have (\d+) energy left|have (\d+) or more Block) then/.exec(says);
  const none = spared !== null && (spared[1] !== undefined ? hand.length >= Number(spared[1]) : spared[2] !== undefined ? energy === Number(spared[2]) : block >= Number(spared[3]));
  return enemies.filter((e) => came.some((c) => c.uid === e.uid)).flatMap((e) => [
    ...(!says.includes("health") || says.includes(`${e.maxHp} health`) ? [] : [`${e.name} has ${e.maxHp} health`]),
    ...(!normal || (none ? [0] : blocks).includes(e.block + took(e.uid) - (e.maxHp - e.hp)) ? [] : [`${e.name} has ${e.block} Block`]),
    ...(normal === e.justIn ? [] : [`${e.name} ${normal ? "strikes" : "waits"}`]),
    ...(normal || says.includes(e.intent!.text) || sign(s, "answers", e.uid) !== undefined ? [] : [`${e.name} opens with ${e.intent!.text}`]),
  ]);
}

/** Lays out one blow that fells all who stand: they have 1 health, a card of the hand is a great sweep, and the energy is what will be left, which some signs count. */
function sweep(s: GameState): (() => { readonly s: GameState; readonly took: (uid: number) => number }) | undefined {
  const card = page(s).hand.find((h) => legal(s).some((l) => l.startsWith(`play:${h.uid}`)));
  if (card === undefined) return undefined;
  for (const e of enc(s).enemies) Object.assign(e, { hp: 1, block: 0 });
  Object.assign(s.run.deck[card.uid]!, { card: cardKey("breakers"), tier: 1 });
  withEnergy(s, 2);
  return () => {
    withEnergy(s, 2 + page(s).hand.find((h) => h.uid === card.uid)!.cost!);
    const done = step(game, s, observe(game, s).legal.find((l) => l.key === `play:${card.uid}`)!.action);
    if (!done.ok) throw new Error(done.rejected.reason);
    const hits = flat(done.events as readonly Logged[]).filter((e) => e.e === "hit");
    return { s: done.state, took: (uid) => hits.reduce((n, e) => n + (e.target!.uid === uid ? e.amount! : 0), 0) };
  };
}

const DECK = ["beam", "fold", "wake", "dust", "beam", "fold", "salt", "wake", "fold", "beam", "sootfall", "spark", "fold"];
// KEEP 2, 15 (2026-12-25): each turn a few cards are played, and every third turn all who stand are felled by one.
it.each(["regular", "hard"] as const)("on %s, in every room, the blows shown land, and who comes in is who was told", (difficulty) => {
  let turns = 0, waves = 0;
  for (const [i, c] of Object.values(game.content.cases).entries()) {
    let s = newRun(game, { seed: seed(i + 1), difficulty, deck: DECK.map((k) => ({ card: cardKey(k), upgraded: false })), relics: [] });
    Object.assign(s.run, { act: c.act as ActNo });
    wick(s, { lit: i % 3, last: "lit" });
    begin(s, c.id.slice("moth_".length));
    Object.assign(s.run, { hp: 5000, maxHp: 9000 });
    for (let turn = 1; turn <= 9 && s.screen.screen === "encounter"; turn++) {
      const where = `${c.name} (${c.id}), turn ${turn}`;
      for (let k = 0; k < (turn + i) % 4 && s.screen.screen === "encounter"; k++) {
        const plays = legal(s).filter((l) => l.startsWith("play:"));
        if (plays.length > 0) s = play(s, plays[(k + turn + i) % plays.length]!);
      }
      if (s.screen.screen !== "encounter") break;
      if (turn % 3 === 0) {
        const blow = sweep(s);
        if (blow === undefined) continue;
        const { n, says } = toCome(s), before = new Set(page(s).enemies.map((e) => e.uid));
        const after = blow();
        s = after.s;
        if (s.screen.screen !== "encounter") { expect(n, `${where}: won, and there were more to come`).toBe(0); break; }
        const came = page(s).enemies.filter((e) => !before.has(e.uid) && says.includes(e.name.replace("The ", "")));
        waves += came.length;
        expect([toCome(s).n, notAsTold(s, came, says, c.tier === "normal", after.took)], `${where}: ${says}`).toEqual([n - came.length, []]);
      }
      // Between two such turns the first of several bleeds out before it strikes, and what its neighbours do changes with it.
      if (turn % 3 === 1 && enc(s).enemies.length > 1) Object.assign(enc(s).enemies[0]!, { hp: 1, statuses: { ...enc(s).enemies[0]!.statuses, bleeding: 3 } });
      const { state, said, was } = endTurn(s);
      expect(was, `${where}: ${page(s).enemies.map((e) => `${e.name}: ${e.intent?.text}`).join("; ")}`).toEqual(said);
      s = state;
      turns++;
    }
  }
  expect([turns > 100, waves > 10], `${turns} turns, ${waves} who came in`).toEqual([true, true]);
});

const over = (s: GameState): boolean => s.screen.screen !== "encounter";
const names = (s: GameState): string[] => page(s).enemies.map((e) => e.name);
const health = (s: GameState): number[] => page(s).enemies.map((e) => e.hp);
/** Everyone who stands at 1 health, bleeding or not. */
function weak(s: GameState, bleeding = 0): GameState {
  for (const e of enc(s).enemies) Object.assign(e, { hp: 1, block: 0, statuses: { ...e.statuses, bleeding } });
  return s;
}

// KEEP 14 (2026-12-25): felled by a card, and by Bleeding after the turn has ended.
it("the Buoy King gets up again, once, if you hold exactly 1 energy as he falls", () => {
  const by = { card: (s: GameState) => play(s, "play:1:e1"), bleeding: (s: GameState) => play(weak(s, 5), "endTurn:") };
  for (const [how, fell] of Object.entries(by)) for (const energy of [0, 1, 2, 3]) {
    const s = fell(weak(withEnergy(fight(["firefly", "firefly", ...FILL], { room: "1_beacon" }), energy)));
    expect(over(s), `${how}, ${energy} energy`).toBe(energy !== 1);
    if (energy === 1 && how === "card") expect(over(play(weak(s), `play:2:e${page(s).enemies[0]!.uid}`)), "the second time").toBe(true);
  }
});

// KEEP 25 (2026-12-22): such a deck stood a hundred turns before a foe that could not get through.
it.each([["one Moult", ["moult", "beam", "fold"]], ["three that block", ["kindling", "beam", "fold", "fold", "fold"]]] as const)("a deck burned down to %s still wins in the end", (_, deck) => {
  let s = quiet(fight(deck, { room: "1_shore", foes: [100] }));
  s = play(s, "play:1");
  while (page(s).pending) s = play(s, legal(s).find((k) => k === "chooseCard:2") ?? legal(s)[0]!);
  for (let turn = 0; turn < 60 && !over(s); turn++) {
    const hits = legal(s).find((k) => /^play:\d+:/.test(k));
    if (hits !== undefined) s = play(s, hits);
    if (!over(s)) s = quiet(play(s, "endTurn:"));
  }
  expect(over(s)).toBe(true);
});

// KEEP 6 (2026-12-23)
it("two Effigies left alone wake each other", () => {
  const s = fight(FILL, { room: "2_crypt", foes: [100] }), { enemies } = enc(s);
  enemies.splice(1, 9, { ...structuredClone(enemies[0]!), uid: 9 as never });
  expect(names(s)).toEqual(["Effigy", "Effigy"]);
  const later = play(play(play(s, "endTurn:"), "endTurn:"), "endTurn:");
  expect(later.run.hp).toBeLessThan(s.run.hp);
});

// KEEP 6, 26 (2026-12-22): Mother of Bells at 1 health was let live for a hundred turns behind three Cocoons, and so were a Chorister alone and the Organist.
it("no keeper in any shape can be waited out behind Block, and one who has more to come grows, as a Chorister alone does", () => {
  const alone = fight([...FILL, ...FILL, ...FILL], { room: "2_pool", hp: 9999 });
  enc(alone).enemies.splice(1);
  const waits: [GameState, boolean][] = [[alone, true]];
  for (const c of Object.values(game.content.cases).filter((c) => c.tier === "boss")) {
    let s = fight([...FILL, ...FILL, ...FILL], { room: c.id.slice("moth_".length), hp: 9999 });
    waits.push([structuredClone(s), toCome(s).n > 0]);
    while (toCome(s).n > 0) waits.push([(s = play(sweep(s)!().s, "endTurn:")), false]);
  }
  for (const [from, grows] of waits) {
    let s = from;
    const lost = Array.from({ length: 24 }, () => {
      for (const c of page(s).hand.filter((h) => h.name === "Cocoon").slice(0, 3)) if (legal(s).includes(`play:${c.uid}`)) s = play(s, `play:${c.uid}`);
      const before = s.run.hp;
      s = play(s, "endTurn:");
      return before - s.run.hp;
    });
    const sum = (of: number[]) => of.reduce((n, x) => n + x, 0);
    expect(sum(lost.slice(-6)), `${names(from).join(", ")}: ${lost.join(" ")}`).toBeGreaterThan(grows ? sum(lost.slice(0, 6)) : 0);
  }
});

// KEEP 27 (2026-12-23).
it("a locked Firefly that is gone as the turn ends breaks nothing where the Verger then bleeds out", () => {
  const s = fight(["fold", ...FILL, ...FILL], { room: "2_doors", relics: ["fireflyjar"], lit: 1 });
  expect(page(s).hand.at(-1)).toMatchObject({ name: "Firefly", playable: false });
  expect(over(play(weak(s, 5), "endTurn:"))).toBe(true);
});

// KEEP 29 (2026-12-22): it felled two shapes of the last boss while the hand was still being drawn.
it("Dawn Chorus strikes for the cards you draw in your turn, not for the turn's own hand", () => {
  const chorus = play(fight(["chorus", "beam", "wake", ...FILL, ...FILL, ...FILL], { room: "2_beacon", foes: [1], relics: ["chart"] }), "play:1");
  expect(health(play(chorus, "endTurn:"))).toEqual([1]);
});

// KEEP 80 (2026-12-28).
it.each(["2_beacon", "3_beacon", "2_organ", "2_shore"])("who comes next in %s can be struck at once, and has taken all that was left of the blow", (room) => {
  const stands = (s: GameState): number[] => page(s).enemies.map((e) => e.hp + e.block);
  const hit = (left: number): GameState => {
    const s = withEnergy(fight(["beam", "beam", ...FILL, ...FILL], { room, lit: 1, foes: [900] }), 3), [first] = enc(s).enemies;
    enc(s).enemies.splice(1);
    first!.hp = left;
    return s;
  };
  const blow = 900 - page(play(hit(900), "play:1:e1")).enemies[0]!.hp;
  const none = play(hit(blow), "play:1:e1"), much = play(hit(2), "play:1:e1"), uid = page(much).enemies[0]!.uid;
  expect(toCome(hit(2)).says).toContain("What is left of the blow goes on into");
  expect(stands(much)).toEqual(stands(none).map((n) => n - (blow - 2)));
  expect(stands(play(much, `play:2:e${uid}`))[0]).toBeLessThan(stands(much)[0]!);
});

// KEEP 31 (2026-12-22).
it.each(["2_deep", "3_deep"])("what is set for each of your next 2 turns strikes one that came in after it was set, in %s", (room) => {
  const s = play(fight(["ripples+", ...FILL, ...FILL], { room, foes: [1], lit: 1 }), "play:1"), one = play(s, "endTurn:"), two = play(one, "endTurn:");
  expect([page(s).nextTurn.length, page(one).nextTurn.length, page(two).nextTurn.length]).toEqual([1, 1, 0]);
  expect(health(two)[0]).toBeLessThan(health(one)[0]!);
  // The list said "0 damage" of it, as nothing hurt that one before the turn was over.
  expect(page(s).nextTurn.join()).not.toMatch(/ 0 damage/);
});

// KEEP 67 (2026-12-23): three guests took it for dead, and its blow came all the same.
it("the Gloam a card fells still makes its move and only then falls, as its sign says, and Bleeding ends it at once", () => {
  const down = play(fight(["firefly", ...FILL], { room: "3_shoal", foes: [1] }), "play:1:e1"), bled = structuredClone(down);
  expect(sign(down, "down", 1)).toBeDefined();
  for (const e of enc(bled).enemies) e.statuses.bleeding = 1;
  const [after, spared] = [play(down, "endTurn:"), play(bled, "endTurn:")];
  expect([names(after), names(spared)].map((all) => all.includes("Gloam"))).toEqual([false, false]);
  expect([after.run.hp < down.run.hp, spared.run.hp]).toEqual([true, down.run.hp]);
});

// KEEP 36 (2026-12-22): with 1 Exposed on Pip, gone by the time it strikes, the sign said half as much again, and a run was lost by it.
it.each([["nothing", 0], ["exposed", 1], ["exposed", 2], ["shaken", 1]] as const)("a sign tells the moves a card brings as they will strike, with %s %i standing", (mark, n) => {
  const marked = (room: string): GameState => {
    const s = fight(["fold", "firefly", ...FILL, ...FILL], { room, hp: 900, lit: 1 }), { player, enemies } = enc(s);
    if (mark !== "nothing") Object.assign((mark === "exposed" ? player : enemies[0]!).statuses, { [mark]: n });
    return withEnergy(s, 3);
  };
  // "2×4" is two hits of 4, as the sign over a foe has it.
  const plate = (s: GameState): string => page(s).enemies[0]!.intent!.text.replace(/(\d+)x(\d+)/g, "$2×$1");
  const dial = marked("3_compass"), ahead = /Next: (.+)\.$/.exec(sign(dial, "dial")!.says)![1]!.split(". Then: ");
  const one = play(dial, "play:1"), two = play(one, "play:3"), three = play(two, "play:4");
  expect([plate(one), plate(two), plate(three)]).toEqual(ahead);
  const mother = marked("2_beacon"), [, attack, other] = /If your last card is an attack: (.+)\. If not: (.+)\.$/.exec(sign(mother, "answers")!.says)!;
  expect([plate(play(mother, "play:2:e1")), plate(play(mother, "play:1"))]).toEqual([attack, other]);
});

// KEEP 59 (2026-12-24): what two Droplets joined into struck for 17 under Dead Calm, one who came in under it for 24, and the hushed Buoy King once he was up again.
it("a move that is lost stays lost, for what two join into, for who comes in and for who gets up again", () => {
  const moon = fight(["firefly", ...FILL, ...FILL, ...FILL], { room: "3_pool", foes: [1, 1] });
  enc(moon).enemies.splice(1);
  const drops = quiet(play(moon, "play:1:e1", "endTurn:"));
  for (const e of enc(drops).enemies) e.hp = 50;
  const calm = play(withEnergy(fight(["still", "firefly", ...FILL], { room: "2_beacon", foes: [1] }), 9), "play:1", "play:2:e1");
  const king = play(withEnergy(fight(["hush", "firefly", ...FILL], { room: "1_beacon", foes: [1] }), 3), "play:1:e1", "play:2:e1");
  expect(names(play(drops, "endTurn:"))).toEqual(["Moon Drop"]);
  for (const s of [drops, calm, king]) expect(play(s, "endTurn:").run.hp, names(s).join(", ")).toBe(s.run.hp);
});

// KEEP 60 (2026-12-22): Bleeding took it to 101 of 224, it stood whole, and its blow ended the run.
it("the Rose Window breaks by Bleeding before it strikes, at your turn's end and by a card's", () => {
  const window = (hp: number) => { const s = fight(["barb", ...FILL], { room: "2_window", foes: [200] }); enc(s).enemies[0]!.hp = hp; return s; };
  const slow = window(103);
  enc(slow).enemies[0]!.statuses.bleeding = 10;
  const quick = play(window(102), "play:1:e1");
  expect(names(quick)).toEqual(["Pane", "Pane"]);
  for (const s of [slow, quick]) expect([names(play(s, "endTurn:")), play(s, "endTurn:").run.hp]).toEqual([["Pane", "Pane"], s.run.hp]);
});

// KEEP 61 (2026-12-24)
it("nothing hurts the Albatross in the air, Bleeding neither, and the Bread Thief takes what costs most now", () => {
  const bird = withEnergy(fight([...FILL, ...FILL], { room: "3_rookery", foes: [] }), 9), [up] = enc(bird).enemies;
  up!.hp -= 110;
  up!.statuses.bleeding = 7;
  expect(sign(bird, "aloft", up!.uid)!.says).toContain("Nothing hurts it");
  expect(health(play(bird, "endTurn:"))[0]).toBe(up!.hp);
  // Slipstream costs 1 less for each card played, and is the dearer by what is printed on it. The thief takes on the second turn.
  const thief = withEnergy(play(fight(["fold", ...FILL, "dust", "dust", "dust", "stream", "jetty"], { room: "1_mast" }), "endTurn:"), 9);
  const dearest = (s: GameState) => [...page(s).hand].sort((a, b) => b.cost! - a.cost!)[0]!.name, left = play(thief, ...page(thief).hand.filter((c) => c.name === "Wing Dust").map((c) => `play:${c.uid}`));
  expect(dearest(left)).not.toBe(dearest(thief));
  expect(sign(play(left, "endTurn:"), "thief")!.says).toContain(dearest(left));
});

// KEEP 62 (2026-12-22): he came with Bass, for 37, where Rest was told; and at the Porch one who came as a turn began left a turn with nothing to play.
it("who comes in as your turn ends opens as was told, and who comes in as it begins can be hurt in it", () => {
  // Wind Chime hits everyone as the turn ends.
  let organ = weak(play(weak(fight(["firefly", ...FILL, ...FILL, ...FILL], { room: "2_organ", relics: ["chime"] })), "play:1:e1", "endTurn:"));
  for (const c of page(organ).hand.slice(0, 2)) organ = play(organ, `play:${c.uid}`);
  enc(organ).player.block = 0;
  const [, blow, times] = /If it falls as your turn ends: \D+(\d+)x(\d+)\./.exec(sign(organ, "next", page(organ).enemies[0]!.uid)!.says)!;
  expect(organ.run.hp - play(organ, "endTurn:").run.hp).toBe(Number(blow) * Number(times));
  const porch = play(quiet(fight(["ripples", ...FILL, "firefly", "firefly", "firefly", "firefly", "firefly"], { room: "2_shore" })), "play:1");
  const begun = play(weak(porch), "endTurn:"), [foe] = page(begun).enemies;
  const struck = page(play(begun, `play:${page(begun).hand.find((c) => c.name === "Firefly")!.uid}:e${foe!.uid}`)).enemies[0]!;
  expect(struck.hp + struck.block).toBeLessThan(foe!.hp + foe!.block);
  expect(play(begun, "endTurn:").run.hp).toBeLessThan(begun.run.hp);
});

// KEEP 63 (2026-12-23): the share reached only foes of the hard kind, and two rooms have none.
it("a hard room's share of health is every foe's in it", () => {
  const { eliteBossHp } = game.content.economy.hard;
  for (const c of Object.values(game.content.cases)) for (const f of page(fight([], { room: c.id.slice("moth_".length), foes: [] })).enemies) {
    const def = game.content.enemies[f.enemy]!, own = (def.hardBaseHp ?? def.hp) * (def.role === "elite" || def.role === "boss" ? eliteBossHp / 10_000 : 1);
    expect(Math.abs(f.maxHp - (own * (c.grows?.healthBps[0] ?? 10_000)) / 10_000), `${c.name}: ${f.name}`).toBeLessThan(2);
  }
});

// KEEP 64 (2026-12-24): a card could be aimed at the other, and went to him all the same.
it("where one stands guard your first card for a foe can go to him alone", () => {
  const s = fight(["beam", "beam", ...FILL], { room: "1_pier" }), aimed = (at: GameState) => new Set(legal(at).flatMap((k) => /^play:\d+:(.+)/.exec(k)?.[1] ?? []));
  expect([aimed(s).size, aimed(play(s, "play:1:e1")).size]).toEqual([1, 2]);
});

// KEEP 26 (2026-12-23): one, two or three cards a turn, always the number that left the Organist at Rest, held a fight still for fifty turns.
it("a foe whose move your cards choose strikes with every one of them", () => {
  const chosen = Object.values(game.content.enemies).filter((e) => (e.mech?.["foes"] as readonly { is: string }[] | undefined)?.some((t) => t.is === "dial"));
  expect(chosen.length).toBeGreaterThan(0);
  for (const e of chosen) expect(e.pattern.actions.filter((a) => !JSON.stringify(a).includes('"op":"attack"')).map((a) => a.name), e.name).toEqual([]);
});

// KEEP 2 (2026-12-25): its plate said 28 twice, and 58 landed.
it("the Noon Eater's sign says what its second hit does once the first has eaten of your Flame", () => {
  const s = play(fight([...FILL, ...FILL, ...FILL], { room: "3_deep" }), "endTurn:"), [foe] = page(s).enemies, [blow] = foe!.intent!.parts;
  enc(s).player.statuses.grit = 5;
  if (blow?.part !== "hit" || blow.hits !== 2) throw new Error(foe!.intent!.text);
  const first = page(s).enemies[0]!.intent!.parts[0] as typeof blow, second = Number(/the second does (\d+)/.exec(sign(s, "eats", foe!.uid)!.says)![1]);
  expect(second).toBeGreaterThan(first.perHit);
  expect(s.run.hp - play(s, "endTurn:").run.hp).toBe(first.perHit + second);
});

// KEEP 37 (2026-12-23): awake, it still stood there as Asleep.
it("the text page calls the Effigy asleep while it sleeps, and no longer", () => {
  const s = fight(["firefly", "fold", ...FILL], { room: "2_crypt" }), effigy = page(s).enemies.find((e) => e.name === "Effigy")!.uid;
  const line = (state: GameState) => renderObservation(observe(game, state)).split("\n").find((l) => l.startsWith("  Effigy"))!;
  expect(line(s)).toContain("Asleep");
  expect(line(play(s, `play:1:e${effigy}`))).not.toContain("Asleep");
});
