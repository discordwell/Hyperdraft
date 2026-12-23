// The story between cases on the client (office-and-city.md §1.1, §11.4): the step that ends a case's reward turns
// the day, and its telling is the case's how as the close scene, with the day's arrivals handed on or sent to the
// office; the journal keeps it, so a resumed run reopens on it; a day off's close is its picture with no words and no
// walk home follows it (BUILD-WORDS W4); the opening plays black every run and its panels until a profile has seen this
// intro, then the fight with the case's name over it (W3).

import { describe, expect, it } from "vitest";
import type { ActNo, FlagId, LeadId } from "@yard/core";
import { newRun, nobodyCalls, seed } from "@yard/core";
import type { Told } from "@yard/content-noir";
import { A1_3, A1_4, A1_6, A1_8, BIG_SAL_OFFICE, DOWN_NUMBER_NINE, INTRO_VERSION, SOMEBODYS_BEEN_IN_HER_ROOM, WATER_TOWER, noir, noirStory, tell } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { exampleSession, firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { foundBox } from "../../src/run/hub/Close.tsx";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { separate } from "../../src/run/hub/places.ts";
import { toldDayOff } from "../../src/shared/session/journal.ts";

/** Every picture of the story's closes and leads painted, as the built site's status lists them. */
async function paintedCloses(): Promise<void> {
  const real = Object.fromEntries(noirStory.cases.flatMap((c) => [c.picture?.cracked, c.picture?.passed, ...(c.picture?.when ?? []).map((w) => w.then)]).filter((k): k is string => k !== undefined).map((k) => [k.replaceAll("/", "."), `${k.replaceAll("/", ".")}.webp`]));
  await initAssets(noir.content, async () => ({ style: "B", source: "test", real, standins: {} }));
}

/** A board on day 3 of Act 1 holding `leads`, whose journal's last entry told `told` (a close scene on `place`). */
function boardAfter(told: Told, place: string, leads: readonly LeadId[]) {
  const s = newRun(noir, { seed: seed(11), difficulty: "regular", forced: {} });
  s.screen = { screen: "board" };
  s.run.day = 3;
  s.run.leads = leads.map((lead) => ({ lead, lastDay: 6, soured: false }));
  s.run.offered = [...leads];
  nobodyCalls(noir, s.run);
  const t = testStore();
  const entry = { key: "takeCard:x", name: "take", t: "takeCard" as const, act: 1 as ActNo, day: 2, caseName: null, lines: [], told, place };
  t.store.load(new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE, journal: [entry] }));
  t.clock.advance(400);
  t.store.timeline.finish();
  return t;
}

/** The markup between a tag that has `attr` and the end of the element named `end`. */
const section = (markup: string, attr: string, end: string): string => {
  const at = markup.indexOf(attr);
  return at < 0 ? "" : markup.slice(at, markup.indexOf(end, at));
};

describe("the close scene", () => {
  it("tells the closed case's how after its reward, the day's leads with it or at the office", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "wine-cellar", "end"));
    store.timeline.finish();
    clock.advance(400);
    expect(store.getSnapshot().obs!.screen.view).toBe("reward");
    store.press(legalOf(store.getSnapshot().obs!, "takeCard")[0]!.key);
    store.timeline.finish();
    clock.advance(400);
    const snap = store.getSnapshot();
    expect(snap.screen).toBe("board");
    expect(snap.hub.at).toBe("close");
    const how = noirStory.cases.find((c) => c.case === "wine_cellar")!;
    expect([how.cracked[0], how.passed?.[0]]).toContain(snap.told!.scene!.lines[0]);
    // Every lead that arrived is told once: by the scene (a follow-up, or a what handed on) or by an office passage.
    const arrived = snap.obs!.screen.view === "board" ? snap.obs!.screen.leads.map((l) => l.lead as string) : [];
    const told = [...snap.told!.scene!.leads, ...snap.told!.office.flatMap((p) => p.leads)];
    for (const l of told) expect(arrived).toContain(l);
    expect(new Set(told).size).toBe(told.length);
    expect(tagsWith(render(store), { "data-region": "close" })).toHaveLength(1);
    // The journal keeps the telling for the notebook and a resume.
    expect(snap.journal.at(-1)!.told).toEqual(snap.told);
    // A case's close is walked home from (Close.tsx), with its words and its card.
    expect(toldDayOff(snap.journal)).toBe(false);
    expect(tagsWith(render(store), { "data-day-off": "true" })).toHaveLength(0);
  });

  // Regression (a player's log, 2026-12-22): a case that offers no card (Down in the Third, Strand at My Door) has no
  // reward screen, and it ended on "last press, black, tomorrow's office. No slip, no word from him, no picture."
  it("tells a case that pays no card the same way, with its receipt beside the words", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(new Session(noir, firstTurnState(noir, "down_in_the_third", { oneBlow: true }), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    store.press(legalOf(store.getSnapshot().obs!, "play").find((l) => l.action.target !== null)!.key);
    store.timeline.finish();
    clock.advance(400);
    const snap = store.getSnapshot();
    expect(snap.screen).toBe("board");
    expect(snap.hub.at).toBe("close");
    const how = noirStory.cases.find((c) => c.case === "down_in_the_third")!;
    expect([how.cracked[0], how.passed?.[0]]).toContain(snap.told!.scene!.lines[0]);
    const markup = render(store);
    expect(tagsWith(markup, { "data-region": "close-slip" })).toHaveLength(1);
    expect(markup).toContain("CASE CLOSED");
    expect(tagsWith(markup, { "data-paid-gold": String(snap.receipt!.gold) })).toHaveLength(1);
  });

  // Regression (a cold player, 2026-12-23): she put Dot's torn letter together, was paid a card made better, "and the game
  // went straight to card upgrades and then to day 10. What the letter said was never shown or told." The upgrade stands on
  // Study's page, and the end of the case was told as a day off spent studying.
  it("tells a case that pays work on the deck, and not a day off, after the work is done or left", async () => {
    await assets();
    for (const last of ["upgrade", "finishStudy"] as const) {
      const { store, clock } = testStore();
      store.load(new Session(noir, firstTurnState(noir, "four_pieces_of_a_letter", { oneBlow: true }), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
      const next = () => {
        store.timeline.finish();
        clock.advance(400);
      };
      for (let i = 0; i < 6 && store.getSnapshot().obs!.screen.view === "encounter"; i++) {
        store.press(legalOf(store.getSnapshot().obs!, "play").find((l) => l.action.target !== null)!.key);
        next();
      }
      expect(store.getSnapshot().obs!.screen.view).toBe("study");
      store.press(legalOf(store.getSnapshot().obs!, last)[0]!.key);
      next();
      const snap = store.getSnapshot();
      expect(snap.hub.at).toBe("close");
      expect(toldDayOff(snap.journal)).toBe(false);
      const how = noirStory.cases.find((c) => c.case === "four_pieces_of_a_letter")!;
      expect(how.cracked[0]).toBeTruthy();
      expect([how.cracked[0], how.passed?.[0]]).toContain(snap.told!.scene!.lines[0]);
    }
  });

  // BUILD-WORDS W4 (seams.pictures.md): walking the beat closes on a dotted loop out from the office's sign and home; a
  // followed lead's walk is a line from its case home.
  it("walks home from a followed lead on a line, and from walking the beat on a loop", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "wine-cellar", "end"));
    store.timeline.finish();
    clock.advance(400);
    store.press(legalOf(store.getSnapshot().obs!, "takeCard")[0]!.key);
    store.timeline.finish();
    clock.advance(400);
    store.goHub({ at: "walk" });
    expect(tagsWith(render(store), { "data-region": "walk", "data-walk": "home" })).toHaveLength(1);
    const journal = store.currentSession()!.journal;
    const last = journal.at(-1)!;
    journal.push({ ...last, key: "walkBeat", t: "walkBeat", name: "Walk the beat" });
    store.goHub({ at: "office" });
    store.goHub({ at: "walk" });
    expect(tagsWith(render(store), { "data-region": "walk", "data-walk": "beat" })).toHaveLength(1);
  });

  // BUILD-WORDS W4 (first-run.new.md 96 to 98): Rest, then Augie asleep on the cot with his shoes on, with no words, and
  // the next morning in the office with no walk home between.
  it("closes a day off on its picture with no words, and goes home with no walk", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "rest-and-walk-the-beat", "start"));
    clock.advance(400);
    const rest = legalOf(store.getSnapshot().obs!, "offDuty").find((l) => l.action.what === "rest")!;
    store.press(rest.key);
    store.timeline.finish();
    clock.advance(400);
    const snap = store.getSnapshot();
    expect(snap.hub.at).toBe("close");
    expect(snap.toldPlace).toBe("dayoff/cot");
    expect(toldDayOff(snap.journal)).toBe(true);
    const markup = render(store);
    expect(tagsWith(markup, { "data-region": "close", "data-day-off": "true" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-region": "close-card" })).toHaveLength(0);
    expect(markup).not.toMatch(/data-words="story"/);
  });
});

// BUILD-WORDS W6 (2026-12-09): a close is the case's place dimmed, the found thing in front, each speech beside its
// speaker's face, and a lead handed on as its pin and name, with no words of its own.
describe("the close in the new words", () => {
  const dots = (way: "cracked" | "passed", handed: readonly LeadId[] = []): Told =>
    tell(noirStory, { kind: "case", case: SOMEBODYS_BEEN_IN_HER_ROOM, way }, handed.map((lead) => ({ lead, why: "drawn" as const, soured: false })), [], 1, 2);

  it("stands the found thing in front, contained in its own shape, the speech beside the landlady's face under it", async () => {
    await paintedCloses();
    const { store } = boardAfter(dots("cracked"), "bg/case/somebodys_been_in_her_room", []);
    store.goHub({ at: "close" });
    const markup = render(store);
    expect(tagsWith(markup, { "data-close-picture": "close/dots_room" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-speech": "bust/landlady" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-under-found": "true" })).toHaveLength(1);
    // Fought, the landlady with her broom.
    const fought = boardAfter(dots("passed"), "bg/case/somebodys_been_in_her_room", []).store;
    fought.goHub({ at: "close" });
    expect(tagsWith(render(fought), { "data-close-picture": "close/dots_room.fought" })).toHaveLength(1);
  });

  it("keeps today's card where no found thing is painted", async () => {
    await assets();
    const { store } = boardAfter(dots("cracked"), "bg/case/somebodys_been_in_her_room", []);
    store.goHub({ at: "close" });
    const markup = render(store);
    expect(markup).not.toContain("data-close-picture");
    expect(tagsWith(markup, { "data-speech": "bust/landlady" })).toHaveLength(1);
  });

  it("hands a lead on as its pin and name under the rule, with no words; its card is then the landlady's", async () => {
    await paintedCloses();
    const told = dots("cracked", [A1_8]);
    expect(told.scene?.handed?.lead).toBe(A1_8);
    const { store } = boardAfter(told, "bg/case/somebodys_been_in_her_room", [A1_8]);
    store.goHub({ at: "close" });
    const close = render(store);
    const handed = section(close, `data-lead-on="${A1_8}"`, "</div>");
    expect(handed).toContain(noir.content.leads[A1_8]!.title);
    store.goHub({ at: "map" });
    expect(store.getSnapshot().hub.at).toBe("map");
    store.goHub({ at: "file" });
    const card = section(render(store), `data-lead-id="${A1_8}"`, "</article>").replace(/&#x27;/g, "'");
    expect(card).toContain('data-said-by="bust/landlady"');
    expect(card).toContain("The Ragman's people pawn at Abe Sorkin's");
  });

  it("shows a follow-up the close told as its pin and name too, and its card the face of who brought it", async () => {
    await paintedCloses();
    const told = tell(noirStory, { kind: "case", case: WATER_TOWER, way: "cracked" }, [{ lead: A1_4, why: "followUp", soured: false }], [], 1, 3);
    const { store } = boardAfter(told, "bg/case/chalk_on_the_water_tower", [A1_4]);
    store.goHub({ at: "close" });
    expect(section(render(store), `data-lead-on="${A1_4}"`, "</div>")).toContain("The Packard on Pier Nine");
    store.goHub({ at: "file" });
    const card = section(render(store), `data-lead-id="${A1_4}"`, "</article>");
    expect(card).toContain('data-corner="bust/brakeman"');
    expect(card).not.toContain("data-hook");
  });

  it("shows a close with no words as its found thing alone", async () => {
    await paintedCloses();
    const said = tell(noirStory, { kind: "case", case: "ashworth_study" as never, way: "cracked" }, [], [], 1, 6);
    const told = { ...said, scene: { ...said.scene!, lines: [] } };
    const { store } = boardAfter(told, "bg/case/ashworth_study", []);
    store.goHub({ at: "close" });
    const markup = render(store);
    expect(tagsWith(markup, { "data-close-picture": "close/study" })).toHaveLength(1);
    expect(markup).not.toContain("data-speech");
  });

  it("hands Big Sal's leads on through Sal's boy at the door, and the chalk cards through the road kid", async () => {
    await paintedCloses();
    const told = tell(noirStory, { kind: "case", case: BIG_SAL_OFFICE, way: "cracked" }, [{ lead: A1_6, why: "drawn", soured: false }], [], 1, 6);
    const { store } = boardAfter(told, "bg/case/big_sals_back_office", [A1_6, A1_3]);
    store.goHub({ at: "file" });
    const markup = render(store).replace(/&#x27;/g, "'");
    expect(section(markup, `data-lead-id="${A1_6}"`, "</article>")).toContain('data-said-by="bust/sal_boy"');
    expect(section(markup, `data-lead-id="${A1_6}"`, "</article>")).toContain("The Ragman's fellas lean on the newsstand man");
    expect(section(markup, `data-lead-id="${A1_3}"`, "</article>")).toContain('data-said-by="bust/road_kid"');
  });

  // Regression (the Her Mark 4b look, finding 6; Her Mark 4c, item 5): with Walt home, Down Number Nine's close showed
  // Walt and Nell and no crates, so the midpoint's hint («Consigned to C. Ashworth») never showed on that run. Both
  // closes carry the stencil: on the walt_home close, two crates drawn in code by the track.
  it("shows Down Number Nine's stencilled crates on both of its closes, Walt home or not", async () => {
    await paintedCloses();
    for (const [flags, picture] of [[[], "close/down_number_nine"], [["walt_home" as FlagId], "close/down_number_nine.walt_home"]] as const) {
      const told = tell(noirStory, { kind: "case", case: DOWN_NUMBER_NINE, way: "cracked" }, [], flags, 2, 10);
      expect(told.scene?.picture).toBe(picture);
      const { store } = boardAfter(told, "bg/case/down_number_nine", []);
      store.goHub({ at: "close" });
      const found = section(render(store), `data-region="close-found"`, "</svg>");
      expect(found, picture).toContain(`data-set-words="${picture}"`);
      const set = [...found.matchAll(/data-set-word="([^"]+)"/g)].map((m) => m[1]);
      expect(set, picture).toEqual(["Consigned to", "C. Ashworth", "Civic Improvement League", "Crown Hill"]);
    }
  });

  it("sizes the found thing to the frame above its card, never cropped, at every size the game plays", () => {
    for (const [W, H] of [[1024, 768], [1024, 900], [1440, 768], [1440, 900]] as const) {
      for (const cardH of [0, 120, 230]) {
        const b = foundBox(W, H, cardH);
        expect(b.w / b.h, `${W}x${H}`).toBeCloseTo(1672 / 941, 3);
        expect(b.x, `${W}x${H}`).toBeGreaterThanOrEqual(16);
        expect(b.x + b.w, `${W}x${H}`).toBeLessThanOrEqual(W - 16);
        expect(b.y, `${W}x${H}`).toBeGreaterThanOrEqual(52);
        expect(b.y + b.h, `${W}x${H}`).toBeLessThanOrEqual(H - 16);
        if (cardH > 0) expect(b.cardY + cardH, `${W}x${H} card ${cardH}`).toBeLessThanOrEqual(H - 16);
      }
    }
  });
});

describe("the pins", () => {
  it("part pins whose tags would meet, and pins from a building's sign, and leave the rest", () => {
    const sign = { x: 380, y: 300, w: 140, h: 36 };
    const out = separate([{ x: 100, y: 100 }, { x: 105, y: 100 }, { x: 800, y: 100 }, { x: 450, y: 310 }], [sign], 136, 76, 26);
    const meet = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) < 136 && Math.abs(a.y - b.y) < 76;
    expect(meet(out[0]!, out[1]!)).toBe(false);
    expect(out[2]).toEqual({ x: 800, y: 100 });
    const b = { x: out[3]!.x - 68, y: out[3]!.y - 26, w: 136, h: 76 };
    expect(b.x < sign.x + sign.w && sign.x < b.x + b.w && b.y < sign.y + sign.h && sign.y < b.y + b.h).toBe(false);
  });
});

describe("the opening", () => {
  it("plays the freeze, black, four panels and Act 1's card on a new profile, then the fight; and the freeze, black and Act 1's card after", () => {
    const { store } = testStore();
    store.newRun("regular", { seed: 3 });
    const phases: string[] = [];
    for (let i = 0; i < 10 && store.getSnapshot().prologue !== null; i++) {
      const p = store.getSnapshot().prologue!;
      phases.push(p.phase === "panel" ? `panel${p.panel}` : p.phase);
      store.advancePrologue();
    }
    expect(phases).toEqual(["freeze", "black", "panel0", "panel1", "panel2", "panel3", "act"]);
    expect(store.getSnapshot().profile.introSeen).toBe(INTRO_VERSION);
    store.newRun("regular", { seed: 4 });
    expect(store.getSnapshot().prologue).toEqual({ phase: "freeze" });
    store.advancePrologue();
    expect(store.getSnapshot().prologue).toEqual({ phase: "black" });
    store.advancePrologue();
    // The words build's lookers (2026-12-09): a second run opened with no act card; it shows every run (W3).
    expect(store.getSnapshot().prologue).toEqual({ phase: "act" });
    store.advancePrologue();
    expect(store.getSnapshot().prologue).toBeNull();
    // BUILD-WORDS W3: no case card; the fight, the case's name over its first frame.
    expect(store.getSnapshot().screen).toBe("encounter");
    expect(store.getSnapshot().caseName).not.toBeNull();
  });
});
