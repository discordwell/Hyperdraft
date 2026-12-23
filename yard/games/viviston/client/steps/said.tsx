// A card's text on a page, its words that open marked.

import { bits } from "./explain.ts";

export const Said = ({ text }: { readonly text: string }) => <>{bits(text).map((b, i) => (b.word === null ? b.text : <span key={i} data-word={b.word}>{b.text}</span>))}</>;
