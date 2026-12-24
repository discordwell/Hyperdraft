// A run dealt another boss than its act's own, on the page: who waits is named and pictured from the first step, what is told
// shows nobody else, a run saved before goes on with the boss it had, and a boss with no picture, sound or fall of its own
// is fought to the end. The bosses are a test's own (test/helpers/more-bosses.ts).

import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { card, fight } from "../../content/keys.ts";
import { fightStart } from "../../players/record.ts";
import { winFight } from "../../test/helpers/chart-walk.ts";
import { figureUrl } from "../art.tsx";
import { client } from "../index.tsx";
import { seamPictures } from "../pages.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { attr, boxAt, redraw, tagsWith } from "./page-at.tsx";

vi.mock("../../content/foes/act1.ts", async (real) => (await import("../../test/helpers/more-bosses.ts")).foes1(await real()));
vi.mock("../../content/foes/act3.ts", async (real) => (await import("../../test/helpers/more-bosses.ts")).foes3(await real()));
vi.mock("../../content/fights/act1.ts", async (real) => (await import("../../test/helpers/more-bosses.ts")).fights1(await real()));
vi.mock("../../content/fights/act3.ts", async (real) => (await import("../../test/helpers/more-bosses.ts")).fights3(await real()));
vi.mock("../../bible/story.ts", async (real) => (await import("../../test/helpers/more-bosses.ts")).bible(await real()));
// One drawn in code, and one drawn in code whose painting is there.
vi.mock("../cutouts.ts", async (real) => {
  const cut = { w: 300, h: 200, idle: '<rect width="300" height="200"/>', hit: '<rect y="40" width="300" height="160"/>' };
  return { ...(await real<object>()), CUT_OUTS: { spare: cut, hangman: cut } };
});

const { engine } = client;
const DESK = { w: 1728, h: 934 };

/** A run's first page, dealt these bosses in Acts 1 and 3. */
function dealt(one: string, three = "a3_devil"): LtState {
  const inner = newRun(game, { seed: seed(1), difficulty: "regular" });
  const places = { ...inner.run.deal!.places, 1: { ...inner.run.deal!.places[1], boss: one as CaseId }, 3: { ...inner.run.deal!.places[3], boss: three as CaseId } };
  return { inner: { ...inner, run: { ...inner.run, deal: { ...inner.run.deal!, places } } }, seam: [] };
}

function pageOn(state: LtState) {
  const clock = new (class extends ManualClock {
    override frozen(): boolean {
      return false;
    }
  })();
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: true, randomSeed: () => 1, replayer: createReplayer });
  store.loadFixture(state);
  return { store, clock };
}

describe("another boss than the act's own", () => {
  it("is named and pictured on the map from the first step", () => {
    for (const [boss, name, art] of [["a1_hangman", "The Hangman Express", "char/hangman/idle"], ["a1_spare", "The Spare", "char/spare/idle"]] as const)
      for (const form of ["desk", "phone"] as const) {
        const { store } = pageOn(dealt(boss));
        const { markup } = redraw(store, form === "desk" ? DESK : { w: 800, h: 360 }, form);
        const said = [name, "The Hangman Express", "The Spare"].filter((x) => markup.includes(x));
        expect([...new Set(said)], `${boss} ${form}`).toEqual([name]);
        expect(tagsWith(markup, { "data-waiting": null }).map((t) => attr(t, "data-waiting")), `${boss} ${form}`).toEqual([art]);
      }
  });

  /** Act 1 of a run, played to the first page of Act 2: the scenes of its rows, whether a carriage was hauled off, and that page's pictures. */
  function throughAct1(boss: string) {
    let s = dealt(boss);
    const played = new Set<string>();
    let hauled = false;
    for (let n = 0; n < 600; n++) {
      if (s.inner.screen.screen === "encounter") s = { ...s, inner: winFight(s.inner).state };
      const o = engine.observe(s);
      for (const x of o.inner.run.map?.scenes ?? []) played.add(x.id);
      hauled ||= o.road?.train.hauled === true;
      if (o.inner.run.act === 2) return { played, hauled, pictures: seamPictures(o) };
      const keys = o.legal.map((l) => String(l.key));
      const r = engine.step(s, (keys.find((k) => /^(skip|leave)|:(pass|on)$/.test(k)) ?? keys.find((k) => k.startsWith("travel:")) ?? keys[0]!) as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
    }
    throw new Error("Act 1 did not end");
  }

  it("takes no carriage where it is not the Hangman, and its act closes over the running land and not over his wreck", () => {
    const [own, other] = [throughAct1("a1_hangman"), throughAct1("a1_spare")];
    expect([own.played.has("a1-late"), own.hauled]).toEqual([true, true]);
    expect([other.played.has("a1-late"), other.hauled]).toEqual([false, false]);
    const closes = (x: typeof own) => x.pictures.filter((p) => JSON.stringify(p.lines).includes("till the cows come home"));
    expect(closes(own).map((p) => p.picture)).toEqual(["panel/a1_close"]);
    expect(closes(other)).toHaveLength(1);
    expect(closes(other)[0]!.picture).not.toBe("panel/a1_close");
    expect(JSON.stringify(other.pictures)).not.toContain("Hangman");
  });

  it.each(["map", "grown-map", "fight", "grown-fight"])("is nobody's in a run saved before: %s goes on with the boss it had", (name) => {
    const raw = JSON.parse(readFileSync(new URL(`saves/${name}.json`, import.meta.url), "utf8")) as { readonly state: LtState };
    const o = openEnvelope<Shape>(JSON.stringify(raw), expectOf(client));
    if (o.kind !== "ok") throw new Error(o.kind);
    expect(engine.observe(o.envelope.state).bosses).toEqual(["a1_hangman", "a2_town", "a3_devil"]);
  });

  // Regression (2026-12-23): a browser kept no word of what its player had met, so the same boss could wait again in the next run.
  it("is still remembered as met when the page is opened again", () => {
    const { fresh, parse, left } = engine.profiles;
    const after = left!(fresh, dealt("a1_spare"));
    expect(Object.keys(after.met ?? {})).toContain("a1_spare");
    expect(parse(JSON.parse(JSON.stringify(after)))).toEqual(after);
  });
});

describe("a boss with nothing of its own", () => {
  const fought = (key: string, motion: "full" | "reduced") => {
    const deck: readonly CardKey[] = ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"];
    const inner = structuredClone(fightStart(game, { caseId: fight(key as FightKey), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: [], hp: 80, maxHp: 80, flatcars: 5, seed: 3 })) as GameState;
    if (inner.screen.screen === "encounter") for (const e of inner.screen.enc.enemies) (e as { hp: number }).hp = 20;
    const { store, clock } = pageOn({ inner, seam: [] });
    store.setSettings({ motion });
    const snap = () => store.getSnapshot();
    const rest = async (): Promise<void> => {
      for (let t = 0; t < 30_000 && (snap().model.shell.busy || snap().model.shell.inert); t += 20) {
        clock.advance(20);
        await Promise.resolve();
      }
      expect(snap().model.shell.busy).toBe(false);
    };
    return { store, snap, rest };
  };

  it.each([["a1_spare", "full"], ["a1_spare", "reduced"], ["a3_spare", "full"], ["a3_spare", "reduced"]] as const)("strikes, is struck and falls: %s, motion %s", async (key, motion) => {
    const { store, snap, rest } = fought(key, motion);
    const press = async (starts: string): Promise<void> => {
      expect(store.press(snap().legal.find((x) => String(x.key).startsWith(starts))!.key as ActionKey)).toBeNull();
      expect(redraw(store, DESK, "desk").markup).not.toBe("");
      await rest();
    };
    const drawn = () => client.views.stage(snap().model as never, boxAt(DESK, "desk"))!;
    expect(drawn().figures.filter((x) => x.art.startsWith("enemy/"))).toHaveLength(1);
    await press("play:");
    await press("endTurn:");
    for (let n = 0; n < 4 && snap().obs!.inner.screen.view === "encounter"; n++) await press("play:");
    const { screen } = snap().obs!.inner;
    expect(key === "a3_spare" ? screen.view === "over" && screen.result : screen.view).toBe(key === "a3_spare" ? "won" : "reward");
    // What the crew say as it closes stands on the page it pays on (T7 r1 p1).
    const { markup } = redraw(store, DESK, "desk");
    expect([markup.includes('data-said="close"'), markup.includes("It&#x27;s gone.")]).toEqual([key === "a1_spare", key === "a1_spare"]);
  });

  it("is drawn in code until its painting is there, struck as it is drawn struck and striking as it stands", () => {
    const drawnInCode = (foe: string, pose: string): boolean => figureUrl(`enemy/${foe}`, pose)!.startsWith("data:image/svg+xml");
    expect(["idle", "attack", "hit"].map((pose) => drawnInCode("spare", pose))).toEqual([true, true, true]);
    expect(figureUrl("enemy/spare", "attack")).toBe(figureUrl("enemy/spare", "idle"));
    expect(figureUrl("enemy/spare", "hit")).not.toBe(figureUrl("enemy/spare", "idle"));
    expect(["idle", "attack", "hit"].map((pose) => drawnInCode("hangman", pose))).toEqual([false, false, false]);
  });
});
