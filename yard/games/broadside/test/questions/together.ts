// Proofs of the answers in wiki/questions.ts, by their ids: how one card, part or rule meets another. test/wiki-questions.test.ts
// plays them all. A table is laid by hand, and from there on only the game's own `step` is played, his orders among them
// (`his:`). Every proof shows the contrast too: what would happen without the thing asked about. Places are told from the
// middle of a great ship, [spaces ahead, spaces to starboard].

import { expect } from "vitest";
import { fight } from "../../content/run.ts";
import { CARDS, FLIGHTS, FOES, num, PARTS, RULES } from "../../wiki/questions.ts";
import type { Proofs } from "../helpers/proof.ts";

// ---- the table ----------------------------------------------------------------------------------------------------------

type At = readonly [ahead: number, starboard: number];
type Act = { t: string; id?: string; to?: string; by?: string; how?: string; why?: string; card?: string; n?: number; dmg?: number; cost?: number; bay?: number; cells?: number[][]; piece?: { id: string; kind: string; mine: boolean } };
type Bay = { card: string; what: string; hull: number } | null;
type Small = { id: number; card: string; x: number; y: number; on: number | string | null; hull: number; fuel: number | null; load: number; rests?: number; [k: string]: unknown };
type Torp = { id: number; kind: string; card: string; mine: number; x: number; y: number; face: number };
type Foe = { id: number; kind: string; x: number; y: number; face: number; to: { x: number; y: number } | null; [k: string]: unknown };
type Great = { x: number; y: number; face: number; lights: number; orders: number; parts: string[]; hand: { uid: string; id: string }[]; deck: string[]; pile: string[]; bays: Bay[]; guns: (string | null)[]; ships: Small[]; speed: number; helm: unknown };
type State = Great & { him: Great; torps: Torp[]; foes: Foe[]; rubble: number[]; next: number; ox: number; oy: number; waits?: number };

const BOARD = 44;
const WAYS = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;
const NONE = (): null[] => Array<null>(6).fill(null);
const cell = (g: Great, [t, o]: At): [number, number] => { const [dx, dy] = WAYS[g.face]!; return [g.x + t * dx - o * dy, g.y + t * dy + o * dx]; };
const from = (g: Great, x: number, y: number): [number, number] => { const [dx, dy] = WAYS[g.face]!; const [a, b] = [x - g.x, y - g.y]; return [a * dx + b * dy, b * dx - a * dy]; };
const bare = () => ({ helm: null, hand: [], deck: [], pile: [], ships: [], bays: NONE(), guns: NONE(), tube: null, shut: NONE(), shuts: NONE(), parts: [], lights: 40, lightsMax: 40 });

/** She and a captain with nothing out, nothing in a bay and no part. at: his middle, seen from hers; face: 0 the way she looks, 1 to her starboard, 2 against her, 3 to her port. */
function match(at: At = [0, 6], face = 0): State {
  const s = structuredClone(fight.start(1, "match.headlong", "hard", { deck: ["gun"] })) as unknown as State;
  Object.assign(s, bare(), { rubble: [], torps: [], foes: [], late: [], x: 20, y: 20, face: 0 });
  const [x, y] = cell(s, at);
  Object.assign(s.him, bare(), { x, y, face });
  return s;
}
/** She and small foes, no captain: [kind, where its corner lies, face, whatever else]. A foe that is told nothing stays where it is. */
function small(...foes: readonly (readonly [kind: string, at: At, face: number, more?: object])[]): State {
  const none = Object.keys(fight.FOES_OF).find((id) => !fight.MATCHES.some((m) => m.id === id))!;
  const s = structuredClone(fight.start(1, none, "hard", { deck: ["gun"] })) as unknown as State;
  Object.assign(s, bare(), { rubble: [], torps: [], late: [], chains: [], many: 0, x: 20, y: 20, face: 0 });
  s.foes = foes.map(([kind, at, face, more = {}]) => { const [x, y] = cell(s, at); return { id: s.next++, kind, x, y, face, held: 0, aims: 0, count: 0, slow: 0, took: 0, had: 0, to: null, ...more }; });
  return s;
}
/** A small ship of `own`, out at a place told from `by`. on: whom it is with, "him" the other great ship. */
function out(s: State, own: Great, card: string, by: Great, at: At, more: object = {}): Small {
  const K = CARDS[card] as unknown as Readonly<Record<string, number | string | undefined>>;
  const [x, y] = cell(by, at);
  const p: Small = { id: s.next++, kind: K["of"] ?? card, card, x, y, face: 0, hull: K["hull"] as number, of: K["hull"], go: K["go"], fuel: (K["fuel"] as number | undefined) ?? null, load: (K["loads"] as number | undefined) ?? 0, guard: K["guards"] ?? 0, sent: 0, on: null, at: null, keep: from(own, x, y), prey: null, boarded: 0, age: 1, struck: 0, ...more };
  own.ships.push(p);
  return p;
}
/** One of hers at a bay of his: 0 to 2 port from the bow, 3 to 5 starboard; row: which space of it. */
const atHim = (s: State, card: string, at: At, more: object = {}): Small => { const p = out(s, s, card, s.him, at, { on: "him", ...more }); p["keep"] = at; p["at"] = bayAt(at); return p; };
/** One of his at a bay of hers. */
const atHer = (s: State, card: string, at: At, more: object = {}): Small => { const p = out(s, s.him, card, s, at, { on: "him", ...more }); p["keep"] = at; p["at"] = bayAt(at); return p; };
const bayAt = ([t, o]: At): number | string => (Math.abs(o) < 2 ? (t > 0 ? "bow" : "stern") : (o < 0 ? 0 : 3) + (t >= 2 ? 0 : t >= -1 ? 1 : 2));
/** A torpedo or a mine that is out, `mine` hers. face: which way it runs, seen as `match` has it. */
function runs(s: State, mine: 0 | 1, at: At, face: number, card = "torpedo"): Torp {
  const K = CARDS[card] as unknown as Readonly<Record<string, number | undefined>>;
  const [x, y] = cell(s, at);
  const p = { id: s.next++, kind: K["mine"] === 1 ? "mine" : "torpedo", card, mine, x, y, face, n: K["hits"], run: K["run"] ?? 0, turns: 0, hull: K["hull"] ?? 1 };
  s.torps.push(p);
  return p;
}
const holds = (g: Great, b: number, card: string): void => { const K = CARDS[card] as unknown as Readonly<Record<string, number | undefined>>; g.bays[b] = { card, what: K["gun"] ? "gun" : K["torp"] ? "torpedo" : K["mine"] ? "mine" : "out", hull: K["ship"] ? K["hull"]! : 1 }; };
/** These cards lie in this hand, `h0`, `h1` and so on. */
const deals = (g: Great, ...ids: string[]): void => { g.hand = ids.map((id, i) => ({ uid: `h${i}`, id })); };
const id = (p: { id: number }): string => `s${p.id}`;

// ---- a turn -------------------------------------------------------------------------------------------------------------

type Played = { readonly s: State; readonly acts: readonly Act[] };
function press(s: State, ...keys: string[]): Played {
  const acts: Act[] = [];
  for (const key of keys) { const r = fight.step(s as never, key); s = r.state as unknown as State; acts.push(...(r.events as Act[])); }
  return { s, acts };
}
/** A turn: his orders first, where he is there, then hers, then End turn. */
const turn = (s: State, keys: readonly string[] = [], his: readonly string[] = []): Played => press(s, ...(s.waits ? [`his:${his.join(";")}`] : []), ...keys, "end");
/** The keys that lie open to her now. */
const open = (s: State): string[] => fight.legal(s as never).map((k) => k.key);
/** Turns with no order at all: what happened in each. */
function turns(s: State, n: number): readonly Played[] { const all: Played[] = []; for (let i = 0; i < n; i++) { const r = turn(s); all.push(r); s = r.s; } return all; }

const hisHull = (was: State, r: Played): number => was.him.lights - r.s.him.lights;
const herHull = (was: State, r: Played): number => was.lights - r.s.lights;
/** What a ship did: each hit, shove or turn of boarding. */
const works = (r: Played, p: { id: number }, how?: string): readonly Act[] => r.acts.filter((e) => e.t === "work" && e.id === id(p) && (how === undefined || e.how === how));
/** What each gun of hers brought, by its card. */
const shots = (r: Played): readonly (readonly [string, number])[] => r.acts.flatMap((e) => (e.t === "hit" && e.to !== "me" && e.by !== undefined && CARDS[e.by]?.brings !== undefined ? [[e.by, e.n!] as const] : []));
const gone = (r: Played, who: string): string | undefined => r.acts.find((e) => e.t === "gone" && e.id === who)?.why;
const has = (s: State, p: { id: number }): Small | undefined => [...s.ships, ...(s.him as Great | null)?.ships ?? []].find((q) => q.id === p.id);
const when = (r: Played, is: (e: Act) => boolean): number => r.acts.findIndex(is);
const place = (s: State, q: { x: number; y: number }): [number, number] => [q.x + s.ox, q.y + s.oy];
const apart = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

const AGAIN = ["card:h0:me"];
const CORVETTE = num("corvette", "hits");
const TORPEDO = num("torpedo", "hits");
const GUN = num("gun", "brings");
const ALONE = GUN + num("gun", "alone");
const ARMOR = RULES.armor.port;
/** Beside his port side, at the middle bay and at the one before it: with him to her starboard, the side he shows her. */
const MIDDLE: At = [0, -2];
const BEFORE: At = [2, -2];

export const PROOFS: Proofs = {
  // ---- Again, and working twice --------------------------------------------------------------------------------------------
  "again-and-twice": {
    says: "no", shows: "a Corvette is told to work twice, then Again is played: the order is back, and it hits twice",
    run: () => {
      const s = match(), p = atHim(s, "corvette", BEFORE);
      deals(s, "again");
      const told = press(s, "his:", `twice:${id(p)}`).s;
      expect(told.orders).toBe(s.orders - RULES.twice);
      const both = press(told, ...AGAIN).s;
      expect(both.orders).toBe(told.orders - num("again", "cost") + RULES.twice);
      expect(open(both)).not.toContain(`twice:${id(p)}`);
      expect(works(press(both, "end"), p, "hit")).toHaveLength(2);
    },
  },
  "twice-home-again": {
    says: "fact", shows: "Fighters and a Corvette that rest are brought aboard and sent out again: the Fighters hit in that turn, the Corvette in the next, when it would have worked anyway",
    run: () => {
      const tired = (card: string) => { const s = match(); const p = atHim(s, card, MIDDLE); const r = turn(s, [`twice:${id(p)}`]); expect(works(r, p, "hit")).toHaveLength(2); return { s: press(r.s, "his:").s, p }; };
      const hit = (r: Played): boolean => r.acts.some((e) => e.t === "work" && e.how === "hit");
      const again = (card: string) => {
        const { s, p } = tired(card), rests = press(s, "end");
        expect(hit(rests)).toBe(false);
        expect(hit(turn(rests.s))).toBe(true);
        const home = open(s).find((k) => k.startsWith(`send:${id(p)}:b`))!, aboard = press(s, home).s, card1 = aboard.hand.find((c) => c.id === card)!;
        const back = press(aboard, `card:${card1.uid}:4`).s;
        expect(back.orders).toBe(s.orders - num(card, "cost"));
        return back;
      };
      const flown = again("fighters");
      expect(hit(press(flown, `send:${id(flown.ships[0]!)}:him:1`, "end"))).toBe(true);
      const sailed = again("corvette");
      expect(sailed.ships).toHaveLength(0);
      expect(hit(press(sailed, "end"))).toBe(false);
    },
  },
  // ---- Bombers ------------------------------------------------------------------------------------------------------------
  "bombers-with-again": {
    says: "no", shows: "Bombers and a Corvette at him under Again, a Repair Ship beside them: the Corvette hits twice, the Bombers once, and are loaded when the turn is over",
    run: () => {
      const s = match(), b = atHim(s, "bombers", MIDDLE), c = atHim(s, "corvette", BEFORE);
      atHim(s, "tender", [1, -2]);
      deals(s, "again");
      const r = turn(s, AGAIN);
      expect(works(r, c, "hit")).toHaveLength(2);
      expect(works(r, b, "hit").map((e) => e.n)).toEqual([num("bombers", "hits")]);
      expect(has(r.s, b)!.load).toBe(1);
      expect(open(press(s, "his:").s)).not.toContain(`twice:${id(b)}`);
    },
  },
  "bombers-every-turn": {
    says: "fact", shows: "Bombers at him for three turns: alone they hit once, with a Repair Ship two spaces off three times, three spaces off once; Bombers+ two spaces from her three times",
    run: () => {
      const hits = (card: string, off: number, more?: (s: State) => void) => { const s = match([0, off]); const b = atHim(s, card, MIDDLE); more?.(s); return turns(s, 3).map((r) => works(r, b, "hit").length); };
      const near = num("tender", "mends");
      expect(hits("bombers", 8)).toEqual([1, 0, 0]);
      expect(hits("bombers", 8, (s) => atHim(s, "tender", [near, -2]))).toEqual([1, 1, 1]);
      expect(hits("bombers", 8, (s) => atHim(s, "tender", [near + 1, -2]))).toEqual([1, 0, 0]);
      const close = num("bombers2", "beside") + 1 + 2;
      expect(hits("bombers2", close)).toEqual([1, 1, 1]);
      expect(hits("bombers2", close + 1)).toEqual([1, 0, 0]);
      expect(hits("bombers", close)).toEqual([1, 0, 0]);
    },
  },
  // ---- the Boarding Pod ---------------------------------------------------------------------------------------------------
  "pod-in-one-turn": {
    says: "yes", shows: "a Pod beside a Gunship, and one beside his Corvette: one turn is not enough, one turn worked twice is, by an order or by Again",
    run: () => {
      const foe = () => { const s = small(["gunboat", [0, 4], 3]); const p = out(s, s, "boat", s, [2, 4], { on: s.foes[0]!.id }); return { s, p, it: `f${s.foes[0]!.id}` }; };
      const his = () => { const s = match(); const c = atHer(s, "corvette", [0, 2]); const p = out(s, s, "boat", s, [0, 3], { on: c.id }); return { s, p, it: id(c) }; };
      for (const lay of [foe, his]) for (const [keys, taken] of [[[], false], [["twice"], true], [AGAIN, true]] as const) {
        const { s, p, it } = lay();
        deals(s, "again");
        expect(gone(turn(s, keys.map((k) => (k === "twice" ? `twice:${id(p)}` : k))), it) === "taken").toBe(taken);
      }
    },
  },
  "pod-any-ship-of-his": {
    says: "fact", shows: "a Pod two turns beside each kind of small ship he can have: each is taken; a Carrier, a small foe of size 8, is not",
    run: () => {
      const kinds = Object.keys(CARDS).filter((c) => (CARDS[c] as { ship?: number }).ship === 1 && c !== "claw");
      expect(kinds).toEqual(expect.arrayContaining(["fighters", "corvette", "frigate", "destroyer"]));
      for (const kind of kinds) {
        const s = match([0, 12]), q = atHer(s, kind, [0, 2]);
        out(s, s, "boat", s, [0, 3], { on: q.id });
        const [first, second] = turns(s, num("boat", "boards"));
        expect([kind, gone(first!, id(q)), gone(second!, id(q))]).toEqual([kind, undefined, "taken"]);
      }
      const s = small(["carrier", [0, 4], 3, { held: 9 }]);
      out(s, s, "boat", s, [2, 4], { on: s.foes[0]!.id });
      expect(turns(s, 3).some((r) => gone(r, `f${s.foes[0]!.id}`) !== undefined)).toBe(false);
    },
  },
  // ---- flights ------------------------------------------------------------------------------------------------------------
  "fighters-meet": {
    says: "fact", shows: "her Fighters are sent to his. Sent at each other both are gone, and so they are when his lie there with nobody; when his are at her side, or with a Corvette of hers, only his are",
    run: () => {
      const meet = (his: "sent" | "nobody" | "her" | "Corvette") => {
        const s = match([0, 16]), q = his === "her" ? atHer(s, "fighters", [0, 2]) : out(s, s.him, "fighters", s, [0, 6]), p = out(s, s, "fighters", s, [0, his === "her" ? 3 : 7]);
        if (his === "sent") q.on = p.id;
        if (his === "Corvette") q.on = out(s, s, "corvette", s, [0, 5], { hull: 9 }).id;
        const r = turn(s, [`send:${id(p)}:${id(q)}`]);
        return [gone(r, id(p)), gone(r, id(q))];
      };
      expect([meet("sent"), meet("nobody")]).toEqual([["destroyed", "destroyed"], ["destroyed", "destroyed"]]);
      expect([meet("her"), meet("Corvette")]).toEqual([[undefined, "destroyed"], [undefined, "destroyed"]]);
    },
  },
  "drones-places": {
    says: "yes", shows: "Drones laid with three ships out leave as two flights; with four out they stay in the bay until one of those is home",
    run: () => {
      const with1 = (n: number) => { const s = match([0, 16]); for (let i = 0; i < n; i++) out(s, s, "corvette", s, [i - 1, -3]); deals(s, "drones"); return turn(s, ["card:h0:4"]).s; };
      const drones = (s: State): number => s.ships.filter((p) => p.card === "drones").length;
      const three = with1(3), four = with1(4);
      expect([drones(three), three.ships.length, three.bays[4]]).toEqual([2, 5, null]);
      expect([drones(four), four.ships.length, four.bays[4]?.card]).toEqual([0, 4, "drones"]);
      const home = press(four, "his:").s, key = open(home).find((k) => k.startsWith(`send:${id(home.ships[0]!)}:b`))!;
      expect(drones(press(home, key, "end").s)).toBe(2);
    },
  },
  "lead-counts-idle": {
    says: "yes", shows: "a Lead Flight at his middle bay alone, and with empty Bombers, a Repair Ship and a Corvette that rests beside it, and with one of them at his bow",
    run: () => {
      const lead = (...others: readonly (readonly [string, object])[]) => { const s = match(); const p = atHim(s, "lead", MIDDLE); others.forEach(([card, more], i) => atHim(s, card, [i ? 1 : -1, -2], more)); const r = turn(s); expect(r.acts.filter((e) => e.t === "work" && e.how === "hit")).toHaveLength(1); return works(r, p, "hit")[0]!.n; };
      const one = num("lead", "hits");
      expect(lead()).toBe(one);
      expect(lead(["bombers", { load: 0 }])).toBe(one + 1);
      expect(lead(["tender", {}])).toBe(one + 1);
      expect(lead(["corvette", { rests: 1 }])).toBe(one + 1);
      expect(lead(["bombers", { load: 0 }], ["corvette", { rests: 1 }])).toBe(one + 2);
      const far = match(), p = atHim(far, "lead", MIDDLE);
      atHim(far, "bombers", [4, 0], { load: 0 });
      expect(works(turn(far), p, "hit")[0]!.n).toBe(one + 1);
    },
  },
  "guard-before-armor": {
    says: "yes", shows: "his Fighters hit her side for 1 and then a torpedo comes: with a Guard Flight the 1 is stopped, and the torpedo is not",
    run: () => {
      const hit = (guard: boolean, both: boolean) => { const s = match([0, 14]); if (both) atHer(s, "fighters", [-2, 2]); runs(s, 0, [0, 4], 3); if (guard) out(s, s, "guard", s, [0, -2]); const r = turn(s); return { lost: herHull(s, r), stopped: r.acts.filter((e) => e.t === "work" && e.how === "guard").map((e) => e.n) }; };
      expect(num("fighters", "hits")).toBeLessThan(ARMOR);
      expect(hit(false, true)).toEqual({ lost: num("fighters", "hits") + TORPEDO - ARMOR, stopped: [] });
      expect(hit(true, true)).toEqual({ lost: TORPEDO - ARMOR, stopped: [num("fighters", "hits")] });
      expect(hit(true, false)).toEqual({ lost: 0, stopped: [TORPEDO] });
    },
  },
  "scramble-order": {
    says: "fact", shows: "Scramble with every flight in the deck, one of its first two taken away each time; and with one flight in the deck and one among the used",
    run: () => {
      const brings = (deck: string[], pile: string[] = []) => { const s = press(match([0, 16]), "his:").s; Object.assign(s, { deck, pile }); deals(s, "scramble"); return press(s, "card:h0:me").s.hand.map((c) => c.id); };
      for (let i = 0; i + 2 <= FLIGHTS.length; i++) for (const deck of [FLIGHTS.slice(i), FLIGHTS.slice(i).reverse()]) expect(brings(["corvette", ...deck, "gun"])).toEqual(FLIGHTS.slice(i, i + 2));
      expect(brings(["lead", "gun"], ["bombers", "corvette"])).toEqual(["lead", "bombers"]);
      expect(brings(["lead", "guard"], ["bombers"])).toEqual(["guard", "lead"]);
    },
  },
  "tender-last-fuel": {
    says: "yes", shows: "Fighters on their last fuel, a Repair Ship two spaces off: four turns later they are out with 1; three spaces off they are lost",
    run: () => {
      const with1 = (off: number) => { const s = match([0, 16]); const f = out(s, s, "fighters", s, [0, 3], { fuel: 1 }); out(s, s, "tender", s, [off, 3]); return { f, all: turns(s, 4) }; };
      const near = with1(num("tender", "mends")), far = with1(num("tender", "mends") + 1);
      expect(near.all.map((r) => has(r.s, near.f)?.fuel)).toEqual([1, 1, 1, 1]);
      expect(gone(far.all[0]!, id(far.f))).toBe("fuel");
    },
  },
  // ---- torpedoes and mines ------------------------------------------------------------------------------------------------
  "torpedoes-pass": {
    says: "no", shows: "a Torpedo behind a Slow Torpedo in the same line: it passes, nothing hits a torpedo, and both hit him",
    run: () => {
      const s = match([0, 8]), quick = runs(s, 1, [3, 2], 1), slow = runs(s, 1, [3, 3], 1, "slow");
      const all = turns(s, 3).flatMap((r) => r.acts);
      const met = all.filter((e) => e.t === "hit" && (e.by === id(slow) || e.by === id(quick)));
      expect(met.map((e) => [e.by, e.to, e.n])).toEqual([[id(quick), "him", TORPEDO], [id(slow), "him", num("slow", "hits")]]);
    },
  },
  "torpedo-after-swing": {
    says: "fact", shows: "a torpedo laid on her starboard bay in the turn she swings: she turns first, and it leaves to the starboard of where she lies then",
    run: () => {
      for (const by of [1, -1] as const) {
        const ordered = turn(match([0, 20]), [`wheel:${by}`]).s;
        deals(ordered, "torpedo");
        const r = turn(ordered, ["card:h0:4"]), t = r.s.torps[0]!;
        expect(when(r, (e) => e.t === "turn" && e.id === "me")).toBeLessThan(when(r, (e) => e.t === "new" && e.piece?.kind === "torpedo"));
        expect(r.s.face).toBe((ordered.face + by + 4) % 4);
        expect(t.face).toBe((r.s.face + 1) % 4);
        expect(from(r.s, t.x, t.y)).toEqual([0, 2]);
      }
    },
  },
  "spread-and-armor": {
    says: "no", shows: "a Spread out of her middle bay into his long side: all three hit, and he loses all but the armor once",
    run: () => {
      const s = match();
      deals(s, "spread");
      const laid = turn(s, ["card:h0:4"]), r = turn(laid.s), hits = r.acts.filter((e) => e.t === "hit" && e.to === "him");
      expect(hits.map((e) => e.n)).toEqual([2, 2, 2]);
      expect(hits.map((e) => e.n)).toEqual(Array(3).fill(num("spread", "hits")));
      expect(hisHull(laid.s, r)).toBe(3 * num("spread", "hits") - ARMOR);
    },
  },
  "big-hit-loaded-bay": {
    says: "no", shows: "a Slow Torpedo at an empty bay takes hull; at a bay with Fighters, a Corvette or a Gun in it, that is lost and the hull is as it was; with Long Tanks of his the hull loses as much as at an empty one",
    run: () => {
      const hit = (card?: string, ...parts: string[]) => { const s = match(); s.him.parts = parts; if (card) holds(s.him, 1, card); runs(s, 1, [0, 3], 1, "slow"); const r = turn(s); return [hisHull(s, r), r.s.him.bays[1]]; };
      expect(hit()[0]).toBe(num("slow", "hits") - ARMOR);
      for (const card of ["fighters", "corvette", "gun"]) expect(hit(card)).toEqual([0, null]);
      expect(hit("gun", "bunkers")).toEqual([num("slow", "hits") - ARMOR, null]);
    },
  },
  "own-mines": {
    says: "no", shows: "a mine before her bow and one before a Corvette that goes with her: hers do nothing, his cost both",
    run: () => {
      const over = (mine: 0 | 1) => { const s = match([0, 16]); const c = out(s, s, "corvette", s, [0, -3], { hull: 9 }); runs(s, mine, [5, 0], 0, "mine"); runs(s, mine, [1, -3], 0, "mine"); const r = turn(s); return { hull: herHull(s, r), corvette: 9 - has(r.s, c)!.hull, left: r.s.torps.length }; };
      expect(over(1)).toEqual({ hull: 0, corvette: 0, left: 1 });
      expect(over(0)).toEqual({ hull: num("mine", "hits"), corvette: num("mine", "hits"), left: 0 });
      const s = small(["gunboat", [0, 14], 3]);
      runs(s, 1, [5, 0], 0, "mine");
      const r = turn(s);
      expect([herHull(s, r), r.s.torps.length]).toEqual([0, 0]);
    },
  },
  // ---- guns ---------------------------------------------------------------------------------------------------------------
  "gun-beside-empty-gun": {
    says: "yes", shows: "a Gun fires and stays in its bay empty; the next turn another one is laid beside it and brings 5; with a loaded gun, a Corvette or a torpedo there it brings 3",
    run: () => {
      const fired = (beside?: string) => { const s = match(); holds(s, 4, "gun"); if (beside) holds(s, 3, beside); return shots(turn(s, ["fire"])).find(([card]) => card === "gun")![1]; };
      expect(fired()).toBe(ALONE);
      for (const other of ["long", "corvette", "torpedo"]) expect(fired(other)).toBe(GUN);
      const s = match();
      holds(s, 3, "gun");
      const once = turn(s, ["fire"]).s;
      expect([once.bays[3], once.guns[3]]).toEqual([null, "gun"]);
      deals(once, "gun");
      expect(shots(turn(once, ["card:h0:4", "fire"]))).toEqual([["gun", ALONE]]);
    },
  },
  "gun-beside-ship": {
    says: "no", shows: "a ship laid on the bay beside a Gun, and Fire in the same turn: 3 with a Corvette, 5 with Fighters",
    run: () => {
      const beside = (card: string) => { const s = match(); holds(s, 4, "gun"); deals(s, card); return turn(s, ["card:h0:3", "fire"]); };
      const ship = beside("corvette");
      expect(shots(ship)).toEqual([["gun", GUN]]);
      expect(when(ship, (e) => e.t === "gun")).toBeLessThan(when(ship, (e) => e.t === "new" && e.piece?.kind === "corvette"));
      expect(shots(beside("fighters"))).toEqual([["gun", ALONE]]);
    },
  },
  "full-side-mixed": {
    says: "yes", shows: "a Gun, a Long Gun and a Close Gun on one side: each brings 1 more; with the Close Gun empty the others do not",
    run: () => {
      const side = (close: boolean) => { const s = match([0, 5]); holds(s, 3, "gun"); holds(s, 4, "long"); if (close) holds(s, 5, "close"); else s.guns[5] = "close"; return Object.fromEntries(shots(turn(s, ["fire"]))); };
      const plain = { gun: GUN, long: num("long", "brings") }, full = side(true);
      expect(full).toEqual({ gun: plain.gun + RULES.full, long: plain.long + RULES.full, close: num("close", "brings") + RULES.full });
      expect(side(false)).toEqual(plain);
    },
  },
  "fire-after-hold": {
    says: "no", shows: "the turn after Hold Fire, he six spaces off: without Fire no gun goes off, with it the Gun reaches him for 1 more; without Hold Fire it does not reach",
    run: () => {
      const next = (card: boolean, keys: string[]) => { const s = match([0, 9]); holds(s, 4, "gun"); deals(s, "hold"); const then = turn(s, card ? ["card:h0:me"] : []).s; const r = turn(then, keys); return { shots: shots(r), cost: then.orders - press(then, "his:", ...keys).s.orders }; };
      expect(next(true, [])).toEqual({ shots: [], cost: 0 });
      expect(next(true, ["fire"])).toEqual({ shots: [["gun", ALONE + num("hold", "adds")]], cost: 1 });
      expect(next(false, ["fire"]).shots).toEqual([]);
      const far = (off: number) => { const s = match([0, off]); holds(s, 4, "gun"); deals(s, "hold"); return shots(turn(turn(s, ["card:h0:me"]).s, ["fire"])).length; };
      expect([far(num("hold", "reach") + 2), far(num("hold", "reach") + 3)]).toEqual([1, 0]);
    },
  },
  "close-gun-once": {
    says: "no", shows: "a Close Gun with him three spaces off: it hits him; with a torpedo of his on its way to that bay it hits only that; with two, the second gets through",
    run: () => {
      const guard = (...rows: number[]) => { const s = match([0, 5]); holds(s, 4, "close"); const all = rows.map((t) => runs(s, 0, [t, 3], 3)); const r = turn(s); return { guns: r.acts.filter((e) => e.t === "gun" && e.id === "me" && (e as { shot?: number }).shot).length > 0, him: shots(r).length, through: r.acts.filter((e) => e.t === "hit" && e.to === "me" && all.some((q) => id(q) === e.by)).length }; };
      expect(guard()).toEqual({ guns: true, him: 1, through: 0 });
      expect(guard(0)).toEqual({ guns: true, him: 0, through: 0 });
      expect(guard(0, 1)).toEqual({ guns: true, him: 0, through: 1 });
    },
  },
  "long-gun-and-armor": {
    says: "no", shows: "a Long Gun into his long side: 2 past the armor at an empty bay; with a Gun lying there 1 goes on into his hull, with a Corvette nothing; a Gun of hers leaves the hull whole behind his Gun",
    run: () => {
      const hit = (card: string, lies?: string) => { const s = match(); holds(s, 4, card); if (lies) holds(s.him, 1, lies); const r = turn(s, ["fire"]); return { hull: hisHull(s, r), bay: r.s.him.bays[1] }; };
      const left = num("long", "brings") - ARMOR;
      expect(hit("long")).toEqual({ hull: left, bay: null });
      expect(hit("long", "gun")).toEqual({ hull: left - 1, bay: null });
      expect(hit("long", "corvette")).toEqual({ hull: Math.max(0, left - num("corvette", "hull")), bay: null });
      expect(hit("gun", "gun")).toEqual({ hull: 0, bay: null });
    },
  },
  // ---- rubble -------------------------------------------------------------------------------------------------------------
  "strike-from-rubble": {
    says: "yes", shows: "a Corvette in rubble beside a Gunship hits it, and its shot and a torpedo end at the rubble; out of it both hit",
    run: () => {
      const rock = (s: State, p: Small) => { s.rubble = [p.y * BOARD + p.x]; };
      const shot = (hidden: boolean) => { const s = small(["gunboat", [0, 8], 3, { aims: 1, count: 1 }]); const p = out(s, s, "corvette", s, [0, 7], { hull: 9 }); if (hidden) { rock(s, p); p.on = "here"; } const r = turn(s); return { hits: works(r, p, "hit").map((e) => e.n), took: 9 - has(r.s, p)!.hull }; };
      expect(shot(true)).toEqual({ hits: [CORVETTE], took: 0 });
      expect(shot(false).hits).toEqual([CORVETTE]);
      expect(shot(false).took).toBeGreaterThan(0);
      const torpedo = (hidden: boolean) => { const s = match([0, 16]); const p = out(s, s, "corvette", s, [0, 6], { hull: 9 }); if (hidden) { rock(s, p); p.on = "here"; } runs(s, 0, [2, 6], 2); return 9 - has(turn(s).s, p)!.hull; };
      expect([torpedo(true), torpedo(false)]).toEqual([0, TORPEDO]);
    },
  },
  // ---- being held ---------------------------------------------------------------------------------------------------------
  "held-still-shoots": {
    says: "yes", shows: "a Gunship beside her that a Frigate holds: it does not go, it turns to her, and it hits her in the turns it fires",
    run: () => {
      const beside = (frigate: boolean) => { const s = small(["gunboat", [0, 4], 1, { count: 1 }]); if (frigate) out(s, s, "frigate", s, [2, 4], { on: s.foes[0]!.id }); return { s, all: turns(s, 2) }; };
      const { s, all: [one, two] } = beside(true), f = s.foes[0]!, lies = (r: Played) => place(r.s, r.s.foes[0]!);
      expect([one!, two!].map(lies)).toEqual([place(s, f), place(s, f)]);
      expect([f.face, one!.s.foes[0]!.face]).toEqual([1, 3]);
      expect([herHull(s, one!), herHull(one!.s, two!)]).toEqual([0, 2 * FOES["gunboat"]!.hits]);
      expect(moved(beside(false).all.map(lies), place(s, f))).toBe(true);
    },
  },
  "held-captain": {
    says: "fact", shows: "he has ordered a swing and she lays a Grapple on him: while he is held his guns and his Corvette hit her and a torpedo leaves his bay, and he swings only when the Grapple is gone",
    run: () => {
      const s = match();
      s.x -= 4;
      for (const b of [0, 1, 2]) holds(s.him, b, "gun");
      deals(s, "grapple");
      const laid = turn(s, ["card:h0:him"], ["wheel:1"]).s;
      const free = turn(match(), [], ["wheel:1"]).s;
      expect(turn(free).s.him.face).toBe((s.him.face + 1) % 4);
      const his = atHer(laid, "corvette", [2, 2]);
      deals(laid.him, "torpedo");
      const held = turn(laid, [], ["fire", "card:h0:4"]);
      expect(shotAtHer(held)).toBe(true);
      expect([works(held, his, "hit").length, held.s.torps.length]).toEqual([1, 1]);
      expect(place(held.s, held.s.him)).toEqual(place(laid, laid.him));
      const more = turns(held.s, num("grapple", "turns"));
      expect([held, ...more].map((r) => r.s.him.face)).toEqual([...Array(num("grapple", "turns")).fill(s.him.face), (s.him.face + 1) % 4]);
    },
  },
  "grapple-after-grapple": {
    says: "no", shows: "Grapples in her hand in every turn, each laid as soon as it can be: he goes on in every third turn",
    run: () => {
      let s = match();
      s.x -= 4;
      const went: boolean[] = [], laid: boolean[] = [];
      for (let i = 0; i < 6; i++) {
        deals(s, "grapple", "grapple");
        const can = open(press(s, "his:").s).includes("card:h0:him"), was = place(s, s.him), r = turn(s, can ? ["card:h0:him"] : []);
        laid.push(can);
        went.push(String(place(r.s, r.s.him)) !== String(was));
        s = r.s;
      }
      expect(laid).toEqual([true, false, false, true, false, false]);
      expect(went).toEqual(laid);
      expect(num("grapple", "turns") + 1).toBe(3);
    },
  },
  // ---- pushing, and her way -----------------------------------------------------------------------------------------------
  "hits-before-push": {
    says: "no", shows: "a Pusher and a Corvette with the same Gunship, and with his Corvette: the hit comes before the shove, and hers is beside it again when the next turn begins",
    run: () => {
      const s = small(["gunboat", [0, 4], 3]), f = s.foes[0]!;
      const p = out(s, s, "tug", s, [0, 3], { on: f.id }), c = out(s, s, "corvette", s, [2, 4], { on: f.id });
      const r = turn(s), moved = r.s.foes[0]!;
      expect(when(r, (e) => e.t === "work" && e.id === id(c))).toBeLessThan(when(r, (e) => e.t === "work" && e.id === id(p)));
      expect([works(r, c, "hit").length, works(r, p, "shove").length]).toEqual([1, 1]);
      expect(place(r.s, moved)[1] - place(s, f)[1]).toBe(2);
      expect([...near(has(r.s, c)!, moved)]).toEqual([1]);
      const m = match([0, 16]), q = atHer(m, "corvette", [0, 5], { on: null, hull: 9 }), t = out(m, m, "tug", m, [0, 4], { on: q.id }), k = out(m, m, "corvette", m, [1, 5], { on: q.id, hull: 9 }), one = turn(m);
      expect(when(one, (e) => e.t === "work" && e.id === id(k))).toBeLessThan(when(one, (e) => e.t === "work" && e.id === id(t)));
      expect(has(one.s, q)!.hull).toBe(9 - CORVETTE);
      const next = press(one.s, "his:").s;
      expect(apart(has(next, k)!, has(next, q)!)).toBe(1);
    },
  },
  "push-under-her": {
    says: "yes", shows: "a Gunship beside her way: pushed right into it, it has one space left and is crushed; pushed only to its edge it gets out; left alone it lives",
    run: () => {
      const push = (o: number, on: boolean) => { const s = small(["gunboat", [4, o], 1, { count: 1 }]); const f = s.foes[0]!; f.to = { x: f.x, y: f.y }; Object.assign(f.to, { face: 1, count: 0 }); if (on) out(s, s, "tug", s, [4, o + 2], { on: f.id }); return gone(turn(s), `f${f.id}`); };
      expect(push(2, false)).toBeUndefined();
      expect(push(2, true)).toBe("crushed");
      expect(push(3, true)).toBeUndefined();
    },
  },
  "sudden-way": {
    says: "fact", shows: "a Minelayer before Full Burn and a Gunship before Swing Now: each chooses another place as the card is played and lives, and is crushed where it had meant to go; a Corvette of his in the way of Full Burn is crushed, Bombers slip aside",
    run: () => {
      for (const [card, key, kind, at] of [["ahead", "card:h0:me", "minelayer", [6, 0]], ["over", "card:h0:w1", "gunboat", [4, 3]]] as const) {
        const s = turn(small([kind, at, 2])).s, f = s.foes[0]!, crushed = (r: Played) => gone(r, `f${f.id}`) === "crushed";
        deals(s, card);
        expect(crushed(press(s, "end"))).toBe(false);
        const sees = press(s, key).s, stays = structuredClone(sees);
        expect(sees.foes[0]!.to).not.toEqual(f.to);
        expect(crushed(press(sees, "end"))).toBe(false);
        stays.foes[0]!.to = f.to;
        expect(crushed(press(stays, "end"))).toBe(true);
      }
      const lies = (kind: string, burn: boolean) => { const s = match([0, 16]); const mine = out(s, s, "corvette", s, [8, 0], { on: "here", hull: 9 }); s.rubble = [mine.y * BOARD + mine.x]; const q = out(s, s.him, kind, s, [7, 0], { on: mine.id, hull: 9 }); deals(s, "ahead"); return gone(turn(s, burn ? AGAIN : []), id(q)); };
      expect([lies("corvette", false), lies("corvette", true)]).toEqual([undefined, "crushed"]);
      expect([lies("bombers", false), lies("bombers", true)]).toEqual([undefined, undefined]);
    },
  },
  "hauler-ship": {
    says: "yes", shows: "a Frigate four spaces off his side and a Hauler beside it: a turn without the Hauler, and one in which it is set down at his side; and the turn after",
    run: () => {
      const s = press(match([0, 12]), "his:").s; s.speed = s.him.speed = 0; const slow = out(s, s, "frigate", s.him, [0, -6]), h = out(s, s, "hauler", s.him, [0, -7]), [x, y] = cell(s.him, MIDDLE);
      expect(works(turn(s), slow)).toEqual([]); const set = press(s, `send:${id(h)}:${id(slow)}:c${x + s.ox},${y + s.oy}`).s, r = turn(set);
      expect(open(set).filter((k) => k.startsWith(`send:${id(slow)}:`))).toEqual([]); expect(works(r, slow).map((e) => [e.to, e.n])).toEqual([["him", num("frigate", "hits")]]); expect(works(turn(r.s), slow).map((e) => e.to)).toEqual(["him"]);
    },
  },
  "hauler-mine": {
    says: "yes", shows: "a Mine of hers beside his way: a turn in which it stays there, and one in which a Hauler sets it down on that way",
    run: () => {
      const s = press(match([0, 12]), "his:").s, m = runs(s, 1, from(s, ...cell(s.him, [4, -3])), 0, "mine"), h = out(s, s, "hauler", s.him, [4, -4]), [x, y] = cell(s.him, [4, 0]);
      expect(hisHull(s, turn(s))).toBe(0); expect(hisHull(s, turn(s, [`send:${id(h)}:s${m.id}:c${x + s.ox},${y + s.oy}`]))).toBe(num("mine", "hits"));
    },
  },
  "hauler-back": {
    says: "yes", shows: "a Mine taken along, and then the same Hauler sent somewhere else alone, and with the Mine to another place",
    run: () => {
      const s = press(match([0, 12]), "his:").s, m = runs(s, 1, [0, 6], 0, "mine"), h = out(s, s, "hauler", s, [0, 5]), to = (a: At): string => { const [x, y] = cell(s, a); return `c${x + s.ox},${y + s.oy}`; }, lies = (q: State): number[] => { const t = q.torps.find((p) => p.id === m.id)!; return [t.x, t.y]; };
      const set = press(s, `send:${id(h)}:s${m.id}:${to([3, 6])}`).s; expect(lies(set)).toEqual(cell(s, [3, 6]));
      expect(lies(press(set, `send:${id(h)}:${to([-2, 5])}`).s)).toEqual(lies(s)); expect(lies(press(set, `send:${id(h)}:s${m.id}:${to([-3, 6])}`).s)).toEqual(cell(s, [-3, 6]));
    },
  },
  "hauler-theirs": {
    says: "fact", shows: "his torpedo on its way to her: a turn without the card, one with a Hauler, which cannot take it, and with a Hauler+, which sends it back at him",
    run: () => {
      const s = press(match([0, 14]), "his:").s; s.speed = s.him.speed = 0; const t = runs(s, 0, [0, 5], 3), [x, y] = cell(s, [0, 7]), key = (h: Small): string => `send:${id(h)}:s${t.id}:c${x + s.ox},${y + s.oy}`; expect(herHull(s, turn(s)) + herHull(s, turn(turn(s).s))).toBeGreaterThan(0);
      const plain = structuredClone(s), h1 = out(plain, plain, "hauler", plain, [1, 5]); expect(open(plain)).not.toContain(key(h1));
      const h2 = out(s, s, "hauler2", s, [1, 5]); let q = turn(s, [key(h2)]).s; expect(q.torps[0]?.mine ?? 1).toBe(1); for (let i = 0; i < 2; i++) q = turn(q).s; expect([s.lights - q.lights, s.him.lights - q.him.lights]).toEqual([0, num("torpedo", "hits") - ARMOR]);
    },
  },
  "ball-when": {
    says: "fact", shows: "a swing with a Wrecking Ball at her bow: one Gunship lies in the quarter and stays, one lies there and goes, one comes in, and one stays a space farther off",
    run: () => {
      const lies = (at: At, to?: At, ball = true) => { const s = turn(small(["breaker", at, 0])).s, f = s.foes[0]!; [f.x, f.y] = cell(s, at); f.to = null; if (to) { const [x, y] = cell(s, to); f.to = { x, y, face: 0 } as Foe["to"]; } else f["held"] = 9; (s as unknown as { tube: Bay }).tube = ball ? { card: "ball", what: "ball", hull: 1 } : null; s.helm = { by: 1, in: 1 }; const r = turn(s); return r.acts.filter((e) => e.t === "hit" && e.by === "ball").map((e) => e.n); };
      const far = 3 + num("ball", "far"), hits = [num("ball", "hits")];
      expect([lies([1, far]), lies([1, far], undefined, false), lies([1, far + 1]), lies([4, 4], [7, 4]), lies([7, 4], [4, 4])]).toEqual([hits, [], [], [], hits]);
    },
  },
  "ball-bow": {
    says: "fact", shows: "a Torpedo in the hand, with a Wrecking Ball at her bow and without one, and five turns later",
    run: () => {
      const s = press(match([0, 12]), "his:").s; deals(s, "ball", "torpedo"); s.speed = s.him.speed = 0; s.orders = 9;
      expect(open(s).filter((k) => k.startsWith("card:h1:")).length).toBe(7);
      const laid = press(s, "card:h0:bow").s, bays = [0, 1, 2, 3, 4, 5].map((b) => `card:h1:${b}`);
      expect(open(laid).filter((k) => k.startsWith("card:h1:"))).toEqual(bays);
      const later = turns(laid, 5).at(-1)!.s; expect((later as unknown as { tube: Bay }).tube?.card).toBe("ball");
    },
  },
  "ball-mine": {
    says: "no", shows: "a Corvette of hers and one of his side by side in the quarter she swings through",
    run: () => {
      const s = match([0, 12]); s.speed = s.him.speed = 0; (s as unknown as { tube: Bay }).tube = { card: "ball", what: "ball", hull: 1 }; s.helm = { by: 1, in: 1 };
      const hers = out(s, s, "corvette", s, [5, 2], { on: null }), his = out(s, s.him, "corvette", s, [2, 5], { on: null }), r = turn(s);
      expect(r.acts.filter((e) => e.t === "hit" && e.by === "ball").map((e) => e.to)).toEqual([id(his)]);
      expect(has(r.s, hers)?.hull).toBe(CARDS["corvette"]!.hull);
    },
  },
  "under-sidestep": {
    says: "no", shows: "two Gunships about to leave, one right beside her and one a space farther off, and a Breaker: a turn without the card, and one with it",
    run: () => {
      const lies = (kind: string, o: number, ...keys: string[]) => { const s = turn(small([kind, [0, o], 0])).s, f = s.foes[0]!; [f.x, f.y] = cell(s, [0, o]); f.to = { x: cell(s, [0, 9])[0], y: cell(s, [0, 9])[1], face: 0 } as Foe["to"]; deals(s, "side"); const r = turn(s, keys); return [gone(r, `f${f.id}`), r.s.foes.length]; };
      expect([lies("gunboat", 2), lies("gunboat", 2, "card:h0:go1"), lies("gunboat", 3, "card:h0:go1"), lies("gunboat", 2, "card:h0:go-1")]).toEqual([[undefined, 1], ["crushed", 0], [undefined, 1], [undefined, 1]]);
      expect(lies("breaker", 2, "card:h0:go1")).toEqual([undefined, 1]);
    },
  },
  "sidestep-great": {
    says: "fact", shows: "his ship a space beside her: Sidestep, and Sidestep+",
    run: () => {
      const lies = (card: string) => { const s = match([0, 4]); deals(s, card); s.speed = s.him.speed = 0; const r = turn(s, ["card:h0:go1"]); return { goes: from(s, r.s.x, r.s.y), his: from(s, r.s.him.x, r.s.him.y)[1], hull: hisHull(s, r), still: (r.s as unknown as { still: number }).still }; };
      const plain = lies("side"), better = lies("side2");
      expect([plain.goes[1], plain.his, plain.hull]).toEqual([1, 4, 0]);
      expect([better.goes[1], better.his, better.hull, better.still]).toEqual([3, 6, 2 * num("side2", "pushes"), 0]);
    },
  },
  // ---- Seal the Bays, and rams ----------------------------------------------------------------------------------------------
  "fire-while-sealed": {
    says: "yes", shows: "bays sealed, Fire ordered, a Corvette waiting in a bay and Fighters laid on another: the Gun hits him, and both stay in until the next turn ends",
    run: () => {
      const s = match();
      holds(s, 4, "gun");
      holds(s, 0, "corvette");
      deals(s, "seal");
      const r = turn(s, ["card:h0:me", "fire"]), without = turn(s, ["fire"]);
      expect(shots(r)).toEqual([["gun", ALONE]]);
      expect([r.s.bays[0]?.card, r.s.ships.length]).toEqual(["corvette", 0]);
      expect([without.s.bays[0], without.s.ships.length]).toEqual([null, 1]);
      deals(s, "seal", "fighters");
      const both = turn(s, ["card:h0:me", "card:h1:2"]);
      expect(both.s.ships).toHaveLength(0);
      expect(turn(both.s).s.ships.map((p) => p.card).sort()).toEqual(["corvette", "fighters"]);
    },
  },
  "ram-by-swinging": {
    says: "yes", shows: "she swings beside him: her bow comes against his side and it is a ram, and she lies as she lay; her stern comes against him and nothing is lost, and she lies as she lay",
    run: () => {
      const swings = (o: number, by: 1 | -1) => { const s = turn(match([0, 20]), [`wheel:${by}`]).s, [x, y] = cell(s, [0, o]); Object.assign(s.him, { x, y, face: s.face }); const r = turn(s); return { ram: r.acts.filter((e) => e.t === "ram").map((e) => e.by), his: hisHull(s, r), hers: herHull(s, r), turned: r.s.face !== s.face }; };
      expect(swings(4, 1)).toEqual({ ram: ["me"], his: RULES.ram, hers: RULES.ramCost, turned: false });
      expect(swings(20, 1)).toEqual({ ram: [], his: 0, hers: 0, turned: true });
      const s = turn(match([0, 20]), ["wheel:1"]).s, [x, y] = cell(s, [0, -4]);
      Object.assign(s.him, { x, y, face: s.face });
      const r = turn(s);
      expect([r.acts.some((e) => e.t === "ram"), hisHull(s, r), herHull(s, r), r.s.face]).toEqual([false, 0, 0, s.face]);
    },
  },
  // ---- parts --------------------------------------------------------------------------------------------------------------
  "throttle-stays": {
    says: "yes", shows: "the Throttle once, then three turns with no order: she goes three spaces in each of them, and one press more brings her back to two",
    run: () => {
      let s = match([0, 16]);
      s.parts = ["telegraph"];
      const went: number[] = [];
      for (const keys of [["ring:1"], [], [], ["ring:-1"], []]) { const r = turn(s, keys); went.push(place(r.s, r.s)[0] - place(s, s)[0]); s = r.s; }
      expect(went).toEqual([3, 3, 3, 2, 2]);
    },
  },
  "tanks-and-fuel": {
    says: "no", shows: "Fighters sent out with Long Tanks, with a Standing Patrol and with neither: how far they go, and the turns they last",
    run: () => {
      const flown = (...parts: string[]) => { const s = match([0, 16]); s.parts = parts; deals(s, "fighters"); let now = press(s, "his:", "card:h0:4").s; const { go, fuel } = now.ships[0]! as unknown as { go: number; fuel: number }; let last = 0; for (let r = press(now, "end"); r.s.ships.length; r = turn(now)) { now = r.s; last++; } return { go, fuel, lost: last + 1 }; };
      const none = flown();
      expect(none.lost).toBe(num("fighters", "fuel"));
      expect(flown("bunkers")).toEqual({ ...none, go: none.go + PARTS.bunkers.go });
      expect(flown("patrol")).toEqual({ ...none, fuel: none.fuel + PARTS.patrol.fuel, lost: none.lost + PARTS.patrol.fuel });
    },
  },
  "deck-guard-and-grapple": {
    says: "no", shows: "he lays a Grapple on her, and she has the Deck Guard: his Corvette beside her is hit, the Grapple hangs there; Fighters sent to it break it",
    run: () => {
      const s = match();
      s.parts = ["rail"];
      deals(s.him, "grapple");
      const c = atHer(s, "corvette", [0, 2], { hull: 9 }), f = out(s, s, "fighters", s, [-2, -2]);
      const laid = turn(s, [], ["card:h0:him"]);
      const claw = laid.s.him.ships.find((q) => q.card === "claw")!;
      expect(claw).toBeDefined();
      expect(Math.abs(from(laid.s, claw.x, claw.y)[1])).toBe(2);
      expect(has(laid.s, c)!.hull).toBe(9 - 1);
      const now = press(laid.s, "his:").s, still = press(now, "end");
      expect(has(still.s, claw)).toBeDefined();
      expect(place(still.s, still.s)).toEqual(place(now, now));
      const freed = press(now, `send:${id(f)}:${id(claw)}`, "end");
      expect(gone(freed, id(claw))).toBe("destroyed");
      expect(place(freed.s, freed.s)).not.toEqual(place(now, now));
    },
  },
  // ---- his armor, and the end of him ----------------------------------------------------------------------------------------
  "ships-before-guns": {
    says: "no", shows: "a Corvette at his stern takes his last hull with his guns loaded and Fire ordered: no gun goes off, and his Corvette hits all the same; with more hull they do",
    run: () => {
      const end = (hull: number) => { const s = match(); s.him.lights = hull; atHim(s, "corvette", [-4, 0]); holds(s.him, 1, "long"); const c = atHer(s, "bombers", [-2, -2]); const r = turn(s, [], ["fire"]); return { over: fight.over(r.s as never), guns: r.acts.some((e) => e.t === "gun"), strikes: works(r, c, "hit").length, lost: herHull(s, r) }; };
      const bombs = num("bombers", "hits") - ARMOR;
      expect(end(CORVETTE)).toEqual({ over: "won", guns: false, strikes: 1, lost: bombs });
      expect(end(40)).toEqual({ over: null, guns: true, strikes: 1, lost: bombs + num("long", "brings") - ARMOR });
    },
  },
};

/** It lies somewhere else after one of these turns. */
const moved = (all: readonly (readonly [number, number])[], was: readonly [number, number]): boolean => all.some((at) => String(at) !== String(was));
/** His guns hit her in this turn. */
function shotAtHer(r: Played): boolean { return r.acts.some((e) => e.t === "hit" && e.to === "me" && e.by === "gun"); }
/** How far a ship lies from a foe of two by two. */
function near(p: Small, f: Foe): readonly number[] { return [Math.min(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => apart(p, { x: f.x + a!, y: f.y + b! })))]; }
