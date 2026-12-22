// A card as the player sees it, and an artifact's badge: drawn from the rules alone, so a new card needs no picture of
// its own.

import type { CSSProperties, ReactNode } from "react";
import { useContext, useLayoutEffect, useRef } from "react";
import { ARTIFACTS } from "../content/artifacts.ts";
import { CARDS } from "../content/cards.ts";
import { tongue } from "../content/game.ts";
import { CARD_WORDS, PILE_WORDS } from "../content/words.ts";
import type { Span } from "../rules/verbs.ts";
import type { Artifact, Use } from "../rules/types.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ExplainContext } from "../../../packages/shell/src/ui/explain.ts";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import type { TipProps } from "../../../packages/shell/src/ui/Tip.tsx";
import { useThing } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { cardName } from "./engine.ts";
import type { PictureName } from "./pictures.tsx";
import { Picture, marksOf, pictureOf } from "./pictures.tsx";
import { BADGE_INKS, ink } from "./theme.ts";

/** Text as large as its box allows, between two sizes. */
export function Fit(props: { readonly children: ReactNode; /** The text, to know when to measure again. */ readonly of: string; readonly most: number; readonly least: number; readonly className?: string; readonly style?: CSSProperties }) {
  const at = useRef<HTMLDivElement>(null);
  const fonts = useFontsIn();
  useLayoutEffect(() => {
    const el = at.current;
    if (el === null) return;
    let size = props.most;
    const set = (): void => void (el.style.fontSize = `${size}px`);
    set();
    while (size > props.least && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) {
      size -= 0.5;
      set();
    }
  }, [props.of, props.most, props.least, fonts]);
  return <div ref={at} className={props.className} style={props.style}>{props.children}</div>;
}

/** A verb of the wheel is drawn as what it does there. */
const flat = (uses: readonly Use[]): readonly Use[] => uses.flatMap((u) => (Array.isArray(u["does"]) ? [...flat(u["does"] as readonly Use[]), u] : [u]));

/** What a card's or an artifact's verbs are drawn as, the first one largest: a honk that does more is drawn as that. */
export function picturesOf(uses: readonly Use[]): PictureName[] {
  const all = [...new Set(flat(uses).flatMap((u) => pictureOf(u.v) ?? []))];
  return [...all.filter((n) => n !== "hit"), ...all.filter((n) => n === "hit")].slice(0, 3);
}

/** A hit is drawn once for each time it lands. */
const timesOf = (uses: readonly Use[]): number => Math.min(6, Math.max(1, ...uses.map((u) => (u.v === "hit" && typeof u["times"] === "number" ? u["times"] : 1))));

/** What a card gives at the wheel in place of what it says, drawn in the corner of its picture. */
const wheelOf = (id: string): "turn" | "thrust" | null => (tongue.face(id, 0).cost === null ? null : ((CARDS as Readonly<Record<string, { readonly wheel?: "turn" | "thrust" }>>)[id]?.wheel ?? null));

/** The box the picture of a card is drawn in. */
const SCENE = { w: 120, h: 58 };
const wave = (y: number, by: number): string => `M-6 ${y}q8 ${-by} 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0V70H-6Z`;

function Scene(props: { readonly id: string; readonly level: number; readonly build: string }) {
  const { does } = tongue.face(props.id, props.level);
  const names = picturesOf(does);
  const times = names[0] === "hit" ? timesOf(does) : 1;
  const wheel = wheelOf(props.id);
  const tone = (part: string): string => `var(--game-${props.build}-${part})`;
  const at = (name: PictureName, x: number, y: number, size: number, key: string, opacity = 1): ReactNode => (
    <g key={key} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 48})`} opacity={opacity}>{marksOf(name)}</g>
  );
  const [first = "ticket", ...others] = names;
  const main = others.length === 0 ? 60 : 46;
  // Hits stand in a loose salvo, two abreast.
  const salvo = Array.from({ length: times }, (_, i) => ({ x: main + (i % 2 === 0 ? -9 : 9) + (Math.floor(i / 2) % 2 === 0 ? 0 : 5), y: 27 + (Math.floor(i / 2) - (Math.ceil(times / 2) - 1) / 2) * 15 + (i % 2) * 5 }));
  return (
    <svg className="bs-scene" viewBox={`0 0 ${SCENE.w} ${SCENE.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ color: tone("light"), "--cut": tone("low"), background: tone("ground") } as CSSProperties}>
      <circle cx={98} cy={12} r={26} fill={tone("light")} opacity={0.13} />
      <path d={wave(38, 5)} fill={tone("low")} opacity={0.55} />
      <path d={wave(47, 4)} fill={tone("low")} />
      {times > 1 ? salvo.map((p, i) => at(first, p.x, p.y, times > 4 ? 19 : 23, `s${i}`)) : at(first, main, 28, 42, "main")}
      {others.map((name, i) => at(name, others.length === 1 ? 88 : 80 + i * 22, others.length === 1 ? 31 : 24 + i * 12, others.length === 1 ? 27 : 21, name, 0.92))}
      {wheel !== null && <g><circle cx={108} cy={12} r={9} fill={tone("low")} />{at(wheel === "turn" ? "bend" : "speed", 108, 12, 11, "wheel")}</g>}
    </svg>
  );
}

export type FaceProps = {
  readonly id: string;
  readonly level: number;
  readonly w: number;
  /** Marks what the last upgrade changed. */
  readonly fresh?: boolean;
  /** How many of them there are, when it stands for more than one. */
  readonly count?: number;
};

/** A card's words, a sentence a line, with the marks of the last upgrade kept. */
export function linesOf(spans: readonly Span[]): Span[][] {
  const lines: Span[][] = [[]];
  for (const { text, changed } of spans) {
    text.split(/(?<=\.) /).forEach((piece, i) => {
      if (i > 0) lines.push([]);
      if (piece !== "") lines.at(-1)?.push({ text: piece, changed });
    });
  }
  return lines.filter((line) => line.length > 0);
}

/** How tall a card is for its width. */
export const TALL = 1.4;

export function CardFace({ id, level, w, fresh = false, count = 1 }: FaceProps) {
  const c = tongue.card(id, level);
  const small = w < 130;
  return (
    <span className="bs-card" data-card={id} data-rarity={c.rarity} data-small={small} style={{ width: w, height: Math.round(w * TALL), "--w": `${w}px`, "--edge": `var(--game-edge-${c.rarity})`, "--low": `var(--game-${c.build}-low)` } as CSSProperties}>
      <span className="bs-card-in">
        <span className="bs-card-head">
          {c.cost !== null && <b className="bs-cost" data-fresh={fresh && c.costChanged}>{c.cost}</b>}
          <Fit of={cardName(id, level)} className="bs-card-name" most={w * 0.118} least={10}>{cardName(id, level)}</Fit>
        </span>
        <Scene id={id} level={level} build={c.build} />
        <Fit of={c.text} className="bs-card-text" most={Math.min(23, w * (small ? 0.135 : 0.108))} least={small ? 11 : 12}>
          <span>{linesOf(c.spans).map((line, i) => <span key={i} className="bs-line">{line.map((s, j) => <span key={j} data-fresh={fresh && s.changed}><Words text={s.text} /></span>)}</span>)}</span>
        </Fit>
        <span className="bs-pips">{Array.from({ length: { starter: 0, common: 1, uncommon: 2, rare: 3, curse: 0 }[c.rarity] }, (_, i) => <i key={i} />)}</span>
      </span>
      {count > 1 && <b className="bs-count">{count}</b>}
    </span>
  );
}

/** What the card becomes: in words when it is pointed at, whole when the explanation is held. */
function Becomes(props: { readonly id: string; readonly level: number }) {
  const at = useContext(ExplainContext);
  const phone = useForm() === "phone";
  const { id, level } = props;
  if (!tongue.card(id, level).more) return null;
  if (at?.held === true) return <div style={{ marginTop: 4 }}><CardFace id={id} level={level + 1} w={phone ? 112 : 168} fresh /></div>;
  const next = tongue.card(id, level + 1);
  const costs = next.costChanged && next.cost !== null ? `${CARD_WORDS.costs(next.cost)} ` : "";
  return <div><Words text={CARD_WORDS.upgraded(`${costs}${next.text}`)} /></div>;
}

/** What a card says when pointed at, and shows when held: a right click, or a long press. */
export function useCardTip(id: string, level: number): TipProps {
  const c = tongue.card(id, level);
  const wheel = wheelOf(id);
  return useThing(`c:${id}`, {
    title: `${cardName(id, level)} · ${CARD_WORDS.rarity[c.rarity]}`,
    line: [wheel === null ? "" : CARD_WORDS.wheel[wheel], !c.more && level > 0 ? `${PILE_WORDS.most}.` : ""].filter((x) => x !== "").join(" "),
    extra: { key: `becomes-${id}-${level}`, node: <Becomes id={id} level={level} /> },
  });
}

/** A number that stays the same for the same word. */
const number = (s: string): number => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

/** An artifact: a round badge with what it does, notched when it waits for a moment, in an ink of its own. */
export function Badge(props: { readonly id: string; readonly size: number; readonly count?: number | undefined }) {
  const a = (ARTIFACTS as Readonly<Record<string, Artifact>>)[props.id];
  const uses = [...(a?.always ?? []), ...(a?.when ?? []).flatMap((h) => h.does), ...(a?.dock ?? []).flatMap((b) => b.does)];
  const [first = "find", second] = picturesOf(uses);
  const waits = a?.when !== undefined;
  const color = ink(BADGE_INKS[number(props.id) % BADGE_INKS.length] ?? "violet");
  return (
    <span className="bs-badge" style={{ width: props.size, height: props.size, color, "--cut": ink("abyss") } as CSSProperties}>
      <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
        {waits ? <path d="M32 2L58 17V47L32 62L6 47V17Z" fill={ink("abyss")} stroke="currentColor" strokeWidth={3.5} strokeLinejoin="round" /> : <circle cx={32} cy={32} r={29} fill={ink("abyss")} stroke="currentColor" strokeWidth={3.5} />}
        <g transform={second === undefined ? "translate(14 14) scale(0.75)" : "translate(12 11) scale(0.62)"}>{marksOf(first)}</g>
        {second !== undefined && <g transform="translate(34 34) scale(0.4)" style={{ color: ink("paper") }}>{marksOf(second)}</g>}
      </svg>
      {props.count !== undefined && props.count > 0 && <b>{props.count}</b>}
    </span>
  );
}

/** The cards and artifacts that verbs name: what a player must be able to look at before saying yes. */
export const namedIn = (uses: readonly Use[]): string[] => [...new Set(uses.flatMap((u) => ((u.v === "card" || u.v === "gain") && typeof u["id"] === "string" ? [u["id"]] : [])))];

/** Named cards as they look, for an explanation. */
export const Named = (props: { readonly ids: readonly string[] }) => <div style={{ display: "flex", gap: 8, marginTop: 6 }}>{props.ids.filter((id) => id in CARDS).map((id) => <CardFace key={id} id={id} level={0} w={108} />)}</div>;

export function useArtifactTip(id: string): TipProps {
  const cards = namedIn(((ARTIFACTS as Readonly<Record<string, Artifact>>)[id]?.when ?? []).flatMap((h) => h.does));
  return useThing(`r:${id}`, { title: tongue.name(id), line: tongue.artifactWords(id), ...(cards.length > 0 ? { extra: { key: `named-${id}`, node: <Named ids={cards} /> } } : {}) });
}
