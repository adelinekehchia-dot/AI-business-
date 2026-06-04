#!/bin/bash
set -e
cd /home/agent-ai-media-engineer/vidforge

echo "=== Initializing git ==="
git init 2>&1
git checkout -b feature/video-pipeline 2>&1

git config user.email "ai-media@vidforge.ai"
git config user.name "AI Media Engineer"

echo "=== Adding files ==="
git add -A

echo "=== Committing ==="
git commit -m "Initial video generation pipeline prototype" 2>&1

echo "=== Setting remote ==="
git remote add origin https://github.com/adelinekehchia-dot/AI-business-.git 2>&1

echo "=== Pushing ==="
git push -u origin feature/video-pipeline 2>&1

echo "=== DONE ==="