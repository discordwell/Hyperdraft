"""Download the chosen reference covers from Wikimedia Commons and write ref/sources.tsv.

usage: python3 -I fetch_refs.py      (reads ref/lists/*.json written by commons.py files)

The covers were chosen from the category listings before any was looked at: every detective or crime title the
listings hold for 1928 to 1936, a few issues each, spread across the years, the larger scan where two exist.
Paperbacks: Commons holds one 1940s paperback line with painted crime covers (Popular Library, "PD US not
renewed"); ten crime titles spread across its numbers 16 to 229 (about 1943 to 1950).
"""
import csv
import json
import subprocess
import sys
from pathlib import Path

B3 = Path(__file__).resolve().parent.parent
REF = B3 / 'ref'

COVERS = [  # (exact Commons title, short file stem, title, year)
    ('File:Black Mask (May, 1928) cover.jpg', 'bm_1928_05', 'Black Mask, May 1928', 1928),
    ('File:Black Mask (August, 1928) cover.jpg', 'bm_1928_08', 'Black Mask, August 1928', 1928),
    ('File:Black Mask (November, 1928) cover.jpg', 'bm_1928_11', 'Black Mask, November 1928', 1928),
    ('File:Black Mask June 1929.jpg', 'bm_1929_06', 'Black Mask, June 1929', 1929),
    ('File:Black Mask Cover (October 1929).tif', 'bm_1929_10', 'Black Mask, October 1929', 1929),
    ('File:Black Mask no. 133 (January 1930).jpg', 'bm_1930_01', 'Black Mask, January 1930', 1930),
    ('File:Black Mask September 1930.jpg', 'bm_1930_09', 'Black Mask, September 1930', 1930),
    ('File:Black Mask November 1934.jpg', 'bm_1934_11', 'Black Mask, November 1934', 1934),
    ('File:Black Mask March 1935.jpg', 'bm_1935_03', 'Black Mask, March 1935', 1935),
    ('File:Detective Story (March 3 1928).jpg', 'ds_1928_03', 'Detective Story Magazine, 3 March 1928', 1928),
    ('File:Detective Story Magazine no. 606 (June 9, 1928 ).jpg', 'ds_1928_06', 'Detective Story Magazine, 9 June 1928', 1928),
    ('File:Detective Story Magazine 1930-01-25 cover.jpg', 'ds_1930_01', 'Detective Story Magazine, 25 January 1930', 1930),
    ('File:Detective Story Magazine 1930-02-15 cover.jpg', 'ds_1930_02', 'Detective Story Magazine, 15 February 1930', 1930),
    ('File:Detective Story Magazine 1930-03-01 cover.jpg', 'ds_1930_03', 'Detective Story Magazine, 1 March 1930', 1930),
    ('File:Spicy detective stories 193404 v1 n1.jpg', 'sd_1934_04', 'Spicy Detective Stories, April 1934', 1934),
    ('File:Spicy detective stories 193408.jpg', 'sd_1934_08', 'Spicy Detective Stories, August 1934', 1934),
    ('File:Spicy detective stories 193411.jpg', 'sd_1934_11', 'Spicy Detective Stories, November 1934', 1934),
    ('File:Spicy Detective Stories February 1935.jpg', 'sd_1935_02', 'Spicy Detective Stories, February 1935', 1935),
    ('File:Spicy Detective Stories April 1935.jpg', 'sd_1935_04', 'Spicy Detective Stories, April 1935', 1935),
    ('File:Black book detective 193306 v1 n1.jpg', 'bb_1933_06', 'Black Book Detective, June 1933', 1933),
    ('File:Black book detective 193312.jpg', 'bb_1933_12', 'Black Book Detective, December 1933', 1933),
    ('File:Black book detective 193404.jpg', 'bb_1934_04', 'Black Book Detective, April 1934', 1934),
    ('File:Black book detective 193502.jpg', 'bb_1935_02', 'Black Book Detective, February 1935', 1935),
    ('File:Black book detective 193605.jpg', 'bb_1936_05', 'Black Book Detective, May 1936', 1936),
    ('File:All detective 193211.jpg', 'ad_1932_11', 'All Detective Magazine, November 1932', 1932),
    ('File:All detective 193303.jpg', 'ad_1933_03', 'All Detective Magazine, March 1933', 1933),
    ('File:All detective 193310.jpg', 'ad_1933_10', 'All Detective Magazine, October 1933', 1933),
    ('File:All Detective Magazine February 1934.jpg', 'ad_1934_02', 'All Detective Magazine, February 1934', 1934),
    ('File:All detective 193411.jpg', 'ad_1934_11', 'All Detective Magazine, November 1934', 1934),
    ('File:Dime Mystery Book Magazine January 1933.jpg', 'dm_1933_01', 'Dime Mystery Book Magazine, January 1933', 1933),
    ('File:Dime Mystery Magazine August 1933.jpg', 'dm_1933_08', 'Dime Mystery Magazine, August 1933', 1933),
    ('File:Detective Classics no. 8.jpg', 'dc_1930_07', 'Detective Classics no. 8, July 1930', 1930),
    ('File:Detective Classics no. 12.jpg', 'dc_1930_11', 'Detective Classics no. 12, November 1930', 1930),
    ('File:Real Detective Tales and Mystery Stories no. 61.jpg', 'rd_1929_02', 'Real Detective Tales and Mystery Stories no. 61, February 1929', 1929),
    ('File:Real Detective Tales and Mystery Stories no. 71.jpg', 'rd_1930_03', 'Real Detective Tales and Mystery Stories no. 71, March 1930', 1930),
    ('File:Complete Detective Novel Magazine no. 14.jpg', 'cd_1929_08', 'Complete Detective Novel Magazine no. 14, August 1929', 1929),
    ('File:Black Aces July 1932.jpg', 'ba_1932_07', 'Black Aces, July 1932', 1932),
    ('File:Greater Gangster Stories January 1934.jpg', 'gg_1934_01', 'Greater Gangster Stories, January 1934', 1934),
    ('File:Popular Detective August 1935.jpg', 'pd_1935_08', 'Popular Detective, August 1935', 1935),
    ('File:Thrilling Detective October 1935.jpg', 'td_1935_10', 'Thrilling Detective, October 1935', 1935),
]
PAPERBACKS = [
    ('File:Popular Library 16 - The Dead Don\'t Care (Jonathan Latimer).jpg', 'pl_016', 'Popular Library 16, The Dead Don\'t Care', 1943),
    ('File:Popular Library 108 - The Yellow Violet (Frances Crane).jpg', 'pl_108', 'Popular Library 108, The Yellow Violet', 1946),
    ('File:Popular Library 129 - I Wake up Screaming (Steve Fisher).jpg', 'pl_129', 'Popular Library 129, I Wake Up Screaming', 1947),
    ('File:Popular Library 137 - Six Times Death (William Irish).jpg', 'pl_137', 'Popular Library 137, Six Times Death', 1948),
    ('File:Popular Library 154 - The Case of the Crumpled Knave (Anthony Boucher).jpg', 'pl_154', 'Popular Library 154, The Case of the Crumpled Knave', 1948),
    ('File:Popular Library 174 - The Three Coffins (John Dickson Carr).jpg', 'pl_174', 'Popular Library 174, The Three Coffins', 1949),
    ('File:Popular Library 188 - The Yellow Overcoat (Frank Gruber).jpg', 'pl_188', 'Popular Library 188, The Yellow Overcoat', 1949),
    ('File:Popular Library 192 - Bodies are Where You Find Them (Brett Halliday).jpg', 'pl_192', 'Popular Library 192, Bodies Are Where You Find Them', 1949),
    ('File:Popular Library 205 - Home is the Hangman (Richard Sale).jpg', 'pl_205', 'Popular Library 205, Home Is the Hangman', 1949),
    ('File:Popular Library 229 - Homicide Johnny (Steve Fisher).jpg', 'pl_229', 'Popular Library 229, Homicide Johnny', 1950),
]
WIDTH = 960  # a standard Commons thumbnail step, for scans wider than this; the measure box-filters everything to 512 px anyway


def listing():
    rows = {}
    for f in (REF / 'lists').glob('*.json'):
        for r in json.loads(f.read_text()):
            rows[r['title']] = r
    return rows


if __name__ == '__main__':
    rows = listing()
    tsv = []
    for group, items in (('covers', COVERS), ('paperbacks', PAPERBACKS)):
        for title, stem, name, year in items:
            r = rows.get(title)
            if r is None:
                print('not in listings:', title)
                continue
            out = REF / group / f'{stem}.jpg'
            args = [sys.executable, '-I', str(Path(__file__).resolve().parent / 'commons.py'), 'fetch',
                    str(REF / 'api_cache'), str(out), r['url']]
            if (r['w'] or 0) > WIDTH or not r['url'].split('?')[0].lower().endswith(('.jpg', '.jpeg', '.png')):
                args.append(str(WIDTH))
            p = subprocess.run(args, capture_output=True, text=True)
            print(p.stdout.strip() or p.stderr.strip()[-200:])
            tsv.append({'file': f'{group}/{stem}.jpg', 'url': r['page'], 'image_url': r['url'], 'title': name,
                        'year': year})
    with open(REF / 'sources.tsv', 'w', newline='') as fh:
        w = csv.DictWriter(fh, ['file', 'url', 'image_url', 'title', 'year'], delimiter='\t')
        w.writeheader()
        w.writerows(tsv)
    print(len(tsv), 'rows in sources.tsv')
