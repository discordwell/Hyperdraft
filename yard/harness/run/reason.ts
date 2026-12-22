// Why a command failed, in the words it printed: the error itself and the first line of the tree it names. A bundler
// prints a page of its own stack after the error, so a command's last lines were `at async CAC.<anonymous>` and
// `errors: [Getter/Setter]` (2026-12-22).

const ERROR = /(?:^|\s)\w*Error: \S|Timeout \d+ms exceeded|Could not resolve|failed to resolve/i;
const STACK = /^at .*(?::\d+:\d+\)?|<anonymous>\)?)(?: \{)?$/;
const EMPTY = /^(?:[{}\])]+[,;]?|errors: \[Getter\/Setter\]|ELIFECYCLE\b.*|Node\.js v[\d.]+)$/;

export function reasonOf(text: string, last: number): string {
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l !== "" && !EMPTY.test(l));
  const i = lines.findIndex((l) => ERROR.test(l) && !STACK.test(l));
  if (i < 0) return lines.filter((l) => !STACK.test(l)).slice(-last).join(" / ");
  const at = lines.slice(i + 1).find((l) => STACK.test(l) && /\/yard\/(?:games|packages)\//.test(l) && !/node_modules/.test(l));
  return [lines[i]!, ...(at === undefined ? [] : [at])].join(" ");
}
