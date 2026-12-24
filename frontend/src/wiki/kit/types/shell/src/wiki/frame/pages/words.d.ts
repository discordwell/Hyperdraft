import type { WordEntry } from "../../../../../wiki/src/entries.ts";
export declare function WordsPage(props: {
    readonly asked?: string | null;
}): import("react/jsx-runtime").JSX.Element;
export declare function Speaking(props: {
    readonly of: WordEntry;
}): import("react/jsx-runtime").JSX.Element;
export declare function WordPage(props: {
    readonly id: string;
    readonly ask: string | null;
}): import("react/jsx-runtime").JSX.Element | null;
