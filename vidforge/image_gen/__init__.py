"""Image generation engine — creates images for scenes using available APIs."""

import os
import subprocess
import tempfile
from pathlib import Path
from typing import Optional


class ImageGenerator:
    """Generates images for video scenes using AI or fallback methods."""

    def __init__(self, style: str = "modern", api_key: Optional[str] = None,
                 assets_dir: Optional[str] = None):
        self.style = style
        self.api_key = api_key
        self.assets_dir = Path(assets_dir or os.path.expanduser("~/.vidforge/assets"))
        self.assets_dir.mkdir(parents=True, exist_ok=True)
        self._available_methods = self._discover_methods()

    def _discover_methods(self) -> list[str]:
        """Check which image generation methods are available."""
        methods = []
        # Check if we have an API key for image generation
        if self.api_key:
            methods.append("api")
        # Check for FFmpeg (can create gradient/test images)
        try:
            subprocess.run(["ffmpeg", "-version"], capture_output=True, text=True, timeout=5)
            methods.append("ffmpeg")
        except FileNotFoundError:
            pass
        # Check for ImageMagick
        try:
            subprocess.run(["convert", "--version"], capture_output=True, text=True, timeout=5)
            methods.append("imagemagick")
        except FileNotFoundError:
            pass
        # Python-based fallback using Pillow
        try:
            from PIL import Image, ImageDraw, ImageFont
            methods.append("pillow")
        except ImportError:
            pass
        return methods

    def generate(self, prompt: str, output_path: str, 
                 width: int = 1920, height: int = 1080) -> str:
        """Generate an image from a text prompt. Returns path to image file."""
        output = Path(output_path)
        output.parent.mkdir(parents=True, exist_ok=True)

        # Try each method in order
        for method in self._available_methods:
            try:
                if method == "api":
                    return self._generate_api(prompt, output, width, height)
                elif method == "ffmpeg":
                    return self._generate_ffmpeg(prompt, output, width, height)
                elif method == "imagemagick":
                    return self._generate_imagemagick(prompt, output, width, height)
                elif method == "pillow":
                    return self._generate_pillow(prompt, output, width, height)
            except Exception as e:
                print(f"Image method '{method}' failed: {e}")
                continue

        raise RuntimeError("All image generation methods failed")

    def _generate_api(self, prompt: str, output: Path, width: int, height: int) -> str:
        """Generate image using an external AI image API.
        
        Supports standard OpenAI-compatible endpoints (DALL-E, etc.)
        """
        import requests as req
        import json

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": "dall-e-3",
            "prompt": f"{prompt}, {self.style} style, cinematic quality, 4K",
            "n": 1,
            "size": f"{width}x{height}"
        }

        resp = req.post(
            "https://api.openai.com/v1/images/generations",
            headers=headers,
            json=payload,
            timeout=60
        )
        resp.raise_for_status()
        data = resp.json()
        
        # Download the image from the URL
        image_url = data["data"][0]["url"]
        img_resp = req.get(image_url, timeout=30)
        img_resp.raise_for_status()
        
        if output.suffix not in (".png", ".jpg", ".jpeg"):
            output = output.with_suffix(".png")
        
        with open(output, "wb") as f:
            f.write(img_resp.content)
        
        return str(output)

    def _generate_ffmpeg(self, prompt: str, output: Path, width: int, height: int) -> str:
        """Generate a themed gradient/image using FFmpeg's color filters."""
        if output.suffix not in (".png", ".jpg", ".jpeg"):
            output = output.with_suffix(".png")

        # Create a visually appealing gradient based on prompt keywords
        colors = self._prompt_to_colors(prompt)
        
        # Use FFmpeg to draw a gradient background
        cmd = [
            "ffmpeg", "-y", "-f", "lavfi", "-i", 
            f"color=c={colors['bg']}:s={width}x{height}:d=1:r=1",
            "-vf", f"drawtext=text='':fontsize=1:x=0:y=0",  # dummy filter
            "-frames:v", "1", str(output)
        ]
        
        # Better approach: create a gradient with curves
        # Draw a colored rectangle with overlay text
        cmd = [
            "ffmpeg", "-y",
            "-f", "lavfi", "-i",
            f"color=c=black:s={width}x{height}:d=0.04:r=25",
            "-vf", (
                f"drawbox=x=0:y=0:w={width}:h={height}:color={colors['gradient_top']}@0.7:t=fill,"
                f"drawbox=x=0:y={height//3}:w={width}:h={height*2//3}:color={colors['gradient_bottom']}@0.6:t=fill,"
                f"drawtext=text='':fontsize=1:x=0:y=0"  # ensures we have a real frame
            ),
            "-frames:v", "1", str(output)
        ]
        
        try:
            subprocess.run(cmd, check=True, capture_output=True, text=True, timeout=15)
        except subprocess.CalledProcessError:
            # Fallback: simpler solid color
            cmd = [
                "ffmpeg", "-y",
                "-f", "lavfi", "-i",
                f"color=c={colors['bg']}:s={width}x{height}:d=1:r=1",
                "-frames:v", "1", str(output)
            ]
            subprocess.run(cmd, check=True, capture_output=True, text=True, timeout=15)
        
        return str(output)

    def _generate_imagemagick(self, prompt: str, output: Path, width: int, height: int) -> str:
        """Generate themed image using ImageMagick."""
        if output.suffix not in (".png", ".jpg", ".jpeg"):
            output = output.with_suffix(".png")
        
        colors = self._prompt_to_colors(prompt)
        
        cmd = [
            "convert", "-size", f"{width}x{height}",
            "gradient:white-smoke", "-fill", colors['accent'],
            "-draw", f"rectangle 0,{height//3} {width},{height*2//3}",
            "-font", "Helvetica", "-pointsize", "48",
            "-fill", "white", "-gravity", "center",
            "-annotate", "+0+0", "VidForge AI",
            str(output)
        ]
        
        subprocess.run(cmd, check=True, capture_output=True, text=True, timeout=30)
        return str(output)

    def _generate_pillow(self, prompt: str, output: Path, width: int, height: int) -> str:
        """Generate themed image using Pillow (Python)."""
        from PIL import Image, ImageDraw, ImageFont
        
        if output.suffix not in (".png", ".jpg", ".jpeg"):
            output = output.with_suffix(".png")
        
        colors = self._prompt_to_colors(prompt)
        
        img = Image.new('RGB', (width, height), color=colors['bg'])
        draw = ImageDraw.Draw(img)
        
        # Draw gradient-ish overlay
        for i in range(height):
            alpha = i / height
            r = int(colors['gradient_top_r'] * (1 - alpha) + colors['gradient_bottom_r'] * alpha)
            g = int(colors['gradient_top_g'] * (1 - alpha) + colors['gradient_bottom_g'] * alpha)
            b = int(colors['gradient_top_b'] * (1 - alpha) + colors['gradient_bottom_b'] * alpha)
            draw.line([(0, i), (width, i)], fill=(r, g, b))
        
        # Add a decorative accent bar
        accent_color = colors['accent_rgb']
        bar_height = height // 6
        draw.rectangle([0, height - bar_height, width, height], fill=accent_color)
        
        # Add prompt text as overlay
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 36)
        except (IOError, OSError):
            font = ImageFont.load_default()
        
        # Word-wrap the prompt
        words = prompt.split()
        lines = []
        current_line = []
        for word in words:
            current_line.append(word)
            if len(' '.join(current_line)) > 40:
                current_line.pop()
                lines.append(' '.join(current_line))
                current_line = [word]
        if current_line:
            lines.append(' '.join(current_line))
        
        y_pos = height // 2 - len(lines) * 20
        for line in lines:
            bbox = draw.textbbox((0, 0), line, font=font)
            text_w = bbox[2] - bbox[0]
            x_pos = (width - text_w) // 2
            # Shadow
            draw.text((x_pos + 2, y_pos + 2), line, font=font, fill=(0, 0, 0, 128))
            # Text
            draw.text((x_pos, y_pos), line, font=font, fill=(255, 255, 255))
            y_pos += 45
        
        img.save(str(output))
        return str(output)

    def _prompt_to_colors(self, prompt: str) -> dict:
        """Map prompt keywords to color scheme."""
        prompt_lower = prompt.lower()
        
        # Default: modern blue/purple
        colors = {
            'bg': '#1a1a2e',
            'gradient_top': '#16213e',
            'gradient_bottom': '#0f3460',
            'accent': '#e94560',
            'gradient_top_r': 22, 'gradient_top_g': 33, 'gradient_top_b': 62,
            'gradient_bottom_r': 15, 'gradient_bottom_g': 52, 'gradient_bottom_b': 96,
            'accent_rgb': (233, 69, 96),
        }
        
        if any(w in prompt_lower for w in ['nature', 'forest', 'ocean', 'sea', 'tree', 'mountain']):
            colors = {
                'bg': '#0b3d0b',
                'gradient_top': '#1a5c1a',
                'gradient_bottom': '#0d3b0d',
                'accent': '#4caf50',
                'gradient_top_r': 26, 'gradient_top_g': 92, 'gradient_top_b': 26,
                'gradient_bottom_r': 13, 'gradient_bottom_g': 59, 'gradient_bottom_b': 13,
                'accent_rgb': (76, 175, 80),
            }
        elif any(w in prompt_lower for w in ['tech', 'technology', 'code', 'digital', 'cyber', 'ai', 'robot']):
            colors = {
                'bg': '#0a0a2e',
                'gradient_top': '#1a1a4e',
                'gradient_bottom': '#0a0a2e',
                'accent': '#00d4ff',
                'gradient_top_r': 26, 'gradient_top_g': 26, 'gradient_top_b': 78,
                'gradient_bottom_r': 10, 'gradient_bottom_g': 10, 'gradient_bottom_b': 46,
                'accent_rgb': (0, 212, 255),
            }
        elif any(w in prompt_lower for w in ['space', 'star', 'galaxy', 'cosmos', 'universe']):
            colors = {
                'bg': '#0a0015',
                'gradient_top': '#1a0030',
                'gradient_bottom': '#0a0015',
                'accent': '#ff6ec7',
                'gradient_top_r': 26, 'gradient_top_g': 0, 'gradient_top_b': 48,
                'gradient_bottom_r': 10, 'gradient_bottom_g': 0, 'gradient_bottom_b': 21,
                'accent_rgb': (255, 110, 199),
            }
        elif any(w in prompt_lower for w in ['sunset', 'sunrise', 'warm', 'fire', 'energy']):
            colors = {
                'bg': '#2d0a00',
                'gradient_top': '#5c1a00',
                'gradient_bottom': '#2d0a00',
                'accent': '#ff6f00',
                'gradient_top_r': 92, 'gradient_top_g': 26, 'gradient_top_b': 0,
                'gradient_bottom_r': 45, 'gradient_bottom_g': 10, 'gradient_bottom_b': 0,
                'accent_rgb': (255, 111, 0),
            }
        
        return colors