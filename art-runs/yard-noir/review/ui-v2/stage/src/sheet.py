import sys
sys.path.insert(0, ".")
from symbols import SYMBOLS, sprite, SLATE_DARK, CREAM, CHARCOAL
cells = "".join(f'<div class="c"><svg class="b"><use href="#s-{k}"/></svg><svg class="s"><use href="#s-{k}"/></svg><span>{k}</span></div>' for k in SYMBOLS)
open(sys.argv[1], "w").write(f"""<!doctype html><meta charset=utf-8><style>
body{{margin:0;background:{SLATE_DARK};color:{CREAM};font:12px sans-serif;display:flex;flex-wrap:wrap;gap:6px;padding:10px}}
.c{{width:96px;height:96px;display:flex;flex-direction:column;align-items:center;gap:4px}}
svg{{fill:{CREAM};filter:drop-shadow(1.5px 1.5px 0 {CHARCOAL})}} .b{{width:48px;height:48px}} .s{{width:20px;height:20px}}
</style>{sprite()}{cells}""")
