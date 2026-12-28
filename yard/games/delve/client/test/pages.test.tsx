// What holds on every page of the game, at a desk and on a phone: each page of the scripted run (facts.tsx `script`: every
// kind of page, and the first page of every fight) is drawn once in each form, and every test reads those.
// And the act's map (KEPT.md R5, R7, R9, R10): the run's own, with what waits and what it pays ahead, and the one page that
// opens a fight.

import type { ComponentType, ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, createLog, ensureMap, goldBounds } from "../../../../packages/core/src/index.ts";
import type { GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { SETTINGS_DRAWER, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { Drawer } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { shellAskFile } from "../../../../packages/wiki/src/ask.ts";
import { compileTerms, findTerms } from "../../../../packages/wiki/src/registry.ts";
import { TARGETS } from "../../../../harness/targets.ts";
import { KING_COMES } from "../../content/act3/ways.ts";
import { EVENTS } from "../../content/events.ts";
import { game } from "../../content/index.ts";
import MANIFEST from "../../game.json" with { type: "json" };
import { NOISE } from "../../mechanics/types.ts";
import { terms } from "../../wiki/terms.ts";
import { engine } from "../engine.tsx";
import { facts } from "../facts.tsx";
import client from "../index.tsx";
import { openNight } from "../bunk.tsx";
import { drawPileOf } from "../deck.tsx";
import { mapOver } from "../map-over.tsx";
import type { DelveObs, DelveState, NightWork, Shape } from "../shape.tsx";
import { DRAWER, FRAME, KEY, VALUE, foeFigure } from "../shape.tsx";
import { WHY, stallOf } from "../stall.tsx";
import { courseOf, encounterOf } from "../table.tsx";
import { runParts } from "../views.tsx";
import { controlAt } from "./control-of.ts";
import type { El, Form } from "./drawn.tsx";
import { FORMS, around, boxOf, draw, html, frame, pageOf, readOf, storeAt, valuesOf, words, wrongOn } from "./drawn.tsx";
import { eventAt } from "./event-at.ts";
import { script } from "./scripted.ts";
import { walked } from "./walked.ts";

/** A button without the lines that read a tapped word first (named.tsx `readsFirst`) and what a card's own words say. */
function pressing(button: string): string {
  const line = /<(span|div)\b[^>]* data-(?:reads-first|worded)=/.exec(button);
  if (line === null) return button;
  let depth = 0;
  for (const m of button.slice(line.index).matchAll(new RegExp(`<${line[1]}\\b|</${line[1]}>`, "g"))) if ((depth += m[0].startsWith("</") ? -1 : 1) === 0) return pressing(button.slice(0, line.index) + button.slice(line.index + m.index + m[0].length));
  throw new Error("an unclosed line");
}

type Drawn = { readonly id: string; readonly form: Form; readonly store: Store<Shape>; readonly s: DelveState | null; readonly o: DelveObs | null; readonly page: string; readonly els: readonly El[] };
const all: Drawn[] = [];
/** Every page, or those of a run. */
const inRun = (): readonly (Drawn & { readonly s: DelveState; readonly o: DelveObs })[] => all.filter((d): d is Drawn & { readonly s: DelveState; readonly o: DelveObs } => d.o !== null);

/** The page a store is on, with the drawer or the panel that lies over it. */
function drawnBy(store: Store<Shape>, form: Form): string {
  const box = boxOf(form), { shell, model } = store.getSnapshot(), send = sendOf(store as unknown as Store<GameShape>);
  const over = shell.screen === "game" && model !== null ? client.views.over(model) : null, name = shell.drawer;
  const D = name === null || name === SETTINGS_DRAWER ? undefined : client.views.drawers[name];
  const layers: ReactNode[] = [
    createElement(Page, { key: "page", box }),
    over === null ? null : createElement(over.view, { key: "over", box, model: model!, send }),
    name === SETTINGS_DRAWER ? createElement(client.views.settings!, { key: "drawer", box, model: model!, send }) : D === undefined ? null : createElement(Drawer, { key: "drawer", title: name!, kind: name!, children: createElement(D, { box, model: model!, send }) } as never),
  ];
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, ...layers)));
}

beforeAll(() => {
  for (const f of script(null).frames) {
    const s = f.save as DelveState | null, store = storeAt(s), tag = (k: string): string | undefined => f.tags.find((t) => t.startsWith(`${k}:`))?.slice(k.length + 1);
    if (s === null) store.toTitle();
    if (tag("page") === "newRun") store.openNewRun();
    if (tag("drawer") !== undefined) store.openDrawer(tag("drawer")!);
    if (tag("names") === "on") store.setSettings({ labels: true });
    client.frames.place(f.tags, (i) => store.send(i));
    store.settleNow();
    for (const form of FORMS) {
      setInputKind(form === "desk" ? "mouse" : "touch");
      const page = drawnBy(store, form);
      all.push({ id: f.id, form, store, s, o: s === null ? null : store.obs(), page, els: readOf(page).els });
    }
  }
  setInputKind("mouse");
}, 300_000);

describe("on every page", () => {
  // LN158, LN162 (2026-12-12): Work had no hint, and no check read it.
  it("every control has a hint with words, or says all of itself in a list", () => {
    const control = (e: El): boolean => e.tag === "button" || "data-control" in e.attrs || (e.tag === "a" && "href" in e.attrs) || "data-move-on" in e.attrs || e.attrs["role"] === "button" || ["input", "select", "textarea", "summary"].includes(e.tag);
    const tipped = (e: El): boolean => (e.attrs["data-tip"] ?? "").trim() !== "" || ("data-listed" in e.attrs && (e.attrs["aria-label"] ?? "").trim() !== "");
    /** It, one round it, or the one thing that fills it. */
    const hinted = (e: El): boolean => {
      if (around(e).some(tipped)) return true;
      for (let x: El | undefined = e; x !== undefined; x = x.kids.length === 1 ? x.kids[0] : undefined) if (tipped(x)) return true;
      return false;
    };
    const bare = all.flatMap((d) => d.els.filter((e) => control(e) && !hinted(e)).map((e) => `${d.id}, ${d.form}: ${e.attrs["data-control"] ?? e.attrs[ATTR.actionKey] ?? e.attrs["aria-label"] ?? e.tag}`));
    expect(bare).toEqual([]);
    expect(all.filter((d) => d.els.some(control)).length).toBe(all.length);
  });

  // LN469, LN480, LN491; 2026-12-12: a way on, a forge offer and an event's choice each had no control on some page.
  it("every legal action has its control, and no page has the control of an action that is not legal", () => {
    const wrong: string[] = [];
    /** A night's work is chosen first: its list has one tile for the copies of a card. */
    const nights = new Map<string, string>();
    const byNight = (s: DelveState, form: Form, key: string): boolean => {
      const [, work, uid] = /^mech:course:(sit|burn):(\d+)$/.exec(key) ?? [], { deck } = s.inner.run;
      if (work === undefined) return false;
      const at = `${work} ${form} ${JSON.stringify(deck)}`, store = nights.has(at) ? null : storeAt(s), card = deck[Number(uid) as never]!;
      store?.send({ kind: "local", msg: openNight(work as NightWork) });
      if (store !== null) nights.set(at, pageOf(store, form));
      return Object.entries(deck).some(([u, c]) => c.card === card.card && c.tier === card.tier && nights.get(at)!.includes(`data-control="pick-out:${u}"`));
    };
    for (const { id, form, store, page, els, s } of inRun()) {
      const { legal } = store.getSnapshot(), keys = new Set(legal.map((l) => l.key));
      /** A card is laid, moved, traded and given to the crusher by the card itself, which is taken up first. */
      const byCard = (a: (typeof legal)[number]["action"]): boolean =>
        a.t === "lay" || a.t === "move" ? page.includes(`data-hand-card="${a.card}"`) || controlAt(page, KEY.lift(a.card)) >= 0
          : a.t === "inner" && (a.action.t === "tradeCard" || a.action.t === "removeCard") && new RegExp(`data-pack-card="(?:[^"]* )?${a.action.t === "tradeCard" ? a.action.give : a.action.card}[ "]`).test(page) && (a.action.t === "removeCard" || page.includes(`data-trade="${a.action.card}"`));
      for (const l of legal) if (controlAt(page, l.key) < 0 && !byCard(l.action) && !byNight(s, form, l.key)) wrong.push(`${id}, ${form}: no control for ${l.key}`);
      for (const e of els) for (const at of [ATTR.actionKey, ATTR.goods]) if (e.attrs[at] !== undefined && !keys.has(e.attrs[at]!.replaceAll("&#x27;", "'").replaceAll("&amp;", "&") as never)) wrong.push(`${id}, ${form}: ${e.attrs[at]} is not legal`);
    }
    expect(wrong.slice(0, 30), `${wrong.length} wrong`).toEqual([]);
  });

  // LN294, 2026-12-12: two pages of a run did not show the gold, and one showed the ore of the page before.
  // 2026-12-09 to 12-20, LN445: the seam's ore, a wall's health and a foe's next blow each said another number than the fight's.
  it("her health, her gold and her ore are the run's, and every number of a fight is the fight's", () => {
    const wrong = inRun().flatMap(({ id, form, page, o }) => wrongOn(page, o).map((w) => `${id}, ${form}: ${w}`)), drawn = new Set(inRun().flatMap(({ page }) => [...page.matchAll(/data-value-of="(?:[^".]*\.)?([a-zA-Z-]+)/g)].map((m) => m[1]!)));
    expect(wrong).toEqual([]);
    expect(["hp", "maxHp", "gold", "ore", "seam", "wall", "after-hp"].filter((field) => !drawn.has(field)), `drawn: ${[...drawn]}`).toEqual([]);
    let dug = 0;
    for (const { id, form, page, o, store } of inRun()) {
      const { run, screen } = o.inner, won = facts.truth(o)[VALUE.dug] ?? 0;
      if (screen.view === "over" || store.getSnapshot().shell.screen !== "game") continue;
      if (won > 0 && ++dug) expect(valuesOf(page, VALUE.dug), `${id}, ${form}: the ore dug in this fight`).toContain(`${won}`);
      expect(page, `${id}, ${form}`).toContain(`Wren: health ${run.hp} of ${run.maxHp}`);
      expect(valuesOf(page, VALUE.gold), `${id}, ${form}: gold`).toContain(`${run.gold}`);
    }
    expect(dug, "pages with ore dug in their fight").toBeGreaterThan(1);
  });

  // As asked, 2026-12-24: "cards should show if they have an upgrade or not. Little + next to the card title!"
  it("a raised card's pluses stand behind its name, one for each raise, and on no other card", () => {
    const starts = game.content.tuning.starterTier ?? 0;
    let raised = 0, bare = 0;
    for (const { id, form, page } of all) for (const part of page.split(/(?=<[a-z]+ [^>]*data-tier=")/).slice(1)) {
      const own = /^[^>]*data-card-kind="junk"/.test(part) ? 0 : Math.max(0, Number(/data-tier="(\d+)"/.exec(part)![1]) - starts);
      own > 0 ? raised++ : bare++;
      expect(/data-plus="true"[^>]*>([^<]*)</.exec(part)?.[1] ?? "", `${id}, ${form}: ${part.slice(0, 120)}`).toBe("+".repeat(own));
    }
    expect([raised > 5, bare > 100]).toEqual([true, true]);
  });
});

describe("a control that refuses", () => {
  // 2026-12-12 and 12-19, LN443: a block or a choice was dead with no word of it, or with a word that was not true: "Nothing
  // is left to find." of a gamble she had not the health for.
  it("says why, truly: every block that does not take a card, and every choice of an event she cannot take", () => {
    const wrong: string[] = [], whole = (why: string): boolean => /^[A-Z].*[.!?]$/.test(why) && why !== "That card can't go there.";
    let blocks = 0, choices = 0;
    for (const { id, o } of inRun().filter((d) => d.form === "desk")) for (const spots of Object.values(o.turn?.spots ?? {})) for (const at of spots) if ("why" in at && ++blocks && !whole(at.why)) wrong.push(`${id}: ${at.why}`);
    const every = Object.values(game.content.relics).filter((r) => ["common", "uncommon", "rare"].includes(r.rarity)).map((r) => r.id);
    for (const e of EVENTS.filter((x) => x.dig === undefined)) for (const [hp, gold, held] of [[8, 300, false], [3, 0, false], [60, 20, true]] as const) {
      const s = eventAt(e.id, { act: e.acts[0]!, hp, gold }), { event } = engine.observe({ ...s, inner: { ...s.inner, run: { ...s.inner.run, ...(held ? { relics: every } : {}) } } });
      event?.choices.forEach((v, i) => {
        if (v.short === null) return;
        choices++;
        const { pays, gets } = e.choices[i]!, all: readonly { readonly k: string; readonly n?: number }[] = [...pays, ...("bet" in gets ? gets.bet.flatMap((b) => b.gets) : gets)];
        const true_ = v.short === `You have ${gold} gold.` ? pays.some((x) => x.k === "gold" && gold < -x.n)
          : /health/.test(v.short) ? all.some((x) => x.k === "hp" && hp <= -x.n!)
          : v.short === "Every card you have is one you started with." ? pays.some((x) => x.k === "picked")
          : v.short === "Nothing is left to find." && held && all.some((x) => x.k === "keepsake");
        if (!whole(v.short) || !true_) wrong.push(`${e.id} "${e.choices[i]!.label}" at ${hp} health, ${gold} gold: ${v.short}`);
      });
    }
    expect(wrong).toEqual([]);
    expect([blocks > 20, choices > 2]).toEqual([true, true]);
  });

  // A player, 2026-12-22: with only Rubble in the hand all was grey at the stall, and it went back without a word.
  // Regression (a player on a phone, 2026-12-28): of the blue corner with a diamond on a card offered no word stood anywhere.
  it("says of a card offered with the corner of a rare one how rare it is", () => {
    const base = frame("reward"), seen = { reward: 0, stall: 0 }, marks: readonly string[] = ["uncommon", "rare"], rares = Object.values(game.content.cards).filter((c) => marks.includes(c.rarity));
    const offers = [0, 40].map((k) => ({ ...base, inner: { ...base.inner, screen: { screen: "reward", queue: [{ choice: "card", options: rares.slice(k, k + 3).map((c) => ({ card: c.id, upgraded: false, tier: 0 })) }], later: [], followUps: [], bossClosed: false } } }) as unknown as DelveState);
    for (const form of FORMS) for (const [at, s] of [["stall", frame(FRAME.trader)], ...offers.map((o) => ["reward", o])] as ["stall" | "reward", DelveState][]) for (const e of readOf(draw(s, form)).els) {
      const mark = e.attrs["data-rarity-mark"], button = around(e).find((x) => x.tag === "button" && "data-tip-line" in x.attrs);
      if (mark === undefined || !marks.includes(mark) || button === undefined) continue;
      seen[at]++;
      expect(button.attrs["data-tip-line"]!.toLowerCase(), `${at}, ${form}`).toMatch(new RegExp(`\\b${mark}\\b`));
    }
    expect([seen.reward > 3, seen.stall > 1]).toEqual([true, true]);
  });

  it("says at the stall why a card trades for none of hers, and why none of the pack's pays for one of hers", () => {
    const base = frame(FRAME.trader), rubble = Object.values(game.content.cards).find((c) => c.type === "junk")!.id, said = new Set<string>();
    for (const [gold, deck] of [[0, Object.values(base.inner.run.deck)], [500, Object.values(base.inner.run.deck).slice(0, 2)]] as const) {
      const cards = [...deck, { ...deck[0]!, card: rubble }].map((c, i) => [i + 1, { ...c, uid: i + 1 }] as const), s = { ...base, inner: { ...base.inner, run: { ...base.inner.run, gold, deck: Object.fromEntries(cards) } } } as unknown as DelveState;
      const o = engine.observe(s), stall = stallOf(o, o.legal)!, trades = (uid: number, card: string): boolean => stall.trade(uid, card) !== null;
      const why = new Map<string, { readonly mine: number | null; readonly hers: string | null }>();
      for (const c of stall.pack) if (!stall.first.some((x) => trades(c.uid, x.slot.card.card))) {
        const w = c.worth, there = w !== null && stall.first.some((x) => !x.slot.sold && x.slot.card.rarity === w.rarity);
        why.set(w === null ? WHY.nothing(c.card.name) : there ? WHY.takes(w.gold, gold) : WHY.noWare(w.rarity), { mine: c.uid, hers: null });
      }
      for (const { slot } of stall.first) if (!slot.sold && !stall.pack.some((c) => trades(c.uid, slot.card.card))) {
        const short = stall.pack.find((c) => c.worth?.rarity === slot.card.rarity && c.worth.gold > gold);
        why.set(short === undefined ? WHY.noCard(slot.card.rarity) : WHY.starting(short.worth!.gold, gold), { mine: null, hers: slot.card.card });
      }
      for (const [line, pick] of why) for (const form of FORMS) {
        const store = storeAt(s);
        store.send({ kind: "local", msg: { t: "picked", pick } });
        expect(pageOf(store, form), `${gold} gold, ${JSON.stringify(pick)}, ${form}`).toContain(`>${html(line)}<`);
        said.add(line.replace(/\d+/g, "n"));
      }
    }
    expect(said.size, [...said].join(" ")).toBeGreaterThan(3);
  });

  // Regression (a player by hand, 2026-12-27): the wolf beside "Dig on" was a part of its button, and pressed to learn who he was he dug.
  it("holds no figure with words of its own: whoever the digs feed stands beside their button, and says who he is", () => {
    const fed = all.flatMap((d) => d.els.filter((e) => "data-waits-for" in e.attrs).map((e) => ({ d, e })));
    expect(new Set(fed.map((x) => x.d.form)).size).toBe(2);
    for (const { d, e } of fed) {
      expect(around(e.parent).some((x) => x.tag === "button"), `${d.id}, ${d.form}: he stands in a button`).toBe(false);
      expect([e.attrs["data-tip"] ?? "", e.attrs["aria-label"] ?? ""].every((x) => x !== ""), `${d.id}, ${d.form}: he says nothing`).toBe(true);
    }
  });

  // Regression (a reader, 2026-12-28): both lay beaten, and the choice after them still had the boss, the second beast and its health beside it.
  it("shows who waits with the act's boss on the pages before him, and no longer once he is beaten", () => {
    const waits = (id: string, form: Form): boolean => {
      const s = frame(id), { run } = s.inner, [kind] = Object.keys(game.content.enemies);
      return draw({ ...s, inner: { ...s.inner, run: { ...run, mech: { ...run.mech, [NOISE]: { act: run.act, count: 0, waits: { kind: kind!, level: 1 } } } } } }, form).search(/ data-waits-(?:ahead|for)="/) >= 0;
    };
    for (const form of FORMS) expect([FRAME.rewardWaits, FRAME.rewardActEnd].map((id) => waits(id, form)), form).toEqual([true, false]);
  });

  // Regression (a first-time player, 2026-12-23): a card already raised was not in the night's list, and nothing said why.
  it("has every card of the deck on the night's list, each that cannot be raised with why and no control", () => {
    const base = frame(FRAME.rest), [high, highest, junk] = Object.keys(base.inner.run.deck) as [string, string, string];
    const deck = Object.fromEntries(Object.entries(base.inner.run.deck).map(([uid, c]) => [uid, { ...c, ...(uid === high ? { tier: 3 } : uid === highest ? { tier: 4 } : uid === junk ? { card: Object.values(game.content.cards).find((x) => x.type === "junk")!.id } : {}) }]));
    const store = storeAt({ ...base, inner: { ...base.inner, run: { ...base.inner.run, act: 2, deck } } } as DelveState);
    store.send({ kind: "local", msg: openNight("sit") });
    for (const form of FORMS) {
      const page = pageOf(store, form), kept = new Map(page.split('data-night-kept="').slice(1).map((x) => [x.split('"')[0]!, words(`<${x}`)])), listed = [...page.matchAll(/data-night-(?:card|kept)="(\d+)"/g)].map((m) => deck[m[1]!]!);
      expect(Object.values(deck).filter((c) => !listed.some((x) => x.card === c.card && x.tier === c.tier)), form).toEqual([]);
      for (const [uid, why] of [[high, "No higher in this act"], [highest, "As high as it goes"], [junk, "The forge can't raise it"]] as const) {
        expect(kept.get(uid), `${form}: ${why}`).toContain(why);
        expect(controlAt(page, `pick-out:${uid}` as never), form).toBe(-1);
      }
    }
  });

  // Regression (a player by hand, 2026-12-27): the night's list opened with its first card framed and the raise of it beside, and
  // a press on that raise did nothing.
  it("has whatever is framed on the night's list picked: the raise beside the list is that card's own button, from the first look on", () => {
    const store = storeAt(frame(FRAME.rest));
    store.send({ kind: "local", msg: openNight("sit") });
    const { nights } = runParts(store.getSnapshot().model!), last = nights!.cards.sit.at(-1)!;
    const read = () => ((page, pane) => ({ of: pane.split('"')[0], raises: nights!.cards.sit.filter((p) => controlAt(pane, p.key) >= 0).map((p) => `${p.card.uid}`), framed: [...page.matchAll(/data-list-card="" style="[^"]*outline:4px[^"]*"[\s\S]*?data-night-card="(\d+)"/g)].map((m) => m[1]) }))(pageOf(store), pageOf(store).split('data-night-pane="')[1]!);
    const first = `${nights!.cards.sit[0]!.card.uid}`;
    expect(read()).toEqual({ of: first, raises: [first], framed: [first] });
    store.send({ kind: "local", msg: { t: "night", open: "sit", pick: last.card.uid as unknown as number } });
    expect(read()).toEqual({ of: `${last.card.uid}`, raises: [`${last.card.uid}`], framed: [`${last.card.uid}`] });
  });

  // A first player, 2026-12-22: from afar the Lampstone's words were only that she must dig to it.
  it("says of each find past her reach what it is, and that she digs to it first", () => {
    let far = 0;
    for (const e of EVENTS.filter((x) => x.dig !== undefined)) {
      const s = eventAt(e.id, { act: e.acts[0]! }), page = draw(s);
      for (const b of engine.observe(s).event!.dig!.blocks) if (!b.open && b.swing === null && b.words !== null && b.is !== null && ++far) expect(page, `${e.id}: ${b.words}`).toMatch(new RegExp(`data-tip-line="[^"]*${html(b.words.slice(1))}[^"]*first\\.|data-tip="[^"]*${html(b.words.slice(1))}[^"]*" data-tip-line="[^"]*first\\.`));
    }
    expect(far).toBeGreaterThan(1);
  });
});

describe("a word that is marked", () => {
  // Regression (the stall by finger, 2026-12-23): a tap on a marked word of a keepsake for sale bought it.
  it("stands on no phone page in a button that acts, unless the tap reads the word first", () => {
    const wrong: string[] = [], events = EVENTS.flatMap((e) => [0, 200].map((gold) => ({ id: `${e.id}, ${gold} gold`, page: draw(eventAt(e.id, { act: e.acts[0]!, gold }), "phone") })));
    let first = 0;
    for (const { id, page } of [...inRun().filter((d) => d.form === "phone"), ...events]) for (const b of page.match(/<button\b[\s\S]*?<\/button>/g) ?? []) {
      if (b.includes("data-reads-first")) first++;
      if (/ data-action-key="/.test(b) && / data-(?:keyword|names-card)=/.test(pressing(b))) wrong.push(`${id}: ${/ data-action-key="([^"]*)"/.exec(b)![1]}`);
    }
    expect(wrong).toEqual([]);
    expect(first).toBeGreaterThan(0);
  });

  // LN528, 2026-12-21 to 12-22: things without a page, and Guard or a cairn that opened nothing.
  it("has a page of the wiki, as every thing drawn has, and each term the pages say is marked on one", () => {
    const ask = shellAskFile(game, "delve", MANIFEST.title, terms), held = new Set([...ask.pages, ...ask.later!].map((x) => x.id)), all_ = compileTerms(terms);
    const named = new Map<string, string>(), said = new Map<string, string>(), marked = new Set<string>();
    for (const { id, form, page } of all) {
      for (const m of page.matchAll(/ data-(?:thing|term)="([^"]+)"/g)) named.set(m[0].startsWith(" data-term") ? `t:${m[1]}` : m[1]!, `${id}, ${form}`);
      for (const m of page.matchAll(/ data-term="([^"]+)"/g)) marked.add(m[1]!);
      // A line of the story marks none, and a heading or a name is no term.
      for (const { text, el } of readOf(page).texts) if (!around(el).some((x) => x.attrs["data-tip"] === text || ["style", "title"].includes(x.tag) || ["data-words", "data-tile-name", "data-choice", "data-tab-first"].some((k) => k in x.attrs)) && !/^Next: /.test(text)) for (const h of findTerms(all_, text)) said.set(h.term.id, `${id}, ${form}: "${text.slice(0, 60)}"`);
    }
    // A wager's body in the deck is no card of the game's list.
    expect([...named].filter(([page]) => !held.has(page) && (!page.startsWith("c:") || page.slice(2) in game.content.cards))).toEqual([]);
    for (const kind of ["e:", "r:", "c:", "t:"]) expect([...named.keys()].some((k) => k.startsWith(kind)), kind).toBe(true);
    expect([...said].filter(([term]) => !marked.has(term))).toEqual([]);
    expect(marked.size).toBeGreaterThan(10);
  });
});

describe("the act's map over a page", () => {
  /** A view of the game's own, as the shell draws it over the page of `store`. */
  const viewOf = (store: Store<Shape>, form: Form, view: ComponentType<ViewProps<Shape>>): string => {
    const box = boxOf(form);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(view, { model: store.getSnapshot().model, send: store.send, box } as ViewProps<Shape>))));
  };
  const starts = (lessons: boolean) => Object.entries(engine.starts!).filter(([id]) => id.startsWith("lesson-") === lessons).map(([id, start]) => ({ id, s: start(1) }));

  // As asked, 2026-12-24: "You should always have a map button that you can pull up because sometimes when you're taking a card, you
  // have to decide on the map." Regression of that day: on a run's first page, where the act has no map yet, and on the
  // lesson's boards its stone lit up, the page paled, and nothing was drawn.
  it("has its stone exactly where there is a map to open: on every page of a run, its first one too", () => {
    const without: string[] = [], lessons = starts(true).flatMap(({ id, s }) => FORMS.map((form) => ({ id, form, s, store: storeAt(s) })));
    for (const { id, form, s, store } of [...inRun(), ...lessons]) {
      if (s.inner.screen.screen === "over" || store.getSnapshot().shell.drawer !== null) continue;
      const corner = viewOf(store, form, client.views.corner! as ComponentType<ViewProps<Shape>>), map = mapOver(store.getSnapshot().model, boxOf(form)) !== null;
      expect(["map", "deck", "rules", "settings"].filter((name) => !corner.includes(`data-control="${name}"`)), `${id}, ${form}`).toEqual(map ? [] : ["map"]);
      if (!map) without.push(id);
      // A fight set up by itself (the lesson's, a scripted one's) is no page of a run.
      if (s.inner.run.map === undefined && s.inner.screen.screen !== "encounter") expect(without, id).not.toContain(id);
    }
    expect(lessons.filter(({ id }) => !without.includes(id))).toEqual([]);
    expect(without).not.toContain(FRAME.opening);
  });

  // Regression (played by mouse, 2026-12-24): opened in a fight, it had all of that fight's foes lying felled, and said "Done."
  // of a boss who stood beside it; and on the run's last page every room of it was bare.
  it("shows the fight she stands in, or fell in, as not won, and every one before it as won", () => {
    const seen = { fight: 0, boss: 0, won: 0, lost: 0 };
    for (const { id, s, store } of [...inRun().filter((d) => d.form === "desk"), ...starts(false).map(({ id, s }) => ({ id, s, store: storeAt(s) }))]) {
      const { screen, run } = s.inner, at = run.map?.stops.find((x) => x.id === run.map!.at);
      if (at === undefined || (screen.screen !== "encounter" && screen.screen !== "over")) continue;
      const { dug } = mapOver(store.getSnapshot().model, boxOf("desk"))!.rock, here = dug.find((x) => x.row === at.row)!, won = screen.screen === "over" && screen.result === "won";
      if (screen.screen === "encounter") expect(here.stood, id).toEqual(screen.enc.enemies.map((e) => e.enemy));
      expect((here.stood ?? []).length > 0, id).toBe(!won);
      const stop = new RegExp(`<[^>]*data-stop="${at.id}"[^>]*>`).exec(viewOf(store, "desk", client.views.drawers[DRAWER.map]! as ComponentType<ViewProps<Shape>>))![0];
      expect(/aria-label="([^"]*)"/.exec(stop)![1]!.includes("Done."), id).toBe(won && at.kind === LAST_STOP);
      for (const x of dug) if (x !== here && x.case !== undefined) expect([x.stood, x.felled!.length > 0], `${id}, row ${x.row}`).toEqual([undefined, true]);
      seen[won ? "won" : screen.screen === "over" ? "lost" : at.kind === LAST_STOP ? "boss" : "fight"]++;
    }
    expect(Object.entries(seen).filter(([, n]) => n === 0)).toEqual([]);
  });
});

/** The tag of a stop on a drawn map. */
const stopOn = (page: string, id: string): string => new RegExp(`<[^>]*data-stop="${id}"[^>]*>`).exec(page)?.[0] ?? "";
/** What a map is, whatever has been done on it. */
const roads = (m: MapView) => ({ stops: m.stops.map(({ id, kind, row, col }) => ({ id, kind, row, col })), paths: m.paths });
/** The run page as act `act` opens, with The King to come so. */
function opening(act: 1 | 2 | 3, comes = KING_COMES[0]!): DelveState {
  const { inner } = structuredClone(frame(FRAME.runElite)), run = inner.run as { act: number; map?: unknown; deal?: typeof inner.run.deal };
  run.act = act;
  run.deal = { last: [], ...run.deal, places: { ...run.deal?.places, 3: { ...run.deal?.places[3], boss: comes.fight } } } as never;
  delete run.map;
  ensureMap({ game, state: inner, log: createLog(false) });
  return { inner, row: [] };
}

describe("the act's map", () => {
  it("is on a run's first page the very map the run then goes by, with the way The King comes, whichever pair is taken or none", () => {
    for (let seed = 1; seed <= 6; seed++) {
      const s = engine.newRun({ seed, difficulty: seed % 2 === 0 ? "hard" : "regular", variant: null }, engine.profiles.fresh), { ahead, legal } = engine.observe(s);
      for (const { key } of legal) {
        const r = engine.step(s, key);
        if (!r.ok) throw new Error(r.reason);
        const then = engine.observe(r.state);
        expect(then.ahead, `${seed}, ${key}`).toBeUndefined();
        expect([roads(ahead!.map), ahead!.heads, ahead!.king], `${seed}, ${key}`).toEqual([roads(then.inner.run.map!), then.heads, then.king]);
      }
    }
  });
});

describe("what the map shows ahead", () => {
  // The kind of every stop (LN22, LN46), what it pays as a range (LN540, LN541), and The King by the way he comes (2026-12-24).
  it("is every stop by its kind, every path, each fight's gold as a range, and the way The King comes, on every act's map", () => {
    let paying = 0;
    const dark = new Set<string>();
    KING_COMES.forEach((comes, i) => {
      const act = ([1, 2, 3] as const)[i]!, s = opening(act, comes), o = engine.observe(s), map = o.inner.run.map!;
      for (const form of FORMS) {
        const page = draw(s, form);
        if (form === "desk") for (const [a, b] of map.paths) expect(page, form).toContain(`data-path="${a}&gt;${b}"`);
        for (const x of map.stops) {
          const tag = stopOn(page, x.id), at = `act ${act}, ${form}, ${x.id}`, gold = x.pays?.gold ?? 0;
          expect(tag, at).toContain(`data-stop-kind="${x.kind}"`);
          expect(tag, at).toMatch(new RegExp(` data-tip(-line)?="${html(game.content.map!.kinds[x.kind]?.word ?? game.content.map!.last.word)}`));
          // The last act's boss wins the run and pays nothing (rule 102).
          expect(gold > 0 || !/\d gold/.test(tag), at).toBe(true);
          if (act === 3 && x.kind === LAST_STOP) expect(gold, at).toBe(0);
          if (gold === 0) continue;
          const { min, max } = goldBounds(x.pays!.goldRange ?? gold);
          paying++;
          expect(min, at).toBeLessThan(max);
          expect(tag.toLowerCase(), at).toContain(`${min} to ${max} gold`);
        }
        expect(KING_COMES.filter((k) => page.includes(html(k.says))), `act ${act}, ${form}`).toEqual([comes]);
        dark.add(`${form}: ${/data-dark-here="[^"]*"[^>]*aria-label="([^"]*)"/.exec(page)?.[1]}`);
      }
    });
    expect(paying).toBeGreaterThan(10);
    // A fresh player, 2026-12-23: "Light changes its meaning between the acts without a word."
    expect([...dark].filter((x) => !x.includes("undefined")), "what the dark does, on each act's map").toHaveLength(6);
  });
});

describe("the way on", () => {
  // Regression (played by finger on a phone, 2026-12-23): LEAVE at the stall walked into a harder fight with no map between.
  it("no page but the map opens a fight, whatever page she leaves and however few the ways on", () => {
    let fights = 0, alone = 0;
    for (const [n, difficulty] of [[1, "regular"], [2, "hard"], [3, "regular"]] as const) for (const { s, o, key, next } of walked(n, difficulty)) {
      if (o.inner.screen.view === "board" && o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "travel").length === 1) alone++;
      if (key === null || next.inner.screen.screen !== "encounter") continue;
      fights++;
      // Only an act's first fight opens by itself, after the reward before it.
      const opens = (s.inner.run.map?.at ?? null) === null || s.inner.run.act !== next.inner.run.act;
      expect(o.inner.screen.view, `run ${n}, ${key}`).toBe(opens ? "reward" : "board");
    }
    expect(Math.min(fights, alone)).toBeGreaterThan(5);
  });

  // Regression (a player at the hosted copy, 2026-12-22: "The free raise on the map starts the next fight by itself. It
  // should end on the map."): the map with one way on and a raise Keld owes; the raise is made, and the way on waits.
  it("a raise made on the map ends on the map, its one way on waiting for the press", () => {
    const from = frame(FRAME.runElite), { run } = from.inner, map = run.map!;
    const at = map.stops.find((x) => x.to.length === 1 && x.row > 0 && game.content.map!.kinds[x.kind]?.does.does === "fight" && map.stops.find((y) => y.id === x.to[0])!.kind !== LAST_STOP)!;
    const on = (m: object, day: number): DelveState => ({ ...from, inner: { ...from.inner, run: { ...run, map: { ...map, ...m }, day, mech: { ...run.mech, course: { ore: {}, free: 1 } } } } });
    const acts = (q: DelveState) => engine.observe(q).legal.flatMap((l) => (l.action.t === "inner" ? [{ key: l.key, t: l.action.action.t }] : []));
    // And before the act's first stop, which opens by itself only where there is nothing to do first (a player by hand, 2026-12-28).
    const first = map.stops.find((x) => x.row === 0 && game.content.map!.kinds[x.kind]?.does.does === "fight")!;
    for (const [where, s] of [["between two stops", on({ at: at.id }, at.row + 2)], ["as the act opens", on({ at: null, stops: map.stops.filter((x) => x.row > 0 || x === first) }, 1)]] as const) {
      expect(acts(s).filter((l) => l.t === "travel"), where).toHaveLength(1);
      const r = engine.step(s, acts(s).find((l) => l.t === "mech")!.key);
      if (!r.ok) throw new Error(r.reason);
      expect(acts(r.state).map((l) => l.t), where).toEqual(["travel"]);
      expect(draw(r.state), where).toContain(`data-action-key="${html(acts(r.state)[0]!.key)}"`);
    }
  });
});

describe("on every fight's page", () => {
  // LN444 (2026-12-19): one count of the lights lit, at her plate, at 0 too.
  it("her plate says how many lights are lit, at none too, and the draw pile's list tells nothing of its order", () => {
    const counts = new Set<number>();
    for (const { id, o, page, form } of inRun()) {
      const enc = encounterOf(o.inner);
      if (enc === null) continue;
      const { lights } = courseOf(o)!, names = drawPileOf(o.inner).map((c) => c.name);
      expect(/data-status-of="hero" data-status="lamp"[\s\S]{0,600}?aria-label="Lights lit (\d+)\./.exec(page)?.[1] ?? /aria-label="Lights lit (\d+)\.[^>]*data-status-of="hero" data-status="lamp"/.exec(page)?.[1], `${id}, ${form}`).toBe(`${lights}`);
      expect(names, id).toEqual([...names].sort((a, b) => a.localeCompare(b)));
      expect(names, id).toHaveLength(enc.unseenCount);
      // Regression (a player on a phone, 2026-12-28): "Lights lit 0 0 lights are lit".
      expect(/aria-label="[^".]* (\d+)\. \1 [^"]*/.exec(page)?.[0], `${id}, ${form}: a number said twice on end`).toBeUndefined();
      counts.add(lights);
    }
    expect([...counts].sort()).toEqual(expect.arrayContaining([0, 1]));
  });

  // Regression (2026-12-24): W is the wiki's, which lets it by with a card in the air, and it worked the row then.
  it("E works the row, only while Work is legal, and no other key does", () => {
    const { store } = inRun().find((d) => d.id === "fight")!, { model } = store.getSnapshot(), sent: unknown[] = [];
    const press = (key: string, more: object = {}, legal = model.legal) => client.views.keys!({ key, ctrlKey: false, metaKey: false, altKey: false, ...more } as KeyboardEvent, { ...model, legal }, (x) => sent.push(x));
    expect([press("e"), press("w"), press("e", { metaKey: true }), press("e", {}, model.legal.filter((l) => l.key !== KEY.work))]).toEqual([true, false, false, false]);
    expect(sent).toEqual([{ kind: "act", key: KEY.work }]);
  });

  // LN34, 2026-12-24: "There's too much text."
  it("no more words stand at rest than the budget", () => {
    // None of a tooltip's, of a line said over the stage, or of a picture.
    const quiet = (e: El): boolean => around(e).some((x) => "data-words" in x.attrs || x.attrs["role"] === "tooltip" || ["svg", "title", "style"].includes(x.tag));
    for (const { id, form, page } of inRun().filter((d) => d.id.startsWith("encounter-"))) {
      const at = readOf(page).texts.flatMap(({ text, el }) => (quiet(el) ? [] : text.split(/\s+/).filter((t) => /\p{L}/u.test(t))));
      expect(at.length, `${id}, ${form}: ${at.join(" ")}`).toBeLessThanOrEqual(TARGETS["screen.words-at-rest-fight"].value);
    }
  });

  // 2026-12-23: a move that shows was said to be hidden, and "Light changes its meaning between the acts without a word."
  it("a foe's move is hidden over his head exactly where the dark hides it, and a foe in the dark says what that does", () => {
    let hidden = 0;
    for (const { id, o, page, form } of inRun().filter((d) => d.id.startsWith("encounter-"))) {
      const lit = new Map(courseOf(o)!.foes.map((f) => [f.uid, f.lit]));
      for (const e of encounterOf(o.inner)!.enemies.filter((x) => !x.justIn)) {
        const uid = e.uid as unknown as number, fig = foeFigure(uid), head = [...(page.split(`data-head-of="${fig}"`)[1]?.split("</div>")[0] ?? "").matchAll(/data-glyph="([^"]*)"/g)].map((m) => m[1]!);
        expect(head.includes("unread"), `${id}, ${form}: ${e.name}`).toBe(e.intentHidden === true);
        if (e.intentHidden === true && ++hidden) expect(head, `${id}, ${form}: ${e.name}`).toHaveLength(1);
        const tag = page.slice(page.lastIndexOf("<", page.indexOf(`data-figure-tip="${fig}"`))).split(">")[0]!;
        if (lit.get(uid) === false) expect(tag, `${id}, ${form}: ${e.name} stands in the dark`).toMatch(/data-lists="[^"]*In the d/);
      }
    }
    expect(hidden).toBeGreaterThan(5);
  });
});
