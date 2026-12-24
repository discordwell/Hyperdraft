// The stage's staging (encounter v2 2.6; ui-v2 D12 to D17 and section 9),
// checked on the director's rigs while the real store replays real steps on
// the cases as content stages them (hooks/reference.ts). The owner, 2026-12-04 (BRIEF
// 5.4): "the characters will need to change their positions relative to what
// they're doing", a person mentioned in the background should have "slight
// animation ... while still being clear that they're not interactable with",
// and "often this might mean changing the background".

import { describe, expect, it } from "vitest";
import type { EncounterView, Observation } from "@yard/core";
import { legalOf } from "../../src/shared/app/legal.ts";
import { parseManifest } from "../../src/shared/assets/catalog.ts";
import { aimChip } from "../../src/encounter/chips.ts";
import { clearTags } from "../../src/encounter/targeting.ts";
import { noir } from "@yard/content-noir";
import { firstTurnSession, firstTurnState, referenceSession } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { CHIP_H, STAGE, encounterLayout } from "../../src/shared/layout/encounter.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import { frameAt, phoneFrame, render, tagsWith } from "../encounter/helpers.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { doorW, placeWays, roomSpec, standSpec } from "../../src/encounter/ways.ts";
import { UPSTAGE, markLift, markX } from "../../src/shared/layout/stand.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { beat, walkMs } from "../../src/stage/director.ts";
import type { Mounted } from "./stage-harness.ts";
import { endTurnEmpty, mount, sceneNow } from "./stage-harness.ts";
import { parseSpendPayload } from "@yard/core";

const enc = (o: Observation | null): EncounterView => {
  if (o === null || o.screen.view !== "encounter") throw new Error("not an encounter");
  return o.screen;
};

function at(id: ReferenceId, opts: { readonly reduced?: boolean } = {}): Mounted {
  const m = mount({ ...opts, prune: false });
  m.store.load(referenceSession(id));
  m.settle();
  m.run(400);
  return m;
}

/** The end of turn that spends exactly these cards of the hand, by name. */
function endSpending(m: Mounted, ...cards: string[]): string {
  const e = enc(m.store.getSnapshot().obs);
  const uids = cards.map((c) => e.hand.find((h) => h.card === c)!.uid);
  const l = legalOf(m.store.getSnapshot().obs, "endTurn").find((x) => parseSpendPayload(x.action.payload)!.spend.length === uids.length && uids.every((u) => parseSpendPayload(x.action.payload)!.spend.includes(u)));
  if (l === undefined) throw new Error(`no end of turn spending ${cards.join(", ")}`);
  return l.key;
}

const cueAt = (m: Mounted, e: string) => m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === e);

/** The picture's rectangle at 1440 by 900, as the harness lays it. */
function picture(m: Mounted) {
  return sceneNow(m.store)!.picture;
}

describe("the stage's staging", () => {
  it("stands Augie at the spot of the step he works, in its pose, and walks him there when it changes", () => {
    const m = at("v2-first-turn");
    const p = picture(m);
    const a = m.driver()!.director.rigs.get("augie")!;
    const e0 = enc(m.store.getSnapshot().obs);
    expect(a.slot.final()).toBeCloseTo(p.x + markX(e0.stage.augie.at) * p.w, 3);
    expect(a.rest).toBe(e0.stage.augie.pose);
    expect(m.look("augie", m.now())!.pose).toBe("lips");
    const from = a.slot.final();
    // Case File's lens and book fill the loose floorboard: he goes and kneels at it.
    expect(m.store.press(endSpending(m, "case_file"))).toBeNull();
    for (let i = 0; i < 400 && cueAt(m, "stepWorked") === undefined; i++) m.run(16);
    const worked = cueAt(m, "stepWorked")!;
    m.settle();
    m.run(1200);
    const e1 = enc(m.store.getSnapshot().obs);
    expect(e1.stage.augie.step).toBe("the_loose_floorboard");
    const to = p.x + markX(e1.stage.augie.at) * p.w;
    expect(a.slot.final()).toBeCloseTo(to, 3);
    expect(m.look("augie", m.now())!.pose).toBe("lens");
    // ui-v2 section 9: the walk takes 200 plus 600 a half screen, eased, and he is between the two spots on the way.
    const ms = walkMs(to - from, 1440);
    const mid = m.look("augie", worked.t + ms / 2)!;
    expect(Math.min(from, to) - 1).toBeLessThan(mid.x);
    expect(mid.x).toBeLessThan(Math.max(from, to) + 1);
    expect(Math.abs(mid.x - from)).toBeGreaterThan(1);
  });

  it("puts a bystander a step upstage, darker than the fighters, and still under reduced motion", () => {
    for (const reduced of [false, true]) {
      const m = at("v2-first-turn", { reduced });
      const p = picture(m);
      const e = enc(m.store.getSnapshot().obs);
      const lady = m.driver()!.director.rigs.get("p:landlady")!;
      expect(lady.kind).toBe("person");
      const person = e.stage.people[0]!;
      expect(lady.slot.final()).toBeCloseTo(p.x + markX(person.at) * p.w, 3);
      expect(lady.feetY).toBeCloseTo(p.y + (STAGE.feet - markLift(person.at) - UPSTAGE) * p.h, 3);
      const s1 = m.look("p:landlady", 1000)!;
      expect(s1.value).toBeCloseTo(skin.stage.bystander, 5);
      expect(s1.pool).toBe(0);
    }
  });

  it("keeps a waiting figure dark where it waits, its rim lit with its tell, until its wave walks in from there", () => {
    const m = at("v2-crowd");
    const d = m.driver()!.director;
    const peacoat = d.rigs.get("w:0:0")!;
    const goons = [d.rigs.get("w:1:0")!, d.rigs.get("w:1:1")!];
    expect(peacoat.kind).toBe("waiting");
    const s = m.look("w:0:0", m.now())!;
    expect(s.value).toBeCloseTo(skin.stage.waiting, 5);
    // The Peacoat's tell shows on turn 1 (he comes in on turn 2): his rim is lit; the Goons' is not.
    expect(s.rim).toBe(1);
    expect(goons.map((g) => m.look(g.who, m.now())!.rim)).toEqual([0, 0]);
    // The two Goons stand side by side at their one spot.
    expect(Math.abs(goons[0]!.slot.final() - goons[1]!.slot.final())).toBeGreaterThan(10);
    const waited = peacoat.slot.final();
    const end = legalOf(m.store.getSnapshot().obs, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)!;
    expect(m.store.press(end.key)).toBeNull();
    for (let i = 0; i < 800 && cueAt(m, "waveIn") === undefined; i++) m.run(16);
    const waveIn = cueAt(m, "waveIn")!;
    expect(d.rigs.has("w:0:0")).toBe(false);
    m.run(16);
    const arrived = cueAt(m, "arrived")!;
    const uid = (arrived.d.cue as { event: { enemy: number } }).event.enemy;
    // He walks in from the steps, out of the dark.
    const start = m.look(uid, arrived.t + 1)!;
    expect(Math.abs(start.x - waited)).toBeLessThan(2);
    expect(start.value).toBeLessThan(0.5);
    expect(waveIn.t).toBeLessThanOrEqual(arrived.t);
    m.settle();
    m.run(1500);
    const landed = m.look(uid, m.now())!;
    expect(landed.value).toBe(1);
    expect(landed.y).toBeCloseTo(sceneNow(m.store)!.floor, 3);
  });

  // The join's look (a trunk fault): in a wave of two or more, each figure after the first vanished from its waiting spot
  // for 199 to 365 ms, the arrivals coming in one by one, before it walked in. Each stands there until it walks in.
  it("keeps every figure of a wave drawn while its arrivals walk in one by one", () => {
    const m = at("v2-crowd");
    const d = m.driver()!.director;
    const goons = ["w:1:0", "w:1:1"] as const;
    let seen = 0;
    for (let turn = 0; turn < 6 && seen === 0; turn++) {
      const from = m.cues.length;
      endTurnEmpty(m);
      for (let i = 0; i < 900 && m.store.getSnapshot().busy; i++) {
        m.run(16);
        const cues = m.cues.slice(from);
        const wave = cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "waveIn" && c.d.cue.event.wave === 1);
        if (wave === undefined) continue;
        const arrivals = cues.filter((c) => c.t >= wave.t && c.d.cue.t === "event" && c.d.cue.event.e === "arrived").map((c) => (c.d.cue as { event: { enemy: number } }).event.enemy);
        // Both drawn: still waiting (fully shown) or come into the fight.
        const t = m.now();
        const waiting = goons.filter((k) => {
          const r = d.rigs.get(k);
          return r !== undefined && (r.leaveAt === null || r.leaveAt > t) && r.alpha.at(t) > 0.99;
        }).length;
        const walking = arrivals.filter((uid) => d.rigs.has(uid)).length;
        if (arrivals.length < 2 || walking < 2) {
          expect(waiting + walking, `${Math.round(t - wave.t)} ms after the wave came in`).toBe(2);
          seen++;
        }
      }
      m.settle();
      m.run(400);
    }
    // The frames between the wave coming in and the second Goon walking in.
    expect(seen).toBeGreaterThan(5);
  });

  // Regression (screen look 1, 2026-12-04, defect 9): the drain's trickle walked in from the right edge, so a player read
  // the rat as coming through the door; `arrived.from` now says it comes up out of the drain (SceneDef.at).
  it("walks the drain's rats in from the drain, and stands the room's chips over it", () => {
    const m = at("v2-cellar-open");
    const drain = enc(m.store.getSnapshot().obs).scene.at!;
    expect(drain).toBe(0.9);
    const pic = picture(m);
    const end = legalOf(m.store.getSnapshot().obs, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)!;
    expect(m.store.press(end.key)).toBeNull();
    let arrived: ReturnType<typeof cueAt> = undefined;
    for (let i = 0; i < 1200 && arrived === undefined; i++) {
      m.run(16);
      arrived = m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "arrived" && c.d.cue.event.from === 0.9);
    }
    expect(arrived, "a rat the drain brings").toBeDefined();
    const uid = (arrived!.d.cue as { event: { enemy: number } }).event.enemy;
    // It starts at the drain, not past the right edge.
    const start = m.look(uid, arrived!.t + 1)!;
    expect(Math.abs(start.x - (pic.x + markX(drain) * pic.w))).toBeLessThan(4);
    expect(start.x).toBeLessThan(sceneNow(m.store)!.width);
    // The room's chips stand by the drain, their tail's end on it, and in no enemy's chip column (screen look 2, defect 7).
    const model = encounterModel(m.store.getSnapshot(), frameAt(1440, 900), m.store.game.content)!;
    const [slot] = placeWays(model, [roomSpec(model, drain)]);
    if (slot === undefined) throw new Error("no room row");
    expect(Math.abs(slot.spot.x - (model.layout.picture.x + markX(drain) * model.layout.picture.w))).toBeLessThan(2);
    expect(slot.foot).toBeLessThanOrEqual(model.layout.floor);
    for (const c of model.layout.chips) if (c !== undefined) expect(Math.abs(c.over - slot.over), "the room's chips in no enemy's column").toBeGreaterThan(48);
  });

  // The Last Rally on Hard, 2026-12-24: with a fourth fighter in the hall the tell of three faces and "≤3" was placed as if it
  // had two, in the strip beside the last man, and its count ran off the picture; on a phone it lay half under his health.
  it("has room for a tell of three and the most of them inside the picture beside a fourth fighter, and on a phone clear of his health and of the file", () => {
    const m = mount({ prune: false });
    m.store.load(firstTurnSession(noir, "union_hall_the_last_rally", { hard: true, day: 11, flags: ["special_police"] }));
    m.settle();
    for (let i = 0; i < 3 && (enc(m.store.getSnapshot().obs).enemies.length < 4 || enc(m.store.getSnapshot().obs).scene.tell === null); i++) {
      endTurnEmpty(m);
      m.settle();
      m.run(beat.walkMax + 400);
    }
    for (const frame of [frameAt(1728, 934), phoneFrame()]) {
      const model = encounterModel(m.store.getSnapshot(), frame, m.store.game.content)!;
      const { layout: l } = model;
      const tell = model.enc.scene.tell!;
      expect(model.pv.enemies.length).toBe(4);
      const [slot] = placeWays(model, [standSpec(model, model.extras.filter((e) => e.kind === "waiting" && e.wave === tell.wave), tell.at, 1, doorW(3, true))]);
      // Drawn, the door with three faces and "≤3" is about 158 wide at u = 1; a row is made no smaller than 0.6 of itself.
      expect(slot!.w, "room for it at its smallest").toBeGreaterThanOrEqual(0.6 * 158 * l.u);
      expect(slot!.x + slot!.w).toBeLessThanOrEqual(l.backdrop.w);
      if (l.health === undefined) continue;
      expect(slot!.x).toBeGreaterThanOrEqual(l.health.x + l.health.w);
      expect(slot!.foot - CHIP_H * l.u, "under the file's steps").toBeGreaterThanOrEqual(l.band.y + l.band.h);
    }
  });

  // The game check (2026-12-04): a wave can come in with nobody in it (rule 55's cap: the class on Cable Street with three
  // Pickpockets standing). The engine still sends `waveIn` and counts the wave as come; the screen draws nothing for it: no
  // figure, no tell after the fact, no words.
  it("draws nothing for a wave that comes in with nobody in it", () => {
    const state = firstTurnState(noir, "the_school_on_cable_street", { flags: ["word_out", "ragman_paying"] });
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    state.run.hp = state.run.maxHp = 400;
    // The Professor came and went; his class is due next.
    const [professor, boys] = state.screen.enc.waves;
    professor!.came = 1;
    professor!.due = null;
    boys!.due = 3;
    const m = mount({ prune: false });
    m.store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    m.settle();
    m.run(400);
    const d = m.driver()!.director;
    const fighters = () => [...d.rigs.values()].filter((r) => r.kind === "fighter" && r.leaveAt === null).length;
    const standing = fighters();
    let waveIn: (typeof m.cues)[number] | undefined;
    for (let turn = 0; turn < 4 && waveIn === undefined; turn++) {
      const before = m.cues.length;
      endTurnEmpty(m);
      m.settle();
      m.run(600);
      waveIn = m.cues.slice(before).find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "waveIn");
      if (waveIn === undefined) continue;
      const after = m.cues.slice(m.cues.indexOf(waveIn) + 1);
      expect(after.some((c) => c.d.cue.t === "event" && c.d.cue.event.e === "arrived")).toBe(false);
      expect(m.store.getSnapshot().announce.some((l) => /come[s]? in/i.test(l))).toBe(false);
    }
    expect(waveIn).toBeDefined();
    expect(fighters()).toBe(standing);
    // Its waiting figures, if it showed any, faded out: none still stands (the rigs are not pruned here).
    expect([...d.rigs.values()].some((r) => r.kind === "waiting" && (r.leaveAt === null || r.leaveAt > m.now()))).toBe(false);
    expect(m.store.getSnapshot().stage?.tell ?? null).toBeNull();
    expect(enc(m.store.getSnapshot().obs).scene.tell).toBeNull();
  });

  it("cuts to the reverse shot on the beat that moves the picture, restaging Augie in the dip's hold", () => {
    const m = at("v2-sal");
    const d = m.driver()!.director;
    // Duck's key and Sweet Talk's lips fill Talk terms: Sal stands, and the ledger's beat opens on the reverse shot.
    expect(m.store.press(endSpending(m, "duck", "sweet_talk"))).toBeNull();
    // While the replay runs, the newest observation is mirrored already; the stage is not, until the beat's cue.
    expect(enc(m.store.getSnapshot().obs).stage.place.mirror).toBe(true);
    let before = true;
    for (let i = 0; i < 1200 && cueAt(m, "beatOpened") === undefined; i++) {
      m.run(16);
      if (cueAt(m, "beatOpened") === undefined) before &&= m.store.getSnapshot().stage?.place.mirror === false && sceneNow(m.store)!.mirror === false;
    }
    expect(before).toBe(true);
    const opened = cueAt(m, "beatOpened")!;
    expect(d.cut?.t0 ?? opened.t).toBe(opened.t);
    expect(d.beforeSwap(opened.t + 10)).toBe(true);
    expect(d.dipAt(opened.t + beat.dipDown + 10)).toBe(1);
    expect(d.beforeSwap(opened.t + beat.dipDown + beat.dipHold)).toBe(false);
    const a = d.rigs.get("augie")!;
    m.settle();
    m.run(1200);
    expect(sceneNow(m.store)!.mirror).toBe(true);
    expect(d.dipAt(m.now())).toBe(0);
    const e = enc(m.store.getSnapshot().obs);
    const p = picture(m);
    expect(a.slot.final()).toBeCloseTo(p.x + markX(e.stage.augie.at) * p.w, 3);
    expect(a.rest).toBe("book");
  });

  it("cuts at once under reduced motion: no dip, no walk", () => {
    const m = at("v2-sal", { reduced: true });
    const d = m.driver()!.director;
    expect(m.store.press(endSpending(m, "duck", "sweet_talk"))).toBeNull();
    for (let i = 0; i < 1200 && cueAt(m, "beatOpened") === undefined; i++) m.run(16);
    const opened = cueAt(m, "beatOpened")!;
    expect(d.dipAt(opened.t + 60)).toBe(0);
    expect(d.beforeSwap(opened.t)).toBe(false);
  });

  it("says the opening line until the first action", () => {
    const m = mount({ prune: false });
    m.store.load(firstTurnSession(noir, "the_raid_wagon_act2"));
    m.settle();
    m.run(400);
    expect(m.store.getSnapshot().stage?.line?.says).toBe("Sloane! Tell him I only pour the stuff!");
    endTurnEmpty(m);
    m.run(16);
    expect(m.store.getSnapshot().stage?.line ?? null).toBeNull();
  });

  it("lays Augie, his plate and the Scene's chips by his spot at every size", () => {
    for (const [w, h] of [
      [1440, 900],
      [1280, 720],
      [1024, 768],
    ] as const) {
      const f = frameFor({ w, h });
      if (!f.ok) throw new Error("no frame");
      for (const spot of [0.12, 0.4, { x: 0.5, lift: 0.18 }] as const) {
        const l = encounterLayout(f.frame, { heights: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4], tallest: 1, hand: 5, spendSlots: 2, augie: spot });
        const x = l.picture.x + markX(spot) * l.picture.w;
        expect(l.augie.feet.x).toBeCloseTo(x, 6);
        expect(l.augie.feet.y).toBeCloseTo(l.floor - markLift(spot) * l.picture.h, 6);
        // A raised spot stands back: smaller, its head on the heads' line.
        expect(l.augie.feet.y - l.augie.height).toBeCloseTo(l.floor - l.figureH, 3);
        // His plate never stands over the enemies' plates, and stays on the screen.
        expect(l.playerPlate.x + l.playerPlate.w).toBeLessThanOrEqual(l.enemyPlates[0]!.x);
        expect(l.playerPlate.x).toBeGreaterThanOrEqual(0);
        expect(l.scene.w).toBeGreaterThan(0);
      }
    }
  });

  it("reads a plate's occluders from the manifest, and none where it cuts none", () => {
    const fig = { height: 0.42, canvas: [10, 20], baseline: 19, anchor: 5 };
    const m = parseManifest({
      stage: { spritePxPerUnit: 1882 },
      characters: { augie: { ...fig, poses: ["idle"] } },
      people: {},
      backgrounds: {
        "bg/case/big_sals_back_office": { raining: false, occluders: [[[0.26, 0.6], [0.72, 0.6], [0.72, 0.88], [0.26, 0.88]], [[0, 0], [1, 1]]] },
        "bg/case/wine_cellar": { raining: false },
      },
    })!;
    // A polygon of fewer than three points is no cut.
    expect(m.occluders["bg/case/big_sals_back_office"]).toEqual([[[0.26, 0.6], [0.72, 0.6], [0.72, 0.88], [0.26, 0.88]]]);
    expect(m.occluders["bg/case/wine_cellar"]).toBeUndefined();
  });

  it("names no bystander and no waiting figure in any legal action: every target is an enemy on the board (audit 5.6 item 3)", () => {
    for (const id of ["v2-first-turn", "v2-sal", "v2-crowd", "v2-cellar-open", "v2-tell", "v2-boss"] as const) {
      const m = at(id);
      const o = m.store.getSnapshot().obs!;
      const e = enc(o);
      expect(e.stage.people.length + e.stage.waiting.length + e.enemies.length).toBeGreaterThan(0);
      for (const l of o.legal) if (l.action.t === "play" && l.action.target !== null) expect(e.enemies.map((x) => x.uid), `${id}: ${l.key}`).toContain(l.action.target);
    }
  });

  it("hangs the aim preview on a blow that clears the room, with what clearing it brings, and on no other (ui-v2 D13)", () => {
    const m = at("v2-aim");
    const o = m.store.getSnapshot().obs!;
    const e = enc(o);
    const session = m.store.currentSession()!;
    const plays = (card: string) => {
      const uid = e.hand.find((h) => h.card === card)!.uid;
      return legalOf(o, "play").filter((l) => l.action.card === uid).map((l) => ({ key: l.key, target: l.action.target }));
    };
    expect(e.enemies.length).toBe(1);
    expect(e.ifCleared?.then).toBe("next");
    const kills = clearTags(session, plays("haymaker"), e.enemies);
    expect([...kills.keys()]).toEqual([e.enemies[0]!.uid]);
    const chip = aimChip(kills.get(e.enemies[0]!.uid)!);
    // The door and the picker's face: the play's own step, as the observation's ifCleared says. One who comes in is his face without a number.
    expect([chip.sym, chip.n, chip.faces]).toEqual(["arrive", null, ["ragpicker"]]);
    expect(chip.tip.title).toBe("Clears the room · 1 Ragpicker comes in");
    // A Jab leaves him standing: no tag.
    expect(clearTags(session, plays("jab"), e.enemies).size).toBe(0);
    expect(aimChip({ then: "passed", comes: [], text: "the case is passed" })).toMatchObject({ family: "case", sym: "folder", n: null });
    expect(aimChip({ then: "again", comes: [{ enemy: "goon" as never, name: "Goon", count: 2, said: "2 Goons" }], text: "2 Goons come in again" })).toMatchObject({ sym: "again", n: "2" });
  });

  // Screen look 1, defect 6: the tag on a killing blow at the last one standing was the tell's own paper chip, with no
  // ring and no line, so it read as one more tell; the old test read the tag's place and words, never how it looks
  // beside a tell, and never selected or dragged a card with several targets.
  it("aims as mock a1 draws it: a solid ring under the one it will hit, dashed under the others, a line from the card to its chest, and the tag in the aim's own rim", () => {
    const m = at("v2-aim");
    const e = enc(m.store.getSnapshot().obs);
    const target = e.enemies[0]!.uid;
    m.store.select(e.hand.find((h) => h.card === "haymaker")!.uid);
    const html = render(m.store);
    expect(tagsWith(html, { "data-aim-ring": String(target), "data-aim-solid": "true" })).toHaveLength(1);
    const line = tagsWith(html, { "data-region": "aim-line" });
    expect(line).toHaveLength(1);
    const l = encounterModel(m.store.getSnapshot(), frameAt(1440, 900), m.store.game.content)!.layout;
    const [tx, ty] = /data-aim-to="(\d+),(\d+)"/.exec(line[0]!)!.slice(1).map(Number);
    // It ends on the target, between its feet and its head.
    expect(Math.abs(tx! - l.enemyFeet[0]!.x)).toBeLessThanOrEqual(1);
    expect(ty).toBeLessThan(l.enemyFeet[0]!.y - l.enemyHeights[0]! * 0.3);
    expect(ty).toBeGreaterThan(l.enemyFeet[0]!.y - l.enemyHeights[0]! * 0.8);
    // The tag wears the aim's rim, a colour no tell wears.
    const tag = tagsWith(html, { "data-clear-tag": "next" });
    expect(tag).toHaveLength(1);
    expect(tag[0]).toContain("var(--aim-tag)");
    expect(skin.color.symbol.aim.tag).not.toBe(skin.color.symbol.board.rim);
    expect(skin.color.symbol.aim.tag).not.toBe(skin.color.symbol.board.fill);
    // A Jab leaves him standing: the ring and the line, no tag.
    m.store.select(e.hand.find((h) => h.card === "jab")!.uid);
    const jab = render(m.store);
    expect(tagsWith(jab, { "data-aim-solid": "true" })).toHaveLength(1);
    expect(jab).not.toContain("data-clear-tag");
  });

  it("rings every rat a selected Jab can reach, dashed, with no line until one is aimed at", () => {
    const m = at("v2-cellar");
    const e = enc(m.store.getSnapshot().obs);
    const jab = e.hand.find((h) => h.card === "jab")!.uid;
    m.store.select(jab);
    const html = render(m.store);
    expect(tagsWith(html, { "data-aim-ring": String(e.enemies[0]!.uid) })).toHaveLength(1);
    expect(html.match(/data-aim-ring=/g)?.length).toBe(e.enemies.length);
    expect(tagsWith(html, { "data-aim-solid": "true" })).toHaveLength(0);
    expect(html).not.toContain('data-region="aim-line"');
    m.store.aim(jab);
    m.store.setAimAt(e.enemies[2]!.uid);
    const aimed = render(m.store);
    expect(tagsWith(aimed, { "data-aim-ring": String(e.enemies[2]!.uid), "data-aim-solid": "true" })).toHaveLength(1);
    expect(tagsWith(aimed, { "data-region": "aim-line" })).toHaveLength(1);
  });
});
