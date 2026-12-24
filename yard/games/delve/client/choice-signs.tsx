// What a choice at an event takes and gives, as signs on stakes before the thing it is (places.tsx). As asked, 2026-12-24:
// "a tag on the anvil says what it takes, a plate what it gives"; price and gain in one line, "+" on all that is got, and a
// card as "a small card with its name on it, 16 px and whole, as large as the place lets; the pluses behind the name". What
// is taken stands on a paper tag, as a price does at the stall, and what is given on enamel. A gamble's ways stand side by
// side, each as wide as it is likely, over a block for each of its chances.

import type { CSSProperties, ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Nugget } from "./bar.tsx";
import { Pluses, Still, frameCell, usePixels } from "./card.tsx";
import { PRESS, enamel } from "./enamel.ts";
import type { EventChoiceView, Sign } from "./event.ts";
import type { GlyphName } from "./shape.tsx";
import { Cells } from "./painted.tsx";
import { INK, cardFrame } from "./skin.tsx";
import { holds } from "./skin/door.ts";
import { nameEms } from "./type.ts";
import { PRICE_TAG } from "./views.tsx";
import { cardFaceAt } from "./wiki.tsx";

type Form = "desk" | "phone";

/** The signs' measures, in px: the room they have before their thing, how high a sign and a chance's block are, the widest a chance is, a number, and a card's name with its line, the largest that fits; between two signs, and in one. */
const SIZE = {
  desk: { room: 108, high: 56, chance: 11, widest: 116, px: 30, names: [[19, 23], [16, 19]], gap: 10, pad: 9, point: 10 },
  phone: { room: 74, high: 36, chance: 7, widest: 72, px: 19, names: [[17, 20], [16, 19]], gap: 4, pad: 4, point: 7 },
} as const;
/** The room before a thing for its signs. It goes by the page alone, so the things of a place stand where they stood however its choices read. */
export const signsRoom = (form: Form): number => SIZE[form].room;

const GLYPH = { hp: "health", gold: "gold", raise: "forge" } as const satisfies Record<string, GlyphName>;
/** A sign's own size beside a number `px` high. */
const beside = (px: number): number => Math.round(px * 1.1);
const signed = (n: number): string => `${n < 0 ? "−" : "+"}${Math.abs(n)}`;
const losing = (gets: readonly Sign[]): boolean => gets.some((g) => "n" in g && g.n < 0);
/** A sign for what reads the page: what it is, and how much of it. */
const saysOf = (s: Sign): string => ("n" in s ? `${s.k}:${s.n}` : s.k === "card" ? `card:${s.card}:${s.tier}` : s.k === "goes" ? `card:${s.card === null ? "" : `${s.card.id}:${s.card.tier}`}` : s.rare ? "rare" : "keepsake");

/** So much of a thing, or a keepsake; `gives`: with what tells that it is got, or lost. */
function Much(props: { readonly of: Exclude<Sign, { readonly k: "card" | "goes" }>; readonly px: number; readonly gives: boolean }): ReactNode {
  const { of, px, gives } = props, size = beside(px);
  if (of.k === "keepsake") return <>{gives && <span>+</span>}<Glyph name="relic" size={size + 2} /></>;
  return <>{of.k === "ore" ? <Nugget metal={of.metal} size={size} /> : <Glyph name={GLYPH[of.k]} size={size} />}<span>{gives ? signed(of.n) : Math.abs(of.n)}</span></>;
}

/** A name's width at `px`, in px. */
const wide = (words: string, px: number): number => nameEms(words) * px * 1.03;
/** A card's name in lines `room` px wide at `px`: broken at its spaces and after a hyphen, and before its pluses where they do not fit beside its last word. */
function linesOf(name: string, px: number, room: number): readonly string[] {
  const words = name.split(/(?<=[ -])/).flatMap((word) => (wide(word.trim(), px) <= room ? [word] : word.split(/(?=\+)/).reduce<string[]>((all, x) => (x === "+" && all.length > 1 ? [...all.slice(0, -1), `${all.at(-1)}+`] : [...all, x]), [])));
  return words.reduce<string[]>((all, word) => {
    const last = all.at(-1);
    return last !== undefined && wide(`${last}${word}`.trim(), px) <= room ? [...all.slice(0, -1), `${last}${word}`] : [...all, word];
  }, []).map((x) => x.trim());
}

/** A small card's edge, the room beside its name, and the room round it on its tag or its plate. */
const EDGE = 2, SIDE = 3, CARD_IN = 3;
/** How high a small card is: a tag or a plate that holds one takes all of the signs' room. */
export const cardHigh = (form: Form): number => signsRoom(form) - 2 * CARD_IN;
/** A small card named `name`, `h` high and `most` wide at most: no wider than its name, or than its picture is whole. */
export function smallCard(name: string, most: number, h: number, form: Form): { readonly w: number; readonly px: number; readonly line: number; readonly lines: readonly string[]; readonly pic: number; /** Whether each line of its name has the room. */ readonly whole: boolean } {
  const room = most - 2 * (EDGE + SIDE), tried = SIZE[form].names.map(([px, line]) => {
    const lines = linesOf(name, px, room), long = Math.max(...lines.map((x) => wide(x, px))), pic = h - 2 * EDGE - lines.length * line;
    return { w: Math.min(most, Math.ceil(Math.max(long + 2 * SIDE, 2 * pic)) + 2 * EDGE), px, line, lines, pic, whole: long <= room };
  });
  return tried.find((x) => x.whole && x.lines.length <= 2) ?? tried.at(-1)!;
}

type Read = Pick<EventChoiceView, "walk" | "bet" | "pays" | "ways">;
type OfCard = Extract<Sign, { readonly k: "card" | "goes" }>;
const isCard = (x: Sign): x is OfCard => x.k === "card" || x.k === "goes";
/** The card a sign is of; null where she has none to give. */
const cardOf = (x: OfCard): { readonly id: string; readonly tier: number } | null => (x.k === "card" ? { id: x.card, tier: x.tier } : x.card);

/** How wide a + is that stands alone, in ems. */
const PLUS_EM = 0.6;
/** How a choice's signs are laid in `w` px: what the others leave for a card or for the ways of a gamble, how wide each chance of a gamble is, and how large its numbers are, one size for all of them, so that no way looks the larger for it. */
export function laidIn(c: Read, w: number, form: Form): { readonly left: number; readonly cell: number; readonly px: number } {
  const s = SIZE[form], gets = c.bet ? [] : (c.ways[0]?.gets ?? []);
  const number = (x: Sign, gives: boolean): number => (gives ? ("n" in x ? nameEms(signed(x.n)) : PLUS_EM) : "n" in x ? nameEms(String(Math.abs(x.n))) : 0);
  const taken = (x: Sign, gives: boolean): number => (isCard(x) ? 2 * CARD_IN + (gives ? number(x, true) * s.px + 3 : s.point) : beside(s.px) + 5 + number(x, gives) * s.px + 2 * s.pad + (gives ? (x.k === "keepsake" && x.rare ? s.point : 0) : s.point));
  const row = [...c.pays.map((x) => taken(x, false)), ...gets.map((x) => taken(x, true))];
  const left = Math.floor(w - row.reduce((a, n) => a + n + s.gap, c.bet ? 0 : -s.gap));
  const chances = c.ways.reduce((n, x) => n + x.chances, 0), cell = Math.min(s.widest, Math.floor((left - 3 * (chances - 1)) / Math.max(1, chances)));
  const fits = c.ways.flatMap((x) => (!c.bet || x.gets.length === 0 ? [] : [Math.floor((x.chances * cell + 3 * (x.chances - 1) - 9) / x.gets.reduce((n, g) => n + 1.1 + number(g, true), 0))]));
  return { left, cell, px: Math.min(s.px, ...fits) };
}

/** A card small: its name whole, over its picture, in the metal of its level. */
function Named(props: { readonly of: OfCard; readonly most: number; readonly h: number; readonly form: Form; readonly held: readonly string[] }) {
  const { h, form } = props, is = cardOf(props.of), face = is === null ? null : cardFaceAt(is.id, is.tier, props.held);
  if (is === null || face === null) return <Glyph name="card" size={beside(SIZE[form].px)} />;
  const { w, px, line, lines, pic } = smallCard(titleOf(face), props.most, h, form);
  return (
    <span data-sign-card={is.id} style={{ ...cardFrame(is.tier), display: "block", flex: "none", width: w, height: h, boxSizing: "border-box", border: `${EDGE}px solid var(--card-frame)`, background: "var(--paper)", color: "var(--on-paper)", overflow: "hidden" }}>
      <span data-small-name="" style={{ display: "block", fontSize: px, lineHeight: `${line}px`, textAlign: "center" }}>
        {lines.map((x) => (
          <span key={x} style={{ display: "block" }}>
            {x.replace(/\++$/, "")}
            {x.endsWith("+") && <Pluses of={face} />}
          </span>
        ))}
      </span>
      <Still card={is.id} w={w - 2 * EDGE} h={pic} sign={<Glyph name={face.glyph ?? "card"} size={pic} />} />
    </span>
  );
}

/** What it stands on, down to the ground. */
function Stake(props: { readonly high: number }) {
  const px = usePixels(), cell = frameCell(px, useForm() === "phone"), cells = Math.max(1, Math.round(props.high / cell));
  return (
    <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: "100%", marginLeft: -3 * cell, marginTop: -2, zIndex: -1 }}>
      <Cells of={holds(`post:${cells}`)} cell={cell} />
    </span>
  );
}

const ROW: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", whiteSpace: "nowrap" };
/** The corner a rare card has, on a rare keepsake's plate. */
const RARE: CSSProperties = { position: "absolute", top: 0, right: 0, clipPath: "polygon(0 0, 100% 0, 100% 100%, 75% 100%, 75% 75%, 50% 75%, 50% 50%, 25% 50%, 25% 25%, 0 25%)", background: "var(--rarity-rare)" };

/**
 * One choice's signs, no wider than `w`, from the top of their room (`signsRoom`) down; under them are `under` px to the page's
 * foot, where their stakes end. The road's is the sign of a press, an arrow along it.
 */
export function ChoiceSigns(props: { readonly c: Read; readonly w: number; readonly under: number; readonly form: Form; readonly held: readonly string[]; readonly pale: boolean }): ReactNode {
  const { c, w, form, held } = props, s = SIZE[form], { left, cell, px } = laidIn(c, w, form);
  const stake = (high: number) => <Stake high={s.room - high + props.under} />;
  const small = (of: OfCard, h: number) => <Named of={of} most={left} h={h} form={form} held={held} />;
  return (
    <span className="display" data-signs="" style={{ position: "relative", isolation: "isolate", display: "flex", alignItems: "flex-start", justifyContent: "center", gap: s.gap, height: s.room, fontSize: s.px, lineHeight: 1, ...(props.pale ? { opacity: 0.55, filter: "saturate(.35)" } : {}) }}>
      {c.walk && (
        <span {...PRESS} style={{ ...ROW, position: "relative", height: s.high, minWidth: 1.4 * s.high }}>
          <Arrow size={Math.round(s.high * 0.56)} />
          {stake(s.high)}
        </span>
      )}
      {c.pays.map((x, i) => {
        const high = isCard(x) ? s.room : s.high;
        return (
          <span key={`takes${i}`} data-takes={saysOf(x)} style={{ position: "relative", display: "block" }}>
            <span style={{ ...PRICE_TAG, ...ROW, gap: 3, height: high, lineHeight: 1, padding: isCard(x) ? `${CARD_IN}px ${CARD_IN}px ${CARD_IN}px ${CARD_IN + s.point}px` : `0 ${s.pad}px 0 ${s.pad + s.point}px`, clipPath: `polygon(${s.point}px 0, 100% 0, 100% 100%, ${s.point}px 100%, 0 50%)` }}>
              {isCard(x) ? small(x, cardHigh(form)) : <Much of={x} px={s.px} gives={false} />}
            </span>
            {stake(high)}
          </span>
        );
      })}
      {!c.bet && (c.ways[0]?.gets ?? []).map((x, i) => {
        const high = isCard(x) ? s.room : s.high, rare = x.k === "keepsake" && x.rare;
        return (
          <span key={`gives${i}`} data-gives={saysOf(x)} style={{ ...ROW, position: "relative", gap: 3, height: high, padding: isCard(x) ? 1 : `0 ${s.pad + (rare ? s.point : 0)}px 0 ${s.pad}px`, ...enamel(losing([x]) ? "hot" : "iron"), ...(rare ? { boxShadow: "inset 0 0 0 2px var(--rarity-rare)" } : {}) }}>
            {isCard(x) ? <><span>+</span>{small(x, cardHigh(form))}</> : <Much of={x} px={s.px} gives />}
            {rare && <span aria-hidden="true" style={{ ...RARE, width: 1.6 * s.point, height: 1.6 * s.point }} />}
            {stake(high)}
          </span>
        );
      })}
      {c.bet && (
        <span style={{ position: "relative", display: "flex", gap: 3 }}>
          {c.ways.map((x, i) => (
            <span key={i} data-way={x.chances} style={{ display: "flex", flexDirection: "column", gap: 3, width: x.chances * cell + 3 * (x.chances - 1) }}>
              <span data-gives={x.gets.map(saysOf).join(" ")} style={{ ...ROW, gap: 3, height: s.high, fontSize: px, ...enamel(losing(x.gets) ? "hot" : "iron"), ...(x.gets.length === 0 ? { background: INK.coal, boxShadow: "none" } : {}) }}>
                {x.gets.map((g, k) => (isCard(g) ? <span key={k}>+{small(g, s.high - 2 * CARD_IN)}</span> : <Much key={k} of={g} px={px} gives />))}
              </span>
              <span aria-hidden="true" style={{ display: "flex", gap: 3 }}>
                {Array.from({ length: x.chances }, (_, n) => <span key={n} style={{ flex: 1, height: s.chance, boxSizing: "border-box", background: losing(x.gets) ? "var(--hot)" : x.gets.length === 0 ? INK.coal : INK.lamp, border: `1px solid ${INK.coal}` }} />)}
              </span>
            </span>
          ))}
          {stake(s.high + 3 + s.chance)}
        </span>
      )}
    </span>
  );
}

/** An arrow along the road, in blocks. */
export function Arrow(props: { readonly size: number }) {
  return (
    <svg aria-hidden="true" width={props.size} height={props.size} viewBox="0 0 12 12" shapeRendering="crispEdges" style={{ display: "block" }}>
      <path d="M0 5h7V2h2v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-2V7H0Z" fill="currentColor" />
    </svg>
  );
}
