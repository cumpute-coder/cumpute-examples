#!/usr/bin/env node
/**
 * Autonomous zero-account pay-per-call video generation via gasless Solana USDC (x402 v2).
 *
 * Install:
 *   npm install @x402/fetch @x402/svm @solana/kit bs58
 * Run:
 *   SOLANA_PRIVATE_KEY=<base58-secret-key> node node/x402-solana.mjs "Warm cinematic motion"
 */
import { writeFileSync } from 'node:fs';
import { wrapFetchWithPayment, x402Client } from '@x402/fetch';
import { registerExactSvmScheme } from '@x402/svm/exact/client';
import { createKeyPairSignerFromBytes } from '@solana/kit';
import bs58 from 'bs58';

const API_BASE = (process.env.CUMPUTE_API_BASE || 'https://cumpute.xyz').replace(/\/+$/, '');
const rawSecret = process.env.SOLANA_PRIVATE_KEY;
if (!rawSecret) {
  console.error('Set SOLANA_PRIVATE_KEY=<base58-64byte-key> (Solana USDC >= $0.12; fee-sponsored)');
  process.exit(1);
}

const signer = await createKeyPairSignerFromBytes(bs58.decode(rawSecret));
const client = new x402Client();
registerExactSvmScheme(client, { signer });
const fetchWithPayment = wrapFetchWithPayment(fetch, client);

const prompt = process.argv[2] || 'Warm cinematic portrait motion, natural ambient audio';
const duration = Number(process.env.DURATION || 3);

const res = await fetchWithPayment(`${API_BASE}/v1/video`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    model: 'h3-turbo-spicy',
    mode: 'text2va',
    duration,
    canvas: [736, 1280],
    prompt,
  }),
});

const data = await res.json();
if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(data)}`);

const { job, accessToken } = data;
console.log(`Paid via x402 Solana USDC -> jobId=${job.jobId}`);

let current = job;
while (current.status === 'queued' || current.status === 'running') {
  await new Promise((r) => setTimeout(r, 3000));
  const poll = await fetch(`${API_BASE}/v1/jobs/${encodeURIComponent(job.jobId)}`, {
    headers: { 'x-job-token': accessToken },
  });
  current = (await poll.json()).job;
  console.log(`  status=${current.status}`);
}
if (current.status !== 'completed') throw new Error(`Job failed: ${JSON.stringify(current)}`);

const mp4Res = await fetch(`${API_BASE}/v1/jobs/${encodeURIComponent(job.jobId)}/file`, {
  headers: { 'x-job-token': accessToken },
});
const outPath = process.env.OUT_FILE || 'cumpute-x402-solana.mp4';
writeFileSync(outPath, Buffer.from(await mp4Res.arrayBuffer()));
console.log(`Saved ${outPath}`);

await fetch(`${API_BASE}/v1/jobs/${encodeURIComponent(job.jobId)}`, {
  method: 'DELETE',
  headers: { 'x-job-token': accessToken },
});
console.log('Shredded remote ephemeral copy.');
