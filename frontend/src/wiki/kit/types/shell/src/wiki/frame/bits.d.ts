import type { ReactNode } from "react";
import type { Address, AnyEntry, Ask, Marked, Pic as PicKey, Turn, TurnSign } from "../../../../wiki/src/entries.ts";
export declare const cls: (...names: readonly (string | false | null | undefined)[]) => string;
export declare function Plain(props: {
    readonly text: string;
}): ReactNode;
export declare function To(props: {
    readonly to: string;
    readonly className?: string | undefined;
    readonly title?: string;
    readonly n?: number | undefined;
    readonly opens?: boolean;
    readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function Txt(props: {
    readonly text: Marked;
    readonly still?: boolean;
}): ReactNode;
export declare function Gl(props: {
    readonly name: string | undefined;
    readonly size: number;
}): import("react/jsx-runtime").JSX.Element;
export declare function Pic(props: {
    readonly pic: PicKey | null;
    readonly w: number;
    readonly h: number;
    readonly fit?: "cover" | "contain";
    readonly alt?: string;
    readonly className?: string;
    readonly nth?: number;
}): import("react/jsx-runtime").JSX.Element;
export declare function Wide(props: {
    readonly pic: PicKey;
    readonly alt?: string;
}): import("react/jsx-runtime").JSX.Element;
export declare function Ground(props: {
    readonly pic: PicKey | null;
}): import("react/jsx-runtime").JSX.Element;
export declare function Near(props: {
    readonly w: number;
    readonly h: number;
    readonly children: () => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare const CARD_W: {
    readonly desk: {
        readonly list: 208;
        readonly page: 300;
        readonly pair: 240;
        readonly peek: 224;
        readonly tray: 172;
        readonly step: 150;
    };
    readonly phone: {
        readonly list: 168;
        readonly page: 196;
        readonly pair: 168;
        readonly peek: 176;
        readonly tray: 120;
        readonly step: 96;
    };
    readonly tall: {
        readonly list: 150;
        readonly page: 230;
        readonly pair: 158;
        readonly peek: 158;
        readonly tray: 84;
        readonly step: 104;
    };
};
export type CardPlace = keyof (typeof CARD_W)["desk"];
export declare function Face(props: {
    readonly id: string;
    readonly tier: number;
    readonly w: number;
}): import("react/jsx-runtime").JSX.Element;
export declare function CardBox(props: {
    readonly id: string;
    readonly tier?: number;
    readonly at: CardPlace;
    readonly wide?: number;
    readonly hold?: boolean;
    readonly still?: boolean;
}): import("react/jsx-runtime").JSX.Element | null;
export declare const APART: {
    readonly cards: 14;
    readonly pairs: 26;
    readonly pair: 4;
};
export declare function listWide(leaf: number, list: number, pairs?: boolean): number;
export declare const useListWide: (pairs?: boolean) => number;
export declare function Cards(props: {
    readonly ids: readonly string[];
    readonly hold?: boolean;
}): import("react/jsx-runtime").JSX.Element;
export declare function rarityName(say: {
    readonly rarities?: Readonly<Record<string, string>>;
}, id: string): string;
export declare const Rar: (props: {
    readonly id: string;
}) => import("react/jsx-runtime").JSX.Element;
export declare function TurnSignOf(props: {
    readonly s: TurnSign;
    readonly at?: boolean;
}): import("react/jsx-runtime").JSX.Element;
export declare function TurnSigns(props: {
    readonly turn: Turn;
    readonly at?: boolean;
}): import("react/jsx-runtime").JSX.Element[];
export declare function Door(props: {
    readonly text: string;
    readonly size?: number;
}): import("react/jsx-runtime").JSX.Element;
export declare const Head: (props: {
    readonly name: string;
    readonly children?: ReactNode;
}) => import("react/jsx-runtime").JSX.Element;
export declare function HardSwitch(): import("react/jsx-runtime").JSX.Element;
export declare function Copy(): import("react/jsx-runtime").JSX.Element;
export declare function Now(props: {
    readonly ask: string;
}): import("react/jsx-runtime").JSX.Element | null;
export declare const SmallAsk: ({ ask }: {
    readonly ask: Ask;
}) => import("react/jsx-runtime").JSX.Element;
export declare function SmallAsks(props: {
    readonly on: string;
    readonly title?: string;
    readonly asked?: string | null;
}): import("react/jsx-runtime").JSX.Element | null;
export declare function Exact(props: {
    readonly lines: readonly Marked[] | undefined;
    readonly later?: readonly Marked[] | undefined;
    readonly of?: Address;
    readonly more?: string;
}): import("react/jsx-runtime").JSX.Element | null;
export declare function WordList(props: {
    readonly ids: readonly string[] | undefined;
    readonly most?: number;
}): import("react/jsx-runtime").JSX.Element | null;
export declare function Chance(props: {
    readonly seen: readonly number[] | undefined;
}): import("react/jsx-runtime").JSX.Element | null;
export declare function Friends(props: {
    readonly rows: readonly {
        readonly head: string;
        readonly with: readonly Address[];
    }[] | undefined;
}): import("react/jsx-runtime").JSX.Element[];
export declare function Things(props: {
    readonly of: readonly string[];
}): import("react/jsx-runtime").JSX.Element;
export declare function unsaid(text: string, lines: readonly string[]): string | null;
export declare function few(text: string, most?: number): string;
export declare function useShut(): (x: AnyEntry | null | undefined) => "act" | "met" | null;
export declare function Row(props: {
    readonly to: string;
    readonly way?: string | undefined;
    readonly n?: number | undefined;
    readonly on?: boolean;
    readonly apart?: string | undefined;
}): import("react/jsx-runtime").JSX.Element | null;
