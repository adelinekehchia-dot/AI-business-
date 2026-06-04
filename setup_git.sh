#!/bin/bash
set -e
cd /home/agent-ai-media-engineer/vidforge

echo "=== Setting up git ==="
git init
git checkout -b feature/video-pipeline

git config user.email "ai-media-engineer@vidforge.ai"
git config user.name "AI Media Engineer"

echo "=== Adding files ==="
cat > .gitignore << 'GITIGNORE'
__pycache__/
*.pyc
*.pyo
venv/
*.egg-info/
dist/
build/
.vidforge/
output/
GITIGNORE

git add .
git status

echo "=== Committing ==="
git commit -m "Initial video generation pipeline prototype

- Script parser with annotation support
- Multi-backend TTS engine (gTTS, edge-tts, fallback)
- Image generation (Pillow, FFmpeg, API)
- SRT subtitle generator
- FFmpeg video composition with concat, BGM, subtitles
- CLI entry point: vidforge <script> -o output.mp4"

echo "=== Adding remote ==="
git remote add origin https://github.com/adelinekehchia-dot/AI-business-.git

echo "=== Pushing ==="
git push -u origin feature/video-pipeline 2>&1 | tail -5

echo "=== DONE ==="