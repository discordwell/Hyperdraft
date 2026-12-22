// The fight teaches its own gesture (early slice, verifier r1): finding 2, a new player could not find how to lay a card
// (a card with one play played at a press, its tooltip said only "Play Headbutt on Yard Bull", a flatcar had no
// tooltip, and the card's words said "Couple:" with nothing saying how); finding 3, Open Her Up's "Highball now: the
// whole train runs again" ran no car when played before the cards laid that turn had coupled, and nothing said so;
// finding 5, a day with one way on goes straight into its fight, the chart unseen, and the fight said nothing of where
// the player was.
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
import { trainTuning } from "../../mechanics/train/tuning.ts";
import { handLine, playsHighball, whereTip } from "../fight.tsx";
import { deadCar } from "../table.tsx";
import type { Shape } from "../shape.tsx";
import { terms } from "../../wiki/terms.ts";
import { closingOf } from "../said.ts";
import client from "../index.tsx";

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
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("1440 by 900 is a size of the grid");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** All the wiki says of a term, its popout first: what a marked word on a card opens. */
const said = (id: string): string => terms.terms.filter((t) => t.id === id).flatMap((t) => [t.short, ...t.page]).join(" ");

const unescape = (s: string): string => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

describe("the first fight teaches how a card is laid", () => {
  const m = drawn("fight");

  it("says on each hand card that a drag plays it and a drag onto a empty carriage lays it", () => {
    const tips = [...m.matchAll(/data-tip="([^"]*)" data-tip-line="([^"]*)"[^>]*data-fan="hand"/g)].map((x) => unescape(x[2]!));
    // T7 r1 integrator: no press alone plays a card (the shell's hand and drag specs), so no tooltip says one does; a
    // press picks it up and a press on its target plays it (T7 r1 p1, first-timer 3).
    expect(tips.filter((t) => /\bpress it to play\b/i.test(t))).toEqual([]);
    const hand = tips.filter((t) => /^Drag it (up|onto .+), or press it and then .+, to play it\./.test(t));
    expect(hand.length).toBeGreaterThan(0);
    for (const t of hand) expect(t).toContain("Or put it on a empty carriage the same way: it couples on when you end the turn");
  });

  it("gives each empty carriage a tooltip that says how a card gets there", () => {
    const free = [...m.matchAll(/<span[^>]*data-tip="(Carriage \d+: free)" data-tip-line="([^"]*)"[^>]*data-free-flatcar="\d+"/g)];
    expect(free.length).toBeGreaterThan(0);
    for (const x of free) expect(unescape(x[2]!)).toContain("Drag a card from your hand onto it");
  });

  // The words a card marks are the wiki's terms (kit, 2026-12-22): the popout says it, and its page how by hand.
  it("says in Couple's, flatcar's and Lay's own words how a card is coupled", () => {
    const short = (id: string) => terms.terms.find((t) => t.id === id)!.short;
    expect(short("couple")).toContain("Lay it on a free flatcar, and it couples when you end your turn.");
    expect(short("flatcar")).toContain("Lay a card on a free one and it couples when you end your turn.");
    expect(said("lay")).toContain("Drag the card onto a free flatcar, or tap the card and then the flatcar.");
  });
});

describe("a highball played from the hand", () => {
  it("is Open Her Up's play, at both tiers, and no starter's", () => {
    expect(playsHighball("open_her_up", 0)).toBe(true);
    expect(playsHighball("open_her_up", 1)).toBe(true);
    expect(playsHighball("headbutt", 0)).toBe(false);
  });

  it("says how many carriages it runs now, and that cards laid this turn couple after it", () => {
    const line = (p: { target: string | null; lays: number; highball: boolean; coupled: number }) => handLine({ ...p, plays: 1, aimed: false });
    expect(line({ target: null, lays: 1, highball: true, coupled: 0 })).toContain("Its highball runs no car: none is coupled yet. Cards laid this turn couple on after it");
    expect(line({ target: "Yard Bull", lays: 1, highball: false, coupled: 0 })).toBe("Drag it onto Yard Bull, or press it and then Yard Bull, to play it. Or put it on a empty carriage the same way: it couples on when you end the turn and activates by itself every turn.");
  });

  // Regression (T7 r2 looker-rules 3): the card's tooltip and its keyword left out the Cinder each car it runs throws,
  // and the keyword gave the whistle's cost and time alone, which a highball from the hand does not have.
  it("says the Cinder each carriage it runs throws, and its word's page says what a card's own highball costs and when it runs", () => {
    const line = (coupled: number) => handLine({ target: null, lays: 0, highball: true, coupled, plays: 1, aimed: false });
    expect(line(2)).toContain("Its highball runs the 2 carriages coupled now, and each throws a Cinder onto your next draw.");
    expect(line(1)).toContain("Its highball runs the carriage coupled now, and it throws a Cinder onto your next draw.");
    expect(said("highball")).toContain("Each carriage that ran throws one Cinder onto your next draw.");
    expect(said("highball")).toContain(`It costs ${trainTuning(game).highball} energy`);
    expect(said("highball")).toContain("Playing Open Her Up is a highball too: at once, for the card's own cost.");
  });
});

// Regression (T7 r2 first-timer 10): a Cinder's and the Ear Tag's tooltips said their car fires by itself every turn.
describe("a junk card laid", () => {
  it("says it couples on as a dead carriage that activates nothing", () => {
    expect(deadCar("cinder")).toBe(true);
    expect(deadCar("ear_tag")).toBe(true);
    expect(deadCar("headbutt")).toBe(false);
    const line = handLine({ target: null, lays: 1, highball: false, coupled: 0, plays: 0, aimed: false, dead: true });
    expect(line).toBe("Drag it onto a free flatcar, or press it and then the flatcar: it couples on when you end the turn as a dead car. It fires nothing, and it stays out of your draw for the rest of the fight.");
    expect(line).not.toContain("activates by itself");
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

// T7 r1 p1, looker-rules 2: each fight's closing line was said only in the narration, and no page drew it.
describe("the reward after a fight", () => {
  it("says the fight's closing line under its name, by who says it", () => {
    const close = closingOf("a1_gate");
    expect(close).toEqual({ by: "Daisy", text: "Tell him it was open." });
    const m = unescape(drawn("reward"));
    expect(m).toContain('data-said="close"');
    expect(m).toContain("Tell him it was open.");
  });
});
