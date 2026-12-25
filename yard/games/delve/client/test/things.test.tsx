// The things of the game over the whole pack (KEPT.md P9, P10, B18, B25, R16, R27): each has all the page draws and says of it, no two
// are drawn alike, a card's words can be read wherever a face is drawn, a card named shows itself, and the wiki answers.

import type { ComponentProps } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { cornerKey } from "../../../../packages/shell/src/app/corner.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ASKS } from "../../../../packages/shell/src/lookback/WhyLost.tsx";
import { lineNameSteps } from "../../../../packages/shell/src/ui/card/name.ts";
import { parseAskFile } from "../../../../packages/shell/src/wiki/ask.ts";
import { termPages } from "../../../../packages/shell/src/wiki/pages.ts";
import { questionAsked } from "../../../../packages/shell/src/wiki/questions.ts";
import { answerLocal } from "../../../../packages/shell/src/wiki/search.ts";
import { shellAskFile } from "../../../../packages/wiki/src/ask.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { compileTerms } from "../../../../packages/wiki/src/registry.ts";
import { MOUNTAIN } from "../../bible/story.ts";
import { EVENTS } from "../../content/events.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { KIT } from "../../content/kit.ts";
import MANIFEST from "../../game.json" with { type: "json" };
import { DEALS } from "../../deals/index.ts";
import { cardData, cardWidth } from "../../mechanics/course/data.ts";
import { OPS } from "../../mechanics/course/ops/index.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { cardText, faceWords } from "../../mechanics/course/words.ts";
import { NOISE, type NoiseCaseData } from "../../mechanics/types.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { terms } from "../../wiki/terms.ts";
import { art } from "../art.tsx";
import { RAISE } from "../bunk.tsx";
import { laidBox } from "../course.tsx";
import { DEALS_DRESS } from "../deals.tsx";
import { engine } from "../engine.tsx";
import { glyphs } from "../glyphs.tsx";
import { mapGlyphs } from "../grid.tsx";
import { handReads, raisedWidth } from "../hand.tsx";
import { LISTED } from "../listed.tsx";
import { namedIn, takeWords } from "../named.tsx";
import { POOL_LINES } from "../ops/index.tsx";
import { phoneNightLayout } from "../phone/pages.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import { readsAt, type Reads } from "../reads.ts";
import { drawnAs, shared, titleOn } from "../reckon.ts";
import type { DelveState } from "../shape.tsx";
import { FRAME, GLYPHS, keepsakeArt } from "../shape.tsx";
import { SIGN, signsListed, type SignKind } from "../signs.tsx";
import { tone } from "../skin.tsx";
import { ACTS, SETS } from "../skin/acts.ts";
import { hasHead } from "../skin/den.ts";
import { construction } from "../skin/equipment.ts";
import { Scene, seen, type Window } from "../skin/eye.ts";
import { FOE_BLOWS } from "../skin/foes.ts";
import { STAND_LOOKS } from "../skin/stands.ts";
import { TAKES, framed, type Take } from "../skin/takes.ts";
import { cellAt, fightLayout, handFull, handSlots, lookOfData } from "../table.tsx";
import { FORMS, boxOf, draw, frame, pageOf, storeAt } from "./drawn.tsx";
import { eventAt } from "./event-at.ts";

type Drawn = ComponentProps<typeof import("../../../../packages/shell/src/ui/card/Card.tsx").Card>;
/** Every card a page has the shell draw, with the sizes its letters are asked for at. */
const drawn = vi.hoisted(() => [] as unknown[]);
vi.mock("../../../../packages/shell/src/ui/card/Card.tsx", async (real) => {
  const was = await real<typeof import("../../../../packages/shell/src/ui/card/Card.tsx")>();
  return { ...was, Card: (p: Drawn) => (drawn.push(p), was.Card(p)) };
});

const { cards, enemies, relics, cases, map } = game.content;
const CARDS = Object.keys(cards), KEEPSAKES = [...Object.keys(relics), ...Object.values(KIT)];
const lacks = (of: readonly string[], has: (id: string) => boolean): readonly string[] => of.filter((id) => !has(id));
/** Pairs of `all` drawn alike: the share of what either fills that both do, over `most`. */
const alike = (all: readonly (readonly [string, readonly boolean[]])[], most: number): readonly string[] =>
  all.flatMap(([a, one], i) => all.slice(i + 1).flatMap(([b, two]) => {
    let both = 0, either = 0;
    for (let k = 0; k < one.length; k++) (one[k]! && two[k]! ? both++ : 0, one[k]! || two[k]! ? either++ : 0);
    return both / either > most ? [`${a} and ${b}: ${(both / either).toFixed(2)}`] : [];
  }));

describe("every thing of the game is whole", () => {
  it("each card has its words, its picture, its act and a line for every effect; each foe its blows; each keepsake and event a picture; each a page of the wiki", () => {
    const ask = shellAskFile(game, "delve", MANIFEST.title, terms), pages = new Set([...ask.pages, ...ask.later!].map((p) => p.id));
    const nothing = (kind: "event" | "relic") => (kind === "event" ? art.standIn("event/nobody_drew_this") : art.standIn(keepsakeArt("nobody_drew_this")))({ w: 96, h: 96 });
    expect({
      words: lacks(CARDS, (id) => cards[id as never]!.name !== "" && (cardText(game, cards[id as never]!, 1) ?? "") !== ""),
      picture: [...lacks(CARDS, (id) => id in TAKES), ...lacks(Object.keys(TAKES), (id) => id in cards)],
      act: [...lacks(CARDS, (id) => id in ACTS), ...lacks(Object.keys(ACTS), (id) => id in cards)],
      // A card that works once the row has fired has an act for that too.
      late: lacks(CARDS.filter((id) => cardData(game, id)?.ops.some((op) => op.op === "roll" || ("after" in op && op.after === true))), (id) => id in SETS),
      line: lacks(Object.keys(OPS), (op) => op in POOL_LINES),
      blows: lacks(Object.keys(enemies), (id) => id.replace("delve_", "") in FOE_BLOWS),
      woken: lacks(Object.values(cases).map((c) => (c.mech![NOISE] as unknown as NoiseCaseData).sends as string), hasHead),
      keepsake: lacks(KEEPSAKES, (id) => art.standIn(keepsakeArt(id))({ w: 96, h: 96 }) !== nothing("relic")),
      event: lacks(EVENTS.map((e) => e.id), (id) => art.standIn(`event/${id}`)({ w: 96, h: 96 }) !== nothing("event")),
      stop: lacks(Object.keys(map!.kinds), (kind) => kind in mapGlyphs()),
      glyph: lacks(GLYPHS, (g) => ((x) => /<(path|circle|rect)\b/.test(x.svg) && /^[A-Z][a-z]+/.test(x.title))(glyphs[g as keyof typeof glyphs])),
      wiki: [...lacks(CARDS, (id) => pages.has(`c:${id}`)), ...lacks(Object.keys(enemies), (id) => pages.has(`e:${id}`)), ...lacks(Object.keys(relics), (id) => pages.has(`r:${id}`))],
    }).toEqual({ words: [], picture: [], act: [], late: [], line: [], blows: [], woken: [], keepsake: [], event: [], stop: [], glyph: [], wiki: [] });
  });

  it("each sign a foe may set has a drawing, a title and a sentence, whatever it is on", () => {
    const names = { foe: () => "Lake Eel", thing: () => "Lampstone" };
    for (const kind of Object.keys(SIGN) as SignKind[]) {
      expect(glyphs[SIGN[kind].glyph], kind).toBeDefined();
      for (const on of [{ block: 1 }, { block: 1, to: 2 }, { card: 3 }, { light: 4 }] as const) {
        const [said] = signsListed([{ foe: 1, kind, on, n: 12 }], names);
        expect(said!.title.length, kind).toBeGreaterThan(3);
        expect(said!.line, kind).toMatch(/^\S.*\.$/);
        expect(said!.line, kind).not.toMatch(/undefined|null/);
      }
    }
  });
});

// 2026-12-12: Light the Room was told from the Lampstone by nobody. 2026-12-22: the Loose Floorboard was a lit lantern, and Hard Hat
// and Stone Annex shared one picture. 2026-12-23: of 120 cards 95 had another that covered three quarters of the same shape.
describe("no two things have one drawing", () => {
  it("not two keepsakes, two events, two signs or two ways a foe marks her", () => {
    const drawn = {
      keepsake: KEEPSAKES.map((id) => art.standIn(keepsakeArt(id))({ w: 96, h: 96 })), event: EVENTS.map((e) => art.standIn(`event/${e.id}`)({ w: 312, h: 156 })),
      glyph: GLYPHS.map((g) => glyphs[g].svg), title: GLYPHS.map((g) => glyphs[g].title),
    };
    for (const [kind, all] of Object.entries(drawn)) expect(all.filter((x, i) => all.indexOf(x) !== i).length, kind).toBe(0);
  });

  it("not two cards' pictures in black, at the size of a card in the hand", () => {
    /** What a picture is about: all that stands in it but the ground. */
    class Subject extends Scene {
      override rock(): this { return this; }
      override earth(): this { return this; }
      override ridge(): this { return this; }
    }
    const EMPTY = "#FF00FF", sky = new Set([EMPTY, tone(EMPTY, 1)]), hand: Window = { w: 154, h: 48, tall: 41, under: 3 };
    const black = (take: Take): readonly boolean[] => {
      const { scene, eye } = framed(take, hand.w, hand.h), s = new Subject();
      scene(s);
      const parts = seen(s, eye, hand, [EMPTY, EMPTY, EMPTY, EMPTY]);
      for (;;) {
        const next = parts.next();
        if (next.done) return next.value.pixels.map((ink) => !sky.has(ink));
      }
    };
    expect(alike(Object.entries(TAKES).map(([id, take]) => [id, black(take)]), 0.75)).toEqual([]);
  });

  // As asked, 2026-12-24: only the plain Cairn is the three stones, and in black alone no two things have one outline.
  it("not two things that stand: only walls share a drawing, and lights, and no two drawings have one outline", () => {
    const looks = new Map<string, string[]>();
    for (const id of CARDS.filter((x) => !(game.content.notOffered ?? []).includes(x as never))) {
      const data = cardData(game, id);
      if (data === null || data.wall !== undefined || !["stands", "spike"].includes(data.kind)) continue;
      const look = lookOfData(data);
      if (look !== "lamp") looks.set(look, [...(looks.get(look) ?? []), id]);
    }
    expect([...looks.values()].filter((ids) => ids.length > 1)).toEqual([]);
    /** Which cells of a picture 28 across its outline fills, stood on its foot: a phone's column beside the row. */
    const outline = (look: (typeof STAND_LOOKS)[number], side = 28): readonly boolean[] => {
      const r = construction(look), k = Math.max(r.w, r.h) / side, left = (side - r.w / k) / 2;
      return Array.from({ length: side * side }, (_, i) => {
        const x = Math.floor(((i % side) - left + 0.5) * k), y = Math.floor(r.h - (side - Math.floor(i / side) - 0.5) * k);
        return x >= 0 && x < r.w && y >= 0 && y < r.h && r.pixels[y * r.w + x] !== "";
      });
    };
    expect(alike(STAND_LOOKS.map((look) => [look, outline(look)]), 0.88)).toEqual([]);
  });
});

type Printed = Parameters<typeof shared>[0];
describe("a card's words", () => {
  const t = courseTuning(game), start = game.content.tuning.starterTier!, levels = Array.from({ length: game.content.tuning.topTier! - start + 1 }, (_, i) => i);
  /** Every card at every level, as its face says it. */
  const every: readonly (Printed & { readonly wide: number })[] = Object.values(cards).flatMap((d) => {
    const data = cardData(game, d.id);
    return (data === null ? [0] : levels).map((i) => ({ title: d.name, plus: "+".repeat(i), rarity: d.rarity, wide: data === null ? 1 : cardWidth(d, data, t), ...(data === null ? { first: "", rest: [] } : faceWords(d.name, data, start + i, t)) }));
  });
  const says = (c: Printed): string => `${c.title}${c.plus}`;
  const windowOf = (w: number, h: number) => {
    const b = boxFor({ w, h }, "desk", true);
    if (!b.ok) throw new Error("no box");
    return { l: fightLayout(b.box, [1], 0, 4), glass: h / b.box.size.h };
  };

  // As asked, 2026-12-23: words, none under 16 px at 1728 wide, in the hand, in a list and laid on the course; a list may scroll, it
  // may not shrink a card.
  it("are 16 px or more at 1728 wide in a hand to twelve blocks, in a list and laid, and none is past its face", () => {
    const { l, glass } = windowOf(1728, 934), small: string[] = [];
    // The level above the forge's last comes of a row alone, and says one number more.
    const read = (where: string, wide: number | null, size: { readonly w: number; readonly h: number }, short?: "first") => {
      for (const c of every.filter((x) => (x.plus ?? "").length < 3 && x.first !== "" && (wide === null || x.wide === wide))) {
        const at = shared(c, size, short);
        if (at.px * glass < 16 || at.past > 1 || (short === undefined && wide === null && at.lines < c.rest.length)) small.push(`${says(c)}, ${where}: ${at.px} px, ${at.past} past`);
      }
    };
    for (const n of [5, 12]) read(`a hand of ${n}`, 1, handFull(handSlots(l, Array<number>(n).fill(1))[0]!));
    for (const wide of [2, 3]) read(`a hand, ${wide} wide`, wide, handFull(handSlots(l, [wide, 1, 1, 1, 1, 1, 1, 1])[0]!));
    for (const wide of [1, 2, 3]) read("laid", wide, laidBox(cellAt(l.course, 1, wide)), "first");
    read("a list", null, LISTED);
    expect(small).toEqual([]);
  });

  // Regression (2026-12-24): The King's third turn dealt fifteen cards on sixteen places. A name of one that came up fitted there at no
  // size, and that threw: the page stopped, and stopped again at every reload of the run. A hand has no top.
  it("hold its name whole on one line at every level, in every hand of every window and on a phone's faces, and as large once the card comes up", () => {
    const least = lineNameSteps(readsAt(96, 200).name).at(-1)!.px, wrong: string[] = [];
    for (const [w, h] of [[1728, 934], [1440, 900], [1024, 768]] as const) for (const { l } of [windowOf(w, h)]) for (const n of [1, 5, 10, 12, 15, 16, 20, 40]) for (const wide of [1, 2, 3].filter((k) => k <= n)) {
      const place = handSlots(l, [wide, ...Array<number>(n - wide).fill(1)])[0]!, full = handFull(place), reads = handReads(l, n);
      for (const c of every.filter((x) => x.wide === wide)) {
        const up = raisedWidth({ title: c.title, plus: (c.plus ?? "").length, upgraded: (c.plus ?? "") !== "", rarity: c.rarity, first: c.first, text: c.rest.join("\n") }, place, true, reads);
        const [rests, raised] = [full.w, up].map((across) => titleOn(c, { w: across, h: full.h }, reads).px) as [number, number];
        if (Math.min(rests, raised) <= least || raised < rests) wrong.push(`${says(c)} in ${n} at ${w} by ${h}: ${rests}, raised ${raised}`);
      }
    }
    for (const s of PHONE_SIZES) for (const { face } of [phoneNightLayout(s, { cards: 1, picked: RAISE }), phoneNightLayout(s, { cards: 3 })]) wrong.push(...every.filter((c) => titleOn(c, face).px <= least).map((c) => `${says(c)} on ${face.w} by ${face.h}`));
    expect(wrong).toEqual([]);
  });
});

// As asked, 2026-12-25: Settings, TEXT makes the words of a hand larger, all of it at one size, as far as its wordiest card still says
// all it says at the normal size and keeps half its picture. Every card, forged as far as it goes, dealt five at a time.
it("at every step of TEXT the words of a hand are of one size, and its wordiest card stands whole", () => {
  const forged = CARDS.filter((id) => cardData(game, id) !== null), broken: string[] = [];
  const at = boxOf("desk", { w: 1728, h: 934 });
  let grew = 0, hands = 0;
  const handAt = (deck: readonly string[], text: "normal" | "large" | "largest") => {
    const store = storeAt({ inner: encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: true, tier: game.content.tuning.topTier ?? 1 })), relics: [], flags: [], hp: 70 }, 7), row: [] });
    store.setSettings({ text });
    drawn.length = 0;
    pageOf(store, "desk", at);
    return (drawn as Drawn[]).filter((x) => x.zone === "hand").map((x) => ({ ...drawnAs(x, x.reads as Reads, false), name: x.face.title, asked: (x.reads as Reads).words }));
  };
  for (let i = 0; i < forged.length; i += 5, hands++) {
    const deck = [0, 1, 2, 3, 4].map((k) => forged[(i + k) % forged.length]!), text = hands % 2 === 0 ? "largest" : "large", normal = handAt(deck, "normal"), hand = handAt(deck, text);
    expect([normal.length, hand.length]).toEqual([5, 5]);
    hand.forEach((x, k) => (x.px !== hand[0]!.asked || x.lines < normal[k]!.lines || x.past > 0 || 2 * x.high < normal[k]!.high) && broken.push(`${x.name}, ${text}: ${x.px} of ${hand[0]!.asked} px, ${normal[k]!.px} of ${normal[0]!.asked} at normal, ${x.lines} lines, ${x.past} past`));
    if (hand[0]!.px > normal[0]!.px) grew++;
  }
  expect(broken).toEqual([]);
  expect(grew).toBeGreaterThan(hands / 2);
});

describe("a card named by another thing", () => {
  const quoted = (x: string): string => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), byLength = Object.values(cards).sort((a, b) => b.name.length - a.name.length);
  /** The cards a text names, read here by themselves: the longest name first, none inside another thing's name. */
  const named = (text: string): readonly string[] => {
    let left = [...Object.values(relics), ...EVENTS, ...Object.values(enemies), ...Object.values(cases)].reduce((x, y) => x.split(y.name).join("~"), text);
    return byLength.flatMap((c) => {
      const without = left.replace(new RegExp(`(?<![\\w-])${quoted(c.name)}s?(?![\\w-])`, "g"), "~"), has = without !== left;
      left = without;
      return has ? [c.id as string] : [];
    }).sort();
  };
  /** The cards whose names stand as words of their own on a page, each saying what it is when pointed at. */
  const shown = (page: string): readonly string[] => [...new Set([...page.matchAll(/<span( [^>]*data-names-card="([^"]+)"[^>]*)>/g)].map(([, tag, id]) => (expect(tag, id).toMatch(/data-tip-line="[^"]+"/), id!)))].sort();
  const keys = (key: string | undefined): readonly string[] => [...new Set((key ?? "").split(",").flatMap((k) => (k === "" ? [] : [k.split(":")[0]!])))].sort();

  // Regression (a first-time player, 2026-12-22): the Two-Headed Hammer on offer said "Each edge a Temper lifts fires once more", and
  // nothing on the page said what a Temper is.
  it("shows itself when its name is pointed at or held: a keepsake's, an event's, a wager's", () => {
    const naming = Object.values(relics).filter((r) => named(r.says ?? "").length > 0), s = frame(FRAME.trader);
    expect(naming.map((r) => r.name)).toContain("Two-Headed Hammer");
    for (const r of Object.values(relics)) for (const words of [namedIn(r.says ?? ""), takeWords({ name: r.name, text: r.says ?? "" })]) expect(keys(words.extra?.key), r.name).toEqual(named(r.says ?? ""));
    naming.forEach((r, i) => {
      const offered = { ...s, inner: { ...s.inner, screen: { screen: "reward", queue: [{ choice: "prizeRelic", options: [r.id] }], later: [], followUps: [], bossClosed: false } } } as unknown as DelveState;
      expect(shown(draw(offered, FORMS[i % 2]!)), r.name).toEqual(named(r.says ?? ""));
    });
    EVENTS.forEach((e, i) => {
      const at = eventAt(e.id, { act: e.acts[0]!, gold: 300 }), ev = engine.observe(at).event!, page = draw(at, FORMS[i % 2]!);
      // One that is dug says its cards in words; the others show each as a small card.
      if (e.dig !== undefined) expect(shown(page), e.id).toEqual(named(ev.opening ?? ""));
      else expect([...new Set([...page.matchAll(/data-sign-card="([^"]+)"/g)].map((m) => m[1]!))].sort(), e.id).toEqual(named([ev.opening ?? "", ...ev.choices.flatMap((c) => [c.label, c.price, c.gives])].join(" | ")));
    });
    const store = storeAt(s) as unknown as Store<GameShape>;
    for (const [id, deal] of Object.entries(DEALS)) {
      const card = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(DEALS_DRESS.Card, { deal: { id, ...deal } as never, held: false, won: 0, phone: false })));
      expect([shown(card), keys(String(DEALS_DRESS.shows!({ id, ...deal } as never)?.key ?? ""))], deal.name).toEqual([named(deal.face), named(deal.face)]);
    }
  });
});

describe("the wiki's box", () => {
  const ask = shellAskFile(game, "delve", MANIFEST.title, terms), file = parseAskFile(JSON.parse(JSON.stringify(ask)))!, compiled = compileTerms(terms, MANIFEST.title);

  // Regressions (2026-12-21, 12-22): "How do I get a shield?" was answered with "The rules say nothing on that", "How do I upgrade a
  // card?" with Ravenous, "rest" with what a tier is, and "boss", "map" and "shop" with nothing.
  it("opens the page that answers a question in a player's own words, and says there what a foe does", () => {
    for (const [page, ...asked] of [
      ["t:guard", "How do I get a shield?", "Why did the monster hit me through my shield?"], ["t:rise", "Why did it hit harder?"], ["t:exposed", "What is vulnerable?"], ["t:shaken", "How do I make a foe weaker?"],
      ["t:cracks", "Is there poison?"], ["t:width", "What does a card cost?", "Is there mana or energy?"], ["u:run.healing", "How do I heal?", "heal"], ["u:run.rest", "rest", "sleep"], ["u:run.boss", "boss"], ["u:run.map", "map"],
      ["u:run.trader", "shop", "How do I remove a card?"], ["u:run.hard-fight", "elite"], ["u:run.event", "event"], ["u:run.ends", "How do I win?"], ["t:used-up", "What does exhaust mean?"], ["t:forge", "How do I upgrade a card?"],
      ["t:gold", "How do I get money?"], ["t:keepsake", "Are there relics?"], ["t:arrival", "Why did another monster come?"], ["t:snap", "Why did it hit me back?"], ["t:rime", "What does frozen mean?"],
      ["u:course.draw", "How many cards do I draw?"], ["e:delve_wolf", "What does the wolf do?"], ["e:delve_maren", "What does the Mason do?"],
    ] as const) for (const q of asked) expect([q, answerLocal(q, file, compiled).pages[0]]).toEqual([q, page]);
    for (const a of ["Bite", "Tear", "Howl"]) expect(answerLocal("What does the wolf do?", file, compiled).answer).toContain(`\n${a}: `);
  });

  // Regression (2026-12-22): "How do I heal?" stood on its page and the box gave another answer to it.
  it("answers each question of the wiki's own with its own answer, in every wording it lists, with the wiki file read and without", () => {
    for (const pages of [file.pages, termPages(terms)]) for (const x of pages.flatMap((q) => q.questions ?? [])) for (const q of [x.q, ...(x.also ?? [])]) expect([q, questionAsked(q, pages, compiled)?.question.id]).toEqual([q, x.id]);
  });

  it("calls a control of the page what the page calls it, where an answer sends a player to one", () => {
    const answer = (id: string): string => Object.values(QUESTIONS).flat().find((q) => q.id === id)!.a;
    expect(answer("why-lost")).toContain(`Press ${ASKS} `);
    expect(cornerKey(/or (\w),/.exec(answer("see-deck"))![1]!)).toBe("deck");
    for (const id of ["try-again", "leave-a-fight", "on-hard"]) expect(answer(id), id).toContain("UNDO");
  });

  // LN670, LN671 (2026-12-20): many players skip the story.
  it("says neither the game's title nor its mountain's name", () => {
    for (const said of [JSON.stringify(ask.pages), JSON.stringify(terms.terms)]) for (const name of [MANIFEST.title, MOUNTAIN]) expect(said).not.toContain(name);
  });
});
