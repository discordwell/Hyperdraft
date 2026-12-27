// The corner of every page of a run, on a desk and on a phone the same signs at the same place: her with all her parts, the map, the wiki, the sound, and outermost the menu. Each but the sound opens over the page and changes nothing,
// and the same press takes it away again. D is her, as H always was, and M the map (asked for so by the owner, 2026-12-24).
import type { ReactNode } from "react";
import { DeckButton, MapButton } from "../../../packages/shell/src/ui/Corner.tsx";
import { SettingsButton } from "../../../packages/shell/src/ui/RunBar.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { inked } from "../look/dress.ts";
import { Icon } from "../look/icon.tsx";
import { Mark } from "./marks.tsx";
import type { Heard } from "./mute.tsx";
import { SoundSign } from "./mute.tsx";
import { BAR } from "./words.ts";

export function Signs({ phone, ...heard }: Heard & { readonly phone: boolean }): ReactNode {
  const size = phone ? 21 : 22;
  return (
    <nav className="hf-signs" data-form={phone ? "phone" : "desk"}>
      <DeckButton opens="her" tip={BAR.her} className="hf-open">{/* four of five never opened it: her own small shape said nothing of what is behind it, and her hands do (2026-12-26) */ inked ? <Icon id="draws" size={size} /> : <Mark name="her" size={size} />}</DeckButton>
      <MapButton tip={BAR.map} className="hf-open"><Mark name="map" size={size} /></MapButton>
      <UiButton label={BAR.wiki.title} tip={useTip(BAR.wiki)} control="rules" attrs={{ className: "hf-open" }} onClick={() => openWiki()}><b>?</b></UiButton>
      <SoundSign {...heard} size={size} />
      <SettingsButton className="hf-open"><Mark name="settings" size={size} /></SettingsButton>
    </nav>
  );
}

const KEYS: Readonly<Record<string, string>> = { h: "her", d: "her", m: "map" };
let pulls = false;
/** While something is pulled with the button down, or by a finger, these keys do nothing. */
if (typeof window !== "undefined") {
  for (const what of ["pointerdown", "pointermove", "pointerup", "pointercancel"] as const) window.addEventListener(what, (e) => { pulls = what !== "pointercancel" && e.buttons !== 0; }, true);
  window.addEventListener("keydown", (e) => { if (pulls && e.key.toLowerCase() in KEYS) e.preventDefault(); }, true);
}
/** What this key opens, and closes again. */
export const openedBy = (key: string): string | null => (pulls ? null : (KEYS[key.toLowerCase()] ?? null));
