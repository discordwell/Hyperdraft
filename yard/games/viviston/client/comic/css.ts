// The comic's own sheet: the ground it lies on, the page, and what is pressed. Everything on a page is drawn (`draw.ts`).

export const ALBUM_CSS = `
.hf-album { --ground: var(--album-ground, #101c22); --says: #f5efe1; position: fixed; inset: 0; z-index: 9000; overflow: hidden; background: var(--ground); color: var(--says); font-family: var(--font-body, "Averia Sans", sans-serif); cursor: pointer; user-select: none; -webkit-user-select: none; touch-action: none; -webkit-tap-highlight-color: transparent; }
.hf-album section:focus { outline: none; }
.hf-album-page { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.hf-album-page > svg { display: block; width: 100%; height: 100%; overflow: visible; }
.hf-album[data-mode="desk"] .hf-album-page, .hf-album[data-mode="tall"][data-near="false"] .hf-album-page { box-shadow: 0 2px 5px rgb(0 0 0 / .35), 0 16px 46px rgb(0 0 0 / .4); }
.hf-album-dark { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.hf-album-dark { fill: var(--ground); } .hf-album-dark [data-is="read"] { opacity: .8; }
:where(.hf-album) button { all: unset; box-sizing: border-box; cursor: pointer; position: absolute; display: grid; place-items: center; color: var(--says); font-family: var(--font-display, "Averia Serif", serif); font-weight: 700; border-radius: 24px; -webkit-tap-highlight-color: transparent; }
.hf-album button:focus-visible { outline: 3px solid #e9b83c; outline-offset: 2px; }
.hf-album button:disabled { opacity: .18; cursor: default; }
.hf-album-turn { width: 60px; height: 96px; top: calc(50% - 48px); opacity: .62; } .hf-album-turn:hover { opacity: 1; } .hf-album-turn svg { width: 30px; height: 44px; fill: none; stroke: currentColor; stroke-width: 3.4; stroke-linecap: round; stroke-linejoin: round; }
.hf-album-off { right: max(16px, env(safe-area-inset-right)); top: max(12px, env(safe-area-inset-top)); min-width: 64px; min-height: 44px; padding: 0 16px; font-size: 18px; opacity: .8; } .hf-album-off:hover { opacity: 1; }
.hf-album-on { right: max(16px, env(safe-area-inset-right)); bottom: max(14px, env(safe-area-inset-bottom)); min-height: 46px; padding: 0 22px 2px; font-size: 19px; background: var(--says); color: #1f1b26; }
.hf-album-count { position: absolute; left: max(20px, env(safe-area-inset-left)); bottom: max(16px, env(safe-area-inset-bottom)); font-size: 16px; opacity: .6; pointer-events: none; }
.hf-album:not([data-mode="desk"]) .hf-album-off { right: max(6px, env(safe-area-inset-right)); top: max(6px, env(safe-area-inset-top)); min-height: 40px; font-size: 16px; background: color-mix(in srgb, var(--ground) 82%, transparent); opacity: 1; }
.hf-album:not([data-mode="desk"]) .hf-album-turn { width: 44px; height: 44px; top: auto; bottom: max(8px, env(safe-area-inset-bottom)); left: max(8px, env(safe-area-inset-left)); background: color-mix(in srgb, var(--ground) 82%, transparent); opacity: 1; } .hf-album:not([data-mode="desk"]) .hf-album-turn svg { width: 16px; height: 24px; stroke-width: 5; }
.hf-album:not([data-mode="desk"]) .hf-album-count { left: auto; right: max(14px, env(safe-area-inset-right)); font-size: 14px; } .hf-album[data-mode="across"] .hf-album-count { display: none; }
.hf-unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); margin: 0; padding: 0; }
.hf-lay { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; cursor: default; } .hf-lay rect { fill: rgb(40 120 220 / .08); stroke: #2878dc; stroke-width: 2; cursor: move; } .hf-lay circle { fill: #e0402a; stroke: #fff; stroke-width: 3; cursor: crosshair; } .hf-lay circle[data-is="wide"] { fill: #2878dc; cursor: ew-resize; }
.hf-lay-says { position: absolute; right: 12px; top: 64px; width: 300px; max-height: calc(100% - 140px); overflow: auto; font: 13px/1.4 ui-monospace, Menlo, monospace; color: #f5efe1; cursor: auto; user-select: text; -webkit-user-select: text; } .hf-lay-says pre { white-space: pre-wrap; margin: 6px 0; } .hf-lay-says p { margin: 4px 0; color: #ffb1a1; } .hf-lay-says button { position: static; display: inline-block; padding: 4px 12px; margin-right: 8px; background: #f5efe1; color: #1f1b26; font: 700 13px system-ui; }
`;
