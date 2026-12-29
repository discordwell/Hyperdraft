# The last steps of deploy.sh, sourced by it: the new site is up already, and all that is left is a few short commands over the line to the host.
# On 2026-12-29 the line broke at the copy of caddy.conf, and a deploy that had gone well was told as failed. Expects SSH, SCP and SSH_HOST.

again() {  # COMMAND...: once more, up to three times, when the line broke: ssh and scp say so with 255. What the command itself answers is taken at its word.
  local wait said
  for wait in ${AGAIN_AFTER:-5 20 60}; do
    said=0; "$@" || said=$?
    [ "$said" = 255 ] || return "$said"
    echo "  The line to the host broke; once more in ${wait} s." >&2
    sleep "$wait"
  done
  "$@"
}

site_settings() {  # FILE NAME: Caddy's settings for the site. Both halves are done anew when either broke off.
  "${SCP[@]}" -q "$1" "${SSH_HOST}:/tmp/$2" || return
  "${SSH[@]}" "$SSH_HOST" "sudo mkdir -p /etc/caddy/sites && sudo mv /tmp/$2 /etc/caddy/sites/$2 && sudo systemctl reload caddy"
}
