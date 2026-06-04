"""Video composition engine — assembles scenes into a final video using FFmpeg."""

import json
import os
import subprocess
import tempfile
from pathlib import Path
from typing import Optional

from vidforge.core import Scene, Script, script_to_dict
from vidforge.tts import TTSEngine
from vidforge.image_gen import ImageGenerator
from vidforge.subs import SubtitleGenerator


class VideoComposer:
    """Assembles scenes into a complete video with transitions, audio, and subtitles."""

    def __init__(self, ffmpeg_path: str = "ffmpeg", work_dir: Optional[str] = None):
        self.ffmpeg_path = self._find_ffmpeg(ffmpeg_path)
        self.work_dir = Path(work_dir or tempfile.mkdtemp(prefix="vidforge_"))
        self.work_dir.mkdir(parents=True, exist_ok=True)
        self.tts = TTSEngine(tts_cache_dir=str(self.work_dir / "tts_cache"))
        self.image_gen = ImageGenerator(assets_dir=str(self.work_dir / "assets"))
        self.subs = SubtitleGenerator()

    def _find_ffmpeg(self, preferred: str) -> str:
        """Find ffmpeg binary, trying multiple locations."""
        import shutil
        candidates = [
            preferred,
            "/usr/bin/ffmpeg",
            "/usr/local/bin/ffmpeg",
            "/tmp/ffmpeg",
            shutil.which("ffmpeg") or "",
        ]
        for c in candidates:
            if c:
                try:
                    subprocess.run([c, "-version"], capture_output=True, timeout=5)
                    return c
                except (FileNotFoundError, subprocess.TimeoutExpired):
                    continue
        return preferred

    def compose(self, script: Script, output_path: str,
                resolution: tuple[int, int] = (1920, 1080),
                fps: int = 30,
                bitrate: str = "5M",
                background_music: Optional[str] = None,
                bgm_volume: float = 0.15) -> str:
        """Compose a full video from a parsed script."""
        output = Path(output_path)
        output.parent.mkdir(parents=True, exist_ok=True)

        if not script.scenes:
            raise ValueError("Script has no scenes to compose")

        print(f"Composing video with {len(script.scenes)} scenes...")
        print(f"Resolution: {resolution[0]}x{resolution[1]}, FPS: {fps}")

        # Step 1: Generate audio for each scene
        audio_files = self._generate_audio(script)

        # Step 2: Generate images for each scene
        image_files = self._generate_images(script, resolution)

        # Step 3: Adjust scene durations to match audio
        adjusted_scenes = self._sync_audio_durations(script, audio_files)

        # Step 4: Generate subtitles
        subtitle_file = self._generate_subtitles(adjusted_scenes)

        # Step 5: Create individual scene video clips
        scene_videos = self._create_scene_clips(
            adjusted_scenes, image_files, audio_files,
            resolution, fps
        )

        # Step 6: Concat all scenes with transitions
        final_video = self._concat_scenes(
            scene_videos, adjusted_scenes, output,
            background_music, bgm_volume
        )

        # Step 7: Burn subtitles into final video
        if subtitle_file and Path(subtitle_file).exists():
            final_with_subs = output.with_stem(output.stem + "_subtitled")
            self._burn_subtitles(final_video, subtitle_file, final_with_subs)
            final_video = str(final_with_subs)

        print(f"✅ Video composed: {final_video}")
        return final_video

    def _generate_audio(self, script: Script) -> list[str]:
        """Generate TTS audio for each scene."""
        audio_files = []
        for i, scene in enumerate(script.scenes):
            print(f"  Generating audio for scene {i+1}/{len(script.scenes)}...")
            audio_path = str(self.work_dir / f"audio_{i:04d}.mp3")
            try:
                audio_file = self.tts.generate(scene.narration, audio_path)
                audio_files.append(audio_file)
            except Exception as e:
                print(f"  ⚠️ TTS failed for scene {i+1}: {e}")
                silent = str(self.work_dir / f"audio_{i:04d}_silent.wav")
                self._create_silent_audio(silent, scene.duration_seconds)
                audio_files.append(silent)
        return audio_files

    def _create_silent_audio(self, path: str, duration: float):
        import struct
        import wave
        sample_rate = 22050
        num_samples = int(sample_rate * duration)
        with wave.open(path, 'w') as wav:
            wav.setnchannels(1)
            wav.setsampwidth(2)
            wav.setframerate(sample_rate)
            wav.writeframes(b'\x00\x00' * num_samples)

    def _generate_images(self, script: Script,
                         resolution: tuple[int, int]) -> list[str]:
        image_files = []
        for i, scene in enumerate(script.scenes):
            print(f"  Generating image for scene {i+1}/{len(script.scenes)}...")
            img_path = str(self.work_dir / f"image_{i:04d}.png")
            prompt = scene.image_prompt or scene.visual_description or scene.narration[:100]
            try:
                img_file = self.image_gen.generate(prompt, img_path,
                                                    width=resolution[0],
                                                    height=resolution[1])
                image_files.append(img_file)
            except Exception as e:
                print(f"  ⚠️ Image gen failed for scene {i+1}: {e}")
                placeholder = str(self.work_dir / f"image_{i:04d}_fallback.png")
                self._create_placeholder_image(placeholder, resolution)
                image_files.append(placeholder)
        return image_files

    def _create_placeholder_image(self, path: str, resolution: tuple[int, int]):
        w, h = resolution
        cmd = [self.ffmpeg_path, "-y", "-f", "lavfi", "-i",
               f"color=c=#1a1a2e:s={w}x{h}:d=1:r=1",
               "-frames:v", "1", path]
        try:
            subprocess.run(cmd, check=True, capture_output=True, timeout=10)
        except Exception:
            from PIL import Image
            img = Image.new('RGB', (w, h), color=(26, 26, 46))
            img.save(path)

    def _sync_audio_durations(self, script: Script, audio_files: list[str]) -> list[Scene]:
        adjusted = []
        for i, (scene, audio_file) in enumerate(zip(script.scenes, audio_files)):
            import copy
            s = copy.deepcopy(scene)
            try:
                duration = self._get_audio_duration(audio_file)
                if duration > 0:
                    s.duration_seconds = max(duration, 2.0)
            except Exception:
                pass
            adjusted.append(s)
        return adjusted

    def _get_audio_duration(self, audio_path: str) -> float:
        cmd = ["ffprobe", "-v", "error", "-show_entries",
               "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", audio_path]
        try:
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
            if result.stdout.strip():
                return float(result.stdout.strip())
        except (ValueError, subprocess.TimeoutExpired):
            pass
        return 0.0

    def _generate_subtitles(self, scenes: list[Scene]) -> Optional[str]:
        try:
            sub_path = str(self.work_dir / "subtitles.srt")
            return self.subs.generate(scenes, sub_path)
        except Exception as e:
            print(f"  ⚠️ Subtitle generation failed: {e}")
            return None

    def _create_scene_clips(self, scenes: list[Scene], image_files: list[str],
                            audio_files: list[str],
                            resolution: tuple[int, int], fps: int) -> list[str]:
        scene_videos = []
        w, h = resolution
        for i, (scene, img_file, audio_file) in enumerate(zip(scenes, image_files, audio_files)):
            print(f"  Rendering scene {i+1}/{len(scenes)}...")
            output_clip = str(self.work_dir / f"scene_{i:04d}.mp4")
            duration = scene.duration_seconds
            cmd = [
                self.ffmpeg_path, "-y",
                "-loop", "1",
                "-i", img_file,
                "-i", audio_file,
                "-c:v", "libx264",
                "-t", str(duration),
                "-pix_fmt", "yuv420p",
                "-vf", (
                    f"scale={w}:{h}:force_original_aspect_ratio=decrease,"
                    f"pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,"
                    f"format=yuv420p,"
                    f"fps={fps}"
                ),
                "-c:a", "aac",
                "-b:a", "192k",
                "-shortest",
                "-movflags", "+faststart",
                output_clip
            ]
            try:
                subprocess.run(cmd, check=True, capture_output=True, text=True, timeout=120)
                scene_videos.append(output_clip)
            except subprocess.CalledProcessError as e:
                print(f"  ⚠️ Scene {i+1} rendering failed: {e.stderr[:200]}")
                fallback = str(self.work_dir / f"scene_{i:04d}_fallback.mp4")
                self._create_fallback_clip(fallback, duration, w, h, fps)
                scene_videos.append(fallback)
        return scene_videos

    def _create_fallback_clip(self, output: str, duration: float,
                              width: int, height: int, fps: int):
        cmd = [self.ffmpeg_path, "-y", "-f", "lavfi", "-i",
               f"color=c=black:s={width}x{height}:d={duration}:r={fps}",
               "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
               "-c:v", "libx264", "-pix_fmt", "yuv420p",
               "-c:a", "aac", "-shortest", output]
        try:
            subprocess.run(cmd, check=True, capture_output=True, timeout=30)
        except Exception:
            pass

    def _concat_scenes(self, scene_videos: list[str], scenes: list[Scene],
                       output: Path, background_music: Optional[str] = None,
                       bgm_volume: float = 0.15) -> str:
        if len(scene_videos) == 1:
            final = str(output)
            cmd = [self.ffmpeg_path, "-y", "-i", scene_videos[0], "-c", "copy", final]
            subprocess.run(cmd, check=True, capture_output=True, timeout=60)
            return final

        concat_file = self.work_dir / "concat_list.txt"
        with open(concat_file, 'w') as f:
            for sv in scene_videos:
                f.write(f"file '{sv}'\n")

        final = str(self.work_dir / "temp_concat.mp4")
        cmd = [self.ffmpeg_path, "-y", "-f", "concat", "-safe", "0",
               "-i", str(concat_file),
               "-c:v", "libx264", "-pix_fmt", "yuv420p",
               "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", final]

        try:
            subprocess.run(cmd, check=True, capture_output=True, text=True, timeout=300)
        except subprocess.CalledProcessError as e:
            print(f"  ⚠️ Concatenation failed: {e.stderr[:200]}")
            import shutil
            shutil.copy(scene_videos[0], final)

        if background_music and Path(background_music).exists():
            final_with_music = str(output)
            cmd = [self.ffmpeg_path, "-y", "-i", final, "-i", background_music,
                   "-filter_complex",
                   f"[1:a]volume={bgm_volume}[bgm];[0:a][bgm]amix=inputs=2:duration=first:dropout_transition=2[audio]",
                   "-map", "0:v", "-map", "[audio]",
                   "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                   "-shortest", "-movflags", "+faststart", final_with_music]
            try:
                subprocess.run(cmd, check=True, capture_output=True, timeout=120)
                return final_with_music
            except Exception:
                import shutil
                shutil.copy(final, output)
                return str(output)
        else:
            import shutil
            shutil.copy(final, output)
            return str(output)

    def _burn_subtitles(self, video_path: str, subtitle_path: str, output_path: Path):
        cmd = [self.ffmpeg_path, "-y", "-i", video_path,
               "-vf", f"subtitles={subtitle_path}",
               "-c:a", "copy", "-movflags", "+faststart",
               str(output_path)]
        try:
            subprocess.run(cmd, check=True, capture_output=True, timeout=120)
        except Exception:
            import shutil
            shutil.copy(video_path, output_path)

    def cleanup(self):
        import shutil
        if self.work_dir.exists():
            shutil.rmtree(self.work_dir, ignore_errors=True)


def generate_video(
    script_text: str,
    output_path: str = "output.mp4",
    resolution: tuple[int, int] = (1920, 1080),
    fps: int = 30,
    bitrate: str = "5M",
    background_music: Optional[str] = None,
    bgm_volume: float = 0.15,
    voice: str = "default",
    language: str = "en",
    style: str = "modern",
    image_api_key: Optional[str] = None,
    keep_work_dir: bool = False,
) -> tuple[str, dict]:
    """High-level function: parse script → generate video."""
    from vidforge.core import parse_script

    print("📝 Parsing script...")
    script = parse_script(script_text)
    script_info = script_to_dict(script)

    print(f"   Title: {script.title}")
    print(f"   Scenes: {script_info['total_scenes']}")
    print(f"   Estimated duration: {script_info['total_duration_seconds']:.1f}s")

    composer = VideoComposer()
    composer.tts.voice = voice
    composer.tts.language = language
    composer.image_gen.style = style
    if image_api_key:
        composer.image_gen.api_key = image_api_key

    try:
        final_path = composer.compose(
            script=script, output_path=output_path,
            resolution=resolution, fps=fps, bitrate=bitrate,
            background_music=background_music, bgm_volume=bgm_volume,
        )
    finally:
        if not keep_work_dir:
            composer.cleanup()

    return final_path, script_info