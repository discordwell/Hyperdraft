#!/bin/sh
# codex-run.sh DIR PROMPT_FILE LOG [effort]: one Codex session in DIR, its last message in LOG.last. Run it in the background.
codex exec -m gpt-6.3-astra -c model_reasoning_effort=${4:-xhigh} -s workspace-write -c sandbox_workspace_write.network_access=true --skip-git-repo-check -C "$1" -o "$3.last" - < "$2" > "$3" 2>&1
echo "exit $?" >> "$3"
