// Why a command failed, in the words it printed: the error itself and the first line of the tree it names. A bundler
// prints a page of its own stack after the error, so a command's last lines were `at async CAC.<anonymous>` and
// `errors: [Getter/Setter]` (2026-12-22); a file that does not parse it calls "Transform failed with 1 error:", and says
// what and where in the two lines after.

const ERROR = /(?:^|\s)\w*Error: \S|Timeout \d+ms exceeded|Could not resolve|failed to resolve/i;
const STACK = /^at .*(?::\d+:\d+\)?|<anonymous>\)?)(?: \{)?$/;
const EMPTY = /^(?:[{}\])]+[,;]?|errors: \[Getter\/Setter\]|ELIFECYCLE\b.*|Node\.js v[\d.]+)$/;
/** The bundler's own error, `[PARSE_ERROR] Unexpected token`, under its heading: a warning looks the same and comes before it. */
const FAILED = /^Build failed with \d+ error/;
const CODED = /^\[[A-Z][A-Z_]+\] \S/;
const PLACE = /^\[ (.*:\d+:\d+) \]$/;

/** The tree's files by their path in the repository: the shell's build names them from packages/shell, a stack from the machine's root. */
const inTree = (line: string): string => line.replace(/[^\s()'"]*\/yard\/(?=games\/|packages\/|loops\/|harness\/)/g, "yard/").replace(/(?:\.\.\/){2}(?=games\/|packages\/)/g, "yard/");

export function reasonOf(text: string, last: number): string {
  const lines = text.split("\n").map((l) => l.replace(/[\u2500-\u257f]/g, "").trim()).filter((l) => l !== "" && !EMPTY.test(l));
  const failed = lines.findIndex((l) => FAILED.test(l));
  const coded = failed < 0 ? -1 : lines.findIndex((l, i) => i > failed && CODED.test(l));
  if (coded >= 0) return inTree([lines[coded]!, ...(PLACE.exec(lines[coded + 1] ?? "")?.slice(1) ?? [])].join(" "));
  const i = lines.findIndex((l) => ERROR.test(l) && !STACK.test(l));
  if (i < 0) return inTree(lines.filter((l) => !STACK.test(l)).slice(-last).join(" / "));
  const at = lines.slice(i + 1).find((l) => STACK.test(l) && /\/yard\/(?:games|packages)\//.test(l) && !/node_modules/.test(l));
  return inTree([lines[i]!, ...(at === undefined ? [] : [at])].join(" "));
}
