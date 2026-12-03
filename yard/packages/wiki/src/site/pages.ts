// Every page of the wiki, as [path, html]. Rules text is quoted from the rules
// data; card, relic and intent text is the engine's; enemy behaviour comes
// from behaviour.ts; example captions from the examples' checks. Headings,
// labels and navigation are the only words written here.

import type { EnemyId } from "@yard/core";
import type { Part } from "../behaviour.ts";
import { plainSentence } from "../behaviour.ts";
import type { CheckResult } from "../checks.ts";
import type { ExampleView } from "../examples.ts";
import type { CardFacts, EnemyFacts, Model, RelicFacts } from "../model.ts";
import { RARITY_ORDER } from "../model.ts";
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

function ruleBlock(model: Model, from: string, r: Rule, self?: string): string {
  const covered = model.covers.get(r.n) ?? [];
  const order = r.order ? '<span class="badge badge-order" title="A timing rule: it fixes what happens first">Order</span>' : "";
  const ex =
    covered.length === 0
      ? '<span class="badge badge-none" title="No worked example covers this rule yet">No example yet</span>'
      : covered
          .map((id) => {
            const v = model.examples.find((e) => e.example.id === id);
            return v === undefined ? "" : a(from, examplePath(v), `Example: ${esc(v.example.title)}`, "badge badge-example");
          })
          .join(" ");
  return `<li class="rule${r.order ? " rule-order" : ""}" id="rule-${r.n}"><span class="rule-n">${r.n}</span><div class="rule-body"><p>${rich(r.text, ro(model, from, self))}</p><p class="rule-meta">${order} ${a(from, rulePath(model.book, r.n), `§${esc(r.section)}`, "rule-sec")} ${ex}</p></div></li>`;
}

function ruleList(model: Model, from: string, ns: readonly number[], self?: string): string {
  const rules = ns.map((n) => model.book.rules.find((r) => r.n === n)).filter((r): r is Rule => r !== undefined);
  return `<ol class="rules">${rules.map((r) => ruleBlock(model, from, r, self)).join("\n")}</ol>`;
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

function cardFace(model: Model, from: string, c: CardFacts, upgraded: boolean): string {
  const text = upgraded ? c.upgraded : c.text;
  if (text === null) return "";
  const cost = upgraded ? c.upgradedCost : c.cost;
  return `<figure class="card${upgraded ? " card-up" : ""}">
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
    ["Rarity", esc(cap(d.rarity))],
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
    [esc(cap(c.def.rarity)), RARITY_ORDER.indexOf(c.def.rarity)] as const,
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

function behaviourHtml(e: EnemyFacts): string {
  return e.behaviour.sentences.map((s) => `<p class="behaviour">${partsHtml(s)}</p>`).join("");
}

function claimLine(e: EnemyFacts, results: readonly ClaimResult[] | undefined, seeds: number): string {
  if (results === undefined || results.length === 0) return "";
  const held = results.filter((r) => r.ok).length;
  const name = (id: string) => e.def.pattern.actions.find((x) => x.id === id)?.name ?? id;
  const odds = results.flatMap((r) => (r.claim.kind === "odds" ? [`${esc(name(r.claim.action))} ${r.measured?.toFixed(0)}%`] : []));
  const oddsText = odds.length === 0 ? "" : ` Simulated shares: ${odds.join(", ")}.`;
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

function enemyPage(model: Model, e: EnemyFacts, claims: ReadonlyMap<EnemyId, readonly ClaimResult[]> | null, seeds: number): string {
  const from = enemyPath(e);
  const d = e.def;
  const views = model.examples.filter((v) => {
    const c = model.game.content.cases[v.example.setup.case];
    return c !== undefined && c.enemies.some((s) => s.enemy === d.id);
  });
  const inner = `<dl class="facts">
<dt>Act</dt><dd>${d.acts.map((n) => a(from, actPath(n), `Act ${n}`)).join(", ")}</dd>
<dt>Role</dt><dd>${esc(cap(d.role))}</dd>
<dt>HP, Regular</dt><dd>${e.hpRegular}</dd>
<dt>HP, Hard</dt><dd>${esc(hardText(e))}</dd>
${startsBeside(model, from, e)}
</dl>
<h2>What it does</h2>
${behaviourHtml(e)}
${claimLine(e, claims?.get(d.id), seeds)}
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
  return page({ path: from, title: s.title, kind: `Mechanic · §${s.id}`, crumbs: [["index.html", "Wiki"], ["mechanics/index.html", "Mechanics"]], body });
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
  return page({ path: from, title: "Glossary", crumbs: [["index.html", "Wiki"]], lede: "Every bolded term of the rules, A to Z.", body: `<dl class="glossary">${items}</dl>` });
}

// ---------------------------------------------------------------------------
// Examples

function examplePage(model: Model, v: ExampleView): string {
  const from = examplePath(v);
  const act = model.game.content.cases[v.example.setup.case]?.act ?? 1;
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
<p><strong>${esc(v.caseName)}</strong></p>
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
    const act = model.game.content.cases[v.example.setup.case]?.act ?? 1;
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
  const uncovered = model.book.rules.filter((r) => !model.covers.has(r.n));
  const cov = `<h2 id="coverage">Rules without a worked example</h2><p class="muted small">${model.book.rules.length - uncovered.length} of ${model.book.rules.length} rules have one.</p>${ruleList(model, from, uncovered.map((r) => r.n))}`;
  return page({
    path: from,
    title: "How this wiki is checked",
    crumbs: [["index.html", "Wiki"]],
    lede: "The build fails if any of these fails, so what this wiki says is what the game does.",
    body: `${rows}\n${cov}`,
  });
}

function home(model: Model, coverage: { covered: number; total: number }): string {
  const from = "index.html";
  const tiles: [string, string, string][] = [
    ["cards/index.html", "Cards", `${model.cards.length} cards and their upgrades`],
    ["relics/index.html", "Relics", `${model.relics.length} relics`],
    ["enemies/index.html", "Enemies", `${model.enemies.length} enemies, what they do, their HP on Regular and Hard`],
    ["statuses/index.html", "Statuses", "Grit, Exposed, Shaken, Bleeding"],
    ["keywords/index.html", "Keywords", `${model.terms.filter((t) => t.kind === "keyword").length} bolded terms of the rules`],
    ["mechanics/index.html", "Mechanics", `${model.book.sections.length} sections, ${model.book.rules.length} numbered rules`],
    ["order.html", "Order of play", `${model.book.rules.filter((r) => r.order).length} timing rules: what happens first`],
    ["glossary.html", "Glossary", "Every term, A to Z"],
    ["examples/index.html", "Worked examples", `${model.examples.length} ${model.examples.length === 1 ? "fight" : "fights"} played through the engine`],
  ];
  const body = `<div class="tiles">${tiles.map(([to, title, sub]) => `<a class="tile" href="${esc(to)}"><span class="tile-title">${esc(title)}</span><span class="tile-sub">${esc(sub)}</span></a>`).join("")}</div>
<section class="home-note">
<h2>Reading this wiki</h2>
<p>Rules marked <span class="badge badge-order">Order</span> fix what happens first. Enemy pages say what an enemy always does exactly, and give random choices as rough odds. Act 3 is folded away behind <span class="stamp">Spoiler</span> marks.</p>
<p>${a(from, "checks.html", "How this wiki is checked")}: ${coverage.covered} of ${coverage.total} rules have a worked example that the build plays through the engine.</p>
</section>`;
  return page({ path: from, title: "The wiki", crumbs: [], body, lede: "Cards, relics, enemies and the exact rules of the detective game." });
}

// ---------------------------------------------------------------------------

export function buildPages(model: Model, claims: ReadonlyMap<EnemyId, readonly ClaimResult[]> | null, seeds: number): Pages {
  const files = new Map<string, string>();
  const search: SearchEntry[] = [];
  const add = (path: string, html: string) => {
    if (files.has(path)) throw new Error(`two pages at ${path}`);
    files.set(path, html);
  };
  const cov = { covered: model.book.rules.filter((r) => model.covers.has(r.n)).length, total: model.book.rules.length };
  add("index.html", home(model, cov));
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
    const act = model.game.content.cases[v.example.setup.case]?.act ?? 1;
    if (act !== 3) search.push({ t: v.example.title, k: "Worked example", u: examplePath(v), x: v.caption.join(" ") });
  }
  return { files, search };
}
