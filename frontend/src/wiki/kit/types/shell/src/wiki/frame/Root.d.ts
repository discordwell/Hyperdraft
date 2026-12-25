import type { ComponentType } from "react";
import type { Reached } from "../../../../wiki/src/entries.ts";
import type { Form, Size } from "../../layout/screens.ts";
import type { WhyBody } from "../ask-site.ts";
import type { Draw } from "./draw.ts";
import type { Place, Wiki } from "./made.ts";
import type { Frame, LitPage } from "./state.ts";
export type Nav = {
    readonly open: (page: string | null) => void;
    readonly back: () => void;
    readonly close: () => void;
    readonly onTypes: (told: () => void) => () => void;
    readonly looking: () => boolean;
};
export type WikiRootProps = {
    readonly w: Wiki;
    readonly draw: Draw;
    readonly css?: string | undefined;
    readonly stack: readonly (string | null)[];
    readonly lit: LitPage;
    readonly hard: boolean;
    readonly reached: Reached;
    readonly form: Form;
    readonly box: Size;
    readonly home: string;
    readonly nav: Nav;
    readonly types: boolean;
    readonly shuts: boolean;
    readonly backToLit?: true;
    readonly ground?: true;
    readonly lost?: Frame["lost"];
    readonly Plan?: ComponentType | undefined;
    readonly why?: {
        readonly reason: string;
        readonly state: WhyBody;
    } | null;
    readonly answers: boolean;
    readonly tutorial?: Frame["tutorial"] | undefined;
};
export declare function overShelf(at: {
    readonly stack: WikiRootProps["stack"];
    readonly on: Place["on"];
    readonly lit: boolean;
    readonly backToLit: boolean;
    readonly go: (page: string | null) => void;
    readonly nav: Pick<Nav, "back" | "close">;
}): Over;
export declare function WikiRoot(props: WikiRootProps): import("react/jsx-runtime").JSX.Element;
type Over = {
    readonly list: (() => void) | null;
} | {
    readonly back: () => void;
} | {
    readonly out: () => void;
};
export {};
