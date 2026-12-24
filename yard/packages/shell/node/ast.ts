// A module's syntax tree, by the parser vite brings: for what reads a game's own source (harness/met/, which asks which
// of its written lines any code asks for). It stands here because vite is the shell's.

/** A node as the parser gives it: ESTree's, with TypeScript's and JSX's own beside them. */
export type Node = { readonly type: string; readonly start: number; readonly end: number; readonly [field: string]: any };

/** The text of a string literal or a template, or null for any other node. */
export function textOf(n: Node): string | null {
  if (n.type === "Literal") return typeof n["value"] === "string" ? n["value"] : null;
  if (n.type === "TemplateLiteral") return (n["quasis"] as readonly Node[]).map((q) => q["value"].cooked ?? "").join("{}");
  return null;
}

const isType = (n: Node): boolean => n.type.startsWith("TS") && /^TS(?!As|Satisfies|NonNull|TypeAssertion|Enum|Instantiation|ParameterProperty)/.test(n.type);
const PAST = new Set(["type", "start", "end", "typeAnnotation", "typeArguments", "returnType", "typeParameters", "superTypeArguments", "implements"]);
/** Calls `f` with each node under one, but its types and where its imports come from. */
export function under(n: Node, f: (child: Node, key: string) => void): void {
  if (n.type === "ImportDeclaration" || n.type === "ExportAllDeclaration") return;
  for (const key in n) {
    if (PAST.has(key) || (key === "source" && n.type === "ExportNamedDeclaration")) continue;
    const v: unknown = n[key];
    if (typeof v !== "object" || v === null) continue;
    if (Array.isArray(v)) { for (const x of v) if (x !== null && typeof x === "object" && typeof x.type === "string" && !isType(x)) f(x, key); }
    else if (typeof (v as Node).type === "string" && !isType(v as Node)) f(v as Node, key);
  }
}

export type Parse = (path: string, text: string) => Node;

/** The parser, loaded once. It throws on a module that does not parse, with the parser's own words. */
export async function parser(): Promise<Parse> {
  const { parseSync } = await import("vite");
  return (path, text) => {
    const r = parseSync(path, text, { lang: /\.[jt]sx$/.test(path) ? "tsx" : "ts", sourceType: "module" });
    const wrong = r.errors[0];
    if (wrong !== undefined) throw new Error(`${path} does not parse: ${wrong.message}`);
    return r.program as unknown as Node;
  };
}
