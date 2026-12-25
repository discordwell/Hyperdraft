import type { Turn } from "../../../../../wiki/src/entries.ts";
import type { LitThing } from "../../lit-thing.ts";
import type { Wiki } from "../made.ts";
import type { LitPage } from "../state.ts";
export type Row = {
    readonly to: string;
    readonly way?: string;
    readonly things: readonly LitThing[];
    readonly n?: number;
    readonly tier?: number;
};
export type FoeRow = Row & {
    readonly worn: string | null;
    readonly turns: readonly Turn[];
    readonly on: readonly Row[];
    readonly n: number;
};
export type CardRow = {
    readonly id: string;
    readonly tier: number;
    readonly n: number;
};
export type Gathered = {
    readonly foes: readonly FoeRow[];
    readonly cards: readonly CardRow[];
    readonly laid: readonly Row[];
    readonly heads: readonly {
        readonly name: string;
        readonly rows: readonly Row[];
    }[];
    readonly rest: readonly Row[];
};
export declare function wornBy(t: Pick<LitThing, "wears">, name: string): string | null;
export declare function gathered(w: Wiki, lit: LitPage, hard: boolean): Gathered;
export declare function NowPage(props: {
    readonly lit: LitPage;
}): import("react/jsx-runtime").JSX.Element;
