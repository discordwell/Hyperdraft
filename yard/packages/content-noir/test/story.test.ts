// The story between cases (docs/yard/noir/bible/hub/office-and-city.md section 11): every case and lead has its text,
// every field keeps its word limit (section 12.1), the joining rules hold (section 11.2), no text names a person the run
// has not met, and no variant reads a flag the run cannot have set by then.

import { describe, expect, it } from "vitest";
import type { ActNo } from "@yard/core";
import { content } from "../src/index.ts";
import { noirStory, tell } from "../src/story/index.ts";
import type { CaseStory, FlagCondition, When } from "../src/story/index.ts";
import { A1_10, A1_11, A1_1B, A1_7, A1_7B, A1_9 } from "../src/act1/leads.ts";
import { A2_1, A2_1B, A2_2, A2_4, A2_5, A2_6 } from "../src/act2/leads.ts";
import { A3_3, A3_4, A3_6 } from "../src/act3/leads.ts";
import { WINE_CELLAR } from "../src/act1/wine-cellar.ts";
import { ANCHOR, BIG_SAL_OFFICE, CABLE_STREET_SCHOOL, CLEAN_HANDS, TAR_STREET, TWELVE_DOLLARS } from "../src/act1/cases.ts";
import { NIGHT_COURT } from "../src/act1/boss.ts";
import { SORKINS_VAULT, THE_LEDGER_CAGE, THE_ROOFS } from "../src/act1/spine.ts";
import { JUNGLE_COFFEE, TWO_DRUNKS } from "../src/act1/street.ts";
import { DEACONS_FURNACE, GLASS_PLATES, HILL_ACCOUNT, MOLLY_B, POUR_NIGHT, STEWARD } from "../src/act2/cases.ts";
import { DOWN_NUMBER_NINE } from "../src/act2/spine.ts";
import { POLICY_WRITER, WAKE_AT_THE_ANCHOR } from "../src/act2/street.ts";
import { ATHENAEUM_CHOIR, EVERY_DEATH, MAN_IN_THE_RAIN, STOP_PRESS } from "../src/act3/cases.ts";
import { THE_READING_ROOM } from "../src/act3/spine.ts";

const story = noirStory;
const cases = Object.values(content.cases);
const leads = Object.values(content.leads);
const caseAct = (id: string): ActNo => content.cases[id as keyof typeof content.cases]!.act;
/** The day the joining tests tell on: no act's office shows anything of its own on day 6. */
const DAY = 6;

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
  }
  for (const d of story.daysOff) {
    put(d.act, `${d.kind}${d.act}`, "line", d.line);
    for (const w of d.lineWhen ?? []) put(d.act, `${d.kind}${d.act}`, "line", w.then);
  }
  for (const a of story.acts) {
    put(a.act, `act${a.act}`, "beat", a.beat);
    for (const [d, p] of Object.entries(a.days ?? {})) put(a.act, `act${a.act} day ${d}`, "day", p?.words);
  }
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

});

describe("tell", () => {

  // BUILD-WORDS W3 (2026-12-09): an act's day 1 has no office and no case card, so no act has a call: Act 1's was the
  // line the owner read first, "Read me this carbon. Bring my Dot home." (BRIEF 5.21).
  it("tells nothing in the office as an act starts, and nothing more on a day nothing arrives", () => {
    for (const act of [1, 2, 3] as const) expect(tell(story, { kind: "actStart" }, [], [], act, 1).office, `act ${act}`).toEqual([]);
    const boss = tell(story, { kind: "case", case: THE_LEDGER_CAGE, way: "cracked" }, [], [], 1, DAY);
    expect(boss.scene!.lines).toEqual(["It was never my money, Mr. Sloane. Ida Pruitt owes somebody up on Crown Hill."]);
    expect(boss.office).toEqual([]);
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
  const pacek = only(A2_2, STEWARD, GLASS_PLATES, DOWN_NUMBER_NINE, "the_women_at_the_gate");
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
