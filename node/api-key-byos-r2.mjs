#!/usr/bin/env node
/**
 * Zero-retention Mode A BYOS example:
 * Cumpute verifies safety in volatile staging, streams verified MP4/WebP bytes straight to your
 * presigned S3/R2/GCS PUT URLs, deletes staging immediately, and signs your webhook with HMAC-SHA256.
 *
 * Run:
 *   CUMPUTE_API_KEY=h3_live_... \
 *   VIDEO_PUT_URL="https://..." \
 *   POSTER_PUT_URL="https://..." \
 *   WEBHOOK_URL="https://your-app.example/webhooks/cumpute" \
 *   node node/api-key-byos-r2.mjs
 */

const API_BASE = (process.env.CUMPUTE_API_BASE || 'https://cumpute.xyz').replace(/\/+$/, '');
const apiKey = process.env.CUMPUTE_API_KEY;
const videoPutUrl = process.env.VIDEO_PUT_URL;
const posterPutUrl = process.env.POSTER_PUT_URL;
const webhookUrl = process.env.WEBHOOK_URL;

if (!apiKey || !videoPutUrl || !posterPutUrl) {
  console.error('Set CUMPUTE_API_KEY, VIDEO_PUT_URL, and POSTER_PUT_URL (optional WEBHOOK_URL).');
  process.exit(1);
}

const res = await fetch(`${API_BASE}/v1/jobs`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    version: 1,
    requestId: `byos_${Date.now()}`,
    modality: 'video',
    ...(webhookUrl ? { webhookUrl } : {}),
    spec: {
      mode: 'text2va',
      duration: Number(process.env.DURATION || 3),
      canvas: [736, 1280],
      prompt: process.argv[2] || 'Warm cinematic lighting, smooth motion, natural synced audio',
      outputs: {
        video: { putUrl: videoPutUrl, contentType: 'video/mp4' },
        poster: { putUrl: posterPutUrl, contentType: 'image/webp' },
      },
    },
  }),
});

console.log(`HTTP ${res.status}`);
console.log(JSON.stringify(await res.json(), null, 2));
