// 2026-12-24, the owner, for every game: "cards should show if they have an upgrade or not. Little + next to the card
// title!" Every scripted page is drawn with every card on it fixed, in her deck, in the fight and among what is offered,
// and no card's name may then stand anywhere without its +: not on a card, in a tooltip, in a label or in a sentence; nor
// may a card's picture stand alone without one. client/card-plus.tsx says what to draw or to say instead.

import { expect, it } from "vitest";
import type { CardId } from "../../../../packages/core/src/index.ts";
import { topTier } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { ART, DRAWER } from "../shape.tsx";
import type { El } from "./page.tsx";
import { FORMS, boxAt, elements, opened, scripted, upFrom, whole } from "./page.tsx";

const FIXED = Object.values(game.content.cards).filter((c) => c.type !== "junk"), PICTURED = new Set(FIXED.map((c) => ART.card(c.id as never)));
/** Their names, the longest first: "Long Rail" is no "Rail". */
const NAMES = FIXED.map((c) => c.name).sort((a, b) => b.length - a.length);

/** The same save with every card in it fixed, wherever one stands with its tier: her deck, the piles, an offer, a shelf. */
function allFixed<T>(save: T): T {
  const copy = structuredClone(save), visit = (x: unknown): void => {
    if (x === null || typeof x !== "object") return;
    const c = x as { readonly card?: unknown; tier?: unknown };
    // A coin count that reads as a card's name ("900") is no card.
    if ("gold" in x && NAMES.includes(String(x.gold))) x.gold = Number(x.gold) - 1;
    if (typeof c.card === "string" && typeof c.tier === "number" && (game.content.cards[c.card as CardId]?.type ?? "junk") !== "junk") c.tier = topTier(game);
    // What is said of a run lost is written down as it is lost (client/diary.ts), with the card as it was then.
    if ("hindsight" in x) x.hindsight = null;
    Object.values(x).forEach(visit);
  };
  visit(copy);
  return copy;
}

const GAP = "\u0001";
/**
 * A name that stands with no + behind it; a + with a number after it is what the card gives, a card a foe hands her comes as it is,
 * and "an Ollie" and "a plain Ollie" are any. */
const BARE = new RegExp(`(?<![\\w']|[Hh]ands you |An |A plain )(?=(${NAMES.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, `[\\s${GAP}]+`)).join("|")}))\\1(?![\\w'])(?!${GAP}*\\+(?!\\d))`, "g");
/** The card names a page says bare, each with the words round it: in what stands on it, a gap where one element ends and the next begins, and in each thing's label and explanation. */
function bareNames(html: string, on: readonly El[]): readonly string[] {
  const words = html.replace(/<style[^>]*>.*?<\/style>/gs, "").replace(/<[^>]*>/g, GAP).replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  return [words, ...on.flatMap((e) => ["aria-label", "data-tip", "data-tip-line"].flatMap((k) => e.attrs[k] ?? []))].map((s) => s.replace(/[\u00ad\u2060]/g, ""))
    .flatMap((s) => [...s.matchAll(BARE)].map((m) => `${m[1]!.replaceAll(GAP, "")}: "${s.slice(Math.max(0, m.index - 30), m.index + m[0].length + 20).replaceAll(GAP, "|")}"`));
}
/** The pictures of cards that stand with neither a + nor a name that has one: each by the largest element round it that holds no other card. */
function barePictures(on: readonly El[]): readonly string[] {
  // A phone's sign for the deck has three pictures of 9 px: no card one could tell.
  const pictures = on.filter((e) => PICTURED.has(e.attrs["data-art"] ?? "") && Number(/(?:^|;)width:([\d.]+)px/.exec(e.up?.attrs["style"] ?? "")?.[1] ?? 99) >= 16), holds = new Map<El, number>();
  for (const p of pictures) for (const e of upFrom(p)) holds.set(e, (holds.get(e) ?? 0) + 1);
  const plus = (e: El): boolean => "data-plus" in e.attrs || e.kids.some(plus);
  return pictures.flatMap((p) => {
    const round = [...upFrom(p)].findLast((e) => holds.get(e) === 1)!;
    return plus(round) || NAMES.some((n) => round.text.replace(/[\u00ad\u2060]/g, "").includes(`${n}+`)) ? [] : [`${p.attrs["data-art"]!} stands alone`];
  });
}

/**
 * The fixed cards on her board whose + lies under the sticker beside them. Regression (played by hand, 2026-12-27): only a
 * row's last one showed it, and two fixed cards were taken for cards that still could be.
 */
function coveredPluses(on: readonly El[]): { readonly beside: number; readonly under: readonly string[] } {
  const px = (e: El | undefined, of: string): number => Number(new RegExp(`(?:^|;)${of}:(-?[\\d.]+)(?:px)?(?:;|$)`).exec(e?.attrs["style"] ?? "")?.[1] ?? Number.NaN);
  const plusOf = (e: El): El | undefined => ("data-plus" in e.attrs ? e : e.kids.map(plusOf).find((x) => x !== undefined));
  const laid = on.filter((e) => "data-stuck" in e.attrs), pairs = laid.flatMap((e, i) => { const next = laid[i + 1]; return next !== undefined && next.up === e.up && px(next, "top") === px(e, "top") && px(next, "left") > px(e, "left") ? [[e, next] as const] : []; });
  return { beside: pairs.length, under: pairs.filter(([e, next]) => !(px(e, "left") + px(e, "width") - px(plusOf(e), "right") <= px(next, "left") + 0.2)).map(([e]) => `${e.attrs["data-stuck"]!}'s + is under the sticker beside it`) };
}

it.each(FORMS)("a fixed card bears its + wherever it stands or is spoken of: on every page, in the list of her deck and of each pile (%s)", (form) => {
  const frames = scripted().filter((f) => f.save !== null), fight = frames.find((f) => f.id === "fight-line")!, bare = new Map<string, string>(), box = boxAt(form);
  let [names, pictures, beside] = [0, 0, 0];
  for (const f of [...frames, ...[DRAWER.deck, DRAWER.draw, DRAWER.discard].map((d) => ({ ...fight, id: d, tags: [...fight.tags, `drawer:${d}`] }))]) {
    const html = whole(opened({ tags: f.tags, save: allFixed(f.save) }), box), on = elements(html), board = coveredPluses(on);
    names += NAMES.filter((n) => html.includes(n)).length;
    beside += board.beside;
    pictures += on.filter((e) => PICTURED.has(e.attrs["data-art"] ?? "")).length;
    // One of the undercity's boards is called as a card is.
    for (const x of [...bareNames(html, on).filter((n) => !(f.id === "board-encore" && n.startsWith("Back for more:"))), ...barePictures(on), ...board.under]) if (!bare.has(x)) bare.set(x, f.id);
  }
  expect([...bare].map(([x, id]) => `${id}: ${x}`)).toEqual([]);
  expect([names > 100, pictures > 100, beside > 10]).toEqual([true, true, true]);
});
