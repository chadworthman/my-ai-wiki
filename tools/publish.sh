#!/bin/zsh
# Publish my-ai-wiki and keep the machine that runs the daily job in sync (see tools/.sync-hosts).
#   tools/publish.sh            from the laptop: pull mini's media, publish, push source to mini
#   tools/publish.sh --local    on the mini (daily job): just publish this copy
set -euo pipefail
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
ROOT="${0:A:h:h}"
SPACE=spc_48f38dda5fbb4cbc8a96c8c89b274c91
MINI_DIR="claude-projects/ai-glossary"
cd "$ROOT"

# Hosts that run the daily job, from a git-ignored local file (one SSH alias per line):
#   tools/.sync-hosts
HOSTS_FILE="$ROOT/tools/.sync-hosts"
mini() { [[ -f "$HOSTS_FILE" ]] || return 0; for h in $(grep -v '^#' "$HOSTS_FILE"); do ssh -o ConnectTimeout=5 -o BatchMode=yes "$h" true 2>/dev/null && { echo "$h"; return; }; done; }

if [[ "${1:-}" != "--local" ]]; then
  HOST="$(mini || true)"
  [[ -n "$HOST" ]] && rsync -a "$HOST:$MINI_DIR/public/img/" public/img/ && rsync -a "$HOST:$MINI_DIR/public/logos/" public/logos/ || echo "no sync host reachable: publishing without its new media" >&2
fi

TAR="$(mktemp -t wiki).tar.gz"
tar -czf "$TAR" spacefast.config.ts sp public
sf publish "$TAR" --space "$SPACE" --no-open --wait --json 2>&1 | python3 -c "import json,sys; raw=sys.stdin.read(); d=json.loads(raw[raw.find('{'):]); e=d.get('error'); print(e['message'] if e else ('published', d['data']['versionRef'], d['data']['versionStatus'])); sys.exit(1 if e else 0)"
rm -f "$TAR"

# (Source now lives in GitHub; machines sync with git pull/push, not rsync.)
