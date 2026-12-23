// The story between cases (docs/yard/noir/bible/hub/office-and-city.md section 11): every case and lead has its text,
// every field keeps its word limit (section 12.1), the joining rules hold (section 11.2), no text names a person the run
// has not met, and no variant reads a flag the run cannot have set by then.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { ActNo, CaseDef, FlagId, GameState, Line } from "@yard/core";
import { buildRunExampleState, observe, step } from "@yard/core";
import { content, leadBringers, leadHooks, noir, toldFromState, toldOf } from "../src/index.ts";
import type { StateFacts } from "../src/index.ts";
import { arrivalShow, noirStory, tell } from "../src/story/index.ts";
import type { CaseStory, FlagCondition, OfficeDay, Passage, When } from "../src/story/index.ts";
import { everyJoin, prose } from "../src/story/joins.ts";
import { A1_10, A1_11, A1_1B, A1_4, A1_6, A1_7, A1_7B, A1_8, A1_8B, A1_9, A1_MIDPOINT } from "../src/act1/leads.ts";
import { A2_1, A2_1B, A2_2, A2_4, A2_5, A2_6 } from "../src/act2/leads.ts";
import { A3_1, A3_3, A3_4, A3_6 } from "../src/act3/leads.ts";
import { WINE_CELLAR } from "../src/act1/wine-cellar.ts";
import { ANCHOR, BIG_SAL_OFFICE, CABLE_STREET_SCHOOL, CLEAN_HANDS, NINTH_STREET, TAR_STREET, TWELVE_DOLLARS, WATER_TOWER } from "../src/act1/cases.ts";
import { NIGHT_COURT } from "../src/act1/boss.ts";
import { SORKINS_VAULT, THE_LEDGER_CAGE, THE_ROOFS } from "../src/act1/spine.ts";
import { JUNGLE_COFFEE, TWO_DRUNKS } from "../src/act1/street.ts";
import { DEACONS_FURNACE, GLASS_PLATES, HILL_ACCOUNT, MOLLY_B, POUR_NIGHT, STEWARD } from "../src/act2/cases.ts";
import { DOWN_NUMBER_NINE, UNION_HALL_THE_LAST_RALLY } from "../src/act2/spine.ts";
import { POLICY_WRITER, WAKE_AT_THE_ANCHOR } from "../src/act2/street.ts";
import { ASHWORTHS_MIRRORS, ATHENAEUM_CHOIR, EVERY_DEATH, MAN_IN_THE_RAIN, STOP_PRESS } from "../src/act3/cases.ts";
import { THE_READING_ROOM } from "../src/act3/spine.ts";
import { FIRE_UNANSWERED, LETTER_FOUND } from "../src/act1/flags.ts";
import { LAPEL_LAMP, WALT_HOME } from "../src/act2/flags.ts";
import { JOE_PUT_DOWN } from "../src/act3/flags.ts";

const story = noirStory;
const cases = Object.values(content.cases);
const leads = Object.values(content.leads);
const words = (t: string): number => t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const all = (ws: readonly string[]): number => words(ws.join(" "));
const caseAct = (id: string): ActNo => content.cases[id as keyof typeof content.cases]!.act;
const leadAct = (id: string): ActNo => content.leads[id as keyof typeof content.leads]!.act;
const acts = { cases: Object.fromEntries(cases.map((c) => [c.id, c.act])), leads: Object.fromEntries(leads.map((l) => [l.id, l.act])) };
/** The day the joining tests tell on: no act's office shows anything of its own on day 6. */
const DAY = 6;
/** Every office day (BUILD-WORDS W4), with its act and day. */
const officeDays = story.acts.flatMap((a) => Object.entries(a.days ?? {}).flatMap(([d, p]) => (p === undefined ? [] : [{ act: a.act, day: Number(d), p }])));
/** The office days that speak a line (only Act 1 day 9's road kid). */
const spokenDays = officeDays.filter((d) => d.p.words !== undefined);

/** Every piece of story text, with the act and the case or lead it belongs to. */
type Item = { readonly act: ActNo; readonly key: string; readonly field: string; readonly text: string };
function items(): Item[] {
  const out: Item[] = [];
  const put = (act: ActNo, key: string, field: string, ws: readonly string[] | string | undefined): void => {
    if (ws === undefined) return;
    for (const text of typeof ws === "string" ? [ws] : ws) out.push({ act, key, field, text });
  };
  for (const c of story.cases) {
    const act = caseAct(c.case);
    put(act, c.case, "cracked", c.cracked);
    put(act, c.case, "passed", c.passed);
    for (const s of c.swap ?? []) { put(act, c.case, "cracked", s.then.cracked); put(act, c.case, "passed", s.then.passed); }
    put(act, c.case, "answer", c.answer?.line);
    put(act, c.case, "hands", c.hands?.says);
  }
  for (const d of story.daysOff) {
    put(d.act, `${d.kind}${d.act}`, "line", d.line);
    for (const w of d.lineWhen ?? []) put(d.act, `${d.kind}${d.act}`, "line", w.then);
    put(d.act, `${d.kind}${d.act}`, "hands", d.hands?.says);
  }
  for (const a of story.acts) {
    put(a.act, `act${a.act}`, "beat", a.beat);
    for (const [d, p] of Object.entries(a.days ?? {})) put(a.act, `act${a.act} day ${d}`, "day", p?.words);
  }
  for (const ch of story.channels) for (const [act, j] of Object.entries(ch.joint)) put(Number(act) as ActNo, `channel ${ch.id}`, "joint", j);
  for (const p of story.intro) put(1, p.panel, "panel", p.line);
  return out;
}

describe("the story's coverage", () => {
  it("gives every case one story, and names only cases the content has", () => {
    const told = story.cases.map((c) => c.case as string);
    expect(cases.map((c) => c.id as string).filter((id) => !told.includes(id))).toEqual([]);
    expect(told.filter((id) => !(id in content.cases))).toEqual([]);
    expect(new Set(told).size).toBe(told.length);
  });

  it("gives every lead one story of the kind its arrival needs", () => {
    const told = new Map(story.leads.map((l) => [l.lead as string, l]));
    expect(story.leads.length).toBe(told.size);
    for (const lead of leads) {
      const l = told.get(lead.id);
      if (lead.kind !== "followUp") expect(l, lead.id).toBeDefined();
      // A pool or street lead may be handed on at a close, by a speaker who knows one of its circles; the midpoint and
      // the elites only arrive.
      if (lead.kind === "pool" || lead.kind === "street") expect(l!.circles?.length, `${lead.id}: circles`).toBeGreaterThan(0);
      else if (lead.kind === "followUp") expect(l, `${lead.id}: a follow-up is told by its case's how`).toBeUndefined();
      else expect(l!.circles, `${lead.id}: no circles`).toBeUndefined();
    }
    for (const id of told.keys()) expect(id in content.leads, id).toBe(true);
  });

  // BUILD-WORDS W4 (2026-12-09): a lead's arrival is part of the office, a picture with no words: before it, each came
  // as a page of words that waited for a click (the owner: "a whole bunch of claudeslop text").
  it("draws every lead's arrival in the office with a picture and tells it in no words", () => {
    for (const l of story.leads) {
      const show = arrivalShow(story, l.lead);
      expect(show === null ? [] : [show.prop, show.glass, show.ring].filter((x) => x !== undefined), l.lead).not.toEqual([]);
      const office = tell(story, { kind: "beat" }, [{ lead: l.lead, why: "drawn", soured: false }], [], leadAct(l.lead), DAY).office;
      expect(office, l.lead).toEqual([{ where: "office", speaker: l.channel, lines: [], leads: [l.lead] }]);
    }
    for (const c of story.channels) expect([c.shows.prop, c.shows.glass, c.shows.ring].filter((x) => x !== undefined), c.id).not.toEqual([]);
    // The ones whose channel would show the wrong thing (first-run.new.md 16, 37, 52, 72): Sal's card in the door, Old
    // Tuesday at the glass for his own lead, the cobbler holding up the paper, the woman in the church hat.
    expect([A1_9, A1_MIDPOINT, A1_10, A1_11].map((l) => arrivalShow(story, l))).toEqual([
      { prop: "sal_card" },
      { prop: "chalk", glass: "office/glass/tuesday" },
      { glass: "office/glass/cobbler" },
      { glass: "office/glass/kowalczyk" },
    ]);
  });

  it("gives every day off of every act its line, and every act its beat", () => {
    for (const act of [1, 2, 3] as const) {
      for (const kind of ["rest", "study", "fence"] as const) expect(story.daysOff.filter((d) => d.act === act && d.kind === kind), `${act} ${kind}`).toHaveLength(1);
      expect(story.acts.filter((a) => a.act === act)).toHaveLength(1);
    }
    expect(story.intro).toHaveLength(4);
  });

  // Story v3 10.1 (R3): Rest and Study are the cot and the desk lamp at home in every act, so they hand on nothing; the
  // Fence's host still can. The words table (2026-12-09) leaves a day off's close a picture with no words (BUILD-WORDS
  // W4: the desk at two, the cot with his shoes on).
  it("rests and studies at home in every act, with no words, handing on nothing", () => {
    for (const act of [1, 2, 3] as const) {
      const drawn = story.leads.filter((l) => l.circles !== undefined && leadAct(l.lead) === act).map((l) => ({ lead: l.lead, why: "drawn" as const, soured: false }));
      for (const off of ["rest", "study"] as const) {
        const told = tell(story, { kind: "dayOff", off }, drawn, [], act, DAY);
        expect(told.scene?.speaker, `Act ${act} ${off}`).toBe("augie");
        expect(told.scene?.handed, `Act ${act} ${off}`).toBeUndefined();
        expect(told.scene?.lines, `Act ${act} ${off}`).toEqual([]);
      }
      expect(tell(story, { kind: "dayOff", off: "fence" }, drawn, [], act, DAY).scene?.handed, `Act ${act}'s Fence`).toBeDefined();
    }
  });

});

describe("the story's word limits (section 12.1)", () => {
  // The words build (BUILD-WORDS W1, 2026-12-09) retired the per-field limits (an opening 30, a close 45, a joint 10, a
  // panel 12, the intro 46, the black line 5, and the rest): WORDS.md rule 6 budgets a screen, never a sentence, and
  // the words table holds each line as decided and read aloud (join.ts --check). A close scene's budget stands.
  it("keeps a close scene within 85 words: the how, an add, the hands and a what", () => {
    const over = everyJoin(story, acts).filter((j) => j.passage.where === "scene" && words(prose(j.passage)) > 85).map((j) => j.label);
    expect(over).toEqual([]);
  });
});

describe("the joining rules (section 11.2)", () => {
  // The lead, 2026-12-22: "Every case ends on somebody's word."
  it("ends every case on somebody's word, whichever way it is closed", () => {
    const mute = story.cases.flatMap((c) => {
      const def = content.cases[c.case]!;
      // Who closes a case for nothing: Miss Toole first to the room, the bailiff with your things, the judge with his bottle.
      const nothing = [def, ...[...def.enemies, ...def.waves.flatMap((w) => w.enemies)].map((s) => content.enemies[s.enemy])].some((x) => /"op":"(getOut|tag)"(?!,"paid":true)/.test(JSON.stringify(x)));
      const said: readonly (readonly [string, readonly string[] | undefined])[] = [
        ["cracked", c.cracked], ...(c.passed === undefined ? [] : [["passed", c.passed] as const]), ...(nothing || c.unpaid !== undefined ? [["unpaid", c.unpaid] as const] : []),
        ...(c.swap ?? []).flatMap((s) => [["swap", s.then.cracked] as const, ...(s.then.passed === undefined ? [] : [["swap, passed", s.then.passed] as const])]),
      ];
      return said.filter(([, ws]) => ws === undefined || ws.join("").trim() === "").map(([way]) => `${c.case}: ${way}`);
    });
    expect(mute).toEqual([]);
  });

  it("writes a passed how only where a case can be passed by fighting (rules 181, 182)", () => {
    for (const c of story.cases) {
      const def = content.cases[c.case]!;
      const fights = def.enemies.length > 0 || def.waves.length > 0;
      if (c.passed !== undefined || (c.swap ?? []).some((s) => s.then.passed !== undefined)) {
        expect(def.tier === "normal" && fights, `${c.case}: passed text on a case that is never passed`).toBe(true);
      }
    }
  });

  it("lets a how that tells a follow-up hand on nothing more (rule 3)", () => {
    for (const c of story.cases) {
      if (content.cases[c.case]!.followUps.length > 0) expect(c.hands, c.case).toBeUndefined();
    }
  });

  // The words build (2026-12-09) retired "a joint in that lead's act, ending in a colon": an arrival is a picture in
  // the office (BUILD-WORDS W4), and the one joint the table keeps is a person's line, the road kid's "Old Tuesday sent
  // me.", which ends as a sentence does.
  it("gives every lead a channel the office has", () => {
    for (const l of story.leads) {
      const ch = story.channels.find((c) => c.id === l.channel);
      expect(ch, `${l.lead}: ${l.channel}`).toBeDefined();
    }
  });

  it("gives every pool and street lead a speaker in its act who could hand it on", () => {
    const lonely = story.leads.filter((l) => l.circles !== undefined).filter((l) => {
      const act = leadAct(l.lead);
      const speakers = [
        ...story.cases.filter((c) => caseAct(c.case) === act && c.hands !== undefined),
        ...story.daysOff.filter((d) => d.act === act && d.hands !== undefined),
      ];
      return !speakers.some((s) => (l.circles ?? []).some((c) => s.knows.includes(c)) && !(l.about ?? []).includes(s.speaker));
    });
    expect(lonely.map((l) => l.lead)).toEqual([]);
  });

  // The words build (2026-12-09) retired "never says you": the people in the picture talk to Augie (VOICE.md rule 1).
  // That the story never teaches a rule (VOICE rule 7) stands.
  it("never tells process: no days, turns, steps or symbols", () => {
    const bad = items()
      .filter((i) => i.field !== "panel")
      .filter((i) => {
        const outsideQuotes = i.text.replace(/'[^']*'/g, "");
        return /\b(day \d+|turn \d+|symbols?|HP)\b/i.test(outsideQuotes);
      })
      .map((i) => `${i.key} ${i.field}: ${i.text}`);
    expect(bad).toEqual([]);
  });

  it("ends every sentence-run in a stop and starts every what with a capital", () => {
    for (const i of items()) {
      if (i.field === "joint") continue;
      expect(i.text, i.key).toMatch(/[.!?'"]\*?$/);
      expect(i.text, i.key).toMatch(/^['*A-Z]/);
    }
  });
});

describe("tell", () => {
  it("tells a follow-up in the how, and sends the day's draw to the office by its channel", () => {
    const told = tell(story, { kind: "case", case: WATER_TOWER, way: "cracked" }, [{ lead: A1_4, why: "followUp", soured: false }, { lead: A1_6, why: "drawn", soured: false }], [], 1, DAY);
    expect(told.scene?.leads).toEqual([A1_4]);
    expect(told.scene?.handed).toBeUndefined();
    // A note under the door, drawn in the office, with no words (W4).
    expect(told.office).toEqual([{ where: "office", speaker: "door", lines: [], leads: [A1_6] }]);
  });

  it("lets the case's speaker tell a what she would know (the maid, the dame)", () => {
    const told = tell(story, { kind: "case", case: TAR_STREET, way: "cracked" }, [{ lead: A1_8B, why: "drawn", soured: false }], [], 1, DAY);
    // Lottie's close in the words table's words, beside her portrait (W2); the lead she hands on is a pin under it.
    expect(told.scene!.speaker).toBe("bust/lottie");
    expect(told.scene!.lines).toEqual(["You're the one looking for Dot? It wasn't the Ragman she was scared of, mister. It was some gentleman."]);
    expect(told.scene!.leads).toEqual([A1_8B]);
    expect(told.office).toEqual([]);
  });

  it("never lets a speaker tell a what about themselves", () => {
    const told = tell(story, { kind: "dayOff", off: "fence" }, [{ lead: A1_8, why: "drawn", soured: false }], [], 1, DAY);
    expect(told.scene!.handed).toBeUndefined();
    expect(told.office[0]!.speaker).toBe("door");
  });

  it("hands on at most one what, and only one whose circles the speaker knows", () => {
    const told = tell(story, { kind: "case", case: NINTH_STREET, way: "cracked" }, [{ lead: A1_7, why: "drawn", soured: false }, { lead: A1_8, why: "drawn", soured: false }, { lead: A1_9, why: "elite", soured: false }], [], 1, DAY);
    expect(told.scene!.leads).toEqual([A1_8]);
    expect(told.office.map((p) => p.leads[0])).toEqual([A1_7, A1_9]);
  });

  it("sends the midpoint and the elites to the office by their channel, soured or not, with no words", () => {
    const mid = tell(story, { kind: "case", case: NIGHT_COURT, way: "cracked" }, [{ lead: A1_MIDPOINT, why: "midpoint", soured: false }], [], 1, DAY).office[0]!;
    expect(mid).toEqual({ where: "office", speaker: "chalk", lines: [], leads: [A1_MIDPOINT] });
    for (const soured of [true, false]) {
      const elite = tell(story, { kind: "beat" }, [{ lead: A3_4, why: "elite", soured }], [LETTER_FOUND], 3, DAY).office[0]!;
      expect(elite, `soured ${soured}`).toEqual({ where: "office", speaker: "door", lines: [], leads: [A3_4] });
    }
  });

  it("reads a how's variants by the flags the case's close set", () => {
    // Joe called by his name or put down, Tuesday says which. The Last Rally's close is Gorski's either way. Down Number
    // Nine's is Nell's, of the man brought up or of Walt, and its picture shows Walt beside her with walt_home.
    const named = tell(story, { kind: "case", case: MAN_IN_THE_RAIN, way: "cracked" }, [], [], 3, DAY).scene!;
    const down = tell(story, { kind: "case", case: MAN_IN_THE_RAIN, way: "cracked" }, [], [JOE_PUT_DOWN], 3, DAY).scene!;
    expect(named.lines).toEqual(["You said his name, and he came to the fire. Nobody'd said it since August."]);
    expect(down.lines).toEqual(["You never said his name, Sloane. His mark stays on my pillar."]);
    const hall = (flags: FlagId[]) => prose(tell(story, { kind: "case", case: UNION_HALL_THE_LAST_RALLY, way: "cracked" }, [], flags, 2, DAY).scene!);
    expect(hall([])).toMatch(/^We're going down to sit in Number Nine/);
    expect(hall([LAPEL_LAMP])).toBe(hall([]));
    const nine = (flags: FlagId[]) => tell(story, { kind: "case", case: DOWN_NUMBER_NINE, way: "cracked" }, [], flags, 2, DAY).scene!;
    expect([nine([]), nine([WALT_HOME])].map((p) => [p.lines, p.picture])).toEqual([
      [["That's not my Walt. He's somebody's, though."], "close/down_number_nine"],
      [["He knows me. He's asked me twice what month it is."], "close/down_number_nine.walt_home"],
    ]);
  });

  // BUILD-WORDS W3 (2026-12-09): an act's day 1 has no office and no case card, so no act has a call: Act 1's was the
  // line the owner read first, "Read me this carbon. Bring my Dot home." (BRIEF 5.21).
  it("tells nothing in the office as an act starts, and nothing more on a day nothing arrives", () => {
    for (const act of [1, 2, 3] as const) expect(tell(story, { kind: "actStart" }, [], [], act, 1).office, `act ${act}`).toEqual([]);
    const boss = tell(story, { kind: "case", case: THE_LEDGER_CAGE, way: "cracked" }, [], [], 1, DAY);
    expect(boss.scene!.lines).toEqual(["You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper."]);
    expect(boss.office).toEqual([]);
  });

  it("is pure: the same inputs give the same words", () => {
    const run = () => tell(story, { kind: "case", case: STOP_PRESS, way: "passed" }, [{ lead: A3_1, why: "drawn", soured: false }, { lead: A3_6, why: "elite", soured: true }], [FIRE_UNANSWERED], 3, DAY);
    expect(run()).toEqual(run());
  });
});

/** An office day's line as the office says it: beside its speaker's face, its words alone, no lead. */
const officeOf = (p: OfficeDay): Passage => ({ where: "office", speaker: p.speaker!, lines: [...p.words!], leads: [] });
const saysIt = (office: readonly Passage[], p: OfficeDay): number => office.filter((x) => x.leads.length === 0 && x.lines.join(" ") === p.words!.join(" ")).length;

describe("the office's days (BUILD-WORDS W4)", () => {
  it("draws the act's days: Act 1's road kid and cage on day 9, Act 2's toe tag, glove and handbill on days 5, 7 and 10, Act 3's lamps on days 5 and 9", () => {
    expect(officeDays.map(({ act, day, p }) => `${act}.${day} ${[p.glass, p.prop, p.window].filter((x) => x !== undefined).join(" ")}${p.stays === true ? " (stays)" : ""}`)).toEqual([
      "1.9 office/glass/road_kid chalk_cage (stays)",
      "2.5 tag",
      "2.7 glove (stays)",
      "2.10 handbill",
      "3.5 office/window.3.lamps",
      "3.9 landing_lamp (stays)",
    ]);
    // Act 1 day 9's road kid says the only line the office speaks in Act 1 (act1.pictures.md), beside his own face.
    expect(spokenDays.map(({ act, day, p }) => `${act}.${day} ${p.speaker}: ${p.words!.join(" ")}`)).toEqual([
      "1.9 bust/road_kid: Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning.",
    ]);
  });

  it("falls after day 1 and within the act", () => {
    for (const { act, day } of officeDays) {
      // Day 1 has no office: the act's cold open comes straight after its seam (W3).
      expect(day, `${act}.${day}`).toBeGreaterThan(1);
      expect(day, `${act}.${day}`).toBeLessThanOrEqual(content.economy.daysPerAct);
    }
  });

  it("says its line on its day only, once, ahead of the day's arrivals", () => {
    for (const { act, day, p } of spokenDays) {
      const drawn = story.leads.filter((l) => l.circles !== undefined && leadAct(l.lead) === act).slice(0, 2).map((l) => ({ lead: l.lead, why: "drawn" as const, soured: false }));
      for (const did of [null, { kind: "dayOff", off: "rest" } as const, { kind: "beat" } as const]) {
        const office = tell(story, did, drawn, [], act, day).office;
        expect(office[0], `${act}.${day} after ${did?.kind ?? "nothing"}`).toEqual(officeOf(p));
        expect(saysIt(office, p), `${act}.${day}`).toBe(1);
        expect(office.slice(1).map((x) => x.leads.length > 0), `${act}.${day}: the arrivals follow`).toEqual(office.slice(1).map(() => true));
        for (const other of [day - 1, day + 1]) expect(saysIt(tell(story, did, drawn, [], act, other).office, p), `${act}.${day} on day ${other}`).toBe(0);
      }
    }
  });

  it("is told on the step that turns to its day, and from a save of that day, but not the next day", () => {
    // A real step: Act 1's board on day 8, then Rest; the engine turns to day 9.
    const restOn = (day: number) => {
      const { state } = buildRunExampleState(noir, { difficulty: "regular", seed: 1063010, start: { at: "board", day } });
      const action = { t: "offDuty", what: "rest" } as const;
      const r = step(noir, state, action);
      if (!r.ok) throw new Error(`Rest on day ${day} was refused`);
      return { state: r.state, told: toldOf(story, content, { before: observe(noir, state), after: observe(noir, r.state), action, events: r.events, last: r.state.run.lastEncounter }) };
    };
    const facts = (s: GameState): StateFacts => ({ act: s.run.act, day: s.run.day, flags: s.run.flags, offered: s.run.offered, board: s.run.leads.map((l) => l.lead), last: s.run.lastEncounter, closed: s.run.closed, lastOffDuty: s.run.actLog.lastOffDuty });
    const chalk = story.acts.find((a) => a.act === 1)!.days![9]!;
    const nine = restOn(8);
    expect(nine.state.run.day).toBe(9);
    expect(saysIt(nine.told!.told.office, chalk)).toBe(1);
    expect(saysIt(toldFromState(story, content, facts(nine.state)).told.office, chalk)).toBe(1);
    const ten = restOn(9);
    expect(ten.state.run.day).toBe(10);
    expect(saysIt(ten.told!.told.office, chalk)).toBe(0);
    expect(saysIt(toldFromState(story, content, facts(ten.state)).told.office, chalk)).toBe(0);
    // Every act's, from a save of its day: after a day off, and after a day nothing told (no scene before it).
    for (const { act, day, p } of spokenDays) {
      for (const lastOffDuty of [day - 1, 0]) {
        const s: StateFacts = { act, day, flags: [], offered: [], board: [], last: null, closed: [], lastOffDuty };
        expect(saysIt(toldFromState(story, content, s).told.office, p), `${act}.${day}, last day off ${lastOffDuty}`).toBe(1);
        expect(saysIt(toldFromState(story, content, { ...s, day: day + 1 }).told.office, p), `${act}.${day + 1}`).toBe(0);
      }
    }
  });

  it("is printed by the joins as its words alone", () => {
    const joins = everyJoin(story, acts).filter((j) => j.label.startsWith("day "));
    expect(joins.map((j) => `${j.act} ${j.label}: ${prose(j.passage)}`)).toEqual(spokenDays.map(({ act, day, p }) => `${act} day ${day} ${p.speaker}: ${p.words!.join(" ")}`));
  });
});

/** Names a run may not have met, and where each may stand (rule 7 of section 11.2). Everything else is a known word. */
const NAMES: Readonly<Record<string, (i: Item) => boolean>> = (() => {
  const only = (...keys: string[]) => (i: Item) => keys.includes(i.key);
  const inAct = (...a: ActNo[]) => (i: Item) => a.includes(i.act);
  const or = (...fs: ((i: Item) => boolean)[]) => (i: Item) => fs.some((f) => f(i));
  const mercer = or(only(CLEAN_HANDS, A1_10, MAN_IN_THE_RAIN, THE_READING_ROOM));
  const lottie = only(TAR_STREET, A1_7, A1_7B, STOP_PRESS, A3_3);
  const haller = only(WINE_CELLAR, ANCHOR, "ashworth_study");
  // Act 3 names him from its cold open, the Ball; Big Sal names his Trust in Act 2's Numbers Man (the words table).
  const ashworth = or(inAct(1, 3), only(HILL_ACCOUNT, A2_4, POLICY_WRITER));
  const sorkin = or(inAct(1), only(A3_4));
  const pacek = only(A2_2, STEWARD, GLASS_PLATES, DOWN_NUMBER_NINE);
  return {
    Joe: mercer, Mercer: mercer, Whistling: mercer,
    Lottie: lottie, Brandt: lottie,
    Bridget: haller, Fritz: haller, Haller: haller,
    Daly: only(A1_1B, WINE_CELLAR),
    June: only(NIGHT_COURT), Lacey: only(NIGHT_COURT),
    Stanley: only(A1_11, CABLE_STREET_SCHOOL), Kowalczyk: only(A1_11), Professor: only(A1_11),
    Sal: or(only(A1_9, BIG_SAL_OFFICE), inAct(3)), SAL: only(A1_9), Peacoat: only(A1_10, TWELVE_DOLLARS),
    Carl: only(JUNGLE_COFFEE), Rosie: only(TWO_DRUNKS),
    Fenn: only(THE_ROOFS, SORKINS_VAULT, THE_LEDGER_CAGE),
    Ashworth: ashworth, Ashworths: ashworth, Alderman: or(inAct(1), only(A3_4)),
    Abe: sorkin, Sorkin: sorkin,
    Walt: pacek, Pacek: pacek,
    Emil: only(GLASS_PLATES), Ostrow: only(GLASS_PLATES),
    Gus: only(A2_6, POUR_NIGHT), Vukovich: only(A2_6),
    Feeney: only(WAKE_AT_THE_ANCHOR),
    Leland: only(A2_5), Lamentations: only(A2_5, DEACONS_FURNACE), Jeremiah: only(DEACONS_FURNACE),
    Molly: only(A2_1, A2_1B, MOLLY_B),
    Honoria: only(ATHENAEUM_CHOIR), Vail: only(ATHENAEUM_CHOIR),
    Recorder: only(A3_6, EVERY_DEATH),
    // The Ashworth Trust: named on screen first by Act 2's closing ("The Trust still had its paper.").
    Trust: or(inAct(3), only(POLICY_WRITER)),
    // Coyle and Dunne: Act 2's men. Act 1 no longer names them: story v3 C1's close took the Dunne people out of the
    // Ragman's last words.
    Pops: inAct(1), Lund: inAct(3),
    // The new Act 2 fights' own people.
    Fitch: inAct(2), Zucker: inAct(2), Cleo: inAct(2),
    Miss: inAct(2), Vera: inAct(2), Toole: inAct(2), Agnes: inAct(2), Bloor: inAct(2), Lonnie: inAct(2), Pike: inAct(2), Halfhand: inAct(2), Rusk: inAct(2), Tom: inAct(2),
    Voorhees: inAct(2), Gorski: inAct(2), Kowalskis: inAct(2),
    Coyle: inAct(2, 3), Dunne: inAct(2, 3),
    Treasury: inAct(2, 3), Local: inAct(2), Section: inAct(2),
  };
})();

/** The recurring cast (story section 7), Harrow's places and institutions, and ordinary words that open a sentence. */
const KNOWN = new Set(`
  Day Five What Twice Say Club If Mine Come Don Thank Did Leave
  Augie Benny Colonel Lusk Doc Dot Hale Hales Ambrose Mayor Ida Pruitt Rosa Quill Tuesday Old Ragman Feld
  Anchor Athenaeum Bell Gilded Cable Street City Hall Crown Hill Line LINE CROWN Cut Flats Fourth Fulton Kessler Viaduct Lantern Row
  Savings Bank Ninth Pier Nine Sluice Gate Tar Harrow Ledger League Civic Improvement County Marne Canadian French Brothers B C L
  Monday Thursday Thursdays Friday Tuesday August October Octobers God Company Cook Deacon Mrs Number Payday Rain Rich Sandhogs Scabs
  SEE Type Family Dusk Forty Twenty Ten Three Two One Once Only
  A Another At Both By Crates Down Every Everybody He Her His I In It Its Just Lifted Melts Mostly Neither Never New No Nobody Not Now
  On Outside Over Page Pinned She Since Smoke So Somebody Something That The Then They This Tonight Under We Whatever When Whose
  Wrapped You Your Big Four Packard Front Mr Sloane Wrapping Public Library Nothing Ball Saturday Through Men Nineteen
  An X Read Bring Who Chalk
  Dear Lovely Ninety Tomorrow Tuesdays Walter
  Crale Sons Sabo Janos Strand Lieutenant Lt Flatfoot Six Is Two Can Attack Drop Undertaker Door Sit Eat Get My
  Armistice Bed Black Car Death Eleven Fourteen Hands Keep Kid Laszlo Let Listen Ma March Mister Seconds Silk Water
  March Hands Ma Mister Eleven Fourteen Car Keep Listen Death Let
  All And Boots Costs Cousins Go Here Hold Last Look Out Some Take Tear Thanks There Thirty Those Want Well Where Will Would
`.split(/\s+/).filter((w) => w !== ""));

describe("names (rule 7 of section 11.2)", () => {
  it("names a person only where the run has met them, and no unvetted name at all", () => {
    const bad: string[] = [];
    for (const i of items()) {
      for (const m of i.text.matchAll(/\b[A-Z][A-Za-z]*/g)) {
        const name = m[0];
        const rule = NAMES[name];
        if (rule !== undefined ? !rule(i) : !KNOWN.has(name)) bad.push(`${name} in ${i.key} ${i.field}`);
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });
});

describe("flags (rules 5 and 6 of section 11.2)", () => {
  /** The earliest act in which the run can set each flag: by a case's effects, a lead going cold, an enemy, or the calendar. */
  const setIn = (() => {
    const at = new Map<string, ActNo>();
    const mark = (flag: string, act: ActNo) => at.set(flag, Math.min(at.get(flag) ?? 3, act) as ActNo);
    const walk = (node: unknown, act: ActNo): void => {
      if (Array.isArray(node)) for (const n of node) walk(n, act);
      else if (node !== null && typeof node === "object") {
        const o = node as Record<string, unknown>;
        const flag = o["flag"];
        if (typeof flag === "string" && (o["op"] === "setFlag" || o["cold"] === "consequence")) mark(flag, act);
        for (const v of Object.values(o)) walk(v, act);
      }
    };
    for (const c of cases) walk(c, c.act);
    for (const l of leads) walk(l, l.act);
    for (const e of Object.values(content.enemies)) walk(e, Math.min(...e.acts) as ActNo);
    for (const r of Object.values(content.relics)) walk(r, 1);
    for (const a of content.acts) for (const c of a.calendar ?? []) mark(c.flag, a.act);
    return at;
  })();

  const reads = (act: ActNo, key: string, list: readonly When<unknown>[] | undefined): { act: ActNo; key: string; c: FlagCondition }[] =>
    (list ?? []).flatMap((w) => w.when.map((c) => ({ act, key, c })));

  it("reads only flags the content has, set in the same act or an earlier one", () => {
    const all = [
      ...story.cases.flatMap((c: CaseStory) => [...reads(caseAct(c.case), c.case, c.swap), ...reads(caseAct(c.case), c.case, c.picture?.when)]),
      ...story.daysOff.flatMap((d) => [...reads(d.act, `${d.kind}${d.act}`, d.lineWhen), ...reads(d.act, `${d.kind}${d.act}`, d.pictureWhen)]),
    ];
    // Ten since the words build: a lead's adds went with its office passage (BUILD-WORDS W4), a case's with its close's
    // words (W6); a close's found thing and a day off's picture read their flags instead.
    expect(all.length).toBeGreaterThanOrEqual(10);
    const bad = all.filter(({ act, c }) => !(c.flag in content.flags) || (setIn.get(c.flag) ?? 9) > act).map(({ key, c }) => `${key}: ${c.flag}`);
    expect(bad).toEqual([]);
  });
});

describe("the speakers", () => {
  // Her Mark 4b (the split's ruling 16; a plant, 2026-12-10): the picket line's opening was said by "the scab foreman"
  // while its fighter was cast "the special policeman", and a plant standing him on another kind passed every test. An
  // enemy who opens a case is in it from its first turn (rule 175: on the board, or waiting to come in), as the kind and
  // the cast the line names, not only from a later wave a calendar day brings.
  // Her Mark 4c (story v2 C8): the Ball's opening, Ashworth's, was said by an enemy in no wave until he stood at the
  // lectern as a person; no case is excepted now.
  it("give every case's opening line by an enemy to one in it from the first turn, by kind and cast", () => {
    const bad = Object.values(content.cases).flatMap((c) => {
      const who = c.opening?.who;
      if (who === undefined || who.by !== "enemy") return [];
      const slots = [...c.enemies, ...c.waves.filter((w) => w.waits !== undefined || w.turn === 1).flatMap((w) => w.enemies)];
      const there = slots.some((e) => e.enemy === who.enemy && e.ifFlag === undefined && (who.cast === undefined || (e.cast?.cast === "fixed" && e.cast.name === who.cast)));
      return there ? [] : [`${c.id}: ${who.enemy}${who.cast === undefined ? "" : ` cast "${who.cast}"`}`];
    });
    expect(bad).toEqual([]);
  });

  // BUILD-WORDS W2 (2026-12-09): every close, lead line and fight line the words table keeps carries who says it, a
  // face with a portrait (VOICE.md rule 1), and Augie says only his narrated lines (VOICE rule 3).
  const read = (rel: string): string => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
  /** The client's art catalog, and the portraits BUILD-WORDS section 4 lists to paint (W13 wires them in). */
  const busts = new Set([...read("../../client/src/shared/assets/catalog.gen.ts").matchAll(/"(bust\/[a-z_]+)"/g)].map((m) => m[1]!));
  const build = read("../../../../docs/yard/noir/words/BUILD-WORDS.md");
  const toPaint = new Set([...build.slice(build.indexOf("## 4."), build.indexOf("## 5.")).matchAll(/`bust\.([a-z_]+)`/g)].map((m) => `bust/${m[1]!}`));
  const portrait = (s: string): boolean => s === "augie" || busts.has(s) || toPaint.has(s);
  /** The strings the table cuts: they wait on the unit that stops showing them, and are nobody's line in the new words. */
  const table = (JSON.parse(read("../../../../docs/yard/noir/words/words.json")) as { entries: { old: string | null; new: string | null }[] }).entries;
  const cut = new Set(table.flatMap((e) => (e.new === null && e.old !== null ? [e.old] : [])));
  const kept = (ws: readonly string[]): string[] => ws.filter((w) => !cut.has(w));
  const closeLines = (c: CaseStory): string[] =>
    kept([...c.cracked, ...(c.passed ?? []), ...(c.swap ?? []).flatMap((s) => [...s.then.cracked, ...(s.then.passed ?? [])])]);
  /** The closes Augie tells himself: the school (Act 1, W2), and the Midnight Incline, where nobody else came down to tell it. */
  const AUGIES_CLOSES = new Set<string>([CABLE_STREET_SCHOOL, "the_midnight_incline"]);

  it("speak through a bust the art has or section 4 paints, or are Augie", () => {
    const speakers = [...story.cases.map((c) => c.speaker), ...story.daysOff.map((d) => d.speaker), ...story.leads.flatMap((l) => l.about ?? []), ...Object.values(leadBringers)];
    expect(speakers.filter((s) => !portrait(s))).toEqual([]);
  });

  it("give every close with words the face that says them; Augie closes only the school and the last car up the hill", () => {
    const spoken = story.cases.filter((c) => closeLines(c).length > 0);
    expect(spoken.length).toBeGreaterThan(30);
    expect(spoken.filter((c) => c.speaker === "augie" && !AUGIES_CLOSES.has(c.case)).map((c) => `${c.case}: ${closeLines(c)[0]}`)).toEqual([]);
    // The ones Augie held before W2, by the read-throughs: the Ragman dying, Big Sal, the kid with her scarf, Stanley's
    // school (Augie's own line), Act 2's stevedore and the night man, Act 3's foreman and Vail.
    expect([THE_ROOFS, BIG_SAL_OFFICE, MOLLY_B, HILL_ACCOUNT, STOP_PRESS, ATHENAEUM_CHOIR, CABLE_STREET_SCHOOL].map((id) => story.cases.find((c) => c.case === id)!.speaker)).toEqual([
      "bust/ragman", "bust/big_sal", "bust/stevedore", "bust/night_man", "bust/foreman", "bust/vail", "augie",
    ]);
  });

  it("give every lead's line a bringer, never Augie", () => {
    expect(Object.keys(leadHooks).filter((l) => !cut.has(leadHooks[l as keyof typeof leadHooks]!) && leadBringers[l as keyof typeof leadBringers] === undefined)).toEqual([]);
    expect(Object.entries(leadBringers).filter(([, b]) => b === "augie")).toEqual([]);
  });

  // Her Mark 4b, the task's item 1: the words build left "The water's fine." with Dunne and "That's a company man" with
  // Gorski, where the table's reasons give them to Hale and Dunne. Who says each of Act 2's fight lines is data.
  it("give Act 2's fight lines the speakers the table's reasons name: Strand and the shift boss, the Miner, Dunne twice, Hale twice", () => {
    const who = (l: Line) => (l.who.by === "augie" ? "augie" : l.who.by === "person" ? `person ${l.who.person}` : `enemy ${l.who.enemy}${l.who.cast === undefined ? "" : ` (${l.who.cast})`}`);
    const spine = ["section_four", "down_number_nine", "union_hall_the_last_rally", "sluice_gate_nine"].map((id) => content.cases[id as never]!);
    expect(spine.flatMap((c) => [c.opening, ...c.beats.flatMap((b) => [b.line, ...b.steps.map((st) => st.line)])].flatMap((l) => (l === null || l === undefined ? [] : [`${c.id}: ${who(l)}: ${l.says}`])))).toEqual([
      "section_four: person strand: This is company business, Mr. Sloane. Go home.",
      "section_four: person shift_boss: That's five of them tapping. There's only four men down there.",
      "down_number_nine: enemy sandhog: Turn that lamp out. They don't like the light down here.",
      "union_hall_the_last_rally: person dunne: That's a company man, boys. Throw him out.",
      "union_hall_the_last_rally: person dunne: Go on, sit down in Number Nine! I hope you drown down there.",
      "sluice_gate_nine: enemy mayor_hale: Come on in, Mr. Sloane. The water's fine.",
      "sluice_gate_nine: enemy mayor_hale: Mr. Ashworth has been very generous to this city.",
    ]);
    // The picket line's speaker is the special policeman, on the Torpedo he stands on (story v2 C6).
    expect(who(content.cases["coffee_on_the_picket_line_act2" as never]!.opening!)).toBe("enemy torpedo (the special policeman)");
  });

  // Her Mark 4c (the split's ruling 29): Act 3's spine as Act 2's above. Ashworth says the Ball's two lines as the person
  // at its lectern and the house's as the enemy come through the glass; Graves says the Mirrors' from his waiting wave;
  // Dot the Reading Room's. The ten house forms say one line, so the house is read once.
  it("give Act 3's fight lines the speakers the table's reasons name: Ashworth at the lectern twice, Dot, Graves, Ashworth behind the glass", () => {
    const who = (l: Line) => (l.who.by === "augie" ? "augie" : l.who.by === "person" ? `person ${l.who.person}` : `enemy ${l.who.enemy}${l.who.cast === undefined ? "" : ` (${l.who.cast})`}`);
    const said = (c: CaseDef) => [c.opening, ...c.beats.flatMap((b) => [b.line, ...b.steps.map((st) => st.line)])].flatMap((l) => (l === null || l === undefined ? [] : [`${c.id}: ${who(l)}: ${l.says}`]));
    const spine = ["the_civic_improvement_ball", "the_reading_room", "ashworths_mirrors", "the_ashworth_house_bell_candle"].map((id) => content.cases[id as never]!);
    expect(spine.flatMap(said)).toEqual([
      "the_civic_improvement_ball: person ashworth: Ambrose Hale gave his whole life to this city.",
      "the_civic_improvement_ball: person ashworth: Thank you, Mr. Sloane. I'll read every word.",
      "the_reading_room: person dot: They've come to burn the books. Don't let them near the table.",
      "ashworths_mirrors: enemy graves: Mr. Ashworth is not at home, sir.",
      "the_ashworth_house_bell_candle: enemy ashworth: Come in, Mr. Sloane. One of those windows is yours.",
    ]);
    const houses = Object.values(content.cases).filter((c) => c.act === 3 && c.tier === "boss" && c.id.startsWith("the_ashworth_house"));
    expect(houses).toHaveLength(10);
    expect(new Set(houses.map((c) => JSON.stringify(said(c).map((l) => l.slice(l.indexOf(":"))))))).toEqual(new Set([JSON.stringify([": enemy ashworth: Come in, Mr. Sloane. One of those windows is yours."])]));
  });

  it("let Augie say no fight line, step line either, and of the seams only closing Act 1's panel 3 and the ending's court line", () => {
    const fight = cases.flatMap((c) => [c.opening, ...c.beats.flatMap((b) => [b.line, ...b.steps.map((st) => st.line)])].flatMap((l) => (l === null || l === undefined || l.who.by !== "augie" || cut.has(l.says) ? [] : [`${c.id}: ${l.says}`])));
    expect(fight).toEqual([]);
    const seams = content.acts.flatMap((a, i) => (["closing", "opening", "ending"] as const).flatMap((part) => (a[part] ?? []).flatMap((slots, p) => slots.flatMap((slot) => (slot.says === null ? [] : Array.isArray(slot.says) ? (slot.says as readonly Line[]) : [slot.says as Line]).flatMap((l) => (l.who.by === "augie" ? [`act ${i + 1} ${part} panel ${p + 1}: ${l.says}`] : []))))));
    expect(seams).toEqual(["act 1 closing panel 3: I signed the Ragman's papers for two years and never read one.", "act 3 ending panel 2: I swore to what I'd witnessed, and the court threw out every debt in his books."]);
  });
});
