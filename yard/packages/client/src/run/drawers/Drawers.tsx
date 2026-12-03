// The drawers (SPEC §7.10, §6.11): deck, relics, casebook, log, the piles, and
// the key help. Each lists public data only; the draw pile shows the window in
// order, then the other unseen cards sorted by name under ORDER UNKNOWN.

import { useState } from "react";
import type { CardView, FlagId } from "@yard/core";
import type { DrawerKind } from "../../shared/app/store.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { Drawer } from "../../shared/ui/Drawer.tsx";
import { CardFace } from "../../shared/ui/CardFace.tsx";
import { RelicTile } from "../../shared/ui/RelicTile.tsx";
import { Settings } from "../Settings.tsx";
import { Credits } from "../Credits.tsx";

type Sort = "symbol" | "type" | "cost";

function sorted(cards: readonly CardView[], by: Sort): CardView[] {
  const key = (c: CardView): string => (by === "type" ? c.type : by === "cost" ? String(c.cost ?? 9) : (c.symbols[0] ?? "~"));
  return [...cards].sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : a.name < b.name ? -1 : 1));
}

function Faces(props: { readonly cards: readonly CardView[]; readonly act: number }) {
  return (
    <div className="row">
      {props.cards.map((c) => (
        <div key={c.uid} data-card-uid={c.uid}>
          <CardFace face={c} act={props.act} size="compact" />
        </div>
      ))}
    </div>
  );
}

export function Drawers(props: { readonly kind: DrawerKind }) {
  const store = useStore();
  const snap = useSnap();
  const [sort, setSort] = useState<Sort>("type");
  const obs = snap.obs;
  if (props.kind === "settings") return <Settings />;
  if (props.kind === "credits") return <Credits />;
  if (props.kind === "help") return <Help />;
  if (obs === null) return null;
  const act = obs.run.act;
  const enc = snap.encounter;
  switch (props.kind) {
    case "deck":
      return (
        <Drawer title={`DECK ${obs.run.deck.length}`} kind="deck">
          <div className="row">
            {(["symbol", "type", "cost"] as const).map((s) => (
              <button type="button" key={s} data-selected={sort === s ? "true" : undefined} onClick={() => setSort(s)}>
                {s}
              </button>
            ))}
          </div>
          <Faces cards={sorted(obs.run.deck, sort)} act={act} />
        </Drawer>
      );
    case "relics":
      return (
        <Drawer title="RELICS" kind="relics">
          {obs.run.relics.length === 0 ? <p>No relics yet.</p> : obs.run.relics.map((r) => <RelicTile key={r.relic} relic={r.relic} name={r.name} text={r.text} act={act} />)}
        </Drawer>
      );
    case "casebook":
      return (
        <Drawer title="CASEBOOK" kind="casebook">
          <ul className="type">
            {[...obs.run.flags].reverse().map((f) => (
              <li key={f}>{store.game.content.flags[f as FlagId]?.meaning ?? f}</li>
            ))}
          </ul>
        </Drawer>
      );
    case "log":
      return (
        <Drawer title="LOG" kind="log">
          <div className="type small">
            {snap.journal
              .flatMap((j) => [`> ${j.name}`, ...j.lines])
              .slice(-200)
              .map((l, i) => (
                <div key={i}>{l}</div>
              ))}
          </div>
        </Drawer>
      );
    case "window":
    case "draw": {
      if (enc === null) return null;
      const shown = new Set<number>([...enc.hand, ...enc.window, ...enc.discard, ...enc.exhausted, ...enc.habits].map((c) => c.uid));
      const unseen = obs.run.deck.filter((c) => !shown.has(c.uid)).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      return (
        <Drawer title={`DRAW ${enc.window.length + enc.unseenCount}`} kind="draw">
          <h3>WINDOW</h3>
          <Faces cards={enc.window} act={act} />
          <h3>ORDER UNKNOWN</h3>
          <Faces cards={unseen} act={act} />
        </Drawer>
      );
    }
    case "discard":
      return enc === null ? null : (
        <Drawer title={`DISCARD ${enc.discard.length}`} kind="discard">
          <Faces cards={enc.discard} act={act} />
        </Drawer>
      );
    case "exhausted":
      return enc === null ? null : (
        <Drawer title={`EXHAUSTED ${enc.exhausted.length}`} kind="exhausted">
          <Faces cards={enc.exhausted} act={act} />
        </Drawer>
      );
  }
}

const KEYS: readonly (readonly [string, string])[] = [
  ["1 to 9, 0", "select hand card 1 to 10"],
  ["P or Enter", "play the selected card, or aim it"],
  ["1 to 6 while aiming", "pick that enemy"],
  ["S", "stage or unstage the selected card"],
  ["O", "take symbols first"],
  ["E", "end the turn"],
  ["Z", "undo"],
  ["Space", "skip a replay; again to jump to its end"],
  ["Esc", "cancel, close a panel, or jump to a replay's end"],
  ["D X K C L", "draw pile, discard, deck, casebook, log"],
  ["Board: 1 to 6, Enter", "select and follow a lead; Left or Right picks a route"],
  ["R S F", "rest, study, the Fence"],
  ["Reward: 1 to 3, Enter; N", "take a card or relic; skip"],
];

function Help() {
  return (
    <Drawer title="KEYS" kind="help">
      <table>
        <tbody>
          {KEYS.map(([k, v]) => (
            <tr key={k}>
              <td className="display">{k}</td>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Drawer>
  );
}
