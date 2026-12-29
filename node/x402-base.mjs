#!/usr/bin/env node
/**
 * Autonomous zero-account pay-per-call video generation via gasless Base USDC (x402 v2).
 *
 * Install:
 *   npm install @x402/fetch @x402/evm viem
 * Run:
 *   EVM_PRIVATE_KEY=0x... node node/x402-base.mjs "Warm cinematic lighting, natural breathing"
 */
import { writeFileSync } from 'node:fs';
import { wrapFetchWithPayment, x402Client } from '@x402/fetch';
import { registerExactEvmScheme } from '@x402/evm/exact/client';
import { privateKeyToAccount } from 'viem/accounts';

const API_BASE = (process.env.CUMPUTE_API_BASE || 'https://cumpute.xyz').replace(/\/+$/, '');
const privateKey = process.env.EVM_PRIVATE_KEY;
if (!privateKey) {
  console.error('Set EVM_PRIVATE_KEY=0x... (Base USDC balance >= $0.12; gasless EIP-3009)');
  process.exit(1);
}

const client = new x402Client();
registerExactEvmScheme(client, { signer: privateKeyToAccount(privateKey) });
const fetchWithPayment = wrapFetchWithPayment(fetch, client);

const prompt = process.argv[2] || 'Slow orbital shot in warm rain, 35mm cinematic grain, natural ambient audio';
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
console.log(`Paid via x402 Base USDC -> jobId=${job.jobId} (expiresAt=${job.expiresAt})`);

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
const outPath = process.env.OUT_FILE || 'cumpute-x402-base.mp4';
writeFileSync(outPath, Buffer.from(await mp4Res.arrayBuffer()));
console.log(`Saved ${outPath}`);

await fetch(`${API_BASE}/v1/jobs/${encodeURIComponent(job.jobId)}`, {
  method: 'DELETE',
  headers: { 'x-job-token': accessToken },
});
console.log('Shredded remote ephemeral copy.');
