// The Debtor drawn as the people it is shown as (art top-up 3, 2026-12-05): the finals' manifest lists, for each cast
// name, the figures painted for it (`casts.debtor`), and a Debtor showing name N is drawn as the first figure on N's list
// that no other standing Debtor is already drawn as, taken in the order they came in; with none free, or no list, as
// the Debtor's own art. Up to three Debtors stand at once (Sorkin's Vault opens on three), and "a yard man" repeats,
// so the art painted three of him. The owner (BRIEF 5.4): "it should still make sense". The words build (BUILD-WORDS
// W7, 2026-12-09) took the Debtors' names off: each is named Debtor and wears a stranger's face, the yard men's three.

import { afterAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { EncounterView } from "@yard/core";
import type { ArtStatus } from "../../src/shared/assets/catalog.ts";
import { castFigure, initAssets } from "../../src/shared/assets/resolve.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import { testStore } from "./store-runs.ts";
import { parseSpendPayload } from "@yard/core";

const FIGURE = { height: 0.4, canvas: [500, 760], baseline: 756, anchor: 220, poses: ["idle", "attack", "hit"] };
const YARD_MEN = ["debtor_yard_man_1", "debtor_yard_man_2", "debtor_yard_man_3"];
const NAMED: Record<string, string> = { "June Lacey": "debtor_june", "Leon Hatch": "debtor_leon", "Fritz Haller": "debtor_haller", "Stanley Kowalczyk": "debtor_stanley" };
const ALL = [...Object.values(NAMED), ...YARD_MEN];

function manifest() {
  return {
    stage: { spritePxPerUnit: 1882 },
    characters: { debtor: { ...FIGURE, height: 0.42 }, ...Object.fromEntries(ALL.map((f) => [f, FIGURE])) },
    people: {},
    backgrounds: {},
    casts: { debtor: { ...Object.fromEntries(Object.entries(NAMED).map(([n, f]) => [n, [f]])), "a yard man": YARD_MEN } },
  };
}

async function art(onDisk: readonly string[]): Promise<void> {
  const status: ArtStatus = { style: "B", source: null, real: Object.fromEntries(onDisk.map((f) => [`char.${f}.idle`, `char.${f}.idle.webp`])), standins: {} };
  await initAssets(noir.content, async () => status, async () => manifest());
}

afterAll(async () => {
  await initAssets(noir.content, async () => null, async () => null);
});

describe("a cast enemy's figure", () => {
  it("is the first on its name's list not taken and on disk, else none", async () => {
    await art(ALL);
    expect(castFigure("debtor", "a yard man", new Set())).toBe("debtor_yard_man_1");
    expect(castFigure("debtor", "a yard man", new Set(["debtor_yard_man_1"]))).toBe("debtor_yard_man_2");
    expect(castFigure("debtor", "a yard man", new Set(YARD_MEN))).toBeNull();
    expect(castFigure("debtor", "June Lacey", new Set())).toBe("debtor_june");
    expect(castFigure("debtor", "the Ragman's man", new Set())).toBeNull();
    expect(castFigure("debtor", null, new Set())).toBe("debtor_yard_man_1");
    expect(castFigure("debtor", null, new Set(YARD_MEN))).toBeNull();
    expect(castFigure("mugger", null, new Set())).toBeNull();
    expect(castFigure("mugger", "a yard man", new Set())).toBeNull();
    // Screen look 5, defect 5: one person is his own painting whatever enemy shows him (Stanley a Pickpocket at the
    // School, Haller a Mugger at the Anchor).
    expect(castFigure("pickpocket", "Stanley Kowalczyk", new Set())).toBe("debtor_stanley");
    expect(castFigure("mugger", "Fritz Haller", new Set())).toBe("debtor_haller");
    // Coyle's stoker, a Bootlegger by his numbers, stands at the furnace with his hands empty and no crate of bottles in them.
    expect(castFigure("bootlegger", "the stoker", new Set())).toBeNull();
    await art([...ALL, "striker"]);
    expect(castFigure("bootlegger", "the stoker", new Set())).toBe("striker");
    // A figure whose idle is not on disk is never drawn: the Debtor's own art instead.
    await art(["debtor_yard_man_2"]);
    expect(castFigure("debtor", "a yard man", new Set())).toBe("debtor_yard_man_2");
    expect(castFigure("debtor", "June Lacey", new Set())).toBeNull();
  });

  it("draws the three Debtors of The Ragman's Vault as three strangers, in the order they came in, and keeps each one's figure from turn to turn", async () => {
    await art(ALL);
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, "sorkins_vault"));
    clock.advance(1000);
    const snap = store.getSnapshot();
    const enc = snap.obs!.screen as EncounterView;
    const debtors = enc.enemies.filter((e) => e.enemy === "debtor");
    expect(debtors.length).toBe(3);
    const drawn = debtors.map((e) => snap.knownEnemies.get(e.uid)!.figure);
    expect(new Set(drawn).size, `${drawn.join(", ")}`).toBe(3);
    // No Debtor carries a name: each is the kind's, Debtor, and its face a stranger's.
    for (const e of debtors) expect(e.cast).toBeNull();
    for (const e of debtors) expect(snap.knownEnemies.get(e.uid)!.title).toBe("Debtor");
    // The strangers take their figures in the order they came in (uids rise as they arrive).
    const men = [...debtors].sort((a, b) => a.uid - b.uid);
    expect(men.map((e) => snap.knownEnemies.get(e.uid)!.figure)).toEqual(YARD_MEN.slice(0, men.length));
    // The stage and the layout size them as the figures they are drawn as.
    const fit = frameFor({ w: 1440, h: 900 });
    if (!fit.ok) throw new Error("no frame");
    const m = encounterModel(snap, fit.frame, noir.content)!;
    for (const e of debtors) expect(m.drawnAs(e.uid)).toBe(snap.knownEnemies.get(e.uid)!.figure);
    // The next turn re-reads every enemy: each standing one keeps the figure it came in as.
    const end = legalOf(snap.obs, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)!;
    expect(store.press(end.key)).toBeNull();
    clock.advance(5000);
    const next = store.getSnapshot();
    for (const e of (next.obs!.screen as EncounterView).enemies.filter((x) => x.enemy === "debtor")) expect(next.knownEnemies.get(e.uid)!.figure, `${e.uid}`).toBe(drawn[debtors.findIndex((d) => d.uid === e.uid)]);
  });

  it("draws the Debtor as its own art without the figures' art", async () => {
    await art([]);
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, "sorkins_vault"));
    clock.advance(1000);
    const snap = store.getSnapshot();
    const enc = snap.obs!.screen as EncounterView;
    for (const e of enc.enemies.filter((x) => x.enemy === "debtor")) expect(snap.knownEnemies.get(e.uid)!.figure).toBeNull();
  });
});
