export declare const FRAME_SIGNS: {
    book: import("react/jsx-runtime").JSX.Element;
    find: import("react/jsx-runtime").JSX.Element;
    link: import("react/jsx-runtime").JSX.Element;
    plus: import("react/jsx-runtime").JSX.Element;
    x: import("react/jsx-runtime").JSX.Element;
    on: import("react/jsx-runtime").JSX.Element;
    list: import("react/jsx-runtime").JSX.Element;
    back: import("react/jsx-runtime").JSX.Element;
};
export type FrameSign = keyof typeof FRAME_SIGNS;
export declare const Sign: (props: {
    readonly name: FrameSign;
    readonly size?: number | string;
    readonly className?: string;
}) => import("react/jsx-runtime").JSX.Element;
