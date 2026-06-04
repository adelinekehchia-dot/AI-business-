# VidForge AI — Video Generation Pipeline

## Overview
AI-powered video generation pipeline that transforms scripts into polished videos with voice-overs, visuals, subtitles, and background music — all from a single text input.

## Architecture

```
Script Text → [Script Parser] → Scenes with narration + descriptions
                                    ↓
Scene Audio ← [TTS Engine]    Scene Images ← [Image Generator]
      ↓                              ↓
   audio_*.mp3                   image_*.png
      ↓                              ↓
   [FFmpeg Scene Compositor] ←─────────┘
      ↓
   scene_*.mp4 clips
      ↓
   [FFmpeg Concat + BGM Mix]
      ↓
   [Subtitle Burn-in]
      ↓
   Final Video.mp4
```

## Components

### `vidforge/core/__init__.py` — Script Parser
- Parses plain-text scripts into structured `Scene` objects
- Supports `# Scene Headers`, `[description:...]`, `[duration:...]` annotations
- Auto-segments by paragraphs, markdown sections, or sentences
- Estimates scene durations from word count

### `vidforge/tts/__init__.py` — Text-to-Speech Engine
- Multi-backend TTS: gTTS (Google), edge-tts (Microsoft), espeak, fallback
- Automatic engine discovery and fallback
- Caching to avoid regenerating identical text
- Duration estimation for sync

### `vidforge/image_gen/__init__.py` — Image Generation
- Multiple generation methods: API (DALL-E), FFmpeg, ImageMagick, Pillow
- Auto-detection of available renderers
- Themed color schemes based on prompt keywords (nature, tech, space, warm, modern)
- Gradient overlays with text

### `vidforge/subs/__init__.py` — Subtitle Generator
- SRT format subtitle generation
- Text chunking optimized for readability
- Word-wrap and timing alignment

### `vidforge/core/composer.py` — Video Composition Engine
- End-to-end pipeline orchestration
- FFmpeg-based scene rendering with image + audio → MP4
- Concatentation of multiple scenes
- Background music mixing with volume control
- Subtitle burn-in
- Resolution, FPS, bitrate configuration
- Working directory management

### `vidforge/cli/__init__.py` — CLI Entry Point
- `vidforge "script text" -o output.mp4`
- `vidforge script.txt --style nature --voice en-US-JennyNeural`
- `cat script.txt | vidforge -o video.mp4`
- `vidforge script.txt --info` (script analysis only)
- Configurable style, voice, language, resolution, background music

## Installation

```bash
cd vidforge
pip install -e .
```

## Usage

### CLI
```bash
# Basic usage
vidforge "Artificial intelligence is changing the world." -o ai_video.mp4

# From file
vidforge my_script.txt -o output.mp4 --style tech

# With annotations
vidforge "# The Future
[description:Futuristic city with drones]
The future is already here." -o future.mp4

# Script analysis only
vidforge script.txt --info

# Full options
vidforge script.txt -o video.mp4 \
  --width 1920 --height 1080 \
  --fps 30 --style nature \
  --voice en-US-JennyNeural \
  --bgm background.mp3 \
  --bgm-volume 0.15
```

### Python API
```python
from vidforge.core.composer import generate_video

video_path, script_info = generate_video(
    script_text="Your script here...",
    output_path="my_video.mp4",
    resolution=(1920, 1080),
    fps=30,
    style="modern",
    voice="default",
)

print(f"Video saved to: {video_path}")
print(f"Scenes: {script_info['total_scenes']}")
print(f"Duration: {script_info['total_duration_seconds']}s")
```

## Script Format

The script parser supports multiple formats:

### Simple paragraphs (each becomes a scene)
```
Artificial intelligence is transforming healthcare.
Machine learning helps doctors diagnose diseases faster.
```

### Markdown sections with annotations
```
# The Future of AI

[description:A sleek futuristic city with holographic displays]
Artificial intelligence is transforming every aspect of our lives.

[description:A brain with digital circuits glowing]
[Machine learning algorithms can now analyze data in seconds.
```

### Supported Annotations
- `[description:...]` — Visual description for image generation
- `[duration:...]` — Scene duration in seconds (e.g., `[duration:12.5]`)

## Generated Outputs
- `*.mp4` — Final video with H.264 video, AAC audio, burned-in subtitles
- `*.srt` — Sidecar subtitle file (if needed separately)
- Temporary working directory with intermediate assets

## Dependencies
- Python 3.10+
- FFmpeg (for video composition)
- Python: gTTS, edge-tts, Pillow, pydub, requests