"""Every repo path a tool names must exist.

The commands and skills under .claude/, the Codex files under .codex/, the
launchers in scripts/*.sh and the spectator (src/server/spectator.py) tell
agents and the server which files to run or read, so a deleted or renamed
file breaks them without failing any other test. This test lists every
concrete path they name and fails on one that is missing, unless
tests/fixtures/tool_paths_baseline.txt lists it (the paths already missing at
c86569bdf, so the test started green).

The spectator spawns scripts/launch_ultra_agent.sh for each mode in
SUPPORTED_GAME_MODES, and the launcher exits 1 when prompts/ultra_ai/<mode>.md
is missing, so each of those prompts counts as named by spectator.py.

A path that this test reports is fixed by repointing the tool at the file's
new home, or by changing the tool in the same commit that deletes the file.
"""
import ast
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPECTATOR = 'src/server/spectator.py'
BASELINE = ROOT / 'tests/fixtures/tool_paths_baseline.txt'

# A path token starts at one of these folders, not in the middle of a longer
# path or URL, and runs over path characters. A {a,b} group is taken whole so
# that a brace list stays one token, which is then skipped as a placeholder.
_TOKEN = re.compile(
    r'(?<![\w./-])(?:src|tests|scripts|prompts|docs|frontend|data)/'
    r'(?:[\w.\-/<>*$]|\{[^}\s]*\})+'
)
_EXTENSION = re.compile(r'\.[A-Za-z0-9]+$')
_PLACEHOLDERS = ('<', '*', '{', '$', 'test_X.')


def _tracked():
    out = subprocess.run(['git', '-C', str(ROOT), 'ls-files', '-z'],
                         capture_output=True, text=True, check=True).stdout
    return set(out.split('\0')) - {''}


def _read(root, rel):
    path = root / rel
    if path.is_file():
        return path.read_text(encoding='utf-8', errors='replace')
    # A sparse checkout hides tracked files; read them from the commit.
    return subprocess.run(['git', '-C', str(root), 'show', f'HEAD:{rel}'],
                          capture_output=True, text=True, check=True).stdout


def is_tool_file(rel):
    parts = rel.split('/')
    return (parts[:2] == ['.claude', 'commands'] and len(parts) == 3 and rel.endswith('.md')
            or parts[:2] == ['.claude', 'skills'] and rel.endswith('.md')
            or parts[0] == 'scripts' and len(parts) == 2 and rel.endswith('.sh')
            or parts[0] == '.codex')


def tool_texts(root, files):
    """Repo path -> text, for each tool file among files, plus the spectator."""
    texts = {rel: _read(root, rel) for rel in sorted(files) if is_tool_file(rel)}
    texts[SPECTATOR] = _read(root, SPECTATOR)
    return texts


def named_paths(text):
    """The concrete repo paths in text, placeholder tokens skipped."""
    paths = set()
    for match in _TOKEN.finditer(text):
        token = match.group(0).rstrip('.-/')
        if _EXTENSION.search(token) and not any(p in token for p in _PLACEHOLDERS):
            paths.add(token)
    return paths


def spectator_modes(source):
    """SUPPORTED_GAME_MODES, read from spectator.py's source without importing it."""
    for node in ast.parse(source).body:
        if isinstance(node, ast.Assign) and any(
                isinstance(t, ast.Name) and t.id == 'SUPPORTED_GAME_MODES' for t in node.targets):
            return list(ast.literal_eval(node.value))
    raise AssertionError(f'{SPECTATOR} no longer assigns SUPPORTED_GAME_MODES')


def missing_paths(texts, exists):
    """Sorted '<path> <file that names it>' lines for every named path that does not exist.

    texts must hold SPECTATOR. A src/ path that exists only as frontend/src/...
    counts as that file, since the client's docs name its files from frontend/.
    """
    refs = {(path, rel) for rel, text in texts.items() for path in named_paths(text)}
    refs |= {(f'prompts/ultra_ai/{mode}.md', SPECTATOR) for mode in spectator_modes(texts[SPECTATOR])}
    return sorted(f'{path} {rel}' for path, rel in refs
                  if not exists(path) and not (path.startswith('src/') and exists('frontend/' + path)))


def baseline():
    lines = BASELINE.read_text(encoding='utf-8').splitlines()
    return {line for line in lines if line.strip() and not line.startswith('#')}


def new_missing(texts, exists):
    """Missing named paths that the baseline does not list."""
    known = baseline()
    return [line for line in missing_paths(texts, exists) if line not in known]


def repo_exists(tracked):
    # Git alone decides: a path exists when it is a tracked file or a folder
    # holding one. Tracked files count even when a sparse checkout leaves them
    # off disk, and an untracked path on disk (an installed frontend/node_modules,
    # a build output) does not count, so the verdict is the same on every machine.
    folders = {rel[:i] for rel in tracked for i, ch in enumerate(rel) if ch == '/'}
    return lambda path: path in tracked or path.rstrip('/') in folders


def test_every_path_a_tool_names_exists():
    tracked = _tracked()
    assert new_missing(tool_texts(ROOT, tracked), repo_exists(tracked)) == []


def test_a_planted_missing_script_fails(tmp_path):
    tracked = _tracked()
    command = '.claude/commands/test-interceptors.md'
    for rel in (command, SPECTATOR):
        (tmp_path / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(ROOT / rel, tmp_path / rel)
    with open(tmp_path / command, 'a', encoding='utf-8') as f:
        f.write('\nThen run `python scripts/play/no_such_script.py`.\n')
    copied = {p.relative_to(tmp_path).as_posix() for p in tmp_path.rglob('*') if p.is_file()}

    assert new_missing(tool_texts(tmp_path, copied), repo_exists(tracked)) == [
        f'scripts/play/no_such_script.py {command}']


def test_a_spectator_mode_without_its_prompt_fails():
    tracked = _tracked()
    exists = repo_exists(tracked)
    moved = 'prompts/ultra_ai/mtg.md'

    assert new_missing(tool_texts(ROOT, tracked), lambda path: path != moved and exists(path)) == [
        f'{moved} {SPECTATOR}']
