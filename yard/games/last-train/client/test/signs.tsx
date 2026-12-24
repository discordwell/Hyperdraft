// Every sign on the game's pages: each picture, number and word as it is drawn, with the explanation the pointer or a
// finger gets of it, read off the pages themselves. Every page the facts script, each move of each foe over a train of
// four, every status, and everything a carriage can bear. signs.test.tsx holds them to the owner's rule (2026-12-23): "an
// icon with numbers is all you need", with the explanation where it is pointed at, and the wiki.

import { addEnemy, arrivalOrigin, enemyId } from "../../../../packages/core/src/index.ts";
import type { EncSim, GameState } from "../../../../packages/core/src/index.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { compiledTerms, termNamed } from "../../../../packages/shell/src/wiki/terms.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { card, fight } from "../../content/keys.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import type { TrainState } from "../../mechanics/types.ts";
import { client } from "../index.tsx";
import type { LtState } from "../shape.tsx";
import { thingPage } from "../wiki.tsx";
import type { El } from "./elements.ts";
import { elements } from "./elements.ts";
import { drawnAt, redrawOver, scripted } from "./page-at.tsx";

const SIZE = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;

/** A sign as a page draws it: its picture (null for a number or a word alone), what stands in it, and its explanation (null: none under the pointer). */
export type Sign = {
  readonly form: Form;
  readonly page: string;
  readonly glyph: string | null;
  readonly text: string;
  readonly place: string;
  readonly says: { readonly title: string; readonly line: string; readonly finger: "tap" | "hold"; readonly wiki: string | null } | null;
};

const read = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&");
const upTo = (e: El, is: (x: El) => boolean): El | null => {
  for (let x: El | null = e; x !== null; x = x.parent) if (is(x)) return x;
  return null;
};
const has = (attr: string) => (x: El): boolean => x.attrs[attr] !== undefined;

/** Where a sign stands, by the page contract's attributes, the innermost first. */
const PLACES: readonly (readonly [attr: string, said: string])[] = [
  ["data-then-act", "a foe's move after this one"],
  ["data-later", "a foe just come in"],
  ["data-intent-of", "over a foe: its move"],
  ["data-foe-badge", "on a foe: its own way"],
  ["data-sight", "on a foe: the sight"],
  ["data-burnt-of", "under a foe: after next turn"],
  ["data-becomes", "on a foe that falls: who comes"],
  ["data-half-mark", "on a foe's bar: at half its health"],
  ["data-hook-load", "on a foe: what it holds"],
  ["data-falls", "on a foe: it falls"],
  ["data-status", "on a plate: a status"],
  ["data-plate-of", "on a plate"],
  ["data-struck", "at a carriage: what hits it"],
  ["data-gone", "at a carriage: alight"],
  ["data-cows", "at a carriage: cows"],
  ["data-claimed", "at a carriage: who will climb on it"],
  ["data-held-back", "at a carriage: it sits out"],
  ["data-lost-car", "at a carriage: gone"],
  ["data-work", "at a carriage: what it does"],
  ["data-comes-car", "the working"],
  ["data-chart-key", "the map's key"],
  ["data-stop-kind", "a stop on the map"],
  ["data-ware", "a ware"],
  ["data-way", "a way on"],
  ["data-held", "a fitting"],
  ["data-paid", "what was paid"],
  ["data-zone", "a pile"],
  ["data-control", "a control"],
  ["data-value-of", "a count"],
];
const placeOf = (e: El): string => {
  for (let x: El | null = e; x !== null; x = x.parent) for (const [attr, said] of PLACES) if (x.attrs[attr] !== undefined) return said;
  const region = upTo(e, has("data-region"))?.attrs["data-region"];
  return region === undefined ? "the page" : `the page: ${region}`;
};

/** What a finger does to an anchor for its words (shell Tip.tsx `actsOf`): one that acts when tapped says them on a hold. */
function fingerOn(e: El): "tap" | "hold" {
  if (upTo(e, has("data-tap-whole")) !== null) return "hold";
  const said = e.attrs["data-tip-acts"];
  if (said !== undefined) return said === "true" ? "hold" : "tap";
  const acts = e.tag === "button" || (e.tag === "a" && e.attrs["href"] !== undefined) || (e.attrs["data-control"] !== undefined && e.attrs["role"] !== "group") || e.attrs["role"] === "button" || e.attrs["data-action-key"] !== undefined;
  return acts && e.attrs["disabled"] === undefined && e.attrs["aria-disabled"] !== "true" ? "hold" : "tap";
}

const terms = compiledTerms(client.words.terms, client.words.title);
/** The page an explanation leads to (shell Tip.tsx `pageOfOpen`). */
function wikiOf(e: El): string | null {
  const thing = e.attrs["data-thing"];
  if (thing !== undefined) return thing;
  const term = e.attrs["data-term"] ?? e.attrs["data-term-of"];
  if (term !== undefined) return `t:${term}`;
  const title = read(e.attrs["data-tip"] ?? "");
  const named = termNamed(terms, title);
  return named === null ? thingPage(title) : `t:${named.id}`;
}

/**
 * What is held by another part of the page, with its own rules: a card's ticket and the hand (their words are sentences),
 * the lever, the names over the title, the wiki. What a card in the hand would do is drawn while it is held, when no
 * pointer is free.
 */
const APART = ["data-ticket", "data-lever-grip", "data-lever-takes", "data-notch", "data-lever", "data-own-look", "data-sheet-face", "data-logo", "data-now-hit", "data-now-block", "data-energy-left", "data-plain-fire", "data-card-name"] as const;
const apart = (e: El): boolean => e.tag === "style" || upTo(e, (x) => APART.some((a) => x.attrs[a] !== undefined)) !== null;

/** A number as a page writes one: "12", "+5", "2×", "≤4", "3/12". */
const NUMBER = /^[+≤≥~×?/\s\d]*\d[+≤≥~×?/\s\d]*$/;

/** Every sign of a page's markup. */
export function signsOn(markup: string, form: Form, page: string): readonly Sign[] {
  return elements(markup).flatMap((e): Sign[] => {
    const glyph = e.attrs["data-glyph"] ?? null;
    const word = glyph === null && e.kids.length === 0 ? read(e.text).trim() : "";
    if ((glyph === null && word === "") || apart(e)) return [];
    const anchor = upTo(e, (x) => (x.attrs["data-tip"] ?? "") !== "");
    // The number beside a picture is the smallest thing's round both.
    const beside = glyph === null ? word : read(upTo(e.parent ?? e, (x) => x.text.trim() !== "" || x === anchor)?.text ?? "").trim();
    const says = anchor === null ? null : { title: read(anchor.attrs["data-tip"]!), line: read(anchor.attrs["data-tip-line"] ?? ""), finger: fingerOn(anchor), wiki: wikiOf(anchor) };
    return [{ form, page, glyph, text: beside.length > 24 ? "" : beside, place: placeOf(e), says }];
  });
}

export const isNumber = (s: Sign): boolean => s.glyph === null && NUMBER.test(s.text);
/** How many words an explanation has under its title, and how many sentences. */
export const wordsIn = (line: string): number => (line.match(/[\p{L}\p{N}][\p{L}\p{N}'’+-]*/gu) ?? []).length;
export const sentencesIn = (line: string): number => (line.trim() === "" ? 0 : line.replaceAll("no. ", "no ").trim().split(/(?<=[.!?])\s+/).length);

// ---- the pages ---------------------------------------------------------------------------------------------------------

const DECK: readonly CardKey[] = ["headbutt", "brace", "coal_shovel", "rivet_gun", "headbutt", "brace", "headbutt", "brace"];
const at = (inner: GameState): LtState => ({ inner, seam: [] });

/** A fight with four cards coupled and none of its foes, for foes to be put in. */
const train = (): GameState =>
  edit(fightStart(game, { caseId: fight("a1_paint"), deck: DECK.map((k) => ({ card: card(k), tier: 0 })), relics: [], hp: 60, maxHp: 80, flatcars: 6, seed: 11 }), (es, t) => {
    for (const uid of es.enc.piles.hand.slice(0, 4).map((h) => h.uid as number)) {
      es.enc.piles.hand = es.enc.piles.hand.filter((h) => (h.uid as number) !== uid);
      es.enc.piles.exhausted.push(uid as never);
      t.cars[String(t.order.length + 1)] = uid;
      t.order.push(uid);
    }
    t.lastRun = Object.fromEntries(t.order.map((uid, i) => [String(uid), i]));
    t.lastBlock = { [String(t.order[1])]: 4 };
    es.enc.enemies.splice(0);
  }, game);

/** A foe come in and ready to act, by its kind and the move it is about to make. */
function comes(es: EncSim, t: TrainState, kind: string, move: string | null): number {
  addEnemy(es, enemyId(kind), { origin: arrivalOrigin(es, enemyId(kind)), cast: null, ownStep: null, from: null });
  const e = es.enc.enemies.at(-1)!;
  const def = game.content.enemies[enemyId(kind)]!;
  const a = def.pattern.actions.find((x) => x.id === move) ?? def.pattern.actions[0]!;
  e.justIn = false;
  e.intent = { ...e.intent!, action: a.id };
  // A move of what it does where it stands: aboard the third carriage.
  if (/"(tip|kick|car:mine)"/.test(JSON.stringify(a.effect))) t.boarders["3"] = e.uid as number;
  return e.uid as number;
}

/** Each page by its name, as a state to load: every move of every foe, every status, everything a carriage bears. */
export function states(): readonly (readonly [string, LtState])[] {
  const base = train();
  const moves = Object.values(game.content.enemies).flatMap((def) =>
    def.pattern.actions.map((a) => [`foe ${String(def.id)}: ${a.name}`, at(edit(base, (es, t) => void comes(es, t, String(def.id), a.id), game))] as const),
  );
  const [front, second, third, back] = [1, 2, 3, 4] as const;
  const marked = (name: string, change: (es: EncSim, t: TrainState) => void): readonly [string, LtState] => [
    name,
    at(
      edit(base, (es, t) => {
        comes(es, t, "heeler", null);
        comes(es, t, "yard_bull", null);
        change(es, t);
      }, game),
    ),
  ];
  const on = (t: TrainState, f: number): string => String(t.cars[String(f)]);
  const all = Object.fromEntries((game.statuses ?? []).map((s) => [s.id, 2]));
  return [
    ...moves,
    marked("statuses", (es) => {
      Object.assign(es.enc.player.statuses, all);
      for (const e of es.enc.enemies) Object.assign(e.statuses, all);
      es.enc.player.block = 7;
      es.enc.enemies[0]!.block = 5;
    }),
    marked("carriages alight, with cows", (_, t) => {
      t.alight[on(t, front)] = 1;
      t.alight[on(t, second)] = 2;
      t.cows[on(t, third)] = 3;
    }),
    marked("carriages held back", (_, t) => {
      t.drag = 1;
      t.resting.push(t.cars[String(second)]!);
      t.boarders[String(back - 1)] = 2;
    }),
    marked("a foe the train fells once it has struck", (es) => void (es.enc.enemies[0]!.hp = 1)),
    [
      "the Devil felled, and up again",
      at(
        edit(base, (es, t) => {
          comes(es, t, "devil", null);
          es.enc.enemies[0]!.hp = 1;
        }, game),
      ),
    ],
  ];
}

/** Every page there is of a form, drawn. */
export function* pagesOf(form: Form): Generator<{ readonly page: string; readonly signs: readonly Sign[] }> {
  const kind = form === "desk" ? "mouse" : "touch";
  const size = SIZE[form];
  const drawn = (page: string, id: string, then?: Parameters<typeof drawnAt>[4]) => ({ page, signs: signsOn(redrawOver(drawnAt(id, size, form, kind, then).store, size, form), form, page) });
  for (const f of scripted) if (!/-blow-/.test(f.id)) yield drawn(f.id, f.id);
  const inFight = scripted.find((f) => f.id === "fight-three-places")!.id;
  yield drawn("the working", inFight, (store) => void store.send({ kind: "local", msg: { t: "details", on: true } } as never));
  for (const [page, state] of states())
    yield drawn(page, inFight, (store) => {
      store.loadFixture(state);
      store.settleNow();
    });
}

// ---- the table -----------------------------------------------------------------------------------------------------------

const n = (s: string): string => s.replace(/\d+/g, "n");

/** The signs as one table, a row for each picture, place and thing said. */
export function table(signs: readonly Sign[]): string {
  const rows = new Map<string, Sign[]>();
  for (const s of signs) {
    if (s.says !== null && s.glyph === null && !isNumber(s)) continue;
    const key = [s.glyph ?? (isNumber(s) ? "(number)" : n(s.text)), s.place, n(s.says?.title ?? "")].join("|");
    rows.set(key, [...(rows.get(key) ?? []), s]);
  }
  const titles = (g: string): string[] => [...new Set(signs.flatMap((s) => (s.glyph === g && s.says !== null ? [n(s.says.title)] : [])))];
  const glyphsOf = (title: string): string[] => [...new Set(signs.flatMap((s) => (s.glyph !== null && s.says !== null && n(s.says.title) === title ? [s.glyph] : [])))];
  const few = (xs: readonly string[]): string => (xs.length > 6 ? `${xs.slice(0, 6).join("; ")}; and ${xs.length - 6} more` : xs.join("; "));
  const cell = (s: string): string => s.replaceAll("|", "/").replaceAll("\n", " ");
  const out = [...rows.values()].map((of) => {
    // The longest thing said there is the one held to the rule.
    const s = of.reduce((a, b) => (wordsIn(b.says?.line ?? "") > wordsIn(a.says?.line ?? "") ? b : a));
    const g = s.glyph;
    const forms = [...new Set(of.map((x) => x.form))].join(", ");
    const finger = of.find((x) => x.form === "phone")?.says?.finger ?? (of.some((x) => x.form === "phone") ? "nothing" : "not on a phone's page");
    return {
      by: `${s.place}|${g ?? "~"}`,
      row: `| ${[
        g ?? (isNumber(s) ? "a number" : "a word"),
        cell(s.text),
        s.place,
        g === null ? "" : (client.glyphs as Readonly<Record<string, { readonly title: string } | undefined>>)[g]?.title ?? "",
        s.says === null ? "NOTHING" : `**${cell(s.says.title)}** ${cell(s.says.line)}`,
        s.says === null ? "" : `${wordsIn(s.says.line)} / ${sentencesIn(s.says.line)}`,
        finger,
        s.says?.wiki ?? "",
        g === null ? "" : few(titles(g).filter((t) => t !== n(s.says?.title ?? ""))),
        s.says === null ? "" : few(glyphsOf(n(s.says.title)).filter((x) => x !== g)),
        `${forms}: ${s.page}`,
      ].join(" | ")} |`,
    };
  });
  const head = ["picture", "with it", "where", "in the code", "said when pointed at", "words / sentences", "a finger", "wiki", "the same picture also says", "also said by", "seen on"];
  return [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...out.sort((a, b) => a.by.localeCompare(b.by)).map((x) => x.row)].join("\n");
}
