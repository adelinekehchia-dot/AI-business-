#!/usr/bin/env python3
"""VidForge AI — CLI for generating videos from scripts."""

import argparse
import json
import os
import sys


def main():
    parser = argparse.ArgumentParser(
        description="VidForge AI — Turn scripts into polished videos",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  vidforge "Hello world" -o hello.mp4
  vidforge script.txt -o my_video.mp4 --style modern
  cat script.txt | vidforge -o output.mp4 --voice en-US-JennyNeural
  vidforge story.txt --bgm music.mp3 --style nature -o story.mp4
        """
    )
    parser.add_argument("script", nargs="?", help="Script text or path to script file")
    parser.add_argument("-o", "--output", default="output.mp4", help="Output video path")
    parser.add_argument("--width", type=int, default=1920, help="Video width (default: 1920)")
    parser.add_argument("--height", type=int, default=1080, help="Video height (default: 1080)")
    parser.add_argument("--fps", type=int, default=30, help="Frames per second (default: 30)")
    parser.add_argument("--bitrate", default="5M", help="Video bitrate (default: 5M)")
    parser.add_argument("--style", default="modern", 
                        choices=["modern", "nature", "tech", "space", "warm"],
                        help="Visual style for the video")
    parser.add_argument("--voice", default="default", help="TTS voice identifier")
    parser.add_argument("--language", default="en", help="Language code for TTS")
    parser.add_argument("--bgm", help="Path to background music file")
    parser.add_argument("--bgm-volume", type=float, default=0.15,
                        help="Background music volume (0-1, default: 0.15)")
    parser.add_argument("--api-key", help="API key for AI image generation")
    parser.add_argument("--info", action="store_true", 
                        help="Print script info and exit without generating video")
    parser.add_argument("--keep-work-dir", action="store_true",
                        help="Don't clean up temporary working directory")
    parser.add_argument("--debug", action="store_true", help="Enable debug output")

    args = parser.parse_args()

    # Get script text
    script_text = args.script
    if script_text and os.path.isfile(script_text):
        with open(script_text, 'r') as f:
            script_text = f.read()
    elif not script_text:
        # Read from stdin
        if not sys.stdin.isatty():
            script_text = sys.stdin.read()
        else:
            parser.print_help()
            sys.exit(1)

    if not script_text.strip():
        print("❌ Error: No script text provided")
        sys.exit(1)

    # Parse and show info
    from vidforge.core import parse_script, script_to_dict
    script = parse_script(script_text)
    info = script_to_dict(script)

    print(f"📝 Script: \"{info['title']}\"")
    print(f"   Scenes: {info['total_scenes']}")
    print(f"   Duration: {info['total_duration_seconds']:.1f}s")

    if args.info:
        print(json.dumps(info, indent=2))
        return

    # Generate video
    from vidforge.core.composer import generate_video

    print("🎬 Generating video...")
    try:
        video_path, script_info = generate_video(
            script_text=script_text,
            output_path=args.output,
            resolution=(args.width, args.height),
            fps=args.fps,
            bitrate=args.bitrate,
            background_music=args.bgm,
            bgm_volume=args.bgm_volume,
            voice=args.voice,
            language=args.language,
            style=args.style,
            image_api_key=args.api_key,
            keep_work_dir=args.keep_work_dir,
        )
        print(f"\n✅ Video saved to: {video_path}")
        print(f"   Duration: {script_info['total_duration_seconds']:.1f}s")
        print(f"   Scenes: {script_info['total_scenes']}")
    except Exception as e:
        if args.debug:
            import traceback
            traceback.print_exc()
        print(f"❌ Error: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()