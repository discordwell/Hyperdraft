import type { CardEntry } from "../../../../../wiki/src/entries.ts";
import type { Wiki } from "../made.ts";
import type { Filter, Reading } from "../state.ts";
import type { WikiForm } from "../../room.ts";
export declare function filterOf(query: URLSearchParams): Partial<Reading> | null;
export declare const costOf: (c: CardEntry, up: boolean) => string;
export declare function passing(w: Wiki, f: Filter, up: boolean): readonly CardEntry[];
export declare function CardsPage(): import("react/jsx-runtime").JSX.Element;
export declare function pageWide(leaf: number, form: WikiForm, many: number): number;
export declare function CardPage(props: {
    readonly id: string;
    readonly ask: string | null;
}): import("react/jsx-runtime").JSX.Element | null;
export declare function Tray(): import("react/jsx-runtime").JSX.Element;
export declare function SidePage(props: {
    readonly cards: readonly string[];
}): import("react/jsx-runtime").JSX.Element;
