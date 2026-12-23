// What a landing (land.ts, in the checkout) and its check (land-check.ts, in the copy) say to each other. It imports next
// to nothing, so that a file somebody is in the middle of, in the shell or in a check, cannot keep `yard land` from starting.

/** All of it, types and build alone, or types alone. */
export type Much = "all" | "quick" | "types";
/** A file that does not compile, from the repository's root, by the project it is in (from yard/) and its first error. */
export type Red = { readonly file: string; readonly project: string; readonly what: string };
export type Ask = {
  readonly game: string;
  readonly much: Much;
  readonly commit: string;
  /** From the repository's root: what was asked to land, what of it stays as the branch has it, and every file the push changes on the branch. */
  readonly paths: readonly string[];
  readonly hold: readonly string[];
  readonly changed: readonly string[];
  /** What does not compile on the branch without this landing: no fault of its own. */
  readonly known: readonly Red[];
  /** Folders of this check alone: where the page is built, which is not there yet, and where its picture goes. */
  readonly site: string;
  readonly picture: string;
};
/** What stops a landing. `file`: from the repository's root, where one is to blame. */
export type Stop = { readonly file: string | null; readonly what: string; readonly again: string | null };
export type Checked = {
  readonly stops: readonly Stop[];
  /** What does not compile and does not land. The check ends at it: whether it is this landing's doing, the branch alone can say. */
  readonly elsewhere: readonly Red[];
  /** What the page logged, the worst first. */
  readonly loud: readonly string[];
  readonly advice: readonly string[];
  /** Projects of tests, by name. */
  readonly notRun: readonly string[];
  readonly picture: { readonly file: string; readonly of: string } | null;
  /** Why something was not looked at: the machine's fault, or null. */
  readonly unanswered: string | null;
};

export const under = (file: string, dirs: readonly string[]): boolean => dirs.some((d) => file === d || file.startsWith(`${d.replace(/\/$/, "")}/`));
export const compileAgain = (project: string): string => `cd yard && node_modules/.bin/tsc -p ${project}`;

/** The files a compile of `project` calls wrong. `ok`: whether it ended well. */
export function redIn(project: string, ok: boolean, said: string): readonly Red[] {
  const { byFile, loose } = typeErrorsIn(said);
  const red = [...loose.map((what): Red => ({ file: `yard/${project}`, project, what })), ...[...byFile].map(([file, e]): Red => ({ file, project, what: `line ${e.line}: ${e.first}${e.n > 1 ? ` (and ${e.n - 1} more in the file)` : ""}` }))];
  return ok || red.length > 0 ? red : [{ file: `yard/${project}`, project, what: `the compiler failed and named no file: ${said.trim().split("\n").slice(-2).join(" / ")}` }];
}

const TS_ERROR = /^(\S.*?)\((\d+),(\d+)\): (error TS\d+: .*)$/;

/**
 * What a compile said: each file with errors, from the repository's root, by its first line and its first error; and what
 * it says of no file (its config, a missing one). `out`: the compiler's own output, its paths from yard/.
 */
export function typeErrorsIn(out: string): { readonly byFile: ReadonlyMap<string, { readonly line: number; readonly first: string; readonly n: number }>; readonly loose: readonly string[] } {
  const byFile = new Map<string, { line: number; first: string; n: number }>();
  const loose: string[] = [];
  for (const l of out.split("\n")) {
    const m = TS_ERROR.exec(l);
    if (m === null) {
      if (/^error TS\d+: /.test(l)) loose.push(l.trim());
      continue;
    }
    const file = `yard/${m[1]!}`;
    const had = byFile.get(file);
    if (had === undefined) byFile.set(file, { line: Number(m[2]), first: m[4]!, n: 1 });
    else had.n++;
  }
  return { byFile, loose };
}
