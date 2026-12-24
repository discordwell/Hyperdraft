"""Writes src/wiki/looks/<game>.json, a line a sign: what the sign says, and then what it looks like."""
import json,pathlib
def write(game, signs, called):
    line=lambda k,v: f"  {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}"
    out='{\n "signs": {\n'+',\n'.join(line(k,v) for k,v in signs.items())+'\n },\n "called": {\n'+',\n'.join(line(k,v) for k,v in called.items())+'\n }\n}\n'
    p=pathlib.Path('~/wt/wiki-frame/src/wiki/looks'); p.mkdir(exist_ok=True); json.loads(out); (p/f'{game}.json').write_text(out)
