// What puts the card that stands up in a spend slot: the same press on a hand card, a phone's raised one and the calling
// card of whoever owes you one. Regression (a newcomer on Hard, 2026-12-25): it stood lit with every slot full, and a last
// turn planned on it was dead.

import type { CardUid } from "@yard/core";
import { takesMore } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { UiButton } from "../shared/ui/Button.tsx";
import type { EncounterModel } from "./model.ts";

export function SpendPress(props: { readonly m: EncounterModel; readonly uid: number }) {
  const store = useStore();
  const { staging } = useSnap();
  return (
    <UiButton onClick={() => store.stage(props.uid as CardUid)} disabled={!takesMore(props.m.enc, staging.spend.length)} data={{ "spend-selected": String(props.uid) }}>
      SPEND ▸
    </UiButton>
  );
}
