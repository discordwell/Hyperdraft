"""Writes every screen of screens.py as a page beside this folder: <key>.html at
1440 by 900 and <key>-1024.html at 1024 by 768."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from render import Page
from screens import SCREENS

OUT = Path(__file__).resolve().parent.parent
for key, state in SCREENS.items():
    (OUT / f"{key}.html").write_text(Page(state, (1440, 900)).html())
    (OUT / f"{key}-1024.html").write_text(Page(state, (1024, 768)).html())
    print(key)
