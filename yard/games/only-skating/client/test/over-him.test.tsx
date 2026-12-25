// What stands over a foe (does.tsx), in every fight of the game: every sign of it answers in words under the pointer, and on
// a phone the words of the whole row have each sign's; none of them goes for being pointed at; and what he says of a blow
// that riding changes has both prices. Regression (2026-12-24, somebody who had read every sign): the struck-out splash had its words
// and never showed them, since pointing at him asked for the landing on him, and the splash went from under the pointer.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EnemyView, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, playerView, step } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { LINE_EV } from "../../mechanics/types.ts";
import { edit, endTurn, fightOf, flat } from "../../test/helpers/fight.ts";
import { lineFor, spotFight } from "../../test/helpers/spots.ts";
import { OverHim, overSays, overWide } from "../does.tsx";
import { engine } from "../engine.tsx";
import { endsOn, overHead } from "../fight.tsx";
import client from "../index.tsx";
import { overRows } from "../phone/fight.tsx";
import { foesPart, phoneLayoutOf } from "../phone/table.ts";
import type { Shape, SkateObs } from "../shape.tsx";
import { END } from "../shape.tsx";
import { ON_HIS_WAY, encounterOf, laidFoes, layoutFor, placeOf, sceneOf } from "../table.tsx";

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
/** Whose blow comes on which turn, and how hard. */
type Coming = { readonly turn: number; readonly uid: number; readonly n: number | null };
type At = { readonly ride: boolean; readonly foe: number | null };
const REST: At = { ride: false, foe: null };

/** What stands over him while she points there, as markup, and in a phone's words. */
function over(o: SkateObs, e: EnemyView, at: At): { readonly html: string; readonly says: string } {
  const enc = encounterOf(o)!, ends = endsOn(o, enc, null, { theirs: false, line: null, thing: false, ...at }), uid = e.uid as number;
  const intent = overHead(e, enc, ends), stops = ends.stops.has(uid);
  const him = createElement(OverHim, { figure: `foe:${uid}` as never, uid, intent, over: ends.costs.blows.get(uid), stops, h: 68, deed: 42 });
  return { html: renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, him)), says: overSays(intent, stops) };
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
  let s: GameState = fightOf(game, fight(f), [...STARTER, ...Array.from({ length: 6 }, () => pick(CARD_KEYS))], { seed: 7, hp: 200, act: Number(f[1]) as 1 | 2 | 3 | 4, difficulty: r.chance(0.5) ? "hard" : "regular" });
  const g = gameForRun(game, s.run);
  for (let i = 0; i < 40 && s.screen.screen === "encounter" && s.screen.enc.turn <= turns; i++) {
    const legal = legalActions(g, s), stop = legal.filter((l) => l.action.t === "endTurn"), go = legal.filter((l) => l.action.t !== "endTurn");
    if (i % 3 === 0 || go.length === 0) yield engine.observe(s) as SkateObs;
    const x = step(g, s, (go.length > 0 && (stop.length === 0 || r.chance(0.7)) ? pick(go) : pick(stop)).action, { events: false });
    if (!x.ok) throw new Error("a legal action was refused");
    s = x.state;
  }
}

describe("what stands over a foe", () => {
  it("answers in words, every sign of it, in every fight, and stands while he or an end is pointed at", { timeout: 120_000 }, () => {
    const wrong = new Set<string>();
    let seen = 0;
    for (const f of FIGHT_KEYS) {
      for (const o of moments(f, 4)) {
        for (const e of encounterOf(o)?.enemies ?? []) {
          const rest = over(o, e, REST), here = `${f}, ${e.name}`, row = signs(rest.html);
          seen += row.length;
          for (const x of row) {
            if (x.line === "") wrong.add(`${here}: ${x.is} says nothing`);
            else if (!text(rest.says).includes(x.line)) wrong.add(`${here}: ${x.is} says "${x.line}", and a phone's row "${rest.says}"`);
          }
          for (const g of new Set(row.map((x) => x.is))) if (row.filter((x) => x.is === g).length > 1) wrong.add(`${here}: ${g} stands twice, ${rest.says}`);
          // What comes to nothing has no number (a brute at full health "mends 0").
          if (/(^|\s)[+−]?0(\s|$)/.test(rest.html.replace(/<[^>]*>/g, " "))) wrong.add(`${here}: a sign with a 0 beside it, ${rest.says}`);
          for (const at of [{ ride: true, foe: null }, { ride: false, foe: e.uid as number }]) {
            const then = signs(over(o, e, at).html);
            // What riding makes of his blow is the blow itself while she points at the way on.
            for (const x of row) if (!(at.ride && x.is === "ride") && !then.some((y) => y.is === x.is)) wrong.add(`${here}: ${x.is} goes when ${at.ride ? "the way on" : "he"} is pointed at`);
            for (const x of then) if (x.line === "") wrong.add(`${here}: ${x.is} says nothing while pointed at`);
          }
        }
      }
    }
    expect([...wrong].slice(0, 20)).toEqual([]);
    expect(seen).toBeGreaterThan(900);
  });

  // Regression (2026-12-24, three Troopers on a phone, five against her at a desk): a small deed was reckoned narrower than it
  // is drawn and the turns somebody waits not at all, so that the next man's blow lay on the last sign of the one before him.
  it("is reckoned as wide as it is drawn, so that nothing over one lies on the next one's", { timeout: 120_000 }, () => {
    const narrow = new Set<string>();
    let seen = 0;
    for (const f of FIGHT_KEYS) for (const o of moments(f, 4)) for (const e of encounterOf(o)?.enemies ?? []) for (const [h, deed] of [[43, 28], [68, 34], [68, 42]] as const) {
      const enc = encounterOf(o)!, ends = endsOn(o, enc, null, { theirs: false, line: null, thing: false, ...REST }), uid = e.uid as number, intent = overHead(e, enc, ends), of = ends.costs.blows.get(uid), stops = ends.stops.has(uid);
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(OverHim, { figure: `foe:${uid}` as never, uid, intent, over: of, stops, h, deed })));
      // What each deed has inside its rim: its room at both ends (cost.tsx), its signs, and its letters at the narrowest.
      const px = (style: string, name: string): number => Number(new RegExp(`${name}:[^;"]*?\\* ?([\\d.]+)\\)`).exec(style)?.[1] ?? NaN);
      const deeds = html.split('data-deed=""').slice(1).map((x) => x.split("</span></span>")[0]!).map((x) => {
        const inner = /<span style="([^"]*)"/.exec(x.slice(x.indexOf(">") + 1))![1]!, letters = text(x.slice(x.indexOf(">") + 1).replace(/<svg.*?<\/svg>/g, "").replace(/<[^>]*>/g, "")).length, signs = (x.match(/<svg/g) ?? []).length;
        return 3 + 2 * Number(/padding:0 [^;"]*?\* ?([\d.]+)\)/.exec(inner)![1]) + signs * px(inner, "font-size") + letters * px(inner, "font-size") * 0.38;
      });
      seen += deeds.length;
      const least = (html.includes("data-splash") ? (h * 78) / 68 : 0) + deeds.reduce((n, w) => n + w + 5, 0) - (html.includes("data-splash") ? 0 : 5);
      if (html !== "" && !(overWide(intent, of, stops, h, deed) >= least - 1)) narrow.add(`${f}, ${e.name}, ${deed}: ${Math.round(overWide(intent, of, stops, h, deed))} for at least ${Math.round(least)}`);
    }
    expect([...narrow].slice(0, 20)).toEqual([]);
    expect(seen).toBeGreaterThan(1000);
  });

  // Regression (2026-12-24, two runs lost at the Last Park in turn 2 to one blow of a god's Bailiff, 58 and 35): one who waits had
  // his struck splash alone over him, and what he would hit for, doubled for each turn he waits, stood nowhere on the page.
  it("has what each who waits will hit for beside his struck splash, and that is what comes when she only rides on", () => {
    const gods = ["spin", "flip", "hands"] as const;
    for (const [f, act] of [["a4-park", 3], ["a1-sacks", 1], ["a3-boss", 3]] as const) {
      let s = fightOf(game, fight(f), STARTER, { act, hp: 900, difficulty: "hard", debt: (r) => ({ ...r, owed: gods.map((god, i) => ({ id: i + 1, god, blessing: null, act: 1, from: "foe" as const })), nextId: 4 }) });
      const g = gameForRun(game, s.run), came: Coming[] = [], said: Coming[] = [];
      for (let turn = 1; turn <= gods.length; turn++) {
        const o = engine.observe(s) as SkateObs, ride = o.turn!.ends.find((e) => e.key === END.ride)!;
        // What riding on brings of each (bill.test.tsx reads it against her health).
        for (const uid of said.filter((x) => x.turn === turn).map((x) => x.uid)) came.push({ turn, uid, n: ride.bill.blows.find((b) => b.uid === uid)?.n ?? 0 });
        for (const e of encounterOf(o)!.enemies) {
          const { html, says } = over(o, e, REST), n = /data-blow-does="grows" data-blow-does-n="(\d+)"/.exec(html)?.[1];
          // Whose turn comes later has its number, and what he hits for in the words of that.
          const later = /On turn (\d+) he hits for (\d+)\./.exec(says);
          if (later !== null) expect([n, signs(html).find((x) => x.is === "spares")!.line.includes(later[0]!)], f).toEqual([undefined, true]);
          if (html.includes('data-blow="') || n === undefined) continue;
          expect(html, f).toContain('data-chip-glyph="spares"');
          if (says.includes(`Next turn he hits for ${n}.`)) said.push({ turn: turn + 1, uid: e.uid as number, n: Number(n) });
          else expect(says, f).toContain(`Next turn it hits for ${n}.`);
        }
        const r = step(g, s, legalActions(g, s).find((l) => (l.key as string) === END.ride)!.action);
        if (!r.ok || r.state.screen.screen !== "encounter") throw new Error(`${f}: she cannot ride on`);
        s = r.state;
      }
      expect(said.length, f).toBeGreaterThan(1);
      expect(came, f).toEqual(said.filter((x) => x.turn <= gods.length));
    }
  });

  // Regression (2026-12-24, somebody new to it): one who had just stepped in stood there as they all do, and only a mark over
  // his head said that he does nothing until her next turn.
  it("has whoever has just stepped in half a pace behind his place and in shade, until her next turn begins", () => {
    type M = Parameters<typeof sceneOf>[0];
    /** Of each who stands there, how far behind his place he is, in his own height, and how much light is on him. */
    const stood = (m: M) => [boxFor({ w: 1728, h: 934 }), boxFor({ w: 844, h: 390 }, "phone")].map((fits) => {
      if (!fits.ok) throw new Error("no page this large");
      const { box } = fits;
      const l = layoutFor(box, encounterOf(m.shown ?? m.obs)!), at = laidFoes(m)!;
      return sceneOf(m, box)!.figures.slice(1).map((f, i) => ({ back: Math.round((100 * (f.feet.x + l.stage.x - placeOf(layoutFor(box, at), at.enemies[i]!.uid as number).feet.x)) / f.height) / 100, light: f.value ?? 1 }));
    });
    const seen = (s: GameState, shown = s, view = playerView(s)): M => ({ obs: engine.observe(s), shown: engine.observe(shown), view }) as unknown as M;
    const [shade, light] = [{ back: ON_HIS_WAY.back, light: ON_HIS_WAY.value }, { back: 0, light: 1 }];
    // Her turn goes on over the landing that brings them in.
    const before = edit(game, spotFight("a2-first-swarm"), (es) => void es.run.relics.push("double_set" as (typeof es.run.relics)[number]));
    const all = (s: GameState) => edit(game, s, (es) => es.enc.enemies.forEach((e) => void (e.hp = 1)));
    const land = (s: GameState) => { const at = lineFor(all(s), 4000); return endTurn(game, at, legalActions(gameForRun(game, at.run), at).map((l) => l.key as string).find((k) => k.startsWith("endTurn:land:"))!.slice("endTurn:".length)).state; };
    const came = land(before), o = engine.observe(came) as SkateObs, enc = encounterOf(o)!;
    expect(enc.turn).toBe(1);
    expect(enc.enemies.length).toBeGreaterThan(0);
    for (const e of enc.enemies) expect(e.justIn).toBe(true);
    for (const row of [...stood(seen(before)), ...stood(seen(endTurn(game, came).state))]) expect(row).toEqual(row.map(() => light));
    for (const row of stood(seen(came))) expect(row).toEqual(row.map(() => shade));
    // What he will hit for is not among this turn's hits.
    expect(o.turn!.ends.find((e) => e.key === END.ride)!.bill.blows).toEqual([]);
    // Where that landing ends her turn, they stand so while the others have theirs, and step up as hers begins.
    const next = land(spotFight("a2-first-swarm")), now = playerView(next);
    expect(encounterOf(engine.observe(next) as SkateObs)!.turn).toBe(2);
    for (const row of stood(seen(next, before, { ...now, encounter: { ...now.encounter!, turn: 1 } }))) expect(row).toEqual(row.map(() => shade));
    for (const row of stood(seen(next, before, now))) expect(row).toEqual(row.map(() => light));
  });

  // Regression (2026-12-24, the Last Park on a phone with three debts owed): what stood over six of them lay over each other and ran out of the
  // page, and moved apart it lay under what is said to her, in front of the foes' part.
  // So did the signs of the five men before the Pay Wagon (2026-12-24, the bosses' pictures on a phone).
  it("stands over six of them on a phone inside their part of the page, and none over another's", () => {
    const fits = boxFor({ w: 844, h: 390 }, "phone");
    if (!fits.ok) throw new Error("a phone has no box");
    const W = fits.box.size.w;
    const park = fightOf(game, fight("a4-park"), STARTER, { act: 3, hp: 70, difficulty: "hard", debt: (r) => ({ ...r, owed: (["spin", "flip", "hands"] as const).map((god, i) => ({ id: i + 1, god, blessing: null, act: 1, from: "foe" as const })), nextId: 4 }) });
    // One man more comes each turn; behind her Block each takes his pay from the Wagon, which is a sign more over him.
    let wagon = fightOf(game, fight("a1-boss"), STARTER, { act: 1, hp: 999, difficulty: "hard" });
    for (let i = 0; i < 4; i++) wagon = endTurn(game, wagon).state;
    for (const [s, where] of [[park, "last-park"], [wagon, "gate"], [edit(game, wagon, (es) => void (es.enc.player.block = 400)), "gate"]] as const) {
      const o = engine.observe(s) as SkateObs, enc = encounterOf(o)!, ends = endsOn(o, enc, null, { theirs: false, line: null, thing: false, ...REST });
      const l = phoneLayoutOf(fits.box, enc.enemies.map((e) => ({ uid: e.uid as number, enemy: e.enemy })), where);
      const { does, rows } = overRows(l, enc.enemies.map((e) => ({ uid: e.uid as number, intent: overHead(e, enc, ends), over: ends.costs.blows.get(e.uid as number), stops: ends.stops.has(e.uid as number) })), W);
      const at = [...does].map(([uid, d]) => ({ from: rows.get(uid)! - d.wide / 2, to: rows.get(uid)! + d.wide / 2, top: d.foot - d.h * l.u, foot: d.foot })).sort((a, b) => a.from - b.from);
      expect(at, where).toHaveLength(6);
      if (s !== park) for (const [uid, d] of does) expect(Math.abs(rows.get(uid)! - d.x), `${where}: over his own head`).toBeLessThan(d.wide / 2);
      expect(at[0]!.from, where).toBeGreaterThanOrEqual(foesPart(W).from - 8);
      expect(Math.max(...at.map((x) => x.to)), where).toBeLessThanOrEqual(W);
      for (const [i, a] of at.entries()) for (const b of at.slice(i + 1)) expect(a.to <= b.from || a.top >= b.foot || b.top >= a.foot, `${where} ${JSON.stringify([a, b])}`).toBe(true);
    }
  });

  // Regression (2026-12-24, played): his sign followed RIDE ON alone, and the 40 on it came off the Wagon's Block first, which
  // nothing said: men who were to end it left it standing.
  it("lights the sign of each of the Pay Wagon's men her Block stops, for the end she points at, and its bar has what it is then left with, all through the fight", { timeout: 60_000 }, () => {
    let [lit, dark, pale] = [0, 0, 0];
    for (const difficulty of ["hard", "regular"] as const) {
      let s: GameState = edit(game, fightOf(game, fight("a1-boss"), STARTER, { act: 1, hp: 999, difficulty }), (es) => void (es.enc.enemies.at(-1)!.hp = 3000));
      // Her Block over what closes in on her, from none to enough for all of them, and a line for none of them, for one, and for more.
      for (const [turn, line] of [0, 14, 60, 0, 700].entries()) {
        for (const block of [0, 1, 2, 3, 5, 7, 9, 13, 40]) {
          const at = lineFor(edit(game, s, (es) => void (es.enc.player.block = block)), line), o = engine.observe(at) as SkateObs, enc = encounterOf(o)!, wagon = enc.enemies.at(-1)!, men = enc.enemies.slice(0, -1);
          for (const end of o.turn!.ends) {
            const done = endTurn(game, at, end.kind === "ride" ? "ride" : `land:${end.foe}`);
            const torn = new Set(flat(done.events as unknown as LogEntry[]).flatMap((e) => (e.e === "mech" && e.ev === LINE_EV.spotMoved && e.told?.startsWith("He tears") === true ? [e.about!.foe as number] : [])));
            const on: At = { ride: end.kind === "ride", foe: end.foe }, ends = endsOn(o, enc, null, { theirs: false, line: null, thing: false, ...on }), here = `${difficulty}, turn ${turn + 1}, ${block} Block, a line of ${line}, ${end.key}`;
            for (const man of men) {
              const { html } = over(o, man, on), is = /data-lit=""/.test(html);
              expect(is, `${here}, ${man.uid}`).toBe(torn.has(man.uid as number));
              if (is) expect(html, here).toContain('data-chip-glyph="plate"');
              // Who takes coin says so, and one she stops takes none.
              expect(is && html.includes('data-blow-does="gold"'), here).toBe(false);
              if (is) lit++;
              else if (html.includes('data-chip-glyph="plate"')) pale++;
              else dark++;
            }
            const left = ends.lefts.get(wagon.uid as number), after = done.state.screen.screen === "encounter" ? done.state.screen.enc.enemies.find((e) => e.uid === wagon.uid) : undefined;
            expect(left?.leaves ?? wagon.hp, here).toBe(after?.hp ?? 0);
          }
        }
        s = endTurn(game, edit(game, s, (es) => void (es.enc.player.block = 3))).state;
      }
    }
    expect(Math.min(lit, dark, pale)).toBeGreaterThan(20);
  });

  it("has the Mummer's cue as the blow of a landing, with twice it beside that for riding, and the words of both", () => {
    const cues = [...moments("a3-rewrite" as (typeof FIGHT_KEYS)[number], 6)].flatMap((o) => (encounterOf(o)?.enemies ?? []).map((e) => over(o, e, REST)).filter((x) => /data-blow-does="ride"/.test(x.html) && x.says.includes("if you ride")));
    expect(cues.length).toBeGreaterThan(0);
    for (const { html, says } of cues) {
      const n = Number(/data-blow="(\d+)"/.exec(html)![1]);
      expect(html).toContain('data-blow-does-n="×2"');
      expect(says).toContain(`${n} damage, ${2 * n} if you ride`);
    }
  });
});
