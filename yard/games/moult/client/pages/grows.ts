// How large the player has the words (Settings, Text), for a page that reckons its places by their size (grown.ts).

import { useTextFactor } from "../../../../packages/shell/src/ui/text-px.ts";
import type { Grows } from "./grown.ts";
import { growsBy } from "./grown.ts";

export const useGrows = (): Grows => growsBy(useTextFactor() - 1);
