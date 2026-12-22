// What every page is made of: the sea behind it, the run bar over it, the corner where the player goes on or takes a
// step back, and the strips things are chosen from.

import type { CSSProperties, ReactNode } from "react";
import { createPortal } from "react-dom";
import { tongue } from "../content/game.ts";
import { BAR_WORDS, PILE_WORDS, UNDO_WORDS } from "../content/words.ts";
import type { Held } from "../rules/types.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { DesignBox, Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipProps } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { Badge, useArtifactTip } from "./card.tsx";
import type { Purse, Shape } from "./engine.ts";
import { actName } from "./engine.ts";
import type { Look } from "./local.ts";
import type { PictureName } from "./pictures.tsx";
import { Picture } from "./pictures.tsx";
import { Voices } from "./voices.tsx";

export type Props = ViewProps<Shape>;
export const isPhone = (box: DesignBox): boolean => box.form === "phone";
/** The run bar's height, in the page's own pixels. */
export const barOf = (box: DesignBox): number => (isPhone(box) ? 48 : 56);

/** The layer behind the page, which fills the whole window: the page itself stands in a box of fixed shape. */
export function under(): HTMLElement {
  let at = document.getElementById("under");
  if (at === null) {
    at = document.createElement("div");
    at.id = "under";
    document.body.prepend(at);
  }
  return at;
}

/** Depth lines round a shoal, drawn once each at its own size. */
const shoal = (x: number, y: number, turn: number, sizes: readonly number[]): ReactNode =>
  sizes.map((s) => <path key={`${x}-${s}`} d="M-50 -8C-42 -36 -8 -44 16 -34S58 -14 48 12S6 40 -20 36S-58 18 -50 -8Z" transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`} vectorEffect="non-scaling-stroke" />);

function Sea() {
  return (
    <svg className="bs-sea" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="var(--game-sea)" opacity={0.5}>{shoal(1330, 210, 14, [4.6])}{shoal(230, 700, -30, [4.2])}</g>
      <g fill="none" stroke="var(--game-shoal)" strokeWidth={1.4} opacity={0.75}>
        {shoal(1330, 210, 14, [1.4, 2.4, 3.5, 4.6, 6])}
        {shoal(230, 700, -30, [1.2, 2.2, 3.2, 4.2, 5.6])}
        {shoal(820, 980, 8, [1.6, 2.8, 4])}
      </g>
    </svg>
  );
}

export function Undo() {
  const store = useStore();
  const depth = useSnap().shell.undoDepth;
  const why = UNDO_WORDS[store.nothingToUndo()];
  const tip = useTip({ ...UNDO_WORDS.can, line: depth > 0 ? UNDO_WORDS.can.line : `${why}.`, key: "Ctrl+Z" });
  return (
    <button type="button" className="bs-undo" {...tip} data-control="undo" disabled={depth === 0} onClick={() => store.send({ kind: "undo" })}>
      <Picture name="undo" size={20} />
      <span>{UNDO_WORDS.word}{depth === 0 && <small>{why}</small>}</span>
    </button>
  );
}

/** The one press that moves the game on. */
export function Go(props: { readonly actionKey: string; readonly children: ReactNode; /** Going on is not what this page is for. */ readonly quiet?: boolean; readonly picture?: PictureName | null; readonly control?: string; readonly tip?: TipProps }) {
  return (
    <ActionButton actionKey={props.actionKey} className={props.quiet === true ? "bs-plain" : "bs-go"} moveOn="on" control={props.control ?? "go-on"} tip={props.tip}>
      {props.children}
      {props.picture !== null && <Picture name={props.picture ?? "go"} size={22} />}
    </ActionButton>
  );
}

function Hull({ purse }: { readonly purse: Purse }) {
  const tip = useTip(BAR_WORDS.hull);
  const share = purse.hull / purse.hullMax;
  return (
    <span className="bs-hull" data-low={share < 0.3} {...tip}>
      <Picture name="hull" size={24} />
      <b data-value-of="hull">{purse.hull}<small>/{purse.hullMax}</small></b>
      <i><i style={{ width: `${share * 100}%` }} /></i>
    </span>
  );
}

export const Coin = (props: { readonly n: number; readonly size?: number; readonly poor?: boolean; readonly plus?: boolean }) => (
  <b className="bs-coin" data-poor={props.poor === true}><Picture name="gold" size={props.size ?? 20} />{props.plus === true && "+"}{props.n}</b>
);

function Gold({ purse }: { readonly purse: Purse }) {
  const tip = useTip(BAR_WORDS.gold);
  return <span className="bs-gold" data-value-of="gold" {...tip}><Coin n={purse.gold} size={24} /></span>;
}

/** What an artifact has counted, when it waits for more than one of something. */
export const countOf = (held: Held): number | undefined => Object.values(held.counts)[0];

function Owned({ held, size }: { readonly held: Held; readonly size: number }) {
  const tip = useArtifactTip(held.id);
  return <span {...tip}><Badge id={held.id} size={size} count={countOf(held)} /></span>;
}

function Opener(props: { readonly look: Look; readonly picture: PictureName; readonly words: { readonly title: string; readonly line: string }; readonly n?: number; readonly send: Send<Shape>; readonly hint?: string }) {
  const tip = useTip({ ...props.words, key: props.hint });
  return (
    <UiButton tip={tip} label={props.words.title} control={props.look} attrs={{ className: "bs-open" }} onClick={() => props.send({ kind: "local", msg: { m: "look", look: props.look } })}>
      <Picture name={props.picture} size={24} />
      {props.n !== undefined && <b>{props.n}</b>}
    </UiButton>
  );
}

function Bar({ box, model, send }: Props) {
  const obs = model.obs;
  const settings = useTip(SETTINGS_TIP);
  const rules = useTip(RULES_TIP);
  if (obs === null) return null;
  const phone = isPhone(box);
  return (
    <header className="bs-bar" data-region="run-bar" style={{ height: barOf(box) }}>
      <Hull purse={model.purse} />
      <Gold purse={model.purse} />
      <span className="bs-owned">{!phone && obs.artifacts.map((held) => <Owned key={held.id} held={held} size={Math.min(38, 760 / obs.artifacts.length - 6)} />)}</span>
      <span className="bs-act">{actName(obs.act)}</span>
      {phone && <Opener look="artifacts" picture="find" words={BAR_WORDS.artifacts} n={obs.artifacts.length} send={send} />}
      <Opener look="chart" picture="chart" words={BAR_WORDS.chart} send={send} hint="M" />
      <Opener look="deck" picture="deck" words={BAR_WORDS.deck} n={obs.deck.length} send={send} hint="D" />
      <UiButton tip={rules} label={RULES_TIP.title} control="rules" attrs={{ className: "bs-open" }} onClick={() => openWiki()}><b>?</b></UiButton>
      <UiButton tip={settings} label={SETTINGS_TIP.title} control="settings" attrs={{ className: "bs-open" }} onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })}><b>≡</b></UiButton>
    </header>
  );
}

/**
 * A page of the run: the bar, what the page is about, and the corner. `behind` stands in the window's own layer in place
 * of the sea; `corner` is what goes on from here, beside UNDO.
 */
export function Page(props: Props & { readonly at: string; readonly children: ReactNode; readonly corner?: ReactNode; readonly behind?: ReactNode }) {
  const { box, model, send } = props;
  return (
    <div className="bs" data-form={box.form ?? "desk"} data-page={props.at} style={{ width: box.size.w, height: box.size.h, "--bar": `${barOf(box)}px` } as CSSProperties}>
      {createPortal(
        <>
          {props.behind ?? <Sea />}
          <div className="bs-under-bar" style={{ height: box.offset.y + barOf(box) * box.scale }} />
        </>,
        under(),
      )}
      <Bar box={box} model={model} send={send} />
      <main className="bs-main">{props.children}</main>
      <Voices story={model.obs?.story ?? null} />
      <footer className="bs-corner">{props.at !== "end" && <Undo />}{props.corner}</footer>
    </div>
  );
}

/** A page with no run bar: the title. */
export function Cover(props: { readonly box: DesignBox; readonly at: string; readonly children: ReactNode; readonly behind: ReactNode }) {
  return (
    <div className="bs" data-form={props.box.form ?? "desk"} data-page={props.at} style={{ width: props.box.size.w, height: props.box.size.h, "--bar": "0px" } as CSSProperties}>
      {createPortal(props.behind, under())}
      {props.children}
    </div>
  );
}

/** A thing to choose: its picture, its name and what it does on one line of cloth. */
export function Strip(props: { readonly actionKey: string; readonly picture: ReactNode; readonly title: string; readonly children?: ReactNode; readonly right?: ReactNode; readonly tone?: string; readonly tip?: TipProps; readonly className?: string; readonly control?: string }) {
  return (
    <ActionButton actionKey={props.actionKey} className={`bs-strip ${props.className ?? ""}`} tip={props.tip} control={props.control} style={{ "--tone": props.tone ?? "var(--game-shore)" } as CSSProperties}>
      <span className="bs-strip-pic">{props.picture}</span>
      <span className="bs-strip-text"><b>{props.title}</b>{props.children}</span>
      {props.right !== undefined && <span className="bs-strip-right">{props.right}</span>}
    </ActionButton>
  );
}

/** An artifact as a strip. */
export function ArtifactStrip(props: { readonly id: string; readonly actionKey: string; readonly size: number; readonly right?: ReactNode; readonly className?: string }) {
  return (
    <Strip actionKey={props.actionKey} picture={<Badge id={props.id} size={props.size} />} title={tongue.name(props.id)} tip={useArtifactTip(props.id)} tone="var(--game-violet)" {...(props.right === undefined ? {} : { right: props.right })} {...(props.className === undefined ? {} : { className: props.className })}>
      <span>{tongue.artifactWords(props.id)}</span>
    </Strip>
  );
}

export const Empty = () => <p className="bs-empty">{PILE_WORDS.empty}</p>;
