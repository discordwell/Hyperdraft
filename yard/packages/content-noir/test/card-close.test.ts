// The lead card and the close in the new words (BUILD-WORDS W5, W6, 2026-12-09): every lead card shows one speech beside
// the face of who brought the lead, a lead-in only on a card its sayer brought; every close speaks through the faces
// beside its speeches, in front of the found thing W13 painted for it, and hands a lead on as a pin with no words.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { ActNo, FlagId, LeadId } from "@yard/core";
import { content, leadBringers, leadCorners, leadHooks } from "../src/index.ts";
import { cardWords, leadFace, noirStory, pictureOf, sceneThatTold, tell } from "../src/story/index.ts";
import type { Arrival, Passage } from "../src/story/index.ts";
import { A1_3, A1_4, A1_5, A1_7B, A1_8, A1_9, A1_MIDPOINT } from "../src/act1/leads.ts";
import { ASHWORTH_STUDY, BIG_SAL_OFFICE, CABLE_STREET_SCHOOL, GRAY_HOMBURG, WATER_TOWER } from "../src/act1/cases.ts";
import { SOMEBODYS_BEEN_IN_HER_ROOM, THE_JUNGLE_UNDER_THE_VIADUCT } from "../src/act1/spine.ts";
import { LETTER_BURNED, TUESDAY_TAUGHT } from "../src/act1/flags.ts";

const story = noirStory;
const read = (rel: string): string => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
/** The client's art catalog: a key the client can draw. */
const catalog = new Set([...read("../../client/src/shared/assets/catalog.gen.ts").matchAll(/"key":"([^"]+)"/g)].map((m) => m[1]!));
const FINALS = "art-runs/yard-noir/final/B";
const ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
/** The finals the commit holds. A stage's lane checks out `yard/` and `docs/yard/` alone and runs this test at its end
 * (the HM check, 2026-12-10: every gameplay lane's loop failed here on pictures that are in the trunk). Empty outside git. */
const tracked: ReadonlySet<string> = (() => {
  try {
    return new Set(execFileSync("git", ["-C", ROOT, "ls-tree", "-r", "--name-only", "HEAD", "--", FINALS], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean));
  } catch {
    return new Set();
  }
})();
/** Whether W13's painting of a key is in the finals: a file here (a real one, or its LFS pointer in a checkout that has
 * not pulled it), or one the commit holds outside a sparse checkout's folders. */
const painted = (key: string): boolean => {
  const file = `${FINALS}/${key.replaceAll("/", ".")}.webp`;
  return existsSync(`${ROOT}${file}`) || tracked.has(file);
};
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
  const cards = everyCard().map((c) => ({ ...c, words: cardWords(story, c.lead, content.leads[c.lead]!.act as ActNo, c.scene) }));
  const leadIns = new Set([...story.cases.flatMap((c) => (c.hands?.says === undefined ? [] : [c.hands.says])), ...story.channels.flatMap((ch) => (ch.bringer === undefined ? [] : Object.values(ch.joint)))]);

  it("reaches every lead, and many by a close that hands it on", () => {
    expect(new Set(cards.map((c) => c.lead)).size).toBe(Object.keys(content.leads).length);
    expect(cards.filter((c) => c.scene !== null).length).toBeGreaterThan(100);
  });

  it("gives every card with a speech a face the client draws, never Augie's, and at most one speech: a lead-in, then the lead's line", () => {
    const bad = cards.flatMap((c) => {
      const w = c.words;
      const where = `${c.lead} by ${c.how}`;
      if (w.says.length === 0) return [];
      if (w.corner === null) return [`${where}: a speech with no face`];
      if (w.corner === "augie" || !w.corner.startsWith("bust/") || !catalog.has(w.corner) || !painted(w.corner)) return [`${where}: ${w.corner} is no painted portrait`];
      if (w.says.length > 2 || (w.says.length === 2 && !leadIns.has(w.says[0]!))) return [`${where}: more than one speech`];
      if (w.says.at(-1) !== leadHooks[c.lead]) return [`${where}: not the lead's own line`];
      return [];
    });
    expect(bad).toEqual([]);
  });

  it("puts a close's lead-in only on the card of a lead it hands on, beside the face that says it", () => {
    const sorkin = cards.find((c) => c.lead === A1_8 && c.how === `${SOMEBODYS_BEEN_IN_HER_ROOM} cracked`)!.words;
    expect(sorkin).toEqual({ corner: "bust/landlady", says: ["Here's one for nothing.", leadHooks[A1_8]] });
    expect(cards.find((c) => c.lead === A1_8 && c.how === "the office")!.words.says).toEqual([leadHooks[A1_8]]);
    // Big Sal's close hands on through Sal's boy at the door, on the boy's own lead only.
    const sal = cards.filter((c) => c.how === `${BIG_SAL_OFFICE} cracked`);
    expect(sal.length).toBeGreaterThan(0);
    for (const c of sal) expect(c.words.says[0] === "Want a tip? Costs a dollar.", c.lead).toBe(c.words.corner === "bust/sal_boy");
    // Every other lead-in stays off every other card.
    const said = cards.filter((c) => c.words.says.length === 2);
    expect(new Set(said.map((c) => `${c.words.corner}: ${c.words.says[0]}`))).toEqual(new Set(["bust/landlady: Here's one for nothing.", "bust/sal_boy: Want a tip? Costs a dollar.", "bust/road_kid: Old Tuesday sent me."]));
  });

  // The words build's lookers (2026-12-09): the Fire Bell's card put the landlady's face and her lead-in before the
  // neighbor's shout, and the Water Tower's card handed on at Tuesday's fire showed Tuesday saying the boy's line.
  it("gives a lead one face however it came: its own bringer, with a close's lead-in only on that speaker's own lead", () => {
    for (const c of cards) {
      const own = leadBringers[c.lead] ?? leadCorners[c.lead];
      if (own !== undefined) expect(c.words.corner, `${c.lead} by ${c.how}`).toBe(own);
      expect(leadFace(story, c.lead, content.leads[c.lead]!.act as ActNo, c.scene), `${c.lead} by ${c.how}`).toBe(c.words.corner);
    }
    const fire = cards.find((c) => c.lead === A1_7B && c.how === `${SOMEBODYS_BEEN_IN_HER_ROOM} cracked`)!.words;
    expect(fire).toEqual({ corner: "bust/neighbor", says: [leadHooks[A1_7B]] });
    const tower = cards.find((c) => c.lead === A1_3 && c.how === `${THE_JUNGLE_UNDER_THE_VIADUCT} cracked`)!.words;
    expect(tower).toEqual({ corner: "bust/road_kid", says: ["Old Tuesday sent me.", leadHooks[A1_3]] });
  });

  it("opens a chalk lead's card with the road kid's line, and never Tuesday's own", () => {
    expect(cardWords(story, A1_3, 1, null)).toEqual({ corner: "bust/road_kid", says: ["Old Tuesday sent me.", leadHooks[A1_3]] });
    expect(cardWords(story, A1_MIDPOINT, 1, null)).toEqual({ corner: "bust/tuesday", says: [leadHooks[A1_MIDPOINT]] });
  });

  it("gives a follow-up its own bringer, else the face of the close that told it", () => {
    const packard = tell(story, { kind: "case", case: WATER_TOWER, way: "cracked" }, [{ lead: A1_4, why: "followUp", soured: false }], [], 1, DAY).scene;
    expect(cardWords(story, A1_4, 1, packard)).toEqual({ corner: "bust/brakeman", says: [] });
    const tag = tell(story, { kind: "case", case: GRAY_HOMBURG, way: "cracked" }, [{ lead: A1_5, why: "followUp", soured: false }], [], 1, DAY).scene;
    expect(cardWords(story, A1_5, 1, tag)).toEqual({ corner: "bust/doc", says: [leadHooks[A1_5]] });
    expect(sceneThatTold([tag, null, packard], A1_4)).toBe(packard);
    expect(sceneThatTold([tag, packard], A1_8)).toBeNull();
  });

  it("holds Big Sal's calling card in his card's corner, and no line", () => {
    expect(cardWords(story, A1_9, 1, null)).toEqual({ corner: "office/prop/sal_card", says: [] });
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
    expect(pictureOf(jungle, "passed", flags(TUESDAY_TAUGHT))).toBe("close/jungle.tuesday_taught");
    expect(tell(story, { kind: "case", case: SOMEBODYS_BEEN_IN_HER_ROOM, way: "passed" }, [], [], 1, DAY).scene?.picture).toBe("close/dots_room.fought");
  });

  it("speaks the school's close in two speeches, Augie's then Stanley's", () => {
    const school = tell(story, { kind: "case", case: CABLE_STREET_SCHOOL, way: "cracked" }, [], [], 1, DAY).scene!;
    expect(school.speaker).toBe("augie");
    expect(school.lines).toEqual(["He didn't say a word until his mother's stop."]);
    expect(school.answer).toEqual({ speaker: "bust/stanley", lines: ["You won't tell my ma about the wallets, will you?"] });
  });

  it("hands a lead on with no words of its own: the lead, and who brings it", () => {
    const close = tell(story, { kind: "case", case: SOMEBODYS_BEEN_IN_HER_ROOM, way: "cracked" }, [drawn(A1_8)], [], 1, DAY).scene!;
    expect(close.lines).toEqual(["Ragman's men, the both of them. Cousins! Well. She paid her rent on time. Mostly."]);
    expect(close.handed).toEqual({ lead: A1_8, by: "bust/landlady", says: "Here's one for nothing." });
    // The study's close has no words: its found thing says it, and Bridget's face is on the lead it hands on.
    const study = tell(story, { kind: "case", case: ASHWORTH_STUDY, way: "cracked" }, [], [], 1, DAY).scene!;
    expect(study.lines).toEqual([]);
    expect(study.picture).toBe("close/study");
  });

  it("heads every Act 1 elite's and boss's receipt with a portrait", () => {
    const tops = Object.values(content.cases).filter((c) => c.act === 1 && c.tier !== "normal");
    expect(tops.length).toBeGreaterThan(5);
    expect(tops.filter((c) => story.cases.find((s) => s.case === c.id)?.head === undefined).map((c) => c.id)).toEqual([]);
  });
});
