// What holds on every page of the game, at a desk and on a phone: each page of the scripted run (facts.tsx `script`: every
// kind of page, and the first page of every fight) is drawn once in each form, and every test reads those.

import type { ComponentType, ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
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
import { EVENTS } from "../../content/events.ts";
import { game } from "../../content/index.ts";
import MANIFEST from "../../game.json" with { type: "json" };
import { terms } from "../../wiki/terms.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { openNight } from "../bunk.tsx";
import { drawPileOf } from "../deck.tsx";
import { mapOver } from "../map-over.tsx";
import type { DelveObs, DelveState, NightWork, Shape } from "../shape.tsx";
import { DRAWER, FRAME, KEY, VALUE, foeFigure } from "../shape.tsx";
import { courseOf, encounterOf } from "../table.tsx";
import { controlAt } from "./control-of.ts";
import type { Form } from "./drawn.tsx";
import { FORMS, boxOf, draw, pageOf, storeAt, valuesOf } from "./drawn.tsx";
import { eventAt } from "./event-at.ts";
import { script } from "./scripted.ts";

/** An element of a page's markup, with what it stands in, what stands in it and the words in it. */
type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly parent: El | null; readonly kids: El[] };
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "ellipse", "line", "polyline", "polygon", "use", "stop"]);

/** The elements of a page in order, and the words it shows at rest: none of a tooltip's, of a line said over the stage, or of a picture. */
function readOf(markup: string): { readonly els: readonly El[]; readonly words: readonly string[] } {
  const els: El[] = [], words: string[] = [];
  let at: El = { tag: "#root", attrs: {}, parent: null, kids: [] }, quiet: El | null = null;
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      if (quiet === null) words.push(...m[5].replaceAll("&#x27;", "'").replaceAll("&amp;", "&").split(/\s+/).filter((t) => /\p{L}/u.test(t)));
      continue;
    }
    const tag = m[2]!.toLowerCase();
    if (m[1] === "/") {
      if (VOID.has(tag)) continue;
      if (quiet === at) quiet = null;
      at = at.parent ?? at;
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[a[1]!] = a[2] ?? "";
    const el: El = { tag, attrs, parent: at, kids: [] };
    at.kids.push(el);
    els.push(el);
    if (VOID.has(tag) || m[4] === "/") continue;
    at = el;
    if (quiet === null && ("data-words" in attrs || attrs["role"] === "tooltip" || ["svg", "title", "style"].includes(tag))) quiet = el;
  }
  return { els, words };
}

/** A page's texts, each with what it stands in: `el` has the marks of all of it. */
function textsOf(markup: string): readonly { readonly text: string; readonly el: { readonly attrs: Readonly<Record<string, string>> } }[] {
  const out: { text: string; el: { attrs: Record<string, string> } }[] = [], open: { tag: string; attrs: Record<string, string> }[] = [];
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      if (!open.some((e) => ["style", "title"].includes(e.tag))) out.push({ text: m[5].replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&"), el: { attrs: Object.assign({}, ...open.map((e) => e.attrs)) as Record<string, string> } });
    } else if (m[1] === "/") {
      const i = open.map((e) => e.tag).lastIndexOf(m[2]!);
      if (i >= 0) open.length = i;
    } else if (m[4] !== "/" && !VOID.has(m[2]!)) open.push({ tag: m[2]!, attrs: Object.fromEntries([...m[3]!.matchAll(/ (data-[\w-]+)="([^"]*)"/g)].map((a) => [a[1]!, a[2]!])) });
  }
  return out;
}

/** A button without the lines that read a tapped word first (named.tsx `readsFirst`) and what a card's own words say. */
function pressing(button: string): string {
  const line = /<(span|div)\b[^>]* data-(?:reads-first|worded)=/.exec(button);
  if (line === null) return button;
  let depth = 0;
  for (const m of button.slice(line.index).matchAll(new RegExp(`<${line[1]}\\b|</${line[1]}>`, "g"))) if ((depth += m[0].startsWith("</") ? -1 : 1) === 0) return pressing(button.slice(0, line.index) + button.slice(line.index + m.index + m[0].length));
  throw new Error("an unclosed line");
}

type Drawn = { readonly id: string; readonly form: Form; readonly store: Store<Shape>; readonly s: DelveState | null; readonly o: DelveObs | null; readonly page: string; readonly els: readonly El[]; readonly words: readonly string[] };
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
      all.push({ id: f.id, form, store, s, o: s === null ? null : store.obs(), page, ...readOf(page) });
    }
  }
  setInputKind("mouse");
}, 120_000);

describe("on every page", () => {
  // LN158, LN162 (2026-12-12): Work had no hint, and no check read it.
  it("every control has a hint with words, or says all of itself in a list", () => {
    const control = (e: El): boolean => e.tag === "button" || "data-control" in e.attrs || (e.tag === "a" && "href" in e.attrs) || "data-move-on" in e.attrs || e.attrs["role"] === "button" || ["input", "select", "textarea", "summary"].includes(e.tag);
    const tipped = (e: El): boolean => (e.attrs["data-tip"] ?? "").trim() !== "" || ("data-listed" in e.attrs && (e.attrs["aria-label"] ?? "").trim() !== "");
    /** It, one round it, or the one thing that fills it. */
    const hinted = (e: El): boolean => {
      for (let x: El | null = e; x !== null; x = x.parent) if (tipped(x)) return true;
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
  it("her health, her gold and her ore are the run's", () => {
    for (const { id, form, page, o, store } of inRun()) {
      const { run, screen } = o.inner;
      if (screen.view === "over" || store.getSnapshot().shell.screen !== "game") continue;
      expect(page, `${id}, ${form}`).toContain(`Wren: health ${run.hp} of ${run.maxHp}`);
      expect(valuesOf(page, VALUE.gold), `${id}, ${form}: gold`).toContain(`${run.gold}`);
    }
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
      for (const { text, el } of textsOf(page)) if (!["data-words", "data-tile-name", "data-choice", "data-tab-first"].some((k) => k in el.attrs) && !/^Next: /.test(text) && el.attrs["data-tip"] !== text) for (const h of findTerms(all_, text)) said.set(h.term.id, `${id}, ${form}: "${text.slice(0, 60)}"`);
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
    const over = inRun().filter((d) => d.id.startsWith("encounter-") && d.words.length > TARGETS["screen.words-at-rest-fight"].value);
    expect(over.map((d) => `${d.id}, ${d.form}: ${d.words.length} words: ${d.words.join(" ")}`)).toEqual([]);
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
