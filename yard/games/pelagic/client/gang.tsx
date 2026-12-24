// The gang's drawer (the run bar's gang item opens it): the deck's page (deck.tsx), where she sees her cards and, between
// fights, chooses which go down with her; in a fight, her piles (piles.tsx), which a press on a pile opens too.

import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { DECK_WORDS, Deck } from "./deck.tsx";
import { Piles } from "./piles.tsx";
import type { Shape } from "./shape.tsx";

/** The drawer the gang is (the run bar's gang item opens it): `Views.drawers[GANG_DRAWER]` is `GangDrawer`. */
export const GANG_DRAWER = "gang";

/** The words the gang's page says. */
export const GANG_WORDS = DECK_WORDS;

export const GangDrawer = (props: ViewProps<Shape>) => (props.model.obs?.screen.view === "encounter" ? <Piles {...props} /> : <Deck {...props} />);
