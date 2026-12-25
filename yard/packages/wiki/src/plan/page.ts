// The page "Plan a run", drawn from a game's `RunPlan` and nothing else: the decks its hints tell of, the way with where
// every kind of stop may stand, what each stop gives, and every card and artifact with its upgrades beside it and its chance along the way he
// sets. The build writes it whole, with the usual way's chances in it; browser.ts with odds.ts, met.ts and strip.ts, written
// into the page as they stand, make it follow the way he presses.
//
// `planBody` is what stands inside a frame (the wiki of a game on core puts its own round it); `planPage` is a whole page
// for a game whose wiki is made elsewhere.

import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { chances } from "./chance.ts";
import type { Chance } from "./chance.ts";
import { changed } from "./changed.ts";
import { DEEP, PLAN_CSS } from "./look.ts";
import type { PlanLook } from "./look.ts";
import { metBy, metSays, onAverage, orderOf, paidAlong, paidSays, said } from "./met.ts";
import type { Met } from "./met.ts";
import { Odds, alike, isWare, laidAt } from "./odds.ts";
import type { Point } from "./odds.ts";
import type { Act, Aim, Draw, Form, Hidden, Kind, Offer, RunPlan, Stop, StopId, Thing, Who } from "./plan.ts";
import { usualRoute } from "./plan.ts";
import { struckOut } from "../site/html.ts";
import { esc, firstPick, got, passedSays, sent, shortOf, stripHtml } from "./strip.ts";
import type { Usual } from "./strip.ts";
import { PLAN_WORDS as W, actWord, actsWord, besideLike, cap, count, foesSaid, ledeOf, luckSays, offerCount, partsOf, percent, span } from "./words.ts";

/** What the page round it brings. */
export type PlanFrame = {
  /** A thing's words as this wiki writes them, its rule words linked; absent, as they stand. */
  readonly rich?: (text: string) => string;
  /** A thing's picture, drawn; absent, `Thing.picture` as an image. */
  readonly art?: (t: Thing) => string;
  /** The address of a thing's own page, or of a foe's, from this page. */
  readonly href?: (id: string) => string | null;
};

const MARKS: Readonly<Record<Stop["as"], string>> = {
  fight: '<path d="M2.5 2.5l8 8M13.5 2.5l-8 8M2.5 9.5l4 4M13.5 9.5l-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  hard: '<path fill-rule="evenodd" d="M8 1.5a5.5 5.5 0 0 0-5.5 5.5c0 2 .9 3.3 2.2 4.1V14h6.6v-2.9c1.3-.8 2.2-2.1 2.2-4.1A5.5 5.5 0 0 0 8 1.5zM5.9 6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zm4.2 0a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8z"/>',
  boss: '<path d="M1.8 12.8V4.6l3.4 3L8 2.6l2.8 5 3.4-3v8.2z"/>',
  shop: '<path fill-rule="evenodd" d="M5 6V5a3 3 0 0 1 6 0v1h2l-.7 8H3.7L3 6zm1.5 0h3V5a1.5 1.5 0 0 0-3 0z"/>',
  event: '<path d="M5.2 5.4a2.8 2.8 0 1 1 4 2.5C8.300 8.400 8 8.900 8 9.900" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="12.900" r="1.200"/>',
  rest: '<path d="M10.400 2.300a6 6 0 1 0 3.300 8.300 5.200 5.200 0 0 1-3.300-8.300z"/>',
  treasure: '<path d="M2 7.500h4.700v1.700h2.600V7.500H14V13.500H2zM2 6.300C2 4.300 3.400 3 5.200 3h5.600C12.600 3 14 4.300 14 6.300z"/>',
  other: '<path d="M8 2l6 6-6 6-6-6z"/>',
};
/** Whether the page draws the game's own marks (plan.ts `Stop.sign`): where every stop has one. */
const hasSigns = (plan: RunPlan): boolean => plan.stops.every((s) => s.sign !== undefined);
/** Each stop's mark, once in the page. */
const sprite = (plan: RunPlan): string =>
  `<svg class="pl-sprite" aria-hidden="true">${plan.stops.map((s) => (hasSigns(plan) ? `<symbol id="pl-m-${esc(s.id)}" viewBox="0 0 24 24">${s.sign!}</symbol>` : `<symbol id="pl-m-${esc(s.id)}" viewBox="0 0 16 16">${MARKS[s.as]}</symbol>`)).join("")}</svg>`;
const mark = (stop: Stop): string => `<svg class="pl-m" viewBox="0 0 16 16" aria-hidden="true"><use href="#pl-m-${esc(stop.id)}"/></svg>`;

const SHUT = "pl-shut";
/** A page's text without what stands behind a press on it. */
export const openText = (html: string): string => html.replace(new RegExp(`<details class="${SHUT}">.*?</details>`, "gs"), "");
const shut = (plan: RunPlan, h: Hidden, frame: PlanFrame, rich: (s: string) => string, more = ""): string => {
  const names = new Set(h.who?.map((w) => w.name));
  const lines = h.lines.filter((l) => !names.has(l)).map((l) => `<p>${rich(l)}</p>`).join("");
  const named = (h.named ?? []).map((n) => `<dt>${rich(n.name)}</dt><dd><ul>${n.lines.map((l) => `<li>${rich(l)}</li>`).join("")}</ul></dd>`).join("");
  return `<details class="${SHUT}"><summary>${esc(h.title)}</summary><div>${lines}${h.who === undefined ? "" : whoList(plan, h.who, frame, rich)}${more}${named === "" ? "" : `<dl>${named}</dl>`}</div></details>`;
};
const healthOf = (plan: RunPlan): string => plan.health ?? "health";
/** Who may stand at a stop, the likeliest first, each with its chance, the way to its page, the foes in it and what the game says of it; the only one there is needs no chance. */
function whoList(plan: RunPlan, who: readonly Who[], frame: PlanFrame, rich: (s: string) => string): string {
  const linked = ({ name, page }: { readonly name: string; readonly page?: string }): string => {
    const href = page === undefined ? null : (frame.href?.(page) ?? null);
    return href === null ? esc(name) : `<a href="${esc(href)}">${esc(name)}</a>`;
  };
  const all = [...who].sort((a, b) => b.chance - a.chance).map((w) => {
    const more = [...(w.foes === undefined ? [] : [foesSaid(w.name, w.foes, { health: healthOf(plan), named: linked, say: esc })]), ...(w.says ?? []).map(rich)];
    return `<li><span>${linked(w)}${who.length === 1 ? "" : ` <b>${percent(w.chance)}</b>`}</span>${more.length === 0 ? "" : `<span class="pl-foes">${more.join(" ")}</span>`}</li>`;
  });
  return `<ul class="pl-crowd${who.some((w) => w.foes !== undefined || w.says !== undefined) ? " pl-with" : ""}">${all.join("")}</ul>`;
}

// ---------------------------------------------------------------------------
// The decks

/**
 * The decks the game's hints tell of, in the hints' words, and by name what each is built on. The script opens the one he
 * presses: it alone is there then, with those things' own rows out of the lists (browser.ts `paintAims`).
 */
function aimsView(plan: RunPlan, aims: readonly Aim[], rich: (s: string) => string): string {
  const built = (a: Aim): string =>
    plan.kinds.map((k) => {
      const its = a.things.flatMap((id) => plan.things.filter((t) => t.id === id && t.kind === k.id && t.hidden !== true));
      return its.length === 0 ? "" : `<div class="pl-built"><h3>${esc(cap(k.many))}</h3><p>${its.map((t) => `<a href="#${esc(encodeURIComponent(t.id))}" data-go="${esc(t.id)}">${esc(t.name)}</a>`).join(", ")}</p><ul class="pl-list"></ul></div>`;
    }).join("");
  const press = (i: number, more: string, name: string): string => `<button type="button"${more} data-aim="${i}" aria-pressed="false">${name}</button>`;
  return `<div class="pl-aims"><div class="pl-row-of">${aims.map((a, i) => press(i, ' class="pl-press"', `${esc(shortOf(a.name))}<span>${esc(a.name.slice(shortOf(a.name).length))}</span>`)).join("")}</div>${aims.map((a, i) => `<article class="pl-aim"><h2>${press(i, "", esc(a.name))}</h2>${a.lines.map((l) => `<p>${rich(l)}</p>`).join("")}${built(a)}</article>`).join("")}</div>`;
}

// ---------------------------------------------------------------------------
// The way

/** One act as a table: a row for each kind of stop, a column for each stop of the way, and in it how often that kind stands there. */
function actTable(plan: RunPlan, act: Act, at: number): string {
  const width = act.rows?.length ?? act.length?.most ?? Math.max(...act.ways.map((w) => w.stops.length));
  const usual = act.ways[0]?.stops ?? [];
  const line = (stop: Stop, name: string, id: StopId, share: number, counts: string, more: { readonly of?: string; readonly crew?: boolean } = {}): string => {
    const cells = Array.from({ length: width }, (_, i) => {
      const p = act.rows === undefined ? ((act.holds[stop.id]?.most ?? 0) > 0 ? null : 0) : (act.rows[i]?.[stop.id] ?? 0) * share;
      if (p === 0) return "<span></span>";
      const says = `${act.name}, stop ${i + 1}: ${name}${p === null ? "" : `, ${percent(p)}`}`;
      const text = p === null ? "" : p >= 0.995 ? "all" : p < 0.005 ? "·" : String(Math.round(100 * p));
      return `<button type="button" class="pl-cell${p !== null && p > DEEP ? " deep" : ""}" data-act="${at}" data-stop="${i}" data-at="${esc(id)}" aria-pressed="${usual[i] === id}" aria-label="${esc(says)}" title="${esc(says)}"${p === null ? "" : ` style="--p:${p.toFixed(3)}"`}>${text}</button>`;
    }).join("");
    const head = more.crew === true ? `<button type="button" class="pl-crew" data-crew="${esc(stop.id)}" aria-expanded="false">${mark(stop)}<span>${esc(name)}</span></button>` : `<span class="pl-rh">${more.of === undefined ? mark(stop) : ""}<span>${esc(name)}</span></span>`;
    return `<div class="pl-gr" data-as="${stop.as}"${more.of === undefined ? "" : ` data-of="${esc(more.of)}" hidden`}>${head}${cells}${counts}</div>`;
  };
  const passes = act.passes !== undefined;
  const counted = (n: { readonly least: number; readonly most: number } | undefined): string => `<span class="pl-n">${n === undefined || n.most === 0 ? "" : esc(span(n.least, n.most).replace(" to ", "–"))}</span>`;
  const rows = plan.stops
    .filter((s) => (act.holds[s.id]?.most ?? 0) > 0 || (act.rows ?? []).some((r) => (r[s.id] ?? 0) > 0))
    .map((s) => {
      const bears = (act.who?.[s.id] ?? []).filter((w) => (w.offers ?? []).length > 0);
      return `${line(s, s.name, s.id, 1, `${counted(act.holds[s.id])}${passes ? counted(act.passes![s.id]) : ""}`, { crew: bears.length > 0 })}${bears.map((w) => line(s, w.name, `${s.id}@${w.name}`, w.chance, `<span></span>${passes ? "<span></span>" : ""}`, { of: s.id })).join("")}`;
    })
    .join("");
  const numbers = Array.from({ length: width }, (_, i) => `<span>${i + 1}</span>`).join("");
  return `<div class="pl-grid" style="--n:${width};--k:${passes ? 2 : 1}"><div class="pl-gr pl-gh"><span class="pl-rh">Stop</span>${numbers}<span class="pl-n">In all</span>${passes ? '<span class="pl-n">A way</span>' : ""}</div>${rows}</div>`;
}

/** Where an act's hard fights stand, in a sentence or two. */
function hardSays(plan: RunPlan, act: Act): string {
  const hard = plan.stops.find((s) => s.as === "hard" && (act.holds[s.id]?.most ?? 0) > 0);
  if (hard === undefined) return `No ${lower(plan.stops.find((s) => s.as === "hard")?.name ?? "hard fight")} stands here.`;
  const holds = act.holds[hard.id]!;
  const passes = act.passes?.[hard.id];
  const name = lower(hard.name);
  const rows = (act.rows ?? []).flatMap((r, i) => ((r[hard.id] ?? 0) > 0.0005 ? [i + 1] : []));
  const where = rows.length === 0 ? "" : rows.length === 1 ? ` at stop ${rows[0]}` : ` between stops ${rows[0]} and ${rows.at(-1)}`;
  const way = passes === undefined ? "" : passes.least === passes.most ? ` One way passes ${passes.most}.` : ` One way passes ${span(passes.least, passes.most)} of them, ${passes.mean.toFixed(1)} on average.`;
  return `${span(holds.least, holds.most)} ${holds.most === 1 ? name : plural(name)}${where}.${way}`;
}
const lower = (s: string): string => s.slice(0, 1).toLowerCase() + s.slice(1);
const plural = (s: string): string => (/(?:s|x|ch|sh)$/.test(s) ? `${s}es` : `${s}s`);

function crewList(plan: RunPlan, act: Act, frame: PlanFrame, rich: (s: string) => string): string {
  // Whom one plans for first: the bosses, then the hard fights, then the rest as they come (asked for on 2026-12-24).
  const order = (["boss", "hard"] as const).flatMap((as) => plan.stops.filter((s) => s.as === as));
  const rows = [...new Set([...order, ...plan.stops])].flatMap((s) => {
    const who = act.who?.[s.id] ?? [];
    return who.length === 0 ? [] : [`<dt>${mark(s)}${esc(s.name)}</dt><dd>${whoList(plan, who, frame, rich)}</dd>`];
  });
  const told = Object.values(act.who ?? {}).some((all) => all.some((w) => w.foes !== undefined));
  return rows.length === 0 ? "" : `<details class="pl-who${told ? " pl-told" : ""}"><summary>${told ? esc(W.who.foes(healthOf(plan))) : W.who.names}</summary><dl>${rows.join("")}</dl></details>`;
}

/** What the lines of every act that has any say alike, said once over them all; each act keeps what it alone says. */
function saidOnce(plan: RunPlan): { readonly acts: string; readonly lines: readonly string[] } {
  const says = plan.acts.flatMap((a, i) => ((a.where ?? []).length === 0 ? [] : [i + 1]));
  const lines = says.length < 2 ? [] : plan.acts[says[0]! - 1]!.where!.filter((l) => says.every((n) => plan.acts[n - 1]!.where!.includes(l)));
  return { acts: says.length === plan.acts.length ? "every act" : actsWord(plan, says), lines };
}

function wayView(plan: RunPlan, frame: PlanFrame, rich: (s: string) => string): string {
  const once = saidOnce(plan);
  const names = [...new Set(plan.acts.flatMap((a) => a.ways.map((w) => w.name)))];
  const presets = names.map((n, i) => `<button type="button" class="pl-press" data-way="${esc(n)}" aria-pressed="${i === 0}">${esc(n)}</button>`).join("");
  const acts = plan.acts.map((a, i) => `<article class="pl-act"><h2>${esc(a.name)}</h2><p class="pl-hard">${esc(hardSays(plan, a))}</p>${actTable(plan, a, i)}${(a.where ?? []).filter((l) => !once.lines.includes(l)).map((l) => `<p>${rich(l)}</p>`).join("")}${crewList(plan, a, frame, rich)}${(a.hidden ?? []).map((h) => shut(plan, h, frame, rich)).join("")}</article>`).join("");
  const rows = plan.acts.some((a) => a.rows !== undefined);
  return `<p class="pl-say">${rows ? "A number is how often that kind of stop stands there, in a hundred. " : ""}Press a stop to go that way: every chance on the page follows.</p>
<div class="pl-ways"><div class="pl-row-of">${presets}</div><p class="pl-sum">${esc(passedSays(plan, usualRoute(plan)))}</p>${plan.acts.some((a) => a.pays !== undefined) ? `<p class="pl-paid">${esc(paidSays(paidAlong(plan, usualRoute(plan))))}</p>` : ""}</div>${once.lines.length === 0 ? "" : `
<div class="pl-every"><h2>In ${esc(once.acts)}</h2>${once.lines.map((l) => `<p>${rich(l)}</p>`).join("")}</div>`}
<div class="pl-acts">${acts}</div>`;
}

// ---------------------------------------------------------------------------
// What each stop gives

function offerHtml(plan: RunPlan, o: Offer, frame: PlanFrame, rich: (s: string) => string): string {
  const when = [...(o.chance === undefined || o.chance >= 1 ? [] : [`${percent(o.chance)} of the time`]), ...(o.acts === undefined ? [] : [`in ${actsWord(plan, o.acts)} only`])];
  const parts = partsOf(plan, o).map((p, _, all) => {
    const head = all.length === 1 ? "" : `<b>${esc(count(p.n, p.what))}</b> `;
    if (p.odds.length === 0) return `<p>${head}Any of ${p.of}, each as likely.</p>`;
    if (p.odds.length === 1) return `<p>${head}${esc(cap(p.odds[0]!.rarity))} every time.</p>`;
    const bar = `<span class="pl-split" aria-hidden="true">${p.odds.map((x, i) => `<i style="flex-grow:${x.p.toFixed(4)};--r:${(0.3 + (0.7 * i) / (p.odds.length - 1)).toFixed(2)}"></i>`).join("")}</span>`;
    const whole = Object.values(o.draws.find((d) => d.luck !== undefined)?.odds ?? {}).reduce((a, b) => a + b, 0);
    return `<div class="pl-part">${head === "" ? "" : `<p>${head}</p>`}${bar}<p class="pl-rar">${p.odds.map((x) => `<span>${esc(cap(x.rarity))} <b>${percent(x.p)}</b></span>`).join("")}</p>${p.luck === undefined || whole === 0 ? "" : `<p class="pl-small">${esc(luckSays(p.luck, whole, p.odds.find((x) => x.rarity === p.luck!.raises)?.p ?? 0))}</p>`}</div>`;
  });
  const once = [...new Set(o.draws.map((d) => plan.pools[d.pool]!.leaves))];
  const kinds = [...new Set(o.draws.flatMap((d) => plan.pools[d.pool]!.holds.map((h) => plan.things.find((t) => t.id === h.id)!.kind)))];
  const rests = o.draws.some((d) => plan.pools[d.pool]!.rests !== undefined) ? " One you were shown waits for the next act." : "";
  const left = once.includes("left");
  const again = left && !isWare(o) ? `One you have never comes again, and one you left only when the others run out.` : left || once.includes("owned") ? `One you have never comes again.${rests}` : once.includes("seen") ? `One you have seen does not come again${kinds.length === 1 ? ` until every ${plan.kinds.find((k) => k.id === kinds[0])!.one} has` : ""}.` : "";
  const better = betterSays(plan, o);
  const price = Object.entries(o.price ?? {});
  const small = [
    ...(price.length === 0 ? [] : [`Costs: ${price.map(([r, n]) => `${r} ${n}`).join(", ")}.`]),
    ...(better === "" ? [] : [better]),
    ...(again === "" ? [] : [again]),
  ];
  return `<div class="pl-offer" data-how="${o.how}"><p class="pl-what"><span class="pl-how">${W.how[o.how]}</span> <b>${esc(offerCount(plan, o))}</b>${when.length === 0 ? "" : ` <span class="pl-when">${esc(when.join(", "))}</span>`}</p>${parts.join("")}${small.map((l) => `<p class="pl-small">${esc(l)}</p>`).join("")}${o.note === undefined ? "" : `<p class="pl-small">${rich(o.note)}</p>`}</div>`;
}

/** How often a thing of an offer comes improved: act by act, or in one word where that is so of all of them in every act. */
function betterSays(plan: RunPlan, o: Offer): string {
  const made = plan.acts.flatMap((_, i) => (o.acts?.includes(i + 1) ?? true ? [{ i, p: o.improved?.[i] ?? 0 }] : [])), comes = `Comes ${plan.better ?? "upgraded"}`;
  if (made.length > 0 && made.every((m) => percent(m.p) === "100%")) return `${comes}.`;
  const some = made.filter((m) => m.p > 0);
  return some.length === 0 ? "" : `${comes}: ${some.map((m) => `${actWord(plan, m.i)} ${percent(m.p)}`).join(", ")}.`;
}

/** After what is said of an offer in one line: how rare it is, where that is always the same, and what it costs. */
function oneSays(plan: RunPlan, o: Offer): string {
  const rare = [...new Set(partsOf(plan, o).flatMap((p) => p.odds.map((x) => x.rarity)))];
  const price = Object.entries(o.price ?? {}), asks = [...new Set(price.map(([, n]) => n))];
  return [...(rare.length === 1 ? rare : []), ...(asks.length === 1 ? [`for ${asks[0]!}`] : price.map(([r, n]) => `${r} ${n}`))].map((s) => `, ${s}`).join("");
}

/** The foes of a stop that carry things of their own: each with what it may bring in its act, by name, of the rarities it may be. */
function carriersOf(plan: RunPlan, s: Stop, frame: PlanFrame): string {
  const names = new Map(plan.things.map((t) => [t.id, t]));
  const brings = (d: Draw, act: number): readonly Thing[] => {
    const there = plan.pools[d.pool]!.holds.filter((h) => h.acts?.includes(act) ?? true).map((h) => names.get(h.id)!);
    const rolled = there.filter((t) => d.odds === undefined || (d.odds[t.rarity ?? ""] ?? 0) > 0);
    return rolled.length === 0 ? there : rolled;
  };
  const rows = plan.acts.flatMap((a, i) =>
    (a.who?.[s.id] ?? []).filter((w) => (w.offers ?? []).length > 0).map((w) => {
      const has = (w.offers ?? []).map((o) => {
        const all = [...new Set(o.draws.flatMap((d) => brings(d, i + 1)))].filter((t) => t.hidden !== true);
        return `<span class="pl-how">${W.how[o.how]}</span> ${esc(offerCount(plan, o))}${esc(oneSays(plan, o))}${all.length === 0 ? "" : ": "}${all.map((t) => `<a href="#${esc(encodeURIComponent(t.id))}" data-go="${esc(t.id)}">${esc(t.name)}</a>`).join(", ")}`;
      });
      return `<li><b>${esc(w.name)}</b> <span class="pl-small">${esc(a.name)}, ${percent(w.chance)}</span><br>${has.join("<br>")}</li>`;
    }),
  );
  return rows.length === 0 ? "" : `<ul class="pl-carry">${rows.join("")}</ul>`;
}

/** Where what Hard changes stands, by its address on the page. */
const ON_HARD = "on-hard";

function givesView(plan: RunPlan, frame: PlanFrame, rich: (s: string) => string): string {
  const list = (lines: readonly string[]): string => (lines.length === 0 ? "" : `<ul>${lines.map((l) => `<li>${rich(l)}</li>`).join("")}</ul>`);
  const [starts, opens, hard] = [plan.starts ?? [], plan.opens ?? [], plan.hard ?? []];
  const start = starts.length + opens.length === 0 ? "" : `<article class="pl-stop"><h2>As a run starts</h2>${list(starts)}${opens.map((o) => offerHtml(plan, o, frame, rich)).join("")}</article>`;
  const onHard = hard.length === 0 ? "" : `<article class="pl-stop" id="${ON_HARD}"><h2>On Hard</h2>${list(hard)}</article>`;
  const stops = plan.stops.map((s) => {
    const beside = besideLike(plan, s);
    const { gives = [], offers = [] } = beside ?? s;
    const carry = carriersOf(plan, s, frame);
    const like = beside === null ? "" : `<p>${esc(W.like(lower(beside.like.name), offers.length + gives.length > 0 || carry !== "" || s.hidden !== undefined))}</p>`;
    return `<article class="pl-stop" data-as="${s.as}"><h2>${mark(s)}${esc(s.name)}</h2>${like}${offers.map((o) => offerHtml(plan, o, frame, rich)).join("")}${list(gives)}${carry}${(s.hidden ?? []).map((h) => shut(plan, h, frame, rich, (h.offers ?? []).map((o) => offerHtml(plan, o, frame, rich)).join(""))).join("")}</article>`;
  });
  return `<div class="pl-stops">${start}${onHard}${stops.join("")}</div>`;
}

// ---------------------------------------------------------------------------
// The lists

const figuresHtml = (f: Form, base: Form | null): string => {
  const all = Object.entries(f.figures ?? {});
  return all.length === 0 ? "" : `<span class="pl-figs">${all.map(([k, v]) => `<span${base !== null && base.figures?.[k] !== v ? ' class="pl-new"' : ""}>${esc(k)} <b>${esc(v)}</b></span>`).join("")}</span>`;
};
/** Words in a tag, the spaces at their ends outside it. */
const around = (tag: string, text: string, say: (s: string) => string): string => {
  const [, before, words, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!;
  return `${before}<${tag}>${say(words!)}</${tag}>${after}`;
};
/** What a step says, the words that changed since the step before it marked and those that went struck out. */
function formHtml(f: Form, base: Form | null, rich: (s: string) => string): string {
  const words = base === null ? rich(f.text) : changed(base.text, f.text).map((p) => (p.as === "same" ? rich(p.text) : p.as === "new" ? around("mark", p.text, rich) : around("del", p.text, esc))).join("");
  return `${figuresHtml(f, base)}<span class="pl-words">${words}</span>`;
}

/** Where a thing may come from: for each stop and foe that can bring it, how it comes and its chance in one of them, act by act. */
function sources(plan: RunPlan, from: Chance["from"]): string {
  const rows = from.map((s) => `<tr><th scope="row">${esc(s.name)}</th><td>${W.how[s.how]}</td>${s.acts.map((c) => `<td>${c === 0 ? "" : percent(c)}</td>`).join("")}</tr>`);
  return rows.length === 0 ? "" : `<table class="pl-src"><caption>${W.sources}</caption><thead><tr><th scope="col"></th><th scope="col"></th>${plan.acts.map((_, i) => `<th scope="col">${esc(actWord(plan, i))}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
}

/** Over a chance by the end of an act, in a narrow column: the act, without its article, or the end of the run. */
export const endWord = (plan: RunPlan, act: number): string => (act === plan.acts.length - 1 ? "End" : actWord(plan, act).replace(/^(?:The|An?) (?=\S)/, ""));

/** What a list shows of what a stop offers, each with its chance. */
const offered = (plan: RunPlan, kind: Kind): readonly (Chance & { readonly id: string })[] =>
  plan.things.filter((t) => t.kind === kind.id && t.hidden !== true).flatMap((t) => ((c) => (c === undefined ? [] : [{ id: t.id, ...c }]))(chances(plan).get(t.id)));
const TOGETHER = new WeakMap<RunPlan, Map<string, readonly Point[] | null>>();
/** The chance of one or more of them along the usual way, worked out once for a plan; none for a list of fewer than two. */
function oneOf(plan: RunPlan, kind: Kind): readonly Point[] | null {
  const known = TOGETHER.get(plan) ?? new Map<string, readonly Point[] | null>();
  TOGETHER.set(plan, known);
  const ids = offered(plan, kind).map((t) => t.id);
  if (!known.has(kind.id)) known.set(kind.id, ids.length < 2 ? null : new Odds(plan, ids).along(usualRoute(plan)));
  return known.get(kind.id)!;
}

/**
 * Over a list, for all he has found in it: how many of them a run meets by the end of each act, and how often at least one
 * (asked by Delve!'s builder, 2026-12-22, addendum 174). Its columns stand over the rows' own. The page writes it for the
 * whole list, and its script again for what a search finds.
 */
function metTable(plan: RunPlan, kind: Kind): string {
  const [known, any] = [offered(plan, kind), oneOf(plan, kind)];
  if (any === null) return "";
  const by = known.every((t) => t.sold) ? "seen" : "free";
  const met = metBy(usualRoute(plan), known.map((t) => t.along), any, by);
  const row = (of: string, says: string, cell: (m: Met) => string): string => `<tr data-met="${of}"><th scope="row">${esc(says)}</th>${met.map((m) => `<td>${esc(cell(m))}</td>`).join("")}</tr>`;
  return `<div class="pl-met"><table style="--n:${met.length}"><thead><tr><th></th>${met.map((_, i) => `<th scope="col">${esc(endWord(plan, i))}</th>`).join("")}</tr></thead><tbody>${row("mean", metSays(by), (m) => onAverage(m.n))}${row("any", W.any, (m) => said(m.any))}</tbody></table></div>`;
}

/** The rarities of core's games from the plainest; a plan's others follow as they come. */
const RARITIES: readonly string[] = ["starter", "common", "uncommon", "rare", "boss"];

function listView(plan: RunPlan, kind: Kind, frame: PlanFrame, rich: (s: string) => string): string {
  // Likeliest first, and last what no stop offers, the starting deck after all else (asked for on 2026-12-24). As the
  // script orders them (browser.ts `sort`), so that a list he has begun to read stays as it is. Regression (2026-12-22): it
  // stood in the content's order until the script had worked every chance out, and then went into another before his eyes.
  const mine = plan.things.filter((t) => t.kind === kind.id);
  const rarities = [...new Set([...RARITIES, ...mine.map((t) => t.rarity ?? "")])].filter((r) => r !== "" && mine.some((t) => t.rarity === r));
  const rank = (t: Thing): number => Math.max(0, rarities.indexOf(t.rarity ?? ""));
  const oddsOf = (t: Thing): number | undefined => ((c) => (c === undefined ? undefined : ((p) => (c.sold ? p.seen - 1 : p.free))(got(sent(c.along)).at(-1)!)))(chances(plan).get(t.id));
  const place = (t: Thing): number => orderOf(oddsOf(t), rank(t));
  const things = mine.sort((a, b) => place(a) - place(b) || a.name.localeCompare(b.name));
  const steps = kind.steps ?? ["As found", "Upgraded"];
  const most = Math.max(1, ...things.map((t) => t.forms.length));
  const wide = most <= 3 ? most : 1;
  const art = frame.art ?? ((t: Thing): string => (t.picture === undefined ? "" : `<img src="${esc(t.picture)}" alt="" loading="lazy" decoding="async">`));
  const row = (t: Thing): string => {
    const o = chances(plan).get(t.id);
    const href = frame.href?.(t.id) ?? null;
    const forms = t.forms.map((f, i) => `<div class="pl-form" data-step="${i}">${most === 1 ? "" : `<span class="pl-step">${esc(steps[i] ?? "")}${f.name === undefined || f.name === `${t.name}+` ? "" : ` · ${esc(f.name)}`}</span>`}${formHtml(f, i === 0 ? null : t.forms[0]!, rich)}</div>`).join("");
    const sale = o?.sold === true;
    const cells = o === undefined ? `<p class="pl-from">${esc(t.from ?? W.own.none)}</p>` : `<div class="pl-chance">${sale ? `<p>${W.sale}. ${W.seen}:</p>` : ""}<div class="pl-ends">${o.ends.map((c, i) => `<span><small>${esc(endWord(plan, i))}</small><b data-end="${i}">${esc(said(c))}</b></span>`).join("")}</div></div>`;
    const picture = art(t), odds = oddsOf(t);
    return `<li class="pl-row" id="${esc(t.id)}" data-id="${esc(t.id)}"${sale ? " data-sale" : ""}${odds === undefined ? "" : ` data-odds="${odds}"`} data-name="${esc(t.name)}" data-rarity="${esc(t.rarity ?? "")}" data-rank="${rank(t)}" data-find="${esc(`${t.name} ${t.forms.map((f) => f.text).join(" ")} ${t.rarity ?? ""}`.toLowerCase())}">
<div class="pl-name">${picture === "" ? "" : `<span class="pl-pic">${picture}</span>`}<span><b>${href === null ? esc(t.name) : `<a href="${esc(href)}">${esc(t.name)}</a>`}</b>${t.rarity === undefined || t.rarity === "" ? "" : `<small>${esc(cap(t.rarity))}</small>`}${o === undefined || t.hidden === true ? "" : `<button type="button" class="pl-press pl-take" data-pick="${esc(t.id)}" aria-pressed="false">${W.pick}</button>`}</span></div>
<div class="pl-forms${wide < most ? " pl-levels" : ""}" style="--f:${wide}">${forms}${wide < most && t.forms.length > 1 ? `<span class="pl-step pl-higher">${esc(steps[1] ?? "")}</span>` : ""}</div>
${cells}${o === undefined ? "" : `<div class="pl-more">${sources(plan, o.from)}${t.from === undefined ? "" : `<p>${esc(t.from)}</p>`}</div>`}</li>`;
  };
  const open = things.filter((t) => t.hidden !== true);
  const kept = things.filter((t) => t.hidden === true);
  const head = `<form class="pl-find" data-for="pl-l-${esc(kind.id)}"><label>Find <input type="search" name="words" autocomplete="off" placeholder="a name, a word"></label>${rarities.length < 2 ? "" : `<label>Rarity <select name="rarity"><option value="">all</option>${rarities.map((r) => `<option value="${esc(r)}">${esc(cap(r))}</option>`).join("")}</select></label>`}<label>Order <select name="order"><option value="odds">likeliest first</option>${rarities.length < 2 ? "" : '<option value="rank">by rarity</option>'}<option value="name">by name</option></select></label><span class="pl-shown-of"><b class="pl-shown">${open.length}</b> of ${open.length}</span>${metTable(plan, kind)}</form>`;
  return `${head}<ul class="pl-list" id="pl-l-${esc(kind.id)}">${open.map(row).join("\n")}</ul>${kept.length === 0 ? "" : `<details class="pl-shut"><summary>${esc(count(kept.length, kind))} the story brings</summary><ul class="pl-list">${kept.map(row).join("\n")}</ul></details>`}`;
}

// ---------------------------------------------------------------------------

/** The page's script: odds.ts, met.ts, strip.ts, reckon.ts and browser.ts as one, their types taken out. */
export function planScript(): string {
  const read = (name: string): string =>
    stripTypeScriptTypes(readFileSync(new URL(name, import.meta.url), "utf8"))
      .replace(/^\s*import\b[^;]*;/gm, "")
      .replace(/^export (?=(?:const|function|class|async)\b)/gm, "");
  return `(() => {\n${["./odds.ts", "./met.ts", "./strip.ts", "./reckon.ts", "./browser.ts"].map(read).join("\n")}\n})();`.replaceAll("</script", "<\\/script");
}

/**
 * What the script reads: the plan without what the page has already written out. A thing the story brings keeps its place
 * in the pools, whose odds hang on it, and says nothing of itself here; so do the foes and stops behind a press. The usual
 * way's chances go with it (strip.ts `Usual`).
 */
function dataOf(plan: RunPlan): string {
  const { starts: _, hard: __, taken: ___, ...rest } = plan;
  const groups = plan.kinds.flatMap((k) => alike(plan, k.id).map((g) => g.ids[0]!));
  const usual: Usual = {
    things: Object.fromEntries(groups.map((id) => [id, sent(chances(plan).get(id)!.along)])),
    lists: Object.fromEntries(plan.kinds.flatMap((k) => ((any) => (any === null ? [] : [[k.id, sent(any)]]))(oneOf(plan, k)))),
    sold: groups.filter((id) => chances(plan).get(id)!.sold),
  };
  const bare = {
    ...rest,
    usual,
    ...(plan.aims === undefined ? {} : { aims: plan.aims.map((a) => ({ ...a, lines: [] })) }),
    things: plan.things.map(({ id, kind, name, rarity, hidden }) => ({ id, kind, name: hidden === true ? "" : name, ...(rarity === undefined ? {} : { rarity }), ...(hidden === undefined ? {} : { hidden }), forms: [] })),
    stops: plan.stops.map(({ hidden: _, gives: __, sign: ___, ...s }, i) => ({ ...s, offers: laidAt(plan.stops[i]!) })),
    acts: plan.acts.map(({ hidden: _, where: __, who, ...a }) => ({ ...a, ...(who === undefined ? {} : { who: Object.fromEntries(Object.entries(who).map(([k, all]) => [k, all.map(({ foes: _f, page: _p, says: _s, ...w }) => w)])) }) })),
  };
  return JSON.stringify(bare).replace(/</g, "\\u003c");
}

/**
 * The page's inside: what stands in a frame's <main>. What he reads first comes first, the strip and the map with the
 * script that has them answer him, and the lists after it, nine tenths of the page (a page looked at over a slow line on
 * 2026-12-23: 7 seconds went by before any of it answered).
 */
export function planBody(plan: RunPlan, frame: PlanFrame = {}): string {
  const rich = frame.rich ?? esc;
  const lists = plan.kinds.filter((k) => plan.things.some((t) => t.kind === k.id));
  const aims = plan.aims ?? [];
  const first = [...(aims.length === 0 ? [] : [{ id: "aims", name: W.aims, body: aimsView(plan, aims, rich) }]), { id: "way", name: W.way, body: wayView(plan, frame, rich) }];
  const views = [
    ...first,
    { id: "gives", name: W.gives, body: givesView(plan, frame, rich) },
    ...lists.map((k) => ({ id: k.id, name: `${cap(k.many)} ${plan.things.filter((t) => t.kind === k.id && t.hidden !== true).length}`, body: listView(plan, k, frame, rich) })),
  ];
  // What every number hangs on stands behind one "?" beside them, on each of the page's parts (asked for on 2026-12-24).
  const taken = `<details class="pl-why"><summary class="pl-press" aria-label="${W.counts}" title="${W.counts}">?</summary><p class="pl-taken">${[esc(W.taken), ...(plan.taken === undefined ? [] : [esc(plan.taken)]), ...((plan.hard ?? []).length === 0 ? [] : [`${esc(W.hard)} <a href="#${ON_HARD}">What Hard changes</a>`])].join(" ")}</p></details>`;
  const names = plan.things.filter((t) => t.hidden !== true && Object.values(plan.pools).some((p) => p.holds.some((h) => h.id === t.id)));
  // Where there are decks to go for, nothing is picked till he picks it.
  const pick = aims.length > 0 ? undefined : firstPick(plan, (id) => chances(plan).has(id));
  const its = pick === undefined ? undefined : chances(plan).get(pick.id)!;
  const part = (v: (typeof views)[number]): string => `<section class="pl-view" data-view="${esc(v.id)}">${v.body}</section>`;
  return `<div class="pl${hasSigns(plan) ? " pl-signs" : ""}" id="plan" data-on="${views[0]!.id}" data-picked="${pick === undefined ? 0 : 1}">
${sprite(plan)}
<div class="pl-top">
<div class="pl-tabs" role="tablist">${views.map((v, i) => `<button type="button" role="tab" data-tab="${esc(v.id)}" aria-selected="${i === 0}">${esc(v.name)}</button>`).join("")}</div>
<section class="pl-strip" aria-label="The chance of having met it, stop by stop">
<div class="pl-pick"><p><b class="pl-picked">${esc(pick?.name ?? "")}</b> <small class="pl-only"${its?.sold === true ? "" : " hidden"}>${W.sale}</small></p><div class="pl-key"><button type="button" class="pl-press" data-count="free" aria-pressed="true">${W.free}</button><button type="button" class="pl-press" data-count="seen" aria-pressed="false">${W.seen}</button>${taken}</div><label><span class="vh">Another</span><input class="pl-type" list="pl-names" placeholder="Pick a ${esc(lists.map((k) => k.one).join(" or a "))}"></label><datalist id="pl-names">${names.map((t) => `<option value="${esc(t.name)}"></option>`).join("")}</datalist></div>
<div class="pl-bars">${its === undefined ? "" : stripHtml(plan, usualRoute(plan), its.along, its.sold ? "seen" : "free")}</div>
</section>
<div class="pl-picks" hidden><span>${W.end}</span><span class="pl-chips"></span></div>
</div>
${first.map(part).join("\n")}
<div class="pl-tip" role="tooltip" hidden></div>
<script type="application/json" id="pl-data">${dataOf(plan)}</script>
<script>${planScript()}</script>
${views.slice(first.length).map(part).join("\n")}
</div>`;
}

/** A whole page, for a game whose wiki is made elsewhere. `back`: the way to it. */
export function planPage(plan: RunPlan, frame: PlanFrame & { readonly look?: PlanLook; readonly back?: { readonly href: string; readonly name: string }; readonly css?: string } = {}): string {
  const look = Object.entries(frame.look ?? {}).map(([k, v]) => `--pl-${k}:${v}`).join(";");
  return struckOut(`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${W.title} · ${esc(plan.title)}</title><link rel="icon" href="data:,">
<style>${PLAN_CSS}\n:root{${look}}\n${frame.css ?? ""}</style>
<script>if (new URLSearchParams(location.search).has("in")) document.documentElement.classList.add("pl-in");</script></head>
<body class="pl-page"><main class="pl-main">
<header class="pl-head">${frame.back === undefined ? "" : `<a href="${esc(frame.back.href)}">${esc(frame.back.name)}</a>`}<h1>${W.title}</h1><p>${esc(ledeOf(plan))}</p></header>
${planBody(plan, frame)}
</main></body>
</html>
`);
}
