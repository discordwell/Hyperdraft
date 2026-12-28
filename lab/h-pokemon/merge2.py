"""The conflict in play.tsx: h-finance's `strayed` and my `touchedOn` side by side, both kept in refs."""
import re
from pathlib import Path

path = Path("~/wt/h-pokemon/frontend/src/table/play.tsx")
text = path.read_text()
start, end = text.index("<<<<<<< HEAD\n"), text.index(">>>>>>> origin/cards/main\n") + len(">>>>>>> origin/cards/main\n")
text = text[:start] + """      strayed.current = false;
      touchedOn.current = e.pointerType !== 'mouse' && dataset(e.target as Element, 'thing') !== null ? e.target as Element : null;
    };
    const clicking = (e: MouseEvent) => {
      if (strayed.current && e.detail > 0) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const button = touchedOn.current && e.detail > 0 ? (e.target as Element).closest?.('button, a') : null;
      if (!button || button.contains(touchedOn.current)) return;
""" + text[end:]
text, n = re.subn(r"\bstrayed = (true|false);", r"strayed.current = \1;", text)
text = text.replace("strayed.current.current", "strayed.current")
old = "  const touchedOn = useRef<Element | null>(null);\n"
assert text.count(old) == 1
text = text.replace(old, old + "  /** The button a press began on is no longer meant, also when it ends there again. */\n  const strayed = useRef(false);\n")
path.write_text(text)
print(n, [line.strip()[:150] for line in text.splitlines() if "strayed" in line])
