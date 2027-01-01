// What stands over a foe (does.tsx) and on the ends of her turn (strip.tsx), in every fight of the game: every sign of it
// answers in words under the pointer, and on a phone the words of the whole row have each sign's; none of them goes for being
// pointed at; and what comes later or by her own choice is told beside what comes now.

import { expect, it } from "vitest";
import type { EnemyView, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, step } from "../../../../packages/core/src/index.ts";
import { rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, FIGHTS, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { LINE_EV } from "../../mechanics/types.ts";
import { edit, endTurn, fightOf, flat, lineIn } from "../../test/helpers/fight.ts";
import { lineFor, spotFight, tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { OverHim, overSays } from "../does.tsx";
import { engine } from "../engine.tsx";
import { endsOn, overHead } from "../fight.tsx";
import type { SkateObs } from "../shape.tsx";
import { END, FIG, mechOf } from "../shape.tsx";
import { bailiffGod, encounterOf, foePlate } from "../table.tsx";
import { turnOf } from "../turn.tsx";
import { FORMS, boxAt, markup, storeAt } from "./page.tsx";

type At = { readonly ride: boolean; readonly foe: number | null };
const REST: At = { ride: false, foe: null }, STORE = storeAt(null), DESK = boxAt("desk");

/** What stands over him while she points there, as markup, and in a phone's words. */
function over(o: SkateObs, e: EnemyView, at: At): { readonly html: string; readonly says: string } {
  const enc = encounterOf(o)!, ends = endsOn(o, enc, null, { theirs: false, line: null, thing: false, ...at }), uid = e.uid as number, intent = overHead(e, enc, ends), stops = ends.stops.has(uid);
  return { html: markup(STORE, DESK, <OverHim figure={`foe:${uid}` as never} uid={uid} intent={intent} over={ends.costs.blows.get(uid)} stops={stops} h={68} deed={42} />), says: overSays(intent, stops) };
}
const text = (s: string): string => s.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
/** Each sign of the row (the drawing in it has no words of its own): what it is, and what it says for itself. */
const signs = (html: string): readonly { readonly is: string; readonly line: string }[] =>
  [...html.matchAll(/<(?!svg)[a-z]+[^>]*role="img"[^>]*>/g)].map(([tag]) => ({
    is: /data-blow-does="(\w+)"/.exec(tag!)?.[1] ?? (/data-blow="/.test(tag!) ? "blow" : (/data-chip-glyph="(\w+)"/.exec(tag!)?.[1] ?? tag!)),
    line: text(/data-tip-line="([^"]*)"/.exec(tag!)?.[1] ?? ""),
  }));

/** The moments of a fight: played by turns nobody chose. */
function* moments(f: (typeof FIGHT_KEYS)[number], turns: number): Generator<SkateObs> {
  const r = rand(4001 + FIGHT_KEYS.indexOf(f)), pick = <T,>(xs: readonly T[]): T => xs[r.below(xs.length)]!;
  let s: GameState = fightOf(game, fight(f), [...STARTER, ...Array.from({ length: 6 }, () => pick(CARD_KEYS))], { seed: 7, hp: 200, act: FIGHTS[f]!.act, difficulty: r.chance(0.5) ? "hard" : "regular" });
  const g = gameForRun(game, s.run);
  for (let i = 0; i < 40 && s.screen.screen === "encounter" && s.screen.enc.turn <= turns; i++) {
    const legal = legalActions(g, s), stop = legal.filter((l) => l.action.t === "endTurn"), go = legal.filter((l) => l.action.t !== "endTurn");
    if (i % 3 === 0 || go.length === 0) yield engine.observe(s) as SkateObs;
    const x = step(g, s, (go.length > 0 && (stop.length === 0 || r.chance(0.7)) ? pick(go) : pick(stop)).action, { events: false });
    if (!x.ok) throw new Error("a legal action was refused");
    s = x.state;
  }
}

// Regression (2026-12-24, somebody who had read every sign): the struck-out splash had its words and never showed them, since pointing
// at him asked for the landing on him, and the splash went from under the pointer.
it("every sign over a foe answers in words, in every fight, and stands while he or an end is pointed at", () => {
  const wrong = new Set<string>();
  for (const f of FIGHT_KEYS) for (const o of moments(f, 3)) for (const e of encounterOf(o)?.enemies ?? []) {
    const rest = over(o, e, REST), here = `${f}, ${e.name}`, row = signs(rest.html), are = row.map((x) => x.is);
    for (const x of row) if (x.line === "" || !text(rest.says).includes(x.line)) wrong.add(`${here}: ${x.is} says "${x.line}", and a phone's row "${rest.says}"`);
    if (new Set(are).size < are.length) wrong.add(`${here}: ${are.join()}, one of them twice`);
    // What comes to nothing has no number (a brute at full health "mends 0").
    if (/(^|\s)[+−]?0(\s|$)/.test(rest.html.replace(/<[^>]*>/g, " "))) wrong.add(`${here}: a sign with a 0 beside it, ${rest.says}`);
    for (const at of [{ ride: true, foe: null }, { ride: false, foe: e.uid as number }]) {
      const then = signs(over(o, e, at).html);
      // What riding makes of his blow is the blow itself while she points at the way on.
      for (const is of are) if (!(at.ride && is === "ride") && !then.some((y) => y.is === is)) wrong.add(`${here}: ${is} goes when ${at.ride ? "the way on" : "he"} is pointed at`);
      for (const x of then) if (x.line === "") wrong.add(`${here}: ${x.is} says nothing while pointed at`);
    }
  }
  expect([...wrong].slice(0, 20)).toEqual([]);
});

// Regression (2026-12-24, two runs lost at the Last Park in turn 2 to one blow of a god's Bailiff, 58 and 35): one who waits had
// his struck splash alone over him, and what he would hit for, doubled for each turn he waits, stood nowhere on the page.
it("what each who waits will hit for stands beside his struck splash, and that is what comes when she only rides on", () => {
  const gods = ["spin", "flip", "hands"] as const;
  for (const [f, act] of [["a4-park", 3], ["a1-sacks", 1], ["a3-boss", 3]] as const) {
    let s = fightOf(game, fight(f), STARTER, { act, hp: 900, difficulty: "hard", debt: (r) => ({ ...r, owed: gods.map((god, i) => ({ id: i + 1, god, blessing: null, act: 1, from: "foe" as const })), nextId: 4 }) });
    /** Whose blow comes on which turn, and how hard. */
    const came: string[] = [], said: { readonly turn: number; readonly uid: number; readonly n: number }[] = [], all = (): string[] => said.filter((x) => x.turn <= gods.length).map((x) => `${x.turn} ${x.uid} ${x.n}`);
    for (let turn = 1; turn <= gods.length; turn++) {
      const o = engine.observe(s) as SkateObs, ride = o.turn!.ends.find((e) => e.key === END.ride)!;
      for (const { uid } of said.filter((x) => x.turn === turn)) came.push(`${turn} ${uid} ${ride.bill.blows.find((b) => b.uid === uid)?.n ?? 0}`);
      for (const e of encounterOf(o)!.enemies) {
        const { html, says } = over(o, e, REST), n = /data-blow-does="grows" data-blow-does-n="(\d+)"/.exec(html)?.[1];
        if (html.includes('data-blow="') || n === undefined) continue;
        expect(says, f).toMatch(new RegExp(`Next turn (it|he) hits for ${n}\\.`));
        if (says.includes("Next turn he")) said.push({ turn: turn + 1, uid: e.uid as number, n: Number(n) });
      }
      s = endTurn(game, s).state;
    }
    expect(said.length, f).toBeGreaterThan(1);
    expect(came, f).toEqual(all());
  }
});

// Regression (played by thumb, 2026-12-28): the Scab's Bailiff, whom a room of Act 3 has of its own, "collects your debt to the Scab", and
// she owed nobody.
it("a daemon says that he is here for a debt of hers where he came for one, and nowhere else", () => {
  const says = (f: (typeof FIGHT_KEYS)[number], owes: boolean): readonly boolean[] => {
    const s = fightOf(game, fight(f), STARTER, { act: 3, hp: 900, ...(owes ? { debt: (r) => ({ ...r, owed: [{ id: 1, god: "grind" as const, blessing: null, act: 1, from: "foe" as const }], nextId: 2 }) } : {}) });
    const o = engine.observe(s) as SkateObs, enc = encounterOf(o)!;
    return enc.enemies.filter((e) => bailiffGod(e.enemy as string) !== null).flatMap((e) => [false, true].map((phone) => foePlate(e, enc, null, mechOf(o), o.gods, [], phone).statuses.some((c) => c.tip.includes("Here for what you owe"))));
  };
  const rooms = FIGHT_KEYS.map((f) => says(f, false));
  expect(rooms.flat().length).toBeGreaterThan(0);
  expect(rooms.flat()).not.toContain(true);
  expect(says("a1-sacks", true)).toEqual([true, true]);
});

// Regression (2026-12-24, played): his sign followed RIDE ON alone, and the 40 on it came off the Wagon's Block first, which
// nothing said: men who were to end it left it standing.
it("the sign of each of the Pay Wagon's men her Block stops is lit, for the end she points at, and its bar has what it is then left with", () => {
  let [lit, dark] = [0, 0], s: GameState = edit(game, fightOf(game, fight("a1-boss"), STARTER, { act: 1, hp: 999, difficulty: "hard" }), (es) => void (es.enc.enemies.at(-1)!.hp = 3000));
  // Her Block over what closes in on her, from none to enough for all of them, and a line for none of them, for one, and for more.
  for (const line of [0, 14, 60, 700]) {
    for (const block of [0, 2, 5, 13, 40]) {
      const at = lineFor(edit(game, s, (es) => void (es.enc.player.block = block)), line), o = engine.observe(at) as SkateObs, enc = encounterOf(o)!, wagon = enc.enemies.at(-1)!;
      for (const end of o.turn!.ends) {
        const done = endTurn(game, at, end.kind === "ride" ? "ride" : `land:${end.foe}`), on: At = { ride: end.kind === "ride", foe: end.foe }, here = `a line of ${line}, ${block} Block, ${end.key}`;
        const torn = new Set(flat(done.events as unknown as LogEntry[]).flatMap((e) => (e.e === "mech" && e.ev === LINE_EV.spotMoved && e.told?.startsWith("He tears") === true ? [e.about!.foe as number] : [])));
        for (const man of enc.enemies.slice(0, -1)) {
          const is = /data-lit=""/.test(over(o, man, on).html);
          expect(is, `${here}, ${man.uid}`).toBe(torn.has(man.uid as number));
          if (is) lit++; else dark++;
        }
        const left = endsOn(o, enc, null, { theirs: false, line: null, thing: false, ...on }).lefts.get(wagon.uid as number), after = done.state.screen.screen === "encounter" ? done.state.screen.enc.enemies.find((e) => e.uid === wagon.uid) : undefined;
        expect(left?.leaves ?? wagon.hp, here).toBe(after?.hp ?? 0);
      }
    }
    s = endTurn(game, edit(game, s, (es) => void (es.enc.player.block = 3))).state;
  }
  expect(Math.min(lit, dark)).toBeGreaterThan(10);
});

// Regressions: RIDE ON showed the energy falls had taken of her next turn and LAND, whose strip had no room for it, did not, so that
// riding alone seemed to cost it (2026-12-24, two who had beaten the Prizefighter); and beside that energy there was room for one
// part more, and it was the 1 of Blood In, not the 15 of whoever steps in, all of which her Block took (played on Hard, 2026-12-25).
it.each(FORMS)("every LAND has on it the energy falls have taken of her next turn, and whoever steps in before a smaller part (%s)", (form) => {
  for (const key of FIGHT_KEYS) {
    const s = edit(game, lineFor(unhurt(spotFight(key)), 3), (es) => void (lineIn(game, es.state).next.energy = -2)), html = markup(storeAt(s), boxAt(form));
    for (const e of turnOf(s)!.ends.filter((x) => x.kind !== "ride")) {
      const strip = new RegExp(`<button[^>]*data-land="${e.kind === "thing" ? "thing" : FIG.foe(e.foe!)}".*?</button>`, "s").exec(html)?.[0] ?? "";
      expect(/data-part="energy" data-part-n="(\d+)"/.exec(strip)?.[1], `${key}, ${e.key}`).toBe(e.bill.parts.find((p) => p.why === "energy")?.n.toString());
    }
  }
  const enters = edit(game, tricksFor(unhurt(spotFight("a2-debt", { debt: (d) => ({ ...d, blessings: [{ id: "bloodIn", god: "spin", act: 1, debt: 9 }] }) })), [[60, "spin"], [40, "grind"]]), (es) => {
    lineIn(game, es.state).next.energy = -1;
    es.enc.player.block = 17;
  });
  expect(markup(storeAt(enters), boxAt(form))).toMatch(/data-part="enters" data-part-n="\d+"/);
});
