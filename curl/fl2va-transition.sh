#!/usr/bin/env bash
set -euo pipefail

# First-frame (and optional last-frame) transition video (fl2va).
# Usage: CUMPUTE_API_KEY=h3_live_... ./fl2va-transition.sh "prompt" first.jpg [last.jpg]

API_BASE="${CUMPUTE_API_BASE:-https://cumpute.xyz}"
PROMPT="${1:?Usage: $0 <prompt> <first_frame> [last_frame]}"
FIRST="${2:?Provide first_frame image}"
LAST="${3:-}"

to_data_uri() {
  local f="$1" mime="image/jpeg"
  case "${f,,}" in
    *.png) mime="image/png" ;;
    *.webp) mime="image/webp" ;;
  esac
  printf 'data:%s;base64,%s' "$mime" "$(base64 < "$f" | tr -d '\n')"
}

INPUTS=$(jq -nc --arg first "$(to_data_uri "$FIRST")" '[{ role: "first_frame", dataUri: $first }]')
if [[ -n "$LAST" ]]; then
  INPUTS=$(jq -nc --argjson arr "$INPUTS" --arg last "$(to_data_uri "$LAST")" \
    '$arr + [{ role: "last_frame", dataUri: $last }]')
fi

curl -sS -X POST "${API_BASE}/v1/video" \
  -H "Authorization: Bearer ${CUMPUTE_API_KEY:?export CUMPUTE_API_KEY=h3_live_...}" \
  -H "Content-Type: application/json" \
  -d "$(jq -nc --arg prompt "$PROMPT" --argjson inputs "$INPUTS" --argjson dur "${DURATION:-3}" '{
    model: "h3-turbo-spicy",
    mode: "fl2va",
    duration: $dur,
    canvas: [736, 1280],
    prompt: $prompt,
    inputs: $inputs
  }')" | jq .
