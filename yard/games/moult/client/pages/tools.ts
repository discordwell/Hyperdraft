// The knife and the pen she works on her cards with.

import { INK } from "../inks.ts";

/** Each is drawn with its point at 0 0. */
export const KNIFE = `<path d="M-4 0C-14 -30 -8 -66 22 -92L46 -72C40 -40 24 -12 -4 0Z" fill="#b9b7aa"/><path d="M-4 0C-14 -30 -8 -66 22 -92L28 -87C2 -62 -4 -30 -4 0Z" fill="#e9e3d0"/><path d="M18 -96L52 -68L62 -80L28 -108Z" fill="${INK.horn}"/><path d="M28 -108L62 -80L142 -178C150 -192 128 -212 114 -204Z" fill="#8a4a32"/><path d="M50 -104L122 -190" fill="none" stroke="${INK.horn}" stroke-width="3"/>`;
export const QUILL = `<path d="M0 0L5 -17L13 -13Z" fill="${INK.iron}"/><path d="M5 -17C24 -58 52 -108 96 -168L102 -164C62 -104 36 -56 13 -13Z" fill="#d9c9a6"/><path d="M34 -66C26 -96 44 -142 78 -176C96 -194 122 -206 138 -206C138 -182 128 -152 106 -124C90 -104 68 -88 50 -82L56 -94L42 -76Z" fill="#f4ecd8"/><path d="M34 -66L42 -76L56 -94L50 -82C68 -88 90 -104 106 -124C128 -152 138 -182 138 -206C92 -156 60 -112 34 -66Z" fill="#dcc79b" stroke="none"/><path d="M34 -66C60 -112 92 -156 138 -206M52 -98L48 -118M66 -118L64 -142M82 -140L84 -164M58 -102L78 -102M74 -124L98 -122M90 -146L114 -146" fill="none" stroke-width="2"/>`;
export const tool = (of: string, k: number): string => `<svg class="m-tool" viewBox="0 0 1 1" aria-hidden="true"><g transform="scale(${k})" stroke="${INK.iron}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${of}</g></svg>`;
