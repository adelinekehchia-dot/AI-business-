"""Script parser — segments a text script into scenes with descriptions and narration text."""

import re
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class Scene:
    """A single scene in the video."""
    index: int
    narration: str
    visual_description: str = ""
    duration_seconds: float = 8.0
    transition: str = "fade"  # fade, crossfade, slide
    image_prompt: str = ""


@dataclass
class Script:
    """Parsed script consisting of multiple scenes."""
    title: str = "Untitled Video"
    scenes: list[Scene] = field(default_factory=list)


def parse_script(text: str) -> Script:
    """Parse a plain-text script into a structured Script object.
    
    Supports two formats:
    1. Simple paragraphs — each paragraph becomes a scene
    2. Markdown sections (# Scene Title) with [description: ...] annotations
    """
    if not text or not text.strip():
        return Script(title="Empty Script")
    
    lines = text.strip().split('\n')
    title = lines[0].strip().lstrip('#').strip()
    script = Script(title=title if title else "Untitled Video")
    
    # Try to detect if the script has explicit scene markers
    scene_pattern = re.compile(r'^#{1,3}\s+(.+)$')
    desc_pattern = re.compile(r'\[description:\s*(.+?)\]', re.IGNORECASE)
    duration_pattern = re.compile(r'\[duration:\s*([\d.]+)\]', re.IGNORECASE)
    
    current_narration = []
    current_desc = ""
    current_duration = 8.0
    scene_markers = False
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
        
        # Check for scene header
        m = scene_pattern.match(line)
        if m:
            scene_markers = True
            # Save previous scene if exists
            if current_narration:
                scene_text = ' '.join(current_narration)
                scene_text = desc_pattern.sub('', scene_text).strip()
                scene_text = duration_pattern.sub('', scene_text).strip()
                script.scenes.append(Scene(
                    index=len(script.scenes) + 1,
                    narration=scene_text,
                    visual_description=current_desc,
                    duration_seconds=current_duration,
                    image_prompt=current_desc if current_desc else scene_text[:100]
                ))
            # Start new scene
            current_narration = []
            current_desc = ""
            current_duration = 8.0
            # Extract description from the header itself
            desc_match = desc_pattern.search(line)
            if desc_match:
                current_desc = desc_match.group(1)
            dur_match = duration_pattern.search(line)
            if dur_match:
                current_duration = float(dur_match.group(1))
            continue
        
        # Check for inline annotations
        desc_match = desc_pattern.search(line)
        if desc_match:
            current_desc = desc_match.group(1)
        dur_match = duration_pattern.search(line)
        if dur_match:
            current_duration = float(dur_match.group(1))
        
        # Clean line from annotations for narration
        clean_line = desc_pattern.sub('', line)
        clean_line = duration_pattern.sub('', clean_line).strip()
        if clean_line:
            current_narration.append(clean_line)
    
    # Save last scene
    if current_narration:
        scene_text = ' '.join(current_narration)
        script.scenes.append(Scene(
            index=len(script.scenes) + 1,
            narration=scene_text,
            visual_description=current_desc,
            duration_seconds=current_duration,
            image_prompt=current_desc if current_desc else scene_text[:100]
        ))
    
    # If no explicit scene markers, split by paragraphs / sentences
    if not scene_markers:
        script.scenes = []
        paragraphs = re.split(r'\n\s*\n', text.strip())
        for i, para in enumerate(paragraphs):
            if not para.strip():
                continue
            # Use first line as potential visual hint
            para_lines = para.strip().split('\n')
            narration_lines = []
            for pl in para_lines:
                pl = pl.strip()
                desc_match = desc_pattern.search(pl)
                dur_match = duration_pattern.search(pl)
                desc = desc_match.group(1) if desc_match else ""
                dur = float(dur_match.group(1)) if dur_match else 8.0
                clean = desc_pattern.sub('', pl)
                clean = duration_pattern.sub('', clean).strip()
                if clean:
                    narration_lines.append(clean)
            
            if narration_lines:
                narration_text = ' '.join(narration_lines)
                visual_hint = ""
                if ':' in para_lines[0]:
                    visual_hint = para_lines[0].split(':', 1)[0].strip()
                script.scenes.append(Scene(
                    index=i + 1,
                    narration=narration_text,
                    visual_description=visual_hint,
                    duration_seconds=8.0,
                    image_prompt=visual_hint or narration_text[:80]
                ))
    
    # If still no scenes, split long text by sentences
    if not script.scenes:
        sentences = re.split(r'(?<=[.!?])\s+', text.strip())
        chunk_size = max(1, len(sentences) // 5)  # aim for ~5 scenes
        for i in range(0, len(sentences), chunk_size):
            chunk = ' '.join(sentences[i:i + chunk_size])
            if chunk.strip():
                script.scenes.append(Scene(
                    index=len(script.scenes) + 1,
                    narration=chunk.strip(),
                    duration_seconds=max(5.0, len(chunk) / 15 * 1.5),
                    image_prompt=chunk.strip()[:80]
                ))
    
    return script


def script_to_dict(script: Script) -> dict:
    """Convert a Script object to a dictionary (for API responses)."""
    return {
        "title": script.title,
        "scenes": [
            {
                "index": s.index,
                "narration": s.narration,
                "visual_description": s.visual_description,
                "duration_seconds": s.duration_seconds,
                "transition": s.transition,
                "image_prompt": s.image_prompt,
            }
            for s in script.scenes
        ],
        "total_scenes": len(script.scenes),
        "total_duration_seconds": sum(s.duration_seconds for s in script.scenes),
    }