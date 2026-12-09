// The story between cases (docs/yard/noir/bible/hub/office-and-city.md section 11): every case and lead has its text,
// every field keeps its word limit (section 12.1), the joining rules hold (section 11.2), no text names a person the run
// has not met, and no variant reads a flag the run cannot have set by then.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { ActNo, FlagId, GameState, Line } from "@yard/core";
import { buildRunExampleState, observe, step } from "@yard/core";
import { content, leadBringers, leadHooks, noir, toldFromState, toldOf } from "../src/index.ts";
import type { StateFacts } from "../src/index.ts";
import { noirStory, openingFor, tell } from "../src/story/index.ts";
import type { CaseStory, DayPassage, FlagCondition, LeadStory, Passage, When } from "../src/story/index.ts";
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
import { UNION_HALL_THURSDAY_NIGHT } from "../src/act2/spine.ts";
import { WAKE_AT_THE_ANCHOR } from "../src/act2/street.ts";
import { ASHWORTHS_MIRRORS, ATHENAEUM_CHOIR, EVERY_DEATH, MAN_IN_THE_RAIN, STOP_PRESS } from "../src/act3/cases.ts";
import { THE_READING_ROOM, THE_SPUR } from "../src/act3/spine.ts";
import { FIRE_UNANSWERED, LETTER_FOUND } from "../src/flags.ts";
import { CAVE_IN_UNANSWERED } from "../src/act2/flags.ts";
import { JOE_PUT_DOWN } from "../src/act3/flags.ts";

const story = noirStory;
const cases = Object.values(content.cases);
const leads = Object.values(content.leads);
const words = (t: string): number => t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const all = (ws: readonly string[]): number => words(ws.join(" "));
const caseAct = (id: string): ActNo => content.cases[id as keyof typeof content.cases]!.act;
const leadAct = (id: string): ActNo => content.leads[id as keyof typeof content.leads]!.act;
const acts = { cases: Object.fromEntries(cases.map((c) => [c.id, c.act])), leads: Object.fromEntries(leads.map((l) => [l.id, l.act])) };
/** The day the joining tests tell on: no act has a passage of its own on day 6 (R8). */
const DAY = 6;
/** Every day's own passage (R8), with its act and day. */
const dayPassages = story.acts.flatMap((a) => Object.entries(a.days ?? {}).flatMap(([d, p]) => (p === undefined ? [] : [{ act: a.act, day: Number(d), p }])));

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
    put(act, c.case, "opening", c.opening);
    for (const ws of Object.values(c.openingBy ?? {})) put(act, c.case, "opening", ws);
    put(act, c.case, "cracked", c.cracked);
    put(act, c.case, "passed", c.passed);
    for (const s of c.swap ?? []) { put(act, c.case, "cracked", s.then.cracked); put(act, c.case, "passed", s.then.passed); }
    for (const a of c.add ?? []) put(act, c.case, "add", a.then);
    put(act, c.case, "hands", c.hands);
  }
  for (const l of story.leads) {
    const act = leadAct(l.lead);
    put(act, l.lead, "what", l.what);
    put(act, l.lead, "arrives", l.arrives);
    put(act, l.lead, "soured", l.soured);
    for (const a of l.add ?? []) put(act, l.lead, "add", a.then);
  }
  for (const d of story.daysOff) {
    put(d.act, `${d.kind}${d.act}`, "line", d.line);
    for (const w of d.lineWhen ?? []) put(d.act, `${d.kind}${d.act}`, "line", w.then);
    put(d.act, `${d.kind}${d.act}`, "hands", d.hands);
  }
  for (const a of story.acts) {
    put(a.act, `act${a.act}`, "caption", a.caption);
    put(a.act, `act${a.act}`, "call", a.call?.words);
    put(a.act, `act${a.act}`, "beat", a.beat);
    for (const t of Object.values(a.hazed)) put(a.act, `act${a.act}`, "teaser", t);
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
      if (lead.kind === "pool" || lead.kind === "street") {
        expect(l!.what?.length, `${lead.id}: a what`).toBeGreaterThan(0);
        expect(l!.circles?.length, `${lead.id}: circles`).toBeGreaterThan(0);
      } else if (lead.kind === "followUp") {
        expect(l, `${lead.id}: a follow-up is told by its case's how`).toBeUndefined();
      } else {
        expect(l!.arrives?.length, `${lead.id}: arrives`).toBeGreaterThan(0);
        expect(l!.what, `${lead.id}: no what`).toBeUndefined();
      }
      if (lead.kind === "elite") expect(l!.soured?.length, `${lead.id}: soured`).toBeGreaterThan(0);
    }
    for (const id of told.keys()) expect(id in content.leads, id).toBe(true);
  });

  it("gives every day off of every act its line, and every act its caption and beat", () => {
    for (const act of [1, 2, 3] as const) {
      for (const kind of ["rest", "study", "fence"] as const) expect(story.daysOff.filter((d) => d.act === act && d.kind === kind), `${act} ${kind}`).toHaveLength(1);
      expect(story.acts.filter((a) => a.act === act)).toHaveLength(1);
    }
    expect(story.intro).toHaveLength(4);
  });

  // Story v3 10.1 (R3): Rest and Study are the cot and the desk lamp at home in every act, told by Augie alone, so they
  // hand on nothing; the Fence's host still can.
  it("rests and studies at home in every act, in Augie's words, handing on nothing", () => {
    const LINES: Readonly<Record<string, string>> = {
      rest2: "Rain on the glass all night. Doc came up at six and sewed what he could.",
      study2: "Dot brought the colliery's safety reports. We read them under the lamp till two.",
      rest3: "The lamp outside burned till dawn. I slept with the blind down.",
      study3: "Dot and the Trust's ledgers, and the lamp until two.",
    };
    for (const act of [1, 2, 3] as const) {
      const drawn = story.leads.filter((l) => l.what !== undefined && leadAct(l.lead) === act).map((l) => ({ lead: l.lead, why: "drawn" as const, soured: false }));
      for (const off of ["rest", "study"] as const) {
        const told = tell(story, { kind: "dayOff", off }, drawn, [], act, DAY);
        expect(told.scene?.speaker, `Act ${act} ${off}`).toBe("augie");
        expect(told.scene?.under, `Act ${act} ${off}`).toBeUndefined();
        if (act > 1) expect(told.scene?.lines, `Act ${act} ${off}`).toEqual([LINES[`${off}${act}`]]);
      }
      expect(tell(story, { kind: "dayOff", off: "fence" }, drawn, [], act, DAY).scene?.under, `Act ${act}'s Fence`).toBeDefined();
    }
  });

  it("opens each case two ways only where two leads reach it", () => {
    for (const c of story.cases) {
      for (const lead of Object.keys(c.openingBy ?? {})) {
        const def = content.leads[lead as keyof typeof content.leads];
        expect(def, `${c.case}: ${lead}`).toBeDefined();
        const reaches = def!.target.kind === "case" ? [def!.target.case] : def!.target.routes.map((r) => r.case);
        expect(reaches, `${c.case}: ${lead} reaches it`).toContain(c.case);
      }
    }
    expect(openingFor(story, WINE_CELLAR, A1_1B)[0]).toMatch(/^Mrs\. Daly/);
    expect(openingFor(story, WINE_CELLAR, null)[0]).toMatch(/^Cook let me in/);
  });
});

describe("the story's word limits (section 12.1)", () => {
  // A day off's line is 16: story v3 10.1's Act 2 Rest ("Rain on the glass all night. Doc came up at six and sewed what
  // he could.") is 16 words, and the Rest screen's 20 (run bar 4 and the line) still holds.
  const LIMIT: Record<string, number> = { opening: 30, cracked: 45, passed: 45, add: 15, hands: 10, what: 25, arrives: 45, soured: 20, joint: 10, line: 16, panel: 12, caption: 12, teaser: 12, call: 25, beat: 15, day: 45 };
  it("keeps every field within its limit", () => {
    const over = items().filter((i) => words(i.text) > LIMIT[i.field]!).map((i) => `${i.key} ${i.field} ${words(i.text)}/${LIMIT[i.field]}: ${i.text}`);
    expect(over).toEqual([]);
  });

  it("counts a field's sentences together", () => {
    const over: string[] = [];
    const check = (key: string, field: string, ws: readonly string[] | undefined): void => {
      if (ws !== undefined && all(ws) > LIMIT[field]!) over.push(`${key} ${field} ${all(ws)}`);
    };
    for (const c of story.cases) { check(c.case, "opening", c.opening); check(c.case, "cracked", c.cracked); check(c.case, "passed", c.passed); }
    for (const l of story.leads) { check(l.lead, "what", l.what); check(l.lead, "arrives", l.arrives); check(l.lead, "soured", l.soured); }
    expect(over).toEqual([]);
  });

  // Story v3 7.1: the intro's four panels are 45 words, the black line is one short sentence.
  it("keeps the intro within 46 words, each panel within 12, and the black line within 5", () => {
    expect(all(story.intro.map((p) => p.line))).toBeLessThanOrEqual(46);
    for (const p of story.intro) expect(words(p.line), p.panel).toBeLessThanOrEqual(12);
    expect(words(story.black)).toBeLessThanOrEqual(5);
  });

  it("keeps a close scene within 85 words: the how, an add, the hands and a what", () => {
    const over = everyJoin(story, acts).filter((j) => j.passage.where === "scene" && words(prose(j.passage)) > 85).map((j) => j.label);
    expect(over).toEqual([]);
  });
});

describe("the joining rules (section 11.2)", () => {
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

  it("gives every channel a lead uses a joint in that lead's act, ending in a colon", () => {
    for (const l of story.leads) {
      const ch = story.channels.find((c) => c.id === l.channel);
      expect(ch, `${l.lead}: ${l.channel}`).toBeDefined();
      if (l.what !== undefined) expect(ch!.joint[leadAct(l.lead)], `${l.lead}: ${l.channel} in act ${leadAct(l.lead)}`).toMatch(/:$/);
    }
    for (const a of story.acts) if (a.call !== undefined) expect(story.channels.some((c) => c.id === a.call!.channel)).toBe(true);
  });

  it("gives every what a speaker in its act who could hand it on", () => {
    const lonely = story.leads.filter((l) => l.what !== undefined).filter((l) => {
      const act = leadAct(l.lead);
      const speakers = [
        ...story.cases.filter((c) => caseAct(c.case) === act && c.hands !== undefined),
        ...story.daysOff.filter((d) => d.act === act && d.hands !== undefined),
      ];
      return !speakers.some((s) => (l.circles ?? []).some((c) => s.knows.includes(c)) && !(l.about ?? []).includes(s.speaker));
    });
    expect(lonely.map((l) => l.lead)).toEqual([]);
  });

  it("never says you, and never tells process: no days, turns, steps or symbols", () => {
    const bad = items()
      .filter((i) => i.field !== "panel")
      .filter((i) => {
        const outsideQuotes = i.text.replace(/'[^']*'/g, "");
        return /\byou(r)?\b/i.test(outsideQuotes) || /\b(day \d+|turn \d+|symbols?|HP)\b/i.test(outsideQuotes);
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
    expect(told.scene?.under).toBeUndefined();
    expect(told.office).toHaveLength(1);
    expect(told.office[0]!.lines).toEqual(["A note under the door, in pencil:", "Two hoods leaned on the newsstand on Ninth every Friday, for money the vendor never owed. It was Friday."]);
  });

  it("lets the case's speaker tell a what she would know (the maid, the dame)", () => {
    const told = tell(story, { kind: "case", case: TAR_STREET, way: "cracked" }, [{ lead: A1_8B, why: "drawn", soured: false }], [], 1, DAY);
    expect(prose(told.scene!)).toBe(
      "Lottie came out the window coughing and wouldn't let go of the sill. Dot had been scared of a gentleman, she said. Not the Ragman. A gentleman. Wrapped in my coat, she told me one more thing. Ida pawned her wedding band at Sorkin's for the Ragman's interest. 'He gave me a paper,' she said. 'I made my mark. Who reads?'",
    );
    expect(told.scene!.leads).toEqual([A1_8B]);
    expect(told.office).toEqual([]);
  });

  it("never lets a speaker tell a what about themselves", () => {
    const told = tell(story, { kind: "dayOff", off: "fence" }, [{ lead: A1_8, why: "drawn", soured: false }], [], 1, DAY);
    expect(told.scene!.under).toBeUndefined();
    expect(told.office[0]!.speaker).toBe("door");
  });

  it("hands on at most one what, and only one whose circles the speaker knows", () => {
    const told = tell(story, { kind: "case", case: NINTH_STREET, way: "cracked" }, [{ lead: A1_7, why: "drawn", soured: false }, { lead: A1_8, why: "drawn", soured: false }, { lead: A1_9, why: "elite", soured: false }], [], 1, DAY);
    expect(told.scene!.leads).toEqual([A1_8]);
    expect(told.office.map((p) => p.leads[0])).toEqual([A1_7, A1_9]);
  });

  it("tells the midpoint and the elites by their own passage, soured or not, with their flags' adds", () => {
    const mid = tell(story, { kind: "case", case: NIGHT_COURT, way: "cracked" }, [{ lead: A1_MIDPOINT, why: "midpoint", soured: false }], [], 1, DAY).office[0]!;
    expect(mid.speaker).toBe("chalk");
    expect(mid.lines[0]).toMatch(/^Old Tuesday climbed my stairs/);
    const sour = tell(story, { kind: "beat" }, [{ lead: A3_4, why: "elite", soured: true }], [LETTER_FOUND], 3, DAY).office[0]!;
    expect(sour.lines).toEqual(["Ashworth drew his curtains tighter, and his guests came early."]);
    const found = tell(story, { kind: "beat" }, [{ lead: A3_4, why: "elite", soured: false }], [LETTER_FOUND], 3, DAY).office[0]!;
    expect(found.lines.at(-1)).toBe("His letter about the silver was still in my coat.");
  });

  it("reads a how's variants by the flags the case's close set", () => {
    const named = tell(story, { kind: "case", case: MAN_IN_THE_RAIN, way: "cracked" }, [], [], 3, DAY).scene!;
    const down = tell(story, { kind: "case", case: MAN_IN_THE_RAIN, way: "cracked" }, [], [JOE_PUT_DOWN], 3, DAY).scene!;
    expect(named.lines[0]).toMatch(/^I said his name/);
    expect(down.lines[0]).toMatch(/^I put him down/);
    const hall = (flags: FlagId[]) => prose(tell(story, { kind: "case", case: UNION_HALL_THURSDAY_NIGHT, way: "cracked" }, [], flags, 2, DAY).scene!);
    expect(hall([])).toMatch(/went home/);
    expect(hall([CAVE_IN_UNANSWERED])).not.toMatch(/went home/);
  });

  it("opens an act by its call, and tells nothing more on a day nothing arrives", () => {
    expect(tell(story, { kind: "actStart" }, [], [], 2, 1).office[0]!.lines[0]).toMatch(/Rosa Quill/);
    // Story v3 7.1: Act 1's call is Ida's, opening on her channel's joint (the cold open's case card shows it).
    expect(tell(story, { kind: "actStart" }, [], [], 1, 1).office).toEqual([
      { where: "office", speaker: "ida", lines: ["Ida Pruitt on the landing, smelling of lye: 'They say you stood up to your captain. Read me this carbon. Bring my Dot home.'"], leads: [] },
    ]);
    const boss = tell(story, { kind: "case", case: THE_LEDGER_CAGE, way: "cracked" }, [], [], 1, DAY);
    expect(boss.scene!.lines[0]).toMatch(/^Fenn died laughing/);
    expect(boss.office).toEqual([]);
  });

  // C11 (story v3 7.3, word for word): Act 3 opens on the lamp outside the window, in 25 words or fewer.
  it("opens Act 3 on the window's channel: the lamp that lit itself", () => {
    const call = story.acts.find((a) => a.act === 3)!.call!;
    expect(call).toEqual({ channel: "window", words: ["The lamp outside my window lit itself at dusk. Nobody climbed the pole."] });
    expect(all(call.words)).toBeLessThanOrEqual(25);
    expect(story.channels.find((c) => c.id === "window")!.joint[3]).toMatch(/:$/);
    expect(tell(story, { kind: "actStart" }, [], [], 3, 1).office).toEqual([{ where: "office", speaker: "window", lines: [...call.words], leads: [] }]);
  });

  it("is pure: the same inputs give the same words", () => {
    const run = () => tell(story, { kind: "case", case: STOP_PRESS, way: "passed" }, [{ lead: A3_1, why: "drawn", soured: false }, { lead: A3_6, why: "elite", soured: true }], [FIRE_UNANSWERED], 3, DAY);
    expect(run()).toEqual(run());
  });
});

/** A day's passage as the office prints it (R8): its channel's place, its words alone, no lead. */
const officeOf = (p: DayPassage): Passage => ({ where: "office", speaker: p.channel, lines: [...p.words], leads: [] });
const saysIt = (office: readonly Passage[], p: DayPassage): number => office.filter((x) => x.leads.length === 0 && x.lines.join(" ") === p.words.join(" ")).length;

describe("a day's passage (R8)", () => {
  it("writes this wave's three: Act 1's chalk on day 9, Act 2's telephone on day 7, Act 3's cobbler on day 9", () => {
    expect(dayPassages.map(({ act, day, p }) => `${act}.${day} ${p.channel}`)).toEqual(["1.9 chalk", "2.7 phone", "3.9 cobbler"]);
    expect(dayPassages.map(({ p }) => p.words.join(" "))).toEqual([
      "Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning.",
      "The telephone. A voice that gave no name: 'The Hill remembers its witnesses, Mr. Sloane.'",
      "Feld the cobbler, up the stairs with a message: a League lamp burned on my landing. Nobody had carried it up.",
    ]);
  });

  it("keeps each within 45 words, after day 1, on a channel with a joint in its act", () => {
    for (const { act, day, p } of dayPassages) {
      expect(all(p.words), `${act}.${day}`).toBeLessThanOrEqual(45);
      // Day 1's one leadless office passage is the act's call (the client reads it so).
      expect(day, `${act}.${day}`).toBeGreaterThan(1);
      expect(day, `${act}.${day}`).toBeLessThanOrEqual(content.economy.daysPerAct);
      expect(story.channels.find((c) => c.id === p.channel)?.joint[act], `${act}.${day}: ${p.channel}`).toMatch(/:$/);
    }
  });

  it("is told on its day only, once, ahead of the day's arrivals, with no joint printed before it", () => {
    for (const { act, day, p } of dayPassages) {
      const joint = story.channels.find((c) => c.id === p.channel)!.joint[act]!;
      const drawn = story.leads.filter((l) => l.what !== undefined && leadAct(l.lead) === act).slice(0, 2).map((l) => ({ lead: l.lead, why: "drawn" as const, soured: false }));
      for (const did of [null, { kind: "dayOff", off: "rest" } as const, { kind: "beat" } as const]) {
        const office = tell(story, did, drawn, [], act, day).office;
        expect(office[0], `${act}.${day} after ${did?.kind ?? "nothing"}`).toEqual(officeOf(p));
        // Its lead-in is its own (two say their channel's joint word for word): no joint is printed before it.
        expect(prose(office[0]!), `${act}.${day} after ${joint}`).toBe(p.words.join(" "));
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
    for (const { act, day, p } of dayPassages) {
      for (const lastOffDuty of [day - 1, 0]) {
        const s: StateFacts = { act, day, flags: [], offered: [], board: [], last: null, closed: [], lastOffDuty };
        expect(saysIt(toldFromState(story, content, s).told.office, p), `${act}.${day}, last day off ${lastOffDuty}`).toBe(1);
        expect(saysIt(toldFromState(story, content, { ...s, day: day + 1 }).told.office, p), `${act}.${day + 1}`).toBe(0);
      }
    }
  });

  it("is printed by the joins as its words alone", () => {
    const joins = everyJoin(story, acts).filter((j) => j.label.startsWith("day "));
    expect(joins.map((j) => `${j.act} ${j.label}: ${prose(j.passage)}`)).toEqual(dayPassages.map(({ act, day, p }) => `${act} day ${day} ${p.channel}: ${p.words.join(" ")}`));
  });
});

/** Names a run may not have met, and where each may stand (rule 7 of section 11.2). Everything else is a known word. */
const NAMES: Readonly<Record<string, (i: Item) => boolean>> = (() => {
  const only = (...keys: string[]) => (i: Item) => keys.includes(i.key);
  const inAct = (...a: ActNo[]) => (i: Item) => a.includes(i.act);
  const or = (...fs: ((i: Item) => boolean)[]) => (i: Item) => fs.some((f) => f(i));
  const mercer = or(only(CLEAN_HANDS, A1_10, MAN_IN_THE_RAIN, THE_READING_ROOM));
  const lottie = only(TAR_STREET, A1_7, A1_7B, STOP_PRESS, A3_3);
  const haller = only(WINE_CELLAR, ANCHOR);
  const ashworth = or(inAct(1), only(HILL_ACCOUNT, A2_4, A3_4, ASHWORTHS_MIRRORS));
  const sorkin = or(inAct(1), only(A3_4));
  const pacek = only(A2_2, STEWARD, GLASS_PLATES, THE_SPUR);
  return {
    Joe: mercer, Mercer: mercer, Whistling: mercer,
    Lottie: lottie, Brandt: lottie,
    Bridget: haller, Fritz: haller, Haller: haller,
    Daly: only(A1_1B, WINE_CELLAR),
    June: only(NIGHT_COURT), Lacey: only(NIGHT_COURT),
    Stanley: only(A1_11, CABLE_STREET_SCHOOL), Kowalczyk: only(A1_11), Professor: only(A1_11),
    Sal: only(A1_9, BIG_SAL_OFFICE), SAL: only(A1_9), Peacoat: only(A1_10, TWELVE_DOLLARS),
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
    Trust: inAct(3),
    // Coyle and Dunne: Act 2's men. Act 1 no longer names them: story v3 C1's close took the Dunne people out of the
    // Ragman's last words.
    Coyle: inAct(2, 3), Dunne: inAct(2, 3),
    Treasury: inAct(2, 3), Local: inAct(2), Section: inAct(2),
  };
})();

/** The recurring cast (story section 7), Harrow's places and institutions, and ordinary words that open a sentence. */
const KNOWN = new Set(`
  Augie Benny Lusk Doc Dot Hale Hales Ambrose Mayor Ida Pruitt Rosa Quill Tuesday Old Ragman Feld
  Anchor Athenaeum Bell Gilded Cable Street City Hall Crown Hill Line LINE CROWN Cut Flats Fourth Fulton Kessler Viaduct Lantern Row
  Savings Bank Ninth Pier Nine Sluice Gate Tar Harrow Ledger League Civic Improvement County Marne Canadian French Brothers B C L
  Monday Thursday Thursdays Friday Tuesday August October Octobers God Company Cook Deacon Mrs Number Payday Rain Rich Sandhogs Scabs
  SEE Type Family Dusk Forty Twenty Ten Three Two One Once Only
  A Another At Both By Crates Down Every Everybody He Her His I In It Its Just Lifted Melts Mostly Neither Never New No Nobody Not Now
  On Outside Over Page Pinned She Since Smoke So Somebody Something That The Then They This Tonight Under We Whatever When Whose
  Wrapped You Your Big Four Packard Front Mr Sloane Wrapping Public Library Nothing Ball Saturday Through Men Nineteen
  An X Read Bring Who Chalk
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
      ...story.cases.flatMap((c: CaseStory) => [...reads(caseAct(c.case), c.case, c.swap), ...reads(caseAct(c.case), c.case, c.add)]),
      ...story.leads.flatMap((l: LeadStory) => reads(leadAct(l.lead), l.lead, l.add)),
      ...story.daysOff.flatMap((d) => reads(d.act, `${d.kind}${d.act}`, d.lineWhen)),
    ];
    expect(all.length).toBeGreaterThan(15);
    const bad = all.filter(({ act, c }) => !(c.flag in content.flags) || (setIn.get(c.flag) ?? 9) > act).map(({ key, c }) => `${key}: ${c.flag}`);
    expect(bad).toEqual([]);
  });
});

describe("the speakers", () => {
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
    kept([...c.cracked, ...(c.passed ?? []), ...(c.swap ?? []).flatMap((s) => [...s.then.cracked, ...(s.then.passed ?? [])]), ...(c.add ?? []).map((a) => a.then)]);
  /** Augie's narrated close in Act 1 (W2): the school's. */
  const AUGIES_CLOSES = new Set<string>([CABLE_STREET_SCHOOL]);

  it("speak through a bust the art has or section 4 paints, or are Augie", () => {
    const speakers = [...story.cases.map((c) => c.speaker), ...story.daysOff.map((d) => d.speaker), ...story.leads.flatMap((l) => l.about ?? []), ...Object.values(leadBringers)];
    expect(speakers.filter((s) => !portrait(s))).toEqual([]);
  });

  it("give every close with words the face that says them; Augie closes only the school", () => {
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

  it("let Augie say no fight line, and of the seams only closing Act 1's panel 3 and the ending's court line", () => {
    const fight = cases.flatMap((c) => [c.opening, ...c.beats.map((b) => b.line)].flatMap((l) => (l === null || l === undefined || l.who.by !== "augie" || cut.has(l.says) ? [] : [`${c.id}: ${l.says}`])));
    expect(fight).toEqual([]);
    const seams = content.acts.flatMap((a, i) => (["closing", "opening", "ending"] as const).flatMap((part) => (a[part] ?? []).flatMap((slots, p) => slots.flatMap((slot) => (slot.says === null ? [] : Array.isArray(slot.says) ? (slot.says as readonly Line[]) : [slot.says as Line]).flatMap((l) => (l.who.by === "augie" ? [`act ${i + 1} ${part} panel ${p + 1}: ${l.says}`] : []))))));
    expect(seams).toEqual(["act 1 closing panel 3: I signed the Ragman's papers for two years and never read one.", "act 3 ending panel 2: I swore to what I'd witnessed, and the court threw out every debt in his books."]);
  });
});
