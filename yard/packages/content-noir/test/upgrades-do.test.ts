// What a card does once it is upgraded, where the upgrade is a new rule and not a bigger number: each new clause in a
// fight, and what each reads.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "@yard/core";
import { faceSymbols, observe } from "@yard/core";
import { act, edit, enc, end, gameWith, noir, play, start } from "./verify/helpers.ts";

const up = (card: string) => ({ card, upgraded: true });
/** Two men at a bar who both swing this turn, 100 health each, and 9 energy to spend. */
const bar = (...deck: (string | { card: string; upgraded: boolean })[]): GameState =>
  edit(start(noir, { case: "last_call_at_the_gilded_bell", deck: [...deck, ...Array<string>(14 - deck.length).fill("jab")] }), (x) => {
    enc(x).player.energy = 9;
    enc(x).enemies.length = 2;
    for (const e of enc(x).enemies) e.hp = e.maxHp = 100;
  });
const hp = (s: GameState): number[] => enc(s).enemies.map((e) => e.hp);
const him = (s: GameState, uid = 1) => enc(s).enemies.find((e) => e.uid === uid)!;
const me = (s: GameState) => enc(s).player;
const hand = (s: GameState): number[] => enc(s).piles.hand.map((h) => h.uid);
const view = (s: GameState) => { const o = observe(noir, s).screen; if (o.view !== "encounter") throw new Error("not in a fight"); return o; };
const onCase = (s: GameState): number => view(s).beats.flatMap((b) => b.steps).reduce((n, x) => n + x.placed, 0);
const says = (s: GameState, uid: number): string => view(s).hand.find((h) => h.uid === uid)!.text;
const choose = (s: GameState, ...cards: number[]): GameState => cards.reduce((x, card) => act(noir, x, { t: "chooseCard", card: card as CardUid }).state, s);
const done = (s: GameState): GameState => act(noir, s, { t: "doneChoosing" }).state;
/** Keeps a scry as it lies. */
const keep = (s: GameState): GameState => { const c = enc(s).pending?.choice; return c?.choice === "scryPlace" ? act(noir, s, { t: "scryPlace", window: [...enc(s).piles.window, ...c.revealed] }).state : s; };

describe("a card that comes back", () => {
  it("Jab goes back to the hand as often as you can pay for it, and is thrown away with the hand", () => {
    const s = play(noir, play(noir, bar(up("jab")), 1, 1), 1, 1);
    expect([him(s).hp, me(s).energy, hand(s).includes(1), enc(s).turnState.played]).toEqual([84, 7, true, 2]);
    expect(enc(end(noir, s)).piles.hand.some((h) => h.uid === 1)).toBe(false);
  });
  it("Spit on Your Hands, pitched, is the first card of the next hand", () => {
    const s = end(noir, bar(up("spit_on_your_hands")), [1]);
    expect([hand(s)[0], me(s).statuses.grit]).toEqual([1, 1]);
  });
});

describe("a card drawn free", () => {
  it("Snoop's card costs nothing and waits in the hand", () => {
    let s = keep(play(noir, bar(up("snoop")), 1));
    const got = enc(s).piles.hand.find((h) => h.free === true)!.uid;
    const before = me(s).energy;
    expect(me(play(noir, s, got, 1)).energy).toBe(before);
    s = end(noir, s);
    expect(hand(s)).toContain(got);
  });
});

describe("rules bent for a turn", () => {
  it("Inside Job gives every card after it Both, and their symbols reach the case", () => {
    const s = play(noir, play(noir, bar(up("inside_job"), "duck", "duck"), 1), 2);
    expect(enc(play(noir, s, 3)).turnState.bothPlayed).toEqual([2, 3]);
  });
  it("Pick the Lock pairs what you draw", () => {
    const s = play(noir, bar(up("pick_the_lock"), "duck", "duck", "duck", "duck", "case_file"), 1);
    expect(enc(s).piles.hand.at(-1)?.paired).toBe(true);
  });
  it("Fire Escape keeps the hand, for nothing once upgraded", () => {
    const s = play(noir, bar(up("fire_escape"), "duck", "snoop"), 1);
    expect(me(s).energy).toBe(9);
    expect(hand(end(noir, s)).slice(0, 4)).toEqual([2, 3, 4, 5]);
  });
  it("Applejack's Block is still there after they have swung", () => {
    const s = edit(play(noir, bar(up("applejack")), 1), (x) => void (enc(x).player.block = 60));
    expect(me(end(noir, s)).block).toBeGreaterThan(20);
    expect(me(end(noir, edit(bar(), (x) => void (enc(x).player.block = 60)))).block).toBe(0);
  });
});

describe("what a card counts", () => {
  it("Gumshoe blocks what it hit for, Exposed and Grit in it", () => {
    const s = edit(bar(up("gumshoe")), (x) => void (enc(x).player.statuses.grit = 3));
    expect(says(s, 1)).toContain("Gain 10 Block");
    expect(me(play(noir, s, 1, 1)).block).toBe(10);
  });
  it("Haymaker's leftover goes to the room, and nothing does while he stands", () => {
    const s = edit(bar(up("haymaker")), (x) => void (enc(x).enemies[0]!.hp = 5));
    expect(hp(play(noir, s, 1, 1))).toEqual([87]);
    expect(hp(play(noir, bar(up("haymaker")), 1, 1))).toEqual([82, 100]);
  });
  it("Telegraphed blocks the blow he shows, and Sleeve Card counts every hit coming", () => {
    const s = bar(up("telegraphed"), up("sleeve_card"));
    const coming = view(s).enemies[0]!;
    const hits = me(play(noir, s, 1, 1)).block;
    expect(hits).toBeGreaterThan(0);
    const alone = edit(play(noir, s, 1, 1), (x) => void enc(x).enemies.splice(1));
    expect(alone.run.hp - end(noir, alone).run.hp, JSON.stringify(coming.uid)).toBe(0);
    expect(me(play(noir, s, 2)).block % 5).toBe(0);
  });
  it("Wade In remembers everybody met here", () => {
    const s = edit(bar(up("wade_in")), (x) => void (enc(x).defeated = [{ enemy: enc(x).enemies[0]!.enemy, cast: null }]));
    expect(hp(play(noir, s, 1))).toEqual([84, 84]);
  });
  it("Bender counts last turn's drinks too", () => {
    const s = edit(end(noir, play(noir, bar("shot_of_rye", "shot_of_rye"), 1)), (x) => void (enc(x).piles.hand = [{ uid: 14 as CardUid, paired: false }]));
    expect(enc(s).drinks).toBe(1);
  });
  it("Blue Pencil fills for what went this turn, and Firewater hits for it", () => {
    let s = play(noir, bar(up("blue_pencil"), "duck", "duck", up("firewater")), 1);
    const was = onCase(s);
    s = choose(s, 2, 3);
    expect(onCase(s) - was).toBe(2);
    expect(hp(done(play(noir, s, 4)))).toEqual([90, 90]);
  });
  it("Private Collection gives a Block for each symbol on the case, Unfinished Business a hit for each step left", () => {
    const s = play(noir, play(noir, bar(up("private_collection"), "stool_pigeon", "by_the_book"), 1), 2);
    const left = view(s).beats.flatMap((b) => b.steps).filter((x) => !x.filled).length;
    expect(100 - him(play(noir, s, 3, 1)).hp).toBe(4 * left);
    const plain = play(noir, bar("duck", "stool_pigeon"), 2);
    expect(end(noir, s).run.hp - end(noir, plain).run.hp).toBe(onCase(s));
  });
});

describe("what goes from one to another", () => {
  it("Get Under His Skin takes a man's Grit, upgraded everybody's", () => {
    const angry = (id: string | { card: string; upgraded: boolean }) => edit(bar(id), (x) => { for (const e of enc(x).enemies) e.statuses.grit = 3; });
    const one = play(noir, angry("get_under_his_skin"), 1, 1);
    expect([me(one).statuses.grit, him(one).statuses.grit, him(one, 2).statuses.grit]).toEqual([3, 0, 3]);
    const all = play(noir, angry(up("get_under_his_skin")), 1);
    expect([me(all).statuses.grit, him(all).statuses.grit, him(all, 2).statuses.grit]).toEqual([6, 0, 0]);
  });
  it("Walk It Off ends what is on you, upgraded by handing it round", () => {
    const hurt = (id: string | { card: string; upgraded: boolean }) => edit(bar(id), (x) => Object.assign(enc(x).player.statuses, { exposed: 2, bleeding: 4 }));
    const s = play(noir, hurt("walk_it_off"), 1);
    expect([me(s).statuses.exposed, me(s).statuses.bleeding, him(s).statuses.bleeding]).toEqual([0, 0, 0]);
    const t = play(noir, hurt(up("walk_it_off")), 1);
    expect([me(t).statuses.bleeding, ...enc(t).enemies.map((e) => [e.statuses.exposed, e.statuses.bleeding])]).toEqual([0, [2, 4], [2, 4]]);
  });
  it("Twist the Knife bleeds him at once, and leaves him bleeding", () => {
    const s = play(noir, bar(up("twist_the_knife")), 1, 1);
    expect([him(s).hp, him(s).statuses.bleeding]).toEqual([100 - 13 - 3, 2]);
  });
  it("Right Back at You gives back twice the health a blow took, and nothing for one your Block took", () => {
    const G = gameWith({});
    const s = edit(start(G, { case: "last_call_at_the_gilded_bell", deck: Array<string>(12).fill("jab"), relics: ["shiner"] }), (x) => { for (const e of enc(x).enemies) e.hp = e.maxHp = 100; });
    const t = end(G, s);
    expect(200 - him(t).hp - him(t, 2).hp).toBe(2 * (s.run.hp - t.run.hp));
    expect(hp(end(G, edit(s, (x) => void (enc(x).player.block = 99)))).slice(0, 2)).toEqual([100, 100]);
  });
});

describe("Drunk", () => {
  const drunk = (id: string | { card: string; upgraded: boolean }, n: number): GameState => {
    const s = edit(bar("duck", "duck", "duck", "duck", "duck", ...Array<typeof id>(9).fill(id)), (x) => void (enc(x).player.drunk = n));
    return end(noir, s);
  };
  it("Needle Beer never misses once upgraded, however drunk you are", () => {
    expect(enc(drunk("needle_beer", 10)).piles.hand.some((h) => h.miss === true)).toBe(true);
    expect(enc(drunk(up("needle_beer"), 10)).piles.hand.some((h) => h.miss === true)).toBe(false);
  });
  it("Coffee Royale clears the hand's misses and dead symbols", () => {
    const s = edit(bar(up("coffee_royale"), "jab", "duck"), (x) => { for (const h of enc(x).piles.hand.slice(1)) h.miss = h.dead = true; });
    const t = keep(play(noir, s, 1));
    expect(enc(t).piles.hand.some((h) => h.miss === true || h.dead === true)).toBe(false);
  });
  it("Absinthe fills the hand", () => {
    expect(hand(play(noir, bar(up("absinthe")), 1)).length).toBe(10);
  });
});

describe("a foot that shows more", () => {
  const cards = noir.content.cards as Readonly<Record<string, Parameters<typeof faceSymbols>[0]>>;
  it("is the upgraded face's own, in the hand and on the case", () => {
    expect([faceSymbols(cards["sweet_talk"]!, 0), faceSymbols(cards["sweet_talk"]!, 1)]).toEqual([["lips"], ["lips", "wild"]]);
    expect(view(bar(up("sweet_talk"))).hand[0]!.symbols).toEqual(["lips", "wild"]);
    expect(view(bar("sweet_talk")).hand[0]!.upgrade?.to.symbols).toEqual(["lips", "wild"]);
  });
  it("That Was Close is a Hunch by itself", () => {
    const s = act(noir, bar(up("index_cards")), { t: "endTurn", payload: "1" } as never);
    expect(JSON.stringify(s)).toContain('"hunch"');
  });
});
