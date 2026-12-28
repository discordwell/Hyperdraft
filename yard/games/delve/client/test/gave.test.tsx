// What she gets and pays, as the page has it (KEPT.md B19, B20, R6, R11, R15): at an event, after a fight, at the trader's, at a
// forge and overnight, each thing once and with what it is.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { rngKeys } from "../../../../packages/core/src/index.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { EVENTS, betOf } from "../../content/events.ts";
import { game } from "../../content/index.ts";
import { KIT_DOES, pieceOf } from "../../content/kit.ts";
import { freeOf } from "../../mechanics/course/forge.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { COURSE } from "../../mechanics/types.ts";
import { DIG_ON_KEY } from "../digon.tsx";
import { engine } from "../engine.tsx";
import type { Gave } from "../event.ts";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { FRAME, KEY } from "../shape.tsx";
import { nightsAt } from "../bunk.tsx";
import { forgeOffers, oreGains } from "../views.tsx";
import { payOf } from "../won.tsx";
import { goodsOf } from "./control-of.ts";
import { FORMS, boxOf, frame, frames, html, pageOf, storeAt, words } from "./drawn.tsx";
import type { Form } from "./drawn.tsx";
import { choiceKey, eventAt } from "./event-at.ts";
import { lastWork, walked } from "./walked.ts";

const press = (store: Store<Shape>, key: string): void => {
  expect(store.press(key as ActionKey), key).toBeNull();
  store.settleNow();
};
const runOf = (store: Store<Shape>) => store.obs()!.inner.run;
/** The same run with gold, and with what `run` changes of it. */
const having = (s: DelveState, run: Partial<DelveState["inner"]["run"]>): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, ...run } } });
const oreIn = (o: DelveObs) => Object.values(o.ore).reduce((n, x) => n + x, 0);
const freeIn = (s: DelveState) => freeOf(s.inner.run.mech?.[COURSE] ?? null);

describe("an event's page shows what the choice taken gave", () => {
  const CHOICES = EVENTS.filter((e) => e.dig === undefined).flatMap((e) => e.choices.map((c, i) => ({ e, c, i, ways: betOf(c)?.length ?? 1 })));

  it("every choice of every event, each way it may fall, as the run holds it after", () => {
    const seen = new Set<Gave["k"]>();
    for (const { e, c, i, ways } of CHOICES) {
      const fell = new Set<string>();
      for (let seed = 1; seed <= 40 && fell.size < ways; seed++) {
        const s = eventAt(e.id, { act: e.acts[0]!, gold: 300, hp: 20, seed });
        const before = engine.observe(s);
        expect(before.event?.id).toBe(e.id);
        expect(before.event?.gave, "nothing is given before a choice").toEqual([]);
        const key = choiceKey(before, i);
        if (key === undefined) throw new Error(`${e.id}: ${c.label} cannot be taken`);
        const r = engine.step(s, key);
        if (!r.ok) throw new Error(`${e.id}: ${c.label}`);
        const after = engine.observe(r.state);
        // Walk on leaves the page.
        if (after.event === undefined) {
          fell.add("on");
          continue;
        }
        const way = JSON.stringify([after.event.said, after.event.gave.map((g) => g.k), after.inner.run.hp]);
        if (fell.has(way)) continue;
        fell.add(way);
        const paid = (k: "gold" | "ore") => c.pays.reduce((n, x) => n + (x.k === k ? -x.n : 0), 0);
        const had = before.inner.run;
        const has = after.inner.run;
        const want: Gave[] = [
          ...has.relics.filter((x) => had.relics.every((y) => y.relic !== x.relic)).map((x): Gave => ({ k: "keepsake", relic: x.relic })),
          ...has.deck.filter((x) => had.deck.every((y) => y.uid !== x.uid)).map((x): Gave => ({ k: "card", uid: x.uid as unknown as number })),
          ...[["gold", has.gold - had.gold + paid("gold")], ["raise", freeIn(r.state) - freeIn(s)]].flatMap(([k, n]) => ((n as number) > 0 ? [{ k, n } as Gave] : [])),
        ];
        expect(after.event.gave.filter((g) => g.k !== "ore"), `${e.id}: ${c.label}`).toEqual(want);
        expect(after.event.gave.reduce((n, g) => n + (g.k === "ore" ? g.n : 0), 0)).toBe(Math.max(0, oreIn(after) - oreIn(before) + paid("ore")));
        const healed = has.hp - had.hp;
        if (healed > 0) seen.add("hp");
        for (const g of want) seen.add(g.k);
        for (const form of FORMS) {
          const store = storeAt(s), at = `${e.id}: ${c.label}, ${form}`;
          press(store, key);
          const page = pageOf(store, form);
          expect(page.includes("data-gave="), at).toBe(want.length > 0 || healed > 0);
          // 2026-12-23, as asked for fewer words: what came of it is said only where the page has nothing to show.
          expect(page.includes("data-event-said"), at).toBe(want.length === 0 && healed <= 0);
          if (healed > 0) expect(page, at).toContain(`You got back ${healed} health.`);
          for (const g of want) {
            if (g.k === "keepsake") {
              const relic = has.relics.find((x) => x.relic === g.relic)!;
              const row = page.slice(page.indexOf(`data-gave-relic="${g.relic}"`));
              expect(row, at).toContain(`data-art="relic/${g.relic}"`);
              expect(words(row), at).toContain(relic.name);
              expect(words(row), at).toContain(relic.text.replace(/[*_[\]{}]/g, "").split(" ").slice(0, 3).join(" "));
            } else if (g.k === "card") expect(page, at).toMatch(new RegExp(`data-card-uid="${g.uid}" data-card-zone="gave"`));
            else expect(page.slice(page.indexOf(`data-gave-much="${g.k}"`)), at).toContain(`+${"n" in g ? g.n : 0}`);
          }
        }
      }
      expect(fell.size, `${e.id}: ${c.label}, the ways it fell`).toBe(ways);
    }
    expect([...seen].sort()).toEqual(["card", "gold", "hp", "keepsake", "raise"]);
  });
});

describe("what a won fight gives", () => {
  // 2026-12-12 to 12-24: a sum was told twice, the ore dug and the ore paid stood as two, a keeper's thing was counted and not
  // named, and after the Great Tor health went from 41 to 62 with only a screen reader's line to say so.
  it("comes in once, each sum what the run then has more, a keeper's thing by its name, and an act's end by the health it gives back", () => {
    const seen = { gold: 0, ore: 0, health: 0, kit: 0, act: 0 };
    const kits = Object.values(game.content.cases).filter((c) => JSON.stringify(c).includes("setFlag")).map((c) => `encounter-${c.id}`);
    // A fight set up by itself ends no act: those of the first two acts' bosses are a run's.
    const ends = [...walked(1)].flatMap(({ s, key }) => (key === null && s.inner.run.act < 3 && s.inner.screen.screen === "encounter" && game.content.cases[s.inner.screen.enc.caseId]!.tier === "boss" ? [{ id: `the end of act ${s.inner.run.act}`, s }] : []));
    for (const { id, s } of [...ends, ...frames()].filter((f, i) => ends.includes(f) || f.id.startsWith("encounter-") && (i % 10 === 0 || kits.includes(f.id) || (f.s.inner.screen.screen === "encounter" && game.content.cases[f.s.inner.screen.enc.caseId]!.tier === "boss")))) {
      const from = having(lastWork(s, true), { hp: 30, maxHp: 70 }), store = storeAt(from), was = { run: runOf(store), ore: oreIn(store.obs()!) }, hp = from.inner.run.hp;
      press(store, KEY.work);
      for (let i = 0; i < 4; i++) {
        const relic = store.obs()!.legal.find((l) => l.key.startsWith("takeRelic"));
        if (i === 0) {
          const { model } = store.getSnapshot(), o = store.obs()!;
          if (o.inner.screen.view !== "reward") break;
          const gold = o.inner.run.gold - was.run.gold, sums = new Map<string, number>();
          for (const p of payOf(model.gained ?? null, o.paid, 0)) sums.set(p.to.split(":")[0]!, (sums.get(p.to.split(":")[0]!) ?? 0) + p.n);
          expect([sums.get("gold") ?? 0, sums.get("ore") ?? 0], `${id}: what flies in`).toEqual([gold, oreIn(o) - was.ore]);
          for (const form of FORMS) {
            const page = pageOf(store, form);
            expect([...page.matchAll(/data-won-gold="(\d+)"/g)].map((m) => Number(m[1])), `${id}, ${form}: gold`).toEqual(gold > 0 ? [gold] : []);
            if (o.inner.run.hp > hp) expect(words(page) + page, `${id}, ${form}: health`).toContain(`${o.inner.run.hp - hp}`);
            if (o.kit != null) expect(page, `${id}, ${form}`).toContain(html(KIT_DOES[pieceOf(o.kit)!][o.king?.way ?? "men"]));
          }
          if (gold > 0) seen.gold++;
          if (oreIn(o) > was.ore) seen.ore++;
          if (o.inner.run.hp > hp) seen.health++;
          if (o.kit != null) seen.kit++;
        }
        if (relic === undefined) break;
        press(store, relic.key);
      }
      const o = store.obs()!;
      if (o.next == null || o.inner.screen.view !== "reward") continue;
      const heal = o.next.heal ?? 0;
      if (heal > 0) seen.act++;
      for (const form of FORMS) expect([...pageOf(store, form).matchAll(/data-act-heal="(\d+)"/g)].map((m) => Number(m[1])), `${id}, ${form}`).toEqual(heal > 0 ? [heal] : []);
      press(store, o.legal.find((l) => l.key.startsWith("skipCard"))!.key);
      expect(runOf(store).hp - o.inner.run.hp, `${id}: the act's end`).toBe(heal);
    }
    expect(Object.entries(seen).filter(([, n]) => n === 0), JSON.stringify(seen)).toEqual([]);
  });

  // Regression (a first-time player, 2026-12-23): he took his card, and to dig on was gone with the page. Nothing had said so.
  // Regression (a player on a phone, 2026-12-28): 9 ore dug, 1 more, and the page said "+16": the 6 the fight had paid stood nowhere but in the words of the mark.
  it("tells what the fight paid apart from what was dug, in one mark that comes to the sum", () => {
    const store = storeAt(null) as unknown as Store<GameShape>;
    const says = (n: number, paid: number, narrow: boolean): string[] => words(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(BoxContext.Provider, { value: boxOf("phone") }, oreGains([{ metal: 4, n, paid }], "16px", narrow))))).match(/\+\d+/g) ?? [];
    for (const narrow of [false, true]) expect([says(16, 6, narrow), says(16, 0, narrow), says(6, 6, narrow)]).toEqual([["+10", "+6"], ["+16"], ["+6"]]);
  });

  it("says at Skip that it leaves the seam, exactly where to skip then does and there is more to dig", () => {
    const s = frame("reward"), { screen } = s.inner, then = (q: DelveState, key: string): DelveState => {
      const r = engine.step(q, key as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    };
    if (screen.screen !== "reward") throw new Error("no reward");
    // To be taken, dug out, and with keepsakes that follow the card, as after a hard fight.
    const out = [1, 2, 3].reduce((q) => then(q, DIG_ON_KEY), s), more: DelveState = { ...s, inner: { ...s.inner, screen: { ...screen, later: [{ choice: "prizeRelic", key: rngKeys.prize(1, "x", "relics"), count: 2 }] } } };
    const says = [s, out, more].map((q) => {
      const left = (x: DelveState): number => engine.observe(x).face?.left ?? 0, leaves = left(q) > 0 && left(then(q, engine.observe(q).legal.find((l) => l.key.startsWith("skipCard"))!.key)) === 0;
      for (const form of FORMS) expect(pageOf(storeAt(q), form).includes(html("You leave the seam, so you can't dig on.")), `${left(q)} more to dig, ${form}`).toBe(leaves);
      return leaves;
    });
    expect(says).toEqual([true, false, false]);
  });
});

// LN28, LN538, LN539, LN541, BRIEF 5.103.
describe("the trader", () => {
  const at = having(frame(FRAME.trader), { gold: 999 });
  const typed = (o: DelveObs, t: string) => o.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === t ? [{ key: l.key, a: l.action.action as unknown as { readonly card?: unknown; readonly relic?: string; readonly give?: number } }] : []));

  it("has four cards for one of hers, two of her own and three keepsakes, and what is bought or traded is gone from the shelf at the price it said", () => {
    const store = storeAt(at), o0 = store.obs()!, fence = o0.inner.screen.view === "fence" ? o0.inner.screen : null;
    const empty = (form: Form): number => pageOf(store, form).split(' data-empty=""').length - 1;
    let sold = 0;
    expect([fence!.cards.length, fence!.secondShelf!.length, fence!.relics.length]).toEqual([4, 2, 3]);
    for (const [t, n] of [["buyRelic", 3], ["buyCard", 2]] as const) for (let i = 0; i < n; i++) {
      const o = store.obs()!, sale = typed(o, t)[0]!, was = o.inner.run, price = [...fence!.secondShelf!.map((c) => [c.card.card, c.price] as const), ...fence!.relics.map((r) => [r.relic, r.price] as const)].find(([id]) => id === (sale.a.relic ?? sale.a.card))![1];
      for (const form of FORMS) expect(pageOf(store, form), `${sale.key}, ${form}`).toContain(goodsOf(sale.key));
      press(store, sale.key);
      const is = runOf(store);
      expect([was.gold - is.gold, is.relics.length + is.deck.length], sale.key).toEqual([price, was.relics.length + was.deck.length + 1]);
      expect(typed(store.obs()!, t).some((x) => x.key === sale.key), sale.key).toBe(false);
      // 2026-12-12: it stood there still, faded as one the gold did not reach.
      expect(FORMS.map(empty), sale.key).toEqual(FORMS.map(() => sold + 1));
      sold++;
      for (const form of FORMS) expect(pageOf(store, form), `${sale.key}, ${form}`).not.toContain(goodsOf(sale.key));
    }
  });

  it("gives for a card of hers the one she took it for, and the page says whose place is empty", () => {
    let trades = 0;
    for (const { key } of typed(engine.observe(at), "tradeCard").filter((_, i) => i % 5 === 0)) {
      const store = storeAt(at), was = runOf(store);
      press(store, key);
      const is = runOf(store), gone = was.deck.filter((c) => is.deck.every((x) => x.uid !== c.uid)), come = is.deck.filter((c) => was.deck.every((x) => x.uid !== c.uid));
      expect([gone.length, come.length], key).toEqual([1, 1]);
      const rarity = (c: { readonly card: string }) => game.content.cards[c.card as keyof typeof game.content.cards]!.rarity;
      // A starting card pays for a common, with gold beside it.
      expect(rarity(gone[0]!) === rarity(come[0]!) || (rarity(gone[0]!) === "starter" && was.gold > is.gold), key).toBe(true);
      for (const says of ['data-stock="sold"', ' data-empty=""']) expect(pageOf(store), key).toContain(says);
      trades++;
    }
    expect(trades).toBeGreaterThan(1);
  });
});

// Regression (a fresh player, 2026-12-22): one of three Picks raised made a new tile, every tile after it moved one place, and
// the next press raised Deep Drill where Step Up had stood. 2026-12-24: two of one card were not told apart. A player, 2026-12-28:
// one Brace raised stood there twice, as raised and as its next raise, and looked like two; with a Clay Mould, all its copies did.
it("no tile of the forge moves under the hand as cards are raised, on the map's page, on the reward's and on a phone", () => {
  const rich = (name: string): DelveState => {
    const s = frame(name), { run } = s.inner, pick = Object.values(run.deck).find((c) => c.card === kindId("pick"))!, course = run.mech![COURSE] as object;
    return having(s, { act: 2, deck: { ...run.deck, ...Object.fromEntries([901, 902].map((uid) => [uid, { ...pick, uid }])) } as never, mech: { ...run.mech, [COURSE]: { ...course, ore: { 2: 99, 3: 99 } } } as never });
  };
  for (const [name, form, mould] of [["run", "desk", false], ["reward-raised", "desk", false], ["run", "phone", false], ["run", "desk", true], ["reward-raised", "phone", true]] as const) {
    const s = rich(name), store = storeAt(mould ? having(s, { relics: [...s.inner.run.relics, "delve_mould" as never] }) : s);
    /** The forge's row as its page draws it: each place by its card and level, or by the card raised out of it. */
    const row = () => {
      const page = pageOf(store, form), forge = page.slice(page.indexOf('data-region="forge"'));
      return [...forge.matchAll(/data-(?:(?:action-key|goods)="[^"]*raise:|raise-short="|raised=")(\d+)"/g)].map((m) => {
        const c = runOf(store).deck.find((x) => String(x.uid) === m[1])!;
        return m[0].startsWith("data-raised") ? `raised ${m[1]}` : `${c.card}@${c.tier}`;
      });
    };
    const first = row();
    expect(new Set(first).size, `${name}, ${form}: a place for each card and level`).toBe(first.length);
    for (const want of mould ? (["pick", "brace", "wall"] as const) : (["pick", "brace", "pick", "wall"] as const)) {
      const before = row(), o = store.obs()!, f = forgeOffers(o, o.legal).find((x) => x.card?.card === kindId(want) && x.card.tier === 1)!;
      press(store, f.key);
      // The next raise of the card stands in its place, unless it has one already for a copy of it.
      const next = `${kindId(want)}@2`, now = row(), names = now.filter((x) => !x.startsWith("raised"));
      expect(now.slice(0, before.length), `${name}, ${form}, ${want} raised`).toEqual(before.with(before.indexOf(`${kindId(want)}@1`), before.includes(next) ? `raised ${f.card!.uid}` : next));
      expect(new Set(names).size, `${name}, ${form}, ${want} raised: ${now.join(", ")}`).toBe(names.length);
    }
  }
});

it("a night's page says what it went on: the card at its new level, or out of the deck", () => {
  for (const work of ["sit", "burn"] as const) for (const form of FORMS) {
    const store = storeAt(frame("rest")), pick = nightsAt(store.obs())!.cards[work][0]!;
    press(store, pick.key);
    expect(runOf(store).deck.find((c) => c.uid === pick.card.uid)?.tier, work).toBe(work === "sit" ? pick.card.tier + 1 : undefined);
    const done = pageOf(store, form).split(`data-night-done="${work}"`)[1];
    expect(done, `${work}, ${form}`).toBeDefined();
    expect(done!.slice(0, 4000), `${work}, ${form}`).toContain(html(pick.card.name));
  }
});
