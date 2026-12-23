// The fight's board: the road in three dimensions behind the page, the numbers on it, and the hand. What it shows and
// what it plays is in board/, which draws no card of its own: this file gives it the rules, the pictures and the cards.

import type { CSSProperties, ReactNode } from "react";
import { Fragment, isValidElement, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { fight, tongue } from "../content/game.ts";
import { FOE_NAMES } from "../content/names.ts";
import { BOARD_WORDS } from "../content/words.ts";
import type { Ev, Fight } from "../fight/index.ts";
import { K, SIDES, endsOf } from "../fight/index.ts";
import type { CardInDeck } from "../../../packages/run/src/types.ts";
import { namespaceOf } from "../../../packages/shell/src/game.ts";
import { readSettings } from "../../../packages/shell/src/session/save.ts";
import { loadsOf } from "./board/loads.ts";
import type { Box, Mounted } from "./board/fight.js";
import { mountFight } from "./board/fight.js";
import { timeline } from "./board/turn.js";
import { Face } from "./board/face.tsx";
import { picturesOf } from "./card.tsx";
import { cardName } from "./engine.ts";
import type { BoardProps, FightBoard } from "./fight.tsx";
import type { PictureName } from "./pictures.tsx";
import { marksOf, pictureOf } from "./pictures.tsx";
import { sound } from "./sound/mouth.ts";

const ROADS = ["dawn", "noon", "sunset"] as const;
/** For a harness that looks at one picture at a time. */
const still = (): boolean => new URLSearchParams(location.search).has("still");

/** What this hand has done once, kept beside the save. */
const DONE = `${namespaceOf("broadside")}.hands`;
const done = (): string[] => (localStorage.getItem(DONE) ?? "").split(" ").filter((x) => x !== "");
const HANDS = {
  knows: (what: string): boolean => done().includes(what),
  learn(what: string): void {
    if (what !== "none" && !HANDS.knows(what)) localStorage.setItem(DONE, [...done(), what].join(" "));
  },
};
const calm = (): boolean => {
  const { motion } = readSettings(localStorage, namespaceOf("broadside"));
  return motion === "reduced" || (motion === "system" && matchMedia("(prefers-reduced-motion: reduce)").matches);
};

/** A picture's marks as text, for what is drawn outside React. */
function markup(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(markup).join("");
  if (!isValidElement<Readonly<Record<string, unknown>> & { readonly children?: ReactNode }>(node)) return "";
  const { children, ...rest } = node.props;
  if (node.type === Fragment) return markup(children);
  const attrs = Object.entries(rest).map(([k, v]) => `${k === "viewBox" ? k : k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${String(v)}"`).join(" ");
  return `<${String(node.type)} ${attrs}>${markup(children)}</${String(node.type)}>`;
}
const svg = (name: string): string => `<svg viewBox="0 0 48 48" aria-hidden="true">${markup(marksOf(name as PictureName))}</svg>`;

function card(s: Fight, uid: string) {
  const { id, level } = s.cards[uid] as CardInDeck;
  const { build } = tongue.card(id, level);
  return { pic: picturesOf(tongue.face(id, level).does)[0] ?? "ticket", name: cardName(id, level), ground: `var(--game-${build}-ground)`, light: `var(--game-${build}-light)` };
}

/** How the hand and the road share the page, in its own pixels. */
function plan(box: BoardProps["box"], cards: number) {
  const phone = box.form === "phone";
  const { w, h } = box.size;
  const bar = phone ? 48 : 56;
  // Every word of the hand can be read as it lies: the cards stand whole and side by side, and are narrower when there are many.
  const gap = phone ? 5 : 9;
  const [from, to] = phone ? [112, w - 142] : [208, w - 222];
  const card = Math.max(phone ? 66 : 96, Math.min(phone ? 112 : 136, (to - from + gap) / Math.max(cards, 1) - gap));
  const tall = phone ? 98 : 174;
  const step = Math.min(card + gap, (to - from - card) / Math.max(cards - 1, 1));
  const mid = phone ? (from + to) / 2 : w / 2;
  const at: Box = { w, h, k: box.scale, x: box.offset.x, y: box.offset.y, phone, free: [w * 0.015, bar + 4, w * 0.985, h - tall - (phone ? 14 : 24)] };
  return { at, card, tall, bar, left: (i: number): number => mid - (step * (cards - 1) + card) / 2 + i * step };
}

function View(props: BoardProps) {
  const see = props.see as Fight;
  const { box, played } = props;
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const board = useRef<Mounted | null>(null);
  const newest = useRef(props);
  newest.current = props;
  const at = plan(box, see.hand.length);
  const phone = box.form === "phone";

  useLayoutEffect(() => {
    const host = root.current;
    if (host === null || canvas.current === null) return;
    const page = host.closest<HTMLElement>(".bs") ?? document.documentElement;
    const cost = (text: string | null, tone: string): void => {
      page.style.setProperty("--turn-costs", text === null ? "none" : `"${text}"`);
      page.style.setProperty("--turn-tone", tone);
    };
    const it = mountFight(host, canvas.current, {
      rules: { ...fight, SIDES, endsOf, loadsOf }, phone, still: still(), svg, card, words: BOARD_WORDS, sound, calm, ...HANDS,
      name: (kind) => (FOE_NAMES as Readonly<Record<string, string>>)[kind] ?? kind,
      pay: ({ item: { pay: [u] } }) => ({ pic: pictureOf(u?.v ?? "") ?? "gold", n: `${u?.v === "loud" ? "+" : ""}${typeof u?.["n"] === "number" ? u["n"] : 1}` }),
      act: (key) => newest.current.act(key),
      clock: () => newest.current.clock(),
      onPlan: (_s, fc, sums) => cost(fc.over === "won" ? "✓" : sums.me.n === 0 ? "0" : `−${sums.me.n}`, fc.over === "won" || sums.me.n === 0 ? "#0a7a4c" : "#e0143c"),
    });
    board.current = it;
    (globalThis as { board?: Mounted }).board = it;
    const keys = (e: KeyboardEvent): void => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[data-page="look"], [role="dialog"]') !== null) return;
      if (it.key(e.key)) e.preventDefault();
    };
    addEventListener("keydown", keys);
    return () => {
      removeEventListener("keydown", keys);
      it.dispose();
      board.current = null;
    };
  }, [phone]);

  useLayoutEffect(() => board.current?.layout(at.at), [box, phone]);

  // The state it stands on, and the turn that plays.
  const was = useRef<{ see: Fight; phone: boolean } | null>(null);
  const n = useRef(played?.n ?? 0);
  useEffect(() => {
    const it = board.current;
    if (it === null) return;
    const before = was.current?.phone === phone ? was.current.see : null;
    const begun = played !== null && played.n !== n.current && played.step.kind === "end" && props.clock() !== null;
    n.current = played?.n ?? 0;
    if (before !== see || !begun) it.show(see, { where: ROADS[(see.act - 1) % ROADS.length] ?? "dawn", fresh: before === null || before.fight !== see.fight || see.turn < before.turn });
    if (begun) it.play(see, played.step.events as readonly Ev[], played.step.loads, props.next as Fight | null);
    was.current = { see, phone };
  }, [see, played?.n, phone]);

  const late = see.turn - K.LONG + 1;
  return (
    <div ref={root} className="bf" data-control="board" style={{ inset: "auto", left: 0, top: -at.bar, width: box.size.w, height: box.size.h, "--top": `${at.bar + (phone ? 10 : 16)}px` } as CSSProperties}>
      {createPortal(<canvas ref={canvas} key={String(phone)} data-board="" style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh" }} />, props.under())}
      <div className="bf-turn" style={{ top: at.bar + 10 }}>
        {late > 0 && <span className="loud">{BOARD_WORDS.louder(late)}</span>}
        <span>{BOARD_WORDS.turn(see.turn)}</span>
      </div>
      <div className="bf-hand">
        {see.hand.map((uid, i) => {
          const c = see.cards[uid] as CardInDeck;
          return <div key={uid} className="bf-card" data-uid={uid} data-hand={uid} role="button" tabIndex={0} aria-label={cardName(c.id, c.level)} style={{ left: at.left(i), animationDelay: `${i * 0.05}s` }}><Face id={c.id} level={c.level} w={at.card} h={at.tall} short={phone} /></div>;
        })}
      </div>
    </div>
  );
}

const piled = (s: Fight, uids: readonly string[]): CardInDeck[] => uids.flatMap((uid) => s.cards[uid] ?? []);

export const board: FightBoard = {
  View,
  ms: (step) => (step.kind === "end" ? Math.round(timeline(step.events as readonly Ev[], step.loads).total * 1000) : 0),
  piles(see) {
    const s = see as Fight;
    return { draw: piled(s, s.draw), gone: piled(s, s.gone) };
  },
};
