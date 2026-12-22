exec(open("/tmp/mcl/edit.py").read().split("W = ")[0])
D = "frontend/src/table/games/minecraft/"
sub("src/ai/minecraft/port.py",
 ('''            how = "Their guard keeps you from the torch" if guarded else f"One strike puts {'a' if torches[1:] else 'the'} torch out"
            return f"Monsters need the dark. {how}", tuple(f"torch{n}" for n in torches)
''', '''            it = "a torch" if torches[1:] else "the torch"
            why = f"Too bright: their guard keeps {it}" if guarded else f"Too bright: strike {it} out"
            return why, tuple(f"torch{n}" for n in torches)
'''))
sub(D + "scene/places.ts",
 ("""  node(who: Who, lane: number): P3;
  home""", """  /** Numbers stand no lower than this: under it lie the buttons. */
  floor: number;
  node(who: Who, lane: number): P3;
  home"""),
 ("""    node: (who, lane) => (phone""", """    floor: phone ? h - 192 : h,
    node: (who, lane) => (phone"""))
sub(D + "World.tsx",
 ("""  const style = useBox(box);
  return (
    <Thing id={real} ghost={ghost} className="mc-body\"""", """  const style = useBox(box);
  const foot = box.top + box.height;
  const under = line !== null ? line + 4 - foot : !mob && places.phone ? Math.min(0, places.floor - 7 - foot) : 0;
  return (
    <Thing id={real} ghost={ghost} className="mc-body\""""),
 ("""style={line === null ? style : { ...style, '--under': `${line + 4 - box.top - box.height}px` } as CSSProperties}>""", """style={{ ...style, '--under': `${under}px` } as CSSProperties}>"""))
sub(D + "minecraft.css",
 (".mc[data-phone] .mc-plate[data-quiet] { top: calc(100% - 10px); }", ".mc[data-phone] .mc-plate[data-quiet] { top: calc(100% - 10px + var(--under, 0px)); }"),
 (".mc-torch .mc-plate { z-index: 2; } /*", ".mc-torch .mc-plate { z-index: 2; top: calc(100% - 28px); } /*"),
 (".mc-torch[data-aimed]::before { inset: -15px -20px -10px; }", ".mc-torch[data-aimed]::before { inset: -15px -20px -10px; }\n"
  ".mc[data-phone] .mc-torch::before { --long: 13px; --thick: 4px; inset: -10px -6px 28px 10px; } /* seen from behind, its lantern hangs to the right */\n"
  ".mc[data-phone] .mc-torch[data-aimed]::before { inset: -15px -11px 23px 5px; }\n"
  ".mc[data-phone] .mc-torch .mc-plate { left: calc(50% + 8px); top: calc(100% - 37px); }"),
 (".mc .t-controls { display: flex; flex-direction: column; gap: 10px; }", ".mc .t-controls { --undo: 40px; --apart: 10px; display: flex; flex-direction: column; gap: var(--apart); }"),
 (".mc .t-controls .t-button { position: relative; min-height: 40px;", ".mc .t-controls .t-button { position: relative; min-height: var(--undo);"),
 ("  .mc:not([data-phone]) .t-controls .t-button { min-height: 30px; font-size: 17px; }", "  .mc:not([data-phone]) .t-controls { --undo: 30px; }\n  .mc:not([data-phone]) .t-controls .t-button { font-size: 17px; }"),
 ("  .mc:not([data-phone]) .t-controls { gap: 7px; }", "  .mc:not([data-phone]) .t-controls { --apart: 7px; }"),
 ("bottom: calc(100% + 56px); max-width: none; padding: 2px 9px; white-space: nowrap; } /* one line over Undo, under the numbers of the cave */",
  "bottom: calc(100% + var(--undo) + var(--apart) + 5px); max-width: none; padding: 1px 9px; white-space: nowrap; } /* one line over Undo, under the numbers of the cave */\n"
  ".mc:not([data-phone]) .mc-right { position: relative; z-index: 1; }"))
sub(D + "index.tsx",
 ("  reminder: 'Monsters come where it is dark and empty',", "  // on a phone it lies where two squares of your base have their numbers: once something stands there, those are read\n"
  "  reminder: (board) => (isPhone(window.innerWidth) && (board.you.base[5].piece || board.you.base[8].piece) ? null : 'Monsters come where it is dark and empty'),"))
