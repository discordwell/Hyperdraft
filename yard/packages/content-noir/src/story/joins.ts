// Every passage the story can tell, built through `tell` itself: each case's how (both ways, each flag variant), each
// how or day off with hands joined to every what it can hand on, every what through its channel, every arrives, and
// each day's own passage (R8). The tests read the joins mechanically, and a writer reads them by eye
// (test/story-joins.print.ts).

import type { ActNo, FlagId, LeadId } from "@yard/core";
import { tell } from "./tell.ts";
import type { Arrival, Did, Passage, Story } from "./types.ts";

export type Join = { readonly act: ActNo; readonly label: string; readonly passage: Passage };

/** Which act each case and lead belongs to (the content knows; the story does not). */
export type Acts = { readonly cases: Readonly<Record<string, ActNo>>; readonly leads: Readonly<Record<string, ActNo>> };

/** A passage as one paragraph: its lines, then what sits under the rule. */
export const prose = (p: Passage): string => [...p.lines, ...(p.under ?? [])].join(" ");

const drawn = (lead: LeadId): Arrival => ({ lead, why: "drawn", soured: false });
const flagsOf = (v: { readonly when: readonly { readonly flag: FlagId; readonly set: boolean }[] }): FlagId[] => v.when.filter((w) => w.set).map((w) => w.flag);
/** The day the scenes and the arrivals are told on: day 1, which holds no day's passage (`ActStory.days`). */
const DAY = 1;

export function everyJoin(story: Story, acts: Acts): Join[] {
  const out: Join[] = [];
  for (const act of [1, 2, 3] as const) {
    const push = (label: string, passage: Passage | null | undefined): void => {
      if (passage !== null && passage !== undefined) out.push({ act, label, passage });
    };
    const whats = story.leads.filter((l) => l.what !== undefined && acts.leads[l.lead] === act);
    const handOn = (did: Did, label: string): void => {
      for (const l of whats) {
        const scene = tell(story, did, [drawn(l.lead)], [], act, DAY).scene;
        if (scene?.under !== undefined) push(`${label} + ${l.lead}`, scene);
      }
    };

    for (const c of story.cases.filter((x) => acts.cases[x.case] === act)) {
      for (const way of c.passed !== undefined ? (["cracked", "passed"] as const) : (["cracked"] as const)) {
        const did: Did = { kind: "case", case: c.case, way };
        push(`${c.case} ${way}`, tell(story, did, [], [], act, DAY).scene);
        for (const v of [...(c.swap ?? []), ...(c.add ?? [])]) push(`${c.case} ${way} [${flagsOf(v).join(",")}]`, tell(story, did, [], flagsOf(v), act, DAY).scene);
        handOn(did, `${c.case} ${way}`);
      }
    }

    for (const d of story.daysOff.filter((o) => o.act === act)) {
      const did: Did = { kind: "dayOff", off: d.kind };
      push(d.kind, tell(story, did, [], [], act, DAY).scene);
      for (const w of d.lineWhen ?? []) push(`${d.kind} [${flagsOf(w).join(",")}]`, tell(story, did, [], flagsOf(w), act, DAY).scene);
      handOn(did, d.kind);
    }

    // R8: each day's own passage, told on its day with nothing else, as the office prints it.
    for (const [day, p] of Object.entries(story.acts.find((a) => a.act === act)?.days ?? {})) {
      if (p !== undefined) push(`day ${day} ${p.channel}`, tell(story, null, [], [], act, Number(day)).office[0]);
    }

    for (const l of story.leads.filter((x) => acts.leads[x.lead] === act)) {
      const office = (a: Arrival, flags: readonly FlagId[]): Passage | undefined =>
        tell(story, { kind: "beat" }, [a], flags, act, DAY).office.find((p) => p.leads.includes(l.lead));
      if (l.what !== undefined) {
        push(`${l.channel} + ${l.lead}`, office(drawn(l.lead), []));
        for (const a of l.add ?? []) push(`${l.channel} + ${l.lead} [${flagsOf(a).join(",")}]`, office(drawn(l.lead), flagsOf(a)));
      }
      if (l.arrives !== undefined) {
        const why = l.soured !== undefined ? "elite" : "midpoint";
        push(`${l.lead} arrives`, office({ lead: l.lead, why, soured: false }, []));
        for (const a of l.add ?? []) push(`${l.lead} arrives [${flagsOf(a).join(",")}]`, office({ lead: l.lead, why, soured: false }, flagsOf(a)));
        if (l.soured !== undefined) push(`${l.lead} soured`, office({ lead: l.lead, why, soured: true }, []));
      }
    }
  }
  return out;
}
