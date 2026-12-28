// What stands over and under a thing, on the cage and in the words behind a sign (KEPT.md B3 to B6, B18 to B20, R8, R15, R16). What holds
// for every sign of every page is in every-page.test.tsx, what a held card shows for every card in held-is-the-play.test.tsx.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/signs.test.tsx

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { type ActionId, caseId, cloneState, createLog, dealsOf, type EnemyDef, enemyDef, type EnemyView, gameForRun, type GameState, type LegalAction, legalActions, observe, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { shareAlike } from "../../../../packages/protocol/src/credits.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { creditsMarkup } from "../../../../packages/shell/node/credits-page.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { movesAhead } from "../../../../packages/wiki/src/behaviour.ts";
import { story } from "../../bible/story.ts";
import { GATES } from "../../content/act3/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { BAG, CORNERED, COUNTED, fightId, STARSTRUCK, trophyId } from "../../content/keys.ts";
import { kindId, type KindKey } from "../../mechanics/cage/cards.ts";
import { keyOf, saysOf, staysIn } from "../../mechanics/cage/foes/index.ts";
import { QUIET_FOR } from "../../mechanics/cage/foes/scp_939.ts";
import { movesLine } from "../../mechanics/cage/moves.ts";
import { guestTitle } from "../../mechanics/cage/ops/crowd.ts";
import { jitteryTitle } from "../../mechanics/cage/ops/marks.ts";
import { GIVES_HYPE, onCameraNow } from "../../mechanics/cage/ops/show.ts";
import { payTip } from "../../mechanics/cage/pay-words.ts";
import { CRISP } from "../../mechanics/cage/tuning.ts";
import { whoOf } from "../../mechanics/cage/who.ts";
import { MARKS, numberWord } from "../../mechanics/cage/words.ts";
import { CAGE, type CageState, type Trophies, TROPHY_KEYS, type TrophyKey } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { act, edit, putIn, read } from "../../test/helpers/cage-fixture.ts";
import { BEARS_LET_OUT, type FoeFight, foeFight, keyBy, lineOf, MOTH_SLIPS, plain as asksNothing, playIn, press, thingId, viewOf } from "../../test/helpers/foe-fight.ts";
import { BOSSES_LATER } from "../acts.ts";
import { look, stage } from "../art.tsx";
import { asksOf, frightLine, pushOfLine } from "../cage.tsx";
import { SHARED } from "../credits.ts";
import { DRESS } from "../dress.tsx";
import { counted, engine } from "../engine.tsx";
import { figureLine } from "../fight.tsx";
import client from "../index.tsx";
import { Mores, rungTip } from "../one-hand.tsx";
import { backIn } from "../pay.tsx";
import { widthOf } from "../letters.ts";
import { type PhoneFightLayout, TAB_MARKS_H } from "../phone/fight.tsx";
import { lineChips } from "../phone/marks.tsx";
import { wrap } from "../phone/rect.tsx";
import { type BeastState, type CageThing, type CardPick, type Model, type PlayPreview, type ThingAfter, DROP, HERO, lostBy, thingFigure, VALUE } from "../shape.tsx";
import { AFTER_DOOR } from "../signs.tsx";
import { unstanced } from "../skin/foe-acts.ts";
import { cardNumbers, comingOf, encounterOf, type FightLayout, hoverSays, intentOf, layoutOf, sceneWith, traitsLine } from "../table.tsx";
import { turnOf } from "../turn.tsx";
import { asWho } from "../who.ts";
import { cardFace } from "../wiki.tsx";
import { around, boxAt, type Form, FORMS, inPage, local, pageOf, plain, plainly, readOf, storeAt, tagged, words } from "./page.tsx";

const BOX = { desk: boxAt("desk", { w: 1728, h: 934 }), phone: boxAt("phone") };
/** A store at a fight, with a card of the hand held (its place in it as it was given) or none. */
function held(f: FoeFight, card: number | null) {
  const store = storeAt(f.s);
  if (card !== null) local(store, { t: "aim", card: f.hand[card] });
  return store;
}
const whole = (f: FoeFight, form: Form = "desk", card: number | null = null): string => pageOf(held(f, card), form, BOX[form]);
/** The same; with no card held, without the marks on those of the hand that say what each would do. */
const page = (f: FoeFight, form: Form = "desk", card: number | null = null): string => (card === null ? pageOf(storeAt(f.s, plainly), form, BOX[form]) : whole(f, form, card));
/** The values an attribute has on a page; those of it that are drawn as what the card held would make. */
const values = (markup: string, attr: string, then?: boolean): readonly string[] => tagged(markup, attr).filter((t) => then === undefined || t.then === then).map((t) => t.v);
/** The sign over a thing: each chip's glyph and its number. */
const over = (markup: string, uid: unknown): readonly string[] =>
  (markup.split(`data-intent-of="${thingFigure(uid as number)}"`)[1] ?? "").split("data-intent-of=")[0]!.split(" data-chip-glyph=").slice(1).map((chip) => [/^"(\w+)"/.exec(chip)![1], /^[^>]*data-chip-n="(\d+)"/.exec(chip)?.[1]].filter(Boolean).join(" "));
/** A fight of the pack's own as the helpers take one. */
const asFight = (s: GameState): FoeFight => ({ game, s, things: read(s, game).enc.enemies.map((e) => e.uid as number), hand: read(s, game).enc.piles.hand.map((h) => h.uid) });
const enemiesOf = (f: FoeFight): readonly EnemyView[] => {
  const { screen } = observe(f.game, f.s);
  return screen.view === "encounter" ? screen.enemies : [];
};
const deckOf = (...keys: readonly KindKey[]) => keys.map((k) => ({ card: kindId(k), upgraded: false }));

describe("the sign over a thing", () => {
  // Regressions (2026-12-22, 12-24): SCP-914 stood with no sign over it the turn its rule is about; the second guard of a room wore the first
  // one's dashed fist, and struck a turn after him.
  it("is a dashed fist in every room only over what then hits for that number, on the very next turn or, with two arrows after it, on the one after", () => {
    type Chip = { readonly glyph: string; readonly n: number | null; readonly times: number; readonly later?: true; readonly turns?: number };
    let checked = 0;
    for (const [i, c] of Object.values(game.content.cases).entries()) {
      const difficulty = i % 2 === 0 ? "regular" : "hard";
      let s: GameState = encounterState(game, { caseId: c.id, difficulty, soured: false, deck: deckOf("duck"), relics: [], flags: [], hp: 900, act: c.act }, 1), soon = new Map<number, number | null>();
      // One that somebody else's explosion got into the cage (SCP-7598) strikes from in there or not at all. SCP-650 walks in as a turn
      // without a sound ends, and SCP-2303 for the cards he keeps: out of the burst again they strike harder than a turn before.
      const signs = () => {
        const f = asFight(s), caged = new Set(viewOf(f).things.flatMap((x) => (x.inCage ? [x.uid] : [])));
        return new Map(enemiesOf(f).map((e) => [e.uid as unknown as number, { chips: (intentOf(e, false, game)?.chips ?? []) as readonly Chip[], not: caged.has(e.uid as unknown as number) || ["tapper", "ink"].includes(keyOf(e.enemy)) }]));
      };
      for (let t = 1, now = signs(); t <= 5; t++) {
        s = act(s, "endTurn:press", game).state;
        if (s.screen.screen !== "encounter") break;
        const then = signs();
        for (const [uid, { chips, not }] of then) {
          if (not) continue;
          const hits = chips.filter((y) => y.glyph === "hit").map((y) => (y.n ?? 0) * y.times), here = `${c.id}, ${difficulty}, turn ${t}`;
          if (soon.has(uid)) expect(hits, here).toContain(soon.get(uid));
          for (const x of now.get(uid)?.chips ?? []) if (x.glyph === "winds" && x.turns === undefined) {
            checked++;
            expect([x.later, hits.includes(x.n!)], here).toEqual([true, true]);
          }
        }
        soon = new Map([...now].flatMap(([uid, { chips }]) => chips.flatMap((x) => (x.glyph === "winds" && x.turns === 2 ? [[uid, x.n] as const] : []))));
        now = then;
      }
    }
    expect(checked).toBeGreaterThan(50);
  });

  // Regression (2026-12-25): SCP-939 did nothing to whoever played nothing Loud, so sitting still was the best play.
  it("counts SCP-939's bites for his breath before he plays a card, and says which they are", () => {
    const bites = (f: FoeFight) => intentOf(enemiesOf(f)[0]!)!.chips.map(({ n, times, per, tip }) => [times, per, tip.endsWith(`${times === 1 ? "once" : "twice"} at least, for it hears you breathe: ${n! * times} so far.`)]);
    let f = foeFight(["scp_939"], ["hello"], { hp: 500 });
    for (let turn = 0; turn < QUIET_FOR.regular; turn++) f = press(f).after;
    expect([f, press(f).after].map(bites)).toEqual([[[1, "loud", true]], [[2, "loud", true]]]);
  });

  // BRIEF 5.158 (2026-12-24). Regression (the same day): on a phone the chips under one of five covered the next.
  it.each(FORMS)("says over each limb of SCP-3125 the hit it brings as this turn ends, and END TURN their sum, on a %s", (form) => {
    let s: GameState = encounterState(game, { caseId: BOSSES_LATER.cases.last[1], difficulty: "hard", soured: false, deck: deckOf(...Array<KindKey>(10).fill("duck")), relics: [], flags: [], hp: 70 }, 1);
    for (let t = 0; t < 5; t++) s = act(edit(s, (es) => void (es.enc.player.block = 200), game), "endTurn:press", game).state;
    const f = asFight(s), markup = page(f, form), hits = [...markup.matchAll(/data-chip-glyph="hit"[^>]*?data-chip-n="(\d+)"/g)].map((m) => Number(m[1])), under = markup.slice(markup.indexOf("data-end-under"));
    expect(hits).toHaveLength(5);
    expect(new Set(hits).size).toBeGreaterThan(1);
    const sum = hits.reduce((a, b) => a + b, 0);
    expect(turnOf(game, s)!.ends.map((o) => o.hits.total)).toEqual([sum]);
    expect(words(under.slice(under.indexOf(">") + 1, under.indexOf("</button>")))).toMatch(new RegExp(`(^|\\D)${sum}(\\D|$)`));
  });

  // Regression (2026-12-24): both squads said they would shoot the man in front, whom the first one's shots break; and with him in a cage that was going to
  // burst the squad showed a fist with 0, and then shot him for 5. And a gull that had just come stood in a cage that burst with a full fist, and never hit.
  it.each(FORMS)("is over a tiny squad whom it will shoot once its turn comes, and over a gull that has just come a dashed fist, on a %s", (form) => {
    const f = foeFight([{ key: "hands", fright: 6 }, "scout", "scout"]), g = foeFight([{ key: "hands", in: true }, "scout"]), squads = page(f, form);
    expect(press(f).signs.map((x) => [x.kind, x.foe])).toEqual([["shoots", f.things[1]]]);
    expect(over(squads, f.things[1])).toEqual(["scare 5"]);
    expect(over(squads, f.things[2]).some((c) => c.startsWith("scare") || c === "hit 0")).toBe(false);
    expect(press(g)).toMatchObject({ does: "burst", signs: [{ kind: "shoots", foe: g.things[1] }] });
    expect(over(page(g, form), g.things[1])).toEqual(["scare 5"]);
    const gull = playIn(foeFight([{ key: "gull", in: true }, "clerk"], ["duck", "duck"], { bars: 0 }), 0);
    expect(over(page(gull, form), viewOf(gull).things.at(-1)!.uid).map((c) => c.split(" ")[0])).toEqual(["winds"]);
  });
});

describe("the plate under a thing", () => {
  // Regressions (2026-12-22): the plate of one that waits past its nerve said "-1 more Fright to break"; D-9341's day lets no Fright panic him any more,
  // and his hover still said that more Fright was panic.
  it("names no Fright left to an exact break once its nerve is gone, and says where Fright past it is lost", () => {
    const f = foeFight([{ key: "brass", fright: 8 }, { key: "brass", fright: 8 }, { key: "brass", fright: 8 }, "brass"], ["hello"], { bars: 14 }), g = playIn(f, 0), waits = lineOf(g, 2);
    expect([waits.waits, waits.inCage, waits.fright > waits.nerve]).toEqual([true, false, true]);
    expect(page(g)).not.toMatch(/-\d+ more Fright to break/);
    const day = foeFight([{ key: "white", fright: 11 }], ["surprise"], { bars: 20 });
    expect(frightLine(lineOf(playIn(day, 0, 0), 0))).toContain("More Fright now is lost.");
    expect(page(day)).toContain("He breaks at 12 Fright. Fright past that is lost.");
    expect(page(foeFight(["clerk"], ["surprise"]))).toContain("Each point past that adds one to his push.");
  });

  // Regression (a player, 2026-12-28): the door went to a row of its own, and the plate rose over the prize its thing slept on.
  it("has room on one row for its numbers, a bar that still reads and the door it runs to", () => {
    const f = foeFight([{ key: "monitor", fright: 23 }, { key: "monitor", fright: 11 }], ["surprise"]), { els } = readOf(page({ ...f, s: edit(f.s, (es) => void (es.enc.enemies[1]!.block = 12), game) }));
    const pills = els.filter((e) => e.attrs["data-pill"] !== undefined).map((pill, i) => ({ basis: Number(/flex:1 1 ([\d.]+)px/.exec(pill.attrs["style"] ?? "")?.[1]), needs: widthOf(`${lineOf(f, i).fright}`, 17, "loud") + widthOf(`/${lineOf(f, i).nerve}`, 16, "loud") + 5 + 30 + 5 + 20 + (i === 1 ? 30 : 0) }));
    expect(els.filter((e) => e.tag === "span" && e.attrs["data-gate"] !== undefined)).toHaveLength(2);
    expect(pills).toHaveLength(2);
    for (const { basis, needs } of pills) expect(basis).toBeGreaterThanOrEqual(needs);
  });

  // Regression (2026-12-15): its marks could be drawn wrong or not at all and nothing said so.
  it("marks only the exact break as one, between a point short of it and a point past", () => {
    const bare = foeFight(["moth", "moth", "moth"], ["hello"]), { nerve } = lineOf(bare, 0), adds = lineOf(playIn(bare, 0), 0).fright;
    const f = { ...foeFight([-1, 0, 1].map((d) => ({ key: "moth", fright: nerve - adds + d })), ["hello"]) }, markup = page({ ...f, s: asksNothing(f.s) }, "desk", 0);
    const tips = tagged(markup, "data-tip-line").filter((t) => t.then && t.tag.includes("role=\"img\"")).map((t) => plain(t.tag)), of = (uid: number) => tips.find((t) => t.includes(`data-runs-in="${thingFigure(uid)}"`));
    expect(markup.match(/data-gate="lit"/g)).toHaveLength(1);
    expect(values(markup, "data-runs-in")).toEqual(f.things.slice(1).map(thingFigure));
    expect(tips.some((t) => t.includes("1 more Fright"))).toBe(true);
    expect([of(f.things[1]!), of(f.things[2]!)]).toEqual([expect.stringMatching(/data-tip="[^"]*exact.*with no extra push/i), expect.stringContaining("1 more push")]);
  });

  // Regressions (2026-12-17, 12-22): nothing named its class; and under Found Footage a caged SCP-053 said "9. That is 7 of its own and 2 for its panic", and its
  // page that it pushes 5.
  it("names its class, and says each part of its push by what gives it", () => {
    for (const cls of ["safe", "euclid", "keter"] as const) expect(pushOfLine({ uid: 1, name: "x", cls, nerve: 8, fright: 0, panic: 0, push: 3, inCage: false, out: 0, marks: [], family: [] }).toLowerCase()).toContain(`its class is ${cls}.`);
    const bare = lineOf(foeFight(["lab_rat"], ["knitted"]), 0), f = playIn(foeFight(["lab_rat"], ["knitted"], { trophies: ["found_footage", "seekers_lamp"] }), 0, 0), x = lineOf(f, 0);
    expect(pushOfLine(bare)).not.toContain("of its own");
    expect(x.push - x.pushed!.reduce((a, p) => a + p.n, 0)).toBe(bare.push);
    expect(pushOfLine(x)).toMatch(new RegExp(`with ${x.push}: ${bare.push} of (?:its|his) own, \\d+ from .+ and \\d+ from .+\\.`));
    expect(pushOfLine(x)).toContain("from Found Footage");
    expect(pushOfLine(lineOf(playIn(foeFight(["rats"], ["duck"]), 0), 0))).toMatch(/: \d+ of its own and 2 by its own rule\./);
  });

  // Regressions: no page drew a kind's own rule, the Grey Man's field and The Doorman's (LN746, 2026-12-21); by the tenth turn at the front gate The Doorman's
  // plate held eight signs, and pointing at him opened some 24 lines (2026-12-22).
  it("opens ten lines at most, whoever it is and whatever he does next, and says what he does from there", () => {
    const all = Object.values(game.content.enemies) as EnemyDef[];
    let seen = 0, ruled = 0;
    for (const d of all) {
      const o = engine.observe(foeFight([{ key: d.id }]).s as BeastState), enemy = encounterOf(o)!.enemies[0]!, thing = o.turn!.cage.things[0];
      // A door or the terminal has no nerve and no line; one that stays in the cage makes no move.
      if (thing === undefined || staysIn(d.id)) continue;
      seen++;
      const says = (next: Pick<EnemyView, "intent">, loses?: ActionId) => hoverSays({ enemy: d.id, stands: figureLine("loose", thing), asks: asksOf(thing) !== "", next, loses });
      for (const a of d.pattern.actions) for (const hesitate of [false, true]) {
        const line = says({ intent: enemy.intent === null ? null : { ...enemy.intent, action: a.id, hesitate } }, hesitate ? a.id : undefined);
        expect(wrap(line, 14, 286).lines + 2, `${d.name}, ${a.name}${hesitate ? ", lost" : ""}: ${line}`).toBeLessThanOrEqual(10);
      }
      if (asksOf(thing) === "" && d.traits?.[0] !== undefined) {
        ruled++;
        expect(says(enemy), d.name).toContain(`${d.traits[0].name}: `);
      }
      const line = says(enemy), [now, then] = enemy.intent === null ? [] : movesAhead(game, d, enemy.intent.action, 2);
      // One that does nothing on its own turn has no move to tell of (SCP-173); what SCP-049 asks for, and his slip with it, are his two sentences.
      if (enemy.intent === null || d.name === "SCP-049") expect(line, d.name).not.toMatch(/Next: |After this move|in order/);
      else if (!line.includes("After this move")) expect(line, d.name).toContain(now);
      else if (then !== undefined) expect(line, d.name).toContain(then);
    }
    expect(seen).toBeGreaterThan(40);
    expect(ruled).toBeGreaterThan(0);
  });

  // Regression (2026-12-22): of one that Cliffhanger had stopped it said that it holds a prize.
  it("says of a thing that loses its move why, the stop and the prize each by its own reason", () => {
    const { nerve } = lineOf(foeFight(["kennel_dog"]), 0), why = (f: FoeFight) => intentOf(enemiesOf(f)[0]!, false, game, [], lostBy(lineOf(f, 0)))!.chips.find((x) => x.glyph === "lost")?.tip;
    const stopped = playIn(playIn(foeFight([{ key: "kennel_dog", fright: nerve - 2 }], ["cut_to_black", "surprise"]), 0), 1, 0), prized = playIn(foeFight(["kennel_dog"], ["prize"]), 0, 0);
    expect(lineOf(stopped, 0).marks.map((m) => m.id)).toContain("stopped");
    expect([why(stopped), why(prized)]).toEqual([expect.any(String), expect.any(String)]);
    expect(why(stopped)).not.toBe(why(prized));
  });

  // A reader, 2026-12-26: "It got out of your cage, so it hits 350% harder" stood under a hit of 10 that had been 7: the points it gains were read as the times it got out.
  it("says of a hit how much harder it is since the thing got out, once and twice, which is what its number went up by", () => {
    let hits = 0;
    for (const d of Object.values(game.content.enemies) as EnemyDef[]) {
      if (d.role === "boss" || staysIn(d.id)) continue;
      let f = foeFight([{ key: d.id, in: true }, "moth"]);
      for (let out = 1; out <= 2; out++) {
        f = press({ ...f, s: edit(f.s, (es, c) => {
          es.run.hp = es.run.maxHp = 900;
          c.bars = 0;
          if (es.enc.enemies.some((e) => (e.uid as number) === f.things[0]) && !c.inCage.includes(f.things[0] as never)) putIn(es, c, f.things[0] as never);
        }, game) }).after;
        const hit = (s: GameState) => {
          const { screen } = observe(game, s), e = screen.view === "encounter" ? screen.enemies.find((x) => (x.uid as number) === f.things[0]) : undefined;
          return e === undefined ? undefined : intentOf(e)?.chips.find((c) => c.glyph === "hit" && c.times > 0);
        };
        const is = hit(f.s), was = hit(edit(f.s, (es) => void delete (es.enc.enemies.find((e) => (e.uid as number) === f.things[0])?.statuses as Record<string, number> | undefined)?.[CORNERED], game));
        if (is?.n == null || was?.n == null || is.n === was.n) continue;
        hits++;
        expect([d.name, out, is.tip]).toEqual([d.name, out, expect.stringMatching(new RegExp(`\\b${is.n - was.n} harder\\b`))]);
      }
    }
    expect(hits).toBeGreaterThan(30);
  });

  // Regression (a player, 2026-12-27): a fist went from 4 to 6 as its thing was driven into the cage, and nothing in sight said why.
  it("has the sign of what makes it harder beside the hit of a thing that is in a cage that will not hold it, and of no other", () => {
    const f = foeFight([{ key: "moth", in: true }, "moth"], ["duck"], { bars: 0 }), ends = enemiesOf(f).map((e) => intentOf(e)!.chips.filter((c) => c.glyph === "hit").map((c) => c.ends));
    expect(ends).toEqual([["cornered"], [undefined]]);
  });

  // Regression (a player, 2026-12-27): the dark that keeps his white numbers clear of the picture lay round the dark number on the white shield too.
  it.each(FORMS)("has his Block's number clear on its shield, with no shadow round it, on a %s", (form) => {
    const f = foeFight(["moth"], ["duck"]), page = whole({ ...f, s: edit(f.s, (es) => void (es.enc.player.block = 11), game) }, form);
    const on = (field: string) => readOf(page).els.filter((e) => e.attrs["data-value-of"] === field).map((e) => around(e).some((x) => /text-shadow/.test(x.attrs["style"] ?? "")));
    expect([on(valueField.block(HERO)), on(valueField.hp(HERO))]).toEqual([[false], [true]]);
  });
});

// Regression (a player, 2026-12-28): Wall of Sound+ wore the sign for the turn's noise so far, and after Loud 7 it put up no bars, for it counts what comes after it.
it("the sign for this turn's noise so far is on no card whose words don't count this turn's Loud", () => {
  const wears = Object.values(game.content.cards).filter((c) => cardNumbers(null, { card: c.id, tier: 0 }).some((x) => x.per === "noise")).map((c) => [c.name, /this turn's Loud/.test(cardFace(c.id)!.text)]);
  expect(wears.length).toBeGreaterThan(2);
  expect(wears.filter(([, says]) => says !== true)).toEqual([]);
});

// Regressions (2026-12-24): the sign counted things where the door counts heads, so it stood on a dare that was then won; and on a phone it was nowhere. As
// asked, the same day: only where it is certain.
describe("the sign that a dare can't be won", () => {
  const LOST = "It bets on shutting the door on two. Only one thing is left to shut in.";

  it.each(FORMS)("stands on a bet on more than all that is left can count as, and on the dare he has taken from the moment it is out of reach, with why, on a %s", (form) => {
    const on = (row: Parameters<typeof foeFight>[0], hand: readonly KindKey[]) => values(page(foeFight(row, hand), form), "data-dare-no-win").map(Number);
    expect(on(["moth"], ["bet_cant", "duck"])).toEqual([2]);
    expect(on(["moth", "moth"], ["bet_cant", "bet_i_can"])).toEqual([3]);
    // What stays in the cage for good is in no door's count; a dare on what the door is, not on how many it holds, can be won on one; and more may be to come.
    expect(on([{ key: "scp_2317", in: true }, "moth"], ["bet_cant"])).toEqual([2]);
    expect(on(["moth"], ["dont_flinch", "double_dare"])).toEqual([]);
    expect(on(["moth"], ["plus_one", "bet_cant"])).toEqual([]);
    const calls = Object.values(game.content.enemies).find((d) => d.pattern.actions.some((a) => a.effect.some((op) => op.op === "mech" && op.ev === "call")))!;
    expect(values(page(foeFight([keyOf(calls.id)], ["bet_cant"], { room: "room_1048" }), form), "data-dare-no-win")).toEqual([]);
    const taken = (row: Parameters<typeof foeFight>[0]) => tagged(page(playIn(foeFight(row, ["last_to_leave", "duck"]), 0), form), "data-dare").map((t) => ["data-tip", "data-tip-line"].map((a) => plain(new RegExp(` ${a}="([^"]*)"`).exec(t.tag)?.[1] ?? "")));
    expect(taken(["moth"])).toEqual([["This dare can't be won", LOST]]);
    expect(taken(["moth", "moth"])[0]![0]).toBe("Dare: the next door shuts on two or more");
    if (form === "desk") expect(page(foeFight(["moth"], ["bet_cant", "duck"]))).toContain(LOST);
    // Regression (a player, 2026-12-28): the second dare cost 5 where its card had said 3, and nothing said why.
    const two = foeFight(["moth", "moth", "moth", "moth"], ["last_to_leave", "last_to_leave"]), lines = tagged(page(playIn(playIn(two, 0), 1), form), "data-dare").map((t) => / data-tip-line="([^"]*)"/.exec(t.tag)![1]!);
    expect(lines.map((l) => [/you lose (\d+) health/.exec(l)?.[1], l.includes("Each dare still open makes the next one cost more.")])).toEqual([["7", false], [expect.not.stringMatching(/^7$/), true]]);
  });

  it("stands on a dare on an empty hand once a card is left that can't be played, and on none that may still be won", () => {
    const small = keyBy((nerve, push) => nerve <= 14 && push > 0), large = keyBy((nerve) => nerve >= 25), caged = { key: small, in: true } as const;
    const lies = (row: Parameters<typeof foeFight>[0], hand: readonly KindKey[], bars = 40): boolean => {
      const f = foeFight(row, ["nothing_up", ...hand], { bars, pile: [] }), markup = plain(page(playIn({ ...f, s: asksNothing(f.s) }, 0))), says = markup.includes("It bets on your hand being empty as the door shuts. One card in it can't be played this turn.");
      expect(values(markup, "data-dare-no-win")).toEqual(says ? ["1"] : []);
      return says;
    };
    expect([lies([caged], ["surprise"]), lies([caged], ["surprise"], 0)]).toEqual([true, true]);
    // Something is loose to aim at; a card may let what is in there out again; no door shuts this turn; the hand is empty.
    expect([lies([caged, large], ["surprise"]), lies([caged], ["surprise", "not_you"]), lies([caged], ["surprise", "duck"]), lies([large], ["slam"]), lies([caged], [])]).toEqual([false, false, false, false, false]);
  });
});

describe("what a thing's own rule does, before he lets go of the card", () => {
  // Regression (a player, 2026-12-28): "WALKS IN 11" stood on SCP-3092's way to the open cage. He let it hit him to have it shut in with the other,
  // and the door shut on that one alone.
  it.each(FORMS)("says of whoever goes into the cage by itself whether this turn's door still takes it, on a %s", (form) => {
    const door = { key: "guard", in: true } as const, moth = { key: "moth", fright: enemyDef(game.content, thingId("moth")).hp - 1 };
    for (const [row, who] of [[[door, "tapper"], 1], [[door, "gorilla"], 1], [[door, moth, "scout"], 1]] as const) {
      const f = foeFight(row, ["put_up_bars"], { bars: 90 }), uid = f.things[who]!, ends = turnOf(f.game, f.s)!.ends[0]!, takes = ends.caught.includes(uid), isIn = () => viewOf(press(f).after).things.find((t) => t.uid === uid)?.inCage === true;
      expect([uid, takes || isIn()]).toEqual([uid, true]);
      expect([uid, words(page(f, form)).includes(AFTER_DOOR)]).toEqual([uid, !takes]);
    }
  });

  // BRIEF 5.162 (2026-12-25): the third card in a row that isn't aimed at SCP-173 brings one very hard blow. Nobody takes it without having seen it.
  it.each(FORMS)("SCP-173: how many cards it still lets pass, then its fist, and on every card what it brings down on him, on a %s", (form) => {
    const HAND = ["put_up_bars", "put_up_bars", "duck", "surprise", "hello", "put_up_bars"] as const;
    const f = foeFight(["scp_173", "tapper"], HAND), hit = lineOf(f, 0).foe!.snaps!, once = playIn(f, 0), brink = playIn(once, 1), him = f.things[0], ducked = read(playIn(f, 2).s, game).enc.player.block;
    const brings = (g: FoeFight) => values(whole(g, form), "data-brings").map(Number);
    expect([f, once, brink].map((g) => over(page(g, form), him))).toEqual([["lets 2"], ["lets 1"], [`hit ${hit}`]]);
    expect([f, once, brink].map(brings)).toEqual([[], [], [hit - ducked, hit, hit]]);
    // Its fist goes where a card is held that can be aimed at it, and stays where one is held that can't.
    expect([3, 2].map((card) => over(page(brink, form, card), him))).toEqual([["lets 2"], [`hit ${hit}`]]);
    const { previews } = turnOf(brink.game, brink.s)!, health = brink.s.run.hp;
    let plays = 0;
    for (const i of HAND.keys()) for (const on of [null, 0, 1]) {
      const pv = previews[`play:${f.hand[i]}${on === null ? "" : `:e${f.things[on]}`}`];
      if (pv === undefined) continue;
      plays++;
      const then = playIn(brink, i, on);
      expect([pv.hp, health - (pv.strikes?.left ?? 0), pv.strikes === undefined, pv.things[String(him)]!.lets], `${HAND[i]} on ${on}`).toEqual([then.s.run.hp, then.s.run.hp, on === 0, lineOf(then, 0).foe!.lets]);
    }
    expect(plays).toBeGreaterThan(4);
  });

  // Regression (2026-12-24): nothing on the table said that the next card would cost one.
  it("the Grey Man: whether the next card costs one of the hand, over his head and by his arm", () => {
    let f = foeFight(["grey"], ["duck", "duck", "duck", "duck", "duck"], { hp: 200, pile: [] });
    const costs: boolean[] = [];
    for (let i = 0; i < 3; i++) {
      const store = storeAt(f.s), signs = [null, 0].map((card) => over(page({ ...f, hand: read(f.s, game).enc.piles.hand.map((h) => h.uid) }, "desk", card), f.things[0])), was = read(f.s, game).enc.piles.hand.length;
      const him = sceneWith(DRESS)(store.getSnapshot().model as Model, BOX.desk)!.figures.find((x) => x.art.startsWith("enemy/beast_grey"))!, takes = signs[0]!.includes("takes 1");
      f = { ...f, s: act(f.s, `play:${read(f.s, game).enc.piles.hand[0]!.uid}`, game).state };
      costs.push(takes);
      expect([signs[0]!.some((x) => x.startsWith("takes ")), signs[1]!.some((x) => x.startsWith("takes") && !x.startsWith("takesNone")), unstanced(him.art)[1].includes("asks")], `card ${i}`).toEqual([takes, takes, takes]);
      expect(was - read(f.s, game).enc.piles.hand.length, `card ${i}`).toBe(takes ? 2 : 1);
    }
    expect(costs).toEqual([false, true, false]);
  });

  // 2026-12-24, 12-25: the card that burns as the turn ends is in the burning man's hand before the press, the one a held card would put there too.
  it.each(FORMS)("The Doorman's furnace: the card that burns and what he hits for over its arch, on a %s", (form) => {
    // His first form shut in: the turn after it he is back, with the furnace.
    const first = encounterState(game, { caseId: GATES.fire, difficulty: "hard", soured: false, deck: deckOf("duck", "duck", "hello", "hello", "surprise"), relics: [], flags: [], hp: 70 }, 1);
    const back = asFight(act(edit(first, (es, cage) => {
      for (const e of es.enc.enemies) {
        e.hp = 0;
        if (!cage.inCage.includes(e.uid)) cage.inCage.push(e.uid);
      }
      cage.bars = 400;
      es.run.hp = es.run.maxHp;
    }, game), "endTurn:press", game).state);
    const cardIn = (f: FoeFight, k: KindKey) => f.hand.findIndex((uid) => f.s.run.deck[uid]!.card === kindId(k));
    const burns = (f: FoeFight, card: number | null = null) => /data-burns="(\d+)" data-burns-n="(\d+)"( data-preview)?/.exec(page(f, form, card))?.slice(1).map((x) => x?.trim());
    const hello = cardIn(back, "hello"), now = asFight(playIn(back, hello).s);
    // None played: the biggest number of the hand. One held: that one, before it is played.
    expect(burns(back)?.slice(0, 2)).toEqual([String(back.hand[cardIn(back, "surprise")]), "6"]);
    expect(burns(back, hello)).toEqual([String(back.hand[hello]), "4", "data-preview"]);
    expect(burns(now)).toEqual([String(back.hand[hello]), "4", undefined]);
    expect(burns(now, cardIn(now, "duck"))).toEqual([String(now.hand[cardIn(now, "duck")]), "5", "data-preview"]);
    const markup = page(now, form), l = layoutOf(storeAt(now.s).getSnapshot().model as Model, BOX[form]) as FightLayout, him = l.things.find((t) => t.stand === "loose")!, arch = l.furnace!;
    expect(markup).toContain('data-region="furnace" data-shut="false" data-fed="0"');
    // He winds up for it, and lets somebody in: a turn on, with the card that is lit then, it is his fist and what END TURN takes.
    for (const f of [now, playIn(now, cardIn(now, "duck"))]) {
      const next = asFight(act(f.s, "endTurn:press", game).state), hit = turnOf(game, next.s)!.ends[0]!.hits.total;
      expect(over(page(f, form), f.things.at(-1))).toEqual([`winds ${hit - Number(burns(next)![1])}`, "call"]);
      expect(over(page(next, form), f.things.at(-1))).toContain(`hit ${hit}`);
    }
    expect([arch.x >= l.cage.x + l.cage.w, him.box.x >= arch.x + arch.w, him.box.x + him.box.w <= l.window.x + l.window.w]).toEqual([true, true, true]);
    if (form === "desk") expect(l.stands.get(him.figure)!.intent).toMatchObject({ x: arch.x + arch.w / 2 });
  });

  // Regressions (2026-12-24): with somebody in the cage Hammer Down knocks every bar down, and the sign still said half; what a lizard takes and what it gives
  // back were one yellow chip, what it had eaten stood nowhere, and the cage's sum left it out.
  it.each(FORMS)("Hammer Down: that no bar goes up at all; a lizard: what it takes next and what it gives back, and that in the cage's sum, on a %s", (form) => {
    const f = foeFight(["gate_guard", { key: "scrap", in: true }, "scrap"], ["put_up_bars", "duck"], { bars: 3 }), markup = page(f, form);
    expect([values(markup, "data-no-bars", false), values(markup, "data-half-bars"), viewOf(playIn(f, 0)).bars]).toEqual([[String(f.things[0])], [], 3]);
    expect(values(page(foeFight(["gate_guard", "scrap"], ["duck"]), form), "data-half-bars", false)).toEqual(["1"]);
    const g = foeFight(["lizard", "clerk"], [], { bars: 12, hp: 200 }), ate = { ...g, s: press(g).after.s }, caged = { ...ate, s: edit(ate.s, (_es, c) => void ((c.inCage = [g.things[0]!]), (c.bars = 12)), game) };
    const [loose, shut] = [page(ate, form), page(caged, form)];
    expect([values(loose, "data-gives-back"), loose.includes(">−2<")]).toEqual([["4"], true]);
    expect([values(shut, "data-gives-back"), values(shut, "data-gives-back-in", false), shut.includes(">−2<")]).toEqual([["4"], ["4"], false]);
    expect(payTip(viewOf(caged).pays, backIn(viewOf(caged))).title).toBe("This cage pays 5");
  });
});

/** Marks a page has (`shows`), and what each says there: "→" before what the card held would make. */
type Marks = Readonly<Record<string, readonly (string | number)[]>>;
/** A fight, the card held (its place in the hand; with the thing it is over, or none) and the marks that stand then. */
type Row = readonly [f: FoeFight, holds: null | number | readonly [card: number, over: number], marks: Marks];
const will = (x: string | number): string => `→${x}`;

// Regression (a player, 2026-12-28): on a phone the two lay on the foot of every card of the hand, so none said how loud it is.
it("what SCP-7416 and SCP-2303 do with a card left in the hand stands on its tab clear of the row that says how loud it is", () => {
  const f = foeFight(["grub", "ink"], ["hello", "surprise", "put_up_bars", "duck"]), markup = page(f, "phone"), px = (tag: string, side: string) => Number(new RegExp(`[;"]${side}:([\\d.]+)px`).exec(tag)?.[1]);
  const slips = [tagged(markup, "data-cut"), tagged(markup, "data-blank")];
  expect(slips.map((x) => x.length)).toEqual([4, 4]);
  for (const { tag } of slips.flat()) expect(px(tag, "bottom")).toBeGreaterThan(TAB_MARKS_H);
  const louds = (p: string) => tagged(p, "data-tab-loud").map((t) => t.v);
  expect(louds(markup)).toEqual(louds(page(foeFight(["moth"], ["hello", "surprise", "put_up_bars", "duck"]), "phone")));
  expect(louds(markup).length).toBeGreaterThan(1);
});

// Regression (a player, 2026-12-28): on a phone SCP-914's dial lay on "First card next turn", the line that asks which card to keep.
it("SCP-914's dial stands on a phone under the line that asks for a card", () => {
  const f = playIn(foeFight([{ key: "scp_914", move: "Very Fine" }], ["triple_dog", "surprise", "duck"], { bars: 8 }), 0), markup = page(f, "phone");
  const { caption } = (layoutOf(storeAt(f.s).getSnapshot().model as Model, BOX.phone) as PhoneFightLayout).phone, tops = tagged(markup, "data-dial").map((t) => Number(/[;"]top:([\d.]+)px/.exec(t.tag)?.[1]));
  expect([markup.includes('data-region="choice"'), tops.length]).toEqual([true, 1]);
  expect(tops[0]).toBeGreaterThanOrEqual(caption.y + caption.h);
});
/** The values of an attribute on a page, each once; "name[other]": those of the tags that have the other as well; "name^x": those that start with x; "name=x": what is written where it is x. */
function shows(markup: string, mark: string): readonly string[] {
  const [, name, other, how, x = ""] = /^([\w-]+)(?:\[([\w-]+)\])?(?:([\^=])(.*))?$/.exec(mark)!;
  const at = tagged(markup, name!).filter((t) => (how === "=" ? t.v === x : t.v.startsWith(x)) && (other === undefined || t.tag.includes(` ${other}=`))).map((t) => (t.then ? will(t.v) : t.v));
  return [...new Set(how === "=" ? at.map(() => words(new RegExp(` ${name}="${x}"[^>]*>([^<]*)<`).exec(markup)![1]!)) : at)].sort();
}
/** The next fight of a run that has won this one: its things all in the cage, and END TURN. */
function nextAfter(f: FoeFight): FoeFight {
  const won = press({ ...f, s: edit(f.s, (es, cage) => {
    for (const e of es.enc.enemies) if (!cage.inCage.includes(e.uid)) putIn(es, cage, e.uid);
    cage.bars = 400;
  }, game) }).after.s, s = cloneState(won);
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: fightId("moths"), soured: false, street: null });
  return asFight(s);
}

/** One line for each rule the page has a mark for, in the order of what it is about: a thing's own, the cage's, a card's, the room's. */
const RULES: Readonly<Record<string, () => readonly Row[]>> = {
  // 2026-12-23.
  "the card SCP-106 took, in his chest": () => {
    const f = foeFight(["scp_106"], ["duck", "surprise", "encore", "surprise", "duck"], { bars: 14, pile: ["duck", "duck"] });
    // The net another hangs his cards in is not his.
    return [[f, null, { "data-sunk-card": [] }], [press(f).after, null, { "data-sunk-card": [f.hand[0]!], "data-net": [] }]];
  },
  "the other doorway, for one of the Same Thing and not for two": () => {
    const pair = (fright: number) => foeFight([{ key: "twin", in: true }, { key: "twin", fright }], ["hello"], { bars: 20 }), f = pair(13), g = pair(14);
    return [[f, null, { "data-steps-out": [lineOf(f, 0).name] }], [g, 0, { "data-steps-out": [] }]];
  },
  "whom a loose Field Medic takes back out, from the card held on": () => {
    const f = foeFight(["storm_arm", { key: "moth", fright: 7 }, { key: "chair", in: true }], ["hello", "duck"], { bars: 40 }), [arm, moth, chair] = f.things as [number, number, number];
    return [[f, null, { "data-pulls": [chair], "data-pulls-by": [arm] }], [f, 0, { "data-pulls": [will(moth)] }], [playIn(f, 0), null, { "data-pulls": [moth] }]];
  },
  "Site Security's hand on the cage's door, and who walks out of it short of bars": () => {
    const at = (bars: number, inCage = false) => foeFight([{ key: "clerk", fright: 9 }, inCage ? { key: "guard", in: true } : "guard"], ["hello", "duck"], { bars }), f = at(1);
    return [[f, null, { "data-his-door": [f.things[1]!], "data-walks-out": [] }], [f, 0, { "data-walks-out": [will(f.things[0]!)] }], [at(30), 0, { "data-walks-out": [] }], [at(30, true), null, { "data-his-door": [] }]];
  },
  "a D-Class in the gap of a cage short of bars": () => {
    const f = foeFight([{ key: "moth", in: true }, { key: "chair", in: true }, "monitor"], ["put_up_bars", "duck"], { bars: 6, room: MOTH_SLIPS }), g = foeFight([{ key: "chair", in: true }, { key: "moth", fright: 7 }, "monitor"], ["hello"], { bars: 6, room: MOTH_SLIPS });
    return [[f, null, { "data-out-at-gate": [f.things[0]!] }], [f, 0, { "data-out-at-gate": [] }], [g, null, { "data-out-at-gate": [] }], [g, 0, { "data-out-at-gate": [will(g.things[1]!)] }]];
  },
  "SCP-1048, sewn to each loose bear and let out for it": () => {
    const f = foeFight([{ key: "scp_1048", in: true }, "bear", "bear"], ["duck"], { bars: 14, room: BEARS_LET_OUT }), g = foeFight([{ key: "scp_1048", in: true }, { key: "bear", fright: 7 }, "monitor"], ["hello"], { bars: 14, room: BEARS_LET_OUT });
    return [[f, null, { "data-threads": [2], "data-out-at-gate": [f.things[0]!] }], [g, null, { "data-threads": [1], "data-out-at-gate": [g.things[0]!] }], [playIn(g, 0), null, { "data-threads": [], "data-out-at-gate": [] }]];
  },
  "SCP-914's dial, the card in its left booth and what becomes of it": () => {
    const on = (move: string, card: KindKey | readonly [KindKey, number] = "surprise") => foeFight([{ key: "scp_914", move }], [card, "jump_scare", "duck"], { bars: 8 });
    const f = on("Fine"), g = playIn(f, 0, 0), [first, second] = f.hand as unknown as [number, number];
    const makes = ([["1:1", "copy"], ["Very Fine", "doubles"], ["Rough", "wrecks"], ["Coarse", "halves"]] as const).map(([move, what]): Row => [on(move), 0, { "data-dial": [move], "data-makes": [will(what)] }]);
    return [
      [f, null, { "data-dial": ["Fine"], "data-booth": [], "data-makes": [] }], [f, 0, { "data-booth": [will(first)], "data-makes": [will("refines")] }], [f, 2, { "data-booth": [] }],
      [g, null, { "data-booth": [first], "data-makes": ["refines"] }], [g, 1, { "data-booth": [will(second)] }], ...makes,
      // One made better already comes out as it was; and two copies are all it makes in a fight (2026-12-24).
      [on("Fine", ["surprise", 1]), 0, { "data-makes": [will("leaves")] }], [((x) => ({ ...x, s: edit(x.s, (_, c) => void (c.foes![x.things[0]!]!.copies = 2), game) }))(on("1:1")), 0, { "data-makes": [will("nothing")] }],
    ];
  },
  "SCP-049's slip, as the card held would leave it": () => {
    const f = foeFight(["scp_049", "patient"], ["duck", "surprise"]), fits = lineOf(f, 0).foe!.slip!.signs[0] === "loud" ? 1 : 0;
    return [[f, null, { "data-slip-filled": [0], "data-slip-then": [] }], [f, fits, { "data-slip-then": [1] }], [f, 1 - fits, { "data-slip-then": [] }], [playIn(f, fits, fits === 1 ? 0 : null), null, { "data-slip-filled": [1] }]];
  },
  "which SCP-966 the card held misses": () => {
    const f = foeFight(["shoes", "shoes", "monitor"], ["hello"]), missed = f.things.filter((_, i) => lineOf(f, i).foe?.misses === true);
    return [[f, null, { "data-misses": [] }], [f, 0, { "data-misses": missed.map(will) }]];
  },
  "the cell SCP-8647 opens with its next move": () => {
    const f = foeFight(["snake", { key: "brass", in: true }, "kennel_dog"], ["slam"], { bars: 20 });
    return [[f, null, { "data-cell-burns": [will("")] }], [playIn(f, 0), null, { "data-cell-burns": [""] }], [foeFight(["snake", "kennel_dog"], ["slam"]), null, { "data-cell-burns": [] }]];
  },
  "the bars too new for SCP-4975, pale": () => {
    const f = foeFight(["old_wing"], ["put_up_bars"]);
    return [[f, null, { "data-pale-rod": [] }], [playIn(f, 0), null, { "data-pale-rod": [""] }]];
  },
  "the rods SCP-3008-2's wall still needs, empty": () => {
    const at = (bars: number) => foeFight([{ key: "fence_walker", in: true }, "monitor"], ["duck"], { bars });
    return [[foeFight(["fence_walker", "monitor"], ["duck"]), null, { "data-empty-rod": [""] }], [at(4), null, { "data-empty-rod": [""] }], [at(12), null, { "data-empty-rod": [] }], [foeFight(["monitor"], ["duck"]), null, { "data-empty-rod": [] }]];
  },
  "the gulls still to come": () => {
    const f = foeFight([{ key: "gull", in: true }, "clerk"], ["duck", "duck"], { bars: 20 });
    return [[f, null, { "data-gulls-left": [3] }], [playIn(f, 0), null, { "data-gulls-left": [2] }]];
  },
  "the pins that fall with the card that runs the ball in": () => {
    const f = foeFight(["pin", "pin", { key: "king", fright: 13 }], ["put_up_bars"], { bars: 20 });
    return [[f, null, { "data-falls-over": [] }], [f, 0, { "data-falls-over": f.things.slice(0, 2).map(will) }]];
  },
  "where on its bar SCP-682 grows back": () => {
    const at = (fright: number) => foeFight([{ key: "scp_682", fright }, "crawler"], ["surprise"]);
    return [[at(0), null, { "data-brink": [40] }], [at(30), null, { "data-brink": [70] }], [foeFight(["crawler"], ["surprise"]), null, { "data-brink": [] }]];
  },
  // Regression (2026-12-22): SCP-682, hurt, stood with no sign while its next move was to grow back.
  "a move that only takes Fright off": () => [
    [foeFight([{ key: "scp_682", fright: 40, move: "Grow It Back" }]), null, { "data-chip-glyph^mend": ["mend"] }], [foeFight([{ key: "scp_914", fright: 5, move: "1:1" }]), null, { "data-chip-glyph^mend": ["mend"] }], [foeFight(["moth"]), null, { "data-chip-glyph^mend": [] }],
  ],
  // Regression (2026-12-22): nothing said that what he had walked past was coming in on the next turn.
  "All Doors Open, and who comes in by it": () => {
    const at = (waits: readonly string[]) => foeFight([{ key: "gate_two", move: "All Doors Open" }], ["duck"], { before: (_, c) => void (c.waiting = waits.map((k) => thingId(k))) });
    return [[at(["scp_173"]), null, { "data-chip-glyph^call": ["call"] }], [at([]), null, { "data-chip-glyph^call": [] }]];
  },
  // Regression (2026-12-22): of a thing whose status is said nowhere he can't tell why its hit is softer.
  "a thing's Starstruck and the Grey Man's count": () => {
    const f = foeFight(["moth"], ["duck"], { before: (es) => void ((es.enc.enemies[0]!.statuses as Record<string, number>)[STARSTRUCK] = 1) }), grey = foeFight(["grey"], ["duck"], { before: (es) => void ((es.enc.enemies[0]!.statuses as Record<string, number>)[COUNTED] = 1) });
    return [[f, null, { "data-status-of": [thingFigure(f.things[0]!)] }], [grey, null, { "data-status-of": [thingFigure(grey.things[0]!)] }], [foeFight(["moth"], ["duck"]), null, { "data-status-of": [] }]];
  },
  // As asked, 2026-12-23.
  "a card that would do nothing now, pale": () => {
    const f = foeFight(["gate_guard", { key: "moth", fright: 7 }], ["put_up_bars", "hello", "duck"], { bars: 20 });
    return [[f, null, { "data-pale": [] }], [f, 2, { "data-pale": [] }], [f, 1, { "data-pale": [""] }], [playIn(f, 1), null, { "data-pale": [""] }]];
  },
  "Mr. Deeds with his tray, while Butler's Hand Bell is held": () => {
    const at = (trophies: readonly TrophyKey[]) => foeFight(["kennel_dog"], ["surprise", "duck"], { bars: 8, trophies });
    return [[at(["sticky_note"]), null, { "data-tray": [""] }], [at([]), null, { "data-tray": [] }]];
  },
  // 2026-12-24.
  "whom You Won a House! moves out, and in the next fight who came along": () => {
    const f = foeFight(["monitor", "eyes"], ["house"]), next = nextAfter(playIn(f, 0, 0));
    return [[f, null, { "data-moves-out": [], "data-moved-in": [] }], [f, [0, 0], { "data-moves-out": [will(f.things[0]!)] }], [foeFight(["monitor"], ["house"]), [0, 0], { "data-moves-out": [] }], [next, null, { "data-moved-in": [next.things.at(-1)!] }]];
  },
  // Regression (2026-12-17): played in a deck where no card reads it, it showed nowhere.
  "Hype that no card of his reads yet": () => {
    const f = foeFight(["moth"], ["turn_it_up", "duck"]), g = playIn(f, 0);
    return [[f, null, { [`data-value-of=${VALUE.hype}`]: [] }], [g, null, { [`data-value-of=${VALUE.hype}`]: [engine.observe(g.s as BeastState).hype!] }]];
  },
  // Regression (2026-12-22): paid as turn 1 began, it kept its mark all fight.
  "a forfeit paid as the fight began, no more owed": () => {
    const next = nextAfter(playIn(foeFight(["moth"], ["last_to_leave", "duck"]), 0));
    expect((engine.observe(next.s as BeastState).owed ?? []).length).toBe(1);
    return [[next, null, { "data-forfeit^owed": [] }], [press(next).after, null, { "data-forfeit^owed": [] }]];
  },
  // Regression (2026-12-22): he was not told that the room was not over with the ones who stood there.
  "who comes next, and the turn before what he hits for": () => {
    const at = (key: string, difficulty: "regular" | "hard") => asFight(encounterState(game, { caseId: caseId(`beast_${key}`), difficulty, soured: false, deck: deckOf(...Array<KindKey>(10).fill("duck")), relics: [], flags: [], hp: 70 }, 1));
    const next = (f: FoeFight) => { const { screen } = observe(f.game, f.s); return screen.view === "encounter" ? (screen.ifCleared as unknown as { readonly comes: readonly { readonly name: string }[] }).comes.map((c) => `Next: ${c.name}`) : []; };
    const f = at("catcher", "regular"), g = at("a3_dogs", "hard"), soon = press(g).after;
    return [[f, null, { "data-tip^Next: ": next(f), "data-coming-hit": [] }], [g, null, { "data-tip^Next: ": next(g), "data-coming-hit": [] }], [soon, null, { "data-tip^Next: ": next(soon), "data-coming-hit": [thingFigure(comingOf(storeAt(soon.s).getSnapshot().model as Model)[0]!.uid)] }], [at("moths", "regular"), null, { "data-tip^Next: ": [] }]];
  },
  // Regression (2026-12-27): a man stood in the dark behind the first thing with no plate; as it was shut in he was the next one to fight, and 24 bars were gone.
  "whoever waits in the dark, and that he comes in and the bars go once the last one here is in": () => {
    const f = asFight(encounterState(game, { caseId: caseId("beast_drains"), difficulty: "regular", soured: false, deck: deckOf(...Array<KindKey>(10).fill("surprise")), relics: [], flags: [], hp: 70 }, 1)), [first] = read(f.s, game).enc.enemies, him = thingFigure(comingOf(storeAt(f.s).getSnapshot().model as Model)[0]!.uid);
    const near = { ...f, s: edit(f.s, (es, cage) => (void (es.enc.enemies[0]!.hp = 3), void (cage.bars = 24)), game) }, shut = { ...f, s: edit(f.s, (es, cage) => (putIn(es, cage, first!.uid), void (cage.bars = 24)), game) }, { after } = press(shut), came = read(after.s, game).enc.enemies.length;
    expect([came, viewOf(after).bars]).toEqual([1, 0]);
    const plate = `data-thing-line^${him}`;
    return [[f, null, { [plate]: [him], "data-comes-now": [], "data-brings": [], "data-cell-takes": [] }], [near, 0, { [plate]: [him], "data-comes-now": [will("held")] }], [shut, null, { [plate]: [him], "data-comes-now": ["comes"], "data-brings": [came], "data-cell-takes": [24] }], [after, null, { [plate]: [], "data-comes-now": [], "data-brings": [] }]];
  },
  "the room's bonus: open, lit once he has it, and gone once he can't": () => {
    const f = asFight(encounterState(game, { caseId: fightId("chairs"), difficulty: "regular", soured: false, deck: deckOf("duck"), relics: [], flags: [], hp: 70 }, 1));
    // It asks for a Little Bear in the first cell.
    const first = (bear: boolean) => press({ ...f, s: edit(f.s, (es, cage) => (putIn(es, cage, es.enc.enemies.find((e) => (keyOf(e.enemy) === "bear") === bear)!.uid), void (cage.bars = 90)), game) }).after;
    return [[f, null, { "data-step": ["open"], "data-step[data-lit]": [] }], [first(true), null, { "data-step[data-lit]": ["kept"] }], [first(false), null, { "data-step": [] }]];
  },
  // 2026-12-24.
  "those FREE PIZZA! lets in, at no prize money": () => {
    const f = foeFight(["monitor"], ["leave_the_light_on", "duck"]), come = turnOf(f.game, f.s)!.previews[`play:${f.hand[0]}`]!.arrives!.length;
    return [[f, null, { "data-pays-none": [] }], [f, 0, { "data-pays-none": [will(come)] }], [playIn(f, 0), null, { "data-pays-none": [come] }]];
  },
  "what each asks for I'll Pay You to Get In": () => {
    const f = foeFight(["hands", "monitor", "eyes", "grey"], ["pay_you_to_get_in", "duck"], { before: (es) => void (es.run.gold = 12) }), asked = turnOf(f.game, f.s)!.asked[f.hand[0] as unknown as number]!, pay = f.things.filter((uid) => asked[uid]!.not === null);
    expect(pay).toHaveLength(2);
    return [[f, 0, { "data-asks-of": pay.map(will), "data-asks": pay.map((uid) => will(asked[uid]!.price)) }], [f, 1, { "data-asks-of": [] }]];
  },
  "the pushes Traffic Jam counts no more": () => {
    const f = foeFight([{ key: "eyes", in: true }, { key: "moth", in: true }, "monitor"], ["traffic_jam", "duck"], { bars: 40 });
    return [[f, null, { "data-uncounted": [] }], [f, 1, { "data-uncounted": [] }], [f, 0, { "data-uncounted": [""] }], [playIn(f, 0), null, { "data-uncounted": [""] }]];
  },
  "the horns Hold It In strikes out": () => {
    const f = foeFight(["moth"], ["hold_it_in", "hello"]);
    return [[f, null, { "data-struck": [""] }], [playIn(f, 0), null, { "data-struck": [] }]];
  },
  "everybody, loose and caged, whom Trick or Treat can go to": () => {
    const f = foeFight(["monitor", { key: "rats", in: true }, { key: "eyes", in: true }], ["trick_or_treat"]);
    return [[f, 0, { "data-aim-at": f.things.map((uid) => thingFigure(uid)) }]];
  },
  // As asked, 2026-12-27: how many he may pick, where he played more than come back; and 2026-12-28, on the page too.
  "the cards Just a Rehearsal brings back, and of how many he picks": () => {
    const after = (...played: number[]) => played.reduce((f, i) => playIn(f, i, i === 1 ? 0 : null), foeFight(["monitor"], ["just_a_rehearsal", "surprise", "duck", "duck"]));
    const f = after(1, 2, 3), page = { ...f, s: act(f.s, `play:${f.hand[0]}`, game).state }, one = { ...f, s: act(page.s, `chooseCard:${f.hand[1]}`, game).state };
    return [[after(1, 2), 0, { "data-aim-at": ["played"], "data-picks": [] }], [f, 0, { "data-aim-at": ["played"], "data-picks": [will(2)] }], [page, null, { "data-pick-left": [2] }], [one, null, { "data-pick-left": [1] }]];
  },
  "the prize money Give It Away leaves him": () => {
    const f = foeFight(["monitor"], ["give_away", "duck"], { before: (es) => void (es.run.gold = 20) }), g = act(act(f.s, `play:${f.hand[0]}`, game).state, "doneChoosing", game).state;
    return [[f, null, { "data-gold-then": [] }], [f, 1, { "data-gold-then": [] }], [f, 0, { "data-gold-then": [will(g.run.gold)] }]];
  },
  "how many cards fewer his next turn deals after Sneak Peek": () => {
    const f = foeFight(["monitor"], ["sneak_peek", "sneak_peek", "duck"]), played = playIn(f, 0), g = { ...played, s: act(played.s, legalActions(game, played.s)[0]!.key, game).state };
    return [[f, null, { "data-next-fewer": [] }], [f, 2, { "data-next-fewer": [] }], [f, 0, { "data-next-fewer": [will(2)] }], [g, null, { "data-next-fewer": [2] }], [g, 1, { "data-next-fewer": [will(4)] }]];
  },
  // Regression (2026-12-27): with one that would drive SCP-738 in, neither of two cards alike said which of them it had handed back.
  "the card SCP-738 handed back, though a play of it would drive it in": () => {
    const f = foeFight([{ key: "gold", fright: enemyDef(game.content, thingId("gold")).hp - 5 }, "monitor"], ["surprise", "surprise", "duck"], { bars: 14 }), g = playIn(f, 0, 1);
    return [[f, null, { "data-harder": [] }], [g, null, { "data-harder": [will(1)] }]];
  },
  // Regression (2026-12-27): a Surprise!+ aimed at a thing 6 short of its nerve said 7 where it says 9, and nothing said that it had 2 to spare.
  "the Fright a card has to spare for its thing, whether another takes it or it is lost": () => {
    const short = (key: string, by: number) => ({ key, fright: enemyDef(game.content, thingId(key)).hp - by });
    const two = foeFight([short("eyes", 6), "monitor"], [["surprise", 1], "duck"], { bars: 40 }), one = foeFight([short("eyes", 6), { key: "monitor", in: true }], [["surprise", 1], "duck"], { bars: 40 });
    return [[two, null, { "data-spare": [] }], [two, [0, 0], { "data-spare": [2] }], [two, [0, 1], { "data-spare": [] }], [one, null, { "data-spare": [2] }]];
  },
  // 2026-12-28: what a trophy of his will do stands on the page before he lets go of the card or ends the turn.
  "all the Fright Newton's Cradle sends on, a card's and its noise's": () => {
    const row = ["security", { key: "eyes", fright: enemyDef(game.content, thingId("eyes")).hp - 1 }], [f, g] = [["newton"], []].map((trophies) => foeFight(row, ["surprise", "duck"], { bars: 40, trophies: trophies as TrophyKey[] }));
    const went = lineOf(playIn(f!, 0, 1), 0).fright - lineOf(playIn(g!, 0, 1), 0).fright;
    return [[f!, null, { "data-spare": [] }], [f!, [0, 1], { "data-spare": [went] }], [g!, [0, 1], { "data-spare": [] }]];
  },
  "the Fright Baby Monitor gives whoever is loose as the door shuts, 1 short of breaking them, and none where the cage bursts": () => {
    const row = ["security", { key: "moth", fright: enemyDef(game.content, thingId("moth")).hp - 3 }, { key: "eyes", in: true }] as const, hand = ["duck", "slam"] as const;
    const f = foeFight(row, hand, { bars: 40, trophies: ["baby_monitor"] }), short = foeFight(row, hand, { trophies: ["baby_monitor"] }), then = press(f).after;
    const gave = [0, 1].map((i) => lineOf(then, i).fright - lineOf(f, i).fright), on = f.things.slice(0, 2);
    expect(lineOf(then, 1)).toMatchObject({ fright: lineOf(then, 1).nerve - 1, inCage: false });
    return [[f, null, { "data-at-door-on": on.map(will), "data-at-door-n": gave.map(will), "data-door-gives": [gave[0]!] }], [short, null, { "data-at-door-on": [], "data-door-gives[data-count]": [] }]];
  },
  "what END TURN takes once a card has left the hand Oven Mitts counts": () => {
    const [f, g] = [["oven_mitts"], []].map((trophies) => foeFight(["security", "eyes"], ["put_up_bars", "duck"], { trophies: trophies as TrophyKey[] })), takes = (x: FoeFight) => turnOf(x.game, x.s)!.ends[0]!.costs;
    expect(turnOf(f!.game, f!.s)!.previews[`play:${f!.hand[0]}`]!.ends!.map((o) => o.costs)).toEqual([takes(playIn(f!, 0))]);
    expect(takes(playIn(f!, 0))).toBeGreaterThan(takes(f!));
    return [[f!, null, { "data-costs": ["press"] }], [f!, 0, { "data-costs": [will("press")] }], [g!, 0, { "data-costs": ["press"] }]];
  },
  "the cards Top Hat draws for the last card of a hand": () => {
    const f = foeFight(["security"], ["duck", "surprise"], { trophies: ["top_hat"], pile: ["duck", "duck", "duck"] }), g = playIn(f, 0);
    return [[f, null, { "data-hat-draws": [] }], [g, null, { "data-hat-draws": [will(read(playIn(g, 1, 0).s, game).enc.piles.hand.length)] }]];
  },
  "the cards Top Hat draws for a last card that has Fright to spare, beside that": () => {
    const f = foeFight([{ key: "eyes", fright: enemyDef(game.content, thingId("eyes")).hp - 6 }, { key: "monitor", in: true }], [["surprise", 1]], { bars: 40, trophies: ["top_hat"], pile: ["duck", "duck", "duck"] });
    return [[f, null, { "data-spare": [2], "data-hat-draws": [will(read(playIn(f, 0, 0).s, game).enc.piles.hand.length)] }]];
  },
};
/** And those that have one on a desk alone: a phone says them in the thing's own line. */
const ON_A_DESK: typeof RULES = {
  "the net Red Right Hand has his cards in, until it is in the cage": () => {
    const hand = ["surprise", "hello", "duck", "encore", "jump_scare", "put_up_bars"] as const, f = foeFight(["security", "clerk"], hand, { bars: 14 });
    return [[f, null, { "data-net": [lineOf(f, 0).foe!.holds!.length], "data-card-zone^net": ["net"] }], [foeFight([{ key: "security", in: true }, "clerk"], hand, { bars: 14 }), null, { "data-net": [] }]];
  },
  "SCP-650, who walks in at the turn's end but for a Loud card": () => {
    const f = foeFight(["tapper"], ["hello", "duck"], { bars: 10 }), { push } = lineOf(f, 0);
    return [[f, null, { "data-walks-in": [push] }], [f, 1, { "data-walks-in": [push] }], [f, 0, { "data-walks-in": [] }], [playIn(f, 0), null, { "data-walks-in": [] }]];
  },
  "the Fox Breacher's ram, where a door would shut, and what his Block leaves of it": () => {
    const f = foeFight(["third_chair", { key: "moth", fright: 6 }], ["hello", "duck"], { bars: 10, hard: true }), g = playIn(f, 0), ram = press(g).signs.find((x) => x.kind === "rams")!.n!, block = read(playIn(g, 1).s, game).enc.player.block;
    return [[f, null, { "data-rams": [] }], [f, 1, { "data-rams": [] }], [f, 0, { "data-rams": [will(ram)] }], [g, null, { "data-rams": [ram], "data-rams-left": [ram] }], [g, 1, { "data-rams-left": [ram - block] }]];
  },
  "how much harder SCP-738 hits for the card he plays again": () => {
    const g = playIn(foeFight(["gold", "monitor"], ["surprise", "duck"], { bars: 14, hard: true }), 1), hits = (f: FoeFight) => turnOf(f.game, f.s)!.ends[0]!.hits.total;
    return [[g, null, { "data-harder-n": [] }], [g, 1, { "data-harder-on": [will(g.things[0]!)], "data-harder-n": [will(hits(playIn(g, 1)) - hits(g))] }]];
  },
  "SCP-079's memory, full for the card held": () => {
    const f = foeFight(["scp_079"], ["duck", "duck", "duck", "surprise"], { bars: 14 }), full = [0, 1, 2].reduce<FoeFight>((g, i) => playIn(g, i), f);
    return [[f, 3, { "data-too-many-on": [] }], [full, null, { "data-too-many-on": [] }], [full, 3, { "data-too-many-on": [will(f.things[0]!)] }]];
  },
  "the Fright SCP-1370 forgets as the turn ends": () => {
    const f = foeFight([{ key: "robot", fright: 6 }, "robot"], ["hello"], { bars: 20 }), then = playIn(f, 0);
    return [[f, null, { "data-forgets": [6], "data-forgets-of": [f.things[0]!] }], [f, 0, { "data-forgets": [0, 1].map((i) => will(lineOf(then, i).fright)) }]];
  },
  "the Angle Grinder's push from outside, while the cage holds one": () => {
    const f = foeFight(["big_moth", { key: "specimen", fright: 6 }], ["hello", "duck"], { bars: 14 }), { push } = lineOf(f, 0);
    return [[f, null, { "data-leans": [] }], [f, 1, { "data-leans": [] }], [f, 0, { "data-leans": [will(push)] }], [playIn(f, 0), null, { "data-leans": [push] }]];
  },
  "the card SCP-4384 plays back, and whom its noise lands on again": () => {
    const f = foeFight(["hawk", { key: "brass", fright: 2 }], ["hello", "duck"], { bars: 14 }), g = playIn(f, 0), again = press(g).signs.find((x) => x.kind === "types")!.n!;
    return [[f, null, { "data-typed": [], "data-typed-on": [] }], [f, 0, { "data-typed": [will(again)], "data-typed-on": f.things.map(will) }], [g, null, { "data-typed-on": f.things.map(will), "data-typed-n": [will(again)] }]];
  },
  "the card he would have twice, by the Copy": () => {
    const f = asFight(encounterState(game, { caseId: caseId("beast_a2_copies"), difficulty: "regular", soured: false, deck: deckOf("surprise", "put_up_bars", "duck", "hello", "surprise"), relics: [], flags: [], hp: 70 }, 1)), i = f.hand.findIndex((uid) => f.s.run.deck[uid]!.card === kindId("duck"));
    return [[f, null, { "data-twice": [] }], [f, i, { "data-twice": [f.hand[i]!] }], [playIn(f, i), null, { "data-twice": [f.hand[i]!] }]];
  },
  // As asked, 2026-12-24.
  "the way back of Got Your Nose!, over the one it runs in": () => {
    const f = foeFight([{ key: "eyes", fright: enemyDef(game.content, thingId("eyes")).hp - 5 }, "grey"], ["got_your_nose"]);
    return [[f, [0, 0], { "data-way-home": [will("")] }], [f, [0, 1], { "data-way-home": [] }]];
  },
  "the door Foot in the Door keeps open": () => {
    const f = foeFight([{ key: "eyes", in: true }, "monitor"], ["foot_in_the_door", "duck"], { bars: 40 });
    return [[f, 1, { "data-door-then": [] }], [f, 0, { "data-door-then": [will("open")] }]];
  },
};

// BRIEF 5.145: what is about to happen is seen before it does. Every rule the page has a mark for, each found missing on the page once or asked for (2026-12-21 to 12-24).
it.each([...FORMS.flatMap((form) => Object.entries(RULES).map(([rule, rows]) => [form, rule, rows] as const)), ...Object.entries(ON_A_DESK).map(([rule, rows]) => ["desk", rule, rows] as const)])("a mark stands on a %s where its rule holds, and nowhere else: %s", (form, _, rows) => {
  for (const [f, holds, marks] of rows()) {
    const [card, over] = holds === null ? [null, null] : typeof holds === "number" ? [holds, null] : holds;
    if (over !== null) drags.set({ uid: Number(f.hand[card!]), from: "hand", x: 700, y: 300, grab: { x: 0, y: 0 }, w: 120, h: 170, over: DROP.thing(f.things[over]!), aims: true });
    const markup = whole(f, form, over === null ? card : null);
    drags.set(null);
    expect({ holds, ...Object.fromEntries(Object.keys(marks).map((m) => [m, shows(markup, m)])) }).toEqual({ holds, ...Object.fromEntries(Object.entries(marks).map(([m, x]) => [m, x.map(String).sort()])) });
  }
});

describe("the ends of the turn", () => {
  // As asked, 2026-12-10 (LN24), in these words.
  // Regressions (2026-12-17, 12-22): HOLD DOOR was gone and nothing said why; it was offered over an SCP-3008-2 that steps over so low a wall; and a door that shut on
  // nobody said "The door shuts on zero: one cell, out of the fight".
  it("are END TURN and HOLD DOOR, word for word; where a held door would keep nobody in, that is said, and a door that shuts on nobody says so", () => {
    const row = [{ key: "fence_walker", in: true }, "monitor"] as const, at = (f: FoeFight) => plain(page(f));
    const offers = (f: FoeFight) => [">END TURN<", ">HOLD DOOR<", "You can't hold the door: nobody would stay in.", "The door shuts on nobody"].map((x) => at(f).includes(x));
    expect(offers(foeFight([{ key: "moth", in: true }, "moth"], [], { bars: 0 }))).toEqual([true, true, false, false]);
    const short = foeFight(row, [], { bars: 8 }), low = foeFight(row, [], { bars: 11 });
    expect([offers(short), press(short).does]).toEqual([[true, false, true, false], "burst"]);
    expect([offers(low), press(low).heads]).toEqual([[true, false, false, true], 0]);
  });
});

// The contract One More Crisp (2026-12-22).
it("shows the same under a contract whatever card comes up next, Buffering too", () => {
  const dealt = gameForRun(game, { tuning: dealsOf(game).find((d) => d.id === "one-more-crisp")!.tuning });
  const s = edit(encounterState(asItWas(dealt), { caseId: fightId("moths"), difficulty: "hard", soured: false, deck: [...deckOf(...Array<KindKey>(6).fill("put_up_bars")), { card: game.content.hardJunk!, upgraded: false }], relics: [], flags: [], hp: 70 }, 3), (es, cage) => {
    es.enc.enemies[0]!.hp = 0;
    cage.inCage.push(es.enc.enemies[0]!.uid);
  }, dealt);
  const [first, last] = [true, false].map((junkFirst) => {
    const t = cloneState(s) as BeastState;
    if (t.screen.screen !== "encounter") throw new Error("no fight");
    const { piles, turnState } = t.screen.enc, junk = (uid: unknown): number => Number(t.run.deck[uid as never]!.card === game.content.hardJunk) * (junkFirst ? 1 : -1);
    // The last card Buffering cannot be is in his hand, so the next may be it.
    turnState.played = CRISP.safe - 1;
    piles.unseen = [...piles.unseen].sort((a, b) => junk(b) - junk(a));
    const o = engine.observe(t), r = engine.step(t, engine.legal(o).find((l) => l.action.t === "play")!.key);
    return { shows: o.turn!.previews, caged: r.ok && r.state.screen.screen === "encounter" ? (r.state.screen.enc.mech![CAGE] as unknown as CageState).inCage.length : -1 };
  });
  expect(first!.shows).toEqual(last!.shows);
  // The play itself is told apart: Buffering lets out what is in the cage.
  expect([first!.caged, last!.caged]).toEqual([0, 1]);
});

describe("what the cage pays", () => {
  const start = (key: string, n: number, trophies: readonly TrophyKey[] = []): GameState =>
    encounterState(game, { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck: deckOf(...Array<KindKey>(6).fill("surprise"), "put_up_bars", "put_up_bars", "put_up_bars", "hello"), relics: trophies.map(trophyId), flags: [], hp: game.content.economy.maxHp }, n);
  const after = (s: GameState, l: LegalAction): GameState => {
    const r = step(game, s, l.action);
    if (!r.ok) throw new Error(`refused: ${l.key}`);
    return r.state;
  };

  // Regression (2026-12-22): a cell pays its heads squared, and the page said so only once every door was shut.
  it("is what the won fight then pays: the shut cells' tags, and the open cage's where it stands", () => {
    let won = 0;
    for (const trophies of [[], ["collector_shelf"]] as const) for (const room of ["moths", "chairs", "gym"]) for (const n of [1, 2]) {
      // Every card at the first thing it can, then the door held where he may.
      let s = start(room, n, trophies), o = counted(s as BeastState), was = o;
      for (let i = 0; i < 200 && s.screen.screen === "encounter"; i++) {
        s = after({ ...s, run: { ...s.run, hp: s.run.maxHp } }, (o.legal.find((l) => l.action.t === "play") ?? o.legal.find((l) => l.key === "endTurn:hold") ?? o.legal.find((l) => l.action.t === "endTurn") ?? o.legal[0]!) as LegalAction);
        [was, o] = [o, counted(s as BeastState)];
      }
      if (o.paid === undefined) continue;
      won++;
      const { shut, at, rungs } = was.turn!.cage.pays;
      expect(shut.reduce((a, b) => a + b, 0) + (at === 0 ? 0 : rungs[at - 1]!.least), `${room} ${n}`).toBe(o.paid.pay);
    }
    expect(won).toBeGreaterThan(4);
  });

  // Regression (2026-12-22): two trophies stood one after the other in a room one hand long, and nothing said that he gets one of them.
  it("says of a prize of two trophies that it is one of the two", () => {
    const two = turnOf(game, start("more", 1))!.cage.oneHand!.rungs.find((r) => r.trophies?.length === 2)!;
    expect([two, { ...two, trophies: two.trophies!.slice(0, 1) }].map((r) => /\bone of\b/i.test(rungTip(r, null).line))).toEqual([true, false]);
  });

  // Regression (2026-12-22): "Your bars would hold it", of rats that push 2 harder for each card and take three to frighten.
  it("prices what pushes harder with each card at the fewest cards that can frighten it in, and with one held at the fewest after it", () => {
    let priced = 0;
    for (const n of [1, 2, 3, 4]) {
      let s = start("lost", n);
      for (let played = 0; s.screen.screen === "encounter" && s.screen.enc.pending === null; played++) {
        const o = engine.observe(s as BeastState), turn = o.turn!, more = turn.cage.oneHand!.more.find((x) => x.doors.length > 1);
        if (more === undefined) break;
        const signOf = (plays: readonly PlayPreview[]) => inPage(storeAt(null), BOX.desk, createElement(Mores, { cage: turn.cage, turn, plays, feetOf: () => ({ x: 0, y: 0, beside: 0 }) })).split(/(?=<div [^>]*data-sleeps-on=)/).find((d) => d.includes(`data-sleeps-on="${more.uid}"`))!;
        const cost = (sign: string): string => /data-one-more-costs="(\w+)"/.exec(sign)?.[1] ?? "0", [, cards, push] = /It takes at least (\w+) of your cards, and by then it pushes (\d+)\./.exec(signOf([])) ?? [], costs = cost(signOf([]));
        const best = Object.entries(turn.previews).filter(([k]) => k.endsWith(`:e${more.uid}`)).sort(([, a], [, b]) => b.things[String(more.uid)]!.fright - a.things[String(more.uid)]!.fright)[0];
        if (cards === undefined || best === undefined) break;
        const at = more.doors.findIndex((_, i) => numberWord(i) === cards);
        expect(more.doors[at]).toEqual({ push: Number(push), costs: costs === "burst" ? null : Number(costs) });
        // Held over it, his best card is one of those: the price stays, unless it runs the thing in.
        if (at > 1) expect(cost(signOf([best[1]]))).toBe(costs);
        if (played === 0 && more.doors[0]!.costs === 0 && costs !== "0") priced++;
        s = after(s, o.legal.find((l) => l.key === best[0])! as LegalAction);
      }
    }
    expect(priced).toBeGreaterThan(0);
  });
});

// Regressions (2026-12-22, 12-24): the Site Security's hover said "he cuts 3 of your bars", then "at 14 it runs into the cage"; and of a cat in a suit "Everything else finds he."
describe("he, she or it", () => {
  const NO_TROPHIES = Object.fromEntries(TROPHY_KEYS.map((k) => [k, false])) as unknown as Trophies;

  /** Every line the page can say about a thing, desk and phone, wherever it stands and whatever is on it. */
  function linesOf(d: EnemyDef): readonly string[] {
    const says = saysOf(d.id, false), loose = { uid: 1, name: d.name, cls: "safe", nerve: 14, fright: 3, panic: 0, push: 5, inCage: false, out: 0, marks: [], family: [], ...(says === null ? {} : { foe: { ask: keyOf(d.id), says } }) } as CageThing;
    const caged: CageThing = { ...loose, fright: 17, panic: 3, push: 8, inCage: true }, kept: CageThing = { ...loose, fright: 16, waits: true, keptBy: "Fox Shield" };
    const marked: CageThing = { ...loose, out: 2, worn: true, marks: [MARKS.spooked, MARKS.prize, MARKS.hiding, MARKS.hidingCaged, MARKS.stopped, MARKS.halved], family: [
      { id: "jittery", title: jitteryTitle(2), n: 2, tip: "This lasts until a door shuts on it." },
      { id: "onCamera", title: `${GIVES_HYPE} 2`, n: 2, tip: onCameraNow(2) },
      { id: "guest", title: guestTitle(1, NO_TROPHIES), n: 1, tip: "Its cell, your dares and your cards all count it that way." },
    ] };
    const enemy = { block: 0, enemy: d.id, statuses: { [STARSTRUCK]: 1, ...(d.id.includes("_gate_") ? { [BAG]: 2 } : {}), ...(d.id === "beast_grey" ? { [COUNTED]: 2 } : {}) } as never };
    const then = (x: CageThing, p: Partial<ThingAfter>): ThingAfter => ({ fright: x.fright, panic: x.panic, push: x.push, inCage: x.inCage, ...p });
    const chips = (x: CageThing, pick: CardPick | null, p: ThingAfter | null, calming = false) => lineChips(x, enemy, client.words.block, pick, p, calming).map((c) => `${c.tip.title}. ${c.tip.line}`);
    const signs = d.pattern.actions.flatMap((a) => {
      // A thing that calls stands in a room with somebody to call (2026-12-25).
      const [e] = enemiesOf(foeFight([{ key: keyOf(d.id), move: a.name }], [], { room: "room_1048" }));
      return e === undefined ? [] : [intentOf(e), intentOf({ ...e, intent: { ...e.intent!, hesitate: true } }), intentOf(e, true)];
    });
    return [
      ...([["coming", null], ["shut", null], ["cage", caged], ["loose", loose], ["loose", kept], ["loose", { ...loose, worn: true }]] as const).map(([stands, x]) => figureLine(stands, x as CageThing | null, d.name)),
      ...[loose, caged, kept, { ...loose, inCage: true }].map(frightLine),
      ...chips(marked, null, null),
      ...(["runTwo", "runNow", "brawl", "soothe", "lockOne"] as const).flatMap((pick) => chips(caged, pick, null)),
      ...[{ fright: 14, inCage: true }, { fright: 9, inCage: true }, { fright: 17, panic: 3, inCage: true, push: 8 }, { push: 2 }].flatMap((p) => chips(loose, null, then(loose, p))),
      ...chips(caged, null, then(caged, { panic: 0, fright: 14, push: 5 }), true),
      ...signs.flatMap((i) => i?.chips.map((c) => c.tip) ?? []),
      ...[null, ...d.pattern.actions.map((a) => a.id)].map((next) => movesLine(game, d.id, next) ?? ""),
      traitsLine(d.id) ?? "",
    ];
  }

  it("is one through every line about each thing", () => {
    const wrong: string[] = [];
    for (const d of Object.values(game.content.enemies) as EnemyDef[]) {
      const said = [...new Set(linesOf(d).flatMap((l) => l.split(/(?<=[.!?]) /)))];
      // What "it" still is there: another thing in his own rule, or his Fright and his panic.
      const own = [saysOf(d.id, false), ...(d.traits ?? []).map((t) => t.says)].join(" "), bare = d.pattern.actions.reduce((lines, a) => lines.map((s) => s.replaceAll(a.name, "")), said);
      const bad = whoOf(d) === "it" ? said.filter((s) => /\b(?:he|him|his|she|her)\b/i.test(s)) : bare.filter((s) => /\b(?:it|its|itself)\b/i.test(s) && !own.includes(s) && !/\b(?:adds to|cashes|fill|for|half of|looked in|none of|raises?|takes?) it\b|^When it reaches what\b/i.test(s));
      wrong.push(...bad.map((s) => `${d.name}: ${s}`));
    }
    expect(wrong).toEqual([]);
    expect(asWho("SCP-4723", saysOf("beast_a2_suit", false)!)).toBe("A card you aim at him goes over, man or cat. Only noise and cards you don't aim reach him.");
    expect(asWho("The Doorman", "Its cell, your dares and your cards all count it that way.")).toBe("His cell, your dares and your cards all count him that way.");
  });
});

// LN356.
it("says in the credits on a share-alike source's own line that what the game makes from it is shared under the same licence", () => {
  const lines = [...creditsMarkup(client as never).page.matchAll(/<p[^>]*data-credit[^>]*>([\s\S]*?)<\/p>/g)].map((m) => words(m[1]!)), shared = (story.strings ?? []).filter((s) => s.path.startsWith("credits/") && shareAlike(s.text));
  expect(shared.length).toBeGreaterThan(0);
  for (const s of shared) expect(lines.some((l) => l.includes(s.text) && l.includes(SHARED)), s.path).toBe(true);
});

// BRIEF 5.157.
it("stands SCP-3125 in one drawn room in both its fights, and not at the gate", () => {
  const [inside, again] = BOSSES_LATER.cases.last.map((c) => look.backdrop(c)) as [string, string], room = stage.backdrop(inside);
  expect([again, look.backdrop(BOSSES_LATER.cases.gate) === inside, "drawn" in room]).toEqual([inside, false, true]);
});
