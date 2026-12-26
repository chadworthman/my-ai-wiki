#!/bin/zsh
# Daily my-ai-wiki update: headless Claude researches news, models and products
# and writes them to the Space database through wiki.mjs.
# Scheduled by ~/Library/LaunchAgents/com.chadworthman.my-ai-wiki.plist
set -euo pipefail
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
# launchd jobs can't read the login keychain; use sf's plaintext store
# (sign in once on the job machine with: SPACEFAST_CREDENTIAL_STORE=plaintext sf login)
export SPACEFAST_CREDENTIAL_STORE=plaintext
# long-lived Claude token (from `claude setup-token`), kept outside the repo
CLAUDE_TOKEN_FILE="$HOME/.config/my-ai-wiki/claude-token"
if [[ -s "$CLAUDE_TOKEN_FILE" ]]; then export CLAUDE_CODE_OAUTH_TOKEN="$(<"$CLAUDE_TOKEN_FILE")"; fi
DIR="${0:A:h}"
LOGDIR="$HOME/Library/Logs/my-ai-wiki"
mkdir -p "$LOGDIR" "$DIR/tmp"
TODAY="$(date +%F)"
LOG="$LOGDIR/$TODAY.log"
cd "$DIR"
ROOT="${DIR:h:h}"
# start from the latest code and prompt
git -C "$ROOT" pull --ff-only --quiet || echo "git pull failed; continuing with local copy" >>"$LOG"
find tmp -name "*.json" -delete

# preflight: if the database can't be reached (expired or wrong sf login), stop now
# instead of spending two Claude runs discovering it
if ! PRE="$(node "$DIR/wiki.mjs" list models 2>&1 >/dev/null)"; then
  {
    echo "== $(date) =="
    echo "PREFLIGHT FAILED: wiki.mjs can't reach the database. Nothing ran."
    echo "$PRE" | head -c 400; echo
    echo "Fix on this machine: SPACEFAST_CREDENTIAL_STORE=plaintext sf login (as chad.worthman@automattic.com, team chad-team)"
  } >>"$LOG"
  osascript -e 'display notification "Spacefast sign-in failed; daily update skipped. See ~/Library/Logs/my-ai-wiki." with title "my-ai-wiki" sound name "Basso"' >/dev/null 2>&1 || true
  exit 1
fi

# same for Claude: one tiny request proves the sign-in works
if ! PRE="$(claude -p "Reply with OK" --max-turns 1 --output-format text </dev/null 2>&1)"; then
  {
    echo "== $(date) =="
    echo "PREFLIGHT FAILED: Claude can't run. Nothing ran."
    echo "$PRE" | head -c 400; echo
    echo "If it's the sign-in: run claude setup-token on this machine and save the sk-ant-oat... token it prints to $CLAUDE_TOKEN_FILE"
  } >>"$LOG"
  osascript -e 'display notification "Claude check failed; daily update skipped. See ~/Library/Logs/my-ai-wiki." with title "my-ai-wiki" sound name "Basso"' >/dev/null 2>&1 || true
  exit 1
fi

PROMPT_FILE="${1:-prompt.md}"   # e.g. backfill.md for a one-off run
PROMPT="$(sed -e "s|{{TODAY}}|$TODAY|g" -e "s|{{WIKI}}|$DIR/wiki.mjs|g" -e "s|{{TMP}}|$DIR/tmp|g" -e "s|{{DIR}}|$DIR|g" "$PROMPT_FILE")"

{
  echo "== $(date) =="
  claude -p "$PROMPT" \
    --max-turns 120 \
    --allowedTools "WebSearch" "WebFetch" "Read" "Edit(/$DIR/tmp/**)" "Bash(node $DIR/wiki.mjs:*)" \
    --output-format text
  # independent verifier pass over today's changes (skipped for one-off prompts)
  if [[ "$PROMPT_FILE" == "prompt.md" ]]; then
    VPROMPT="$(sed -e "s|{{TODAY}}|$TODAY|g" -e "s|{{WIKI}}|$DIR/wiki.mjs|g" -e "s|{{TMP}}|$DIR/tmp|g" -e "s|{{DIR}}|$DIR|g" verify.md)"
    echo "-- verifier --"
    claude -p "$VPROMPT" \
      --max-turns 120 \
      --allowedTools "WebSearch" "WebFetch" "Read" "Edit(/$DIR/tmp/**)" "Bash(node $DIR/wiki.mjs:*)" \
      --output-format text
  fi
  # self-host logos/previews for anything new, then push them so Spacefast redeploys
  node "$DIR/../media/fetch.mjs" >"$DIR/tmp/media.out" 2>>"$LOG" || true
  if [[ -n "$(git -C "$ROOT" status --porcelain -- public)" ]]; then
    git -C "$ROOT" add public
    git -C "$ROOT" -c user.name=chadworthman -c user.email=chadworthman@gmail.com commit -q -m "Daily job: new logos and preview images ($TODAY)" \
      && git -C "$ROOT" push --quiet && echo "media: pushed new files" || echo "media: push failed"
  else
    echo "media: nothing new"
  fi
  echo "== done $(date) =="
} >>"$LOG" 2>&1

# keep two months of logs
find "$LOGDIR" -name '*.log' -mtime +60 -delete
