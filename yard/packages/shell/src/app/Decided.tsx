// The end of a fight on its own page (docs/yard/shell/ends.md): what the page's root says of it, by which what lay on the
// table goes (theme/decided.ts), and the words of a run that is over with it: the game's (game.ts `GameWords.over`), or the
// shell's where it gives none. When they come and how long they stand is the store's (fight-over.ts).

import type { CSSProperties } from "react";
import type { Decided, DesignBox, Settings } from "../game.ts";
import { speedFactor } from "../stage/timing.ts";

/** What the root says: how it ended, and how fast what lies on the table goes (`moves` false: at once). */
export function decidedRoot(decided: Decided | undefined, settings: Settings, moves: boolean): { readonly "data-decided"?: Decided["how"]; readonly style: CSSProperties } {
  return decided === undefined ? { style: {} } : { "data-decided": decided.how, style: { "--ends": moves ? speedFactor[settings.speed] : 0 } as CSSProperties };
}

export function DecidedWords(props: { readonly decided: Decided | undefined; readonly form: DesignBox["form"] }) {
  const { decided } = props;
  if (decided?.says === undefined) return null;
  return (
    <div data-region="decided" data-how={decided.how} data-form={props.form ?? "desk"}>
      <p className="display">{decided.says}</p>
    </div>
  );
}
