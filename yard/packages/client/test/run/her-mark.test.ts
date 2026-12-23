// The client's words for the new hook (story v3, BUILD.md S2). The owner, 2026-12-08 (BRIEF 5.14, 5.17): the old hook
// "just doesn't fit" and was still on the title, the first line of every run, the office and the ending. The game is
// Her Mark: the title, the new-run screen, the run's first fight with its name over it and no card (BUILD-WORDS W3),
// Ida's paper on the blotter in Acts 1 and 2, Room 9's Where It Says Witness and From the Top, and AGAIN, FROM THE TOP
// after a loss.

import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { nobodyCalls, parseSpendPayload } from "@yard/core";
import { noir } from "@yard/content-noir";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { legalOf } from "../../src/shared/app/legal.ts";
import { HUB_ART } from "../../src/shared/assets/hub-art.ts";
import { objectOf } from "../../src/shared/assets/draw/objects.ts";
import { exampleSession, saveSession } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { skinA } from "../../src/shared/theme/skin-a.ts";
import { skinB } from "../../src/shared/theme/skin-b.ts";
import { ROOM9_SCENES, room9Scene } from "../../src/run/Room9.tsx";
import { Credits } from "../../src/run/Credits.tsx";
import { assets, render, renderWithCutscene, tagsWith } from "../encounter/helpers.ts";
import { gameFrames } from "../shared/frames.ts";
import { testStore } from "../shared/store-runs.ts";
import { CASE_NAME_MS } from "../../src/shared/timeline/durations.ts";
import { floorLaid, glassFigure, hotRect, propRect } from "../../src/run/hub/Office.tsx";
import { officeLayout } from "../../src/run/hub/city.ts";
import { containIn } from "../../src/run/hub/places.ts";
import { HUB_SPOTS } from "../../../../games/four-dollars/art/hubspots.ts";
import { noirCity } from "@yard/content-noir";

const plain = (markup: string): string => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");

describe("Her Mark on the client", () => {
  // The owner, 2026-12-20: the title is "Harrow, 1931" (it was "Her Mark"). It is said once on the title screen, with no
  // line of place under it, and the old title is gone from every screen.
  it("names the game Harrow, 1931 on the page, the title screen, the credits and both skins", async () => {
    await assets();
    expect(readFileSync(new URL("../../index.html", import.meta.url), "utf8")).toContain("<title>Harrow, 1931</title>");
    for (const s of [skinA, skinB]) expect(s.title).toMatchObject({ brand: "HYPERDRAFT YARD", name: "Harrow, 1931" });
    const { store } = testStore();
    const title = plain(render(store));
    expect(title).toContain("HYPERDRAFT YARD");
    expect(title.split("Harrow, 1931")).toHaveLength(2);
    expect(title).not.toMatch(/Her Mark/i);
    const credits = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Credits)));
    expect(plain(credits)).toContain("HYPERDRAFT YARD: Harrow, 1931.");
  });

  // The words build (BUILD-WORDS W10, 2026-12-09): the new-run screen has no heading and no quotation, and none of the
  // lines the table cut; what a run starts with is three symbols and their numbers.
  it("opens a new run on its choices, with no heading and no quotation", async () => {
    await assets();
    const { store } = testStore();
    store.openNewRun();
    const text = plain(render(store));
    for (const w of ["REGULAR", "HARD", "BACK"]) expect(text).toContain(w);
    for (const cut of ["NEW RUN", "smelled", "A death starts the whole run again.", "What you start with.", "The starting deck."]) expect(text).not.toContain(cut);
  });

  // The owner's report (2026-12-09, BRIEF 5.21): the run's first card read him "Read me this carbon. Bring my Dot
  // home." under the case's opening, "a whole bunch of claudeslop text". BUILD-WORDS W3: there is no case card and no
  // call; the fight comes straight after the act card, its name over the first frame for a moment.
  it("opens the run's first fight with its name over it, and no case card, no call and no opening", async () => {
    await assets();
    const { store } = testStore();
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 3, coldOpen: "night_court" });
    store.advancePrologue(true);
    store.advancePrologue(true);
    const snap = store.getSnapshot();
    expect(snap.prologue).toBeNull();
    expect(snap.screen).toBe("encounter");
    expect(snap.caseName?.name).toBe("Night Court");
    const markup = render(store);
    expect(tagsWith(markup, { "data-region": "case-name" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-region": "intro" })).toHaveLength(0);
    expect(tagsWith(markup, { "data-call": "true" })).toHaveLength(0);
    expect(plain(markup)).not.toMatch(/carbon|Bring my Dot home|They say you stood up/);
  });

  // The name holds nothing: the hand is dealt under it in the run's own replay, which a press goes through, and its moment on
  // the client's clock ends it.
  it("holds no press while the name stands, and takes it off after its moment", () => {
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 4, coldOpen: "night_court" });
    store.advancePrologue(true);
    store.advancePrologue(true);
    expect(store.getSnapshot().caseName).not.toBeNull();
    expect(store.interceptsInput()).toBe(false);
    expect(store.getSnapshot().inert).toBe(false);
    clock.advance(CASE_NAME_MS - 1);
    expect(store.getSnapshot().busy).toBe(false);
    expect(store.timeline.lastFoldOk).toBe(true);
    expect(store.getSnapshot().caseName).not.toBeNull();
    clock.advance(1);
    expect(store.getSnapshot().caseName).toBeNull();
  });

  // Regression (2026-12-21, looked at at 750 by 340): on a phone the card picked up in that moment was raised under the
  // name, which covered its rules.
  it("goes when the first card is picked up", () => {
    const { store } = testStore();
    store.setSettings({ speed: "normal" });
    store.newRun("regular", { seed: 4, coldOpen: "night_court" });
    store.advancePrologue(true);
    store.advancePrologue(true);
    expect(store.getSnapshot().caseName).not.toBeNull();
    const screen = store.getSnapshot().obs!.screen;
    if (screen.view !== "encounter") throw new Error("not in the fight");
    store.select(screen.hand[0]!.uid);
    expect(store.getSnapshot().caseName).toBeNull();
  });

  // Regression (pnpm gfx:input's resize sweep, 2026-12-09): the name the graphics loop places went after its moment
  // while the sweep stepped the clock through seven seconds of resizing, so the walked page lacked what a fresh one drew.
  // A placed name holds still, as a placed act card does.
  it("holds a name the graphics loop places for as long as the page stands", () => {
    const { store, clock } = testStore();
    store.newRun("regular", { seed: 4, coldOpen: "night_court" });
    store.advancePrologue(true);
    store.advancePrologue(true);
    clock.advance(CASE_NAME_MS);
    expect(store.getSnapshot().caseName).toBeNull();
    store.showCaseName();
    clock.advance(10 * CASE_NAME_MS);
    expect(store.getSnapshot().caseName?.name).toBe("Night Court");
  });

  it("plays Where It Says Witness on a first loss in Act 2, once, to a profile that saw the old Act 2 scene too", () => {
    const pen = ROOM9_SCENES.find((s) => s.id === "strands-pen")!;
    expect(pen).toEqual(expect.objectContaining({ thing: "statement" }));
    // The scene's id is new, so a profile whose seen list holds the old one, or any this build no longer has, still sees it.
    const saw = { ...NEW_CLIENT_PROFILE, deaths: [{ act: 2 as const }], room9Seen: ["a scene this build no longer has"] };
    expect(room9Scene(saw)?.id).toBe("strands-pen");
    expect(room9Scene({ ...saw, room9Seen: [...saw.room9Seen, "strands-pen"] })?.id).toBe("from-the-top");
    expect(ROOM9_SCENES.find((s) => s.id === "from-the-top")!.line).toBe("You say you died, Mr. Sloane, and here you are drinking my coffee. Take it from the top.");
  });

  it("offers AGAIN, FROM THE TOP after a lost run", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "run-lost", "start"));
    clock.advance(400);
    const end = legalOf(store.getSnapshot().obs!, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)!;
    expect(store.press(end.key)).toBeNull();
    store.timeline.finish();
    clock.advance(400);
    store.dismissRoom9();
    expect(store.getSnapshot().screen).toBe("over");
    const button = tagsWith(render(store), { "data-control": "again" });
    expect(button).toHaveLength(1);
    expect(plain(render(store))).toContain("AGAIN, FROM THE TOP");
  });

  // NEW RUN after a win on Regular opens on the new-run screen, then the freeze and the black line. The game has one
  // telling that is not a witness's (content-noir `AS_TOLD`), so no variant is asked for; Play again keeping a run's
  // variant is held on a test game (variants.test.ts).
  it("goes from a won run's NEW RUN to the new-run screen", async () => {
    await assets();
    const { store } = testStore();
    store.newRun("hard", { seed: 3 });
    expect(store.getSnapshot().obs!.run.tuning?.isDefault).toBe(true);
    store.fromTheTop(null);
    expect(store.getSnapshot().screen).toBe("newRun");
    expect(store.getSnapshot().variant).toBe("as-told");
    expect(plain(render(store))).toContain("REGULAR");
    store.newRun("hard");
    expect(store.getSnapshot().obs!.run.tuning?.isDefault).toBe(true);
    expect(store.getSnapshot().prologue).toEqual({ phase: "freeze" });
  });

  // Regression (Her Mark stage 1's look, defect 10): the blotter kept the bills' hot box when its painting grew a third
  // taller (art top-up 6), so the bottom of Ida's handkerchief showed no tooltip. The office as final/B's manifest
  // measures it: the spot's polygon and the prop's place and height.
  it("holds the whole of Ida's carbon in the blotter's hot area", () => {
    const things = { ...noirCity.office.things, blotter: [[0.33, 0.674], [0.456, 0.674], [0.456, 0.728], [0.33, 0.728]] as const };
    const layout = officeLayout({ ...noirCity, office: { ...noirCity.office, things } } as never, null);
    const painted = { ...layout, things, props: { ...layout.props, blotter: { at: [0.393, 0.705] as const, height: 0.06 } } } as never;
    for (const pic of [{ x: 0, y: 0, w: 1440, h: 810 }, { x: 0, y: 0, w: 1024, h: 576 }]) {
      const prop = propRect(painted, pic, "blotter")!;
      const hot = hotRect(painted, pic, "blotter");
      expect(prop.y + prop.h, "the painting reaches below the measured box").toBeGreaterThan(0.728 * pic.h);
      expect(hot.x <= prop.x && hot.y <= prop.y && hot.x + hot.w >= prop.x + prop.w && hot.y + hot.h >= prop.y + prop.h).toBe(true);
    }
  });

  // Regression (the Her Mark 4b look, finding 8): Pour Night's note and Doc's toe tag came under the door on one day and
  // lay half on each other (the note's press at x 68 to 106 and the tag's at 90 to 146 at 1024), the note half under the
  // tag. The office as the painting measures it (the finals' hub, tools/art/hubspots.ts): every two papers of a day lie
  // apart and none leaves the picture; one paper alone lies at its spot.
  it("lays the papers under the door side by side, none on another, and one alone at its own spot", () => {
    const office = HUB_SPOTS["B"]!["office/base"]!;
    const layout = officeLayout(noirCity, { hotspots: office.hotspots, window: office.window, doorGlass: office.doorGlass, wallMap: office.wallMap, props: office.props } as never);
    const pic = containIn({ w: 1024, h: 768 }, 1440, 900);
    const rects = (ids: readonly string[]) => ids.map((id) => propRect(floorLaid(layout, ids), pic, id)!);
    const apart = (a: { x: number; w: number }, b: { x: number; w: number }) => a.x + a.w <= b.x || b.x + b.w <= a.x;
    for (const day of [["tag", "note"], ["handbill", "note"], ["handbill", "tag", "note"], ["paper", "tag"], ["pawn_ticket", "note", "tag"], ["handbill", "glove", "tag"]]) {
      const laid = rects(day).filter((_, i) => day[i] !== "glove");
      laid.forEach((a, i) => laid.slice(i + 1).forEach((b) => expect(apart(a, b), `${day.join(", ")} at 1024`).toBe(true)));
      for (const r of laid) expect(r.x >= 0 && r.x + r.w <= pic.w).toBe(true);
    }
    expect(propRect(floorLaid(layout, ["tag", "glove"]), pic, "tag")).toEqual(propRect(layout, pic, "tag"));
  });

  // Regression (the Her Mark 4b look, finding 7): Nell at the door's glass was a grey person anyone could be, since her
  // glass face is not painted; her own figure, frosted, stands there until it is (office/glass/nell, for the art run).
  it("frosts a person's own figure behind the glass while their glass face is unpainted, and keeps a painted face", () => {
    const real = (painted: readonly string[]) => (key: string) => painted.includes(key);
    expect(glassFigure("office/glass/nell", real(["person/nell"]))).toBe("person/nell");
    expect(glassFigure("office/glass/nell", real(["office/glass/nell", "person/nell"]))).toBeNull();
    expect(glassFigure("office/glass/ida", real(["office/glass/ida"]))).toBeNull();
    // With no figure either, the drawn stand-in stays.
    expect(glassFigure("office/glass/nell", real([]))).toBeNull();
  });

  // Story v3 7.4: the court's line is Augie's narration, read plain as the intro's panels read (Her Mark stage 1's look,
  // defect 3, which put the court before the doorstep).
  it("shows the court before the doorstep on a won run, its line Augie's narration, unquoted and unnamed", async () => {
    await assets();
    const { store } = testStore();
    const won = gameFrames().find((f) => f.tags.includes("screen:won"));
    expect(won, "a won frame").toBeDefined();
    store.load(saveSession(noir, structuredClone(won!.save)));
    store.timeline.finish();
    const screen = store.getSnapshot().obs!.screen;
    const panels = screen.view === "over" ? screen.ending.map((p) => p.panel) : [];
    expect(panels.slice(0, 3)).toEqual(["panel.ledger", "panel.end.court", "panel.doorstep_home"]);
    // The ending plays through the cutscene player (story v2 K7), Augie's line beside his own face.
    store.showEnding(1);
    const markup = renderWithCutscene(store);
    expect(tagsWith(markup, { "data-speech": "augie" })).toHaveLength(1);
    const narrated = tagsWith(markup, { "data-narrated": "true" });
    expect(narrated).toHaveLength(1);
    expect(plain(markup)).toContain("I swore to what I'd witnessed, and the court threw out every debt in his books.");
    expect(plain(markup)).not.toContain("“I swore");
    expect(plain(markup)).not.toMatch(/AUGIE/);
  });

  // The words build (BUILD-WORDS W10, 2026-12-09): the summary has no seed, no COPY and no CASE CLOSED stamp; Strand
  // closes a won run only on a profile that has lost one, beside his portrait squaring the statement, with no name.
  it("closes a won run with Strand's line only for a profile that has lost, and shows no seed, COPY or stamp", async () => {
    await assets();
    const won = gameFrames().find((f) => f.tags.includes("screen:won"));
    expect(won, "a won frame").toBeDefined();
    const summary = (deaths: readonly { readonly act: 1 | 2 | 3 }[]): string => {
      const { store } = testStore();
      store.load(new Session(noir, structuredClone(won!.save), { mode: "fixture", store: null, profile: { ...NEW_CLIENT_PROFILE, deaths } }));
      store.timeline.finish();
      const screen = store.getSnapshot().obs!.screen;
      store.showEnding(screen.view === "over" ? screen.ending.length : 0);
      return render(store);
    };
    const lost = summary([{ act: 1 }]);
    expect(tagsWith(lost, { "data-region": "strand" })).toHaveLength(1);
    expect(lost).toContain('data-portrait="strand_statement"');
    expect(plain(lost)).toContain("That'll do, Mr. Sloane. We'll keep this one.");
    const fresh = summary([]);
    expect(tagsWith(fresh, { "data-region": "strand" })).toHaveLength(0);
    for (const m of [lost, fresh]) for (const cut of ["LT. ABEL STRAND", "SEED", "COPY", "CASE CLOSED"]) expect(plain(m)).not.toContain(cut);
  });

  // The words table (2026-12-09): the blotter's paper is "Ida's paper" in every act it lies there, never a carbon.
  it("lays Ida's paper on the blotter in Acts 1 and 2, and a bare blotter in Act 3", async () => {
    await assets();
    const seen = new Set<number>();
    for (const f of gameFrames()) {
      if (!f.tags.includes("screen:office")) continue;
      const act = f.save.run.act;
      if (seen.has(act)) continue;
      seen.add(act);
      const { store, clock } = testStore();
      // Somebody in the office stands before the desk till he is answered: here nobody is.
      const save = structuredClone(f.save);
      nobodyCalls(noir, save.run);
      store.load(saveSession(noir, save));
      clock.advance(400);
      store.timeline.finish();
      const markup = render(store);
      const spot = tagsWith(markup, { "data-thing": "blotter" });
      const prop = tagsWith(markup, { "data-prop": "blotter" });
      if (act === 3) {
        expect(spot, "Act 3").toHaveLength(0);
        expect(prop, "Act 3").toHaveLength(0);
        // Her Mark 4c (K4): the bare blotter carries the kit's pieces, one each.
        expect(markup.match(/data-blotter-piece="/g) ?? [], "Act 3's kit").toHaveLength(f.save.run.kit?.length ?? 0);
      } else {
        expect(spot, `Act ${act}`).toHaveLength(1);
        expect(spot[0]).toContain(`aria-label="Ida&#x27;s paper"`);
        expect(prop, `Act ${act}`).toHaveLength(1);
      }
    }
    expect([...seen].sort()).toEqual([1, 2, 3]);
  });

  it("draws the new pictures' stand-ins and drops the old keys", () => {
    for (const k of ["panel/intro/desk", "panel/intro/stove", "office/prop/blotter"]) expect(HUB_ART).toContain(k);
    // The old desk panel, the stairs and the bills' prop are gone (their files stay in the finals as records).
    for (const k of HUB_ART) expect(k).not.toMatch(/four[\s_]*dollars|\/stairs$|\/dollars$/);
  });

  it("draws Head Start as a roll of bills where its painting is missing", () => {
    expect(objectOf("Head Start")).toBe("bills");
  });
});
