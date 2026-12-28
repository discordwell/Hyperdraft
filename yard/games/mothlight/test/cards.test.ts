import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState } from "../../../packages/core/src/index.ts";
import { cards, GONE } from "../content/cards.ts";
import { enc, fight, FILL, flame, legal, lost, page, play, quiet, withEnergy } from "./table.ts";

// ---- what a card says, read by its words -------------------------------------------------------------------------

/** What comes later than the play, or only of something else, is not of this blow. */
const LATER = /\b(?:When this burns|Next turn|Each of your next|Whenever|Each time|From then on|When your turn|If (?:that|it) fells|Win holding|However you win|Until your next turn|Fireflies deal|For each kind of mark a card|Every other foe|Every third card|End your turn|When a card burns|After 4 other cards).*$/s;
/** What the reader below does not weigh: a number that a card burned, eaten or bled first makes another. */
const ELSE = /it burns|(?:damage|Block) equal to|burn a card.*card burned this turn|burn up to [^.]* to gain|bleeds? at once|Eat |Lose all|0 energy counts|once for each(?! card you play first:)|hit again for each/is;
/** So of these nobody reads a face, and of any other somebody does. The Powers among them neither hit nor block as they are played. */
const UNREAD = ["Anchor Light", "Blood in the Water", "Breakers", "Echo Chamber", "Fishhook", "Flying Cinders", "Moth-Eaten", "Moult", "Smoulder", "Tinderbox", "Urchin Spines"];
type Told = { readonly hits: number[]; readonly either: readonly number[]; readonly all: boolean; readonly block: number };
function told(text: string, left: number, had: number): Told | null {
  const now = text.replace(LATER, "").replace(/With (\d)(?: or (\d))? energy left, ([^.]*)\./g, (_, a, b, what) => ([a, b].includes(String(left)) ? `${what}.` : ""));
  if (ELSE.test(now) || /now\.$/.test(text)) return null;
  const hits: number[] = [], numbers = (of: string) => [...of.matchAll(/\d+/g)].map(Number), times = (twice?: string, n?: string) => (twice ? 2 : Number(n ?? 1));
  const either = /Deal (\d+ or \d+) damage(?: to every foe)?(?: (twice)| (\d+) times)?/i.exec(now);
  if (either === null) for (const m of now.matchAll(/deal ([\d, ]+(?:and \d+)?) damage(?: \(halved\))?(?: to every foe)?(?:(?:: its Bleeding,)? (?:(twice)|(\d+) times))?/gi)) for (let i = 0; i < times(m[2], m[3]); i++) hits.push(...numbers(m[1]!));
  const more = /hit (?:again|(\d+) more times)/.exec(now);
  if (more !== null) hits.push(...Array.from({ length: Number(more[1] ?? 1) }, () => hits[0]!));
  const each = /Spend all but 1 energy\. For each,/.test(now) ? left - 1 : 1, gained = each * [...now.matchAll(/gain (?:\d+ Flame and )?(\d+) (?:Block|more\b)/gi)].reduce((n, m) => n + Number(m[1]), 0);
  return { hits, either: either === null ? [] : numbers(either[1]!).map((n) => n * times(either[2], either[3])), all: /to every foe/.test(now), block: /Then double your Block/.test(now) ? 2 * gained + had : gained };
}

// ---- the fights it is held in ------------------------------------------------------------------------------------

type Scene = { readonly room: string; readonly left: number; readonly lit?: number; readonly foes?: readonly number[]; readonly do?: (s: GameState) => GameState; readonly power?: string };
const one = [900], two = [900, 900];
const SCENES: Readonly<Record<string, Scene>> = {
  "two foes alike": { room: "1_pool", left: 1, lit: 2, foes: two },
  "energy to spare": { room: "1_pool", left: 4, foes: two },
  "after two plays": { room: "1_pool", left: 4, foes: two, do: (s) => play(s, "play:2", "play:3") },
  "Exposed, with Flame": { room: "1_steps", left: 1, do: (s) => { enc(s).enemies[0]!.statuses.exposed = 2; enc(s).player.statuses.grit = 3; return s; } },
  "a foe with Flame": { room: "1_steps", left: 4, foes: one, do: (s) => { enc(s).enemies[0]!.statuses.grit = 3; return s; } },
  "a shut clam": { room: "1_slip", left: 4 },
  "Crust": { room: "2_shore", left: 1, lit: 1 },
  "a hide": { room: "2_porch", left: 4, lit: 1 },
  "fog": { room: "1_fog", left: 1 },
  "a wave": { room: "1_race", left: 4 },
  "a guard": { room: "1_pier", left: 1, foes: two },
  "two unlike": { room: "1_lock", left: 1, foes: two },
  "a foe that has met the name": { room: "3_chambers", left: 1, lit: 1 },
  // Sootfall said 51 and did 69: its number left out the cards that lay burned (a reader's whole run, 2026-12-25).
  "cards that lie burned": { room: "1_pool", left: 4, foes: two, do: (s) => { const { piles } = enc(s); piles.exhausted.push(...piles.unseen.splice(0, 4)); return s; } },
  "Round She Goes": { room: "1_pool", left: 1, foes: two, power: "goesround" },
  "Twin Stars": { room: "1_pool", left: 4, foes: two, power: "twins" },
};
const FACES = cards.filter((c) => c.type !== "junk" && !GONE.includes(c.id)).flatMap((c) => ([0, 1] as const).map((tier) => ({ c, tier, face: `${c.name}${tier === 1 ? "+" : ""}` })));
/** The key that plays a card of the hand, on the first foe or on nobody, as it asks. */
const press = (s: GameState, uid = 1) => legal(s).find((k) => `${k}:`.startsWith(`play:${uid}:`));
/** Card 1 played, by this key where one is named; asked to choose, it chooses nothing where it may. */
function first(s: GameState, key = press(s)!): GameState {
  let after = play(s, key);
  while (page(after).pending) after = play(after, legal(after).find((k) => k.startsWith("doneChoosing")) ?? legal(after)[0]!);
  return after;
}

const readable = new Set<string>();
// KEEP 1 (2026-12-25): both sides of every card in each of these fights, by the words on its face there.
it.each(Object.entries(SCENES))("a card does what its face says: %s", (name, set) => {
  // Card 7 is the same as the first, to be played before it where a foe learns names; card 10 is the Power of the scene.
  const base = withEnergy(fight([...FILL, ...FILL, "fold", set.power ?? "fold", "dust", "dust", "dust", "fold"], { foes: one, ...set }), 20), { piles } = enc(base), wrong: string[] = [];
  for (const uid of [7, 10] as never[]) { for (const from of [piles.window, piles.unseen]) from.splice(0, from.length, ...from.filter((x) => x !== uid)); piles.hand.push({ uid, paired: false }); }
  let read = 0;
  for (const { c, tier, face } of FACES) {
    let s = cloneState(base);
    for (const uid of [1, 7]) Object.assign(s.run.deck[uid as never]!, { card: c.id, tier });
    if (set.power !== undefined) s = play(s, "play:10");
    if (set.do !== undefined) s = set.do(s);
    if (name.includes("met the name")) {
      if (c.type !== "attack" || press(s, 7) === undefined) continue;
      s = play(s, press(s, 7)!);
      if (page(s).pending) continue;
    }
    // The energy it leaves is the scene's, whatever it costs now.
    const held = () => page(s).hand.find((h) => h.uid === 1);
    for (let i = 0; i < 2; i++) withEnergy(s, (held()?.cost ?? 0) + set.left);
    const before = page(s), card = held(), key = press(s);
    if (card === undefined || key === undefined) continue;
    const says = told(card.text, set.left, before.block);
    if (says === null) continue;
    // One aimed at foes who take it differently says what each of them takes.
    if (before.enemies.length > 1 && !says.all && says.hits.length + says.either.length > 0) {
      const hp = (x: GameState, foe: number) => page(x).enemies.find((e) => e.uid === foe)?.hp ?? 0;
      const took = [...new Set(before.enemies.flatMap((e) => { const k = legal(s).find((l) => l === `play:1:e${e.uid}`); return k === undefined ? [] : [hp(s, e.uid) - hp(first(s, k), e.uid)]; }))].sort((x, y) => x - y);
      if (took.length > 1) {
        read++;
        readable.add(face);
        if (took.join() !== says.either.join()) wrong.push(`${face}: "${card.text}" It took ${took.join(" or ")}.`);
        continue;
      }
    }
    // Twin Stars does the whole of it again: a card that counts what its first time made comes to another number.
    const twice = set.power === "twins" ? 2 : 1;
    if (twice === 2 && /(?::|double) your Block|burned pile|set for next turn|Spend all/.test(card.text)) continue;
    read++;
    readable.add(face);
    const p = page(first(s)), whole = twice * says.hits.reduce((n, x) => n + x, 0), sorted = (of: readonly number[]) => (says.either.length > 0 ? [...of].sort((a, b) => a - b) : of);
    const did = { damage: sorted(p.enemies.map((e, i) => before.enemies[i]!.hp - e.hp)).join(" and "), block: p.block - before.block, cost: before.energy - p.energy };
    const want = {
      damage: sorted(says.either.length > 0 ? says.either : before.enemies.map((e) => (says.all || key.endsWith(`:e${e.uid}`) ? whole : 0))).join(" and "),
      block: twice * says.block, cost: /energy(?! left)/.test(card.text) ? did.cost : card.cost,
    };
    if (JSON.stringify(did) !== JSON.stringify(want)) wrong.push(`${face}: "${card.text}" It did ${JSON.stringify(did)}, not ${JSON.stringify(want)}.`);
  }
  expect(wrong).toEqual([]);
  expect(read, "faces read").toBeGreaterThan(FACES.length / 5);
});

it("and every face has been read there, but for those named", () => {
  expect(FACES.map((f) => f.face).filter((f) => !readable.has(f) && !UNREAD.includes(f.replace("+", "")))).toEqual([]);
});

// KEEP 1 (2026-12-25): Sea Sparkle+ said "Gain 1 energy" and gave one for each kind of mark, and so did Red Buoy+ with its card (a reader's whole run).
it("a card gives the energy, the Flame and the cards its face says, at a foe with three kinds of mark", () => {
  const base = withEnergy(fight([...FILL, ...FILL, ...FILL], { room: "1_steps", foes: one, lit: 1 }), 9), wrong: string[] = [], read: string[] = [];
  Object.assign(enc(base).enemies[0]!.statuses, { exposed: 1, shaken: 1, bleeding: 3 });
  for (const { c, tier, face } of FACES) {
    const s = cloneState(base);
    Object.assign(s.run.deck[1 as never]!, { card: c.id, tier });
    const before = page(s), card = before.hand.find((h) => h.uid === 1), key = press(s);
    if (card === undefined || key === undefined) continue;
    const now = card.text.replace(LATER, "").replace(/With \d+(?: or (?:\d|more))? (?:energy left|Block), [^.]*\.|, or [^.]* while your lantern is dark/g, "");
    if (ELSE.test(now) || /Burn (?:a|up|any|your)|[Ff]or each,|Fire(?:fly|flies)|for each time|from your hand|Lose /.test(now)) continue;
    const n = (words: RegExp) => { const m = words.exec(now); return m === null ? 0 : m[1] === "a" ? 1 : Number(m[1]); };
    const cards = n(/draw (a|\d+) cards?/i), energy = n(/gain (\d+) energy/i), says = { cards: /draw as many cards/.test(now) ? energy : cards, energy, flame: /gain as much Flame/.test(now) ? cards : n(/gain (\d+) Flame/i) };
    if (says.cards + says.energy + says.flame === 0) continue;
    read.push(face);
    const after = first(s), p = page(after), did = { cards: p.hand.length - before.hand.length + 1, energy: p.energy - before.energy + card.cost!, flame: flame(after) - flame(s) };
    if (JSON.stringify(did) !== JSON.stringify(says)) wrong.push(`${face}: "${card.text}" It did ${JSON.stringify(did)}, not ${JSON.stringify(says)}.`);
  }
  expect(wrong).toEqual([]);
  expect(read).toEqual(expect.arrayContaining(["Sea Sparkle+", "Red Buoy+"]));
});

// KEEP 1, 31 (2026-12-25): the list of what is set for next turn, held against the same turn's end with nothing set.
it.each(["1_steps", "1_slip"])("what a card sets for next turn comes as the list says, in %s", (room) => {
  const base = fight(["fold", ...FILL, ...FILL, ...FILL], { room, foes: one, lit: 1 }), set = new Set<string>();
  const seen = (s: GameState) => { const p = page(s); return { damage: lost(s)[0]!, block: p.block, energy: p.energy, flame: flame(s), cards: p.hand.length }; };
  for (const { c, tier, face } of FACES) {
    let s = cloneState(base);
    Object.assign(s.run.deck[1 as never]!, { card: c.id, tier });
    if (press(withEnergy(s, 4)) === undefined) continue;
    // The turn ends on exactly 1 energy, which gives Flame: Ripples said 17 and struck for 19 (2026-12-27).
    s = withEnergy(first(s), 1);
    const [line] = page(s).nextTurn, bare = structuredClone(quiet(s));
    // One is said by what comes of it: the foes bleed. High Water does its own twice.
    if (line === undefined || /bleeds at once/.test(line) || c.name === "High Water") continue;
    set.add(face);
    enc(bare).delayed = [];
    const n = (words: RegExp) => { const m = words.exec(line); return m === null ? 0 : m[1] === "a" ? 1 : Number(m[1]); }, then = seen(play(bare, "endTurn:"));
    expect(seen(play(s, "endTurn:")), `${face}: ${line}`).toEqual({
      damage: then.damage + n(/deal (\d+) damage/) + (/plus your Flame then/.test(line) ? flame(s) + then.flame - flame(bare) : 0), block: then.block + n(/gain (\d+) Block/), energy: /down to 1 energy/.test(line) ? 1 : then.energy + n(/gain (\d+) energy/),
      flame: then.flame + n(/gain (\d+) Flame/), cards: then.cards + n(/draw (a|\d+) cards?/),
    });
  }
  expect(set.size).toBeGreaterThan(10);
});

// KEEP 1 (2026-12-25): beside a shut clam Driftwood said 10 for its burning, and 5 landed; in fog St. Elmo's Fire, which burns itself, said 14, and 7 landed.
it.each(["1_slip", "1_fog", "1_steps", "2_shore", "3_chambers"])("a card does as it burns what its face says of that, in %s", (room) => {
  const wood = fight(["driftwood", "feed", ...FILL], { room, foes: one }), elmo = withEnergy(fight(["elmo", ...FILL], { room, foes: one }), 2);
  const says = (s: GameState) => [...page(s).hand.find((c) => c.uid === 1)!.text.matchAll(/deal (\d+)/gi)].map((m) => Number(m[1]));
  expect(lost(play(wood, "play:2", "chooseCard:1"))).toEqual([says(wood)[1]]);
  expect(lost(play(elmo, "play:1:e1"))).toEqual([says(elmo)[0]! + says(elmo)[1]!]);
});

const block = (s: GameState): number => page(s).block;

// KEEP 34 (2026-12-23): "Order is the whole puzzle, and why the number moves stands only in the box I get by pointing."
it("First Light falls and Afterglow rises with each card played before it, and the face says why, and where the number is halved", () => {
  const s = fight(["beam", "wake", ...FILL], { room: "1_steps", foes: one }), then = play(s, "play:3"), shut = fight(["beam", "wake", ...FILL], { room: "1_slip", foes: one });
  const says = (at: GameState, i: number) => page(at).hand.find((c) => c.uid === i)!.text, deals = (at: GameState, i: number) => Number(/Deal (\d+)/.exec(says(at, i))![1]);
  expect(deals(then, 1)).toBeLessThan(deals(s, 1));
  expect(deals(then, 2)).toBeGreaterThan(deals(s, 2));
  for (const at of [s, then]) expect([says(at, 1), says(at, 2)]).toEqual([expect.stringContaining("for each energy left"), expect.stringContaining("for each card you play first")]);
  expect([says(shut, 1), says(s, 1)]).toEqual([expect.stringContaining("(halved)"), expect.not.stringContaining("(halved)")]);
  // A hide took 4 off a hit of 8, and the face said "(halved)" (a new player, 12-28).
  const hide = withEnergy(fight(["beam", ...FILL], { room: "2_porch", foes: one }), 1), faces = Array.from({ length: 13 }, (_, grit) => { const at = cloneState(hide); enc(at).player.statuses.grit = grit; return says(at, 1); });
  expect(faces.filter((face) => face.includes("(halved)"))).toEqual([]);
});

// KEEP 61 (2026-12-22): a foe's own Flame gave Urchin Spines a hit more; 12-24: two cards that burned counted as one for Feeding Frenzy.
it("a foe's Flame is no mark, each card that marks a foe counts by itself, and the clam halves only cards you play", () => {
  const spines = (flames: number) => { const s = fight(["spines", ...FILL], { foes: one }); enc(s).enemies[0]!.statuses.grit = flames; return lost(play(s, "play:1:e1")); };
  expect(spines(3)).toEqual(spines(0));
  // The Penny Clam halved what was set for this turn, though it takes half only from the cards you play (12-24).
  const [clam, eel] = ["1_slip", "1_steps"].map((room) => lost(play(quiet(fight(["comet", ...FILL, ...FILL], { room, foes: one })), "play:1", "endTurn:")));
  expect(clam).toEqual(eel);
  const s = play(withEnergy(fight(["shoal", "kiln", "rocksalt", "rocksalt", ...FILL], { room: "1_pool", foes: one }), 9), "play:1", "play:2");
  const by = (...keys: string[]) => lost(play(s, ...keys))[0]! - lost(s)[0]!;
  expect(by("chooseCard:3", "chooseCard:4")).toBe(2 * by("chooseCard:3", "doneChoosing"));
});

// KEEP 61 (2026-12-22, 2026-12-24): two cards a turn happened twice, and one long turn won every fight; the Fee let a light go that a card put out.
it("the Black Candle doubles one card a turn, with 2 energy counted as 1 too, and the Lamplighter's Fee keeps the last light a card puts out", () => {
  const blocks = (...relics: string[]) => block(play(fight(FILL, { relics }), "play:1", "play:2"));
  expect(blocks("candle", "doublewick")).toBe(blocks("doublewick") + blocks() / 2);
  const lights = (gold: number) => { const s = withEnergy(fight(["ends", ...FILL], { relics: ["fee"], lit: 1 }), 5); s.run.gold = gold; return (enc(play(s, "play:1")).mech!["wick"] as unknown as { lit: number }).lit; };
  expect([lights(9), lights(0)]).toEqual([1, 0]);
});

// KEEP 24 (2026-12-22): each Firefly drew a card as it burned, and with Ash Moths the turn never ended.
it("Tinderbox draws nothing for a Firefly that burns", () => {
  const s = play(fight(["tinder", "ashmoths", ...FILL, ...FILL, ...FILL]), "play:1", "chooseCard:3", "play:2", "chooseCard:4", "chooseCard:5"), { hand } = page(s);
  expect(page(play(s, `play:${hand.find((c) => c.name === "Firefly")!.uid}:e1`)).hand).toHaveLength(hand.length - 1);
});

// KEEP 28 (2026-12-24): Kingfisher at a foe with spines, after Look Over There, stopped the game.
it("each attack at a foe with spines ends, and after Look Over There the pricks land on the foe", () => {
  const base = play(withEnergy(fight(["fold", "lookthere", ...FILL], { room: "3_trench", foes: two }), 9), "play:2:e1");
  // One takes the foe's Flame, and with it what drew the pricks.
  for (const { c, tier, face } of FACES.filter((f) => f.c.type === "attack" && f.c.name !== "Moth to a Flame")) {
    const s = cloneState(base);
    Object.assign(s.run.deck[1 as never]!, { card: c.id, tier });
    enc(s).player.block = 0;
    if (press(s) !== undefined) expect(first(s).run.hp, face).toBe(s.run.hp);
  }
});

// KEEP 30 (2026-12-22): Letters Home played as the card that happens twice paid once, and a card that something else doubles used up Twin Stars.
it("what a card does as it burns happens twice too, and Twin Stars waits for a card that nothing else doubles", () => {
  const s = fight(["letters", "twins", ...FILL, ...FILL]);
  expect(flame(play(s, "play:2", "play:1"))).toBe(2 * flame(play(s, "play:1")));
  const third = play(fight(["third", "twins", ...FILL, ...FILL]), "play:1", "play:2", "play:3"), once = block(play(fight(FILL), "play:1"));
  expect(block(third)).toBe(2 * once);
  expect(block(play(withEnergy(third, 3), "play:4"))).toBe(4 * once);
  const candle = play(withEnergy(fight(["twins", ...FILL, ...FILL], { relics: ["candle"] }), 3), "play:2", "play:1", "play:3");
  expect(block(candle)).toBe(3 * once);
  expect(block(play(withEnergy(candle, 3), "play:4"))).toBe(5 * once);
});
