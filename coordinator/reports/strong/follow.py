"""follow.py RECORD...   Per match: at each play, which of the weighed lines it took (1..), or own (what the first line was)."""
import sys, json, re
def texts(rec):
    for l in open(rec):
        try: d = json.loads(l)
        except ValueError: continue
        if d.get('type') not in ('assistant', 'user'): continue
        c = d['message']['content']
        for p in c if isinstance(c, list) else []:
            if p['type'] == 'tool_use': yield 'call', p['name'].split('__')[-1], p['input']
            elif p['type'] == 'tool_result':
                r = p['content']; yield 'back', '', r if isinstance(r, str) else '\n'.join(x.get('text', '') for x in r)
            elif p['type'] == 'text': yield 'said', '', p['text']
for rec in sys.argv[1:]:
    lines, out, last = [], [], ''
    for what, tool, x in texts(rec):
        if what == 'back':
            found = re.findall(r'^\d+\.(?: WINS (\d+)% of (\d+) \(\+-(\d+)\))?(?: YOUR LINE)? (.*)\n\s+as moves: (.*)$', x, re.M)
            if found: lines = found
            last = x
        elif what == 'call' and tool == 'play':
            mv = ', '.join(m.strip().strip('`') for m in x.get('moves', []))
            at = next((i for i, f in enumerate(lines, 1) if f[4].strip() == mv), None)
            pre = next((i for i, f in enumerate(lines, 1) if f[4].strip().startswith(mv) or mv.startswith(f[4].strip())), None)
            rate = lines[0][0] if lines else '-'
            if at: out.append(f'{at}({lines[at-1][0]})')
            elif pre: out.append(f'~{pre}({rate})')
            else: out.append(f'OWN({rate}) ' + mv + ' | first: ' + (lines[0][4] if lines else ''))
            lines = []
        elif what == 'call': out.append(tool)
    res = re.search(r'You (won|lost)|The match is over\. [^.]*', last)
    print(rec.split('/')[-1][:30], res.group(0) if res else '?'); 
    for o in out: print('   ', o)
