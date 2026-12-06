// Every glyph of the combat screen, drawn on a 24 by 24 grid as flat shapes.
// Fill is currentColor; a cut line uses var(--cut), the colour of whatever the glyph sits on.
// The name, family and drawing brief of each glyph are in yard/notes/design-v2/ui-v2.md, section 4.
const S = 'stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const CUT = (w = 1.4) => `stroke="var(--cut)" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;

window.GLYPHS = {
  // harm: what an attack is done with (flavour) and damage from the room (rule)
  fist: `<path d="M3.6 10.2a2.3 2.3 0 0 1 4.6-.3V8.6a2.3 2.3 0 0 1 4.6 0v.1a2.3 2.3 0 0 1 4.6.2v.7a2.3 2.3 0 0 1 4.4 1v4.6c0 3.4-2.4 5.8-5.8 5.8H9.7c-3.5 0-6.1-2.6-6.1-6.1Z"/><path d="M8.2 9.9v3.2M12.8 8.7v4.2M17.4 9.6v3.6M5.4 15.2c2.4-.4 5.4-.4 8.2.3" ${CUT(1.5)}/>`,
  knife: `<path d="M2.6 21.4 13.4 9.6l2.9 2.9L4.5 22.9c-.9.5-1.7.1-1.9-1.5Z"/><path d="M15.3 8.1 19.5 3.9c.9-.9 2.1-.9 2.8-.2.7.7.7 1.9-.2 2.8l-4.2 4.2Z"/><path d="M13.1 7.4l3.6 3.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  club: `<path d="M4.2 19.8 16.2 7.8" ${S} stroke-width="4.6"/><circle cx="18.4" cy="5.6" r="3.2"/><path d="M11.4 3.2 10 5.1M22 12.2l-2 1" ${S} stroke-width="1.8"/>`,
  hook: `<path d="M15.5 22V9.2a5 5 0 0 0-10 0v1.6" ${S} stroke-width="3.6"/><path d="M15.5 13h4" ${S} stroke-width="2.2"/>`,
  bite: `<path d="M2.5 6.2C7 2.6 17 2.6 21.5 6.2V9.4h-3.3l-1.4 4.6-1.5-4.6H8.7l-1.5 4.6-1.4-4.6H2.5Z"/><path d="M2.5 17.8c4.5 3.6 14.5 3.6 19 0v-3.2h-3l-1 3-1.1-3H7.6l-1.1 3-1-3h-3Z"/>`,
  bottle: `<path d="M9.6 1.8h4.8v4.6c2.7 1.3 3.7 3.1 3.7 5.7v10H5.9v-10c0-2.6 1-4.4 3.7-5.7Z"/><path d="M8.2 13.2h7.6v4.4H8.2Z" ${CUT(1.4)}/>`,
  gun: `<path d="M2.8 12c0-2.9 2.5-5.2 6.2-5.2h7.8v10.4H9c-3.7 0-6.2-2.3-6.2-5.2Z"/><rect x="17.6" y="5.2" width="3.4" height="13.6" rx=".8"/><path d="M9.6 7.4v9.2" ${CUT(1.5)}/>`,
  flame: `<path fill-rule="evenodd" d="M12 1.8c1.2 4.2 6.6 6.8 6.6 12.6a6.6 6.6 0 0 1-13.2 0c0-3.2 1.7-5.2 3.2-6.4.3 2.1 1.3 3.2 2.5 3.5C10.6 8 10.9 5 12 1.8Zm0 11.4c-1 1.6-2.6 2.6-2.6 4.5a2.6 2.6 0 0 0 5.2 0c0-1.9-1.6-2.9-2.6-4.5Z"/>`,
  water: `<path d="M2 8.6q2.5-3.2 5 0t5 0 5 0 5 0M2 15.6q2.5-3.2 5 0t5 0 5 0 5 0" ${S} stroke-width="2.9"/>`,
  // a target's own state
  shield: `<path d="M12 1.8 20.6 5v6.2c0 5.1-3.6 9.1-8.6 11-5-1.9-8.6-5.9-8.6-11V5Z"/>`,
  exposed: `<circle cx="12" cy="12" r="8.3" ${S} stroke-width="3.2"/><circle cx="12" cy="12" r="3.6"/>`,
  shaken: `<path d="M3 5.5l3 2.6 3-2.6 3 2.6 3-2.6 3 2.6 3-2.6M3 11.7l3 2.6 3-2.6 3 2.6 3-2.6 3 2.6 3-2.6" ${S} stroke-width="2.3"/><rect x="6" y="18.4" width="12" height="3" rx="1"/>`,
  bleeding: `<path d="M12 2.2c3.6 5.1 7.1 8.6 7.1 12.8a7.1 7.1 0 0 1-14.2 0c0-4.2 3.5-7.7 7.1-12.8Z"/><path d="M8.6 15.4a3.4 3.4 0 0 0 2.4 3.2" ${CUT(1.6)}/>`,
  grit: `<rect x="6" y="10.5" width="12" height="3" rx=".6"/><rect x="2.2" y="5.6" width="3.4" height="12.8" rx=".9"/><rect x="18.4" y="5.6" width="3.4" height="12.8" rx=".9"/><rect x="5" y="7.6" width="2.4" height="8.8" rx=".6"/><rect x="16.6" y="7.6" width="2.4" height="8.8" rx=".6"/>`,
  drunk: `<path fill-rule="evenodd" d="M3.8 3.2h16.4l-1.9 18H5.7Zm2.3 2.1.6 6.3h10.6l.6-6.3Z"/><rect x="12.6" y="8" width="3.4" height="3.4" rx=".5" transform="rotate(14 14.3 9.7)"/>`,
  miss: `<path d="M4 19.5C4.6 10.8 9.6 6.2 16.4 6" ${S} stroke-width="2.8"/><path d="M15 2.4 21.6 6.1 15.4 10.1Z"/><circle cx="16.6" cy="17.6" r="2.7" ${S} stroke-width="1.9"/><path d="M8.6 21.4l1.4-1.6M5.4 13l-1.8-.6" ${S} stroke-width="1.6"/>`,
  dead: `<path d="M12 3.2 20.8 12 12 20.8 3.2 12Z" ${S} stroke-width="2.4"/><path d="M4.2 19.8 19.8 4.2" ${S} stroke-width="2.8"/>`,
  refused: `<path fill-rule="evenodd" d="M3.8 3.2h16.4l-1.9 18H5.7Zm2.3 2.1.6 6.3h10.6l.6-6.3Z" opacity=".55"/><path d="M3 21 21 3" ${S} stroke-width="3"/>`,
  // the board: who comes, who goes
  arrive: `<path d="M13.4 3h7.8v18h-7.8" ${S} stroke-width="2.4"/><path d="M13.4 3.4 17.6 5v15.4l-4.2-1.4Z"/><path d="M12 12H3.2" ${S} stroke-width="2.6"/><path d="M2.4 12 7.4 7.8v8.4Z"/>`,
  flee: `<path d="M13.4 3h7.8v18h-7.8" ${S} stroke-width="2.4"/><path d="M2.8 12h9" ${S} stroke-width="2.6"/><path d="M13.2 12 8.2 7.8v8.4Z"/>`,
  junk: `<rect x="5" y="2.4" width="14" height="19.2" rx="2"/><path d="M12.6 2.6 10 8.4l3.4 2.6-2.8 4.8 1.8 2.4-1.4 3.4" ${CUT(1.6)}/>`,
  pour: `<path fill-rule="evenodd" d="M2.8 6.4h12.4l-1.5 15H4.3Zm1.9 1.8.5 5.2h7.6l.5-5.2Z"/><path d="M19 2.2v7.6M15.2 6h7.6" ${S} stroke-width="2.4"/>`,
  hesitate: `<rect x="5.6" y="4.4" width="4.2" height="15.2" rx="1"/><rect x="14.2" y="4.4" width="4.2" height="15.2" rx="1"/>`,
  // the case
  advance: `<rect x="2" y="7.4" width="6" height="9.2" rx=".8"/><rect x="9.6" y="7.4" width="6" height="9.2" rx=".8" ${S} stroke-width="1.8"/><path d="M17.6 7.2 21.8 12l-4.2 4.8" ${S} stroke-width="2.4"/>`,
  rewrite: `<path d="M3.4 20.6l1.2-5L16.2 4a2 2 0 0 1 2.8 0l1 1a2 2 0 0 1 0 2.8L8.4 19.4Z"/><path d="M14.6 5.6l3.8 3.8M4.6 15.6l3.8 3.8" ${CUT(1.4)}/>`,
  swap: `<path d="M4 8h14" ${S} stroke-width="2.4"/><path d="M21 8 16 4v8Z"/><path d="M20 16H6" ${S} stroke-width="2.4"/><path d="M3 16l5-4v8Z"/>`,
  ko: `<path d="M12 .8l2.3 5 5.2-2-.9 5.4 5.2 1.6-4.4 3.2 3.3 4.4-5.5.2.6 5.4-4.8-2.6L12 25l-1.9-3.6-4.8 2.6.6-5.4-5.5-.2 3.3-4.4L-.6 10.8l5.2-1.6-.9-5.4 5.2 2Z" transform="translate(0 -.4) scale(1 .98)"/>`,
  tick: `<path d="M3.6 12.6 9.4 18.4 20.6 6.4" ${S} stroke-width="3.6"/>`,
  chevron: `<path d="M8 3.8 16.2 12 8 20.2" ${S} stroke-width="3.4"/>`,
  plus: `<path d="M12 3.8v16.4M3.8 12h16.4" ${S} stroke-width="3.6"/>`,
  hat: `<path d="M2.4 16.2c3.2 1.6 16 1.6 19.2 0-1.1 2-4.3 3.3-9.6 3.3s-8.5-1.3-9.6-3.3Z"/><path d="M6.6 15.4 7.8 8.2c.3-2.2 2.1-3.4 4.2-3.4s3.9 1.2 4.2 3.4l1.2 7.2c-3.4.9-7.4.9-10.8 0Z"/><path d="M7.2 12.4c3.1.6 6.5.6 9.6 0" ${CUT(1.5)}/>`,
  folder: `<path d="M2.2 5.6c0-.9.7-1.6 1.6-1.6h5.4l2 2.4h9c.9 0 1.6.7 1.6 1.6v11.4c0 .9-.7 1.6-1.6 1.6H3.8c-.9 0-1.6-.7-1.6-1.6Z"/><path d="M7.6 13.4l3 3 6-6" ${CUT(2.2)}/>`,
  coin: `<circle cx="12" cy="12" r="9.8"/><path d="M15 8.9c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6.2 1.7 6.2 4.8 0 1.4-1.3 2.4-3.2 2.4-1.4 0-2.6-.6-3.2-1.6M12 5.2v13.6" ${CUT(1.7)}/>`,
  heart: `<path d="M12 21.2C5 16.3 2.4 12.7 2.4 8.9A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 9.6 2.3c0 3.8-2.6 7.4-9.6 12.3Z"/>`,
  first: `<path d="M4 3.6h16" ${S} stroke-width="2.8"/><path d="M12 21V10.4" ${S} stroke-width="3"/><path d="M12 6.4l5.4 5.8H6.6Z"/>`,
  clue: `<path d="M5 5h14v16H5Z"/><circle cx="12" cy="4.6" r="2.6"/><path d="M8 11h8M8 14.6h8M8 18h5" ${CUT(1.4)}/>`,
  next: `<path d="M4.4 5.4 10.6 12l-6.2 6.6M12.4 5.4 18.6 12l-6.2 6.6" ${S} stroke-width="3"/>`,
  // the table
  deck: `<rect x="7.6" y="2.6" width="12.4" height="16" rx="1.6"/><rect x="4" y="5.6" width="12.4" height="16" rx="1.6" ${CUT(1.6)}/><rect x="4" y="5.6" width="12.4" height="16" rx="1.6"/><path d="M10.2 10.2l2.4 3.4-2.4 3.4-2.4-3.4Z" ${CUT(1.4)}/>`,
  discard: `<rect x="3.4" y="7.4" width="11.6" height="14.6" rx="1.4" transform="rotate(-14 9.2 14.7)"/><rect x="9.6" y="4.2" width="11.6" height="14.6" rx="1.4" transform="rotate(16 15.4 11.5)" ${CUT(1.8)}/><rect x="9.6" y="4.2" width="11.6" height="14.6" rx="1.4" transform="rotate(16 15.4 11.5)"/>`,
  eye: `<path fill-rule="evenodd" d="M1.6 12C4.4 6.8 8 4.8 12 4.8s7.6 2 10.4 7.2C19.6 17.2 16 19.2 12 19.2S4.4 17.2 1.6 12Zm10.4 4.2a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Z"/><circle cx="12" cy="12" r="1.9"/>`,
  exhaust: `<rect x="4.4" y="2.4" width="15.2" height="19.2" rx="1.8"/><path d="M12 7c.6 2.2 3.2 3.4 3.2 6.2a3.2 3.2 0 0 1-6.4 0c0-1.6.8-2.6 1.6-3.2.1 1 .6 1.6 1.2 1.7C11.3 10 11.5 8.6 12 7Z" fill="var(--cut)"/>`,
  spend: `<path d="M3 13.4v6.8h18v-6.8" ${S} stroke-width="2.6"/><path d="M12 16.6V5" ${S} stroke-width="2.8"/><path d="M12 1.8 17.2 7.4H6.8Z"/>`,
  undo: `<path d="M8.2 6.8h7a5.6 5.6 0 0 1 0 11.2H8.4" ${S} stroke-width="2.8"/><path d="M3 6.8 9.2 1.8v10Z"/>`,
  link: `<rect x="1.8" y="7.4" width="11.6" height="9.2" rx="4.6" ${S} stroke-width="2.6"/><rect x="10.6" y="7.4" width="11.6" height="9.2" rx="4.6" ${S} stroke-width="2.6"/>`,
  // the five symbols and the wild
  boot: `<path d="M5.4 2.6h6.2v10.2l7.6 2c1.6.4 2.4 1.5 2.4 3v1.8H2.8v-4.4l2.6-.6Z"/><path d="M2.8 21.4h18.6" stroke="currentColor" stroke-width="2.2"/><path d="M5.6 6.6h5.8M5.6 9.4h5.8" ${CUT(1.3)}/>`,
  lens: `<circle cx="9.6" cy="9.6" r="6.2" ${S} stroke-width="3.2"/><path d="M14.4 14.4 21 21" ${S} stroke-width="4"/>`,
  lips: `<path d="M1.8 12.2c2.4-3.8 4.8-6.2 7.2-6.2 1.3 0 2.2.7 3 1.4.8-.7 1.7-1.4 3-1.4 2.4 0 4.8 2.4 7.2 6.2-3.2 5.4-6.6 7.6-10.2 7.6S5 17.6 1.8 12.2Z"/><path d="M3.6 12.2c3.2 1.4 13.6 1.4 16.8 0" ${CUT(1.6)}/>`,
  key: `<path fill-rule="evenodd" d="M7.2 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 3.1a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8Z"/><rect x="11.4" y="10.5" width="11" height="3" rx=".6"/><rect x="16.8" y="13" width="2.2" height="4" rx=".4"/><rect x="20.2" y="13" width="2.2" height="2.8" rx=".4"/>`,
  book: `<path d="M1.6 5.2c3.6-1 7-.6 9.6 1.6v13.6c-2.6-1.8-6-2.2-9.6-1.4Z"/><path d="M22.4 5.2c-3.6-1-7-.6-9.6 1.6v13.6c2.6-1.8 6-2.2 9.6-1.4Z"/>`,
  wild: `<path d="M12 4.6 19.4 12 12 19.4 4.6 12Z"/><path d="M12 9.2 14.8 12 12 14.8 9.2 12Z" fill="var(--cut)"/><path d="M12 .6v3M12 20.4v3M.6 12h3M20.4 12h3" ${S} stroke-width="2"/>`,
};
window.GLYPH_NAMES = Object.keys(window.GLYPHS);
