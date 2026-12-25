// What stands on the fight's page is what then happens (docs/yard/four-dollars/tests.md, C1, C2, C11, B3 to B11): every case,
// a few turns of it, with a deck, relics and a teller of its own. A card is held over somebody and let go (held.ts); cards are
// laid for the case, the page is drawn and read, and the turn is ended. foretold.test.ts walks them on Regular, foretold-hard on Hard.

import { beforeAll, describe, expect, it } from "vitest";
import type { Game, GameState, LegalAction } from "@yard/core";
import { cloneState, legalActions, observe, parseSpendPayload } from "@yard/core";
import { noir } from "@yard/content-noir";
import { narrate } from "@yard/protocol";
import { stepped } from "../../../protocol/test/truth/checks.ts";
import { rand } from "../../../protocol/test/truth/helpers.ts";
import { TELLERS, wideStart } from "../../../protocol/test/truth/wide.ts";
import { firstKey } from "../../src/shared/session/first.ts";
import { plainLine } from "../../src/shared/ui/flags.ts";
import { assets, render } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { checkHeld, sessionAt } from "./held.ts";
import type { Told } from "./page.ts";
import { barsWrong, before, cameIn, holds, landed, sorted, startDoes, told } from "./page.ts";

const TURNS = 3;

/** From the turn `from` on everybody he may hit is on his last legs, so that rooms are cleared and cases close; he never is. */
function frail(game: Game, state: GameState, from: number): GameState {
  const s = cloneState(state);
  s.run.hp = s.run.maxHp = 900;
  if (s.screen.screen === "encounter" && s.screen.enc.turn >= from) for (const e of s.screen.enc.enemies) if (game.content.enemies[e.enemy]?.untouchable !== true) e.hp = Math.min(e.hp, 4);
  return s;
}

/** The same turn once every card of the deck in the hand is played; what the room puts there each turn stays. */
function emptied(state: GameState, was: GameState): GameState {
  const s = cloneState(state);
  if (s.screen.screen !== "encounter") return s;
  const { piles } = s.screen.enc, yours = piles.hand.filter((h) => was.run.deck[h.uid] !== undefined);
  piles.hand = piles.hand.filter((h) => !yours.includes(h));
  piles.discard.push(...yours.map((h) => h.uid));
  return s;
}

const fightOf = (game: Game, s: GameState) => { const { screen } = observe(game, s); return screen.view === "encounter" ? screen : null; };
/** Whether it still is that fight: the next one can be in the same room again. */
const sameFight = (a: GameState, b: GameState): boolean => a.screen.screen === "encounter" && b.screen.screen === "encounter" && a.run.day === b.run.day && a.screen.enc.key === b.screen.enc.key;
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** A name or a sentence that is not the player's: an id, a rule's number, a flag between asterisks, "A Usher", a step that turns into itself. */
const NOT_WORDS = /[A-Za-z]_[A-Za-z]|\(rules? \d|\*\w+\*|\b[Aa] (?:[AEIO]|[aei])[a-z]|(\b[A-Z][^.]*?) turns into \1\b/;

function walk(hard: boolean) {
  const { store, clock } = testStore();
  const bad: string[] = [], words = new Set<string>();
  const seen = { turns: 0, held: 0, closed: 0, came: 0, now: 0, boxes: 0, later: 0, counts: 0, bars: 0 };

  /** The page of a state, with the cards of this end of the turn laid, or this card in hand. */
  const page = (game: Game, state: GameState, with_: LegalAction | null): Told => {
    store.load(sessionAt(game, state));
    clock.advance(400);
    if (with_?.action.t === "endTurn") store.setStaging(parseSpendPayload(with_.action.payload)!.spend);
    if (with_?.action.t === "play") store.select(with_.action.card);
    const p = told(render(store));
    for (const w of p.words) if (NOT_WORDS.test(w)) words.add(w);
    return p;
  };

  const fight = (id: string, n: number): void => {
    const { game } = TELLERS[n % TELLERS.length]!;
    let seed = 6000 + n * 100, r = rand(seed), s = wideStart(game, r, seed, id);
    // The setting is one of the things a seed deals.
    while ((s.run.difficulty === "hard") !== hard) s = wideStart(game, (r = rand(++seed)), seed, id);
    const say = (what: string) => bad.push(`${id} (${seed}, ${s.run.tuning ?? "Augie"}): ${what}`);
    /** Does it; whoever it brings in was announced. */
    const does = (l: LegalAction, drawn: () => Told) => {
      const was = s, res = stepped(game, s, l);
      // The end of the last act's boss, which only a run that came that far has.
      if (res === null) return null;
      s = res.state;
      for (const line of narrate(res.events, observe(game, was), observe(game, s), { turns: "rule", content: game.content }).map((x) => plainLine(x, observe(game, was).run.flagMeanings))) if (NOT_WORDS.test(line)) words.add(line);
      // Whom a step calls in stands on that step; and one who comes and falls in the turn that closes the case is nobody's news.
      const came = sameFight(was, s) ? cameIn(res.events).filter((c) => c.why !== "called") : [];
      if (came.length === 0) return res.events;
      // Of a card that turns something up on its way the page says no more than comes before that, and nothing of one picked for another.
      if (l.action.t !== "play" && l.action.t !== "endTurn") return res.events;
      if (l.action.t === "play" && sessionAt(game, was).previewPlay(l.key)?.cut !== "arrival") return res.events;
      const p = drawn();
      for (const c of came) {
        // With his glasses on nobody knows that the last of them is about to leave.
        if (c.why === "cleared" && l.action.t === "endTurn" && p.unknown?.includes("hiddenIntents") === true) continue;
        seen.came++;
        // One sign may stand for them all: who the clear brings, and whom the step it fills calls in after them (Gold Tooth fills three in a row).
        if (!p.doors.concat(p.planned).some((door) => door === c.who || (c.all !== c.who && holds(door, c.all)))) say(`${l.key}: ${c.who} came in (${c.why}), and the page said [${p.doors.join(" | ")}] ${p.planned}`);
        if (l.action.t !== "play" || c.why !== "cleared" || p.tell?.who !== c.who) continue;
        seen.now++;
        if (p.tell.comes !== "now") say(`${l.key}: ${c.who} came in at once, and the door said at the end of the turn`);
      }
      return res.events;
    };
    const from = 2 + (n % 2);
    for (let k = 0; k < 40 && s.screen.screen === "encounter" && s.screen.enc.turn <= TURNS; k++) {
      s = frail(game, s, from);
      const legal = legalActions(game, s), now = fightOf(game, s)!, last = now.turn >= from;
      const plays = legal.filter((l) => l.action.t === "play"), ends = legal.filter((l) => l.action.t === "endTurn" && !parseSpendPayload(l.action.payload)!.optionalFirst);
      if (now.pending !== null || (plays.length > 0 && r.chance(last ? 0.8 : 0.5))) {
        // With something to choose no turn can be ended, and what the enemy turn takes still stands there.
        if (now.pending !== null && r.chance(0.1) && page(game, s, null).loss !== Math.max(0, now.incoming.lost)) say(`with a choice waiting the bar does not say ${now.incoming.lost}`);
        const hp = (l: LegalAction): number => now.enemies.find((e) => l.action.t === "play" && e.uid === l.action.target)?.hp ?? 999;
        const l = now.pending !== null ? legal[r.below(legal.length)]! : last ? plays.reduce((a, b) => (hp(b) < hp(a) ? b : a)) : plays[r.below(plays.length)]!;
        if (now.pending === null && r.chance(0.3)) {
          seen.held++;
          for (const b of checkHeld(sessionAt(game, s), game, s, l).bad) say(b);
        }
        const was = s;
        if (does(l, () => page(game, was, l)) === null) return;
        continue;
      }
      const first = legal.filter((l) => l.key.startsWith(firstKey(null)));
      if (first.length > 0 && r.chance(0.15)) does(first[r.below(first.length)]!, () => page(game, s, null));
      const was = s, end = r.chance(0.25) ? ends[0]! : ends.slice(-6)[r.below(Math.min(6, ends.length))]!, p = page(game, s, end);
      const events = does(end, () => p);
      if (events === null) return;
      const got = landed(events), after = fightOf(game, s), what = `turn ${now.turn}, ${end.key}`;
      const over = !sameFight(was, s);
      seen.turns++;
      if (over) seen.closed++;
      // A card not yet seen, or a thing found out, may hit him too.
      if (p.unknown === null || p.unknown === "hiddenIntents") {
        seen.bars += p.foes.size;
        for (const b of barsWrong(p, events)) say(`${what}: ${b}`);
      }
      const signs = p.rows.filter((x) => !x.later && !x.nothing).flatMap((x) => x.hits.map((h) => h.n));
      if (p.unknown === null) {
        const goes = p.meter !== null && p.meter.ends && p.meter.filled + p.meter.next >= p.meter.size;
        if (p.closes !== over && !goes) say(`${what}: the button says ${p.closes ? "CLOSE THE CASE" : "END TURN"}, and the case is ${over ? "closed" : "open"}`);
        if (got.lost !== Math.min(was.run.hp, p.loss)) say(`${what}: −${p.loss} by his health, and ${got.lost} came off`);
        // Whoever plays cards at him has one number for them all (the Other Mr. Sloane).
        const alike = id === "the_other_mr_sloane" ? sum(signs) === sum(got.hits) : sorted(signs.map(String)) === sorted(got.hits.map(String));
        if (!alike) say(`${what}: the signs say ${signs.join(" ") || "no blow"}, and ${got.hits.join(" ") || "none"} fell`);
      } else if (p.least && got.lost < p.loss) say(`${what}: at least −${p.loss} by his health, and ${got.lost} came off`);
      if (over || after === null || p.unknown !== null) continue;
      if (p.meter !== null && after.meter !== null && now.meter?.page !== true) {
        if (p.meter.next > 0) seen.boxes++;
        if (Math.max(0, after.meter.filled - p.meter.filled) !== p.meter.next) say(`${what}: ${p.meter.next} boxes dashed, and ${after.meter.filled - p.meter.filled} filled`);
      }
      const put = new Map(before(events).flatMap((e) => (e.e === "placed" ? [[e.step as string, e.after] as const] : [])));
      for (const x of [...now.beats.flatMap((b) => b.steps), ...(now.optional === null ? [] : [now.optional])]) {
        const m = p.steps.get(x.key);
        // One that asks for more as cards are laid (Lot Thirty-One) says so beside its circles.
        const has = Math.min(put.get(x.key) ?? x.placed, x.size ?? 0);
        if (m !== undefined && x.size === m.of && m.then !== has) say(`${what}: ${m.then} of ${m.of} on ${x.key}, and it has ${has}`);
      }
      const count = (after.mech?.["case"] as { readonly now?: { readonly sign?: { readonly n?: unknown } } } | undefined)?.now?.sign?.n;
      if (p.count !== null && typeof count === "number") {
        seen.counts++;
        if (p.count !== count) say(`${what}: the room's sign goes to ${p.count}, and says ${count}`);
      }
      if (startDoes(events)) continue;
      // What stands in grey is the number he shows as that turn comes, or wears a plus and is the least of it, with no card left in the hand too.
      for (const there of [after, fightOf(game, emptied(s, was))!])
        for (const g of p.rows.filter((x) => x.later && !x.nothing)) {
          const comes = there.enemies.find((e) => String(e.uid) === g.of)?.intent;
          const hits = comes == null || comes.nothing !== null || comes.hesitate ? [] : comes.parts.flatMap((x) => (x.part === "hit" && x.byThen.length === 0 ? Array.from({ length: x.hits }, () => x.perHit) : []));
          if (hits.length !== g.hits.length) continue;
          seen.later += hits.length;
          if (g.hits.some((h, i) => (h.least ? hits[i]! < h.n : hits[i] !== h.n))) say(`${what}: in grey over ${g.of} ${g.hits.map((h) => `${h.n}${h.least ? "+" : ""}`).join(" ")}, and then ${hits.join(" ")}`);
        }
    }
  };
  Object.values(noir.content.cases).forEach((c, n) => fight(c.id, n));
  return { bad, words: [...words], seen };
}

export function foretold(hard: boolean): void {
  describe(`the page of every fight on ${hard ? "Hard" : "Regular"}`, () => {
    let w: ReturnType<typeof walk>;
    beforeAll(async () => {
      await assets();
      w = walk(hard);
    }, 240_000);

    it("says before a move what the move then does", () => {
      expect(w.bad.slice(0, 12)).toEqual([]);
      expect(Object.entries(w.seen).filter(([, n]) => n < 3)).toEqual([]);
    });

    it("has no id, no rule's number and no “A Usher” in its words or in the log", () => expect(w.words.slice(0, 12)).toEqual([]));
  });
}
