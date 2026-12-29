"""Genera la narración del episodio o importa grabaciones propias.

Uso:
  python tools/narracion.py                      genera con Edge-TTS
  python tools/narracion.py --importar carpeta   usa carpeta/<id>.wav|mp3 grabadas por ti
Escribe public/<ep>/voz/<id>.mp3 y src/episodios/<ep>/voz.json con la duración y los tiempos de cada palabra.
"""
import argparse, asyncio, json, os, re, subprocess, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).decode())

def ffmpeg(*a):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *a], check=True)

TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"

def lead(path):
    out = subprocess.run(["ffmpeg", "-i", path, "-af", "silencedetect=n=-45dB:d=0.01", "-f", "null", "-"], capture_output=True, text=True).stderr
    s = re.search(r"silence_start: (-?[\d.]+)", out); e = re.search(r"silence_end: ([\d.]+)", out)
    return float(e.group(1)) if s and e and float(s.group(1)) <= 0.01 else 0.0

def estimate(text, d):
    ws = text.split()
    w = [max(2, len(re.sub(r"\W", "", x))) + (3 if x[-1] in ",.!?" else 0) for x in ws]
    t, res = 0.0, []
    for x, k in zip(ws, w):
        s = d * k / sum(w); res.append({"t": x, "a": round(t, 3), "b": round(t + s, 3)}); t += s
    return res

async def tts(text, voice, rate, pitch, path):
    import edge_tts
    c = edge_tts.Communicate(text, voice, rate=f"{rate:+d}%", pitch=pitch, boundary="WordBoundary")
    marks = []
    with open(path, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                a = ch["offset"] / 1e7; d = ch["duration"] / 1e7; parts = ch["text"].split()
                for i, w in enumerate(parts): marks.append((w, a + d * i / len(parts), a + d * (i + 1) / len(parts)))
    return marks

def envelope(path, hz=60):
    import numpy as np
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "24000", "-f", "f32le", "-"])
    x = np.abs(np.frombuffer(raw, dtype=np.float32)); n = 24000 // hz
    e = np.array([x[i:i + n].mean() for i in range(0, len(x), n)])
    e = e / (np.percentile(e, 95) + 1e-6)
    return [round(float(min(1, v)), 2) for v in e]

def main():
    p = argparse.ArgumentParser(); p.add_argument("--ep", default="ep01"); p.add_argument("--importar")
    a = p.parse_args()
    src = os.path.join(ROOT, "src/episodios", a.ep); out = os.path.join(ROOT, "public", a.ep, "voz")
    os.makedirs(out, exist_ok=True)
    g = json.load(open(os.path.join(src, "guion.json"), encoding="utf-8"))
    jpath = os.path.join(src, "voz.json")
    prev = json.load(open(jpath, encoding="utf-8")) if os.path.exists(jpath) else {}
    res = {}
    tmp = tempfile.mkdtemp()
    total = 0
    for l in g["lineas"]:
        dst = os.path.join(out, l["id"] + ".mp3")
        if a.importar:
            cand = [os.path.join(a.importar, l["id"] + e) for e in (".wav", ".mp3", ".m4a", ".ogg")]
            raw = next((c for c in cand if os.path.exists(c)), None); marks = []
            if raw is None:
                if l["id"] not in prev: raise SystemExit(f"Falta la grabación de {l['id']}")
                res[l["id"]] = prev[l["id"]]; total += prev[l["id"]]["dur"]
                print(l["id"], "(se conserva la voz anterior)"); continue
        else:
            v = g["voces"][l["voz"]]; raw = os.path.join(tmp, l["id"] + ".mp3")
            marks = asyncio.run(tts(l["texto"], v["voz"], l.get("velocidad", 0), v["tono"], raw))
        off = lead(raw)
        fx = TRIM + ("," + l["efecto"] if l.get("efecto") else "") + ",loudnorm=I=-16:TP=-2:LRA=7,apad=pad_dur=0.04"
        ffmpeg("-i", raw, "-af", fx, "-ar", "44100", "-ac", "1", "-b:a", "96k", dst)
        d = dur(dst)
        words = l["texto"].split()
        if marks and len(marks) == len(words):
            ws = [{"t": w, "a": round(max(0, m[1] - off), 3), "b": round(min(d, m[2] - off), 3)} for w, m in zip(words, marks)]
        else:
            ws = estimate(l["texto"], d)
        res[l["id"]] = {"dur": round(d, 3), "palabras": ws, "env": envelope(dst) if l["voz"] != "narrador" else []}
        total += d
        print(l["id"], f"{d:.2f}s", "" if len(marks) == len(words) else "(estimado)")
    json.dump(res, open(jpath, "w", encoding="utf-8"), ensure_ascii=False)
    print(f"Total de voz: {total:.2f}s")

if __name__ == "__main__":
    main()
