# Pelagic: what the lead's desk holds that is not in the game's tree

Saved from time to time, so that nothing is lost with a machine. The game itself is on `pelagic/main`; its toys on `pelagic/toys`; the hunts being tuned on `pelagic/value`.

- `contract/ENGINE.md`: how the new engine is cut into parts, and what each promises the others.
- `contract/CLIENT.md`: the plan for the fight screen on the new rules, part by part. Section 7 is what changed after it was written.
- `workflows/client.*.js`: the script that builds it, one builder for step 0 and then five side by side.
- `notes/notes.md`: decisions with their reasons, a line each. `notes/notes-*.md`: what each builder knew when they stopped. `notes/toys-made.json`: what can be taken from the three toys.
- `value-tables/`: what the hunts cost, measured.
- `twin/`: a second engine in Python that plays the same cards beside ours and compares. `law/`: scripts that hold the rules to their sentences.
- `tools/`: the text game from a file of commands, and contact sheets of the drawings.
