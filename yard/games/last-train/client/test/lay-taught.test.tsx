// The words a fight says of its own gesture, beside the first fight's lesson (lesson.test.tsx) (early slice, verifier r1):
// finding 2, a new player could not find how to lay a card (a card with one play played at a press, its tooltip said only
// "Play Headbutt on Yard Bull", a flatcar had no tooltip, and the card's words said "Couple:" with nothing saying how);
// finding 3, Open Her Up's "Highball now: the whole train runs again" ran no car when played before the cards laid that
// turn had coupled, and nothing said so; finding 5, a day with one way on goes straight into its fight, the chart unseen,
// and the fight said nothing of where the player was.
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/lay-taught.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, card, fight } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import { cardTextAt, legalActions, relicText, step } from "../../../../packages/core/src/index.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { idleNow } from "../../mechanics/train/idle.ts";
import { trainTuning } from "../../mechanics/train/tuning.ts";
import { handCinders, handLine, playsHighball, whereTip } from "../fight.tsx";
import { SIGN_SAYS } from "../foe-signs.ts";
import { deadCar, flatcarCards, laysOf, presentedHand } from "../table.tsx";
import type { Model, Shape } from "../shape.tsx";
import { drawnAt, frameOf } from "./page-at.tsx";
import { entries } from "../../wiki/entries.ts";
import { hints } from "../../wiki/hints.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { terms } from "../../wiki/terms.ts";
import client from "../index.tsx";
import { Ticket } from "../taught.tsx";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";

/** A scripted frame loaded as the graphics loop loads it, and its page's markup at 1440 by 900. */
export function drawn(id: string): string {
  const f = client.frames.scripted().find((x) => x.id === id);
  if (f === undefined) throw new Error(`no scripted frame ${id}`);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.save as Shape["state"]);
  store.settleNow();
  client.frames.place(f.tags, (i) => store.send(i));
  store.settleNow();
  const b = boxFor({ w: 1440, h: 900 }, "desk", true);
  if (!b.ok) throw new Error("1440 by 900 is a size of the grid");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** All the wiki says of a term, its popout first: what a marked word on a card opens. */
const said = (id: string): string => terms.terms.filter((t) => t.id === id).flatMap((t) => [t.short, ...t.page]).join(" ");

const unescape = (s: string): string => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

describe("a fight says how a card is laid", () => {
  const m = drawn("fight");

  it("says on each hand card that a drag plays it and a drag onto an empty carriage lays it", () => {
    const tips = [...m.matchAll(/data-tip="([^"]*)" data-tip-line="([^"]*)"[^>]*data-fan="hand"/g)].map((x) => unescape(x[2]!));
    // T7 r1 integrator: no press alone plays a card (the shell's hand and drag specs), so no tooltip says one does; a
    // press picks it up and a press on its target plays it (T7 r1 p1, first-timer 3).
    expect(tips.filter((t) => /\bpress it to play\b/i.test(t))).toEqual([]);
    const hand = tips.filter((t) => /^Drag it (up|onto .+) to play it\b/.test(t));
    expect(hand.length).toBeGreaterThan(0);
    for (const t of hand) expect(t).toContain(", or onto an empty carriage to couple it.");
  });

  it("gives each empty carriage a tooltip that says how a card gets there", () => {
    const free = [...m.matchAll(/<span[^>]*data-tip="(Carriage \d+: empty)" data-tip-line="([^"]*)"[^>]*data-free-flatcar="\d+"/g)];
    expect(free.length).toBeGreaterThan(0);
    for (const x of free) expect(unescape(x[2]!)).toContain("Drag a card from your hand onto it");
  });

  // The words a card marks are the wiki's terms (kit, 2026-12-22): the popout says it, and its page how by hand.
  it("says in Couple's and carriage's own words how a card is coupled", () => {
    const short = (id: string) => terms.terms.find((t) => t.id === id)!.short;
    expect(short("couple")).toContain("Put it on an empty one, and it activates as you end your turn");
    expect(short("carriage")).toContain("The card you couple there activates as you end your turn");
    expect(said("couple")).toContain("Drag the card onto an empty carriage, or tap the card and then the carriage.");
  });
});

// Regression (a stranger's first run, 2026-12-23): "Drag, Cinder, pass, lay, couple and activate all came in the first two
// fights", and lay and couple were two words for one thing.
describe("the words for a card on a carriage and for the train at work", () => {
  const LAY = /\b(?:lay|lays|laid|laying)\b/i;
  // The Revival Tent's "Pass the plate" is a collection's, and the repo men's "Pass the Bag" a move's name.
  const PASS = /\bpass(?:es)?\b(?! the (?:plate|bag))/i;
  /** Every one of these that says such a word, by where it stands. */
  const says = (words: RegExp, of: readonly (readonly [string, string])[]): string[] => of.filter(([, text]) => words.test(text)).map(([at, text]) => `${at}: ${text}`);
  const ctx = { game, combat: null };
  const onCards = [
    ...Object.values(game.content.cards).flatMap((c) => [0, 1].map((tier) => [`${c.name}, ${tier}`, cardTextAt(ctx, c, tier)] as const)),
    ...Object.values(game.content.relics).map((r) => [r.name, relicText(ctx, r)] as const),
  ];
  const signs = Object.entries(SIGN_SAYS).map(([id, { title, line }]) => [id, `${title}. ${line}`] as const);
  const popouts = terms.terms.map((t) => [t.id, t.short] as const);

  it("are couple and activate on every card, fitting and sign, and in what a marked word opens", () => {
    expect(says(LAY, [...onCards, ...signs, ...popouts])).toEqual([]);
    expect(says(PASS, [...onCards, ...signs, ...popouts])).toEqual([]);
  });

  it("are the same on every page of a run, under the pointer and read aloud, by mouse and by finger", () => {
    for (const { id } of client.frames.scripted().filter((f) => f.save !== null)) {
      for (const [form, size, kind] of [["desk", { w: 1728, h: 934 }, "mouse"], ["phone", { w: 844, h: 390 }, "touch"]] as const) {
        const { markup } = drawnAt(id, size, form, kind);
        const said = [...markup.matchAll(/ (?:data-tip|data-tip-line|aria-label)="([^"]*)"|>([^<]+)</g)].map((m) => [`${id}, ${form}`, unescape(m[1] ?? m[2]!)] as const);
        expect(says(LAY, said)).toEqual([]);
        expect(says(PASS, said)).toEqual([]);
      }
    }
  });

  it("are couple in the wiki's own words", () => {
    const pages = terms.terms.flatMap((t) => t.page.map((line) => [t.id, line] as const));
    const answers = Object.values(QUESTIONS).flat().map((x) => [x.id, `${x.q} ${x.a}`] as const);
    expect(says(LAY, [...pages, ...answers, ["entries", JSON.stringify(entries)], ["hints", JSON.stringify(hints)]])).toEqual([]);
  });
});

describe("a highball played from the hand", () => {
  it("is Open Her Up's play, at both tiers, and no starter's", () => {
    expect(playsHighball("open_her_up", 0)).toBe(true);
    expect(playsHighball("open_her_up", 1)).toBe(true);
    expect(playsHighball("headbutt", 0)).toBe(false);
  });

  it("says how many carriages it activates now, and that the cards coupled this turn come after it", () => {
    const line = (p: { target: string | null; lays: number; highball: boolean; coupled: number }) => handLine({ ...p, plays: 1, aimed: false });
    expect(line({ target: null, lays: 1, highball: true, coupled: 0 })).toContain("Its Highball activates no carriage: none holds a card yet. Cards you coupled this turn come after it");
    expect(line({ target: "Yard Bull", lays: 1, highball: false, coupled: 0 })).toBe("Drag it onto Yard Bull to play it, or onto an empty carriage to couple it.");
  });

  // Regression (T7 r2 looker-rules 3): the card's tooltip and its keyword left out the Cinder each car it runs drops,
  // and the keyword gave the whistle's cost and time alone, which a highball from the hand does not have.
  it("says the Cinders it drops, none from the better card, and its word's page says what a card's own highball costs and when it runs", () => {
    const line = (coupled: number, tier = 0, fewer = 0) => handLine({ target: null, lays: 0, highball: true, cinders: handCinders("open_her_up", tier, coupled, fewer), coupled, plays: 1, aimed: false });
    expect(line(3)).toContain("Its Highball activates 3 carriages.\nIt drops 3 Cinders into your ash pan.");
    expect(line(1)).toContain("Its Highball activates 1 carriage.\nIt drops 1 Cinder into your ash pan.");
    for (const none of [line(3, 1), line(1, 0, 1)]) expect(none).toContain(".\nIt drops no Cinder into your ash pan.");
    expect(said("highball")).toContain("It drops one Cinder for every carriage that activated");
    expect(said("highball")).toContain(`It costs ${trainTuning(game).highball} energy`);
    expect(said("highball")).toContain("Playing Open Her Up is a Highball too: at once, for the card's own cost.");
  });
});

describe("a card that works on carriages, played before any is coupled", () => {
  /** A first turn with this card alone in the deck, and its plays. */
  const first = (key: CardKey, tier: 0 | 1) => fightStart(game, { caseId: fight("a1_heelers"), deck: Array.from({ length: 5 }, () => ({ card: card(key), tier })), relics: [], hp: 60, maxHp: 80, flatcars: 5, seed: 11 });
  /** What a play can change: her health and Block, the foes, the train and the draw. */
  const stands = (s: ReturnType<typeof first>): unknown => {
    const enc = s.screen.screen === "encounter" ? s.screen.enc : null!;
    const { heat, drag, cars, alight, cows, next } = trainOf(s)!;
    return { hp: s.run.hp, block: enc.player.block, foes: enc.enemies.map((e) => [e.hp, e.block, e.statuses]), train: { heat, drag, cars, alight, cows, next }, unseen: enc.piles.unseen.length };
  };

  // Regression (a player's run, 2026-12-23): Kerosene+ was played on eight cards laid and not coupled yet, and went to the
  // discard pile without a word.
  it("says it does nothing, where the engine then does nothing", () => {
    const IDLE = "No carriage is coupled yet, so played now it does nothing.";
    const idle: string[] = [];
    for (const key of CARD_KEYS)
      for (const tier of [0, 1] as const) {
        const s = first(key, tier);
        const play = legalActions(game, s).flatMap((a) => (a.action.t === "play" ? [a.action] : []))[0];
        const why = play === undefined ? null : idleNow(game, s, play.card);
        if (play === undefined || why === null) continue;
        idle.push(key);
        expect(why).toBe(IDLE);
        const r = step(game, s, play);
        if (!r.ok) throw new Error(r.rejected.reason);
        expect(stands(r.state), `${key} at tier ${tier}`).toEqual(stands(s));
      }
    expect(idle).toContain("kerosene");
    expect(handLine({ plays: 1, target: null, lays: 1, highball: false, coupled: 0, aimed: false, idle: IDLE })).toContain(IDLE);
  });
});

// Regression (played, 2026-12-22): a tooltip opened over the line that spoke of the same thing, whose foot stood out below it.
describe("the sight's line", () => {
  it("gives way while a foe's own tooltip is open, and to no other", () => {
    const within = (part: string) => ({ closest: (at: string) => (at === part ? {} : null) }) as unknown as HTMLElement;
    const stands = () => renderToStaticMarkup(createElement(Ticket, { line: "Press a foe", rect: { x: 0, y: 0, w: 1, h: 1 }, points: { side: "down", at: 0 } })) !== "";
    const read = (el: HTMLElement) => tips.hold({ id: 1, words: { title: "", line: "" }, el, from: el, page: null }, "mouse");
    expect(stands()).toBe(true);
    read(within("[data-control=aim-sight]"));
    expect(stands()).toBe(false);
    read(within(".elsewhere"));
    expect(stands()).toBe(true);
    tips.clear();
  });
});

// Regression (T7 r2 first-timer 10): a Cinder's and the Ear Tag's tooltips said their car fires by itself every turn.
describe("a junk card coupled", () => {
  it("promises nothing of its carriage, and says what becomes of it", () => {
    expect(deadCar("cinder")).toBe(true);
    expect(deadCar("ear_tag")).toBe(true);
    expect(deadCar("headbutt")).toBe(false);
    const line = handLine({ target: null, lays: 1, highball: false, coupled: 0, plays: 0, aimed: false, dead: true });
    expect(line).toBe("Drag it onto an empty carriage to couple it. Coupled, it stays out of your draw for the rest of the fight.");
    expect(line).not.toContain("activate");
  });
});

describe("the fight says where it is on the line", () => {
  it("draws the day of the act on its run bar, its place and today's fight behind a hover", () => {
    const m = drawn("fight");
    const day = /aria-label="Day (\d+) of (\d+)"/.exec(m);
    expect(day).not.toBeNull();
    const tip = whereTip(1, Number(day![1]), "Yard Bull");
    expect(m).toContain(`data-tip="${tip.title}"`);
    expect(tip.line).toMatch(/^Today: Yard Bull\./);
  });
});

// Regression (the kit, 2026-12-22): Swing Coupling couples a card laid over a loaded carriage at once, and the tooltips
// still sent it to an empty carriage and said it couples when you end the turn.
describe("a card that can be coupled on a loaded carriage", () => {
  const line = (p: { lays: number; over: number; aimed?: boolean; touch?: boolean; dead?: boolean }) => handLine({ target: "Yard Bull", highball: false, coupled: 3, plays: 1, aimed: false, ...p });

  it("says so in the hand, by a mouse and by a finger", () => {
    for (const touch of [false, true]) {
      expect(line({ lays: 3, over: 3, touch })).toContain("a loaded carriage to couple it. The old card comes back to your hand.");
      expect(line({ lays: 3, over: 3, touch })).not.toContain("empty");
      expect(line({ lays: 3, over: 1, touch })).toContain("a carriage to couple it. On a loaded one, the old card comes back to your hand.");
      expect(line({ lays: 3, over: 3, aimed: true, touch })).toContain("Yard Bull or a loaded carriage,");
      expect(line({ lays: 3, over: 1, aimed: true, touch })).toContain("Yard Bull or a carriage,");
    }
  });

  it("says on the carriage whose card comes back", () => {
    const { model, markup } = drawnAt("fight-train", { w: 1440, h: 900 }, "desk", "mouse", (st) => {
      const save = frameOf("fight-train").save!;
      st.loadFixture({ ...save, inner: { ...save.inner, run: { ...save.inner.run, relics: [...save.inner.run.relics, "swing_coupling" as (typeof save.inner.run.relics)[number]] } } });
      st.settleNow();
      const model = st.getSnapshot().model as unknown as Model;
      const card = presentedHand(model)!.hand.find((h) => laysOf(model.legal, h.uid).some((x) => x.over === true))!;
      st.send({ kind: "local", msg: { t: "aim", card: card.uid } });
      st.settleNow();
    });
    const loaded = flatcarCards(model).filter((c) => c.coupled !== null);
    expect(loaded.length).toBeGreaterThan(0);
    for (const c of loaded) expect(unescape(markup)).toContain(` here, and ${c.coupled!.name} comes back to your hand.`);
  });
});
