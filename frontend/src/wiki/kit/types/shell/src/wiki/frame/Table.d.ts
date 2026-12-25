import type { LitThing, Stands } from "../lit-thing.ts";
import type { LitPage } from "./state.ts";
type Box = Stands;
type Flat = Omit<Stands, "seam" | "signs">;
export declare const readingOrder: (at: readonly (Box | null)[]) => readonly number[];
export declare function tagOf(t: Pick<LitThing, "to" | "way" | "kind" | "wears">, name: string, again: boolean, bare: readonly string[] | undefined): string | null;
export declare const namedAs: (t: Pick<LitThing, "to" | "kind" | "who">, i: number) => string;
export type Name = {
    readonly w: number;
    readonly h: number;
    readonly of: Flat;
    readonly reads?: readonly Flat[];
    readonly seam?: number;
    readonly foe: boolean;
    readonly stop?: true | undefined;
};
export declare function namesAt(names: readonly Name[], keep: readonly Flat[], room: {
    readonly w: number;
    readonly h: number;
}, stops?: readonly Flat[]): readonly {
    readonly x: number;
    readonly y: number;
}[];
export declare function Table(props: {
    readonly lit: LitPage;
    readonly on: number;
    readonly onPoint: (i: number) => void;
}): import("react/jsx-runtime").JSX.Element;
export {};
