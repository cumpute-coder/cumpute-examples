#!/usr/bin/env python3
"""
Zero-dependency Python 3 client for Cumpute's unfiltered 736p HD video + synced audio API.
Pricing: $0.04/s retail (3s = $0.12) or down to $0.0267/s bulk ($0.08/3s).
Telegram sign-in includes 6 free 3s clips usable directly with an h3_live_... API key.

Example:
  export CUMPUTE_API_KEY="h3_live_..."
  python3 generate_video.py --prompt "Warm cinematic motion, natural breathing" --duration 3 --out clip.mp4
  python3 generate_video.py --prompt "Animate subject" --mode ref2va --ref portrait.jpg --out clip.mp4
"""

import argparse
import base64
import json
import mimetypes
import os
import sys
import time
import urllib.error
import urllib.request

API_BASE = os.environ.get("CUMPUTE_API_BASE", "https://cumpute.xyz").rstrip("/")


def to_data_uri(path: str) -> str:
    mime, _ = mimetypes.guess_type(path)
    if mime not in ("image/png", "image/jpeg", "image/webp"):
        mime = "image/jpeg"
    with open(path, "rb") as f:
        encoded = base64.b64encode(f.read()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def http_json(method: str, path: str, api_key: str, payload: dict | None = None) -> dict:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(
        f"{API_BASE}{path}",
        data=data,
        method=method,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": "cumpute-python-example/1.0",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise SystemExit(f"HTTP {e.code} on {method} {path}: {body}") from e


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate unfiltered 736p HD video + audio via Cumpute API")
    parser.add_argument("--prompt", required=True, help="Video and audio prompt")
    parser.add_argument("--mode", choices=["text2va", "ref2va", "fl2va"], default="text2va")
    parser.add_argument("--duration", type=int, choices=[3, 5, 7, 10], default=3)
    parser.add_argument("--landscape", action="store_true", help="Use [1280, 736] instead of [736, 1280]")
    parser.add_argument("--ref", action="append", default=[], help="Reference image path or HTTPS URL (up to 3)")
    parser.add_argument("--first-frame", help="First frame image path or URL (for fl2va)")
    parser.add_argument("--last-frame", help="Optional last frame image path or URL (for fl2va)")
    parser.add_argument("--seed", type=int, default=None)
    parser.add_argument("--out", default="cumpute-output.mp4")
    parser.add_argument("--keep-remote", action="store_true", help="Skip immediate DELETE shred after download")
    args = parser.parse_args()

    api_key = os.environ.get("CUMPUTE_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("Set CUMPUTE_API_KEY=h3_live_... (mint at https://cumpute.xyz/account)")

    inputs: list[dict] = []
    if args.first_frame:
        inputs.append(
            {"role": "first_frame", "url": args.first_frame}
            if args.first_frame.startswith("http")
            else {"role": "first_frame", "dataUri": to_data_uri(args.first_frame)}
        )
    if args.last_frame:
        inputs.append(
            {"role": "last_frame", "url": args.last_frame}
            if args.last_frame.startswith("http")
            else {"role": "last_frame", "dataUri": to_data_uri(args.last_frame)}
        )
    for r in args.ref[:3]:
        inputs.append(
            {"role": "reference_image", "url": r}
            if r.startswith("http")
            else {"role": "reference_image", "dataUri": to_data_uri(r)}
        )

    payload: dict = {
        "model": "h3-turbo-spicy",
        "mode": args.mode,
        "duration": args.duration,
        "canvas": [1280, 736] if args.landscape else [736, 1280],
        "prompt": args.prompt,
    }
    if inputs:
        payload["inputs"] = inputs
    if args.seed is not None:
        payload["seed"] = args.seed

    submit = http_json("POST", "/v1/video", api_key, payload)
    job_id = submit["job"]["jobId"]
    print(f"Submitted job {job_id} ({args.duration}s {args.mode})")

    while True:
        status_resp = http_json("GET", f"/v1/jobs/{job_id}", api_key)
        status = status_resp["job"]["status"]
        print(f"  status={status}", flush=True)
        if status == "completed":
            break
        if status == "failed":
            raise SystemExit(f"Job failed: {json.dumps(status_resp)}")
        time.sleep(3)

    dl_req = urllib.request.Request(
        f"{API_BASE}/v1/jobs/{job_id}/file",
        headers={"Authorization": f"Bearer {api_key}"},
    )
    with urllib.request.urlopen(dl_req, timeout=120) as resp, open(args.out, "wb") as f:
        f.write(resp.read())
    print(f"Downloaded {args.out}")

    if not args.keep_remote:
        http_json("DELETE", f"/v1/jobs/{job_id}", api_key)
        print(f"Shredded remote job {job_id}")


if __name__ == "__main__":
    main()
