// What stands over and under a thing, on the cage and in the words behind a sign (KEPT.md B3 to B6, B18 to B20, R8, R15, R16). What holds
// for every sign of every page is in every-page.test.tsx, what a held card shows for every card in held-is-the-play.test.tsx.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/signs.test.tsx

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { cloneState, dealsOf, type EnemyDef, type EnemyView, gameForRun, type GameState, type LegalAction, observe, step } from "../../../../packages/core/src/index.ts";
import { shareAlike } from "../../../../packages/protocol/src/credits.ts";
import { creditsMarkup } from "../../../../packages/shell/node/credits-page.tsx";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { movesAhead } from "../../../../packages/wiki/src/behaviour.ts";
import { story } from "../../bible/story.ts";
import { GATES } from "../../content/act3/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { BAG, COUNTED, fightId, STARSTRUCK, trophyId } from "../../content/keys.ts";
import { kindId, type KindKey } from "../../mechanics/cage/cards.ts";
import { keyOf, saysOf, staysIn } from "../../mechanics/cage/foes/index.ts";
import { QUIET_FOR } from "../../mechanics/cage/foes/scp_939.ts";
import { guestTitle } from "../../mechanics/cage/ops/crowd.ts";
import { jitteryTitle } from "../../mechanics/cage/ops/marks.ts";
import { GIVES_HYPE, onCameraNow } from "../../mechanics/cage/ops/show.ts";
import { CRISP } from "../../mechanics/cage/tuning.ts";
import { MARKS, numberWord } from "../../mechanics/cage/words.ts";
import { CAGE, type CageState, type Trophies, TROPHY_KEYS, type TrophyKey } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { act, edit, read } from "../../test/helpers/cage-fixture.ts";
import { type FoeFight, foeFight, keyBy, lineOf, plain as asksNothing, playIn, press, viewOf } from "../../test/helpers/foe-fight.ts";
import { BOSSES_LATER } from "../acts.ts";
import { look, stage } from "../art.tsx";
import { asksOf, frightLine, pushOfLine } from "../cage.tsx";
import { SHARED } from "../credits.ts";
import { DRESS } from "../dress.tsx";
import { counted, engine } from "../engine.tsx";
import { figureLine } from "../fight.tsx";
import client from "../index.tsx";
import { Mores } from "../one-hand.tsx";
import { backIn, payTip } from "../pay.tsx";
import { lineChips } from "../phone/marks.tsx";
import { wrap } from "../phone/rect.tsx";
import { type BeastState, type CageThing, type CardPick, type Model, type PlayPreview, type ThingAfter, thingFigure } from "../shape.tsx";
import { unstanced } from "../skin/foe-acts.ts";
import { encounterOf, type FightLayout, hoverSays, intentOf, layoutOf, movesLine, sceneWith, traitsLine } from "../table.tsx";
import { turnOf } from "../turn.tsx";
import { asWho, whoOf } from "../who.ts";
import { boxAt, type Form, FORMS, inPage, local, pageOf, plain, storeAt, tagged, words } from "./page.tsx";

const BOX = { desk: boxAt("desk", { w: 1728, h: 934 }), phone: boxAt("phone") };
/** A store at a fight, with a card of the hand held (its place in it as it was given) or none. */
function held(f: FoeFight, card: number | null) {
  const store = storeAt(f.s);
  if (card !== null) local(store, { t: "aim", card: f.hand[card] });
  return store;
}
const page = (f: FoeFight, form: Form = "desk", card: number | null = null): string => pageOf(held(f, card), form, BOX[form]);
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
      let s: GameState = encounterState(game, { caseId: c.id, difficulty, soured: false, deck: deckOf("duck", "duck", "duck", "duck", "duck"), relics: [], flags: [], hp: 900, act: c.act }, 1), soon = new Map<number, number | null>();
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

  // Regression (2026-12-22): by the tenth turn at the front gate The Doorman's plate held eight signs, and pointing at him opened some 24 lines.
  it("opens ten lines at most, whoever it is and whatever he does next, and says what he does from there", () => {
    const all = Object.values(game.content.enemies) as EnemyDef[];
    let seen = 0;
    for (const d of all) {
      const o = engine.observe(foeFight([{ key: d.id }]).s as BeastState), enemy = encounterOf(o)!.enemies[0]!, thing = o.turn!.cage.things[0];
      // A door or the terminal has no nerve and no line; one that stays in the cage makes no move.
      if (thing === undefined || staysIn(d.id)) continue;
      seen++;
      const says = (next: Pick<EnemyView, "intent">) => hoverSays({ enemy: d.id, stands: figureLine("loose", thing), asks: asksOf(thing) !== "", next });
      for (const a of d.pattern.actions) {
        const line = says({ intent: enemy.intent === null ? null : { ...enemy.intent, action: a.id } });
        expect(wrap(line, 14, 286).lines + 2, `${d.name}, ${a.name}: ${line}`).toBeLessThanOrEqual(10);
      }
      const line = says(enemy), [now, then] = enemy.intent === null ? [] : movesAhead(game, d, enemy.intent.action, 2);
      // One that does nothing on its own turn has no move to tell of (SCP-173); what SCP-049 asks for, and his slip with it, are his two sentences.
      if (enemy.intent === null || d.name === "SCP-049") expect(line, d.name).not.toMatch(/Next: |After this move|in order/);
      else if (!line.includes("After this move")) expect(line, d.name).toContain(now);
      else if (then !== undefined) expect(line, d.name).toContain(then);
    }
    expect(seen).toBeGreaterThan(40);
  });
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
  // BRIEF 5.162 (2026-12-25): the third card in a row that isn't aimed at SCP-173 brings one very hard blow. Nobody takes it without having seen it.
  it.each(FORMS)("SCP-173: how many cards it still lets pass, then its fist, and on every card what it brings down on him, on a %s", (form) => {
    const HAND = ["put_up_bars", "put_up_bars", "duck", "surprise", "hello", "put_up_bars"] as const;
    const f = foeFight(["scp_173", "tapper"], HAND), hit = lineOf(f, 0).foe!.snaps!, once = playIn(f, 0), brink = playIn(once, 1), him = f.things[0], ducked = read(playIn(f, 2).s, game).enc.player.block;
    const brings = (g: FoeFight) => values(page(g, form), "data-brings").map(Number);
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
    // He winds up for it: a turn on, with the card that is lit then, it is his fist and what END TURN takes.
    for (const f of [now, playIn(now, cardIn(now, "duck"))]) {
      const next = asFight(act(f.s, "endTurn:press", game).state), hit = turnOf(game, next.s)!.ends[0]!.hits.total;
      expect(over(page(f, form), f.things.at(-1))).toEqual([`winds ${hit - Number(burns(next)![1])}`]);
      expect(over(page(next, form), next.things.at(-1))).toContain(`hit ${hit}`);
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
      ...[null, ...d.pattern.actions.map((a) => a.id)].map((next) => movesLine(d.id, undefined, next) ?? ""),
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
    expect(asWho("SCP-4723", saysOf("beast_a2_suit", false)!)).toBe("A card you aim at the man goes over the cat. Everything else finds the cat.");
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
