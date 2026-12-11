// The strings the client writes in its own source (titles, buttons, notices, tooltips, empty states, the new-run
// screen, the recording notice, settings, the ending and loss screens), and the sentences core and the text game build
// for it (the log's lines, the observation's labels), read from the source with a parser, each listed by file and line.
// No content reaches here: the content's strings are walked from its tables (content.ts).
//
// A literal counts as shown when it is JSX text, the value of an attribute a player sees (title, a label, a tooltip's
// line), a property of an object a tooltip or a label is built from, or a sentence (a capital, a space, an end stop)
// anywhere but an error, a log for developers, a comparison or a type.

import { readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative } from "node:path";
import type { Kind, Rows } from "./rows.ts";
import { PHASE, wordCount } from "./rows.ts";

type Node = { readonly type: string; readonly start: number; readonly end: number; readonly [k: string]: unknown };

/** The parser vite builds the client with (rolldown's oxc), found from the client's own vite so no dependency is added. */
export async function parser(yard: string): Promise<(src: string, file: string) => Node> {
  const req = createRequire(realpathSync(join(yard, "packages/client/node_modules/vite/package.json")));
  const m = (await import(req.resolve("rolldown/parseAst"))) as { parseAst: (s: string, o: { lang: string }, f: string) => Node };
  return (src, file) => m.parseAst(src, { lang: file.endsWith(".tsx") ? "tsx" : "ts" }, file);
}

/** Where each file's strings show, when, and the stretch of a run they belong to: the first prefix of its path that matches wins. */
const PLACES: readonly (readonly [string, string, string, number?])[] = [
  ["packages/client/index.html", "the browser tab", "every visit", PHASE.before],
  ["tools/play-server/serve.ts", "the play page (shown only for a game with two or more variants)", "not for this game", PHASE.before],
  ["packages/protocol/src/runlog/words.ts", "the new-run screen and Settings", "the notice once a browser, before its first recorded run; the note in Settings", PHASE.before],
  ["packages/protocol/src/narrate.ts", "the log (L) and the notebook", "as the run goes, a line for each thing that happens", PHASE.anytime],
  ["packages/core/src/observe.ts", "labels the rules write for the screens (a step's goal, a lead's facts, a fight's prompts)", "as the screen shows them", PHASE.screens],
  ["packages/core/src/run/leads.ts", "a lead's pay, in words", "on a lead card's tooltip", PHASE.screens],
  ["packages/client/src/run/Title.tsx", "the title screen", "every visit", PHASE.before],
  ["packages/client/src/run/NewRun.tsx", "the new-run screen", "every new run", PHASE.before],
  ["packages/client/src/run/hub/Prologue.tsx", "the run's opening (freeze, black line, intro panels)", "every run", PHASE.opening],
  ["packages/client/src/run/ActCard.tsx", "the act card", "between acts, and after the intro panels", PHASE.opening],
  ["packages/client/src/run/CaseCard.tsx", "the case card before a case", "before every case", PHASE.firstCase],
  ["packages/client/src/run/hub/Close.tsx", "the close scene and the walk home", "after every case and day off", PHASE.screens],
  ["packages/client/src/run/hub/Office.tsx", "the office", "every day between cases", PHASE.screens],
  ["packages/client/src/run/hub/CityMap.tsx", "the map", "when the player goes out", PHASE.screens],
  ["packages/client/src/run/hub/District.tsx", "a district's page", "when the player opens a district", PHASE.screens],
  ["packages/client/src/run/hub/Margin.tsx", "the margin list (Act 3)", "in Act 3", PHASE.screens],
  ["packages/client/src/run/hub/dayoff.tsx", "a day off's ask", "when the player chooses a day off", PHASE.screens],
  ["packages/client/src/run/hub/parts.tsx", "the office and the map", "between cases", PHASE.screens],
  ["packages/client/src/run/hub/places.ts", "the office and the map", "between cases", PHASE.screens],
  ["packages/client/src/run/hub/city.ts", "the office and the map", "between cases", PHASE.screens],
  ["packages/client/src/run/hub", "between cases", "between cases", PHASE.screens],
  ["packages/client/src/run/LeadCard.tsx", "a lead's card (the case file, a district)", "every day between cases", PHASE.screens],
  ["packages/client/src/run/Calendar.tsx", "the calendar", "when the player opens it", PHASE.screens],
  ["packages/client/src/run/Reward.tsx", "the reward screen", "after every case", PHASE.screens],
  ["packages/client/src/run/Study.tsx", "Study", "on a Study day", PHASE.screens],
  ["packages/client/src/run/Rest.tsx", "Rest", "on a Rest day", PHASE.screens],
  ["packages/client/src/run/Fence.tsx", "the Fence", "on a Fence day", PHASE.screens],
  ["packages/client/src/run/Over.tsx", "the summary after a run (won or lost)", "at the end of every run", PHASE.over],
  ["packages/client/src/run/Room9.tsx", "Room 9, after a loss", "after a loss, one scene a profile", PHASE.over],
  ["packages/client/src/run/Settings.tsx", "Settings", "when opened", PHASE.anytime],
  ["packages/client/src/run/Credits.tsx", "Credits", "when opened", PHASE.anytime],
  ["packages/client/src/run/drawers", "the drawers (deck, piles, Casebook, notebook, log, help)", "when opened", PHASE.anytime],
  ["packages/client/src/run/teach", "the guided wine cellar", "in the guided cellar only", PHASE.anytime],
  ["packages/client/src/run/SetWords.tsx", "words set on a painting", "with the painting", PHASE.screens],
  ["packages/client/src/run/set-words.ts", "words set on a painting", "with the painting", PHASE.screens],
  ["packages/client/src/run/parts.tsx", "the run's screens", "where used", PHASE.screens],
  ["packages/client/src/run/account.ts", "the run's screens", "where used", PHASE.screens],
  ["packages/client/src/run/keys.ts", "the run's screens", "where used", PHASE.screens],
  ["packages/client/src/run/variant.ts", "the browser tab", "every visit", PHASE.before],
  ["packages/client/src/run", "the run's screens", "where used", PHASE.screens],
  ["packages/client/src/encounter", "the fight", "in every fight", PHASE.screens],
  ["packages/client/src/shared/ui/RunBar.tsx", "the run bar, on every screen of a run", "every screen of a run", PHASE.screens],
  ["packages/client/src/shared/ui/card", "a card", "wherever a card shows", PHASE.screens],
  ["packages/client/src/shared/ui", "shared controls", "where used", PHASE.anytime],
  ["packages/client/src/shared/theme/skin", "the title and the tab (the skin's words)", "every visit", PHASE.before],
  ["packages/client/src/shared/theme/symbols.ts", "a symbol's tooltip", "on hover", PHASE.screens],
  ["packages/client/src/shared", "shared", "where used", PHASE.anytime],
  ["packages/client/src/assets", "names the art is shown under", "where used", PHASE.screens],
  ["packages/client/src/stage", "the fight's stage", "in every fight", PHASE.screens],
  ["packages/client/src", "the client", "where used", PHASE.screens],
];

function placeOf(rel: string): { screen: string; when: string; phase: number } {
  const hit = PLACES.find(([p]) => rel.startsWith(p));
  return hit === undefined ? { screen: rel, when: "where used", phase: PHASE.anytime } : { screen: hit[1], when: hit[2], phase: hit[3] ?? PHASE.anytime };
}

/** The files read: the client's source but its tests, test hooks, previews and generated tables; and the others named in PLACES. */
function files(yard: string): string[] {
  const out: string[] = [];
  // Never shown: tests, the test hooks, previews, generated tables, the stage's harness, sound, and the page's own checks.
  const skip = (p: string) => /\.test\.|\.spec\.|\.gen\.ts$|\/shared\/hooks\/|\/shared\/preview\/|\/stage\/harness\/|\/audio\/|\/shared\/facts\.ts$/.test(p);
  const walk = (dir: string) => {
    for (const name of readdirSync(dir).sort()) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(name) && !skip(p)) out.push(p);
    }
  };
  walk(join(yard, "packages/client/src"));
  // The play page (tools/play-server/serve.ts) lists a game's variants only when it has two or more; this game has one
  // tuning and opens straight into the client, so the page is not read.
  for (const f of ["packages/protocol/src/runlog/words.ts", "packages/protocol/src/narrate.ts", "packages/core/src/observe.ts", "packages/core/src/run/leads.ts"]) out.push(join(yard, f));
  return out;
}

/** Attributes whose value a player reads (on an element or a component). */
const SEEN_ATTRS = new Set(["title", "aria-label", "alt", "placeholder", "label", "aria", "line", "reason", "text", "caption", "heading", "kicker", "says", "prompt", "hint", "note", "why", "whyNot", "name", "empty", "tooltip", "summary"]);
/** Properties of an object literal whose value a player reads (a tooltip's title and line, a label). */
const SEEN_KEYS = new Set(["name", "title", "line", "label", "text", "says", "caption", "note", "hint", "why", "whyNot", "prompt", "kicker", "heading", "empty", "body", "lede", "aria", "reason", "help", "more", "button", "about", "place", "brand", "tagline", "short", "words", "summary", "head", "lines", "tip", "verb", "desc", "description", "message", "sub", "what"]);
/** Calls whose string arguments nobody sees. */
const DEAD_CALLS = /^(console\.|Error$|TypeError$|RangeError$|require$|import$|querySelector|querySelectorAll|matchMedia|getComputedStyle|addEventListener|removeEventListener|setAttribute|getAttribute|getItem|setItem|removeItem|closest|matches|fetch$|postMessage|describe$|it$|test$|expect$|URLSearchParams$|set$|get$|has$|startsWith$|endsWith$|includes$|replace$|split$|join$|padStart$|toLocaleString$|keyOf$|legalOf$|actionKey$|dispatchEvent|createElement|Symbol$|cssVar|var$|track$|send$|log$|warn$|cue$|play$|getElementById$|indexOf$|lastIndexOf$|at$|slice$|startsWith$|localeCompare$|Intl\.|Number$|parseInt$|parseFloat$|new Map$|emit$|load$|art$|assetKey$|resolveAsset$|plate$|figure$)/;
/** Attributes whose strings are never seen (code, style, data). */
const DEAD_ATTRS = /^(className|class|style|key|href|src|type|role|id|viewBox|d|fill|stroke|data-.*|aria-hidden|aria-live|aria-level|aria-expanded|aria-checked|aria-controls|aria-describedby|aria-labelledby|target|rel|tabIndex|textAnchor|lengthAdjust|preserveAspectRatio|x|y|x1|x2|y1|y2|cx|cy|r|rx|points|transform|fontSize|letterSpacing|strokeWidth|strokeLinecap|vectorEffect|textLength|width|height|assetKey|art|act|fit|sym|tone|size|region|control|moveOn|actionKey|whyId|glyph|pose|who|bg|panel|picture|thing|off|data|mode|kind|variant|focusable|n|at|speaker|ref|onClick|htmlFor|inert|direction|clip|anchor|placement|side|lang|charset|content|media|crossOrigin|as|loading|decoding|draggable|hidden|open|value|defaultValue|min|max|step|name)$/;

const looksLikeProse = (s: string): boolean => /\p{L}/u.test(s) && /\s/.test(s.trim()) && /^[\p{Lu}"“‘'(←]/u.test(s.trim()) && (/[.?!:…”)]$/.test(s.trim()) || /^[\p{Lu}\d ,'’.·:—–-]+$/u.test(s.trim()));
const looksLikeLabel = (s: string): boolean => /^[\p{Lu}][\p{Lu}\d ,'’.·:&—–?!-]*$/u.test(s.trim()) && /\p{Lu}{2,}/u.test(s);
const codeish = (s: string): boolean =>
  /^[\w-]+(\/[\w.-]+)+$/.test(s) || /^[a-z][\w-]*$/.test(s) || /^#|^\.|^\[|^<|^\d+(px|%|ms|s|em|rem)\b|var\(|calc\(|rgba?\(|^(M|m)\s?[-\d]|^https?:|\{\{/.test(s.trim()) || /\b(sans-)?serif\b|\bmonospace\b/.test(s) || /^(GET|HEAD|POST)(, |$)/.test(s.trim());

/**
 * Constant tables of names a screen shows by key, read whole, a one-word name included (the scan reads no one-word
 * label elsewhere): the day-off signs' tooltip titles (Rest, Study, the shop), and the labels the calendar and the summary
 * give a day off. Every table must be found, or the client has changed under it.
 */
const NAME_TABLES: readonly { readonly file: string; readonly name: string; readonly kind: Kind }[] = [
  { file: "packages/client/src/run/hub/dayoff.tsx", name: "TITLE", kind: "tooltip" },
  { file: "packages/client/src/run/account.ts", name: "OFF_DUTY_LABEL", kind: "label" },
];

const tablesFound = new Set<(typeof NAME_TABLES)[number]>();

/** A template's expression that prints one of the game's words (core's Words, `w`): "{w.passed}", "{blockWord(w)}", or
 *  one of two by who is hit: "{you ? heroHealthWord(w) : healthWord(w)}" (the trunk's log, 2026-12-11; read as no word,
 *  the hit line lost its third fixed word and left the census). */
const ONE_WORD = String.raw`(?:w\.\w+|\w+\(w\))`;
const GAME_WORD = new RegExp(String.raw`^\{(?:${ONE_WORD}|\w+ \? ${ONE_WORD} : ${ONE_WORD})\}$`);

/** Where a found string stands in its file: a string literal, a template, or a run of JSX children (text and simple
 *  expressions read as one string), from its first character to its last (apply.ts writes a new text there). */
export type At = { readonly start: number; readonly end: number; readonly form: "literal" | "template" | "jsx" };
type Found = { readonly line: number; readonly text: string; readonly words: number; readonly kind: Kind; readonly at: At };

/** One file's shown strings. */
function scan(src: string, rel: string, ast: Node): Found[] {
  const lineAt = (() => {
    const starts = [0];
    for (let i = 0; i < src.length; i++) if (src[i] === "\n") starts.push(i + 1);
    return (pos: number): number => {
      let lo = 0;
      let hi = starts.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (starts[mid]! <= pos) lo = mid;
        else hi = mid - 1;
      }
      return lo + 1;
    };
  })();
  const out: Found[] = [];
  const used = new Set<number>();
  const isJsx = (n: Node) => n.type === "JSXElement" || n.type === "JSXFragment";
  const hasJsx = (n: unknown): boolean => {
    if (n === null || typeof n !== "object") return false;
    if (Array.isArray(n)) return n.some(hasJsx);
    const o = n as Node;
    if (typeof o.type === "string" && isJsx(o)) return true;
    return Object.entries(o).some(([k, v]) => k !== "parent" && typeof v === "object" && hasJsx(v));
  };
  const nameOf = (el: Node): string => {
    const opening = el["openingElement"] as Node | undefined;
    const nm = opening?.["name"] as Node | undefined;
    if (nm === undefined) return "";
    if (nm.type === "JSXIdentifier") return nm["name"] as string;
    if (nm.type === "JSXMemberExpression") return src.slice(nm.start, nm.end);
    return "";
  };
  const classOf = (el: Node): string => {
    const attrs = ((el["openingElement"] as Node | undefined)?.["attributes"] as Node[] | undefined) ?? [];
    const cls = attrs.find((a) => a.type === "JSXAttribute" && (a["name"] as Node)["name"] === "className");
    const v = cls?.["value"] as Node | undefined;
    return v?.type === "Literal" ? String(v["value"]) : "";
  };
  /** The kind of a string shown inside these JSX elements (innermost last). */
  const kindIn = (stack: readonly Node[], text: string): Kind => {
    const names = stack.map(nameOf);
    if (rel.includes("narrate.ts")) return "log line";
    // The play page is tools/play-server/serve.ts; core's observe.ts must not match it.
    if (rel.includes("index.html") || /(^|\/)serve\.ts$/.test(rel) || rel.includes("variant.ts")) return "page";
    if (names.some((n) => /^(button|a|ActionButton|MenuButton|Button)$/.test(n))) return "button";
    if (names.some((n) => /^h[1-6]$/.test(n)) || stack.some((e) => /kicker|title/.test(classOf(e)))) return "heading";
    if (rel.includes("Settings.tsx")) return "settings";
    if (rel.includes("Room9.tsx")) return "room 9";
    if (looksLikeLabel(text) && wordCount(text) <= 4) return "label";
    return "notice";
  };
  /** A template's text with each `${expr}` written `{expr}`, and its words with each expression one word. */
  const templateText = (n: Node): { text: string; words: number } => {
    const quasis = n["quasis"] as Node[];
    const exprs = n["expressions"] as Node[];
    let text = "";
    let words = 0;
    quasis.forEach((q, i) => {
      const raw = String((q["value"] as { cooked: string | null; raw: string }).cooked ?? (q["value"] as { raw: string }).raw);
      text += raw;
      words += wordCount(raw.replace(/[{}]/g, " "));
      if (i < exprs.length) {
        const e = exprs[i]!;
        text += `{${src.slice(e.start, e.end)}}`;
        words += 1;
        // A literal inside the expression is part of this string, not one of its own.
        markUsed(e);
      }
    });
    // A word cut by an expression ("Day {n}st") counts once: close enough for a census of sentences.
    return { text, words };
  };
  const markUsed = (n: unknown): void => {
    if (n === null || typeof n !== "object") return;
    if (Array.isArray(n)) return n.forEach(markUsed);
    const o = n as Node;
    if ((o.type === "Literal" || o.type === "TemplateLiteral") && typeof o.start === "number") used.add(o.start);
    for (const [k, v] of Object.entries(o)) if (k !== "parent" && typeof v === "object") markUsed(v);
  };
  const push = (n: Node, kind: Kind, textIn?: { text: string; words: number }) => {
    if (used.has(n.start)) return;
    used.add(n.start);
    const t = textIn ?? (n.type === "TemplateLiteral" ? templateText(n) : { text: String(n["value"]), words: wordCount(String(n["value"])) });
    const text = t.text.replace(/\s+/g, " ").trim();
    if (!/\p{L}/u.test(text) || codeish(text)) return;
    out.push({ line: lineAt(n.start), text, words: t.words, kind, at: { start: n.start, end: n.end, form: n.type === "TemplateLiteral" ? "template" : "literal" } });
  };

  /** JSX children: runs of text and simple expressions read as one string ("Your saved run is {title}."). */
  const jsxRuns = (el: Node, stack: readonly Node[]) => {
    const children = (el["children"] as Node[] | undefined) ?? [];
    let run: Node[] = [];
    const flush = () => {
      const texty = run.some((c) => c.type === "JSXText" && /\p{L}/u.test(String(c["value"])));
      if (texty) {
        let text = "";
        let words = 0;
        for (const c of run) {
          if (c.type === "JSXText") {
            text += String(c["value"]);
            words += wordCount(String(c["value"]));
          } else {
            const e = c["expression"] as Node;
            if (e.type === "Literal" && typeof e["value"] === "string") {
              text += String(e["value"]);
              words += wordCount(String(e["value"]));
            } else {
              text += `{${src.slice(e.start, e.end)}}`;
              words += 1;
            }
            markUsed(e);
          }
        }
        const first = run[0]!;
        const clean = text.replace(/\s+/g, " ").trim();
        if (!used.has(first.start)) {
          used.add(first.start);
          out.push({ line: lineAt(first.start), text: clean, words, kind: kindIn(stack, clean), at: { start: first.start, end: run[run.length - 1]!.end, form: "jsx" } });
        }
      }
      run = [];
    };
    for (const c of children) {
      if (c.type === "JSXText") run.push(c);
      else if (c.type === "JSXExpressionContainer" && (c["expression"] as Node).type !== "JSXEmptyExpression" && !hasJsx(c["expression"])) run.push(c);
      else flush();
    }
    flush();
  };

  const visit = (n: unknown, parents: readonly Node[], jsx: readonly Node[]): void => {
    if (n === null || typeof n !== "object") return;
    if (Array.isArray(n)) {
      for (const x of n) visit(x, parents, jsx);
      return;
    }
    const node = n as Node;
    if (typeof node.type !== "string") return;
    const parent = parents[parents.length - 1];
    // Never read: types, imports, comparisons, object keys, switch cases, dead calls and dead attributes.
    if (node.type.startsWith("TS") && node.type !== "TSAsExpression" && node.type !== "TSSatisfiesExpression" && node.type !== "TSNonNullExpression") return;
    if (node.type === "ImportDeclaration" || node.type === "ImportExpression" || node.type === "ExportAllDeclaration") return;
    if (node.type === "ExportNamedDeclaration" && node["source"] != null) return;
    if (node.type === "ThrowStatement") return;
    if (node.type === "BinaryExpression" && /^(===|!==|==|!=|in|instanceof)$/.test(String(node["operator"]))) return;
    if (node.type === "SwitchCase") {
      visit(node["consequent"], [...parents, node], jsx);
      return;
    }
    if (node.type === "CallExpression" || node.type === "NewExpression") {
      const callee = src.slice((node["callee"] as Node).start, (node["callee"] as Node).end).replace(/^.*\.(?=[\w$]+$)/, (m) => (m.startsWith("console.") ? m : ""));
      const full = src.slice((node["callee"] as Node).start, (node["callee"] as Node).end);
      if (DEAD_CALLS.test(callee) || DEAD_CALLS.test(full) || /\.(querySelector|closest|matches|startsWith|endsWith|includes|replace|split|join|get|set|has|test|exec|match|search)$/.test(full)) return;
    }
    if (node.type === "JSXAttribute") {
      const nm = (node["name"] as Node).type === "JSXIdentifier" ? String((node["name"] as Node)["name"]) : src.slice((node["name"] as Node).start, (node["name"] as Node).end);
      const v = node["value"] as Node | null;
      if (v === null) return;
      if (SEEN_ATTRS.has(nm)) {
        const kind: Kind = nm === "aria-label" || nm === "aria" ? "screen reader" : nm === "title" || nm === "reason" || nm === "tooltip" ? "tooltip" : nm === "alt" ? "screen reader" : "label";
        if (v.type === "Literal" && typeof v["value"] === "string") push(v, kind);
        else visit(v, [...parents, node], jsx);
        // A literal or template under a seen attribute is that attribute's.
        collectStrings(v).forEach((s) => push(s, kind));
        return;
      }
      if (DEAD_ATTRS.test(nm)) return;
      // An unknown attribute (a component's own prop): its prose only.
      visit(v, [...parents, node], jsx);
      return;
    }
    if (node.type === "Property" || node.type === "ObjectProperty") {
      const key = node["key"] as Node;
      const k = key.type === "Identifier" ? String(key["name"]) : key.type === "Literal" ? String(key["value"]) : "";
      if (k === "style" || k === "className") return;
      const v = node["value"] as Node;
      if (SEEN_KEYS.has(k) && !hasJsx(v)) {
        const inTip = parents.some((p) => p.type === "JSXAttribute" && String((p["name"] as Node)["name"]) === "tip") || parents.some((p) => p.type === "CallExpression" && /useTip$/.test(src.slice((p["callee"] as Node).start, (p["callee"] as Node).end)));
        const kind: Kind = inTip || k === "line" || k === "title" ? "tooltip" : k === "aria" ? "screen reader" : "label";
        collectStrings(v).forEach((s) => push(s, kind));
      }
      visit(v, [...parents, node], jsx);
      return;
    }
    if (node.type === "VariableDeclarator") {
      const table = NAME_TABLES.find((t) => t.file === rel && (node["id"] as Node).type === "Identifier" && (node["id"] as Node)["name"] === t.name);
      let init = node["init"] as Node | null;
      while (init != null && (init.type === "TSAsExpression" || init.type === "TSSatisfiesExpression")) init = init["expression"] as Node;
      if (table !== undefined && init?.type === "ObjectExpression") {
        tablesFound.add(table);
        for (const p of init["properties"] as Node[]) {
          const v = p["value"] as Node | undefined;
          if (p.type === "Property" && v?.type === "Literal" && typeof v["value"] === "string") push(v, table.kind);
        }
      }
    }
    if (node.type === "JSXElement") {
      const stack = [...jsx, node];
      jsxRuns(node, stack);
      visit(node["openingElement"], [...parents, node], stack);
      visit(node["children"], [...parents, node], stack);
      return;
    }
    if (node.type === "JSXExpressionContainer" && parent !== undefined && parent.type !== "JSXAttribute") {
      // A child expression: every literal in it shows (a ternary's two labels).
      collectStrings(node["expression"]).forEach((s) => {
        const t = s.type === "TemplateLiteral" ? templateText(s) : { text: String(s["value"]), words: wordCount(String(s["value"])) };
        push(s, kindIn(jsx, t.text), t);
      });
    }
    if ((node.type === "Literal" && typeof node["value"] === "string") || node.type === "TemplateLiteral") {
      const t = node.type === "TemplateLiteral" ? templateText(node) : { text: String(node["value"]), words: wordCount(String(node["value"])) };
      // A template's own words make a sentence too when its fixed text ends a sentence ("{n} tellings, Mr. Sloane. This is the one we'll keep.").
      // The game's own word in a sentence ("{by}you gain {e.delta} {blockWord(w)} ({e.after})."; X4c put the words a game
      // names in place of "Block" and "passed") counts as one of its fixed words.
      const fixed = node.type === "TemplateLiteral" ? t.text.replace(/\{[^}]*\}/g, (x) => (GAME_WORD.test(x) ? " word " : " ")) : "";
      const sentenceTemplate = node.type === "TemplateLiteral" && wordCount(fixed) >= 3 && /[.?!]$/.test(t.text.trim()) && /\s/.test(fixed.trim());
      if ((looksLikeProse(t.text) || sentenceTemplate) && !codeish(t.text)) push(node, kindIn(jsx, t.text), t);
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === "parent" || k === "loc" || k === "range") continue;
      if (typeof v === "object") visit(v, [...parents, node], jsx);
    }
  };
  /** The string literals and templates that make up an expression's value (not those inside calls' tests or keys). */
  const collectStrings = (n: unknown): Node[] => {
    if (n === null || typeof n !== "object") return [];
    const node = n as Node;
    if (typeof node.type !== "string") return [];
    if (node.type === "Literal") return typeof node["value"] === "string" ? [node] : [];
    if (node.type === "TemplateLiteral") return [node];
    if (node.type === "ConditionalExpression") return [...collectStrings(node["consequent"]), ...collectStrings(node["alternate"])];
    if (node.type === "LogicalExpression") return collectStrings(node["right"]);
    if (node.type === "BinaryExpression" && node["operator"] === "+") return [...collectStrings(node["left"]), ...collectStrings(node["right"])];
    if (node.type === "TSAsExpression" || node.type === "TSSatisfiesExpression" || node.type === "TSNonNullExpression" || node.type === "ParenthesizedExpression") return collectStrings(node["expression"]);
    if (node.type === "ArrayExpression") return (node["elements"] as Node[]).flatMap(collectStrings);
    return [];
  };
  visit(ast, [], []);
  return out;
}

/** The page's tab title, from the client's index.html. */
function htmlTitle(yard: string): Found[] {
  const rel = "packages/client/index.html";
  const src = readFileSync(join(yard, rel), "utf8");
  const m = /<title>([^<]*)<\/title>/.exec(src);
  if (m === null) return [];
  const line = src.slice(0, m.index).split("\n").length;
  const start = m.index + "<title>".length;
  return [{ line, text: m[1]!.trim(), words: wordCount(m[1]!), kind: "page", at: { start, end: start + m[1]!.length, form: "jsx" } }];
}

/** A file's own kind where its place decides it: the pencil notes, Room 9, the summary, Settings. */
function kindFor(rel: string, f: Found, rules: boolean): Kind {
  if (f.kind === "button" || f.kind === "screen reader") return f.kind;
  if (rel.endsWith("hub/Margin.tsx")) return "notice";
  if (rel.endsWith("run/Room9.tsx")) return "room 9";
  if (rel.endsWith("run/Over.tsx") && f.kind !== "tooltip") return /\bwon\b/i.test(f.text) ? "won screen" : "loss screen";
  if (rel.endsWith("run/Settings.tsx") && f.kind !== "tooltip") return "settings";
  if (rules && f.kind === "notice") return "label";
  return f.kind;
}

/**
 * The story's words the client holds itself, whose place their file and element do not say: each is found by its file
 * and text and given its kind, act and speaker. Every entry must match a string, or the client has changed under it.
 * An entry may name the file a branch moves its strings to (yard-story moves the Ledger's front page from Over.tsx to
 * Ledger.tsx), so the census reads the game before and after that branch lands.
 * An entry the table rewrites matches its old text or its new (words.json), so the census reads the client before and
 * after apply.ts writes the table in.
 */
const STORY_IN_CLIENT: readonly { readonly files: readonly string[]; readonly text: RegExp; readonly kind: Kind; readonly act: 1 | 2 | 3 | null; readonly who: string | null; readonly screen: string; readonly when?: string; readonly phase?: number }[] = [
  { files: ["packages/client/src/shared/theme/skin-a.ts"], text: /^(HYPERDRAFT YARD|Her Mark|Harrow, 1931)$/, kind: "title screen", act: null, who: null, screen: "the title screen and the new-run screen, the game's name and place" },
  { files: ["packages/client/src/run/ActCard.tsx"], text: /^ACT \{ORDINAL/, kind: "act card", act: null, who: null, screen: "the act card, its number" },
  { files: ["packages/client/src/run/set-words.ts"], text: /^(IDA PRUITT,|HER|X|MARK|WITNESS|A\. SLOANE,|FOURTH PCT\.|Witness: A\. Sloane, Fourth Pct\.)$/, kind: "intro panel", act: 1, who: null, screen: "the intro's panels 2 and 4, words set on the painted carbon", when: "once a profile (until a run shows the last panel)", phase: PHASE.opening },
  { files: ["packages/client/src/run/set-words.ts"], text: /^A\. Sloane$/, kind: "seam panel", act: 1, who: null, screen: "Act 1's closing cutscene, the book's pages: the witness column set on the painting", when: "every run that wins Act 1", phase: PHASE.seam12 },
  // The words set on the closes' found things and the office's papers (BUILD-WORDS W11, 2026-12-09), each in its act.
  { files: ["packages/client/src/run/set-words.ts"], text: /^(OCT\. 1921|Ida Pruitt, her mark)$/, kind: "intro panel", act: 1, who: null, screen: "the intro's panel 4, the 1921 note's foot set on the painting", when: "once a profile (until a run shows the last panel)", phase: PHASE.opening },
  { files: ["packages/client/src/run/set-words.ts"], text: /^(SERGEANT SLOANE TESTIFIES AGAINST CAPTAIN|Have Friday's silver brought up the Hill|CIVIC IMPROVEMENT LEAGUE · CROWN HILL$|TAR STREET · COLLECTED FOR THE RAGMAN$|PRUITT, IDA · )/, kind: "case close", act: 1, who: null, screen: "a close's found thing, its words set on the painting", when: "the case's close", phase: PHASE.act1 },
  { files: ["packages/client/src/run/set-words.ts"], text: /^(BIG SAL · LOANS · TAR STREET|SEE SAL)$/, kind: "office passage", act: 1, who: null, screen: "the office, Sal's card in the door, opened large under the pointer", when: "the day Big Sal's lead comes", phase: PHASE.act1 },
  { files: ["packages/client/src/run/set-words.ts"], text: /^(Office of the Mayor, City of Harrow|A\. Sloane · Hale-for-Mayor|Special police, Number Nine|Pay to the order of the Ashworth Trust$|Ashworth Trust$|Received in silver|Report No\. 4\.|E\. Ostrow, photographer|Number Nine · 1889$|Deposit · Hale-for-Mayor)/, kind: "case close", act: 2, who: null, screen: "a close's found thing, its words set on the painting", when: "the case's close", phase: PHASE.act2 },
  // Her Mark 4b (W11 for Act 2): Down Number Nine's crates, Doc's toe tag on Act 2's day 5, Pour Night's note in its card's corner.
  { files: ["packages/client/src/run/set-words.ts"], text: /^Consigned to C\. Ashworth/, kind: "case close", act: 2, who: null, screen: "a close's found thing, its words set on the painting", when: "the case's close", phase: PHASE.act2 },
  { files: ["packages/client/src/run/set-words.ts"], text: /^Two drowned miners came in/, kind: "office passage", act: 2, who: "Doc Hennessy", screen: "the office, Doc's toe tag under the door, opened large under the pointer", when: "Act 2's day 5", phase: PHASE.act2 },
  { files: ["packages/client/src/run/set-words.ts"], text: /^GUS VUKOVICH POURS CONCRETE/, kind: "lead card", act: 2, who: null, screen: "Pour Night's lead card, the note in its corner", when: "when Pour Night's lead comes", phase: PHASE.act2 },
  { files: ["packages/client/src/run/set-words.ts"], text: /^(LOTTIE BRANDT|PRUITT, DOROTHY · |C\. Ashworth$)/, kind: "case close", act: 3, who: null, screen: "a close's found thing, its words set on the painting", when: "the case's close", phase: PHASE.act3 },
  { files: ["packages/client/src/run/set-words.ts"], text: /^(RE-ELECT MAYOR HALE|HALE COLLIERY · NO\. 9)$/, kind: "seam panel", act: 2, who: null, screen: "Act 2's opening cutscene, the pithead: its sign and poster set on the painting", when: "every run that reaches Act 2", phase: PHASE.seam12 },
  { files: ["packages/client/src/run/set-words.ts"], text: /^LAST RALLY BEFORE THE VOTE/, kind: "office passage", act: 2, who: null, screen: "the office, the union's handbill under the door, opened large under the pointer", when: "the day Act 2's midpoint comes", phase: PHASE.act2 },
  { files: ["packages/client/src/run/Over.tsx", "packages/client/src/run/Ledger.tsx"], text: /^(THE HARROW LEDGER|MAYOR HALE DEAD AT 71|HEART FAILURE|LEAGUE NAMES NEW CHAIRMAN|ASHWORTH TRUST CLOSES ITS DOORS|ALDERMAN ASHWORTH MISSING)$/, kind: "ending", act: 3, who: null, screen: "the ending's Ledger panel, its masthead and headlines set on the painting", when: "every won run", phase: PHASE.ending },
  { files: ["packages/client/src/run/Over.tsx"], text: /, Mr\. Sloane\. This is the one we'll keep\.$|^That'll do, Mr\. Sloane\. We'll keep this one\.$/, kind: "won screen", act: null, who: "Lt. Strand", screen: "the summary after a won run, Strand's line" },
  { files: ["packages/client/src/encounter/LineBubble.tsx"], text: /^Raid at midnight|^This is company business, Mr\. Sloane\./, kind: "case line", act: 2, who: "Lt. Abel Strand", screen: "the fight at Section Four, Strand's line as it opens (the second after a death in Act 2)", when: "Section Four, Act 2's cold open", phase: PHASE.act2 },
];

/** Every string the client's sources show, with its census key: a second string on one line is keyed `file:line:2`, a
 *  third `:3`, in the order the scan finds them. `rel` is the file's path from yard/; `sources` reads a file's text from
 *  the map instead of the disk (apply.ts scans its edits before it writes them). */
export async function clientStrings(yard: string, sources: ReadonlyMap<string, string> = new Map()): Promise<{ readonly key: string; readonly rel: string; readonly f: Found }[]> {
  const parse = await parser(yard);
  const found: { rel: string; f: Found }[] = htmlTitle(yard).map((f) => ({ rel: "packages/client/index.html", f }));
  for (const path of files(yard)) {
    const rel = relative(yard, path);
    const src = sources.get(rel) ?? readFileSync(path, "utf8");
    for (const f of scan(src, rel, parse(src, path))) found.push({ rel, f });
  }
  const onLine = new Map<string, number>();
  return found.map(({ rel, f }) => {
    const at = `yard/${rel}:${f.line}`;
    const nth = (onLine.get(at) ?? 0) + 1;
    onLine.set(at, nth);
    return { key: nth === 1 ? at : `${at}:${nth}`, rel, f };
  });
}

export async function walkClient(rows: Rows, yard: string): Promise<void> {
  const placed = new Set<(typeof STORY_IN_CLIENT)[number]>();
  for (const { key, rel, f } of await clientStrings(yard)) {
    const place = placeOf(rel);
    const rules = rel.startsWith("packages/core/");
    const story = STORY_IN_CLIENT.find((s) => s.files.includes(rel) && s.text.test(f.text));
    if (story !== undefined) placed.add(story);
    rows.push({
      key,
      text: f.text,
      words: f.words,
      kind: story?.kind ?? kindFor(rel, f, rules),
      screen: story?.screen ?? place.screen,
      who: story !== undefined ? story.who : f.kind === "log line" ? "the log" : null,
      when: story?.when ?? place.when,
      picture: null,
      status: "built",
      act: story?.act ?? null,
    }, story?.phase ?? place.phase);
  }
  const lost = NAME_TABLES.filter((t) => !tablesFound.has(t));
  if (lost.length > 0) throw new Error(`client: no table ${lost.map((t) => `${t.name} in ${t.file}`).join("; ")}; the client changed, update NAME_TABLES`);
  const unplaced = STORY_IN_CLIENT.filter((s) => !placed.has(s));
  if (unplaced.length > 0) throw new Error(`client: no string in ${unplaced.map((s) => `${s.files.join(" or ")} matches ${s.text}`).join("; ")}; the client changed, update STORY_IN_CLIENT`);
}
