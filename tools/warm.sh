#!/bin/zsh
# Keep my-ai-wiki's edge cache warm (HTML is cached ~5–10 min by the platform).
# Run every 4 minutes by launchd on the job machine.
for p in / /glossary/ /concepts/ /models/ /products/ "/products/?view=costs" "/products/?view=api" /cheatsheets/ /news/ /timeline/ /links/ /search-index.json; do
  curl -s -o /dev/null --max-time 20 -A "my-ai-wiki cache warmer" "https://my-ai-wiki.space.fast$p"
done
