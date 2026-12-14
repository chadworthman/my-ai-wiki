#!/bin/zsh
# Daily my-ai-wiki update: headless Claude researches news, models and products
# and writes them to the Space database through wiki.mjs.
# Scheduled by ~/Library/LaunchAgents/com.chadworthman.my-ai-wiki.plist
set -euo pipefail
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
DIR="${0:A:h}"
LOGDIR="$HOME/Library/Logs/my-ai-wiki"
mkdir -p "$LOGDIR" "$DIR/tmp"
TODAY="$(date +%F)"
LOG="$LOGDIR/$TODAY.log"
cd "$DIR"
find tmp -name "*.json" -delete

PROMPT_FILE="${1:-prompt.md}"   # e.g. backfill.md for a one-off run
PROMPT="$(sed -e "s|{{TODAY}}|$TODAY|g" -e "s|{{WIKI}}|$DIR/wiki.mjs|g" -e "s|{{TMP}}|$DIR/tmp|g" "$PROMPT_FILE")"

{
  echo "== $(date) =="
  claude -p "$PROMPT" \
    --max-turns 120 \
    --allowedTools "WebSearch" "WebFetch" "Read" "Edit(./tmp/**)" "Bash(node $DIR/wiki.mjs:*)" \
    --output-format text
  # self-host logos/previews for anything new, then republish if files were added
  NEW="$(node "$DIR/../media/fetch.mjs" 2>/dev/null | tail -1 | python3 -c 'import json,sys; print(json.load(sys.stdin)["newFiles"])' || echo 0)"
  echo "media: $NEW new files"
  if [[ "$NEW" != "0" ]]; then "$DIR/../publish.sh" --local; fi
  echo "== done $(date) =="
} >>"$LOG" 2>&1

# keep two months of logs
find "$LOGDIR" -name '*.log' -mtime +60 -delete
