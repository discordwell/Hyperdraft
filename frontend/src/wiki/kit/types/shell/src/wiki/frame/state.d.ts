import type { ComponentType } from "react";
import type { Address, Reached, TurnSign } from "../../../../wiki/src/entries.ts";
import type { Size } from "../../layout/screens.ts";
import type { LitThing, Pile, Reason, Stands } from "../lit-thing.ts";
import type { WikiForm } from "../room.ts";
import type { Draw } from "./draw.ts";
import type { Place, Wiki } from "./made.ts";
export declare const SORTS: {
    readonly group: "by what they're about";
    readonly cost: "by cost";
    readonly rarity: "by rarity";
    readonly name: "by name";
};
export type Sort = keyof typeof SORTS;
export type Filter = {
    readonly group: string;
    readonly cost: string;
    readonly rarity: string;
    readonly does: string;
    readonly kind: string;
    readonly word: string;
    readonly q: string;
};
export declare const NO_FILTER: Filter;
export declare const MOST_HELD = 4;
export type Reading = {
    readonly hard: boolean | null;
    readonly side: "found" | "up" | "both";
    readonly filter: Filter;
    readonly sort: Sort | null;
    readonly held: readonly string[];
    readonly opened: ReadonlySet<string>;
};
export declare const reading: {
    get: () => Reading;
    set(next: Partial<Reading>): void;
    open(key: string): void;
    hold(id: string): void;
    subscribe(l: () => void): () => void;
    forget(): void;
};
export declare const useReading: () => Reading;
export declare function useGrown(): (px: number) => number;
export declare const pageOfLit: (t: Pick<LitThing, "to" | "way">) => string;
export type LitPage = {
    readonly things: readonly LitThing[];
    readonly stands: () => readonly (Stands | null)[];
    readonly at: {
        readonly x: number;
        readonly y: number;
        readonly k: number;
    };
    readonly fight: {
        readonly id: string;
        readonly turn: number;
        readonly says?: string;
    } | null;
    readonly over: (who: string) => readonly TurnSign[] | null;
    readonly piles?: readonly Pile[];
    readonly reasons?: readonly Reason[];
};
export type Frame = {
    readonly w: Wiki;
    readonly draw: Draw;
    readonly place: Place;
    readonly page: string | null;
    readonly go: (page: string | null) => void;
    readonly close: () => void;
    readonly form: WikiForm;
    readonly box: Size;
    readonly leaf: number;
    readonly hard: boolean;
    readonly reached: Reached;
    readonly reasons: readonly Reason[];
    readonly home: string;
    readonly lost?: {
        readonly fight: string | null;
        readonly Button: ComponentType;
    } | null;
    readonly tutorial?: {
        readonly title: string;
        readonly line: string;
        readonly open: () => void;
    };
};
export declare const FrameContext: import("react").Context<Frame | null>;
export declare function useFrame(): Frame;
export declare const useEntryAt: (to: Address | string) => import("../../../../wiki/src/entries.ts").AnyEntry | null;
