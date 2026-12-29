#!/usr/bin/env bash
set -euo pipefail

# Generate a 3s unfiltered 736p HD video with native synced audio via Cumpute REST API.
# Requires: CUMPUTE_API_KEY (mint at https://cumpute.xyz/account — Telegram sign-in includes 6 free 3s clips)

API_BASE="${CUMPUTE_API_BASE:-https://cumpute.xyz}"
PROMPT="${1:-Warm evening lamplight, smooth cinematic motion, natural breathing and ambient room audio}"
DURATION="${DURATION:-3}"
OUT_FILE="${OUT_FILE:-cumpute-output.mp4}"

if [[ -z "${CUMPUTE_API_KEY:-}" ]]; then
  echo "Error: export CUMPUTE_API_KEY=h3_live_..." >&2
  exit 1
fi

echo "Submitting ${DURATION}s text2va video job..."
SUBMIT=$(curl -sS -X POST "${API_BASE}/v1/video" \
  -H "Authorization: Bearer ${CUMPUTE_API_KEY}" \
  -H "Content-Type: application/json" \
  -d "$(jq -nc --arg prompt "$PROMPT" --argjson dur "$DURATION" '{
    model: "h3-turbo-spicy",
    mode: "text2va",
    duration: $dur,
    canvas: [736, 1280],
    prompt: $prompt
  }')")

JOB_ID=$(echo "$SUBMIT" | jq -r '.job.jobId // empty')
if [[ -z "$JOB_ID" ]]; then
  echo "Submit failed: $SUBMIT" >&2
  exit 1
fi
echo "Queued job: $JOB_ID"

while true; do
  STATUS_JSON=$(curl -sS -H "Authorization: Bearer ${CUMPUTE_API_KEY}" "${API_BASE}/v1/jobs/${JOB_ID}")
  STATUS=$(echo "$STATUS_JSON" | jq -r '.job.status // empty')
  echo "  status: ${STATUS}"
  if [[ "$STATUS" == "completed" ]]; then
    break
  elif [[ "$STATUS" == "failed" ]]; then
    echo "Job failed: $STATUS_JSON" >&2
    exit 1
  fi
  sleep 3
done

curl -sS -H "Authorization: Bearer ${CUMPUTE_API_KEY}" "${API_BASE}/v1/jobs/${JOB_ID}/file" -o "$OUT_FILE"
echo "Saved MP4 to ${OUT_FILE}"

# Optional: shred immediately instead of waiting for 24h auto-shred
if [[ "${SHRED_AFTER_DOWNLOAD:-1}" == "1" ]]; then
  curl -sS -X DELETE -H "Authorization: Bearer ${CUMPUTE_API_KEY}" "${API_BASE}/v1/jobs/${JOB_ID}" >/dev/null
  echo "Hard-shredded remote copy for ${JOB_ID}"
fi
