import type { FightRow } from "../../../../../wiki/src/entries.ts";
import type { LitPage } from "../state.ts";
export declare function FoesPage(): import("react/jsx-runtime").JSX.Element;
export declare const unstopped: (rows: readonly FightRow[], hard: boolean, n: number) => readonly {
    readonly takes: number;
    readonly most: number;
    readonly other: number;
}[];
export declare function Ahead(props: {
    readonly to: string;
    readonly why: "act" | "met";
    readonly act: number | undefined;
    readonly secret: boolean;
}): import("react/jsx-runtime").JSX.Element;
export declare function FoePage(props: {
    readonly id: string;
    readonly ask: string | null;
    readonly lit: LitPage;
}): import("react/jsx-runtime").JSX.Element | null;
