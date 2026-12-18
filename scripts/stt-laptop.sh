#!/bin/sh
# Starts the laptop transcriber for voice replies, each part in its own Rex pane:
# whisper-server (Whisper large-v3-turbo, Indonesian), the bridge that the API calls, and the tunnel.
# Needs: brew install whisper.cpp ffmpeg cloudflared, the tunnel config ~/.cloudflared/rukun-stt.yml,
# and STT_SECRET plus STT_APIS in .env.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
MODEL=${WHISPER_MODEL:-$HOME/.cache/rukun/whisper/ggml-large-v3-turbo-q8_0.bin}

if [ ! -f "$MODEL" ]; then
  mkdir -p "$(dirname "$MODEL")"
  curl -L --fail -o "$MODEL.part" https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q8_0.bin
  mv "$MODEL.part" "$MODEL"
fi

rex run --focus=false -- whisper-server -m "$MODEL" -l id --convert --host 127.0.0.1 --port 8178
rex run --focus=false -- sh -c "cd '$ROOT' && node --env-file=.env scripts/stt-bridge.mjs"
rex run --focus=false -- cloudflared tunnel --config "$HOME/.cloudflared/rukun-stt.yml" run rukun-stt
