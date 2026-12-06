"""Categories of one Commons file. usage: cats.py <cache> <File:title>"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import commons as C
d = C.api(Path(sys.argv[1]), {'action': 'query', 'prop': 'categories', 'titles': sys.argv[2], 'cllimit': '50'})
for p in d['query']['pages'].values():
    print([c['title'] for c in p.get('categories', [])])
