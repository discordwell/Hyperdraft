// apply.ts's source edits (apply-source.ts): what the tool writes where a string stood, and how it takes a cut string
// out, on sources small enough to read. The tool itself is proved on the game by a dry run (notes/apply-report.md).

import { describe, expect, it } from "vitest";
import type { Node } from "./apply-source.ts";
import { applyEdits, attributeSource, constantOf, edges, freeNames, jsxSource, namesNear, parts, pathAround, pathTo, readAs, referencesTo, removeItems, sharesBlock, splitSource, stringNodes, stringSource, templateSource } from "./apply-source.ts";
import { parser } from "./client.ts";

const yard = new URL("../..", import.meta.url).pathname;
const parse = await parser(yard);
const tree = (src: string, file = "x.ts"): Node => parse(src, file) as Node;
/** Evaluates a JavaScript expression's source, for templates that hold code. */
const run = (expr: string, scope: Record<string, unknown>): unknown => new Function(...Object.keys(scope), `return ${expr};`)(...Object.values(scope));

describe("a text in source form", () => {
  it("splits a census text at its braces, an expression keeping the strings and templates inside it", () => {
    expect(parts('{by}{you ? "you take" : `${n.unit(e.target)} takes`} {e.amount}.')).toEqual([
      { code: true, text: "by" },
      { code: true, text: 'you ? "you take" : `${n.unit(e.target)} takes`' },
      { code: false, text: " " },
      { code: true, text: "e.amount" },
      { code: false, text: "." },
    ]);
    expect(parts("an { open brace")).toBeNull();
    expect(parts("a } close brace")).toBeNull();
  });

  it("writes a template that reads the new text, code and all, keeping the old one's edge whitespace", () => {
    const old = "` It will take ${to.count}, where it takes ${step?.size ?? 0} now.`";
    const t = templateSource("It takes {to.count} now, not {step?.size ?? 0}.", old)!;
    expect(t).toBe("` It takes ${to.count} now, not ${step?.size ?? 0}.`");
    expect(run(t, { to: { count: 3 }, step: { size: 2 } })).toBe(" It takes 3 now, not 2.");
    const nested = templateSource('{by}{you ? "you take" : `${who} takes`} {n}.')!;
    expect(run(nested, { by: "", you: false, who: "Mack", n: 4 })).toBe("Mack takes 4.");
    expect(run(templateSource("a `tick` and a \\ slash")!, {})).toBe("a `tick` and a \\ slash");
  });

  it("writes a string in the old literal's quote, escaping what that quote needs", () => {
    expect(stringSource('"', 'She said "go."')).toBe('"She said \\"go.\\""');
    expect(stringSource("'", "Dot's room")).toBe("'Dot\\'s room'");
    expect(run(stringSource("`", "a ${not} code"), {})).toBe("a ${not} code");
    expect(edges(" HP 12. ", "Of 70.")).toBe(" Of 70. ");
  });

  it("writes a JSX attribute's value quoted, or as an expression when the text holds a double quote", () => {
    expect(attributeSource("Ida's paper")).toBe('"Ida\'s paper"');
    expect(attributeSource('the "Bell"')).toBe('{"the \\"Bell\\""}');
  });

  it("writes JSX text over a run, keeping the whitespace round it and its number of lines", () => {
    const old = "\n        Your saved run is {title}.\n        Start a new one?\n      ";
    const out = jsxSource(old, "You have a run saved: {title}. Start again?")!;
    expect(out.startsWith("\n        ") && out.endsWith("\n      ")).toBe(true);
    expect(out.split("\n").length).toBe(old.split("\n").length);
    expect(readAs(out)).toBe("You have a run saved: {title}. Start again?");
    expect(jsxSource("a < b", "a > b")).toBe('a {">"} b');
  });

  it("reads a source as the census reads it: whitespace as one space, and {\" \"} as its text", () => {
    expect(readAs('Day{" "}{n}\n   of 12')).toBe("Day {n} of 12");
  });
});

describe("taking a cut string out", () => {
  const arrayOf = (src: string): { src: string; items: Node[] } => {
    const root = tree(src);
    const arr = stringNodes(root)[0]!.parent!;
    return { src, items: arr["elements"] as Node[] };
  };
  const take = (src: string, i: number[]): string => {
    const { items } = arrayOf(src);
    return applyEdits(src, removeItems(src, items, new Set(i)));
  };

  it("takes an element out with its comma, and its line when it stood alone on it", () => {
    expect(take('const a = ["x", "y", "z"];', [1])).toBe('const a = ["x", "z"];');
    expect(take('const a = [\n  "x",\n  // why y\n  "y",\n  "z",\n];', [1])).toBe('const a = [\n  "x",\n  // why y\n  "z",\n];');
  });

  it("takes a run at the end of a list with the comma before it, and leaves [] when all go", () => {
    expect(take('const a = ["x", "y", "z"];', [1, 2])).toBe('const a = ["x"];');
    expect(take('const a = [\n  "x",\n  "y",\n];', [1])).toBe('const a = [\n  "x"\n];');
    expect(take('const a = ["x"];', [0])).toBe("const a = [];");
    expect(take('const a = ["x", "y"];', [0, 1])).toBe("const a = [];");
  });

  it("takes properties out of an object the same way, a computed key and all", () => {
    const src = 'const o = {\n  [id("a")]: "one",\n  b: "two",\n  c: "three",\n};';
    const root = tree(src);
    const obj = stringNodes(root).find((s) => s.value === "two")!.parent!;
    const props = (pathTo(root, obj.start, obj.end)!.at(-2)!["properties"] as Node[]);
    expect(applyEdits(src, removeItems(src, props, new Set([0, 2])))).toBe('const o = {\n  b: "two"\n};');
  });

  it("refuses two edits that overlap", () => {
    expect(() => applyEdits("abcdef", [{ start: 1, end: 3, text: "" }, { start: 2, end: 4, text: "" }])).toThrow(/overlap/);
    expect(applyEdits("abcdef", [{ start: 4, end: 6, text: "X" }, { start: 0, end: 1, text: "Y" }])).toBe("YbcdX");
  });
});

// Regression (check A, 2026-12-09): with the Vault's and the Ledger Cage's scene names out of the table, the Roofs'
// entry rewrote the `loft` constant the three forms share and renamed the other two "The Roofs", unlisted.
describe("a literal two keys read", () => {
  it("is rewritten only when every other key that reads it shows the same new text, or is rules text", () => {
    expect(sharesBlock("The Roofs", "The Roofs", "room name")).toBe(false);
    expect(sharesBlock("The Roofs", "The Ragman's Loft", "room name")).toBe(true);
    expect(sharesBlock("The Roofs", null, "room name")).toBe(true);
    expect(sharesBlock("Collect: 4 damage once for each Debtor", undefined, "rules")).toBe(false);
    expect(sharesBlock("The Roofs", undefined, "room name")).toBe(true);
    expect(sharesBlock("The Roofs", undefined, undefined)).toBe(true);
  });
});

describe("finding strings", () => {
  it("lists literals and plain templates, not property keys, imports, types or a tagged template", () => {
    const src = 'import x from "mod";\ntype T = "a type";\nconst o = { "a key": "a value", t: `plain`, u: `with ${x}`, v: css`styled` };';
    expect(stringNodes(tree(src)).map((s) => s.value)).toEqual(["a value", "plain"]);
  });

  it("finds the path from the root to a node by its range", () => {
    const src = 'const c = { opening: { who: "x", says: "Coal door\'s open." } };';
    const root = tree(src);
    const lit = stringNodes(root).find((s) => s.value.startsWith("Coal"))!.node;
    const path = pathTo(root, lit.start, lit.end)!;
    expect(path.at(-1)!.type).toBe("Literal");
    expect(path.filter((n) => n.type === "Property").length).toBe(2);
  });
});

describe("code a new text asks for", () => {
  it("reads the names an expression uses, not its properties, keys or its own arrows' parameters", () => {
    expect([...freeNames(tree('(and(riders.map((r) => `${r.stacks} ${STATUS[r.status]}`)), { title: x.y, z });'))].sort()).toEqual(["STATUS", "and", "riders", "x", "z"]);
    expect([...freeNames(tree("(Math.min(run.maxHp, 3));"))]).toEqual(["run"]);
  });

  it("finds the names near a string: its functions' and the module's, not another function's", () => {
    const src = 'import { a } from "m";\nconst top = 1;\nfunction f(run) { const n = run.hp; return `HP ${n}`; }\nfunction g(other) { return other; }';
    const root = tree(src);
    const lit = src.indexOf("`HP");
    const near = namesNear(root, pathAround(root, lit, lit + 9));
    expect(["a", "top", "f", "run", "n"].every((x) => near.has(x))).toBe(true);
    expect(near.has("other")).toBe(false);
  });
});

describe("a constant two keys read, written apart", () => {
  // The chalk channel's joints (story/channels.ts) and the Ragman's loft scene (act1/spine.ts), cut down.
  const chalk = `const CHALK = "Tuesday's chalk:";\nexport const ch = { joint: { 1: CHALK, 3: CHALK } };\nconst other = { CHALK: 1 }.CHALK;\n`;
  const loft = `const loft = { name: "The Ragman's Loft", pattern: 1 };\nexport const a = { scene: loft };\nexport const b = { loft };\n`;

  it("finds the constant a literal is, as a value or as a property of an object", () => {
    const at = (src: string, text: string) => [src.indexOf(text), src.indexOf(text) + text.length] as const;
    expect(constantOf(tree(chalk), chalk, ...at(chalk, `"Tuesday's chalk:"`))).toEqual({ name: "CHALK", prop: null, line: 1 });
    expect(constantOf(tree(loft), loft, ...at(loft, `"The Ragman's Loft"`))).toEqual({ name: "loft", prop: "name", line: 1 });
    const letted = `let X = "a"; export const y = X;`;
    expect(constantOf(tree(letted), letted, ...at(letted, `"a"`))).toBeNull();
  });

  it("lists the places a module reads it, never a key, a member's name or its declaration", () => {
    expect(referencesTo(tree(chalk), "CHALK").map((r) => chalk.slice(r.node.start - 3, r.node.end))).toEqual(["1: CHALK", "3: CHALK"]);
    expect(referencesTo(tree(loft), "loft").map((r) => [loft.slice(r.node.start, r.node.end), r.shorthand])).toEqual([
      ["loft", false],
      ["loft", true],
    ]);
  });

  it("writes the new text at one place: the string, or the object spread with the property in place", () => {
    const [first] = referencesTo(tree(chalk), "CHALK");
    const split = applyEdits(chalk, [{ start: first!.node.start, end: first!.node.end, text: splitSource({ name: "CHALK", prop: null, line: 1 }, false, '"Old Tuesday sent me."') }]);
    expect(split).toContain('joint: { 1: "Old Tuesday sent me.", 3: CHALK }');
    const c = { name: "loft", prop: "name", line: 1 };
    expect(splitSource(c, false, '"The Roofs"')).toBe('{ ...loft, name: "The Roofs" }');
    expect(splitSource(c, true, '"The Roofs"')).toBe('loft: { ...loft, name: "The Roofs" }');
    const done = referencesTo(tree(loft), "loft").reduceRight((src, r) => applyEdits(src, [{ start: r.node.start, end: r.node.end, text: splitSource(c, r.shorthand, '"The Roofs"') }]), loft);
    expect(run(`(() => { ${done.replace(/export /g, "")} return [a.scene.name, b.loft.name, loft.name, a.scene.pattern]; })()`, {})).toEqual(["The Roofs", "The Roofs", "The Ragman's Loft", 1]);
  });
});

describe("the bible's lines on the game", () => {
  // Regression (words build screens-1, 2026-12-09): a plan line the table cuts from one screen (the blotter's tooltip,
  // gone with W4) while another entry keeps the same words on another screen (Ida's "Keep it, Mr. Sloane. I won't have it
  // in the house." on Act 2's opening panel) made the tool take both bible lines out, the opening's as well.
  it("never takes out a bible line whose words another entry keeps: it lists it for a person", async () => {
    const { spawnSync } = await import("node:child_process");
    const { mkdtempSync, readFileSync, rmSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const dir = mkdtempSync(join(tmpdir(), "words-apply-test-"));
    try {
      const report = join(dir, "report.md");
      const r = spawnSync(process.execPath, [join(yard, "tools/words/apply.ts"), "--check", "--report", report], { cwd: yard, encoding: "utf8" });
      expect(r.status, r.stderr).toBe(0);
      const text = readFileSync(report, "utf8");
      const keep = text.split("\n").filter((l) => l.includes("Keep it, Mr. Sloane. I won't have it in the house."));
      expect(keep.length).toBeGreaterThanOrEqual(1);
      for (const l of keep) expect(l).toContain("another entry keeps them");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 120_000);
});
