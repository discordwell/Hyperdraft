// What holds on every page of the game, at a desk and on a phone: each page of the scripted run (facts.tsx `script`: every kind
// of page and every drawer) is drawn once in each form, the first page of every fight in one or the other, and every test reads those.

import { createElement } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Gesture } from "../../../../packages/shell/src/page.ts";
import { ATTR, firstControl } from "../../../../packages/shell/src/page.ts";
import { aloud } from "../../../../packages/shell/src/ui/struck-out.tsx";
import { WikiFrameView } from "../../../../packages/shell/src/wiki/frame/Frame.tsx";
import type { WikiState } from "../../../../packages/shell/src/wiki/store.ts";
import { less, pressAll, type Pressed, type Purse } from "../../../../packages/shell/test/presses.ts";
import type { Entries, FoeEntry } from "../../../../packages/wiki/src/entries.ts";
import { noEntries } from "../../../../packages/wiki/src/entries.ts";
import { O5 } from "../../content/her-name.ts";
import { game } from "../../content/index.ts";
import { DEALS } from "../../deals/index.ts";
import { KIND_KEYS } from "../../mechanics/cage/cards.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { terms } from "../../wiki/terms.ts";
import { BOSSES_LATER } from "../acts.ts";
import { counted, engine } from "../engine.tsx";
import { facts } from "../facts.tsx";
import { firstLike, gestures } from "../gestures.tsx";
import { Book, NO_HISTORY } from "../history.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, Shape } from "../shape.tsx";
import { CONTROL, DRAWER } from "../shape.tsx";
import type { El, Form, Frame } from "./page.tsx";
import { FORMS, around, boxAt, frame, inPage, pageOf, plain, readOf, storeAt, storeOn, wholeOf } from "./page.tsx";
import { script } from "./scripted.ts";

type Drawn = { readonly f: Frame; readonly at: string; readonly form: Form; readonly store: Store<Shape>; readonly page: string; readonly o: BeastObs | null } & ReturnType<typeof readOf>;
/** The frames of the script, one of each moment. */
const FRAMES = script().frames.filter((f) => !f.id.includes("-scare-"));
/** Those of them that are another kind of page, and not one more fight. */
const KINDS = FRAMES.filter((f) => f.save !== null && !f.id.startsWith("encounter-"));
const all: Drawn[] = [];
const has = (e: El, ...attrs: readonly string[]): boolean => around(e).some((x) => attrs.some((a) => a in x.attrs));

beforeAll(() => {
  for (const [i, f] of FRAMES.entries()) {
    const store = storeOn(f);
    for (const form of f.id.startsWith("encounter-") ? [FORMS[i % 2]!] : FORMS) {
      setInputKind(form === "desk" ? "mouse" : "touch", undefined);
      const page = wholeOf(store, form);
      all.push({ f, at: `${f.id} on a ${form}`, form, store, page, o: f.save === null ? null : store.obs(), ...readOf(page) });
    }
  }
  setInputKind("mouse", undefined);
}, 600_000);
afterEach(() => { setInputKind("mouse", undefined); vi.unstubAllGlobals(); });

/** A finger at its least: a room of the plan on the smallest phone, and the corner's signs. */
const FINGER = 36;
const controls = (els: readonly El[]): readonly El[] => els.filter((e) => e.tag === "button" || "data-control" in e.attrs || (e.tag === "a" && "href" in e.attrs) || "data-move-on" in e.attrs || e.attrs["role"] === "button" || ["input", "select", "textarea", "summary"].includes(e.tag));
const nameOf = (e: El): string => e.attrs["data-control"] ?? e.attrs["data-action-key"] ?? e.attrs["aria-label"] ?? e.tag;
const some = (xs: readonly string[]): readonly string[] => [...new Set(xs)].slice(0, 30);

describe("every page", () => {
  // P3: 2026-12-14, 12-19 (a blank page), 12-22 (a blank page), 12-23 (a drawer that fell).
  it("draws, with every card of the game in his hand", () => {
    expect(all.filter((d) => d.page.length < 2000 || !d.texts.some((t) => /\w/.test(t.text))).map((d) => d.at)).toEqual([]);
    const cards = KIND_KEYS.flatMap((k) => [0, 1].map((tier) => [k, tier] as const)), blank: string[] = [];
    for (let i = 0; i < cards.length; i += 9) {
      const f = foeFight(["moth"], cards.slice(i, i + 9)), store = storeAt(f.s);
      for (const form of FORMS) { const page = pageOf(store, form); f.hand.forEach((uid, k) => { if (!page.includes(` data-card-uid="${uid}"`)) blank.push(`${cards[i + k]} on a ${form}`); }); }
    }
    expect(blank).toEqual([]);
  });

  // 2026-12-19: a thing the page has not shown yet had no words to draw, and the page went blank as a fight began.
  it("draws a fight whose things have not come yet", () => {
    for (const form of FORMS) {
      const store = storeAt(frame("fight").save), { model } = store.getSnapshot(), box = boxAt(form), enc = model!.view!.encounter!;
      const page = inPage(store, box, createElement(client.views.fight as never, { model: { ...model!, view: { ...model!.view!, encounter: { ...enc, enemies: [] } } }, send: () => {}, box } as never));
      expect(page, form).toContain('data-region="fight"');
    }
  });

  // R6; bugs of 2026-12-14, 12-15, 12-20, 12-24.
  it("has a control for everything the rules let him do, and none for what they do not", () => {
    const wrong: string[] = [];
    let n = 0;
    for (const { at, form, page, o, store } of all) {
      if (o === null || store.getSnapshot().shell.screen !== "game" || store.getSnapshot().shell.drawer !== null || page.includes('data-region="scene"')) continue;
      const tags = page.match(/<[a-z][^>]*>/g)!, legal = engine.legal(o), keys = new Set(legal.map((l) => l.key as string));
      const drawn = (sel: string): boolean => { const want = [...sel.matchAll(/\[([\w-]+)="([^"]*)"\]/g)].map((x) => ` ${x[1]}="${x[2]}"`); return want.length > 0 && tags.some((t) => want.every((w) => plain(t).includes(plain(w)))); };
      for (const l of legal) {
        n++;
        const g: Gesture = gestures(l, o), first = g.kind === "steps" ? firstControl(g.steps[0]!, drawn) : firstControl(g, drawn);
        if (form === "phone" && l.action.t === "play") { if (!tags.some((t) => t.includes(` data-tab="`) || t.includes(" data-hand-card="))) wrong.push(`${at}: no tab for ${l.key}`); continue; }
        // On a phone a card, a trophy and a tray are read first, and taken there; an order of cards is made on its panel (sort).
        const of = (l.key as string).split(":")[1]!, read = form === "phone" && ["thing=\"c:", "thing=\"t:", "tray=\"", "study-place=\""].some((a) => tags.some((t) => t.includes(` data-${a}${/^\d+$/.test(of) ? firstLike(o, Number(of)) : of}"`)));
        if (!read && l.action.t !== "scryPlace" && (first === null || !drawn(first))) wrong.push(`${at}: ${l.key}: ${first}`);
      }
      for (const t of tags) { const k = / data-action-key="([^"]*)"/.exec(t)?.[1]; if (k !== undefined && !keys.has(plain(k))) wrong.push(`${at}: ${k} is not legal`); }
    }
    expect(some(wrong), `${wrong.length} of ${n}`).toEqual([]);
  });

  // R7 (BRIEF 5.4, LN230, LN496; 2026-12-23): what a card says on its own face is not said again in a note.
  it("says of every control what it does, once", () => {
    const tipped = (e: El): boolean => (e.attrs["data-tip"] ?? "").trim() !== "", label = (e: El): boolean => (e.attrs["aria-label"] ?? "").trim() !== "";
    const said = (e: El): boolean => {
      if (around(e).some(tipped) || (has(e, "data-list-card") && label(e)) || around(e).some((x) => x.attrs["data-fan"] === "hand")) return true;
      for (let x = e; x.kids.length === 1; x = x.kids[0]!) if (tipped(x.kids[0]!)) return true;
      return (e.attrs["data-control"] ?? "").startsWith("tray-") && e.kids.length > 0;
    };
    expect(some(all.flatMap((d) => controls(d.els).filter((e) => !said(e)).map((e) => `${d.at}: ${nameOf(e)}`)))).toEqual([]);
    const hand = all.filter((d) => d.form === "desk").flatMap((d) => d.els.filter((e) => e.attrs["data-card-zone"] === "hand" && e.attrs["data-card"] !== undefined).map((e) => ({ at: d.at, e })));
    expect(hand.length).toBeGreaterThan(20);
    expect(some(hand.filter(({ e }) => !("data-read" in e.attrs)).map(({ at, e }) => `${at}: ${e.attrs["data-card"]}`))).toEqual([]);
  });

  it("has the numbers of the game and no others", () => {
    const wrong: string[] = [], met = new Set<string>();
    for (const { at, page, o } of all) {
      if (o === null) continue;
      const is = facts.truth(o);
      for (const [, field, text] of page.matchAll(/data-value-of="([^"]*)"[^>]*>([^<]*)</g)) {
        const n = is[plain(field!)], says = /\d+/.exec(text!)?.[0];
        if (n === undefined || says === undefined) continue;
        met.add(plain(field!).split(/[.:]/)[0]!);
        if (Number(says) !== n) wrong.push(`${at}: ${field} says ${says}, is ${n}`);
      }
    }
    expect(some(wrong)).toEqual([]);
    expect(met.size, [...met].join(" ")).toBeGreaterThan(8);
  });

  // R9 (BRIEF 5.138; bug of 2026-12-22).
  it("has the deck, the map, the wiki and the menu in one corner in one order", () => {
    const inRun = all.filter((d) => d.o !== null && d.o.screen.view !== "over" && d.store.getSnapshot().shell.screen === "game" && d.page.includes(`data-control="${CONTROL.deck}"`));
    expect(new Set(inRun.map((d) => d.o!.screen.view)).size).toBeGreaterThan(4);
    for (const { at, page } of inRun) {
      const signs = [CONTROL.deck, CONTROL.map, "rules", "settings"].map((c) => page.indexOf(`data-control="${c}"`));
      expect(signs.every((x, i) => x > (signs[i - 1] ?? 0)), `${at}: ${signs}`).toBe(true);
    }
  });

  // P6 (2026-12-19).
  it("names on a phone what a finger does and no mouse, and has every key a finger's size", () => {
    const phone = all.filter((d) => d.form === "phone");
    expect(some(phone.flatMap((d) => d.els.flatMap((e) => [e.attrs["data-tip-line"], e.attrs["data-tip"], e.attrs["aria-label"]].filter((x) => x !== undefined && /\b(right-)?click(ed|s)?\b/i.test(x.replaceAll("Click, Click", ""))).map((x) => `${d.at}: ${x}`))))).toEqual([]);
    const px = (e: El, k: string): number => Number(new RegExp(`(?:^|;)${k}:(-?[\\d.]+)px`).exec(e.attrs["style"] ?? "")?.[1] ?? NaN);
    expect(some(phone.flatMap((d) => controls(d.els).filter((e) => e.tag === "button" && (px(e, "width") < FINGER - 0.5 || px(e, "height") < FINGER - 0.5) && !/pointer-events:none/.test(e.attrs["style"] ?? "")).map((e) => `${d.at}: ${nameOf(e)} ${px(e, "width")} by ${px(e, "height")}`)))).toEqual([]);
  });
});

/** Pages of words: the title, the page where a run begins, the story between acts, the ends, his videos and the book. */
const PAGES_OF_WORDS = /^(title|new-run|intro|opening|seam|ending|video|book|cover|lesson)/;
/** What may say a sentence where it stands: the story, somebody's own line, a card, a trophy's words and the lesson. */
const SPEAKS = ["data-caption", "data-reading", "data-card-uid", "data-card-zone", "data-its-tag", "data-trophy-of", "data-on-hard"], REGIONS = new Set(["captions", "scene", "guide", "raised", "read-band"]);
/** What he is asked to do on a page that waits on one pick: its heading, with no sign beside it. */
const ASKS = new Set(["Pick the card to take out."]);
const names = (of: Readonly<Record<string, { readonly name: string }>>): readonly string[] => Object.values(of).map((x) => x.name).sort((a, b) => b.length - a.length);
const CARDS = names(game.content.cards), TROPHIES = names(game.content.relics);
/** What has words of its own, which are not a sign's: a card, a trophy, a deal, a rule word of the wiki. */
const OWN = new Set([...CARDS, ...CARDS.flatMap((x) => [`${x}+`, `${x}+, made better`]), ...TROPHIES, ...terms.terms.map((t) => t.name), ...names(DEALS)]);
/** What is left of a line without the names of cards, trophies and rooms in it. */
const unnamed = (said: string): string => [...CARDS, ...TROPHIES, ...names(game.content.cases)].reduce((x, name) => x.replaceAll(name, ""), said).replace(/^(?: and |[,.\s])+/, "");

describe("the words of a sign (R8, B19)", () => {
  const signs = (): readonly Drawn[] => all.filter((d) => d.f.save !== null && !PAGES_OF_WORDS.test(d.f.id) && d.store.getSnapshot().shell.drawer === null);
  const behind = (): readonly { readonly at: string; readonly title: string; readonly line: string }[] => signs().flatMap((d) => d.els.flatMap((e) => (e.attrs["data-tip-line"] === undefined ? [] : [{ at: d.at, title: e.attrs["data-tip"] ?? "", line: e.attrs["data-tip-line"] }])));

  // As asked, 2026-12-23 (five times): the Doorman's rule stood on the reward and in a box on the map.
  it("are never a sentence beside it", () => {
    const stands = signs().flatMap((d) => d.texts.filter(({ text, el }) => /[.!?]["”]?$/.test(text) && text.split(" ").length >= 4 && !ASKS.has(text) && unnamed(text) !== ""
      && !around(el).some((a) => SPEAKS.some((k) => k in a.attrs) || REGIONS.has(a.attrs["data-region"] ?? "") || a.tag === "style" || ["rules", "title"].includes(a.attrs["data-words"] ?? ""))).map((t) => `${d.at}: ${t.text}`));
    expect(some(stands)).toEqual([]);
  });

  // Regression (2026-12-24): the bars' number did not say whether they stay.
  it("stand behind every number on the page of a fight, and say of the bars whether they stay", () => {
    const fights = signs().filter((d) => d.page.includes('data-region="fight"'));
    const mute = fights.flatMap((d) => d.texts.filter(({ text, el }) => /\d/.test(text) && !around(el).some((a) => ((a.attrs["data-tip"] ?? "") !== "" && (a.attrs["data-tip-line"] ?? "") !== "") || a.tag === "style" || /visibility:\s*hidden/.test(a.attrs["style"] ?? "") || ["data-card-uid", "data-card-zone", "data-hand-card", "data-caption"].some((k) => k in a.attrs))).map((t) => `${d.at}: ${t.text}`));
    expect(fights.length).toBeGreaterThan(50);
    expect(some(mute)).toEqual([]);
    const bars = behind().filter((x) => /^Bars: \d/.test(x.title));
    expect(bars.length).toBeGreaterThan(20);
    expect(some(bars.filter((x) => !/stay up from turn to turn until the door shuts|only \d+ of the \d+ up count/.test(x.line)).map((x) => x.line))).toEqual([]);
  });

  // B18: 2026-12-23, "Your scares and your noise raise he".
  it("are 45 words at the most, and speak of a man and a woman as one does", () => {
    const all = behind();
    expect(all.length).toBeGreaterThan(1000);
    expect(some(all.filter((x) => !OWN.has(x.title) && unnamed(x.title) !== "" && !TROPHIES.some((t) => x.line.includes(`${t}: `)) && x.line.replace(/\s*(?:Right-click|Click) [^.]*\.$/, "").split(" ").length > 45).map((x) => `${x.at}: ${x.line}`))).toEqual([]);
    expect(some(all.filter((x) => /\b(?:raises?|frightens?|calms?|to|of|with|on|at|past|for|from|behind) (?:he|she)\b(?! (?:is|has|had|was|holds?|hits?|does|lets?|breaks?|wants?))/.test(x.line)).map((x) => x.line))).toEqual([]);
  });

  // 2026-12-23: the cage, over a thing in it, answered for it.
  it("are a caged thing's own on a desk, over the cage's", () => {
    const { els } = all.find((d) => d.f.id === "shut-ready" && d.form === "desk")!, z = (e: El): number => Number(/z-index:\s*(\d+)/.exec(e.attrs["style"] ?? "")?.[1] ?? 0);
    const inside = els.flatMap((e) => e.attrs["data-line-in-cage"] ?? []), cage = z(els.find((e) => "data-open-cage" in e.attrs)!);
    expect(inside.length).toBeGreaterThan(0);
    for (const fig of inside) expect(z(els.find((e) => e.attrs["data-figure-tip"] === fig)!), fig).toBeGreaterThan(cage);
  });
});

// R18 (BRIEF 5.166): wherever "O5" is read a box stands before it, and a voice has a word for the box.
describe("O5's name", () => {
  /** Where her name is read in a page and is not as it has to be: a text with no box before it, a label with none. */
  const bare = (markup: string): readonly string[] => {
    const page = markup.replace(/data:[a-z]+\/[^"')\s]*/g, "");
    return [...page.matchAll(/O[-‑]?5\b/g)].flatMap(({ index: at }) => {
      const inTag = page.lastIndexOf("<", at) > page.lastIndexOf(">", at);
      return (inTag ? page.slice(0, at).endsWith(O5.slice(0, -2)) : /data-struck-out="">█+<\/span>\u00a0$/.test(page.slice(0, at))) ? [] : [page.slice(Math.max(0, at - 90), at + 12)];
    });
  };
  const HER = BOSSES_LATER.enemies.director as string;

  it("is a black box and O5 on every page, and in the Site's book", () => {
    expect(some(all.flatMap((d) => bare(d.page).map((x) => `${d.at}: ${x}`)))).toEqual([]);
    expect(all.filter((d) => d.page.includes(O5.slice(0, 3))).length).toBeGreaterThan(3);
    const store = storeAt(null), box = boxAt("desk");
    const book = inPage(store, box, createElement(Book as never, { box, model: { ...store.getSnapshot().model, history: { ...NO_HISTORY, book: [HER] } }, send: () => {} } as never));
    expect([book.includes(O5.slice(0, 3)), bare(book)]).toEqual([true, []]);
  });

  it("is the same over her page of the wiki, in its lists, in a link to her and in what a line finds, and is said by a voice", async () => {
    vi.stubGlobal("location", { origin: "http://localhost", pathname: "/beast/" });
    const her: FoeEntry = { id: HER, name: O5, act: 2, role: "boss", health: { regular: "175" }, rule: `${O5} asks to be blocked whole.`, fights: ["hers"], asks: ["O5"] };
    const e = { ...noEntries({ id: "beast", title: "Everybody Back In" }), foes: [her], fights: [{ id: "hers", name: O5, act: 2, kind: "boss", rows: [{ foe: HER, regular: { turns: [{ signs: [] }] } }] }], pages: [{ id: "one", name: `Who is ${O5}?`, text: [`Ask [[e:${HER}|${O5}]].`] }] } as unknown as Entries;
    const { DRESS: dress } = await import("../skin-wiki.tsx");
    for (const page of [`e:${HER}`, "/foes", "u:one", "/words", "?O5"]) expect([page, bare(inPage(storeAt(null), boxAt("desk"), createElement(WikiFrameView, { state: { stack: [page], why: null } as unknown as WikiState, entries: e, dress })))]).toEqual([page, []]);
    expect([aloud(`Play Duck on ${O5}`), aloud(`${O5}'s room`), aloud("Play Duck")]).toEqual(["Play Duck on redacted, O5", "redacted, O5's room", "Play Duck"]);
  });
});

// R27 (BRIEF 5.143): two names no sentence of the game holds, one for each card, so whatever writes a card's name writes one.
describe("the + of a card made better", () => {
  const BETTER = "Yes Better", SAME = "Not Better";
  /** Every other card of what a page is shown made better, each named by whether it is; none can be made better still, so no page shows it so. */
  function halfBetter<T>(seen: T): T {
    let n = 0;
    const known = new Map<unknown, boolean>();
    const walk = (x: unknown): unknown => {
      if (Array.isArray(x)) return x.map(walk);
      if (typeof x !== "object" || x === null || Object.getPrototypeOf(x) !== Object.prototype) return x;
      const o = Object.fromEntries(Object.entries(x).map(([k, v]) => [k, walk(v)]));
      if (!("tierMark" in x)) return o;
      const key = "uid" in x ? x.uid : `offered ${n++}`;
      if (!known.has(key)) known.set(key, known.size % 2 === 0);
      const better = known.get(key)!;
      return { ...o, name: better ? BETTER : SAME, tier: better ? 1 : 0, upgraded: better, tierMark: { word: null, plus: better ? 1 : 0 }, upgrade: null };
    };
    return walk(seen) as T;
  }
  const half = { ...client, engine: { ...client.engine, observe: (s: BeastState): BeastObs => halfBetter(counted(s)) } };
  /** What stands on a page and is said on it, without the marks a script finds a card or a control by and the one line that says a card becomes better. */
  const said = (html: string): string => html.replace(/ data-(?:control|card)="[^"]*"/g, "").replace(new RegExp(`(?:${BETTER} )?becomes (?:${BETTER}|${SAME})\\+`, "g"), "");
  const MARKED = String.raw`(?:<[^>]*>)*\u2060?\+`;

  it.each(FORMS)("stands behind its name on every page and in every drawer, and behind no other card's, on a %s", (form) => {
    setInputKind(form === "phone" ? "touch" : "mouse", undefined);
    const seen = new Map<string, number>(), wrong: string[] = [];
    const look = (what: string, html: string): void => {
      seen.set(what, html.split(BETTER).length - 1);
      const none = [...said(html).matchAll(new RegExp(`${BETTER}(?!${MARKED})`, "g"))].length, extra = [...said(html).matchAll(new RegExp(`${SAME}(?=${MARKED})`, "g"))].length;
      if (none + extra > 0) wrong.push(`${what}: ${none} without, ${extra} with one they have not`);
    };
    for (const f of KINDS) {
      const store = storeOn(f, half);
      look(f.id, pageOf(store, form));
      // The drawers of a fight, and of the next one where the better card was dealt to the hand and none is left to draw.
      if (!f.id.startsWith("fight") || (seen.get(DRAWER.draw) ?? 0) > 0) continue;
      for (const name of [DRAWER.deck, DRAWER.draw, DRAWER.discard]) { store.openDrawer(name); look(name, wholeOf(store, form)); }
    }
    expect(wrong).toEqual([]);
    // The pages that show cards did show some, so that a page that names them otherwise is not passed over.
    for (const id of ["fight", "fight-aim", "fight-name", "reward", "shop", "study", DRAWER.deck, DRAWER.draw]) expect([id, seen.get(id)! > 0]).toEqual([id, true]);
  });
});

// R1: as asked, 2026-12-24. The ways of a fight's own turn are not of it: a card played, and the turn's end; so one page of a fight is enough, and once a run
// is over nothing can be taken.
describe("a click", () => {
  type State = Shape["state"];
  const purse = (s: State): Purse => {
    const { gold, hp, maxHp, deck, relics } = s.run;
    return { numbers: { gold, health: hp, "most health": maxHp }, things: [...Object.values(deck).map((c) => `${c.card} ${c.uid}`), ...relics.map(String)] };
  };

  it.each(FORMS)("never takes prize money, health, a card or a trophy but on a button that names the price, on any page of a %s", async (form) => {
    const faults: string[] = [], before: Pressed = new Map();
    let goods = 0;
    for (const f of KINDS.filter((x) => x.id === "fight" || !["encounter", "over"].includes((x.save as State).screen.screen))) {
      const was = f.save as State, s = { ...was, run: { ...was.run, gold: 900 } } as State, legal = engine.legal(engine.observe(s));
      const { goods: n } = await pressAll<Shape>(client, s, form, (key, by) => {
        const l = legal.find((x) => (x.key as string) === key);
        if (l === undefined || l.action.t === "play" || l.action.t === "endTurn") return;
        const r = engine.step(s, l.key), lost = r.ok ? less(purse(s), purse(r.state)) : "";
        if (lost !== "") faults.push(`${f.id}, ${form}: "${by}" sends ${key}: ${lost}`);
      }, before);
      goods += n;
    }
    expect([...before].filter(([, pressed]) => pressed.size === 0).map(([page]) => page), "pages with nothing to press").toEqual([]);
    expect(faults).toEqual([]);
    // On a phone most of them are read on a sheet of their own, with the button there.
    expect(goods, "things that cost something").toBeGreaterThan(form === "desk" ? 10 : 0);
  });
});
