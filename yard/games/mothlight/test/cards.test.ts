import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState } from "../../../packages/core/src/index.ts";
import { cardKey, cards, GONE } from "../content/cards.ts";
import { enc, fight, legal, page, play, quiet, withEnergy } from "./table.ts";

const FILL = ["fold", "fold", "fold", "fold"];

// ---- what a card says, read by its words -------------------------------------------------------------------------

/** What comes later than the play, or only of something else, is not of this blow. */
const LATER = /\b(?:When this burns|Next turn|Each of your next|Whenever|Each time|From then on|When your turn|If (?:that|it) fells|Win holding|However you win|Until your next turn|Fireflies deal|For each kind of mark a card|Every other foe|Every third card|End your turn|When a card burns|After 4 other cards).*$/s;
/** What the reader below does not weigh: a number that a card burned, eaten or bled first makes another, and one that is said of each energy spent. */
const ELSE = /it burns|(?:damage|Block) equal to|burn a card.*card burned|burn [^.]* to gain|bleeds? at once|double your Block|Spend all but|Eat |Lose all|0 energy counts|once for each(?! card you play first:)|hit again for each/is;
type Told = { readonly hits: number[]; readonly either: readonly number[]; readonly all: boolean; readonly block: number };
function told(text: string, left: number): Told | null {
  const now = text.replace(LATER, "").replace(/With (\d)(?: or (\d))? energy left, ([^.]*)\./g, (_, a, b, what) => ([a, b].includes(String(left)) ? `${what}.` : ""));
  if (ELSE.test(now) || /now\.$/.test(text)) return null;
  const hits: number[] = [], numbers = (of: string) => [...of.matchAll(/\d+/g)].map(Number), times = (twice?: string, n?: string) => (twice ? 2 : Number(n ?? 1));
  const either = /Deal (\d+ or \d+) damage(?: to every foe)?(?: (twice)| (\d+) times)?/i.exec(now);
  if (either === null) for (const m of now.matchAll(/deal ([\d, ]+(?:and \d+)?) damage(?: \(halved\))?(?: to every foe)?(?:(?:: its Bleeding,)? (?:(twice)|(\d+) times))?/gi)) for (let i = 0; i < times(m[2], m[3]); i++) hits.push(...numbers(m[1]!));
  const more = /hit (?:again|(\d+) more times)/.exec(now);
  if (more !== null) hits.push(...Array.from({ length: Number(more[1] ?? 1) }, () => hits[0]!));
  return { hits, either: either === null ? [] : numbers(either[1]!).map((n) => n * times(either[2], either[3])), all: /to every foe/.test(now), block: [...now.matchAll(/gain (\d+) (?:Block|more\b)/gi)].reduce((n, m) => n + Number(m[1]), 0) };
}

// ---- the fights it is held in ------------------------------------------------------------------------------------

type Scene = { readonly room: string; readonly left: number; readonly lit?: number; readonly foes?: readonly number[]; readonly do?: (s: GameState) => GameState; readonly power?: string };
const one = [900], two = [900, 900];
const SCENES: Readonly<Record<string, Scene>> = {
  "two foes alike": { room: "1_pool", left: 1, lit: 2, foes: two },
  "energy to spare": { room: "1_pool", left: 4, foes: two },
  "Exposed, with Flame": { room: "1_steps", left: 1, do: (s) => { enc(s).enemies[0]!.statuses.exposed = 2; enc(s).player.statuses.grit = 3; return s; } },
  "a shut clam": { room: "1_slip", left: 4 },
  "Crust": { room: "2_shore", left: 1, lit: 1 },
  "a hide": { room: "2_porch", left: 4, lit: 1 },
  "fog": { room: "1_fog", left: 1 },
  "a wave": { room: "1_race", left: 4 },
  "a guard": { room: "1_pier", left: 1, foes: two },
  "two unlike": { room: "1_lock", left: 1, foes: two },
  "after two plays": { room: "1_pool", left: 4, foes: two, do: (s) => play(s, "play:2", "play:3") },
  "a foe that has met the name": { room: "3_chambers", left: 1, lit: 1 },
  "Round She Goes": { room: "1_pool", left: 1, foes: two, power: "goesround" },
  "Twin Stars": { room: "1_pool", left: 4, foes: two, power: "twins" },
};
/** Sootfall and Daybreak, which burn first and then strike, leave out of their number what the foe makes of it. */
const FACES = cards.filter((c) => c.type !== "junk" && !GONE.includes(c.id) && !["Sootfall", "Daybreak"].includes(c.name)).flatMap((c) => ([0, 1] as const).map((tier) => ({ c, tier, face: `${c.name}${tier === 1 ? "+" : ""}` })));
const read = new Set<string>();
/** Card 1 played on the first foe or on nobody, as it asks. */
const first = (s: GameState): GameState => play(s, legal(s).find((k) => `${k}:`.startsWith("play:1:"))!);

// KEEP 1 (2026-12-25): both sides of every card in each of these fights, by the words on its face there.
it.each(Object.entries(SCENES))("a card does what its face says: %s", (name, set) => {
  const base = fight(["fold", ...FILL, "fold", "fold", "fold", "fold", set.power ?? "fold", "dust", "dust", "dust", "fold"], { foes: one, ...set });
  // Card 7 is the same as the first, to be played before it where a foe learns names; card 10 is the Power of the scene.
  const { piles } = enc(base), [again, power] = [7, 10] as never[];
  for (const uid of [again, power] as never[]) { for (const from of [piles.window, piles.unseen]) from.splice(0, from.length, ...from.filter((x) => x !== uid)); piles.hand.push({ uid, paired: false }); }
  withEnergy(base, 20);
  const wrong: string[] = [];
  for (const { c, tier, face } of FACES) {
    let s = cloneState(base);
    for (const uid of [1, 7]) Object.assign(s.run.deck[uid as never]!, { card: c.id, tier });
    const press = (at: GameState, uid: number) => legal(at).find((k) => `${k}:`.startsWith(`play:${uid}:`));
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
    const before = page(s), card = held(), key = press(s, 1);
    if (card === undefined || key === undefined) continue;
    const says = told(card.text, set.left), where = `${face} against ${name}: ${card.text}`;
    // One aimed at foes who take it differently has the number of none of them until it is held over one.
    if (says === null || (before.enemies.length > 1 && !says.all && says.hits.length > 0 && ["a guard", "two unlike"].includes(name))) continue;
    // Twin Stars does the whole of it again, which a word beside the blow or the Block may make another number.
    const twice = set.power === "twins" ? 2 : 1;
    if (twice === 2 && /[a-z]{3}/i.test(card.text.replace(/Deal \d+ damage(?: to every foe)?(?: twice| \d+ times)?|Gain \d+ Block|Stays|Burns/g, ""))) continue;
    let after = play(s, key);
    // Asked to choose, it chooses nothing where it may.
    while (page(after).pending) after = play(after, legal(after).find((k) => k.startsWith("doneChoosing")) ?? legal(after)[0]!);
    read.add(face);
    const p = page(after), lost = p.enemies.map((e, i) => before.enemies[i]!.hp - e.hp), aim = before.enemies.findIndex((e) => key.endsWith(`:e${e.uid}`));
    const whole = twice * says.hits.reduce((n, x) => n + x, 0);
    const by = (a: number, b: number) => a - b, want = says.either.length > 0 ? [...says.either].sort(by) : lost.map((_, i) => (says.all || i === aim ? whole : 0));
    if ((says.either.length > 0 ? [...lost].sort(by) : lost).join() !== want.join()) wrong.push(`${where} It dealt ${lost.join(" and ")}, not ${want.join(" and ")}.`);
    if (p.block - before.block !== twice * says.block) wrong.push(`${where} It gave ${p.block - before.block} Block.`);
    if (!/energy(?! left)/.test(card.text) && before.energy - p.energy !== card.cost) wrong.push(`${where} It cost ${before.energy - p.energy}, not ${card.cost}.`);
  }
  expect(wrong).toEqual([]);
});
it("and most of the faces were read", () => {
  expect(FACES.length - read.size, FACES.map((f) => f.face).filter((f) => !read.has(f)).join(", ")).toBeLessThan(FACES.length / 6);
});

// KEEP 1, 31 (2026-12-25): the list of what is set for next turn, held against the same turn's end with nothing set.
it("what a card sets for next turn comes as the list says", () => {
  const base = fight(["fold", ...FILL, ...FILL, ...FILL], { room: "1_steps", foes: one, lit: 1 }), set = new Set<string>();
  const seen = (s: GameState) => { const p = page(s); return { damage: 900 - p.enemies[0]!.hp, block: p.block, energy: p.energy, flame: p.statuses["grit"] ?? 0, cards: p.hand.length }; };
  for (const { c, tier, face } of FACES) {
    let s = cloneState(base);
    Object.assign(s.run.deck[1 as never]!, { card: c.id, tier });
    if (!legal(withEnergy(s, 4)).some((k) => `${k}:`.startsWith("play:1:"))) continue;
    s = first(s);
    while (page(s).pending) s = play(s, legal(s).find((k) => k.startsWith("doneChoosing")) ?? legal(s)[0]!);
    const [line] = page(s).nextTurn, bare = structuredClone(quiet(s));
    // Two are said by what comes of them: the foes bleed, or a number for each card still to be played.
    if (line === undefined || /bleeds at once|for each card/.test(line)) continue;
    set.add(face);
    enc(bare).delayed = [];
    const n = (words: RegExp) => { const m = words.exec(line); return m === null ? 0 : m[1] === "a" ? 1 : Number(m[1]); }, then = seen(play(bare, "endTurn:"));
    expect(seen(play(s, "endTurn:")), `${face}: ${line}`).toEqual({
      damage: then.damage + n(/deal (\d+) damage/), block: then.block + n(/gain (\d+) Block/), energy: /down to 1 energy/.test(line) ? 1 : then.energy + n(/gain (\d+) energy/),
      flame: then.flame + n(/gain (\d+) Flame/), cards: then.cards + n(/draw (a|\d+) cards?/),
    });
  }
  expect(set.size).toBeGreaterThan(10);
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
    if (legal(s).some((k) => `${k}:`.startsWith("play:1:"))) expect(first(s).run.hp, face).toBe(s.run.hp);
  }
});

// KEEP 30 (2026-12-22): Letters Home played as the card that happens twice paid once, and a card that something else doubles used up Twin Stars.
it("what a card does as it burns happens twice too, and Twin Stars waits for a card that nothing else doubles", () => {
  const s = fight(["letters", "twins", ...FILL, ...FILL]), flame = (at: GameState) => page(at).statuses["grit"] ?? 0;
  expect(flame(play(s, "play:2", "play:1"))).toBe(2 * flame(play(s, "play:1")));
  const third = play(fight(["third", "twins", ...FILL, ...FILL]), "play:1", "play:2", "play:3"), once = block(play(fight(FILL), "play:1"));
  expect(block(third)).toBe(2 * once);
  expect(block(play(withEnergy(third, 3), "play:4"))).toBe(4 * once);
  const candle = play(withEnergy(fight(["twins", ...FILL, ...FILL], { relics: ["candle"] }), 3), "play:2", "play:1", "play:3");
  expect(block(candle)).toBe(3 * once);
  expect(block(play(withEnergy(candle, 3), "play:4"))).toBe(5 * once);
});
