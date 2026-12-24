# What is waited for before a run begins, lighter: the first page's painting and the pictures of the first seconds (client/ahead.ts). At a line of
# 0.13 MB a second each 130 KB is a second. python3 games/put-it-down/art/lighter.py, from yard/, after one of them was made anew; bg.house has it from street.py.
import io, pathlib
from PIL import Image
HERE = pathlib.Path(__file__).parent
for name in ["bg.title", "lift.open", "man.below.goes", "man.below.hangs", "street.sign"]:
    at = HERE / f"{name}.webp"; was = at.stat().st_size; to = io.BytesIO()
    Image.open(at).save(to, "WEBP", quality=78, alpha_quality=90, method=6)
    # One that is light already stays: each time it is written anew it loses a little.
    if to.tell() < 0.8 * was: at.write_bytes(to.getvalue())
    print(name, was, at.stat().st_size)
