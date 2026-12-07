// Every page of the wiki, as [path, html]. Rules text is quoted from the rules
// data; card, relic and intent text is the engine's; enemy behaviour comes
// from behaviour.ts; example captions from the examples' checks. Headings,
// labels and navigation are the only words written here.

import type { PatternDef } from "@yard/core";
import { caseSlots, drunkChances, drunkFree } from "@yard/core";
import type { Part, Sentence } from "../behaviour.ts";
import { plainSentence } from "../behaviour.ts";
import type { CaseFacts, FlagFacts } from "../cases.ts";
import { tierText } from "../cases.ts";
import type { CheckResult, ClaimResults } from "../checks.ts";
import type { ExampleView } from "../examples.ts";
import type { CardFacts, EnemyFacts, Model, RelicFacts } from "../model.ts";
import { RARITY_ORDER } from "../model.ts";
import type { Manual } from "../manual.ts";
import type { Rule } from "../rules.ts";
import type { ClaimResult } from "../simulate.ts";
import type { Term } from "../terms.ts";
import { slugOf } from "../terms.ts";
import type { RichOpts } from "./html.ts";
import { a, esc, page, rich, rulePath, sectionPath, spoiler, symbolTags, table, termPath } from "./html.ts";

/** t title, k kind, u path from the root, x the snippet shown, m more words to match. */
export type SearchEntry = { readonly t: string; readonly k: string; readonly u: string; readonly x: string; readonly m?: string };

export type Pages = { readonly files: Map<string, string>; readonly search: SearchEntry[] };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plain = (s: string) => s.replace(/\*\*/g, "");

function ro(model: Model, from: string, self?: string): RichOpts {
  return self === undefined ? { from, terms: model.terms, book: model.book } : { from, terms: model.terms, book: model.book, self };
}

function cardPath(c: CardFacts): string {
  return `cards/${c.slug}.html`;
}
function relicPath(r: RelicFacts): string {
  return `relics/${r.slug}.html`;
}
function enemyPath(e: EnemyFacts): string {
  return `enemies/${e.slug}.html`;
}
function examplePath(e: ExampleView): string {
  return `examples/${slugOf(e.example.id)}.html`;
}
function actPath(act: number): string {
  return `enemies/act-${act}.html`;
}

function ruleBlock(model: Model, from: string, r: Rule, self?: string, idPrefix = ""): string {
  const covered = model.covers.get(r.n) ?? [];
  const order = r.order ? '<span class="badge badge-order" title="A timing rule: it fixes what happens first">Order</span>' : "";
  const none = model.noExample.get(r.n);
  const NONE_LABEL = { definition: "a definition", authoring: "a rule for writing content", content: "needs content not written yet", property: "holds over every play together", retired: "retired" } as const;
  const ex =
    covered.length === 0
      ? none === undefined
        ? '<span class="badge badge-none" title="No worked example covers this rule yet">No example yet</span>'
        : a(from, "checks.html#no-example", `No example: ${NONE_LABEL[none.kind]}`, "badge badge-none")
      : covered
          .map((id) => {
            const v = model.examples.find((e) => e.example.id === id);
            return v === undefined ? "" : a(from, examplePath(v), `Example: ${esc(v.example.title)}`, "badge badge-example");
          })
          .join(" ");
  return `<li class="rule${r.order ? " rule-order" : ""}" id="${idPrefix}rule-${r.n}"><span class="rule-n">${r.n}</span><div class="rule-body"><p>${rich(r.text, ro(model, from, self))}</p><p class="rule-meta">${order} ${a(from, rulePath(model.book, r.n), `§${esc(r.section)}`, "rule-sec")} ${ex}</p></div></li>`;
}

function ruleList(model: Model, from: string, ns: readonly number[], self?: string, idPrefix = ""): string {
  const rules = ns.map((n) => model.book.rules.find((r) => r.n === n)).filter((r): r is Rule => r !== undefined);
  return `<ol class="rules">${rules.map((r) => ruleBlock(model, from, r, self, idPrefix)).join("\n")}</ol>`;
}

/** A rule's text, quoted inline with its terms linked. */
function quote(model: Model, from: string, n: number): string {
  const r = model.book.rules.find((x) => x.n === n);
  return r === undefined ? "" : rich(r.text, ro(model, from));
}

function partsHtml(parts: readonly Part[]): string {
  return parts.map((p) => (typeof p === "string" ? esc(p) : `<span class="intent">${esc(p.intent)}</span>`)).join("");
}

function exampleCards(model: Model, from: string, views: readonly ExampleView[]): string {
  if (views.length === 0) return '<p class="muted">No worked example shows this yet.</p>';
  return `<ul class="example-cards">${views
    .map(
      (v) =>
        `<li class="example-card">${a(from, examplePath(v), esc(v.example.title), "example-title")} <span class="badge ${v.ok ? "badge-pass" : "badge-fail"}">${v.ok ? "Passes" : "Fails"}</span><p class="caption">${v.caption.map(esc).join(" ")}</p><p class="muted small">Teaches rules ${v.example.teaches.map((n) => a(from, rulePath(model.book, n), String(n), "rule-ref")).join(", ")}</p></li>`,
    )
    .join("")}</ul>`;
}

function examplesForRules(model: Model, ns: readonly number[]): ExampleView[] {
  return model.examples.filter((v) => v.example.teaches.some((n) => ns.includes(n)));
}

function termLinks(from: string, terms: readonly Term[]): string {
  if (terms.length === 0) return "";
  return `<p class="terms">Terms: ${terms.map((t) => a(from, termPath(t), esc(t.name), "chip")).join(" ")}</p>`;
}

// ---------------------------------------------------------------------------
// Cards

/**
 * A card's rarity mark as the game prints it on every face (the client's shared/ui/card/rarity.tsx; the owner,
 * 2026-12-06, BRIEF 5.14: "Also card rarity should have a visual indication"): an uncommon's small pale blue corner
 * with a diamond, a rare's large gold corner with a star. A common, a starter or a special card is plain.
 */
const RARITY_MARK: Readonly<Record<string, { readonly title: string; readonly glyph: string; readonly path: string }>> = {
  uncommon: { title: "Uncommon: a small blue corner, a diamond", glyph: "◆", path: "M5 0.7L9.3 5L5 9.3L0.7 5Z" },
  rare: { title: "Rare: a large gold corner, a star", glyph: "★", path: "M5 0.2L6.08 3.52L9.57 3.52L6.74 5.57L7.82 8.88L5 6.83L2.18 8.88L3.26 5.57L0.43 3.52L3.92 3.52Z" },
};

/** The printed corner, for a face's top right; nothing for an unmarked rarity. */
export function rarityCorner(rarity: string): string {
  const m = RARITY_MARK[rarity];
  if (m === undefined) return "";
  return `<span class="rarity-corner" data-rarity-mark="${rarity}" role="img" aria-label="${esc(m.title)}" title="${esc(m.title)}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M0 0H10V10Z"/><path class="g" d="${m.path}" transform="translate(5.1 0.9) scale(0.4)"/></svg></span>`;
}

/** The rarity in a table or a fact: its glyph in its ink, then its name. */
function rarityName(rarity: string): string {
  const m = RARITY_MARK[rarity];
  return m === undefined ? esc(cap(rarity)) : `<span class="rarity-glyph" data-rarity="${rarity}" title="${esc(m.title)}" aria-hidden="true">${m.glyph}</span> ${esc(cap(rarity))}`;
}

function cardFace(model: Model, from: string, c: CardFacts, upgraded: boolean): string {
  const text = upgraded ? c.upgraded : c.text;
  if (text === null) return "";
  const cost = upgraded ? c.upgradedCost : c.cost;
  return `<figure class="card${upgraded ? " card-up" : ""}" data-rarity="${esc(c.def.rarity)}">${rarityCorner(c.def.rarity)}
<div class="card-head"><span class="card-cost" title="Energy cost">${cost === null ? "–" : cost}</span><span class="card-name">${esc(c.def.name)}${upgraded ? "+" : ""}</span></div>
<div class="card-type">${esc(c.typeName)}</div>
<p class="card-text">${rich(text, ro(model, from))}</p>
<div class="card-syms">${symbolTags(c.symbols)}</div>
<figcaption>${upgraded ? "Upgraded" : "Card"}</figcaption>
</figure>`;
}

function cardPage(model: Model, c: CardFacts): string {
  const from = cardPath(c);
  const d = c.def;
  const facts = [
    ["Type", esc(c.typeName)],
    ["Cost", c.cost === null ? "cannot be played" : c.upgradedCost !== c.cost ? `${c.cost} (upgraded ${c.upgradedCost})` : String(c.cost)],
    ["Rarity", `${rarityName(d.rarity)} <span class="muted small">(${a(from, "glossary.html#rarity", "the marks")})</span>`],
    ...(d.type === "junk" ? [] : [["Archetype", esc(cap(d.archetype))]]),
    ["Symbols", symbolTags(c.symbols)],
  ];
  const termDefs = c.terms
    .map((t) => {
      const def = model.book.rules.find((r) => r.n === t.definedBy[0]);
      return def === undefined ? "" : `<dt>${a(from, termPath(t), esc(t.name))}</dt><dd>${rich(def.text, ro(model, from, t.slug))} <span class="muted small">(rule ${a(from, rulePath(model.book, def.n), String(def.n), "rule-ref")})</span></dd>`;
    })
    .join("");
  const views = model.examples.filter((v) => v.cards.has(d.id));
  const body = `<div class="card-pair">${cardFace(model, from, c, false)}${cardFace(model, from, c, true)}</div>
<dl class="facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
${termDefs === "" ? "" : `<h2>Terms on this card</h2><dl class="term-defs">${termDefs}</dl>`}
<h2>Worked examples with this card</h2>
${exampleCards(model, from, views)}`;
  return page({ path: from, title: d.name, kind: `${c.typeName} card`, crumbs: [["index.html", "Wiki"], ["cards/index.html", "Cards"]], body });
}

function cardsIndex(model: Model): string {
  const from = "cards/index.html";
  const sorted = [...model.cards].sort((x, y) => RARITY_ORDER.indexOf(x.def.rarity) - RARITY_ORDER.indexOf(y.def.rarity) || x.def.name.localeCompare(y.def.name));
  const rows = sorted.map((c) => [
    [a(from, cardPath(c), esc(c.def.name)), c.def.name] as const,
    esc(c.typeName),
    [c.cost === null ? "–" : String(c.cost), c.cost ?? 99] as const,
    [rarityName(c.def.rarity), RARITY_ORDER.indexOf(c.def.rarity)] as const,
    c.def.type === "junk" ? "" : esc(cap(c.def.archetype)),
    [symbolTags(c.symbols), c.symbols.join(" ")] as const,
    rich(c.text, ro(model, from)),
    c.upgraded === null ? '<span class="muted">no upgrade</span>' : rich(c.upgraded, ro(model, from)),
  ]);
  const body = `${table("cards", ["Card", "Type", "Cost", "Rarity", "Archetype", "Symbols", "Text", "Upgraded"], rows, { filter: "name, text or symbol", wide: true })}
<p class="muted small">Cards are the same on Regular and Hard. Click a column heading to sort.</p>`;
  return page({ path: from, title: "Cards", crumbs: [["index.html", "Wiki"]], body, lede: `${model.cards.length} cards, each with its upgrade printed in full.` });
}

// ---------------------------------------------------------------------------
// Relics

function relicPage(model: Model, r: RelicFacts): string {
  const from = relicPath(r);
  const views = model.examples.filter((v) => v.relics.has(r.def.id));
  const body = `<figure class="card relic"><div class="card-head"><span class="card-name">${esc(r.def.name)}</span></div><div class="card-type">${esc(cap(r.def.rarity))} relic</div><p class="card-text">${rich(r.text, ro(model, from))}</p></figure>
${termLinks(from, r.terms)}
<h2>Worked examples with this relic</h2>
${exampleCards(model, from, views)}`;
  return page({ path: from, title: r.def.name, kind: `${cap(r.def.rarity)} relic`, crumbs: [["index.html", "Wiki"], ["relics/index.html", "Relics"]], body });
}

function relicsIndex(model: Model): string {
  const from = "relics/index.html";
  const sorted = [...model.relics].sort((x, y) => RARITY_ORDER.indexOf(x.def.rarity) - RARITY_ORDER.indexOf(y.def.rarity) || x.def.name.localeCompare(y.def.name));
  const rows = sorted.map((r) => [
    [a(from, relicPath(r), esc(r.def.name)), r.def.name] as const,
    [esc(cap(r.def.rarity)), RARITY_ORDER.indexOf(r.def.rarity)] as const,
    rich(r.text, ro(model, from)),
  ]);
  return page({
    path: from,
    title: "Relics",
    crumbs: [["index.html", "Wiki"]],
    lede: `${model.relics.length} relics. Relics are the same on Regular and Hard.`,
    body: table("relics", ["Relic", "Rarity", "Text"], rows, { filter: "name or text" }),
  });
}

// ---------------------------------------------------------------------------
// Enemies

function hardText(e: EnemyFacts): string {
  if (e.hpHard.length === 1) return String(e.hpHard[0]!.hp);
  return e.hpHard.map((h) => `${h.hp} (${h.tiers.map((t) => (t === "normal" ? "normal cases" : `${t} cases`)).join(", ")})`).join("; ");
}

function sentencesHtml(sentences: readonly Sentence[]): string {
  return sentences.map((s) => `<p class="behaviour">${partsHtml(s)}</p>`).join("");
}

function behaviourHtml(e: EnemyFacts): string {
  return sentencesHtml(e.behaviour.sentences);
}

function claimLine(pattern: PatternDef, results: readonly ClaimResult[] | undefined, seeds: number): string {
  if (results === undefined || results.length === 0) return "";
  const held = results.filter((r) => r.ok).length;
  const name = (id: string) => pattern.actions.find((x) => x.id === id)?.name ?? id;
  // A first pick stated apart (R37) is measured apart.
  const shares = (first: boolean) => results.flatMap((r) => (r.claim.kind === "odds" && (r.claim.through === r.claim.from) === first ? [`${esc(name(r.claim.action))} ${r.measured?.toFixed(0)}%`] : []));
  const [first, later] = [shares(true), shares(false)];
  const oddsText = later.length === 0 ? "" : first.length === 0 ? ` Simulated shares: ${later.join(", ")}.` : ` Simulated shares: first pick ${first.join(", ")}; after that ${later.join(", ")}.`;
  return `<p class="verified ${held === results.length ? "ok" : "bad"}"><span class="stamp">${held === results.length ? "Checked" : "Failing"}</span> ${held} of ${results.length} statements above held over ${seeds} seeds of simulated fights.${oddsText}</p>`;
}

/**
 * Who stands beside the enemy when its cases start, so a sentence like the
 * Ragman's "always opens with Open the Ledger: 1 Debtor arrives" is read with
 * the Debtor already there. Each distinct set of companions, with how many of
 * the enemy's cases start with it; slots that need a flag are left out.
 */
function startsBeside(model: Model, from: string, e: EnemyFacts): string {
  const sets = new Map<string, number>();
  let cases = 0;
  for (const c of Object.values(model.game.content.cases)) {
    if (!c.enemies.some((s) => s.enemy === e.def.id && s.ifFlag === undefined)) continue;
    cases += 1;
    let own = false;
    const others: string[] = [];
    for (const s of c.enemies) {
      if (s.ifFlag !== undefined) continue;
      if (s.enemy === e.def.id && !own) {
        own = true;
        continue;
      }
      const other = model.enemies.find((x) => x.def.id === s.enemy);
      if (other !== undefined) others.push(other.spoiler ? "an Act 3 enemy" : a(from, enemyPath(other), esc(other.def.name)));
    }
    const key = others.length === 0 ? "nobody" : others.join(", ");
    sets.set(key, (sets.get(key) ?? 0) + 1);
  }
  if (cases === 0) return "";
  const parts = [...sets].map(([who, n]) => `${who} (${n === cases ? (cases === 1 ? "its one case" : `all ${cases} of its cases`) : `${n} of ${cases} cases`})`);
  return `<dt>Starts beside</dt><dd>${parts.join("; ")}</dd>`;
}

function enemyPage(model: Model, e: EnemyFacts, claims: ClaimResults | null, seeds: number): string {
  const from = enemyPath(e);
  const d = e.def;
  const views = model.examples.filter((v) => [...v.cases].some((id) => {
    const c = model.game.content.cases[id];
    return c !== undefined && caseSlots(c).some((s) => s.enemy === d.id);
  }));
  const inner = `<dl class="facts">
<dt>Act</dt><dd>${d.acts.map((n) => a(from, actPath(n), `Act ${n}`)).join(", ")}</dd>
<dt>Role</dt><dd>${esc(cap(d.role))}</dd>
<dt>HP, Regular</dt><dd>${e.hpRegular}</dd>
<dt>HP, Hard</dt><dd>${esc(hardText(e))}</dd>
${startsBeside(model, from, e)}
${metIn(model, from, e)}
</dl>
<h2>What it does</h2>
${behaviourHtml(e)}
${claimLine(d.pattern, claims?.enemies.get(d.id), seeds)}
<h2>Intents</h2>
<p class="muted small">The numbers as printed. In a fight, rule ${a(from, rulePath(model.book, 47), "47", "rule-ref")} applies: ${quote(model, from, 47)}</p>
<ul class="intents">${e.intents.map((i) => `<li><span class="intent">${rich(i.text, ro(model, from))}</span></li>`).join("")}</ul>
${termLinks(from, e.terms)}
<h2>Worked examples with this enemy</h2>
${exampleCards(model, from, views)}`;
  return page({
    path: from,
    title: e.spoiler ? "Act 3 enemy" : d.name,
    kind: e.spoiler ? "Enemy" : `Enemy · Act ${d.acts.join(", ")}`,
    crumbs: [["index.html", "Wiki"], ["enemies/index.html", "Enemies"]],
    body: e.spoiler ? spoiler("This enemy is met in Act 3.", `<h2 class="spoiler-name">${esc(d.name)}</h2>${inner}`) : inner,
  });
}

function enemyRows(model: Model, from: string, list: readonly EnemyFacts[]) {
  return list.map((e) => [
    [a(from, enemyPath(e), esc(e.def.name)), e.def.name] as const,
    [e.def.acts.join(", "), Math.min(...e.def.acts)] as const,
    esc(cap(e.def.role)),
    [String(e.hpRegular), e.hpRegular] as const,
    [esc(hardText(e)), e.hpHard[e.hpHard.length - 1]?.hp ?? e.hpRegular] as const,
    `<ul class="intents compact">${e.intents.map((i) => `<li><span class="intent">${esc(i.text)}</span></li>`).join("")}</ul>`,
  ]);
}

function enemyActs(model: Model): number[] {
  const acts = new Set<number>(model.acts);
  for (const e of model.enemies) for (const n of e.def.acts) acts.add(n);
  return [...acts].sort((x, y) => x - y);
}

function enemiesIndex(model: Model): string {
  const from = "enemies/index.html";
  const open = model.enemies.filter((e) => !e.spoiler).sort((x, y) => Math.min(...x.def.acts) - Math.min(...y.def.acts) || x.def.name.localeCompare(y.def.name));
  const hidden = model.enemies.filter((e) => e.spoiler).sort((x, y) => x.def.name.localeCompare(y.def.name));
  const head = ["Enemy", "Act", "Role", "HP Regular", "HP Hard", "Intents"];
  const rosters = enemyActs(model).map((n) => a(from, actPath(n), `Act ${n} roster`, "chip")).join(" ");
  const body = `<p class="terms">${rosters}</p>
${table("enemies", head, enemyRows(model, from, open), { filter: "name, role or intent", wide: true })}
${hidden.length === 0 ? "" : spoiler(`${hidden.length} ${hidden.length === 1 ? "enemy" : "enemies"} met only in Act 3.`, table("enemies-act3", head, enemyRows(model, from, hidden), { wide: true }))}
<p class="muted small">HP on Hard is the engine's number for each kind of case the enemy is met in. Rule ${a(from, rulePath(model.book, 137), "137", "rule-ref")}: ${quote(model, from, 137)}</p>`;
  return page({ path: from, title: "Enemies", crumbs: [["index.html", "Wiki"]], body, lede: `${model.enemies.length} enemies with their numbers on Regular and Hard.` });
}

function actRoster(model: Model, act: number): string {
  const from = actPath(act);
  const list = model.enemies.filter((e) => e.def.acts.includes(act as 1 | 2 | 3)).sort((x, y) => x.def.name.localeCompare(y.def.name));
  const inner =
    list.length === 0
      ? '<p class="muted">No enemies for this act yet.</p>'
      : list
          .map(
            (e) =>
              `<section class="roster-entry"><h2>${a(from, enemyPath(e), esc(e.def.name))} <span class="muted small">${esc(cap(e.def.role))} · HP ${e.hpRegular}, Hard ${esc(hardText(e))}</span></h2>${behaviourHtml(e)}</section>`,
          )
          .join("\n");
  const body = act === 3 ? spoiler("The Act 3 roster.", inner) : inner;
  return page({ path: from, title: `Act ${act} enemies`, crumbs: [["index.html", "Wiki"], ["enemies/index.html", "Enemies"]], body });
}

/** The cases an enemy starts in, behind a spoiler fold: case pages hold what the lead board hides. */
function metIn(model: Model, from: string, e: EnemyFacts): string {
  const cases = model.cases.filter((c) => caseSlots(c.def).some((s) => s.enemy === e.def.id));
  if (cases.length === 0) return "";
  const byAct = new Map<number, CaseFacts[]>();
  for (const c of cases) byAct.set(c.def.act, [...(byAct.get(c.def.act) ?? []), c]);
  const folds = [...byAct].sort((x, y) => x[0] - y[0]).map(([act, list]) => spoiler(`Act ${act} cases it starts in.`, `<p>${list.map((c) => a(from, casePath(c), esc(c.def.name))).join(", ")}</p>`));
  return `<dt>Cases</dt><dd>${folds.join("")}</dd>`;
}

// ---------------------------------------------------------------------------
// Cases and flags (behind spoiler folds by act)

function casePath(c: CaseFacts): string {
  return `cases/${c.slug}.html`;
}

function flagsPath(f?: FlagFacts): string {
  return f === undefined ? "flags.html" : `flags.html#flag-${f.slug}`;
}

/** Flag ids in a sentence, linked to the flags page. */
function flagLinks(model: Model, from: string, text: string): string {
  let out = esc(text);
  for (const f of model.flags) out = out.replace(new RegExp(`\\*?\\b${f.id}\\b\\*?`, "g"), a(from, flagsPath(f), `<em>${esc(f.id)}</em>`));
  return out;
}

function caseBody(model: Model, from: string, c: CaseFacts, claims: ClaimResults | null, seeds: number): string {
  const d = c.def;
  const eco = model.game.content.economy;
  // `data-step` and `on-fill` let checks.ts checkOnFill read each step's on-fill sentence back from the page.
  const steps = c.steps
    .map(
      (s) =>
        `<li data-step="${esc(s.key)}"><strong>${esc(s.name)}</strong>: ${esc(s.text)}${s.onFill === null ? "" : `<br><span class="on-fill">${flagLinks(model, from, s.onFill)}</span>`}${s.startsWith.length === 0 ? "" : `<br><span class="muted small">It ${esc(s.startsWith.join("; it "))}.</span>`}${s.together.length === 0 ? "" : `<br><span class="muted small">Open together with ${esc(s.together.map((t) => `“${t}”`).join(" and "))}, in any order (${a(from, rulePath(model.book, 183), "rule 183", "rule-ref")}).</span>`}</li>`,
    )
    .join("");
  const enemies =
    c.enemies.length === 0
      ? "none"
      : c.enemies
          .map((e) => {
            const f = model.enemies.find((x) => x.def.id === e.enemy);
            const name = f === undefined ? esc(e.name) : a(from, enemyPath(f), esc(e.name));
            return `${name}${e.note === null ? "" : ` <span class="muted small">(${esc(e.note)})</span>`}`;
          })
          .join(", ");
  const scene = c.scene.behaviour;
  const sceneHtml =
    scene === null
      ? '<p class="behaviour">It does nothing.</p>'
      : `${sentencesHtml(scene.sentences)}${claimLine(d.scene.pattern!, claims?.scenes.get(d.id), seeds)}`;
  const facts = `<dl class="facts">
<dt>Act</dt><dd>${d.act}</dd>
<dt>Kind</dt><dd>${esc(tierText(d.tier, d.street))}</dd>
<dt>Hint symbol</dt><dd>${symbolTags([c.hint])} (${a(from, rulePath(model.book, 113), "rule 113", "rule-ref")})</dd>
<dt>Pays</dt><dd>${esc(c.reward)}${d.tier === "boss" ? `, and after an Act 1 or Act 2 boss more besides (${a(from, rulePath(model.book, 101), "rule 101", "rule-ref")})` : ""}; you also heal ${eco.healAfterCase.regular} HP (Hard ${eco.healAfterCase.hard})</dd>
<dt>Starts with</dt><dd>${enemies}</dd>
</dl>`;
  // Rules 176-182: the later waves, each with when it comes in on its own.
  const waves = c.waves.length === 0 ? "" : `<h2>More come in</h2><ul>${c.waves.map((w) => `<li>${flagLinks(model, from, w)}</li>`).join("")}</ul>`;
  return `${facts}
<h2>Steps</h2>
<ol class="steps">${steps}</ol>
${waves}
${c.optional === null ? "" : `<h2>Optional step</h2><p><strong>${esc(c.optional.name)}</strong>: ${esc(c.optional.text)}. When it fills: ${flagLinks(model, from, c.optional.reward)}.</p>`}
${c.rival === null ? "" : `<h2>Rival</h2><p><strong>${esc(c.rival.name)}</strong>: a meter of ${c.rival.meter} boxes, filled by the Advance intents of ${esc(c.rival.advancedBy)}. When it fills: ${flagLinks(model, from, c.rival.result)}.</p>`}
<h2 id="scene">The Scene: ${esc(c.scene.name)}</h2>
${sceneHtml}
${c.onClose === null ? "" : `<h2>When it closes</h2><p>${flagLinks(model, from, c.onClose)}.</p>`}
${c.followUps.length === 0 ? "" : `<p>Closing it brings the follow-up ${c.followUps.length === 1 ? "lead" : "leads"} ${c.followUps.map((t) => `“${esc(t)}”`).join(", ")} (${a(from, rulePath(model.book, 96), "rule 96", "rule-ref")}).</p>`}
<h2>How you reach it</h2>
<ul>${c.reachedBy.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`;
}

function casePage(model: Model, c: CaseFacts, claims: ClaimResults | null, seeds: number): string {
  const from = casePath(c);
  const views = model.examples.filter((v) => v.cases.has(c.def.id));
  const inner = `<h2 class="spoiler-name">${esc(c.def.name)}</h2>${caseBody(model, from, c, claims, seeds)}<h2>Worked examples in this case</h2>${exampleCards(model, from, views)}`;
  return page({
    path: from,
    title: `An Act ${c.def.act} case`,
    kind: tierText(c.def.tier, c.def.street),
    crumbs: [["index.html", "Wiki"], ["cases/index.html", "Cases"]],
    body: spoiler(`This page shows an Act ${c.def.act} case: its steps, enemies, Scene and how you reach it. The game's lead board does not show these.`, inner),
  });
}

function casesIndex(model: Model): string {
  const from = "cases/index.html";
  const acts = [...new Set(model.cases.map((c) => c.def.act))].sort();
  const order = { boss: 3, elite: 2, normal: 1 } as const;
  const folds = acts
    .map((act) => {
      const list = model.cases.filter((c) => c.def.act === act).sort((x, y) => Number(x.def.street) - Number(y.def.street) || order[x.def.tier] - order[y.def.tier] || x.def.name.localeCompare(y.def.name));
      const rows = list.map((c) => [
        [a(from, casePath(c), esc(c.def.name)), c.def.name] as const,
        esc(tierText(c.def.tier, c.def.street)),
        [String(c.steps.length), c.steps.length] as const,
        esc(c.enemies.map((e) => e.name).join(", ") || "none"),
      ]);
      return spoiler(`Act ${act}: ${list.length} cases.`, table(`cases-act${act}`, ["Case", "Kind", "Steps", "Starts with"], rows));
    })
    .join("\n");
  return page({
    path: from,
    title: "Cases",
    crumbs: [["index.html", "Wiki"]],
    lede: `Every case: its steps, enemies, Scene, rival, reward, and the leads that reach it. The game's lead board shows only a hint (${a(from, rulePath(model.book, 112), "rule 112", "rule-ref")}); this is where to read up. Each act is folded away.`,
    body: `${folds}\n<p class="muted small">See also ${a(from, flagsPath(), "Flags")}: what sets each flag and what it changes.</p>`,
  });
}

function flagsPage(model: Model): string {
  const from = flagsPath();
  const acts = [...new Set(model.flags.flatMap((f) => (f.acts.length === 0 ? [1] : [Math.min(...f.acts)])))].sort();
  const folds = acts
    .map((act) => {
      const list = model.flags.filter((f) => (f.acts.length === 0 ? 1 : Math.min(...f.acts)) === act);
      const items = list
        .map((f) => {
          const set = f.setBy.length === 0 ? "Nothing sets it yet." : `It is set by ${f.setBy.join("; or by ")}.`;
          const changes = f.changes.length === 0 ? "Nothing in the game reads it yet." : `It changes this: ${f.changes.join("; ")}.`;
          return `<dt id="flag-${esc(f.slug)}"><em>${esc(f.id)}</em></dt><dd><p>${esc(f.meaning)}</p><p>${esc(set)} ${esc(changes)}</p></dd>`;
        })
        .join("");
      return spoiler(`Flags of Act ${act}: what sets each one and what it changes.`, `<dl class="glossary">${items}</dl>`);
    })
    .join("\n");
  return page({
    path: from,
    title: "Flags",
    crumbs: [["index.html", "Wiki"]],
    lede: `${a(from, rulePath(model.book, 103), "Rule 103", "rule-ref")}: ${quote(model, from, 103)}`,
    body: `${folds}\n<p class="muted small">See also ${a(from, "cases/index.html", "Cases")}.</p>`,
  });
}

function manualPage(model: Model, manual: Manual): string {
  const from = "manual.html";
  const toc = `<ol class="toc">${manual.sections.map((s) => `<li><a href="#${esc(s.id)}">${esc(s.title)}</a></li>`).join("")}</ol>`;
  const body = manual.sections
    .map((s) => {
      const blocks = s.blocks
        .map((b) => {
          switch (b.kind) {
            case "p":
              return `<p>${rich(b.text, ro(model, from))}</p>`;
            case "h3":
              return `<h3>${esc(b.text)}</h3>`;
            case "rules":
              return ruleList(model, from, b.rules.map((r) => r.n), undefined, s.id === "order-of-play" ? "order-" : "");
            case "terms":
              return `<dl class="facts">${b.items.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${rich(d, ro(model, from))}</dd>`).join("")}</dl>`;
            case "table":
              return table(`manual-${s.id}-${b.head.length}-${b.rows.length}`, b.head, b.rows.map((row) => row.map((cell, i) => (i === 0 ? esc(cell) : rich(cell, ro(model, from))))), { wide: b.head.length > 4 });
          }
        })
        .join("\n");
      return `<section class="manual-section" id="${esc(s.id)}"><h2>${esc(s.title)}</h2>${blocks}</section>`;
    })
    .join("\n");
  return page({
    path: from,
    title: "The manual",
    crumbs: [["index.html", "Wiki"]],
    lede: `${esc(manual.lede)} Also as one Markdown file: ${a(from, "manual.md", "manual.md")}.`,
    body: `${toc}\n${body}`,
  });
}

// ---------------------------------------------------------------------------
// Statuses and keywords

function termPage(model: Model, t: Term): string {
  const from = termPath(t);
  const cards = model.cards.filter((c) => c.terms.includes(t));
  const relics = model.relics.filter((r) => r.terms.includes(t));
  const enemies = model.enemies.filter((e) => e.terms.includes(t) && !e.spoiler);
  const used = (label: string, items: string[]) => (items.length === 0 ? "" : `<h3>${label}</h3><p class="chips">${items.join(" ")}</p>`);
  // Examples of the rule that defines the term: an example of a rule that only mentions it (Pocket in rule 21's order) need not show it.
  const rules = t.definedBy;
  const body = `<h2>Definition</h2>
${ruleList(model, from, t.definedBy, t.slug)}
${t.usedBy.length === 0 ? "" : `<h2>Rules that use it</h2>${ruleList(model, from, t.usedBy, t.slug)}`}
<h2>Worked examples</h2>
${exampleCards(model, from, examplesForRules(model, rules))}
${cards.length + relics.length + enemies.length === 0 ? "" : "<h2>Where it appears</h2>"}
${used("Cards", cards.map((c) => a(from, cardPath(c), esc(c.def.name), "chip")))}
${used("Relics", relics.map((r) => a(from, relicPath(r), esc(r.def.name), "chip")))}
${used("Enemies", enemies.map((e) => a(from, enemyPath(e), esc(e.def.name), "chip")))}`;
  const parent: readonly [string, string] = t.kind === "status" ? ["statuses/index.html", "Statuses"] : ["keywords/index.html", "Keywords"];
  return page({ path: from, title: t.name, kind: t.kind === "status" ? "Status" : "Keyword", crumbs: [["index.html", "Wiki"], parent], body });
}

function firstRule(model: Model, t: Term): Rule | undefined {
  return model.book.rules.find((r) => r.n === t.definedBy[0]);
}

function statusesIndex(model: Model): string {
  const from = "statuses/index.html";
  const statuses = model.terms.filter((t) => t.kind === "status");
  const rows = statuses.map((t) => {
    const def = firstRule(model, t);
    const notes = t.usedBy
      .map((n) => model.book.rules.find((r) => r.n === n))
      .filter((r): r is Rule => r !== undefined && (r.order || /turn|drop|lose|until|end/.test(r.text)))
      .map((r) => `<li>${rich(r.text, ro(model, from, t.slug))} <span class="muted small">(${a(from, rulePath(model.book, r.n), `rule ${r.n}`, "rule-ref")})</span></li>`)
      .join("");
    return [[a(from, termPath(t), esc(t.name)), t.name] as const, def === undefined ? "" : rich(def.text, ro(model, from, t.slug)), notes === "" ? "" : `<ul class="notes">${notes}</ul>`];
  });
  const rule78 = model.book.rules.find((r) => r.n === 78);
  return page({
    path: from,
    title: "Statuses",
    crumbs: [["index.html", "Wiki"]],
    lede: rule78 === undefined ? undefined : rich(rule78.text, ro(model, from)),
    body: `${table("statuses", ["Status", "What it does", "Timing and order"], rows)}
<p class="muted small">See also ${a(from, "keywords/block.html", "Block")} and ${a(from, "keywords/drink.html", "Drink")}.</p>`,
  });
}

function keywordsIndex(model: Model): string {
  const from = "keywords/index.html";
  const rows = model.terms
    .filter((t) => t.kind === "keyword")
    .map((t) => {
      const def = firstRule(model, t);
      const sec = def === undefined ? "" : model.book.sections.find((s) => s.id === def.section);
      return [
        [a(from, termPath(t), esc(t.name)), t.name] as const,
        def === undefined ? "" : rich(def.text, ro(model, from, t.slug)),
        sec === undefined || sec === "" ? "" : [a(from, sectionPath(model.book, sec.id), esc(sec.title)), sec.id] as const,
      ];
    });
  return page({ path: from, title: "Keywords", crumbs: [["index.html", "Wiki"]], lede: "Every term the rules set in bold, with the rule that defines it.", body: table("keywords", ["Keyword", "Definition", "Mechanic"], rows, { filter: "keyword or text" }) });
}

// ---------------------------------------------------------------------------
// Mechanics, order of play, glossary

function mechanicPage(model: Model, sectionId: string): string {
  const s = model.book.sections.find((x) => x.id === sectionId)!;
  const from = sectionPath(model.book, s.id);
  const covered = s.rules.filter((n) => model.covers.has(n)).length;
  const defined = model.terms.filter((t) => t.definedBy.some((n) => s.rules.includes(n)));
  const i = model.book.sections.indexOf(s);
  const prev = model.book.sections[i - 1];
  const next = model.book.sections[i + 1];
  const body = `${defined.length === 0 ? "" : termLinks(from, defined)}
${ruleList(model, from, s.rules)}
<p class="muted small">${covered} of ${s.rules.length} rules here have a worked example.</p>
<h2>Worked examples</h2>
${exampleCards(model, from, examplesForRules(model, s.rules))}
<nav class="pager">${prev === undefined ? "<span></span>" : a(from, sectionPath(model.book, prev.id), `← ${esc(prev.title)}`)}${next === undefined ? "<span></span>" : a(from, sectionPath(model.book, next.id), `${esc(next.title)} →`)}</nav>`;
  const lede = s.rules.includes(DRUNK_RULE) ? drunkInWords(model) : undefined;
  return page({ path: from, title: s.title, kind: `Mechanic · §${s.id}`, crumbs: [["index.html", "Wiki"], ["mechanics/index.html", "Mechanics"]], body, ...(lede === undefined ? {} : { lede }) });
}

/** Rule 165, which gives Drunk its chances: its section's page states them in plain words. */
const DRUNK_RULE = 165;

/**
 * Drinking in plain words (the owner's third design, BRIEF 5.3, 2026-12-04), worked out from the tuning the game runs
 * on, so it cannot drift from the rules quoted under it.
 */
function drunkInWords(model: Model): string {
  const t = model.game.content.tuning;
  const free = drunkFree(t);
  const rows: string[] = [];
  for (let d = free + 1; d <= t.drunkCap; d++) {
    const c = drunkChances(d, t);
    rows.push(`${d}: ${c.miss / 100}% and ${c.dead / 100}%`);
  }
  return (
    `In plain words: a drink does nothing on the turn you take it. As your next turn starts your Drunk is read, and up to ${free} nothing happens. ` +
    `From ${free + 1}, each Attack card you draw may miss and each card may lose its symbols, on these chances: ${rows.join("; ")}. ` +
    `Then Drunk drops by 1. At ${t.drunkCap} you refuse another drink, and a fight that ends first is never read.`
  );
}

function mechanicsIndex(model: Model): string {
  const from = "mechanics/index.html";
  const items = model.book.sections
    .map((s) => {
      const covered = s.rules.filter((n) => model.covers.has(n)).length;
      return `<li>${a(from, sectionPath(model.book, s.id), `<span class="sec-n">§${esc(s.id)}</span> ${esc(s.title)}`)} <span class="muted small">rules ${s.rules[0]}–${s.rules[s.rules.length - 1]} · ${s.rules.length} rules · ${covered} with examples</span></li>`;
    })
    .join("");
  return page({ path: from, title: "Mechanics", crumbs: [["index.html", "Wiki"]], lede: `The ${model.book.rules.length} numbered rules of the game, quoted exactly, grouped as the rulebook groups them.`, body: `<ol class="toc">${items}</ol>` });
}

function orderPage(model: Model): string {
  const from = "order.html";
  const order = model.book.rules.filter((r) => r.order).map((r) => r.n);
  return page({
    path: from,
    title: "Order of play",
    crumbs: [["index.html", "Wiki"]],
    lede: "The timing rules: what always happens first, and in what order. Each is quoted from the rules.",
    body: ruleList(model, from, order),
  });
}

function glossaryPage(model: Model): string {
  const from = "glossary.html";
  const items = model.terms
    .map((t) => {
      const def = firstRule(model, t);
      return `<dt id="${esc(t.slug)}">${a(from, termPath(t), esc(t.name))}</dt><dd>${def === undefined ? "" : rich(def.text, ro(model, from, t.slug))} <span class="muted small">(${a(from, rulePath(model.book, def?.n ?? 1), `rule ${def?.n ?? ""}`, "rule-ref")})</span></dd>`;
    })
    .join("\n");
  // The legend of the rarity marks every card face prints (the owner, 2026-12-06, BRIEF 5.14: "card rarity should have a
  // visual indication").
  const rarity = `<h2 id="rarity">Rarity</h2>
<p>Every card face shows its rarity in its top right corner and its frame. A card reward offers commons, uncommons and rares (${a(from, rulePath(model.book, 123), "rule 123", "rule-ref")}); a boss offers only rares (${a(from, rulePath(model.book, 101), "rule 101", "rule-ref")}).</p>
<dl class="glossary rarity-legend">
<dt><span class="rarity-sample" data-rarity="common"></span>Common, starter, Junk</dt><dd>No corner; the card's own frame.</dd>
<dt><span class="rarity-sample" data-rarity="uncommon">${rarityCorner("uncommon")}</span>Uncommon</dt><dd>A small pale blue corner with a diamond, and a blue frame.</dd>
<dt><span class="rarity-sample" data-rarity="rare">${rarityCorner("rare")}</span>Rare</dt><dd>A large gold corner with a star, and a gold frame. Offered seldom.</dd>
</dl>`;
  return page({ path: from, title: "Glossary", crumbs: [["index.html", "Wiki"]], lede: "Every bolded term of the rules, A to Z, and the marks on a card.", body: `<dl class="glossary">${items}</dl>\n${rarity}` });
}

// ---------------------------------------------------------------------------
// Examples

function examplePage(model: Model, v: ExampleView): string {
  const from = examplePath(v);
  const act = v.act;
  const steps = v.steps
    .map((s) => {
      if (s.kind === "act") {
        return `<li class="ex-act"><p class="ex-action">${esc(s.text)}</p>${s.narration.length === 0 ? "" : `<ul class="narration">${s.narration.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`}</li>`;
      }
      const label = s.when === "now" ? "Check" : "Check, after the enemy turn";
      const failed = s.failed.length === 0 ? "" : `<ul class="ex-failed">${s.failed.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`;
      return `<li class="ex-check${s.failed.length === 0 ? "" : " failed"}"><span class="ex-label">${label}</span> ${s.sentences.map(esc).join(" ")}${failed}</li>`;
    })
    .join("\n");
  const inner = `<p class="verified ${v.ok ? "ok" : "bad"}"><span class="stamp">${v.ok ? "Passes" : "Fails"}</span> This example ran through the engine when the site was built${v.ok ? ", and every check held." : "; a check failed."}</p>
<p>Teaches rules ${v.example.teaches.map((n) => a(from, rulePath(model.book, n), String(n), "rule-ref")).join(", ")}.</p>
<h2>Setup</h2>
<p><strong>${esc(v.where)}</strong></p>
<ul class="setup">${v.setup.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
<h2>Play</h2>
<ol class="script">${steps}</ol>
<h2>Result</h2>
<p class="caption">${v.caption.map(esc).join(" ")}</p>`;
  return page({
    path: from,
    title: act === 3 ? "Act 3 example" : v.example.title,
    kind: "Worked example",
    crumbs: [["index.html", "Wiki"], ["examples/index.html", "Examples"]],
    body: act === 3 ? spoiler("This example plays an Act 3 case.", `<h2>${esc(v.example.title)}</h2>${inner}`) : inner,
  });
}

function examplesIndex(model: Model): string {
  const from = "examples/index.html";
  const rows = model.examples.map((v) => {
    const act = v.act;
    return [
      [a(from, examplePath(v), esc(act === 3 ? "Act 3 example" : v.example.title)), v.example.title] as const,
      [v.example.teaches.map((n) => a(from, rulePath(model.book, n), String(n), "rule-ref")).join(", "), v.example.teaches.length] as const,
      v.ok ? '<span class="badge badge-pass">Passes</span>' : '<span class="badge badge-fail">Fails</span>',
    ];
  });
  return page({
    path: from,
    title: "Worked examples",
    crumbs: [["index.html", "Wiki"]],
    lede: "Each example is a fight with every random result stated, played through the engine on every build. The words under it are written from the checks it passed.",
    body: table("examples", ["Example", "Rules it teaches", "Status"], rows),
  });
}

// ---------------------------------------------------------------------------
// Checks report and home

export function checksPage(model: Model, checks: readonly CheckResult[]): string {
  const from = "checks.html";
  const rows = checks
    .map(
      (c) =>
        `<section class="check ${c.ok ? "ok" : "bad"}" id="check-${esc(c.id)}"><h2><span class="stamp">${c.ok ? "Holds" : "Fails"}</span> ${esc(c.title)}</h2><p>${esc(c.summary)}</p>${c.details.length === 0 ? "" : `<ul class="small">${c.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>`}</section>`,
    )
    .join("\n");
  const uncovered = model.book.rules.filter((r) => !model.covers.has(r.n) && !model.noExample.has(r.n));
  const exempt = model.book.rules.filter((r) => !model.covers.has(r.n) && model.noExample.has(r.n));
  const KIND = { definition: "A definition", authoring: "A rule for writing content", content: "Needs content that does not exist yet", property: "Holds over every play together", retired: "Retired" } as const;
  const exemptRows = exempt.map((r) => {
    const why = model.noExample.get(r.n)!;
    return [[a(from, rulePath(model.book, r.n), `Rule ${r.n}`, "rule-ref"), r.n] as const, rich(r.text, ro(model, from)), `<strong>${esc(KIND[why.kind])}.</strong> ${esc(why.why)}`];
  });
  const covered = model.book.rules.filter((r) => model.covers.has(r.n)).length;
  const cov = `<h2 id="coverage">Rules without a worked example</h2>
<p class="muted small">${covered} of ${model.book.rules.length} rules have a worked example; ${exempt.length} cannot have one, each for the reason given; ${uncovered.length} have neither.</p>
${exempt.length === 0 ? "" : `<h3 id="no-example">Rules that cannot have an example</h3>${table("no-example", ["Rule", "Text", "Why there is no example"], exemptRows)}`}
${uncovered.length === 0 ? "" : `<h3 id="uncovered">Rules still waiting for an example</h3>${ruleList(model, from, uncovered.map((r) => r.n))}`}`;
  return page({
    path: from,
    title: "How this wiki is checked",
    crumbs: [["index.html", "Wiki"]],
    lede: "The build fails if any of these fails, so what this wiki says is what the game does.",
    body: `${rows}\n${cov}`,
  });
}

/**
 * What a run's record holds, as the game's Settings says it (packages/client run/Settings.tsx RECORD_NOTE). 2026-12-06,
 * the owner (BRIEF 5.13): "Are you tracking analytics for the game, tracking to see what players do?" The player is told
 * what is recorded and can turn it off; the wiki says the same.
 */
export const RECORDING = "Each run's play is recorded to improve the game: the cards, the choices, the times. An anonymous id, no personal data. Settings' RECORD RUNS turns it off; off, nothing is sent.";

function home(model: Model, coverage: { covered: number; total: number }): string {
  const from = "index.html";
  const tiles: [string, string, string][] = [
    ["manual.html", "The manual", "Read this first: how to play and every rule, card, relic and Act 1 enemy"],
    ["cards/index.html", "Cards", `${model.cards.length} cards and their upgrades`],
    ["relics/index.html", "Relics", `${model.relics.length} relics`],
    ["enemies/index.html", "Enemies", `${model.enemies.length} enemies, what they do, their HP on Regular and Hard`],
    ["statuses/index.html", "Statuses", "Grit, Exposed, Shaken, Bleeding"],
    ["keywords/index.html", "Keywords", `${model.terms.filter((t) => t.kind === "keyword").length} bolded terms of the rules`],
    ["mechanics/index.html", "Mechanics", `${model.book.sections.length} sections, ${model.book.rules.length} numbered rules`],
    ["order.html", "Order of play", `${model.book.rules.filter((r) => r.order).length} timing rules: what happens first`],
    ["glossary.html", "Glossary", "Every term, A to Z"],
    ["examples/index.html", "Worked examples", `${model.examples.length} examples played through the engine`],
    ["cases/index.html", "Cases", `${model.cases.length} cases, folded away by act`],
    ["flags.html", "Flags", `${model.flags.length} flags: what sets each and what it changes`],
  ];
  const body = `<div class="tiles">${tiles.map(([to, title, sub]) => `<a class="tile" href="${esc(to)}"><span class="tile-title">${esc(title)}</span><span class="tile-sub">${esc(sub)}</span></a>`).join("")}</div>
<section class="home-note">
<h2>Reading this wiki</h2>
<p>Rules marked <span class="badge badge-order">Order</span> fix what happens first. Enemy and case pages say exactly what is fixed, and give random choices as rough odds. Case pages, flags and Act 3 are folded away behind <span class="stamp">Spoiler</span> marks.</p>
<p>${a(from, "checks.html", "How this wiki is checked")}: ${coverage.covered} of ${coverage.total} rules have a worked example that the build plays through the engine.</p>
</section>
<section class="home-note">
<h2>Recording</h2>
<p>${esc(RECORDING)}</p>
</section>`;
  return page({ path: from, title: "The wiki", crumbs: [], body, lede: "Cards, relics, enemies and the exact rules of the detective game." });
}

// ---------------------------------------------------------------------------

export function buildPages(model: Model, claims: ClaimResults | null, seeds: number, manual: Manual): Pages {
  const files = new Map<string, string>();
  const search: SearchEntry[] = [];
  const add = (path: string, html: string) => {
    if (files.has(path)) throw new Error(`two pages at ${path}`);
    files.set(path, html);
  };
  const cov = { covered: model.book.rules.filter((r) => model.covers.has(r.n)).length, total: model.book.rules.length };
  add("index.html", home(model, cov));
  add("manual.html", manualPage(model, manual));
  search.push({ t: "The manual", k: "Manual", u: "manual.html", x: manual.lede, m: manual.sections.map((x) => x.title).join(" ") });
  add("cases/index.html", casesIndex(model));
  for (const c of model.cases) add(casePath(c), casePage(model, c, claims, seeds));
  add(flagsPath(), flagsPage(model));
  add("cards/index.html", cardsIndex(model));
  for (const c of model.cards) {
    add(cardPath(c), cardPage(model, c));
    search.push({ t: c.def.name, k: `${c.typeName} card`, u: cardPath(c), x: c.text, m: `${c.upgraded ?? ""} ${c.symbols.join(" ")} ${c.def.rarity} ${c.def.type === "junk" ? "" : c.def.archetype}` });
  }
  add("relics/index.html", relicsIndex(model));
  for (const r of model.relics) {
    add(relicPath(r), relicPage(model, r));
    search.push({ t: r.def.name, k: `${cap(r.def.rarity)} relic`, u: relicPath(r), x: r.text });
  }
  add("enemies/index.html", enemiesIndex(model));
  for (const e of model.enemies) {
    add(enemyPath(e), enemyPage(model, e, claims, seeds));
    if (!e.spoiler) search.push({ t: e.def.name, k: `Enemy · Act ${e.def.acts.join(", ")}`, u: enemyPath(e), x: e.behaviour.sentences.map(plainSentence).join(" "), m: `${e.def.role} ${e.intents.map((i) => i.text).join(" ")}` });
  }
  for (const n of enemyActs(model)) add(actPath(n), actRoster(model, n));
  add("statuses/index.html", statusesIndex(model));
  add("keywords/index.html", keywordsIndex(model));
  for (const t of model.terms) {
    add(termPath(t), termPage(model, t));
    search.push({ t: t.name, k: t.kind === "status" ? "Status" : "Keyword", u: termPath(t), x: plain(firstRule(model, t)?.text ?? "") });
  }
  add("mechanics/index.html", mechanicsIndex(model));
  for (const s of model.book.sections) {
    add(sectionPath(model.book, s.id), mechanicPage(model, s.id));
    search.push({ t: s.title, k: `Mechanic · §${s.id}`, u: sectionPath(model.book, s.id), x: "" });
  }
  for (const r of model.book.rules) search.push({ t: `Rule ${r.n}`, k: r.order ? "Rule · order" : "Rule", u: rulePath(model.book, r.n), x: plain(r.text) });
  add("order.html", orderPage(model));
  add("glossary.html", glossaryPage(model));
  add("examples/index.html", examplesIndex(model));
  for (const v of model.examples) {
    add(examplePath(v), examplePage(model, v));
    if (v.act !== 3) search.push({ t: v.example.title, k: "Worked example", u: examplePath(v), x: v.caption.join(" ") });
  }
  return { files, search };
}
