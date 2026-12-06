"""Search Commons categories by text (namespace 14), via commons.py's slow cached curl. usage: search.py <cache> <text>"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import commons as C
d = C.api(Path(sys.argv[1]), {'action': 'query', 'list': 'search', 'srnamespace': '14', 'srsearch': sys.argv[2], 'srlimit': '15'})
print(sys.argv[2], '->', [x['title'] for x in d.get('query', {}).get('search', [])])
