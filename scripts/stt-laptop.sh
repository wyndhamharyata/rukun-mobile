#!/bin/sh
# Starts the laptop transcriber for voice replies, each part in its own Rex pane:
# whisper-server (Whisper large-v3-turbo, Indonesian), llama-server (Gemma 3 4B, event parsing 5.2),
# the bridge that the API calls, and the tunnel.
# Needs: brew install whisper.cpp llama.cpp ffmpeg cloudflared, the tunnel config ~/.cloudflared/rukun-stt.yml,
# and STT_SECRET plus STT_APIS in .env.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
MODEL=${WHISPER_MODEL:-$HOME/.cache/rukun/whisper/ggml-large-v3-turbo-q8_0.bin}
LLM=${LLM_MODEL:-$HOME/.cache/rukun/llm/gemma-3-4b-it-Q4_K_M.gguf}

if [ ! -f "$MODEL" ]; then
  mkdir -p "$(dirname "$MODEL")"
  curl -L --fail -o "$MODEL.part" https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q8_0.bin
  mv "$MODEL.part" "$MODEL"
fi

if [ ! -f "$LLM" ]; then
  mkdir -p "$(dirname "$LLM")"
  curl -L --fail -o "$LLM.part" https://huggingface.co/ggml-org/gemma-3-4b-it-GGUF/resolve/main/gemma-3-4b-it-Q4_K_M.gguf
  mv "$LLM.part" "$LLM"
fi

# Panes beside the pane that runs this script, never a new tab.
llm=$(rex run --focus=false -b "$REX_BLOCK" --split=right -- llama-server -m "$LLM" --host 127.0.0.1 --port 8180 -c 4096)
rex block rename "$llm" llama
whisper=$(rex run --focus=false -b "$llm" --split=right -- whisper-server -m "$MODEL" -l id --convert --host 127.0.0.1 --port 8178)
rex block rename "$whisper" whisper
bridge=$(rex run --focus=false -b "$llm" --split=below -- sh -c "cd '$ROOT' && node --env-file=.env scripts/stt-bridge.mjs")
rex block rename "$bridge" stt-bridge
tunnel=$(rex run --focus=false -b "$whisper" --split=below -- cloudflared tunnel --config "$HOME/.cloudflared/rukun-stt.yml" run rukun-stt)
rex block rename "$tunnel" tunnel
