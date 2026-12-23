// How the things on the flatcar close by (near.tsx) answer a pointer, and how whoever stands beside them breathes: rules of
// the skin's own sheet, in a file with no picture in it, as the skin is read before there are any.

export const NEAR_CSS = `
@keyframes lt-breathes { from { transform: none; } to { transform: scale(.997, 1.012); } }
[data-breathes] { transform-origin: 50% 100%; animation: lt-breathes 1.9s ease-in-out infinite alternate; }
[data-breathes="0.6"] { animation-delay: -.6s; }
[data-breathes="1.3"] { animation-delay: -1.3s; }
/* What can be taken comes forward under the pointer, edged in lemon; the control under it stays where it is. */
[data-ware] > [data-forward] { display: block; transition: translate 110ms cubic-bezier(.2, .9, .3, 1); }
[data-ware][aria-pressed="true"] > [data-forward] { translate: 0 var(--rises, -20px); }
@media (hover: hover) { [data-ware]:hover:not(:disabled) > [data-forward] { translate: 0 var(--rises, -20px); } }
[data-ware]:focus-visible > [data-forward] { translate: 0 var(--rises, -20px); }
[data-ware][aria-pressed="true"] [data-glow], [data-ware]:focus-visible [data-glow] { opacity: 1; }
@media (hover: hover) { [data-ware]:hover:not(:disabled) [data-glow] { opacity: 1; } }
[data-ware]:is(:hover, :focus-visible, [aria-pressed="true"]) { z-index: 2; }
[data-ware]:focus-visible { outline: none; box-shadow: none; }
/* What stands on his car while its offer is open (offer.tsx): lemon round the corners of each thing, the whole of the one pointed at. While the way on is pointed at, all he brought stands dim and a little farther back. */
[data-corners] { transition: opacity 100ms ease-out; }
[data-ware=""]:is(:focus-visible) [data-corners], [data-dropped] [data-corners] { opacity: 0; }
@media (hover: hover) { [data-ware=""]:hover:not(:disabled) [data-corners] { opacity: 0; } }
[data-brought] { transition: translate 160ms ease-out, filter 160ms ease-out; }
[data-brought][data-dropped] { translate: var(--back) 0; filter: brightness(.55) saturate(.75); }
`;
