// The dealer's goods on a phone: all of them in sight, five to a row, each its picture, its name and its price. A finger that
// goes to one shows it large with its words; it is bought from there and nowhere else (a player bought a relic of 140 gold
// they had not read, 2026-12-23).

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey, CardFace } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { FACE, Face } from "./face.tsx";
import { useMeanings } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { roomOf } from "./page.tsx";

export type Ware = { /** What it is to the run, for its way to where it is kept (goes.tsx). */ readonly id: string; readonly art: string; /** A card's own face. */ readonly face?: CardFace; readonly name: string; readonly says: string; readonly gone: boolean; /** The press that buys it, or nothing where it cannot be had. */ readonly k: ActionKey | null; readonly price: ReactNode; /** The gold she lacks for it. */ readonly short: number };

export function Wares(props: { readonly box: Props["box"]; readonly wares: readonly Ware[] }) {
  const [at, setAt] = useState<string | null>(null), { wares } = props, seen = wares.find((w) => w.id === at && !w.gone);
  return (
    <>
      <div className="m-wares" inert={seen !== undefined}>
        {wares.map((w) => (
          <button key={w.id} type="button" className="m-ware" data-see={w.k ?? undefined} data-kind={w.face?.kind} data-rarity={w.face?.rarity} aria-label={w.name} disabled={w.gone} onClick={() => setAt(w.id)}>
            <span className="m-ware-pic" data-goes={w.id} data-kind={w.face?.kind} data-rarity={w.face?.rarity}><Art artKey={w.art} w={150} h={78} fit={w.face === undefined ? "contain" : "cover"} /></span>
            <span className="m-ware-name">{w.face?.cost != null && <i>{w.face.cost}</i>}<b>{w.name}{w.face?.upgraded === true ? "+" : ""}</b></span>
            {w.price}
          </button>
        ))}
      </div>
      {seen !== undefined && <Large key={seen.id} box={props.box} ware={seen} onShut={() => setAt(null)} />}
    </>
  );
}

/** A finger that comes down twice has not read it: so long after it opened it takes no press, in ms. */
const READS_MS = 350;

/** One of the goods over the others, with all there is to read of it. */
function Large(props: { readonly box: Props["box"]; readonly ware: Ware; readonly onShut: () => void }) {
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
      {w.face !== undefined ? <Face face={w.face} scale={h / FACE.h} laid={176} /> : <Art artKey={w.art} w={190} h={190} fit="contain" style={{ width: 190, height: 190 }} />}
      <div className="m-large-says">
        {w.face === undefined && <><h2>{w.name}</h2><p data-words="rules"><Words text={w.says} way="mark" /></p></>}
        {means?.node}
      </div>
      {/* Bought, it goes from its own place among the others. */}
      <div className="m-large-buys" onClick={onShut}>
        {w.price}
        {w.short > 0 && !w.gone && <p>{w.short} gold short</p>}
        {w.k !== null && <ActionButton actionKey={w.k} tip={null} className="m-way m-main">Buy</ActionButton>}
        <button type="button" className="m-way" data-control="ware-back">Back</button>
      </div>
    </div>
  );
}
