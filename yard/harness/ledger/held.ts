// What holds a row, as `yard note --held` writes it (DESIGN 1.5, 3.8). One string, one holder of schema.ts:
//
//   check:<id>                               a registered check (one that holds the row, or every game's rows: gameRows)
//   brief:<line> | observation:<what>        a line the stages' briefs carry, and what a tool prints that shows it
//   judge:<who reads it, and where>          held by a judge and no check: said plainly, on every stop page (holder none)
//     [| told:<line>]                        told: the line carried to the briefs of the stages carry.json names
//   edge:<from>><to>                         an edge of the stage graph
//   default:<path> | example:<what>          a default in code, with its example
//   stop:<part>                              a part of the stop page
//   pending:<unit> | then:<what it becomes>  waits on a unit (a BUILD.md unit, a stage, or `harness`: an ask to it);
//     [| told:<line>]                        told meanwhile: the line carried to the briefs of the stages carry.json names

import type { Holder } from "./schema.ts";

export const HELD_GRAMMAR = "check:<id> | brief:<line> | observation:<what> | judge:<who reads it> [| told:<line>] | edge:<from>><to> | default:<path> | example:<what> | stop:<part> | pending:<unit> | then:<what> [| told:<line>]";

/** The words a `judge:` holder is kept as: a row no check holds, said so. */
export const JUDGE = "a judge, no check: ";

/** One `--held` string as a holder. Throws with the grammar when it is none of them. */
export function parseHeld(s: string): Holder {
  const m = /^([a-z]+):(.*)$/s.exec(s.trim());
  const bad = (why: string): never => {
    throw new Error(`--held ${JSON.stringify(s)}: ${why}; write ${HELD_GRAMMAR}`);
  };
  if (m === null) return bad("it names no kind");
  const [, kind, rest] = m as unknown as [string, string, string];
  const two = (second: string): [string, string] => {
    const i = rest.indexOf(` | ${second}:`);
    if (i < 0) return bad(`a ${kind} holder gives its ${second} after " | ${second}:"`);
    const a = rest.slice(0, i).trim();
    const b = rest.slice(i + ` | ${second}:`.length).trim();
    if (a === "" || b === "") return bad(`a ${kind} holder's parts are both written`);
    return [a, b];
  };
  const one = (): string => (rest.trim() === "" ? bad(`a ${kind} holder says what`) : rest.trim());
  switch (kind) {
    case "check":
      return { kind: "check", id: one() };
    case "brief": {
      const [line, observation] = two("observation");
      return { kind: "brief", line, observation };
    }
    case "judge": {
      const at = rest.indexOf(" | told:");
      if (at < 0) return { kind: "none", proxy: `${JUDGE}${one()}` };
      const who = rest.slice(0, at).trim();
      const told = rest.slice(at + " | told:".length).trim();
      if (who === "" || told === "") return bad("a judge holder says who reads it, and its told line says what");
      return { kind: "none", proxy: `${JUDGE}${who}`, told };
    }
    case "edge": {
      const e = /^([A-Z]\d+)>([A-Z]\d+)$/.exec(one());
      if (e === null) return bad("an edge is <from>><to>, as T2>T3");
      return { kind: "edge", from: e[1]!, to: e[2]! };
    }
    case "default": {
      const [path, example] = two("example");
      return { kind: "default", path, example };
    }
    case "stop":
      return { kind: "stop", part: one() };
    case "pending": {
      // The told line comes last: `pending:<unit> | then:<what> | told:<line>`.
      const at = rest.indexOf(" | told:");
      if (at < 0) {
        const [unit, then] = two("then");
        return { kind: "pending", unit, then };
      }
      const told = rest.slice(at + " | told:".length).trim();
      if (told === "") return bad("a told line says what");
      const head = parseHeld(`pending:${rest.slice(0, at)}`) as Extract<Holder, { kind: "pending" }>;
      return { ...head, told };
    }
    default:
      return bad(`'${kind}' is no kind of holder`);
  }
}

/** A holder in a line, for a command's output and a journal row. */
export function heldLine(h: Holder): string {
  switch (h.kind) {
    case "check":
      return `check ${h.id}`;
    case "brief":
      return `a brief line ("${h.line}"), seen in ${h.observation ?? "nothing a tool prints"}`;
    case "none":
      return `${h.proxy}${h.told === undefined ? "" : `; told ("${h.told}")`}`;
    case "edge":
      return `the edge ${h.from}>${h.to}`;
    case "default":
      return `a default at ${h.path}`;
    case "stop":
      return `the stop page's ${h.part}`;
    case "pending":
      return `pending on ${h.unit}, then ${h.then}${h.told === undefined ? "" : `; told meanwhile ("${h.told}")`}`;
  }
}
