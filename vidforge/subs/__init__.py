"""Subtitle/caption generator for video scenes."""

from pathlib import Path
from typing import Optional

from vidforge.core import Scene


class SubtitleGenerator:
    """Generates SRT subtitle files from scene narration."""

    def __init__(self, max_line_length: int = 42):
        self.max_line_length = max_line_length

    def generate(self, scenes: list[Scene], output_path: str,
                 scene_start_times: Optional[list[float]] = None) -> str:
        """Generate an SRT subtitle file for the given scenes.
        
        Args:
            scenes: List of Scene objects
            output_path: Path to write the .srt file
            scene_start_times: Pre-computed start times for each scene (in seconds).
                               If None, scenes are assumed to be sequential.
        
        Returns:
            Path to the generated SRT file.
        """
        output = Path(output_path)
        output.parent.mkdir(parents=True, exist_ok=True)
        
        if output.suffix != ".srt":
            output = output.with_suffix(".srt")
        
        lines = []
        subtitle_index = 1
        
        current_time = 0.0
        
        for i, scene in enumerate(scenes):
            if scene_start_times and i < len(scene_start_times):
                current_time = scene_start_times[i]
            
            duration = scene.duration_seconds
            
            # Split narration into subtitle chunks (each ~3-5 seconds)
            words = scene.narration.split()
            chunks = self._chunk_text(words, duration)
            
            chunk_duration = duration / max(len(chunks), 1)
            
            for j, chunk in enumerate(chunks):
                start = current_time + j * chunk_duration
                end = start + chunk_duration
                
                lines.append(str(subtitle_index))
                lines.append(f"{self._format_time(start)} --> {self._format_time(end)}")
                lines.append(chunk)
                lines.append("")
                subtitle_index += 1
            
            if scene_start_times and i < len(scene_start_times):
                pass  # use explicit time
            else:
                current_time += duration
        
        content = "\n".join(lines)
        output.write_text(content, encoding="utf-8")
        
        return str(output)

    def _chunk_text(self, words: list[str], duration: float) -> list[str]:
        """Split words into subtitle chunks fitting within max_line_length."""
        chunks = []
        current_chunk = []
        current_length = 0
        
        # Determine ideal number of chunks (aim for 2-5 second each)
        target_chunks = max(1, round(duration / 3.5))
        
        words_per_chunk = max(1, len(words) // target_chunks) if target_chunks > 0 else len(words)
        
        for word in words:
            if current_length + len(word) + 1 > self.max_line_length and current_chunk:
                chunks.append(' '.join(current_chunk))
                current_chunk = [word]
                current_length = len(word)
            else:
                current_chunk.append(word)
                current_length += len(word) + 1
        
        if current_chunk:
            chunks.append(' '.join(current_chunk))
        
        # If we got too many or too few chunks, redistribute
        if not chunks:
            chunks = ["..."]
        
        return chunks
    
    def _format_time(self, seconds: float) -> str:
        """Format seconds as SRT timestamp (HH:MM:SS,mmm)."""
        hours = int(seconds // 3600)
        minutes = int((seconds % 3600) // 60)
        secs = int(seconds % 60)
        millis = int((seconds % 1) * 1000)
        return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"