"""The letters of Finance's last page: every capital as a balloon, in gold (yours) and in blue (theirs), from `letters.h`.

    python letters.py <work folder> <out folder>     needs g++, numpy and Pillow; about a minute on eight threads

All are as high as each other, with the same air around them, so that they stand on one line; `wide.json` says how wide each is, in its own heights.
"""
import json
import pathlib
import string
import subprocess
import sys

import compose

HERE = pathlib.Path(__file__).resolve().parent


def main(work: pathlib.Path, out: pathlib.Path) -> None:
    work.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)
    subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-o', work / 'balloons', HERE / 'balloons.cpp', '-lpthread'], check=True)
    wide = {}
    for colour in ('gold', 'blue'):
        for letter in string.ascii_uppercase:
            raw = work / f'{colour}-{letter}.raw'
            subprocess.run([work / 'balloons', raw.stem, '0', '420', '9', raw, '8'], check=True, capture_output=True)
            picture = compose.pics(str(raw))[0]
            raw.unlink()
            picture.save(out / f'{raw.stem}.webp', quality=82, method=6, alpha_quality=88)
            wide[letter] = round(picture.width / picture.height, 3)
    (out / 'wide.json').write_text(json.dumps(wide, sort_keys=True) + '\n')


if __name__ == '__main__':
    main(pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]))
