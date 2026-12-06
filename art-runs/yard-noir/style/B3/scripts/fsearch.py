"""Search Commons files by text (namespace 6). usage: fsearch.py <cache> <text>"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import commons as C
d = C.api(Path(sys.argv[1]), {'action': 'query', 'list': 'search', 'srnamespace': '6', 'srsearch': sys.argv[2], 'srlimit': '30'})
for x in d.get('query', {}).get('search', []):
    print('  ', x['title'])
