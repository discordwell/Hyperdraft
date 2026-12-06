"""The stage design's symbols, as flat SVG silhouettes on a 24 by 24 grid.

Each entry is (inner SVG markup, tooltip). Paths are filled with
`currentColor` and the even-odd rule; the page adds the dark offset
(a hard drop shadow in charcoal), which is the pulp cover look skin B
draws its interface with. Card symbols reuse the client's solid glyphs
(yard/packages/client/src/shared/theme/glyphs.ts) unchanged.
"""

P = lambda d: f'<path fill-rule="evenodd" d="{d}"/>'

SYMBOLS = {
    # --- card symbols (unchanged from glyphs.ts) ---
    "boot": (P("M5.5 2H13v9.1l5.7 2.3c1.7.7 2.8 1.9 2.8 3.4V18H5.5z M4 19.6h18.5V22H4z"), "Boot: brute strength."),
    "lens": (P("M9.5 1.8a7.7 7.7 0 1 0 0 15.4a7.7 7.7 0 1 0 0-15.4z M9.5 4.6a4.9 4.9 0 1 1 0 9.8a4.9 4.9 0 1 1 0-9.8z M14.4 16.4l2-2l6.3 6.3l-2 2z"), "Lens: investigation."),
    "lips": (P("M1.5 11.4C4.2 7.9 6.8 6.4 9.3 7.2c1.2.4 2 1.1 2.7 1.8c.7-.7 1.5-1.4 2.7-1.8c2.5-.8 5.1.7 7.8 4.2c-4-.9-7-.6-10.5.2c-3.5-.8-6.5-1.1-10.5-.2z M1.5 12.7c4-.6 7-.2 10.5.4c3.5-.6 6.5-1 10.5-.4c-2.6 4.6-6.6 6.3-10.5 6.3s-7.9-1.7-10.5-6.3z"), "Lips: talking to people."),
    "key": (P("M6 7.2a4.8 4.8 0 1 0 0 9.6a4.8 4.8 0 1 0 0-9.6z M6 9.9a2.1 2.1 0 1 1 0 4.2a2.1 2.1 0 1 1 0-4.2z M11.1 10.6H23v2.8H11.1z M16.4 13.4h2.3v4.4h-2.3z M20.4 13.4H23v3.1h-2.6z"), "Key: gaining access."),
    "book": (P("M11.1 6.4C8.9 4.8 5.6 4.2 1.5 4.9v14.4c4.1-.6 7.4 0 9.6 1.5z M12.9 6.4c2.2-1.6 5.5-2.2 9.6-1.5v14.4c-4.1-.6-7.4 0-9.6 1.5z"), "Book: knowledge."),
    "wild": (P("M12 3.2L20.8 12L12 20.8L3.2 12z M12 7.6L7.6 12L12 16.4L16.4 12z M10.9 0h2.2v2.4h-2.2z M10.9 21.6h2.2V24h-2.2z M0 10.9h2.4v2.2H0z M21.6 10.9H24v2.2h-2.4z"), "Wild: counts as any one symbol."),
    # --- attack weapons (drawn inside the red hit burst) ---
    "fist": (P("M17.5 6.8h3.2c.9 0 1.6.7 1.6 1.6v6.4c0 .9-.7 1.6-1.6 1.6h-3.2z M5.6 5.2c-1.5 0-2.6 1.2-2.6 2.6v.4c0 1.4 1.2 2.6 2.6 2.6H3.9c-.9 0-1.6.7-1.6 1.6v.4c0 .9.7 1.6 1.6 1.6h.4c-.9 0-1.6.7-1.6 1.6v.4c0 .9.7 1.6 1.6 1.6h.6c-.6.3-.9.9-.9 1.5 0 1 .8 1.8 1.8 1.8h7.7c2.6 0 4.5-1.9 4.5-4.5V8.6c0-1.9-1.5-3.4-3.4-3.4z M8.6 7.6h6.2c.6 0 1 .4 1 1s-.4 1-1 1H8.6z"), "Punch."),
    "blade": (P("M22 2c-1.2 5.3-4.8 9.6-9.6 13l-3.4-3.4C12.4 6.8 16.7 3.2 22 2z M7.2 11.4l1.5-1.5 5.4 5.4-1.5 1.5z M9.9 16.2l2.1 2.1-5.6 5.1c-.6.6-1.6.6-2.2 0l-.1-.1c-.6-.6-.6-1.6 0-2.2z"), "Blade."),
    "club": (P("M15 3.4c1.8-1.8 4.6-1.8 6.3 0 1.8 1.8 1.8 4.6 0 6.3L9 22c-.9.9-2.4.9-3.3 0L3.2 19.4c-.9-.9-.9-2.4 0-3.3z M5.2 15.6l1-1 3.4 3.4-1 1z"), "Club or bottle: a blunt hit."),
    "bite": (P("M2 4h20v3.2l-2.4 3.6-2.4-3.6-2.4 3.6-2.4-3.6-2.4 3.6-2.4-3.6-2.4 3.6L2 7.2z M2 20h20v-3.2l-2.4-3.6-2.4 3.6-2.4-3.6-2.4 3.6-2.4-3.6-2.4 3.6-2.4-3.6L2 16.8z"), "Bite."),
    "bullet": (P("M12 1.4c2.5 2.1 3.8 4.8 3.8 7.8H8.2c0-3 1.3-5.7 3.8-7.8z M8.2 10.4h7.6v9H8.2z M7.2 20.4h9.6v2.2H7.2z"), "Gunshot."),
    # --- block and statuses ---
    "shield": (P("M12 1.6l8.6 3.2v6.4c0 5.4-3.6 9.9-8.6 11.2-5-1.3-8.6-5.8-8.6-11.2V4.8z"), "Block: absorbs damage. Gone when its owner's turn starts."),
    "exposed": (P("M12 1.6l8.6 3.2v6.4c0 5.4-3.6 9.9-8.6 11.2-5-1.3-8.6-5.8-8.6-11.2V4.8z M11 3.6l1.9 4.4-2.4 3.4 2.8 3.6-1.8 4.8 1.3.4 2.2-5.2-2.6-3.6 2.4-3.4-2-4.6z"), "Exposed: takes 50% more attack damage. Drops 1 each turn."),
    "grit": (P("M4.2 21.5c-1.3 0-2.2-1-2.2-2.2 0-4.3 2.3-7.8 5.6-9.9l1.2-5.1c.4-1.5 1.9-2.4 3.4-2.1l2.6.5c1.3.3 2 1.6 1.5 2.8l-.9 2.2c-.4.9-1.4 1.4-2.3 1.1l-.5-.2-.8 3.6c1.7-1.2 3.7-1.8 5.8-1.6 2.9.3 5.2 2.8 5.2 5.7V19c0 1.4-1.1 2.5-2.5 2.5z"), "Grit: +1 damage to each hit of its owner's attacks. Lasts the encounter."),
    "shaken": (P("M1.5 6.2l3.4-3 3.4 3 3.4-3 3.4 3 3.4-3 3.4 3 1.6-1.4v3l-1.6 1.4-3.4-3-3.4 3-3.4-3-3.4 3-3.4-3-3.4 3L1.5 9.2z M1.5 12.7l3.4-3 3.4 3 3.4-3 3.4 3 3.4-3 3.4 3 1.6-1.4v3l-1.6 1.4-3.4-3-3.4 3-3.4-3-3.4 3-3.4-3-3.4 3-1.5-1.3z M1.5 19.2l3.4-3 3.4 3 3.4-3 3.4 3 3.4-3 3.4 3 1.6-1.4v3l-1.6 1.4-3.4-3-3.4 3-3.4-3-3.4 3-3.4-3-3.4 3-1.5-1.3z"), "Shaken: deals 25% less attack damage. Drops 1 each turn."),
    "bleeding": (P("M12 1.8c3.8 5.2 6.9 8.9 6.9 13.1a6.9 6.9 0 0 1-13.8 0c0-4.2 3.1-7.9 6.9-13.1z"), "Bleeding: loses that much HP as its turn starts, then drops 1. Block does not stop it."),
    # --- drink ---
    "glass": (P("M4.6 2.5h14.8l-1.9 19H6.5z M6.9 4.6h10.2l-.7 6.6H7.6z"), "Drinks: the count is read as your next turn starts, then drops 1. From 3, attacks may miss; from 4, symbols may go dead."),
    "miss": (P("M2.5 16.5C4.6 9.6 10.8 5.2 18 5.6l-.3-2.6 4.8 4-4.6 3.8.2-2.6c-5.9-.5-10.8 3-12.6 8.9z M14.5 13a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 1 0 0-7.2z M14.5 14.8a1.8 1.8 0 1 1 0 3.6a1.8 1.8 0 1 1 0-3.6z"), "This Attack misses this turn: it deals no damage and does the rest of its text."),
    "dead": (P("M12 3.2L20.8 12L12 20.8L3.2 12z M12 7.6L7.6 12L12 16.4L16.4 12z") + P("M3.6 19l15.4-15.4 1.6 1.6L5.2 20.6z"), "Dead symbols: this card has no symbols this turn, so it cannot be spent. It can still be played."),
    # --- other intents ---
    "summon": (P("M15 3.2a3.8 3.8 0 1 0 0 7.6a3.8 3.8 0 1 0 0-7.6z M8 21.5c0-4.3 3.1-7.6 7-7.6s7 3.3 7 7.6z M2 9.6h2.4V7.2h2.2v2.4H9v2.2H6.6v2.4H4.4v-2.4H2z"), "Someone arrives."),
    "flee": (P("M2.5 2.5h10v19h-10z M4.6 4.6v14.8h5.8V4.6z M11 10.6h6.4V7.2l5.6 4.8-5.6 4.8v-3.4H11z"), "Leaves the fight."),
    "junk": (P("M5 2.5l3 1.2 3-1.2 3 1.2 3-1.2 2.4 2.2-1 3.1 1 3.1-1 3.1 1 3.1-1 3.1-2.4 2.3-3-1.2-3 1.2-3-1.2-3 1.2-2.4-2.3 1-3.1-1-3.1 1-3.1-1-3.1 1-3.1z M8 8h8v1.6H8z M8 11.5h8v1.6H8z"), "Puts a Junk card into your discard pile."),
    "pour": (P("M4.6 6.5h12.8l-1.7 15H6.3z M6.7 8.6h8.6l-.5 4.6H7.2z M18.5 2.2h2.2v2.2h2.2v2.2h-2.2v2.2h-2.2V6.6h-2.2V4.4h2.2z"), "Pours you a drink: adds to your drinks."),
    "advance": (P("M1.5 8.5h6v7h-6z M9 8.5h6v7H9z M10.6 10.1v3.8h2.8v-3.8z M16.5 8.5h6v7h-6z M18.1 10.1v3.8h2.8v-3.8z"), "Fills a box on the rival's meter."),
    "rewrite": (P("M3 21l1.3-5.2L15.6 4.5l3.9 3.9L8.2 19.7z M17 3.1l1.6-1.6 3.9 3.9-1.6 1.6z"), "Rewrites a step of the case."),
    "hesitate": (P("M6 4h4.2v16H6z M13.8 4H18v16h-4.2z"), "Does nothing this turn."),
    "hidden": (P("M7.8 8.6C7.8 5.6 9.8 3.5 12.5 3.5c2.7 0 4.7 1.9 4.7 4.4 0 2.2-1.3 3.3-2.6 4.2-1 .7-1.4 1.1-1.4 2.2v.7h-2.8v-1c0-2 1-3 2.3-3.9 1-.7 1.6-1.2 1.6-2.2 0-1.1-.8-1.9-2-1.9-1.2 0-2.1.9-2.1 2.4z M10.4 16.7h2.8v2.8h-2.8z"), "Hidden: you cannot see what it will do."),
    "fire": (P("M12 1.5c1 3.8 6 6.1 6 12a6 6 0 0 1-12 0c0-2.9 1.4-4.6 2.8-6.1.2 2 1.1 3.1 2.3 3.5C10.5 7.6 11 4.5 12 1.5z M12 13.2c1.6 1.5 2.6 2.9 2.6 4.3a2.6 2.6 0 0 1-5.2 0c0-1.4 1-2.8 2.6-4.3z"), "Fire: damage to you at the enemy turn. Block stops it."),
    "wave": (P("M1.5 8.4c2.2-2.2 4.4-2.2 6.6 0s4.4 2.2 6.6 0 4.4-2.2 6.6 0l1.2 1.1v3l-1.2-1.1c-2.2-2.2-4.4-2.2-6.6 0s-4.4 2.2-6.6 0-4.4-2.2-6.6 0L.3 12.5v-3z M1.5 15c2.2-2.2 4.4-2.2 6.6 0s4.4 2.2 6.6 0 4.4-2.2 6.6 0l1.2 1.1v3l-1.2-1.1c-2.2-2.2-4.4-2.2-6.6 0s-4.4 2.2-6.6 0-4.4-2.2-6.6 0L.3 19.1v-3z"), "Cold water: damage to you at the enemy turn. Block stops it."),
    # --- the case rail ---
    "crowd": (P("M6 5.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6z M18 5.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6z M12 3.5a3.4 3.4 0 1 0 0 6.8a3.4 3.4 0 1 0 0-6.8z M.5 20c0-3.6 2.4-6.4 5.5-6.4 1.2 0 2.3.4 3.2 1.1-1.2 1.5-1.9 3.3-1.9 5.3z M23.5 20c0-3.6-2.4-6.4-5.5-6.4-1.2 0-2.3.4-3.2 1.1 1.2 1.5 1.9 3.3 1.9 5.3z M5.6 21.5c0-4.4 2.9-7.9 6.4-7.9s6.4 3.5 6.4 7.9z"), "Defeat all enemies."),
    "strike": (P("M2.5 19.2L19.2 2.5l2.3 2.3L4.8 21.5z"), "Defeat."),
    "chevron": (P("M7.5 3.5l8.5 8.5-8.5 8.5-2.7-2.7 5.8-5.8-5.8-5.8z"), "Then: steps in order, left to right."),
    "plus": (P("M10.2 3.5h3.6v6.7h6.7v3.6h-6.7v6.7h-3.6v-6.7H3.5v-3.6h6.7z"), "Together: these steps are open at once, in any order."),
    "flash": (P("M12 .8l2.2 6.3 6.1-2.6-2.9 6 6.3 2-6.3 2 2.9 6-6.1-2.6L12 24.2l-2.2-6.3-6.1 2.6 2.9-6-6.3-2 6.3-2-2.9-6 6.1 2.6z"), "When this step fills, something happens."),
    "check": (P("M2.8 12.6l2.8-2.8 4.4 4.4 8.4-8.4 2.8 2.8L10 19.8z"), "Done."),
    "survive": (P("M12 1.6l8.6 3.2v6.4c0 5.4-3.6 9.9-8.6 11.2-5-1.3-8.6-5.8-8.6-11.2V4.8z M12 4.2l-6 2.3v4.7c0 4 2.5 7.4 6 8.6z"), "Survive enemy turns: one pip per enemy turn you live through."),
    "coin": (P("M12 1.8a10.2 10.2 0 1 0 0 20.4a10.2 10.2 0 1 0 0-20.4z M12 4.4a7.6 7.6 0 1 1 0 15.2a7.6 7.6 0 1 1 0-15.2z M11 6.5h2v1.3c1.4.2 2.4 1 2.7 2.3l-1.9.5c-.2-.7-.8-1.1-1.8-1.1-1.1 0-1.6.4-1.6 1 0 .7.7.9 2.1 1.2 2 .4 3.4 1.1 3.4 2.9 0 1.4-1 2.4-2.9 2.7v1.3h-2v-1.3c-1.6-.2-2.7-1.1-3-2.5l1.9-.5c.3.9 1 1.3 2.1 1.3 1.2 0 1.8-.4 1.8-1.1 0-.7-.6-.9-2.1-1.2-1.9-.4-3.3-1.1-3.3-2.8 0-1.3 1-2.3 2.6-2.6z"), "Gold."),
    "pin": (P("M9 2h6l-1 2 3 6H7l3-6z M11.1 10.8h1.8V22l-.9 1.5-.9-1.5z M5.5 10h13v1.8h-13z"), "Fill this first: this turn's symbols go to the optional step before the case."),
    # --- piles, controls, run bar ---
    "drawpile": (P("M7 2.5h12.5v17H7z M9 4.5v13h8.5v-13z M13.25 6.5l3 4.5-3 4.5-3-4.5z M4.5 5h1.5v17H17v1.5H4.5z"), "Draw pile: cards you have not drawn."),
    "discard": (P("M4.5 4.6l11-2.1 3.3 17.1-11 2.1z M6.9 6.2l2.6 13.5 7-1.3L13.9 4.9z M16.3 4.3l3.4-.4 1.8 15.4-1.6.2z"), "Discard pile: shuffled into the draw pile when it runs out."),
    "exhaust": (P("M5 3h11v18H5z M12 8.5c.6 2.2 3.4 3.3 3.4 6.4a3.4 3.4 0 0 1-6.8 0c0-1.5.8-2.5 1.6-3.3.1 1.1.6 1.7 1.2 1.9-.1-1.8.1-3.4.6-5z"), "Exhausted: out of your deck until the encounter ends."),
    "slot": (P("M6.5 2.5h8.5l5 5v14H6.5z M8.5 4.5v15h9.5V8.3l-3.8-3.8z M10.4 6.6a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2z"), "Spend: these cards' symbols go to the case when you end your turn."),
    "undo": (P("M9.2 4.5L2.8 10l6.4 5.5v-3.4c4.7 0 8.1 1.5 10.3 5.5-.4-6-3.9-9.6-10.3-10z"), "Undo the last thing you did this turn."),
    "casebook": (P("M2 5h7.5l2 2.2H22v13.3H2z M4 9.2v9.3h16V9.2z"), "Casebook: leads, flags and the story so far."),
    "log": (P("M5 2.5h14v19H5z M7 4.5v15h10v-15z M8.5 7h7v1.4h-7z M8.5 10h7v1.4h-7z M8.5 13h7v1.4h-7z M8.5 16h4.5v1.4H8.5z"), "Log: everything that happened, as sentences."),
    "deck": (P("M8.5 2.5h11v15.5h-11z M10.4 4.4v11.7h7.2V4.4z M6.3 5.5H7.6v14.3h9.6v1.4H6.3z M4 8.5h1.3v14h9.6V24H4z"), "Your deck."),
    "menu": (P("M3 5h18v2.6H3z M3 10.7h18v2.6H3z M3 16.4h18V19H3z"), "Menu."),
    "nextturn": (P("M2.5 4h10v16h-10z M4.5 6v12h6V6z M14 7.2l2.4-2.2 6.4 7-6.4 7-2.4-2.2 4.4-4.8z"), "Happens as your next turn starts."),
    "clip": (P("M8.2 6.2v10.4a3.8 3.8 0 0 0 7.6 0V5.3a2.6 2.6 0 0 0-5.2 0v10.3h1.8V5.3a.8.8 0 0 1 1.6 0v11.3a2 2 0 0 1-4 0V6.2z"), "Paired: shares a symbol with the card to its left."),
}

# Colour roles from yard/packages/client/src/shared/theme/skin-b.ts.
RED = "#D2312B"
YELLOW = "#F2D03C"
CREAM = "#F3ECDA"
PAPER = "#F6F1E3"
CHARCOAL = "#26272B"
INK = "#1D1A19"
SLATE = "#3E5268"
SLATE_DARK = "#253140"
DEEP_RED = "#7E2420"
GREY = "#8A8D90"
GREEN = "#3D6B45"


def sprite() -> str:
    """The <svg> symbol sprite every mock page inlines once."""
    parts = [f'<symbol id="s-{k}" viewBox="0 0 24 24">{v[0]}</symbol>' for k, v in SYMBOLS.items()]
    return '<svg width="0" height="0" style="position:absolute">' + "".join(parts) + "</svg>"
