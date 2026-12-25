// The carriage a foe climbs onto in place of one the turn fells, shown before the turn is ended (client/claimed.tsx): held
// to where the engine then stands him, over fights the computer player has brought to that point, with the lever at each
// notch; and read off the drawn page as cards are laid and taken back.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CardUid, EnemyId, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../../packages/sim/src/index.ts";
import { FIGHT_KEYS, card, fight, fitting } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { foeDataOf } from "../../mechanics/train/data.ts";
import type { TurnAhead } from "../../mechanics/train/forecast.ts";
import { turnAhead } from "../../mechanics/train/forecast.ts";
import { CORES } from "../../players/cores.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { encOf } from "../../test/helpers/ahead.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { aspectOf, figureUrl } from "../art.tsx";
import { SIGHT } from "../ahead.tsx";
import { claimsOf } from "../claimed.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { PLATE_ROW, phoneTrainLayout } from "../phone/fight.tsx";
import { nextPictures } from "../next.ts";
import { hatOf } from "../rail/ride.ts";
import { ART } from "../shape.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { SIZES } from "../sizes.tsx";
import { layoutInputOf } from "../table.tsx";

const NOTCHES = ["", ":hb", ":wo"] as const;
const foesOf = (s: GameState) => encOf(s)!.enemies.map((e) => ({ uid: e.uid, enemy: e.enemy, name: game.content.enemies[e.enemy]!.name }));
const claimed = (turn: TurnAhead | null, s: GameState): readonly number[] => [...claimsOf(turn, foesOf(s)).keys()];

describe("the carriage the Devil will take", () => {
  it("is the one the engine then stands him on, at every notch of the lever", () => {
    const bot = makeBot(game, { bot: "greedy" });
    const met = { shown: 0, none: 0, on: new Set<number>() };
    /** Every turn the player has laid out, with his health brought down to what each notch takes of it: he falls there, and stands at a point more. */
    const held = (s: GameState, lays: string, where: string): void => {
      for (const notch of NOTCHES) {
        const lever = `${lays}${notch}`;
        const left = turnAhead(game, s, lever)?.foes[String(encOf(s)!.enemies[0]!.uid)];
        if (left === undefined || left.falls !== null) continue;
        const took = encOf(s)!.enemies[0]!.hp - left.n;
        for (const hp of [took, took + 1]) {
          if (hp < 1) continue;
          const near = edit(s, (es) => void (es.enc.enemies[0]!.hp = hp), game);
          const says = claimed(turnAhead(game, near, lever), near);
          const r = step(game, near, { t: "endTurn", payload: lever });
          if (!r.ok) throw new Error(`${where}: endTurn:${lever} was refused`);
          // Where the fight ends with the turn nobody climbs anywhere.
          const enc = encOf(r.state);
          if (enc === null) continue;
          const stands = Object.entries(trainOf(r.state)!.boarders).flatMap(([flatcar, uid]) => (enc.enemies.some((e) => (e.uid as number) === uid && String(e.enemy) === "devil_aboard") ? [Number(flatcar)] : []));
          expect(says, `${where}, endTurn:${lever} at ${hp}`).toEqual(stands);
          if (says.length === 0) met.none++;
          else (met.shown++, met.on.add(says[0]!));
        }
      }
    };
    for (const [n, build] of (["pitch", "works", "plain", "herd"] as const).entries()) {
      const { deck, flatcars, fittings } = CORES[build].act3;
      let s = fightStart(game, { caseId: fight("a3_devil"), deck: deck.map((k) => ({ card: card(k.replace("+", "") as CardKey), tier: k.endsWith("+") ? 1 : 0 })), relics: fittings.map(fitting), hp: 80, maxHp: 80, flatcars, seed: 31 + n, difficulty: "hard" });
      bot.reset();
      for (let i = 0; i < 60 && encOf(s) !== null && encOf(s)!.turn <= 5 && String(encOf(s)!.enemies[0]?.enemy) === "devil"; i++) {
        const { key } = bot.decide(observe(game, s), publicModel(game, s));
        if (key.startsWith("endTurn") && encOf(s)!.pending === null) held(s, key.slice("endTurn:".length).split(":")[0]!, `${build}, turn ${encOf(s)!.turn}`);
        const r = step(game, s, legalAction(game, s, key)!.action);
        if (!r.ok) throw new Error(`${key} was refused`);
        s = r.state;
      }
    }
    expect(met.shown).toBeGreaterThan(10);
    expect(met.none).toBeGreaterThan(10);
    // On trains of several lengths.
    expect(met.on.size).toBeGreaterThan(2);
  });

  it("is none where he finds no carriage, and none for a foe that becomes no other", () => {
    const s = fightStart(game, { caseId: fight("a3_devil"), deck: [{ card: card("headbutt"), tier: 0 }], relics: [], hp: 80, maxHp: 80, flatcars: 5, seed: 3 });
    const falls = (on: number | null): TurnAhead => ({ ...turnAhead(game, s, "")!, foes: Object.fromEntries(encOf(s)!.enemies.map((e) => [String(e.uid), { n: 0, sure: true, falls: "after" }])), arrives: [{ foe: 99, key: "devil_aboard", came: 670, hp: 670, on }] }) as unknown as TurnAhead;
    expect(claimed(falls(2), s)).toEqual([2]);
    expect(claimed(falls(null), s)).toEqual([]);
    expect([...claimsOf(falls(2), foesOf(s).map((e) => ({ ...e, enemy: "outrider" as EnemyId }))).keys()]).toEqual([]);
  });
});

const desk = boxFor({ w: 1728, h: 934 }, "desk", true);
const phone = boxFor({ w: 844, h: 390 }, "phone", true);
/** The game on this state, with nothing moving. */
function storeOn(s: LtState): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
/** The fight's page on it. */
function markupOf(s: LtState, at: typeof desk): string {
  if (!at.ok) throw new Error("no box");
  const store = storeOn(s);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: at.box, model: store.getSnapshot().model, send: sendOf(store) })));
}
/** What the page draws of it: each claimed carriage, whose hat, the small card's grey, and what it says. */
function drawn(s: LtState, at: typeof desk): { readonly on: string; readonly car: string | undefined; readonly by: string; readonly says: string }[] {
  const markup = markupOf(s, at);
  const cars = [...markup.matchAll(/data-claimed-car="(\d+)"/g)].map((m) => m[1]);
  return [...markup.matchAll(/data-claimed="(\d+)" data-claimed-by="([^"]*)"[^>]*? aria-label="([^"]*)"/g)].map((m) => ({ on: m[1]!, car: cars.find((n) => n === m[1]), by: m[2]!, says: m[3]! }));
}

describe("the Devil's hat on the page", () => {
  const press = (s: LtState, is: (key: string) => boolean): LtState => {
    const key = client.engine.legal(client.engine.observe(s)).map((l) => String(l.key)).find(is);
    const r = client.engine.step(s, key as never);
    if (!r.ok) throw new Error(`${key}: ${r.reason}`);
    return r.state;
  };
  const start: LtState = { inner: fightStart(game, { caseId: fight("a3_devil"), deck: ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"].map((k) => ({ card: card(k as CardKey), tier: 0 })), relics: [], hp: 60, maxHp: 80, flatcars: 5, seed: 11 }), seam: [] };
  const weak = (s: LtState): LtState => ({ ...s, inner: edit(s.inner as GameState, (es) => void ((es.enc.enemies[0]!.hp = 2), (es.enc.enemies[0]!.block = 0)), game) });
  const lay = (s: LtState, n: number): LtState => press(s, (k) => k.startsWith("lay:") && k.endsWith(`@${n}`));

  it("comes with the card that fells him, moves to the one laid behind it, and goes as that is taken back", () => {
    const says = "If the Devil falls this turn he climbs on here. This carriage does nothing while he stands on it.";
    const before = weak(start);
    expect(drawn(before, desk)).toEqual([]);
    const one = lay(before, 1);
    const two = lay(one, 2);
    for (const box of [desk, phone]) {
      expect(drawn(one, box)).toEqual([{ on: "1", car: "1", by: "devil_aboard", says }]);
      expect(drawn(two, box)).toEqual([{ on: "2", car: "2", by: "devil_aboard", says }]);
    }
    expect(drawn(press(one, (k) => k.startsWith("lift:")), desk)).toEqual([]);
    // He stands: nothing is shown on a train that does not fell him.
    expect(drawn(lay(start, 1), desk)).toEqual([]);
  });

  it("leaves the carriage its colour where one with a foe aboard activates all the same, and says so", () => {
    const start: LtState = { inner: fightStart(game, { caseId: fight("a3_devil"), deck: ["headbutt", "headbutt", "get_off_my_train", "get_off_my_train", "get_off_my_train"].map((k) => ({ card: card(k as CardKey), tier: 0 })), relics: [], hp: 60, maxHp: 80, flatcars: 5, seed: 11 }), seam: [] };
    const cardOf = (key: string): string => String(start.inner.run.deck[Number(/^lay:(\d+)@/.exec(key)?.[1]) as CardUid]?.card);
    const laid = press(press(weak(start), (k) => k.endsWith("@1") && cardOf(k) === "headbutt"), (k) => k.endsWith("@2") && cardOf(k) === "get_off_my_train");
    expect(drawn(laid, desk)).toEqual([{ on: "2", car: undefined, by: "devil_aboard", says: "If the Devil falls this turn he climbs on here. This carriage still activates while he stands on it." }]);
    const there = client.engine.observe(press(laid, (k) => k === "endTurn:")).fight!.train.flatcars[1]!;
    expect([there.boarded, there.sits]).toEqual([true, null]);
  });

  // Regression (a stranger's look, 2026-12-24): felled by a card, he stepped onto the one laid that turn, which kept its
  // colour and promised its damage. It dealt none.
  it("a card laid this turn sits out from the moment he stands on it, and says so", () => {
    const stands = press(lay(weak(start), 1), (k) => k.startsWith("play:"));
    const turn = client.engine.observe(stands).fight!;
    expect(turn.train.flatcars.map((f) => [f.boarded, f.laid !== null, f.sits, f.chip])[0]).toEqual([true, true, "boarder", "Sits out: a foe stands on it."]);
    expect(turn.end!.cars.filter((c) => c.flatcar === 1)).toEqual([]);
    for (const box of [desk, phone]) expect(markupOf(stands, box)).toContain('data-sits-out="1"');
    // It is under his feet: it can't be taken back.
    expect(client.engine.legal(client.engine.observe(stands)).filter((l) => String(l.key).startsWith("lift:"))).toEqual([]);
  });

  // Regression (the same look): on a phone his badge lay on the right end of his plate, over what the turn leaves him.
  /** What a badge covers of the plate it stands on: the plate's own edge, and none of its numbers. */
  const EDGE = 4;
  it("his badge is clear of what stands at the right of his plate, on a phone, on every carriage he may take", () => {
    const under = new Set<number>();
    // Health for as many turns as there are carriages.
    let s: LtState = { ...start, inner: edit(start.inner as GameState, (es) => void (es.run.hp = es.run.maxHp = 900), game) };
    for (let on = 1; on <= 5; on++) {
      const stands = press(lay(weak(s), on), (k) => k.startsWith("play:"));
      s = press(lay(s, on), (k) => k === "endTurn:");
      for (const size of [{ w: 844, h: 390 }, { w: 712, h: 300 }]) {
        const at = boxFor(size, "phone", true);
        if (!at.ok) throw new Error("no box");
        const { plate, intent } = phoneTrainLayout(at.box, layoutInputOf(storeOn(stands).getSnapshot().model)!, aspectOf).foes[0]!;
        const [, style, drawn] = /data-foe-badge="twice[^"]*"[^>]*? style="([^"]*)"[^>]*><span style="width:([\d.]+)px/.exec(markupOf(stands, at)) as unknown as readonly [string, string, string];
        const [x, y, w, h] = ["left", "top", "width", "height"].map((k) => Number(new RegExp(`(?:^|;)${k}:(-?[\\d.]+)px`).exec(style)![1])) as [number, number, number, number];
        // Drawn at the foot of its press over an intent, in the middle of it on the plate's edge.
        const [top, foot] = style.includes("place-items:end") ? [y + h - SIGHT, y + h] : [y + h / 2 - SIGHT / 2, y + h / 2 + SIGHT / 2];
        const onNumber = x + w / 2 + Number(drawn) / 2 > plate.x + plate.w / 2 && top < plate.y + PLATE_ROW && foot > plate.y + EDGE;
        expect(onNumber, `on ${on}, ${size.w} by ${size.h}`).toBe(false);
        if (intent.y > plate.y + plate.h) under.add(on);
      }
    }
    // What he means to do stood under his plate on some of them, which is where it lay so.
    expect(under.size).toBeGreaterThan(0);
  });

  it("is in the pictures fetched while his first half is fought", () => {
    expect(nextPictures(client.engine.observe(start))).toContain(figureUrl(ART.foe("devil_aboard"), "idle"));
  });

  it("is outlined inside his painting, for every foe whose row has one", () => {
    const becoming = FIGHT_KEYS.flatMap((k) => game.content.cases[fight(k)]!.enemies.map((e) => foeDataOf(game, e.enemy)?.then?.foe)).filter((k) => k !== undefined);
    expect(becoming).toContain("devil_aboard");
    for (const kind of new Set(becoming)) {
      const hat = hatOf(ART.foe(String(kind)));
      if (hat === null) continue;
      const [l, t, r, b] = hat.box;
      const { w, h } = SIZES[`char.${String(kind)}.idle`]!;
      expect([l >= 0, t >= 0, r <= w, b <= h]).toEqual([true, true, true, true]);
      expect(hat.cut.filter(([x, y]) => x! < l || x! > r || y! < t || y! > b)).toEqual([]);
    }
  });
});
