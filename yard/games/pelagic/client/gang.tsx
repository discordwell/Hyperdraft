// The gang's drawer (her cards at the page's top right open it, or D: corner.tsx): the deck's page (going.tsx), where she
// sees her cards and, between fights, chooses which go down with her; in a fight, her piles (piles.tsx), which a press on a
// pile opens too.

import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { DECK_WORDS } from "./deck.tsx";
import { Going } from "./going.tsx";
import { Piles } from "./piles.tsx";
import type { Shape } from "./shape.tsx";

/** The words the gang's page says. */
export const GANG_WORDS = DECK_WORDS;

export const GangDrawer = (props: ViewProps<Shape>) => (props.model.obs?.screen.view === "encounter" ? <Piles {...props} /> : <Going {...props} />);
