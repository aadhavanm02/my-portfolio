# Adds a spoken voice to a walkthrough video: each dialogue line is read aloud by a macOS voice,
# timed to when its caption is on screen. The picture is copied as is, only the sound changes.
# Usage:
#   python3 scripts/add-voice.py superfans  IN.mp4 OUT.mp4
#   python3 scripts/add-voice.py scripts/dialogue/modern-cart.json IN.mp4 OUT.mp4
#   python3 scripts/add-voice.py scripts/expenzo-video.py IN.mp4 OUT.mp4
# Voices: the first character is Rishi, the second is Aman, the narrator is Daniel.
# When the real voiceover is recorded, replace this audio instead.
import json, os, subprocess, sys, tempfile, importlib.util

SRC, IN, OUT = sys.argv[1:4]
NARRATOR, VOICES = "Daniel", ["Rishi", "Aman"]
BASE_RATE, MAX_RATE = 175, 215  # words per minute

def cues():
    """(start, end, speaker or None, text) for every spoken line."""
    if SRC == "superfans":
        here = os.path.dirname(os.path.abspath(__file__))
        spec = importlib.util.spec_from_file_location("sf", os.path.join(here, "superfans-video.py"))
        sys.argv = ["x", "public/assets/superfans", "/dev/null"]
        sf = importlib.util.module_from_spec(spec); spec.loader.exec_module(sf)
        out = []
        for st, sc in zip(sf.starts, sf.S):
            if sc.cap:
                out.append((st + 0.2, st + sc.dur - 0.3, sc.who.lower() or None, sc.cap))
        # Read the opening and closing titles too.
        out.insert(0, (0.5, 3.6, None, "Aditya's feed. Karan's cart. A Social Feed walkthrough."))
        out.append((sf.starts[-1] + 0.6, sf.TOTAL - 0.2, None, "Shopping that feels like scrolling. Social Feed for Superfans."))
        return out
    if SRC.endswith(".py"):
        # A renderer script: every scene with a caption is one spoken line, title scenes read by the narrator.
        spec = importlib.util.spec_from_file_location("vid", SRC)
        sys.argv = ["x", "public/assets/expenzo", "/dev/null"]
        vid = importlib.util.module_from_spec(spec); spec.loader.exec_module(vid)
        global NARRATOR
        NARRATOR = getattr(vid, "NARRATOR_VOICE", NARRATOR)
        return [(st + 0.2, st + sc.dur - 0.3, sc.who.lower() or None, sc.cap) for st, sc in zip(vid.starts, vid.S) if sc.cap]
    d = json.load(open(SRC))
    return [(a, b, who, text) for a, b, who, text, *_ in d["lines"]]

def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]))

def main():
    lines = cues()
    order = []
    for _, _, who, _ in lines:
        if who and who not in order:
            order.append(who)
    voice = {w: VOICES[i % len(VOICES)] for i, w in enumerate(order)}
    tmp = tempfile.mkdtemp()
    inputs, filters = [], []
    for i, (a, b, who, text) in enumerate(lines):
        nxt = lines[i + 1][0] if i + 1 < len(lines) else b + 1.5
        room = max(b, nxt - 0.1) - a
        v = voice.get(who, NARRATOR)
        aiff = f"{tmp}/{i}.aiff"
        rate = BASE_RATE
        while True:
            subprocess.run(["say", "-v", v, "-r", str(rate), "-o", aiff, text], check=True)
            if duration(aiff) <= room or rate >= MAX_RATE:
                break
            rate += 10
        tempo = min(1.35, max(1.0, duration(aiff) / room))
        inputs += ["-i", aiff]
        k = len(inputs) // 2
        filters.append(f"[{k}:a]aresample=48000,atempo={tempo:.3f},adelay={int(a * 1000)}:all=1[v{i}]")
        print(f"{a:6.1f}s {v:7s} rate {rate} x{tempo:.2f}  {text}")
    # A silent bed as long as the video comes first, so the sound always runs the full length.
    bed = len(inputs) // 2 + 1
    mix = f"[{bed}:a]" + "".join(f"[v{i}]" for i in range(len(lines)))
    filters.append(f"{mix}amix=inputs={len(lines) + 1}:duration=first:normalize=0,volume=1.6[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", IN, *inputs,
                    "-f", "lavfi", "-t", f"{duration(IN):.3f}", "-i", "anullsrc=r=48000:cl=stereo",
                    "-filter_complex", ";".join(filters),
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
                    "-movflags", "+faststart", OUT], check=True)
    print("done", OUT)

main()
