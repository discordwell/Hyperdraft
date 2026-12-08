// Rule 12's facts, a gate for any story: dates, ages and years agree everywhere they appear (DESIGN 6.2). Each dated
// line agrees with the chronology: a person's birth year within one, an event's year exactly, a span to the year.
//
// A year a line writes without saying what it dates (a wine's vintage, '09) cannot disagree with anything, so it is
// listed for a reader with the years the chronology holds, never a fault: a gate fails only on a yes or no.

import type { Finding, StoryRule } from "./rule.ts";
import { guarded, plural } from "./rule.ts";
import { linesOf } from "./runs.ts";
import type { Story } from "./types.ts";

/** Years written out (1849) and cut short ('21), as a story set before 2000 writes them. */
const YEARS = /\b(1[6-9]\d\d)\b|['’](\d\d)\b/g;

export function yearsIn(text: string): readonly number[] {
  return [...text.matchAll(YEARS)].map((m) => (m[1] !== undefined ? Number(m[1]) : 1900 + Number(m[2])));
}

export const datesAgree: StoryRule = {
  id: "dates-agree",
  rule: "12, the facts",
  kind: "any-story",
  needs: ["chronology"],
  what: "Every dated line agrees with the chronology; years written without a date's meaning are listed for a reader.",
  read(story) {
    return guarded(this, story, () => {
      // A story may keep no chronology (the Bible type allows it): it then dates nothing, and a line that dates
      // something has nothing to agree with, which is a finding, never a crash (T2-chronology, 2026-12-08).
      const c = story.chronology ?? { now: Number.NaN, events: {} };
      const kept = story.chronology !== null;
      const born = new Map(story.cast.flatMap((p) => (p.born === undefined ? [] : [[p.id, p.born] as const])));
      const known = new Set([...(kept ? [c.now] : []), ...Object.values(c.events), ...born.values()]);
      const found: Finding[] = [];
      const stray: string[] = [];
      let examined = 0;
      const texts = [
        ...story.scenes.flatMap((s) => linesOf(s).map((l, i) => ({ path: `${s.key}/line ${i + 1}`, text: l.text, dates: l.dates ?? [] }))),
        ...story.strings.filter((t) => t.story).map((t) => ({ ...t, dates: [] })),
      ];
      for (const t of texts) {
        for (const d of t.dates) {
          examined++;
          if (!kept && !("person" in d && d.year !== undefined)) {
            const what = "person" in d ? `${d.person}'s age` : "event" in d ? d.event : `years since ${d.since}`;
            found.push({ code: "story.no-chronology", path: t.path, message: `dates ${what}, and the story keeps no chronology to agree with: "${t.text}"` });
            continue;
          }
          if ("person" in d) {
            const b = born.get(d.person);
            const at = d.year ?? c.now;
            if (b === undefined) found.push({ code: "story.no-birth-year", path: t.path, message: `gives ${d.person}'s age, and the cast has no birth year for them` });
            else if (Math.abs(at - d.age - b) > 1) found.push({ code: "story.age-disagrees", path: t.path, message: `makes ${d.person} ${d.age} in ${at}, born about ${at - d.age}; the cast has ${b}: "${t.text}"` });
          } else if ("event" in d) {
            const y = c.events[d.event];
            if (y === undefined) found.push({ code: "story.unknown-event", path: t.path, message: `dates ${d.event}, which the chronology does not hold` });
            else if (y !== d.year) found.push({ code: "story.year-disagrees", path: t.path, message: `puts ${d.event} in ${d.year}; the chronology has ${y}: "${t.text}"` });
          } else {
            const y = c.events[d.since];
            if (y === undefined) found.push({ code: "story.unknown-event", path: t.path, message: `counts years since ${d.since}, which the chronology does not hold` });
            else if (c.now - y !== d.years) found.push({ code: "story.span-disagrees", path: t.path, message: `counts ${d.years} years since ${d.since} (${y}); in ${c.now} it is ${c.now - y}: "${t.text}"` });
          }
        }
        for (const y of yearsIn(t.text)) if (!known.has(y) && t.dates.length === 0) stray.push(`${y} at ${t.path}`);
      }
      return {
        read: true,
        examined,
        found,
        printed: [
          kept ? `${plural(examined, "dated mention")} in ${plural(texts.length, "line")} read against the chronology (${c.now}; ${plural(Object.keys(c.events).length, "event")})` : `${plural(examined, "dated mention")} in ${plural(texts.length, "line")}; the story keeps no chronology, so every date a line gives is a finding`,
          ...(stray.length === 0 ? [] : [`years written that no event, birth or the story's year holds, for a reader (${stray.length}): ${stray.slice(0, 8).join("; ")}${stray.length > 8 ? "; ..." : ""}`]),
        ],
      };
    });
  },
};
