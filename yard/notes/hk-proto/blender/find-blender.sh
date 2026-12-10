# Sourced by render.sh. Sets BLENDER to a binary that runs headless without hanging.
#
# On macOS an app downloaded from the web keeps the com.apple.quarantine flag
# until someone opens it once from Finder. Until then every launch from a shell
# waits on Gatekeeper's first-launch dialog, which a shell cannot answer: the
# process sits at _dyld_start with no output (seen 2026-12-09, Blender 5.0.1).
# Rather than change the installed app, we run an APFS clone of it (no extra
# disk) with the flag removed, and only when Gatekeeper accepts the original.
if [ -n "$BLENDER" ]; then
  :
elif [ -d /Applications/Blender.app ]; then
  APP=/Applications/Blender.app
  if xattr -p com.apple.quarantine "$APP" >/dev/null 2>&1; then
    spctl -a "$APP" 2>/dev/null || { echo "Gatekeeper does not accept $APP" >&2; exit 1; }
    CLONE="${TMPDIR:-/tmp}/yard-blender/Blender.app"
    if [ ! -x "$CLONE/Contents/MacOS/Blender" ]; then
      mkdir -p "$(dirname "$CLONE")"
      cp -c -R "$APP" "$CLONE" 2>/dev/null || cp -R "$APP" "$CLONE"
      xattr -dr com.apple.quarantine "$CLONE"
    fi
    BLENDER="$CLONE/Contents/MacOS/Blender"
  else
    BLENDER="$APP/Contents/MacOS/Blender"
  fi
else
  BLENDER=$(command -v blender) || { echo "no Blender found; set BLENDER" >&2; exit 1; }
fi
export BLENDER
