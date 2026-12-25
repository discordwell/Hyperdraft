import type { ReactNode } from "react";
import type { Ask, Reached } from "../../../../wiki/src/entries.ts";
import type { Wiki } from "./made.ts";
import type { Frame, LitPage } from "./state.ts";
export type Result = {
    readonly to: string;
    readonly ask?: Ask;
    readonly way?: string;
    readonly cards?: string;
};
type Part = {
    readonly head: string;
    readonly asked: boolean;
    readonly all: {
        readonly n: number;
        readonly to: string;
    } | null;
    readonly rows: readonly Result[];
};
export type Results = {
    readonly parts: readonly Part[];
    readonly order: readonly Result[];
    readonly wide: boolean;
};
export declare function resultsOf(w: Wiki, line: string, at: Reached, opened: ReadonlySet<string>, reasons?: LitPage["reasons"], here?: ReadonlySet<string>): Results | null;
export declare const leadsTo: (r: Result) => string;
export declare const askedAt: (a: Ask) => string;
export declare function useResults(line: string, frame: Frame, lit: LitPage): Results | null;
export declare function Found(props: {
    readonly found: Results | null;
    readonly chosen: number;
    readonly lit: LitPage;
    readonly line: string;
    readonly more?: (line: string) => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function Answered(props: {
    readonly ask: Ask;
    readonly lit: LitPage;
}): import("react/jsx-runtime").JSX.Element;
export {};
