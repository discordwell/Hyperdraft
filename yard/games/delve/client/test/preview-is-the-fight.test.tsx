// The damage preview is the fight (A4 r2; LN446, LN457: "the damage preview and the fight's resolution are one
// function, and a test over the whole pool holds it"). The owner, on Hard (BRIEF 5.50, LN445): the worked edge "isn't
// showing up in the damage preview, which I really expect to be as accurate as actual combat implementations". Before
// the mend a laid card's face sized each hit from its tier (table.tsx `opLine`), and the fires came from a second Work
// with a port of its own: an edge the smith's cards fired again (Draw the Edge, Bellows Chain) showed one hit and dealt
// two, and Rise, Undermined, a lit foe and the Stonemason's Gloves changed the fight and not the card.
//
// Held here: over every card kind in the pool, every keepsake, and the statuses that change a hit, on seeded fights in
// all three acts, (1) the preview's hits are the hits the step itself deals in the Work, in order, and (2) each laid
// card's face shows exactly the hits it deals.

import { describe, expect, it } from "vitest";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import type { CaseId, Game, GameEvent, GameState, LogEntry, Observation, RelicId, StatusStacks } from "../../../../packages/core/src/index.ts";
import { dealsOf, deckCards, gameForRun, newRun, observe, seed as runSeed, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { OWN_STATUSES } from "../../content/statuses.ts";
import { TWICE } from "../../mechanics/course/foes/toad.ts";
import type { Preview } from "../../mechanics/course/forecast.ts";
import { preview, signIn } from "../../mechanics/course/forecast.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { rowOf } from "../../mechanics/course/row.ts";
import { cardData } from "../../mechanics/course/data.ts";
import type { CourseCardData } from "../../mechanics/types.ts";
import { laidWords, rowFace } from "../course.tsx";
import { engine } from "../engine.tsx";
import { faceOf } from "../table.tsx";
import { dealtOf, turnOf } from "../turn.tsx";
import { mostOnOneFoe, saidHit, wrongHit } from "./strikes.ts";

const flat = (l: readonly LogEntry[]): GameEvent[] => l.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/**
 * The hits the step deals the foes in its turn's end (its first block: the Work and the noise, before the foes act).
 * `gas`: what the Gas Toad took of its own gas, beside what the fight says of it before the Work (2026-12-24). That is no
 * card's hit and stands on no card's face: the two flames say it.
 */
function dealtByStep(s: GameState, payload: string, g: Game = game): { readonly cards: readonly number[]; readonly gas: readonly { readonly took: number; readonly said: number }[] } | null {
  const r = step(g, s, { t: "endTurn", payload });
  if (!r.ok) return null;
  const end = r.events.find((b) => b.block === "endTurn");
  const cards: number[] = [], gas: { took: number; said: number }[] = [];
  let off: number | null = null;
  for (const e of end === undefined ? [] : flat(end.children)) {
    const sign = signIn(e);
    if (sign?.kind === "sparks") off = TWICE * (sign.n ?? 0);
    if (e.e !== "hit" || e.target.unit !== "enemy") continue;
    if (off === null) cards.push(e.amount);
    else gas.push({ took: e.amount, said: off });
    off = null;
  }
  return { cards, gas };
}

/** Each laid card's face as the course draws it (course.tsx `LaidCard`), from the preview's own fires and hits, on the fight as `o` shows it. */
function facesOf(o: Observation, payload: string, p: Preview, g: Game = game): { readonly name: string; readonly uid: number; readonly face: CardFace; readonly digs: boolean }[] {
  const dealt = dealtOf(p);
  return (rowOf(payload) ?? []).map((l) => {
    const c = o.run.deck.find((x) => (x.uid as unknown as number) === l.uid)!;
    const tiers = p.fires.filter((f) => f.uid === l.uid).map((f) => f.tier);
    return { name: c.name, uid: l.uid, digs: cardData(g, c.card)?.digs !== undefined, face: faceOf(c, l.uid, o, undefined, tiers.length === 0 ? undefined : Math.max(...tiers), undefined, null, dealt[l.uid] ?? []).face };
  });
}

/**
 * Delve's own statuses that change a hit (core `computeHit`: a bonus to the hitter, more taken, less dealt): Rise,
 * Ravenous, Undermined, Blinded. The classic Grit the table keeps for readers outside core no card or foe gives.
 */
const HIT_STATUSES: readonly string[] = OWN_STATUSES.filter((d) => d.behaviour === "hitBonus" || d.behaviour === "takesMore" || d.behaviour === "dealsLess").map((d) => d.id);

/** What a sweep found: the rows it checked, those that hit, and the faces and hits that were wrong. */
type Tally = { rows: number; hitRows: number; gas: number; readonly wrong: string[]; readonly held: Set<string>; readonly statuses: Set<string> };

/**
 * Three turns of a fight on `deck` holding `relics`: at each, up to four of the longest rows the pack takes, each
 * previewed, worked by the step itself, and each laid card's face read; then the longest row is worked and the fight
 * goes on.
 */
function sweep(t: Tally, label: string, deck: readonly KindKey[], tier: number, relics: readonly string[], caseId: string, seed: number, g: Game = game): void {
  const cards = deck.map((x) => ({ card: kindId(x) as never, upgraded: true, tier }));
  let s = encounterState(g, { caseId: caseId as CaseId, difficulty: "hard", soured: false, deck: cards, relics: relics as RelicId[], flags: [], hp: 90 }, seed);
  for (let turn = 0; turn < 3 && s.screen.screen === "encounter" && s.screen.enc.outcome === null; turn++) {
    const o = observe(g, s);
    const pays = o.legal.flatMap((l) => (l.action.t === "endTurn" && l.action.payload !== "" ? [l.action.payload] : []));
    const picked = [...pays].sort((a, b) => b.length - a.length || (a < b ? -1 : 1)).slice(0, 4);
    for (const payload of picked) {
      const p = preview(g, s, payload);
      const real = dealtByStep(s, payload, g);
      const where = `${label} t${tier} [${caseId}] ${relics.join()} row ${payload}`;
      if (p === null || real === null) {
        t.wrong.push(`${where}: the preview or the step refused a row the pack takes`);
        continue;
      }
      t.rows++;
      if (JSON.stringify(p.dealt.map((d) => d.amount)) !== JSON.stringify(real.cards)) t.wrong.push(`${where}: previewed ${p.dealt.map((d) => d.amount)}, dealt ${real.cards}`);
      for (const { took, said } of real.gas) {
        t.gas++;
        if (took !== said) t.wrong.push(`${where}: the gas took ${took} and said ${said}`);
      }
      const dealt = dealtOf(p);
      for (const f of facesOf(o, payload, p, g)) {
        const wrong = wrongHit(f.face, dealt[f.uid] ?? [], f.digs);
        if (wrong !== null) t.wrong.push(`${where}: ${f.name} ${wrong}`);
      }
      if (real.cards.length > 0 && s.screen.screen === "encounter") {
        t.hitRows++;
        for (const r of relics) t.held.add(r);
        const enc = s.screen.enc;
        const held = (st: StatusStacks) => Object.entries(st).filter(([, n]) => (n ?? 0) > 0).map(([id]) => id);
        for (const id of [...held(enc.player.statuses), ...enc.enemies.flatMap((e) => held(e.statuses))]) t.statuses.add(id);
      }
    }
    const r = step(g, s, { t: "endTurn", payload: picked[0] ?? "" });
    if (!r.ok) break;
    s = r.state;
  }
}

describe("the damage preview is the fight (LN446, LN457)", () => {
  it("over the whole pool, every keepsake and the statuses that change a hit, each laid card's face shows the hits it deals", () => {
    const kinds = (Object.keys(KINDS) as KindKey[]).filter((k) => game.content.cards[kindId(k)] !== undefined);
    const relics = Object.keys(game.content.relics);
    const acts = [1, 2, 3].map((a) => Object.values(game.content.cases).filter((c) => c.act === a));
    const t: Tally = { rows: 0, hitRows: 0, gas: 0, wrong: [], held: new Set(), statuses: new Set() };
    // Every card kind, beside its road's partners and a Pick, at stone and raised, in every act in turn.
    kinds.forEach((k, i) => {
      const arch = (KINDS[k].course as CourseCardData).arch;
      const partners = kinds.filter((x) => x !== k && arch !== undefined && (KINDS[x].course as CourseCardData).arch === arch);
      for (let seed = 0; seed < 2; seed++) {
        const others = [...partners.slice((seed * 3) % Math.max(1, partners.length)), ...partners].slice(0, 4);
        const cases = acts[(i + seed) % 3]!;
        sweep(t, KINDS[k].name, [k, k, ...others, "pick"], 1 + seed * 2, [relics[(i * 2 + seed) % relics.length]!], cases[(i * 5 + seed) % cases.length]!.id, 4000 + i * 2 + seed);
      }
    });
    // Every keepsake, held beside a deck of the roads that hit, in each act.
    const hitters: readonly KindKey[] = ["pick", "mattock", "hammer", "chisel", "drive", "cairn", "temper", "swing", "wedge", "crowbar"];
    relics.forEach((relic, i) => {
      for (const [a, cases] of acts.entries()) sweep(t, "the hitters", hitters, 1 + a, [relic], cases[i % cases.length]!.id, 9000 + i * 3 + a);
    });
    expect(t.wrong.slice(0, 12), `${t.wrong.length} wrong in ${t.rows} rows`).toEqual([]);
    // The sweep reaches what it claims: rows that hit, under every keepsake, and with each status that changes a hit.
    expect(t.hitRows).toBeGreaterThan(t.rows / 8);
    expect(t.gas).toBeGreaterThan(0);
    expect(relics.filter((r) => !t.held.has(r))).toEqual([]);
    expect(HIT_STATUSES.filter((st) => !t.statuses.has(st))).toEqual([]);
  });

  it.each(dealsOf(game).map((d) => [d.id, d.tuning] as const))("a run under %s sees its Work as it will fall (2026-12-22)", (id, tuning) => {
    const run = newRun(game, { seed: runSeed(1), difficulty: "hard", tuning }).run;
    const dealt = gameForRun(game, run);
    // Its own first deck, eight cards at a time, so each is laid beside others of it.
    const deck = deckCards(run).flatMap((c) => (Object.keys(KINDS) as KindKey[]).filter((k) => kindId(k) === c.card));
    const t: Tally = { rows: 0, hitRows: 0, gas: 0, wrong: [], held: new Set(), statuses: new Set() };
    const cases = Object.values(game.content.cases).filter((c) => c.act === 1);
    for (let i = 0; i < deck.length; i += 3) sweep(t, id, [...deck.slice(i), ...deck].slice(0, 8), 1, [], cases[i % cases.length]!.id, 7000 + i, dealt);
    expect(t.wrong.slice(0, 12), `${t.wrong.length} wrong in ${t.rows} rows`).toEqual([]);
    // Under Stop Hitting Yourself no Work hits anything: what goes back does so in the foes' turn (test/deal-rules.test.ts).
    if (id === "stop-hitting-yourself") expect(t.hitRows).toBe(0);
    else expect(t.hitRows).toBeGreaterThan(5);
  });

  // The instance the owner names (LN445): an edge the smith's cards fire more than once. Before the mend its face showed
  // one hit ("{glyph:hit}8") and the Work dealt two (8, 8). The rows try each way the smith's cards count an edge
  // (Keld's Mark, Keld's Stamp, an edge raised at the forge), so the test holds whichever count the smith's road takes.
  it("an edge the smith's cards fire again shows every hit it deals on its face, through the page's own turn (LN445)", () => {
    const cases: { readonly name: string; readonly row: readonly KindKey[]; readonly tier: number; readonly relics: readonly string[] }[] = [];
    for (const tier of [1, 3])
      for (const relics of [[], [keepsakeId("stamp")], [keepsakeId("bellows")], [keepsakeId("stamp"), keepsakeId("bellows")]]) {
        cases.push({ name: "Sharpen, Pick", row: ["drawedge", "pick"], tier, relics });
        cases.push({ name: "Keld's Mark, Sharpen, Pick", row: ["mark", "drawedge", "pick"], tier, relics });
        cases.push({ name: "Keld's Mark, Temper, Pick", row: ["mark", "temper", "pick"], tier, relics });
        cases.push({ name: "Temper, Pick, Pick", row: ["temper", "pick", "pick"], tier, relics });
        cases.push({ name: "Pick, Tool on Tool, Pick", row: ["pick", "edgeonedge", "pick"], tier, relics });
      }
    const first = Object.values(game.content.cases).find((c) => c.act === 1)!;
    let again = 0;
    for (const c of cases) {
      const deck = [...c.row, "brace", "brace", "brace"].slice(0, 5).map((k) => ({ card: kindId(k as KindKey) as never, upgraded: true, tier: k === "pick" ? c.tier : 1 }));
      const s = encounterState(game, { caseId: first.id as CaseId, difficulty: "hard", soured: false, deck, relics: c.relics as RelicId[], flags: [], hp: 90 }, 4242);
      if (s.screen.screen !== "encounter") continue;
      const hand = s.screen.enc.piles.hand.map((h) => h.uid as unknown as number);
      const used = new Set<number>();
      const row = c.row.map((k, at) => {
        const uid = hand.find((u) => !used.has(u) && s.run.deck[u as never]?.card === kindId(k))!;
        used.add(uid);
        return { uid, at };
      });
      // What the Work does; where else a card could lie is not asked (2026-12-23).
      const o = observe(game, s);
      const turn = turnOf(game, s, row, "forecast", o);
      expect(turn, c.name).not.toBeNull();
      for (const l of row) {
        const times = turn!.fires.filter((f) => f.uid === l.uid).length;
        const dealt = turn!.dealt[l.uid] ?? [];
        if ((KINDS[c.row[l.at]!].course as CourseCardData).kind !== "edge" || times < 2 || dealt.length < 2) continue;
        again++;
        const card = o.run.deck.find((x) => (x.uid as unknown as number) === l.uid)!;
        const tiers = turn!.fires.filter((f) => f.uid === l.uid).map((f) => f.tier);
        const face = faceOf(card, l.uid, o, turn!.widths[l.uid], Math.max(...tiers), turn!.counted[l.uid], turn!.scales[l.uid] ?? null, dealt).face;
        expect(saidHit(face), `${c.name} t${c.tier} ${c.relics.join()}: ${face.first} ${face.text}`).toBe(mostOnOneFoe(dealt));
      }
    }
    // Some row fires an edge again under the smith's count, whichever it is.
    expect(again).toBeGreaterThan(0);
  });
});

// ADDENDUM 10 item 2 (A4 carry, 2026-12-19): Hail of Stones read "5×2 all" in the hand and "5 all" laid, while the
// preview and the fight dealt each foe both hits: the face merged one fire's hits into one strike. Held for the class:
// every card in the pool, laid alone at stone and raised in a fight of two foes or more in each act, says on its face
// all that one foe takes of it.
describe("a laid face shows every strike a fire makes on one foe (ADDENDUM 10 item 2)", () => {
  it("over the whole pool laid alone, a laid face says what one foe takes of it, Hail of Stones twice its hit", () => {
    const kinds = (Object.keys(KINDS) as KindKey[]).filter((k) => game.content.cards[kindId(k)] !== undefined);
    const crowds = [1, 2, 3].map((a) =>
      Object.values(game.content.cases).filter((c) => {
        if (c.act !== a) return false;
        const s = encounterState(game, { caseId: c.id as CaseId, difficulty: "hard", soured: false, deck: [{ card: kindId("pick") as never, upgraded: true, tier: 1 }], relics: [], flags: [], hp: 90 }, 1);
        return s.screen.screen === "encounter" && s.screen.enc.enemies.length >= 2;
      }),
    );
    for (const [a, c] of crowds.entries()) expect(c.length, `act ${a + 1} has a fight of two foes or more`).toBeGreaterThan(0);
    const wrong: string[] = [];
    const twice = new Set<string>();
    let laid = 0;
    kinds.forEach((k, i) => {
      const digs = cardData(game, kindId(k))?.digs !== undefined;
      for (const tier of [1, 3])
        for (const cases of crowds) {
          const c = cases[i % cases.length]!;
          const deck = Array.from({ length: 5 }, () => ({ card: kindId(k) as never, upgraded: true, tier }));
          const s = encounterState(game, { caseId: c.id as CaseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 90 }, 7000 + i);
          if (s.screen.screen !== "encounter") continue;
          const uid = s.screen.enc.piles.hand.map((h) => h.uid as unknown as number).find((u) => s.run.deck[u as never]?.card === kindId(k));
          if (uid === undefined) continue;
          let turn: ReturnType<typeof turnOf> = null;
          for (let at = 0; at < 4 && turn === null; at++) turn = turnOf(game, s, [{ uid, at }], "forecast");
          if (turn === null) continue;
          laid++;
          const dealt = turn.dealt[uid] ?? [];
          if (dealt.length === 0) continue;
          const o = observe(game, s);
          const card = o.run.deck.find((x) => (x.uid as unknown as number) === uid)!;
          const tiers = turn.fires.filter((f) => f.uid === uid).map((f) => f.tier);
          const face = faceOf(card, uid, o, turn.widths[uid], tiers.length === 0 ? undefined : Math.max(...tiers), turn.counted[uid], turn.scales[uid] ?? null, dealt).face;
          const twiceOnOne = dealt.some((d, n) => dealt.some((e, m) => m > n && e.fire === d.fire && e.foe === d.foe));
          if (twiceOnOne) twice.add(KINDS[k].name);
          const bad = wrongHit(face, dealt, digs);
          if (bad !== null) wrong.push(`${KINDS[k].name} t${tier} [${c.id}]: ${bad}`);
        }
    });
    expect(wrong, `${wrong.length} wrong of ${laid} laid`).toEqual([]);
    // The class is reached: a card that strikes a foe twice in a fire was laid, Hail of Stones among them.
    expect([...twice]).toContain("Hail of Stones");
  });
});

// The owner's fresh player, 2026-12-22: under Raise the Fold a laid Drystone Wall's face showed a hit of 5, and its words
// never said it hits. Held for every wall the pool lays beside a Fold, with a card laid just right of it, which has it hit
// (the Fold's rule since 2026-12-23).
describe("a wall that hits under a Fold", () => {
  // The Brace laid just right of each has it hit.
  it("says so in its words", () => {
    const first = Object.values(game.content.cases).find((c) => c.act === 1)!;
    const walls = (Object.keys(KINDS) as KindKey[]).filter((k) => k !== "fold" && game.content.cards[kindId(k)] !== undefined && cardData(game, kindId(k))?.wall !== undefined);
    let hit = 0;
    for (const k of walls) {
      const deck = (["fold", k, "brace", "brace", "brace"] as const).map((x) => ({ card: kindId(x) as never, upgraded: true, tier: 1 }));
      const inner = encounterState(game, { caseId: first.id as CaseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 90 }, 4242);
      if (inner.screen.screen !== "encounter") throw new Error("no fight");
      const uidOf = (x: KindKey): number => inner.screen.screen === "encounter" ? (inner.screen.enc.piles.hand.find((h) => inner.run.deck[h.uid]?.card === kindId(x))!.uid as unknown as number) : -1;
      const uid = uidOf(k);
      const wall = [{ uid: uidOf("fold"), at: 0 }, { uid, at: 1 }];
      const width = engine.observe({ inner, row: wall }).turn!.widths[uid]!;
      const o = engine.observe({ inner, row: [...wall, { uid: uidOf("brace"), at: 1 + width }] });
      const dealt = o.turn?.dealt[uid] ?? [];
      const face = rowFace(o, uid)!;
      const said = laidWords(o, uid, face.said).line;
      if (dealt.length > 0) hit++;
      expect(/it hits for/.test(said), `${KINDS[k].name}: ${face.face.text} says "${said}"`).toBe(dealt.length > 0);
      if (dealt.length > 0) expect(said).toContain(`it hits for ${dealt.map((d) => d.amount).join(" and ")}`);
    }
    expect(hit).toBeGreaterThan(0);
  });
});
