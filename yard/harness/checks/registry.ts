// The registry (DESIGN 3.1 to 3.4; BUILD.md H1). It finds every `checks/<group>/<name>.check.ts` and
// `plants/<group>/<name>.plant.ts` under a harness folder by name, imports each, and registers it or refuses it.
//
// Refused: a check with no plant; a check that does not state its side of the line; a gate bound to a loose row; a gate or band whose target is `ledger†`, `invented`,
// inferred, or a reference figure read on another population; a band with no target; a screen check registered for a
// stage that holds no graphics lane (it reads frames only that lane records); a record that does not fit its type. A refused check never runs, and `yard check` and `yard ledger check` both fail while one is refused.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { STAGES } from "../graph.ts";
import type { LedgerRow } from "../ledger/schema.ts";
import { parseRows } from "../ledger/schema.ts";
import type { Limit, On, Target } from "../targets.ts";
import { MEASURES, UNPLAYABLE } from "./types.ts";
import type { Check, CheckId, CheckOn, Falls, Plant, PlantId, Verdict } from "./types.ts";

export type Refusal = { readonly file: string; readonly id: string; readonly reason: string };

export type Registry = {
  readonly checks: ReadonlyMap<CheckId, Check>;
  readonly plants: ReadonlyMap<PlantId, Plant>;
  /** The file each registered check or plant came from, by id. */
  readonly files: ReadonlyMap<string, string>;
  readonly refused: readonly Refusal[];
};

export type RegistryInput = {
  /** The harness folder that holds `checks/` and `plants/`. */
  readonly dir: string;
  readonly rows: readonly LedgerRow[];
  readonly targets: Readonly<Record<string, Target>>;
};

const LEVELS = ["data", "engine", "lab", "reference", "reader"];
const CLASSES = ["gate", "band", "advisory"];
const RECORDS = ["facts", "resize", "whole", "screens"];
const NAME = /^[a-z0-9][a-z0-9-]*$/;

type Found = { readonly file: string; readonly id: string; readonly bad: string | null };

/** Every `<dir>/<kind>s/<group>/<name>.<kind>.ts`, with the id its path gives. */
function find(dir: string, kind: "check" | "plant"): readonly Found[] {
  const top = join(dir, `${kind}s`);
  if (!existsSync(top)) return [];
  const out: Found[] = [];
  for (const group of readdirSync(top, { withFileTypes: true })) {
    if (!group.isDirectory()) continue;
    for (const f of readdirSync(join(top, group.name)).sort()) {
      if (!f.endsWith(`.${kind}.ts`)) continue;
      const name = f.slice(0, -`.${kind}.ts`.length);
      const id = `${group.name}.${name}`;
      const bad = NAME.test(group.name) && NAME.test(name) ? null : `the file name does not give an id of lower-case words (${id})`;
      out.push({ file: join(top, group.name, f), id, bad });
    }
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

async function importDefault(file: string): Promise<{ readonly value: unknown } | { readonly error: string }> {
  try {
    const mod = (await import(pathToFileURL(file).href)) as { readonly default?: unknown };
    return { value: mod.default };
  } catch (e) {
    return { error: e instanceof Error ? e.message.split("\n")[0]! : String(e) };
  }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const isStrings = (v: unknown): v is readonly string[] => Array.isArray(v) && v.every((s) => typeof s === "string");

/** Why a value is not a Plant with this id, or null. */
function plantShape(v: unknown, id: string): string | null {
  if (!isObject(v)) return "has no default export of a plant record";
  if (v["id"] !== id) return `its id '${String(v["id"])}' is not '${id}', the id its file name gives`;
  if (!isStrings(v["rows"])) return "rows is not a list of row ids";
  if (typeof v["what"] !== "string" || v["what"].trim() === "") return "what is empty";
  if (typeof v["make"] !== "function") return "make is not a function";
  return null;
}

/** Why a value is not a check's side (types.ts `Side`), or null: a check says which side it is on, and never falls to one. */
function sideShape(v: unknown): string | null {
  const said = "a check states which side of the line its failures fall on (side: { is, why }, types.ts)";
  if (!isObject(v)) return `states no side: ${said}`;
  if (typeof v["why"] !== "string" || v["why"].trim() === "") return "side.why is empty: say why in a few words";
  const { is, codes, beforeHosting } = v;
  if (is !== "unplayable" && is !== "private" && is !== "advice") return `side.is '${String(is)}' is not unplayable, private or advice: ${said}`;
  if (is === "unplayable") {
    if (!isObject(codes) || Object.keys(codes).length === 0) return "side.codes names no fault code: an unplayable side names each code that means it, so no other fault holds a stage";
    const bad = Object.entries(codes).find(([, kind]) => !(String(kind) in UNPLAYABLE));
    if (bad !== undefined) return `side.codes: '${String(bad[1])}' (${bad[0]}) is not one of ${Object.keys(UNPLAYABLE).join(", ")}`;
  } else if (codes !== undefined) return "side.codes is an unplayable side's alone";
  if (beforeHosting !== undefined && (is !== "advice" || !(beforeHosting === true || (isStrings(beforeHosting) && beforeHosting.length > 0)))) return "side.beforeHosting is true or a list of fault codes, on an advice side";
  return null;
}

/** What this verdict of `check` is, by its side and its fault codes; null for a pass. */
export function sideOf(check: Pick<Check, "side">, verdict: Pick<Verdict, "state" | "faults">): Falls | null {
  if (verdict.state === "pass") return null;
  const s = check.side;
  const codes = (verdict.faults ?? []).map((f) => f.code);
  if (s.is === "unplayable") return codes.some((c) => c in s.codes) ? "unplayable" : "advice";
  if (s.is === "private") return "private";
  if (s.beforeHosting === undefined) return "advice";
  return s.beforeHosting === true || codes.some((c) => (s.beforeHosting as readonly string[]).includes(c)) ? "before hosting" : "advice";
}

/** Why a value is not a Check with this id, or null. */
function checkShape(v: unknown, id: string): string | null {
  if (!isObject(v)) return "has no default export of a check record";
  if (v["id"] !== id) return `its id '${String(v["id"])}' is not '${id}', the id its file name gives`;
  if (!isStrings(v["rows"])) return "rows is not a list of row ids";
  if (!LEVELS.includes(v["level"] as string)) return `level '${String(v["level"])}' is not one of ${LEVELS.join(", ")}`;
  if (!CLASSES.includes(v["cls"] as string)) return `cls '${String(v["cls"])}' is not one of ${CLASSES.join(", ")}`;
  const side = sideShape(v["side"]);
  if (side !== null) return side;
  if (v["measures"] !== undefined && !(isStrings(v["measures"]) && v["measures"].every((m) => (MEASURES as readonly string[]).includes(m)))) return `measures is not a list of measures (${MEASURES.join(", ")})`;
  if (v["certificate"] !== undefined && v["certificate"] !== true) return "certificate is true or absent";
  if (!isStrings(v["stages"])) return "stages is not a list of stage ids";
  if (!isStrings(v["plants"])) return "plants is not a list of plant ids";
  if (typeof v["run"] !== "function") return "run is not a function";
  if (v["least"] !== undefined && typeof v["least"] !== "function") return "least is not a function";
  if (v["gameRows"] !== undefined && typeof v["gameRows"] !== "boolean") return "gameRows is not true or false";
  if (v["target"] !== undefined && typeof v["target"] !== "string") return "target is not a target id";
  if (v["needs"] !== undefined && !(typeof v["needs"] === "string" && v["needs"].trim() !== "")) return "needs is not a sentence";
  if (v["reads"] !== undefined && !(isStrings(v["reads"]) && v["reads"].every((r) => RECORDS.includes(r)))) return `reads is not a list of records (${RECORDS.join(", ")})`;
  const on = v["on"];
  if (on !== undefined && !(isObject(on) && typeof on["player"] === "string" && (on["difficulty"] === "hard" || on["difficulty"] === "regular") && Array.isArray(on["acts"]) && on["acts"].length === 2))
    return "on is not { player, difficulty, acts: [from, to] }";
  return null;
}

/** Whether a check reads the population a target describes. A check with no `on` reads no player. */
function reads(check: Check, on: On | undefined): boolean {
  const want = on ?? { player: "reference", difficulty: "hard" };
  const have: Partial<CheckOn> = check.on ?? { player: "none" };
  return have.player === want.player && (want.difficulty === "both" || have.difficulty === want.difficulty);
}

const describe = (on: On | undefined) => (on === undefined ? "the reference player on Hard" : `${on.player} on ${on.difficulty}`);

/** Why a check may not hold this class on this target (DESIGN 3.2, 3.4), or null. */
export function targetRefusal(check: Check, id: string, t: Target): string | null {
  if (check.cls === "advisory") return null;
  const as = `is a ${check.cls} on target ${id}`;
  switch (t.source) {
    case "ledger†":
      return `${as}, a number a maintainer proposed (ledger† ${t.dagger}); a † number is advisory (L136, DESIGN 3.4)`;
    case "invented":
      return `${as}, a target a run made up (invented); it is advisory and no cut rests on it`;
    case "reference-inferred":
      return `${as}, a figure the research inferred; it is advisory and sets draft numbers`;
    case "reference-unmatched":
      // Its class in targets.ts is the class on the player it is read on; on the rung it describes it is a band.
      if (check.cls === "band" && t.bandOn !== undefined && reads(check, t.bandOn)) return null;
      return `${as}, a reference figure of another population (${t.population.difficulty}, ${t.population.slice}); it is a band only on ${t.bandOn === undefined ? "no rung" : describe(t.bandOn)}`;
    case "reference-matched":
      if (check.cls === "gate") return `${as}, a reference figure; a reference figure is a band at most`;
      if (!reads(check, t.on)) return `${as}, a figure for ${describe(t.on)}, but the check reads ${check.on === undefined ? "no player" : `${check.on.player} on ${check.on.difficulty}`}; read on another population it is advisory`;
      break;
    case "control":
      if (check.cls === "gate") return `${as}, a line read from controls; it is a band at most`;
      break;
    case "owner":
      break;
  }
  if (t.cls === "advisory") return `${as}, which targets.ts classes advisory`;
  if (check.cls === "gate" && t.cls === "band") return `${as}, which targets.ts classes a band; a gate must be decidable`;
  return null;
}

/** Loads every check and plant under `input.dir`. Refusals are returned, never thrown. */
export async function loadRegistry(input: RegistryInput): Promise<Registry> {
  const rows = new Map(input.rows.map((r) => [r.id, r]));
  const refused: Refusal[] = [];
  const files = new Map<string, string>();
  const refuse = (f: Found, reason: string) => void refused.push({ file: f.file, id: f.id, reason });

  const plants = new Map<PlantId, Plant>();
  for (const f of find(input.dir, "plant")) {
    if (f.bad) { refuse(f, f.bad); continue; }
    const got = await importDefault(f.file);
    if ("error" in got) { refuse(f, `could not be imported: ${got.error}`); continue; }
    const bad = plantShape(got.value, f.id);
    if (bad) { refuse(f, bad); continue; }
    plants.set(f.id, got.value as Plant);
    files.set(f.id, f.file);
  }

  const checks = new Map<CheckId, Check>();
  for (const f of find(input.dir, "check")) {
    if (f.bad) { refuse(f, f.bad); continue; }
    const got = await importDefault(f.file);
    if ("error" in got) { refuse(f, `could not be imported: ${got.error}`); continue; }
    const bad = checkShape(got.value, f.id);
    if (bad) { refuse(f, bad); continue; }
    const named = got.value as Check;
    // A game's rows bound to a check that holds them (Check.gameRows) join its rows, so the ledger reads them as held.
    const own = named.gameRows === true ? input.rows.filter((r) => r.scope !== "every-game" && r.holder.kind === "check" && r.holder.id === named.id && !named.rows.includes(r.id)).map((r) => r.id) : [];
    const check: Check = own.length > 0 ? { ...named, rows: [...named.rows, ...own] } : named;
    const reasons: string[] = [];
    if (check.plants.length === 0) reasons.push("has no plant (every check has a defect made on purpose that it must catch, DESIGN 3.3)");
    for (const p of check.plants) if (!plants.has(p)) reasons.push(`names plant ${p}, which is not registered`);
    for (const id of check.rows) {
      const row = rows.get(id);
      if (row === undefined) reasons.push(`names row ${id}, which is not in rows.json`);
      else if (check.cls === "gate" && row.binding === "loose") reasons.push(`is a gate on loose row ${id}; a loose row never gets a gate (DESIGN 1.5)`);
    }
    // The referee of the stage texts (ask 5, 2026-12-08): the words-complete stage held a screen check, so its text had
    // the words lane run the graphics loop, against "a stage may call only its own lane's loop".
    if (check.id.startsWith("screen."))
      for (const id of check.stages) {
        const g = STAGES.find((x) => x.id === id);
        if (g !== undefined && !g.lanes.includes("graphics")) reasons.push(`is a screen check registered for ${id}, which holds no graphics lane: it reads frames only that lane records (the join and the integration read the screens at one head)`);
      }
    // A screen check names the records it reads, so a gate makes them again for the tree it gates before reading them
    // (run/records.ts; the second game's slice, 2026-12-09: facts written before the gate's merge were read after it).
    if (check.id.startsWith("screen.") && (check.reads ?? []).length === 0) reasons.push(`is a screen check that names no record it reads (reads: ${RECORDS.join(", ")}): a gate makes again only the records its checks name`);
    if (check.target === undefined) {
      if (check.cls === "band") reasons.push("is a band with no target; a band reads its line in targets.ts (DESIGN 3.4)");
    } else {
      const t = input.targets[check.target];
      if (t === undefined) reasons.push(`names target ${check.target}, which is not in targets.ts`);
      else {
        const why = targetRefusal(check, check.target, t);
        if (why) reasons.push(why);
      }
    }
    if (reasons.length > 0) { reasons.forEach((r) => refuse(f, r)); continue; }
    checks.set(f.id, check);
    files.set(f.id, f.file);
  }
  return { checks, plants, files, refused };
}

/** A harness folder opened: its ledger rows (raw and parsed), its targets and limits, and its registry. */
export type Harness = {
  readonly dir: string;
  readonly raw: unknown;
  readonly rows: readonly LedgerRow[];
  readonly rowFaults: readonly string[];
  readonly targets: Readonly<Record<string, Target>>;
  readonly limits: Readonly<Record<string, Limit>>;
  readonly registry: Registry;
};

/** Reads `<dir>/ledger/rows.json` and `<dir>/targets.ts`, then loads the registry against them. */
export async function openHarness(dir: string): Promise<Harness> {
  const raw: unknown = JSON.parse(readFileSync(join(dir, "ledger", "rows.json"), "utf8"));
  const { rows, faults } = parseRows(raw);
  const mod = (await import(pathToFileURL(join(dir, "targets.ts")).href)) as { readonly TARGETS?: Record<string, Target>; readonly LIMITS?: Record<string, Limit> };
  const targets = mod.TARGETS ?? {};
  const limits = mod.LIMITS ?? {};
  return { dir, raw, rows, rowFaults: faults, targets, limits, registry: await loadRegistry({ dir, rows, targets }) };
}
