#!/bin/sh
# Writes one of YARD's finals folders (a folder under art-runs/, in Git LFS,
# that a release pin names) into the current checkout as real pictures, for
# the container's read-only art-runs mount (docker-compose.prod.yml). Reads the folder as a tar of LFS
# pointer files on stdin, which `make seed-yard-art` makes on the machine that
# deploys (`git archive` with the smudge filter off) and streams to the
# production host. So the host needs only git-lfs and this repository's
# .lfsconfig (the deploy's rsync brings it), not a `git fetch` of its own:
# each pointer is turned into its picture by `git lfs smudge`, which downloads
# that one object from the LFS server.
#
#   GIT_LFS_SKIP_SMUDGE=1 git archive <ref> -- art-runs/<path> \
#     | sh scripts/roguelike/seed-yard-art.sh art-runs/<path>
#
# Run from the repository root. Touches only that folder, and every file is
# rewritten whatever is on disk now, so running it again is safe. Fails while
# any file is still a pointer.
set -eu

dir="$1"
case "$dir" in art-runs/*) ;; *) echo "$dir: a folder under art-runs/" >&2; exit 1 ;; esac
case "/$dir/" in */../*) echo "$dir: a folder under art-runs/" >&2; exit 1 ;; esac

command -v git-lfs >/dev/null || { echo "install git-lfs first (apt-get install -y git-lfs)" >&2; exit 1; }
[ -f .lfsconfig ] || { echo "run from the repository root (no .lfsconfig here)" >&2; exit 1; }

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
tar -x -C "$tmp"
[ -d "$tmp/$dir" ] || { echo "$dir is not in the archive on stdin" >&2; exit 1; }

mkdir -p "$dir"
# Eight at a time: each smudge is one download.
export tmp
(cd "$tmp" && find "$dir" -type f -print0) | xargs -0 -n 1 -P 8 sh -c '
  set -e
  f="$1"
  mkdir -p "$(dirname "$f")"
  if head -c 40 "$tmp/$f" | grep -q "^version https://git-lfs"; then
    git lfs smudge -- "$f" < "$tmp/$f" > "$f.seed"
  else
    cp "$tmp/$f" "$f.seed"
  fi
  mv "$f.seed" "$f"
' _

if grep -rlq '^version https://git-lfs' "$dir"; then
  echo "LFS pointers left in $dir" >&2
  exit 1
fi
echo "$(find "$dir" -type f | wc -l | tr -d ' ') files in $dir"
