// Only Skating's facts and frames (facts.tsx; the plan's unit "frames", run/results/T7/r1/p0/architect.md). The frames
// reach every moment the plan names, none missed; each composed screen the art check photographs is one frame; every
// fight of the pack is framed by its id; every save loads into the shell's store; every number a frame's page marks
// (`data-value-of`) is one the facts' truth gives; and every status, mark and debt a figure holds is drawn under it. From
// yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/facts.test.tsx

import { describe, expect, it } from "vitest";
import { renderFrame } from "../../../../harness/checks/page/sweep.tsx";
import type { FrameRecord } from "../../../../packages/shell/src/game.ts";
import { MOMENT_TAG, encounterTag } from "../../../../packages/shell/src/page.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { script } from "../facts.tsx";
import type { Shape } from "../shape.tsx";
import { COMPOSED, composeTag, offerOf, readHub } from "../shape.tsx";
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

/**
 * The moments the plan's frames unit names, by frame (T4 r4 unit client, 2026-12-20: the line of four kinds): the title
 * and the new run; the intro's screens; the cold open, its line of three, its landing at each motion level, its deck,
 * its map and a hand of ten; Hard's first hand; a card aimed and played at its foe; the bar of several kinds; a line
 * with Grip open and ridden; Dead Hang holding the closing-in hit; a Bailiff come in for a debt; Act 1's boss with his
 * Bailiff, the counter under the bar, the 720 before and as it lands, and the debt let go; Grabbed, Whistled, Roped;
 * a trick seized; the sand; the Unbending Captain; the cold open's reward, the opening stash with the gods' offer, the
 * map; a Rest with the offer, its rest and its fix; a Stash; the Shop; the map with the harder way and the part it pays;
 * a scene by row (a1-home); Act 1's boss; the ending won and lost.
 */
const NAMED = [
  "title",
  "title-settings",
  "new-run",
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
  "sand",
  "hard-captain",
  "reward",
  "stash",
  "run",
  "run-deck",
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
  });

  it("draw the gods' offer where it stands: beside the opening stash's parts, and blessings and a way past at a Rest", () => {
    const takes = (id: string) => offerOf(obsOf(byId(id))).filter((h) => readHub(h.key as string)?.t === "take").length;
    expect(takes("stash")).toBeGreaterThanOrEqual(1);
    expect(takes("rest-offer")).toBeGreaterThanOrEqual(1);
    expect(offerOf(obsOf(byId("rest-offer"))).some((h) => readHub(h.key as string)?.t === "walk")).toBe(true);
  });

  it("frame every fight of the pack by its id", () => {
    const tagged = new Set(frames.flatMap((f) => f.tags));
    expect(Object.keys(game.content.cases).filter((id) => !tagged.has(encounterTag(id)))).toEqual([]);
  });
});

describe("every frame's save", () => {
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
  it("give every number a frame's page marks", () => {
    const unread: string[] = [];
    for (const f of atRest) {
      const markup = renderFrame(client, f, [1024, 768]);
      const truth = client.facts.truth(obsOf(f));
      for (const m of markup.matchAll(/\sdata-value-of="([^"]+)"/g)) if (!(m[1]! in truth)) unread.push(`${f.id}: ${m[1]}`);
    }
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
    expect(hero("roped")["roped"]).toBe(1);
    expect(hero("grabbed")["grabbed"]).toBe(1);
    expect(hero("bailiff-in")).toMatchObject({ debt: 1 });
    expect(hero("boss-bailiff")).toMatchObject({ debt: 1 });
    const foes = client.facts.figures!(obsOf(byId("seized"))).filter((x) => x.figure !== "hero");
    expect(foes.some((x) => (x.statuses["seized"] ?? 0) > 0)).toBe(true);
  });
});
