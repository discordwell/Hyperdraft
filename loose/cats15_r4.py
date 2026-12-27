p='rounds.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
i=s.index("  /** The one that did most, or another, as a whole sentence. */"); j=s.index("  const ill = () => {")
s=s[:i]+'''  /** A cat and what it did as a whole sentence; `alone`: without who won, where it did it all. */
  const tells = ({ cat, does }: (typeof cats)[number], alone: boolean) => {
    if (/^(you|they)\\b/.test(does!)) return `${beat}, and ${does}`;
    if (/^won\\b/.test(does!) || (alone && cat !== other && /^(sent|drove|took|came)\\b/.test(does!))) return `${name(cat)} ${does}`;
    if (cat === other) return `${beat}, who ${does}`;
    if (alone && winner === fav && cat !== best) return `${name(cat)} ${does}`;
    return `${over}, ${winner === fav ? 'and' : 'but'} ${cat === best ? '' : `${name(cat)} `}${does}`;
  };
'''+s[j:]
r("if (most && most.left <= 0) return tells(most);","if (most && most.left <= 0) return tells(most, true);")
i=s.index("    const came = [best, other].filter"); j=s.index("  if (decides(sick, half)) return ill();")
s=s[:i]+'''    if (most && most.left <= half) return tells(most, false);
    const came = [best, other].filter((cat) => after[fav][place].includes(cat) && !before[fav][place].includes(cat)).length;
    return came ? `${beat}: ${came === 1 ? 'one cat' : 'two cats'} ${at(fav, place)}` : over;
  }
'''+s[j:]
r("if (most && most.left <= half) return tells(most);","if (most && most.left <= half) return tells(most, false);")
r("const COUNT = ['no', 'one', 'two', 'three', 'four'];\n","")
r("(round, here, cat !== best && was?.side !== here.side)","(round, here, ![best, other].includes(cat) && was?.side !== here.side)")
open(p,'w').write(s)
