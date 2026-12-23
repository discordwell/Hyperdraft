// The fight's place on the page. The board draws the fight, its cards and its own controls; round it stand the run bar,
// the two piles, UNDO and END TURN, which are the same whatever fight is played.

import type { ComponentType } from "react";
import { FIGHT_PAGE } from "../content/words.ts";
import type { CardInDeck } from "../../../packages/run/src/types.ts";
import type { ActionKey, DesignBox } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { board } from "./board.tsx";
import type { Fought } from "./engine.ts";
import { FIGHT } from "./engine.ts";
import type { Local, Look } from "./local.ts";
import type { PictureName } from "./pictures.tsx";
import { Picture } from "./pictures.tsx";
import { Page, type Props, under } from "./parts.tsx";

export type BoardProps = {
  /** What the door's `see` shows. While an act plays, the fight as it was before it. */
  readonly see: unknown;
  /** The fight the playing act leads to; null once the fight is over. */
  readonly next: unknown;
  /** The act playing now, or the last one played. */
  readonly played: Local["played"];
  /** Milliseconds since that act began to play; null when nothing plays. */
  readonly clock: () => number | null;
  /** The fight's keys that can be sent now. The door may take others: a freely dragged course. */
  readonly legal: ReadonlySet<string>;
  readonly act: (key: string) => void;
  /** The page's box, and where it stands in the window. */
  readonly box: DesignBox;
  /** The layer behind the page, for the board's canvas: it fills the window. */
  readonly under: () => HTMLElement;
};

/** What a fight brings to the page. The chosen board is one of these, in place of `board.tsx`. */
export type FightBoard = {
  readonly View: ComponentType<BoardProps>;
  /** How long an act plays before the page goes on, in ms. */
  ms(step: Fought): number;
  /** The piles, as far as the player may see them. */
  piles(see: unknown): { readonly draw: readonly CardInDeck[]; readonly gone: readonly CardInDeck[] };
};

export function FightPage(props: Props) {
  const { box, model, send } = props;
  const store = useStore();
  const end = useTip({ ...FIGHT_PAGE.end, key: "E" });
  const page = model.obs?.page;
  if (page === undefined || !("at" in page) || page.at !== "fight") return null;
  const next = model.newest?.page;
  const piles = board.piles(page.fight);
  const legal = new Set([...model.legal].flatMap((k) => (k.startsWith(FIGHT) ? [k.slice(FIGHT.length)] : [])));
  return (
    <Page {...props} at="fight" behind={null} corner={<ActionButton actionKey={`${FIGHT}end`} className="bs-go" control="end-turn" moveOn="end-turn" tip={end}>{FIGHT_PAGE.end.title}</ActionButton>}>
      <board.View
        see={page.fight}
        next={next !== undefined && "at" in next && next.at === "fight" ? next.fight : null}
        played={model.local.played}
        clock={() => { const at = store.replayer.progress(); return at === null ? null : at.t / at.factor; }}
        legal={legal}
        act={(key) => send({ kind: "act", key: `${FIGHT}${key}` as ActionKey })}
        box={box}
        under={under}
      />
      <Pile look="draw" picture="stack" words={FIGHT_PAGE.draw} n={piles.draw.length} send={send} />
      <Pile look="gone" picture="spent" words={FIGHT_PAGE.gone} n={piles.gone.length} send={send} />
    </Page>
  );
}

function Pile(props: { readonly look: Look; readonly picture: PictureName; readonly words: { readonly title: string; readonly line: string }; readonly n: number; readonly send: Props["send"] }) {
  const tip = useTip(props.words);
  return (
    <UiButton tip={tip} label={props.words.title} control={`pile-${props.look}`} attrs={{ className: `bs-pile bs-pile-${props.look}` }} onClick={() => props.send({ kind: "local", msg: { m: "look", look: props.look } })}>
      <Picture name={props.picture} size={26} /><b>{props.n}</b>
    </UiButton>
  );
}
