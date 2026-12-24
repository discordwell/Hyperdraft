"""hunks.py FILE word[|word]...   stages only the hunks of FILE that hold one of the words."""
import subprocess, sys
f, words = sys.argv[1], sys.argv[2:]
d = subprocess.run(["git", "diff", "-U0", "--", f], capture_output=True, text=True, check=True).stdout
head, *hunks = d.split("\n@@ ")
picked = [h for h in hunks if any(w in "\n".join(l for l in h.split("\n")[1:]) for w in words)]
patch = head + "".join("\n@@ " + h for h in picked)
if not patch.endswith("\n"): patch += "\n"
r = subprocess.run(["git", "apply", "--cached", "--unidiff-zero", "-"], input=patch, text=True, capture_output=True)
print(f.split("/")[-1], len(picked), "of", len(hunks), r.stderr)
