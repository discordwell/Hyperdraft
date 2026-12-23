// The dealer's goods on a phone: five to a row, each its picture, its name, its words and its price, the things a swipe under
// the cards. A finger that goes to one shows it large, with what its words mean; it is bought from there and nowhere else (a
// player bought a relic of 140 gold they had not read, 2026-12-23).

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { Border } from "../book/Border.tsx";
import { Field } from "../book/Field.tsx";
import { FACE, Face } from "./face.tsx";
import { useMeanings } from "./meaning.tsx";
import { pearls } from "../../mechanics/kinds.ts";
import type { Props } from "./page.tsx";
import { fieldIn, roomOf } from "./page.tsx";

export type Ware = { /** What it is to the run, for its way to where it is kept (goes.tsx). */ readonly id: string; readonly art: string; /** A card's own face. */ readonly face?: CardFace; readonly name: string; readonly says: string; readonly gone: boolean; /** The press that buys it, or nothing where it cannot be had. */ readonly k: ActionKey | null; readonly price: ReactNode; /** The gold she lacks for it. */ readonly short: number };

export function Wares(props: { readonly box: Props["box"]; readonly act: number; readonly wares: readonly Ware[] }) {
  const [at, setAt] = useState<string | null>(null), { wares } = props, seen = wares.find((w) => w.id === at && !w.gone);
  return (
    <>
      <div className="m-wares" inert={seen !== undefined}><div className="m-shelves">
        {wares.map((w) => (
          <button key={w.id} type="button" className="m-ware" data-see={w.k ?? undefined} data-kind={w.face?.kind} data-rarity={w.face?.rarity} aria-label={w.name} aria-description={w.says} disabled={w.gone} onClick={() => setAt(w.id)}>
            <span className="m-ware-pic" data-goes={w.id} data-kind={w.face?.kind} data-rarity={w.face?.rarity}><Art artKey={w.art} w={150} h={78} fit={w.face === undefined ? "contain" : "cover"} /></span>
            <span className="m-ware-name">{w.face?.cost != null && <i>{w.face.cost}</i>}<b>{w.name}{w.face?.upgraded === true ? "+" : ""}</b></span>
            <span className="m-ware-says" data-words="rules"><Words text={w.says} way="mark" /></span>
            {w.price}
          </button>
        ))}
      </div></div>
      {seen !== undefined && <Large key={seen.id} box={props.box} act={props.act} ware={seen} onShut={() => setAt(null)} />}
    </>
  );
}

/** A finger that comes down twice has not read it: so long after it opened it takes no press, in ms. */
const READS_MS = 350;

/** One of the goods over the others, with all there is to read of it. */
function Large(props: { readonly box: Props["box"]; readonly act: number; readonly ware: Ware; readonly onShut: () => void }) {
  const { ware: w, onShut } = props, means = useMeanings(w.says), since = useRef(performance.now()), h = roomOf(props.box).h - 28;
  useEffect(() => {
    const shut = (e: KeyboardEvent): void => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      onShut();
    };
    addEventListener("keydown", shut);
    return () => removeEventListener("keydown", shut);
  }, []);
  return (
    <div className="m-large" role="dialog" aria-label={w.name} onClickCapture={(e) => { if (performance.now() - since.current < READS_MS) e.stopPropagation(); }}>
      {w.face !== undefined ? <Face face={w.face} scale={h / FACE.h} laid={176} /> : <span className="m-large-thing b-miniature" style={{ width: (h * FACE.w) / FACE.h, height: h }}><Field of={fieldIn(props.act)} quiet small /><Border k={0.62} of={fieldIn(props.act)} /><Art artKey={w.art} w={150} h={150} fit="contain" style={{ width: 150, height: 150 }} /></span>}
      <div className="m-large-says">
        {w.face === undefined && <><h2>{w.name}</h2><p data-words="rules"><Words text={w.says} way="mark" /></p></>}
        {means?.node}
      </div>
      {/* Bought, it goes from its own place among the others. */}
      <div className="m-large-buys" onClick={onShut}>
        {w.price}
        {w.short > 0 && !w.gone && <p>{pearls(w.short)} short</p>}
        {w.k !== null && <ActionButton actionKey={w.k} tip={null} className="m-way m-main">Buy</ActionButton>}
        <button type="button" className="m-way" data-control="ware-back">Back</button>
      </div>
    </div>
  );
}
