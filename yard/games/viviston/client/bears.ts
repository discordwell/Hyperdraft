// What stays true of her until somebody says otherwise: her open wounds, whether she lies dead, whether her own arms hang, whether her empty racks are seen. A page may say it before she is
// made, and must not make her for it: she is told when she is. Regression (2026-12-23): said to nobody it was lost, and one page made her to say it, which held up the
// first page's first picture for two seconds.

import type { Her, Told } from "./ship.ts";

export type Borne = Pick<Told, "wounds" | "dead" | "hang" | "racks" | "open" | "swings" | "hold">;
/** What a page says of her wounds, rib by rib: of the closed ones too. Regression (2026-12-23): a page with none said nothing, and the ship of the next run stood on the title with the wounds of the last. */
export const allRibs = (wounds: readonly number[]): Readonly<Record<number, number>> => Object.fromEntries([0, 1, 2, 3, 4].map((rib) => [rib, wounds[rib] ?? 0]));
export class Bears {
  private what: Borne = {};
  private her: Pick<Her, "tell"> | null = null;
  say(what: Borne): void { this.what = { ...this.what, ...what, ...(what.wounds === undefined ? {} : { wounds: { ...this.what.wounds, ...what.wounds } }) }; void this.her?.tell(what); }
  /** She is here now, and hears all of it. */
  made(her: Pick<Her, "tell">): void { this.her = her; void her.tell(this.what); }
}
