// The game's credits (packages/protocol credits.ts): what it takes from elsewhere, part by part, in whole sentences with the
// page that states each. The shell draws them on its credits page, and the wiki on its own.

import type { Credits } from "../../../packages/protocol/src/credits.ts";
import { creditOf } from "../../../packages/protocol/src/credits.ts";

export const CREDITS: Credits = [{ title: "Letters", lines: [creditOf({ title: "Sofia Sans", by: "The Sofia Sans Project Authors", licence: "the SIL Open Font License 1.1", page: "https://github.com/lettersoup/Sofia-Sans" })] }];
