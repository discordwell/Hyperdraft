import type { ComponentType, ReactNode } from "react";
import type { Pic } from "../../../../wiki/src/entries.ts";
export type CardLook = {
    readonly id: string;
    readonly tier: number;
    readonly w: number;
};
export type PicLook = {
    readonly pic: Pic;
    readonly w: number;
    readonly h: number;
    readonly fit?: "cover" | "contain";
    readonly alt?: string;
    readonly nth?: number;
};
export type SignLook = {
    readonly name: string;
    readonly size: number;
};
export type Draw = {
    readonly Card: ComponentType<CardLook>;
    readonly shape: number;
    readonly tiers: (id: string) => number;
    readonly Pic: ComponentType<PicLook>;
    readonly Sign: ComponentType<SignLook>;
    readonly words?: (text: string) => ReactNode;
    readonly Eyes?: ComponentType<{
        readonly aims: readonly string[];
    }>;
    readonly Placed?: ComponentType<{
        readonly card: string;
    }>;
    readonly bare?: readonly string[];
    readonly own?: readonly string[];
    readonly right?: Readonly<Record<"desk" | "phone", number>>;
};
