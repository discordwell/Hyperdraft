// What a card, a relic or a jar does, as a page has it: the names of rules marked, each on one line with its number
// ("Cracked 2", "7 Shell"), as in the hand.

import { textParts } from "../../../../packages/shell/src/ui/card/keywords.ts";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { RULES } from "../pack.tsx";

const joined = (text: string): string => textParts(text, RULES).map((p) => (p.t === "glyph" ? `{${p.name}}` : p.text)).join("");

export const Marked = (props: { readonly text: string }) => <Words text={joined(props.text)} way="mark" />;
