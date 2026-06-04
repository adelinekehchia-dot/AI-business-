"""Text-to-Speech engine — generates voice-over audio files for each scene."""

import json
import os
import subprocess
import tempfile
from pathlib import Path
from typing import Optional

from vidforge.core import Scene


class TTSEngine:
    """Text-to-Speech engine supporting multiple backends."""

    def __init__(self, voice: str = "default", language: str = "en", 
                 tts_cache_dir: Optional[str] = None):
        self.voice = voice
        self.language = language
        self.cache_dir = Path(tts_cache_dir or os.path.expanduser("~/.vidforge/tts_cache"))
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self._available_engines = self._discover_engines()

    def _discover_engines(self) -> list[str]:
        """Check which TTS backends are available."""
        engines = []
        # gTTS - pure Python, always available after pip install
        try:
            from gtts import gTTS
            engines.append("gtts")
        except ImportError:
            pass
        # edge-tts - requires pip install edge-tts
        try:
            import edge_tts
            engines.append("edge-tts")
        except ImportError:
            pass
        # espeak - system command
        try:
            subprocess.run(["espeak", "--version"], capture_output=True, text=True, timeout=3)
            engines.append("espeak")
        except (FileNotFoundError, subprocess.TimeoutExpired):
            pass
        # Fallback: simple WAV generation
        engines.append("fallback")
        return engines

    def _cache_key(self, text: str) -> str:
        """Generate a cache key for the given text and voice."""
        import hashlib
        raw = f"{text}:{self.voice}:{self.language}"
        return hashlib.md5(raw.encode()).hexdigest()

    def _cached_path(self, text: str) -> Optional[Path]:
        """Return cached audio path if it exists."""
        key = self._cache_key(text)
        for ext in [".mp3", ".wav"]:
            cached = self.cache_dir / f"{key}{ext}"
            if cached.exists():
                return cached
        return None

    def _save_cache(self, text: str, audio_path: Path):
        """Link/copy generated audio to cache."""
        key = self._cache_key(text)
        cached = self.cache_dir / f"{key}{audio_path.suffix}"
        if not cached.exists():
            import shutil
            shutil.copy2(audio_path, cached)

    def generate(self, text: str, output_path: str) -> str:
        """Generate TTS audio for the given text. Returns path to audio file."""
        if not text or not text.strip():
            raise ValueError("Text cannot be empty")

        output = Path(output_path)
        output.parent.mkdir(parents=True, exist_ok=True)

        # Check cache
        cached = self._cached_path(text)
        if cached:
            import shutil
            shutil.copy2(cached, output)
            return str(output)

        # Try each engine in order
        for engine in self._available_engines:
            try:
                if engine == "gtts":
                    return self._generate_gtts(text, output)
                elif engine == "edge-tts":
                    return self._generate_edge_tts(text, output)
                elif engine == "espeak":
                    return self._generate_espeak(text, output)
                elif engine == "fallback":
                    return self._generate_fallback(text, output)
            except Exception as e:
                print(f"TTS engine '{engine}' failed: {e}")
                continue

        raise RuntimeError("All TTS engines failed to generate audio")

    def _generate_gtts(self, text: str, output: Path) -> str:
        """Generate TTS using Google Text-to-Speech."""
        from gtts import gTTS
        tts = gTTS(text=text, lang=self.language, slow=False, tld="com")
        if output.suffix != ".mp3":
            output = output.with_suffix(".mp3")
        tts.save(str(output))
        self._save_cache(text, output)
        return str(output)

    def _generate_edge_tts(self, text: str, output: Path) -> str:
        """Generate TTS using Microsoft Edge TTS."""
        import asyncio
        import edge_tts

        async def _do_generate():
            communicate = edge_tts.Communicate(text, self.voice if self.voice != "default" else "en-US-JennyNeural")
            if output.suffix != ".mp3":
                output = output.with_suffix(".mp3")
            await communicate.save(str(output))
            return str(output)

        result = asyncio.run(_do_generate())
        self._save_cache(text, output)
        return result

    def _generate_espeak(self, text: str, output: Path) -> str:
        """Generate TTS using eSpeak (system command)."""
        if output.suffix != ".wav":
            output = output.with_suffix(".wav")
        cmd = ["espeak", "-w", str(output), text]
        if self.language != "en":
            cmd = ["espeak", "-w", str(output), f"-v{self.language}", text]
        subprocess.run(cmd, check=True, capture_output=True, text=True, timeout=30)
        self._save_cache(text, output)
        return str(output)

    def _generate_fallback(self, text: str, output: Path) -> str:
        """Fallback — generate a silent audio of appropriate length."""
        import struct
        import wave
        
        if output.suffix != ".wav":
            output = output.with_suffix(".wav")
        
        # Estimate duration based on text length (≈ 150 words/min)
        word_count = len(text.split())
        duration_sec = max(2.0, word_count / 2.5)  # ~150 wpm
        
        sample_rate = 22050
        num_samples = int(sample_rate * duration_sec)
        
        # Generate a very low-volume hum as placeholder (barely audible)
        with wave.open(str(output), 'w') as wav:
            wav.setnchannels(1)
            wav.setsampwidth(2)
            wav.setframerate(sample_rate)
            for i in range(num_samples):
                # Almost silent — just a tiny sine wave at 100Hz
                val = int(200 * 0.02 * (i / num_samples) * 
                         (1 - i / num_samples) *  # fade in/out
                         __import__('math').sin(2 * 3.14159 * 100 * i / sample_rate))
                wav.writeframes(struct.pack('<h', val))
        
        self._save_cache(text, output)
        return str(output)

    def estimate_duration(self, text: str) -> float:
        """Estimate the duration of spoken text in seconds."""
        if not text or not text.strip():
            return 2.0
        word_count = len(text.split())
        # Average speaking rate: ~150 words per minute
        duration = word_count / 2.5
        return max(2.0, min(duration, 30.0))