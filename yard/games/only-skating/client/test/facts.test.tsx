// Only Skating's facts and frames (facts.tsx; the plan's unit "frames", run/results/T7/r1/p0/architect.md and
// run/results/T7/r5/p0/architect.md). The frames reach every moment the plan names, none missed; each composed screen
// the art check photographs is one frame, standing where the plan says; every fight of the pack is framed by its id;
// every save loads into the shell's store and draws on the desk and on a phone at every size of the phone grid; every
// number a frame's page marks (`data-value-of`), on the desk and on a phone, is one the facts' truth gives; and every
// status, mark and debt a figure holds is drawn under it. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/facts.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { renderFrame } from "../../../../packages/shell/node/sweep.tsx";
import { PHONE_GRID } from "../../../../harness/targets.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { FrameRecord, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { MOMENT_TAG, encounterTag } from "../../../../packages/shell/src/page.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight, foe } from "../../content/keys.ts";
import { PARK } from "../../content/park.ts";
import { debtTuning } from "../../mechanics/debt/tuning.ts";
import { endTurn, fightOf, lineIn, read } from "../../test/helpers/fight.ts";
import { engine } from "../engine.tsx";
import { script } from "../facts.tsx";
import type { Shape } from "../shape.tsx";
import { COMPOSED, END, FIG, PLATE, composeTag, offerOf, readEnd, readHub, flatPlate } from "../shape.tsx";
import client from "../index.tsx";

const { frames, missed } = script();
const saved = frames.filter((f) => f.save !== null);
const atRest = saved.filter((f) => !f.tags.some((t) => t.startsWith(`${MOMENT_TAG}:`)));
const byId = (id: string): FrameRecord => {
  const f = frames.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f;
};
const obsOf = (f: FrameRecord) => client.engine.observe(f.save as Shape["state"]);

/** A frame's save loaded into the shell's store, and its tags placed, as the graphics loop loads it. */
function loaded(f: FrameRecord): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.save as Shape["state"]);
  store.settleNow();
  client.frames.place(f.tags, (i) => store.send(i));
  store.settleNow();
  return store;
}

/** A frame's page drawn in the phone's box at a size of the phone grid (the client lays its pages out on a phone, FORMS_LAID). */
function onPhone(f: FrameRecord, [w, h]: readonly [number, number]): string {
  const b = boxFor({ w, h }, "phone");
  if (!b.ok) throw new Error(`no phone box at ${w} by ${h}: ${b.reason}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: loaded(f) as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The plate a frame's fight stands on (`StageScene.backdrop`, the key the 3D stage's world is chosen by). */
const plateOf = (f: FrameRecord): string | null => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no desk box at 1440 by 900");
  return client.views.stage(loaded(f).getSnapshot().model, b.box)?.backdrop ?? null;
};

/**
 * The moments the plan's frames unit names, by frame (T4 r4 unit client, 2026-12-20: the line of four kinds; T7 r5: the
 * Last Park and the secret ending, the gods' offer at a Rest as a composed screen): the title
 * and the boards a run on Hard may begin with; the intro's screens; the cold open, its line of three, its landing at each motion level, its deck,
 * its map and a hand of ten; Hard's first hand; a card aimed and played at its foe; the bar of several kinds; a line
 * with Grip open and ridden; Dead Hang holding the closing-in hit; a Bailiff come in for a debt; Act 1's boss with his
 * Bailiff, the counter under the bar, the 720 before and as it lands, and the debt let go; Grabbed, Whistled, Roped;
 * a trick seized; the sand; the Unbending Captain; the cold open's reward, the first parts, the first map, the map with
 * the gods' first offer and with a gift of theirs taken; a Rest with the offer, its rest and its fix; a Stash; the Shop; the map with the harder way and the part it pays;
 * a scene by row (a1-home); Act 1's boss; the ending won and lost.
 */
const NAMED = [
  "title",
  "title-settings",
  "new-run-boards",
  "intro",
  "intro-2",
  "intro-3",
  "fight",
  "fight-line",
  "fight-land-off",
  "fight-land-light",
  "fight-land-lively",
  "fight-deck",
  "fight-map",
  "fight-hand-10",
  "fight-hard",
  "line-bar",
  "line-open",
  "line-ridden",
  "line-held",
  "line-counter",
  "bailiff-in",
  "boss-bailiff",
  "boss-720",
  "boss-720-land",
  "boss-let-go",
  "grabbed",
  "whistled",
  "roped",
  "seized",
  "hard-captain",
  "reward",
  "stash",
  "run",
  "run-deck",
  "run-offer",
  "run-owing",
  "rest-offer",
  "rest",
  "fix",
  "stash-stop",
  "shop",
  "run-harder",
  "reward-part",
  "scene-a1-home",
  "boss-act-1",
  "ending-won",
  "ending-lost",
  // The Last Park (T7 r5; LN613, LN614, LN620, LN621): the 8x4 with Skate with her open, the skate held as it goes, the
  // secret ending, Velvet at 1 and the Receiver stood up.
  "last",
  "last-skate",
  "ending-secret",
  "last-velvet",
  "last-receiver",
] as const;

describe("the scripted frames", () => {
  it("reach every moment, none missed", () => {
    expect(missed).toEqual([]);
  });

  it("hold each moment the plan names", () => {
    const ids = new Set(frames.map((f) => f.id));
    expect(NAMED.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("are the client's", () => {
    expect(client.frames.scripted().map((f) => f.id)).toEqual(frames.map((f) => f.id));
  });

  it("name each composed screen on exactly one frame, and no other", () => {
    const composed = frames.flatMap((f) => f.tags.filter((t) => t.startsWith("compose:")));
    expect(composed.sort()).toEqual(COMPOSED.map(composeTag).sort());
  });

  it("put each composed screen where the plan says", () => {
    const of = (name: (typeof COMPOSED)[number]) => frames.find((f) => f.tags.includes(composeTag(name)))!;
    expect(of("fight").tags).toContain(encounterTag("a1_first_boots"));
    expect(of("hard").tags).toContain(encounterTag("a1_orders"));
    expect(of("boss").tags).toContain(encounterTag("a1_boss"));
    expect((of("run").save as Shape["state"]).run.act).toBe(1);
    expect(of("home").id).toBe("stash");
    expect(of("last").tags).toContain(encounterTag(fight(PARK)));
    expect(of("offer").tags).toContain("page:rest");
  });

  it("open the run on its first choice: the opening stash deals as many parts as the pack draws (LN545)", () => {
    const home = frames.find((f) => f.tags.includes(composeTag("home")))!;
    const parts = client.engine.legal(obsOf(home)).filter((l) => l.key.startsWith("takeRelic:"));
    expect(parts.length).toBe(game.content.firstChoice?.drawRelics);
  });

  it("hold out the gods' offer at a Rest whole: as many blessings as an offer shows, each its own control, and Walk on (LN577, LN597)", () => {
    const offer = frames.find((f) => f.tags.includes(composeTag("offer")))!;
    const acts = offerOf(obsOf(offer)).map((h) => readHub(h.key as string)?.t);
    expect(acts.filter((t) => t === "take").length).toBe(debtTuning(game).shown);
    expect(acts).toContain("walk");
  });

  it("compose the Last Park with Skate with her open beside the landings, Velvet at 1 and every blessing held free and clear (LN613, LN620, LN621)", () => {
    const last = byId("last");
    const o = obsOf(last);
    const ends = client.engine.legal(o).map((l) => readEnd(l.key)?.t);
    expect(ends).toContain("skate");
    expect(ends).toContain("land");
    expect(o.gods.places.every((p) => p.blessing !== null)).toBe(true);
    expect(o.gods.owed).toHaveLength(0);
    // Taken, it is the secret ending; landed on Velvet, she hangs at 1; hit at 1, the Receiver stands up.
    expect(obsOf(byId("ending-secret")).screen.view).toBe("over");
    const velvet = (o.screen.view === "encounter" ? o.screen.enemies : []).find((e) => e.enemy === "velvet");
    expect(velvet).toBeDefined();
    const hung = obsOf(byId("last-velvet"));
    expect((hung.screen.view === "encounter" ? hung.screen.enemies : []).find((e) => e.uid === velvet!.uid)?.hp).toBe(1);
    expect(client.engine.legal(hung).map((l) => l.key)).toContain(END.ride);
    const after = obsOf(byId("last-receiver"));
    expect((after.screen.view === "encounter" ? after.screen.enemies : []).map((e) => e.enemy)).toContain("receiver");
  });

  it("stand each composed fight in its place: Act 1's in Holy Ground, the Last Park's in the park", () => {
    // The park's case id is `a4_park` (content/keys.ts `fight`) and its page key `a4-park` (shape.tsx `placeOfFight`
    // reads the page key), and core fights it as Act 3's: a place read off the case id as it stands, or off the act,
    // stands the Last Park's frames on the Deep End's plate.
    const of = (name: (typeof COMPOSED)[number]) => frames.find((f) => f.tags.includes(composeTag(name)))!;
    for (const name of ["fight", "hard", "boss"] as const) expect(flatPlate(plateOf(of(name)) ?? ""), name).toBe(PLATE["holy-ground"]);
    for (const id of ["last", "last-velvet", "last-receiver"]) expect(plateOf(byId(id)), id).toBe(PLATE["last-park"]);
  });

  // T7 r5 integrator: core fights the park on Act 3's map, and the run bar said "ACT 3 The Deep End" over the Last Park.
  it("name the Last Park's act on the kerb as Act 4", () => {
    const desk = boxFor({ w: 1440, h: 900 });
    if (!desk.ok) throw new Error(desk.reason);
    const actOf = (html: string) => /data-region="act"[^>]*aria-label="([^"]+)"/.exec(html)?.[1];
    for (const id of ["last", "last-velvet"]) {
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: loaded(byId(id)) as unknown as Store<GameShape> }, createElement(Page, { box: desk.box })));
      expect(actOf(html), id).toMatch(/^Act 4/);
    }
  });

  // T7 r5 integrator: the bar's four god marks sat in one marked region, so `pnpm gfx` read "2222" against the 8 she holds.
  it("mark each god's count on the run bar as its own number, which the truth gives", () => {
    const desk = boxFor({ w: 1440, h: 900 });
    if (!desk.ok) throw new Error(desk.reason);
    const f = byId("last");
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: loaded(f) as unknown as Store<GameShape> }, createElement(Page, { box: desk.box })));
    const truth = client.facts.truth(obsOf(f));
    const shown = [...html.matchAll(/data-value-of="(blessings[^"]*)"[^>]*>([^<]*)</g)].map((m) => [m[1]!, m[2]!] as const);
    expect(shown.map(([field]) => field).sort()).toEqual(["blessings:flip", "blessings:grind", "blessings:hands", "blessings:spin"]);
    for (const [field, text] of shown) expect(Number(text), field).toBe(truth[field]);
  });

  it("draw the gods' offer where it stands: on the map once a fight is won past the first parts, never beside them, and blessings and a way past at a Rest", () => {
    const takes = (id: string) => offerOf(obsOf(byId(id))).filter((h) => readHub(h.key as string)?.t === "take").length;
    expect(takes("stash")).toBe(0);
    expect(takes("run")).toBe(0);
    expect(takes("run-offer")).toBeGreaterThanOrEqual(1);
    expect(takes("rest-offer")).toBeGreaterThanOrEqual(1);
    expect(offerOf(obsOf(byId("rest-offer"))).some((h) => readHub(h.key as string)?.t === "walk")).toBe(true);
  });

  it("frame every fight of the pack by its id", () => {
    const tagged = new Set(frames.flatMap((f) => f.tags));
    expect(Object.keys(game.content.cases).filter((id) => !tagged.has(encounterTag(id)))).toEqual([]);
  });
});

describe("every frame's save", () => {
  it("draws on a phone held on its side, at every size of the phone grid (LN4013)", () => {
    const bad: string[] = [];
    for (const f of saved)
      for (const size of PHONE_GRID) {
        try {
          if (onPhone(f, size).length === 0) bad.push(`${f.id} at ${size.join("x")}: nothing drawn`);
        } catch (e) {
          bad.push(`${f.id} at ${size.join("x")}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    expect(bad).toEqual([]);
  });

  it("loads into the shell's store as a page of the game", () => {
    const bad: string[] = [];
    for (const f of saved) {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      try {
        store.loadFixture(f.save as Shape["state"]);
        store.settleNow();
        if (store.getSnapshot().shell.screen !== "game" || store.getSnapshot().model.obs === null) bad.push(`${f.id}: not a page of the game`);
      } catch (e) {
        bad.push(`${f.id}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe("the facts", () => {
  it("give every number a frame's page marks, on the desk and on a phone", () => {
    const unread: string[] = [];
    let read = 0;
    const phone = PHONE_GRID[PHONE_GRID.length - 1]!;
    for (const f of atRest) {
      const truth = client.facts.truth(obsOf(f));
      for (const [where, markup] of [["desk", renderFrame(client, f, [1024, 768])], ["phone", onPhone(f, phone)]] as const)
        for (const m of markup.matchAll(/\sdata-value-of="([^"]+)"/g)) {
          read++;
          if (!(m[1]! in truth)) unread.push(`${f.id} on the ${where}: ${m[1]}`);
        }
    }
    expect(read).toBeGreaterThan(0);
    expect([...new Set(unread)]).toEqual([]);
  });

  it("hold every status, mark and debt a fight's figures carry, each drawn under its figure", () => {
    const fights = atRest.filter((f) => f.tags.includes("page:fight"));
    const undrawn: string[] = [];
    let read = 0;
    for (const f of fights) {
      const markup = renderFrame(client, f, [1440, 900]);
      const drawn = new Set([...markup.matchAll(/<[^>]*\sdata-status-of="([^"]+)"[^>]*>/g)].map((m) => `${m[1]}:${/\sdata-status="([^"]+)"/.exec(m[0])?.[1] ?? ""}`));
      for (const fig of client.facts.figures?.(obsOf(f)) ?? [])
        for (const status of Object.keys(fig.statuses)) {
          read++;
          if (!drawn.has(`${fig.figure}:${status}`)) undrawn.push(`${f.id}: ${fig.figure} ${status}`);
        }
    }
    expect(read).toBeGreaterThan(0);
    expect(undrawn).toEqual([]);
  });

  it("say what each mark frame shows: the mark on her, a debt as its crack, a trick seized", () => {
    const hero = (id: string) => client.facts.figures!(obsOf(byId(id))).find((x) => x.figure === "hero")!.statuses;
    expect(hero("whistled")["whistled"]).toBe(1);
    // The rope has a kind since 2026-12-23 (mechanics/line/foes.ts `rope`), and her plate shows that kind crossed out.
    expect(hero("roped")["no-grind"]).toBe(1);
    expect(hero("grabbed")["grabbed"]).toBe(1);
    expect(hero("bailiff-in")).toMatchObject({ debt: 1 });
    expect(hero("boss-bailiff")).toMatchObject({ debt: 1 });
    const foes = client.facts.figures!(obsOf(byId("seized"))).filter((x) => x.figure !== "hero");
    expect(foes.some((x) => (x.statuses["seized"] ?? 0) > 0)).toBe(true);
  });

  it("say who has the card her hand is short of, on her and on him", () => {
    let state = fightOf(game, fight("a2-seal"), STARTER, { act: 2, hp: 900 });
    for (let i = 0; i < 4 && lineIn(game, state).lifted.length === 0; i++) state = endTurn(game, state, "ride").state;
    const figures = client.facts.figures!(engine.observe(state));
    const him = read(game, state).enc.enemies.find((e) => e.enemy === foe("privateer"))!.uid as number;
    expect(figures.filter((x) => x.statuses["shorthanded"] === 1).map((x) => x.figure)).toEqual([FIG.hero, FIG.foe(him)]);
  });
});
