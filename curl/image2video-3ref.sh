#!/usr/bin/env bash
set -euo pipefail

# Image-to-Video & up to 3-Ref character/outfit/pose consistency (ref2va).
# Usage: CUMPUTE_API_KEY=h3_live_... ./image2video-3ref.sh "prompt" ref1.jpg [ref2.jpg] [ref3.jpg]

API_BASE="${CUMPUTE_API_BASE:-https://cumpute.xyz}"
PROMPT="${1:?Usage: $0 <prompt> <ref1> [ref2] [ref3]}"
shift
if [[ $# -lt 1 || $# -gt 3 ]]; then
  echo "Provide 1 to 3 reference image files (PNG/JPEG/WebP, <= 4 MiB each)." >&2
  exit 1
fi

INPUTS_JSON="[]"
for img in "$@"; do
  mime="image/jpeg"
  case "${img,,}" in
    *.png) mime="image/png" ;;
    *.webp) mime="image/webp" ;;
  esac
  b64=$(base64 < "$img" | tr -d '\n')
  INPUTS_JSON=$(jq -nc --argjson arr "$INPUTS_JSON" --arg uri "data:${mime};base64,${b64}" \
    '$arr + [{ role: "reference_image", dataUri: $uri }]')
done

PAYLOAD=$(jq -nc --arg prompt "$PROMPT" --argjson inputs "$INPUTS_JSON" --argjson dur "${DURATION:-3}" '{
  model: "h3-turbo-spicy",
  mode: "ref2va",
  duration: $dur,
  canvas: [736, 1280],
  prompt: $prompt,
  inputs: $inputs
}')

curl -sS -X POST "${API_BASE}/v1/video" \
  -H "Authorization: Bearer ${CUMPUTE_API_KEY:?export CUMPUTE_API_KEY=h3_live_...}" \
  -H "Content-Type: application/json" \
  -d "$PAYLOAD" | jq .
