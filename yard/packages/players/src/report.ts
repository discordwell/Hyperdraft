// A model player's report.json (briefs/report.md says what goes in it).
// Parsed at the boundary: a report that does not fit the schema, or cites a
// line the log does not have, is reported, never half-read. Ratings of fun
// are not part of it (bible part 3 section 4, Tier 2).

export const OBSERVATION_KINDS = ["confusion", "wording", "missing information", "suspected bug", "exploit"] as const;
export type ObservationKind = (typeof OBSERVATION_KINDS)[number];

export type Observation = {
  readonly kind: ObservationKind;
  /** The log line of the action it is about; 0 is the first screen, before any action. */
  readonly line: number;
  readonly expected: string;
  readonly happened: string;
};

export type HardDecision = { readonly line: number; readonly decision: string; readonly why: string };

export type Pick = { readonly kind: "card" | "relic"; readonly name: string; readonly took: boolean; readonly line: number; readonly why: string };

export type Report = {
  readonly result: { readonly outcome: "won" | "lost" | "unfinished"; readonly summary: string };
  readonly observations: readonly Observation[];
  /** Exactly three. */
  readonly hardest: readonly HardDecision[];
  readonly picks: readonly Pick[];
};

export type Parsed<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly errors: readonly string[] };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Parses a report. `logLines` is the log's length; every cited line must be 0 to it. */
export function parseReport(raw: unknown, logLines: number): Parsed<Report> {
  const errors: string[] = [];
  const text = (o: Record<string, unknown>, k: string, at: string): string => {
    const v = o[k];
    if (typeof v !== "string" || v.trim() === "") {
      errors.push(`${at}.${k} must be a non-empty string`);
      return "";
    }
    return v;
  };
  const line = (o: Record<string, unknown>, at: string): number => {
    const v = o["line"];
    if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v > logLines) {
      errors.push(`${at}.line must be a log line number from 0 to ${logLines}, found ${JSON.stringify(v)}`);
      return -1;
    }
    return v;
  };
  const list = (k: string): Record<string, unknown>[] => {
    const v = isObject(raw) ? raw[k] : undefined;
    if (!Array.isArray(v)) {
      errors.push(`${k} must be a list`);
      return [];
    }
    return v.map((x, i) => {
      if (!isObject(x)) errors.push(`${k}[${i}] must be an object`);
      return isObject(x) ? x : {};
    });
  };
  if (!isObject(raw)) return { ok: false, errors: ["the report must be a JSON object"] };

  const r = isObject(raw["result"]) ? raw["result"] : {};
  if (!isObject(raw["result"])) errors.push("result must be an object");
  const outcome = r["outcome"];
  if (outcome !== "won" && outcome !== "lost" && outcome !== "unfinished") errors.push(`result.outcome must be "won", "lost" or "unfinished", found ${JSON.stringify(outcome)}`);
  const result = { outcome: outcome as Report["result"]["outcome"], summary: text(r, "summary", "result") };

  const observations = list("observations").map((o, i): Observation => {
    const at = `observations[${i}]`;
    const kind = o["kind"];
    if (!OBSERVATION_KINDS.includes(kind as ObservationKind)) errors.push(`${at}.kind must be one of ${OBSERVATION_KINDS.map((k) => `"${k}"`).join(", ")}, found ${JSON.stringify(kind)}`);
    return { kind: kind as ObservationKind, line: line(o, at), expected: text(o, "expected", at), happened: text(o, "happened", at) };
  });

  const hardest = list("hardest").map((o, i): HardDecision => ({ line: line(o, `hardest[${i}]`), decision: text(o, "decision", `hardest[${i}]`), why: text(o, "why", `hardest[${i}]`) }));
  if (Array.isArray(raw["hardest"]) && hardest.length !== 3) errors.push(`hardest must hold exactly 3 decisions, found ${hardest.length}`);

  const picks = list("picks").map((o, i): Pick => {
    const at = `picks[${i}]`;
    if (o["kind"] !== "card" && o["kind"] !== "relic") errors.push(`${at}.kind must be "card" or "relic"`);
    if (typeof o["took"] !== "boolean") errors.push(`${at}.took must be true or false`);
    return { kind: o["kind"] as Pick["kind"], name: text(o, "name", at), took: o["took"] === true, line: line(o, at), why: text(o, "why", at) };
  });

  for (const k of Object.keys(raw)) if (!["result", "observations", "hardest", "picks"].includes(k)) errors.push(`unknown field "${k}"`);
  return errors.length === 0 ? { ok: true, value: { result, observations, hardest, picks } } : { ok: false, errors };
}
