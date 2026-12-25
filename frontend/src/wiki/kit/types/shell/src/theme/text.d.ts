export type TextSize = "normal" | "large" | "largest";
export declare const TEXT_MORE: Readonly<Record<TextSize, number>>;
export declare const TEXT_ATTR = "data-text";
export declare const asText: (px: number) => string;
export declare const textPx: (px: number, text: TextSize) => number;
export declare const textFactor: (text: TextSize) => number;
export declare const sheetAsText: (css: string, still?: RegExp) => string;
export declare function textShown(root?: Pick<HTMLElement, "getAttribute"> | undefined): TextSize;
export declare function showText(text: TextSize, root?: HTMLElement): boolean;
