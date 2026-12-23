// The lead card and the close: every lead card shows at most the lead's own line, beside the face of who brought the
// lead; a close stands in front of the found thing painted for it, and hands a lead on as a pin with no words.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { ActNo, FlagId, LeadId } from "@yard/core";
import { content, leadBringers, leadCorners, leadHooks } from "../src/index.ts";
import { cardWords, leadFace, noirStory, pictureOf, sceneThatTold, tell } from "../src/story/index.ts";
import type { Arrival, Passage } from "../src/story/index.ts";
import { A1_4, A1_5, A1_8, A1_9 } from "../src/act1/leads.ts";
import { ASHWORTH_STUDY, GRAY_HOMBURG, WATER_TOWER } from "../src/act1/cases.ts";
import { SOMEBODYS_BEEN_IN_HER_ROOM, THE_JUNGLE_UNDER_THE_VIADUCT } from "../src/act1/spine.ts";
import { LETTER_BURNED, TUESDAY_TAUGHT } from "../src/act1/flags.ts";

const story = noirStory;
const read = (rel: string): string => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
/** The client's art catalog: every key the client can draw, and the file its picture is. */
const catalog = new Map([...read("../../client/src/shared/assets/catalog.gen.ts").matchAll(/"key":"([^"]+)"[^\n]*?"file":"([^"]+)"/g)].map((m) => [m[1]!, m[2]!]));
/** The paintings the game is published with, by file (client/art): in every checkout, where the pictures themselves are not. */
const paintings = new Set(Object.keys((JSON.parse(read("../../client/art/paintings.json")) as { files: Record<string, unknown> }).files));
/** Whether a key's picture is painted. */
const painted = (key: string): boolean => paintings.has(`${catalog.get(key)}.webp`);
const drawn = (lead: LeadId): Arrival => ({ lead, why: "drawn", soured: false });
const DAY = 6;

/** Every way a lead's card can be reached: by the office, and by each close or day off that can hand it on. */
function everyCard(): { readonly lead: LeadId; readonly how: string; readonly scene: Passage | null }[] {
  const out: { lead: LeadId; how: string; scene: Passage | null }[] = [];
  for (const l of Object.values(content.leads)) {
    out.push({ lead: l.id, how: "the office", scene: null });
    const act = l.act as ActNo;
    for (const c of story.cases.filter((x) => content.cases[x.case]?.act === act)) {
      for (const way of ["cracked", "passed"] as const) {
        const scene = tell(story, { kind: "case", case: c.case, way }, [drawn(l.id)], [], act, DAY).scene;
        if (scene?.handed?.lead === l.id) out.push({ lead: l.id, how: `${c.case} ${way}`, scene });
      }
    }
    for (const d of story.daysOff.filter((x) => x.act === act)) {
      const scene = tell(story, { kind: "dayOff", off: d.kind }, [drawn(l.id)], [], act, DAY).scene;
      if (scene?.handed?.lead === l.id) out.push({ lead: l.id, how: d.kind, scene });
    }
  }
  return out;
}

describe("the lead card (BUILD-WORDS W5)", () => {
  const cards = everyCard().map((c) => ({ ...c, words: cardWords(c.lead, c.scene) }));


  it("reaches every lead, and many by a close that hands it on", () => {
    expect(new Set(cards.map((c) => c.lead)).size).toBe(Object.keys(content.leads).length);
    expect(cards.filter((c) => c.scene !== null).length).toBeGreaterThan(20);
  });

  it("gives every card with a speech a face the client draws, never Augie's, and no speech but the lead's own line", () => {
    const bad = cards.flatMap((c) => {
      const w = c.words;
      const where = `${c.lead} by ${c.how}`;
      if (w.says.length === 0) return [];
      if (w.corner === null) return [`${where}: a speech with no face`];
      if (w.corner === "augie" || !w.corner.startsWith("bust/") || !catalog.has(w.corner) || !painted(w.corner)) return [`${where}: ${w.corner} is no painted portrait`];
      if (w.says.length !== 1 || w.says[0] !== leadHooks[c.lead]) return [`${where}: not the lead's own line`];
      return [];
    });
    expect(bad).toEqual([]);
  });

  it("gives a lead one face however it came: its own bringer", () => {
    for (const c of cards) {
      const own = leadBringers[c.lead] ?? leadCorners[c.lead];
      if (own !== undefined) expect(c.words.corner, `${c.lead} by ${c.how}`).toBe(own);
      expect(leadFace(c.lead, c.scene), `${c.lead} by ${c.how}`).toBe(c.words.corner);
    }
  });

  it("gives a follow-up its own bringer, else the face of the close that told it", () => {
    const packard = tell(story, { kind: "case", case: WATER_TOWER, way: "cracked" }, [{ lead: A1_4, why: "followUp", soured: false }], [], 1, DAY).scene;
    expect(cardWords(A1_4, packard)).toEqual({ corner: "bust/brakeman", says: [] });
    const tag = tell(story, { kind: "case", case: GRAY_HOMBURG, way: "cracked" }, [{ lead: A1_5, why: "followUp", soured: false }], [], 1, DAY).scene;
    expect(cardWords(A1_5, tag)).toEqual({ corner: "bust/doc", says: [leadHooks[A1_5]] });
    expect(sceneThatTold([tag, null, packard], A1_4)).toBe(packard);
    expect(sceneThatTold([tag, packard], A1_8)).toBeNull();
  });

  it("holds Big Sal's calling card in his card's corner, and no line", () => {
    expect(cardWords(A1_9, null)).toEqual({ corner: "office/prop/sal_card", says: [] });
    expect(catalog.has("office/prop/sal_card") && painted("office/prop/sal_card")).toBe(true);
  });
});

describe("the close (BUILD-WORDS W6)", () => {
  const flags = (...fs: FlagId[]) => new Set(fs);

  it("names only pictures W13 painted, for every case, way and flag", () => {
    const keys = story.cases.flatMap((c) => [c.picture?.cracked, c.picture?.passed, ...(c.picture?.when ?? []).map((w) => w.then), c.head].filter((k): k is string => k !== undefined));
    expect(keys.length).toBeGreaterThan(70);
    expect(keys.filter((k) => !catalog.has(k) || !painted(k))).toEqual([]);
  });

  it("shows the found thing by how the case closed and the flags its close set", () => {
    const study = story.cases.find((c) => c.case === ASHWORTH_STUDY)!;
    expect(pictureOf(study, "cracked", flags())).toBe("close/study");
    expect(pictureOf(study, "passed", flags())).toBe("close/study.fought");
    expect(pictureOf(study, "cracked", flags(LETTER_BURNED))).toBe("close/study.letter_burned");
    const jungle = story.cases.find((c) => c.case === THE_JUNGLE_UNDER_THE_VIADUCT)!;
    // What he read of himself there is in the picture, whether or not he learned the chalk.
    expect(pictureOf(jungle, "cracked", flags(TUESDAY_TAUGHT))).toBe("close/jungle");
    expect(tell(story, { kind: "case", case: SOMEBODYS_BEEN_IN_HER_ROOM, way: "passed" }, [], [], 1, DAY).scene?.picture).toBe("close/dots_room.fought");
  });

  it("hands a lead on with no words of its own: the lead, and who brings it", () => {
    const close = tell(story, { kind: "case", case: SOMEBODYS_BEEN_IN_HER_ROOM, way: "cracked" }, [drawn(A1_8)], [], 1, DAY).scene!;
    expect(close.lines).toEqual(["Dot went out by the window, mister. In a hurry."]);
    expect(close.handed).toEqual({ lead: A1_8, by: "bust/landlady" });
  });

  it("shows only the found thing where nobody speaks, and leaves the lead to the office", () => {
    const study = tell(story, { kind: "case", case: ASHWORTH_STUDY, way: "cracked" }, [drawn(A1_8)], [], 1, DAY).scene!;
    expect(study.picture).toBe("close/study");
    expect(study.lines).toEqual([]);
    expect(study.handed).toBeUndefined();
  });
});
