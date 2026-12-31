#!/usr/bin/env python3
"""Genera tomas neurales en español y un catálogo con duración real.

Uso:
  python3 generar.py --lines lineas.json --out carpeta_voces

Cada línea es [inicio, fin, texto, personaje] o un objeto con esas claves.
Requiere edge-tts y ffmpeg. No usa la síntesis del navegador.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CAST = json.loads((ROOT / "cast.json").read_text(encoding="utf8"))
MAX_TEMPO = 1.32
CONCURRENCY = 3


def role_of(person: str) -> str:
    return CAST["alias"].get(person, person)


def spec_of(person: str) -> dict:
    key = role_of(person)
    voice = dict(CAST["voces"].get(key) or CAST["voces"]["Narrador"])
    extra = CAST.get("efectos", {}).get(person) or {}
    if extra.get("rate"):
        voice["rate"] = extra["rate"]
    if extra.get("pitch"):
        voice["pitch"] = extra["pitch"]
    voice["personaje"] = person
    voice["rol"] = key
    return voice


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def duration_of(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        text=True,
    ).strip()
    return float(out)


def process(raw: Path, dest: Path, window: float, crystal: bool) -> float:
    trimmed = dest.with_suffix(".trim.wav")
    filters = [
        "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB:detection=peak",
        "areverse",
        "silenceremove=start_periods=1:start_duration=0.04:start_threshold=-42dB:detection=peak",
        "areverse",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
    ]
    if crystal:
        filters.append("aecho=0.8:0.86:48:0.28")
    run(["ffmpeg", "-y", "-i", str(raw), "-af", ",".join(filters), str(trimmed)])
    spoken = duration_of(trimmed)
    tempo = 1.0
    if window > 0.12 and spoken > window * 1.03:
        tempo = min(MAX_TEMPO, spoken / window)
    faded = dest.with_suffix(".fade.wav")
    fade = ["afade=t=in:st=0:d=0.018", "areverse", "afade=t=in:st=0:d=0.03", "areverse"]
    if tempo > 1.001:
        fade.insert(0, f"atempo={tempo:.4f}")
    run(["ffmpeg", "-y", "-i", str(trimmed), "-af", ",".join(fade), str(faded)])
    run(["ffmpeg", "-y", "-i", str(faded), "-codec:a", "libmp3lame", "-b:a", "64k", "-ar", "24000", "-ac", "1", str(dest)])
    trimmed.unlink(missing_ok=True)
    faded.unlink(missing_ok=True)
    return duration_of(dest)


async def speak(text: str, spec: dict, dest: Path) -> None:
    import edge_tts

    last = None
    for attempt in range(5):
        try:
            comm = edge_tts.Communicate(
                text,
                spec["voice"],
                rate=spec.get("rate", "+0%"),
                pitch=spec.get("pitch", "+0Hz"),
                volume=spec.get("volume", "+0%"),
            )
            await comm.save(str(dest))
            if dest.stat().st_size > 200:
                return
            raise RuntimeError("toma vacía")
        except Exception as err:  # noqa: BLE001
            last = err
            await asyncio.sleep(1.4 * (attempt + 1))
    raise RuntimeError(f"No se pudo sintetizar «{text[:48]}»: {last}")


def normalize_line(item, index: int) -> dict:
    if isinstance(item, dict):
        start, end, text, person = item["start"], item["end"], item["text"], item["role"]
        direction = item.get("direction") or {}
    else:
        start, end, text, person = item[0], item[1], item[2], item[3]
        direction = item[4] if len(item) > 4 and isinstance(item[4], dict) else {}
    return {
        "id": f"{index + 1:03d}",
        "start": float(start),
        "end": float(end),
        "text": str(text),
        "role": str(person),
        "direction": direction,
    }


async def build(lines: list, out: Path) -> dict:
    out.mkdir(parents=True, exist_ok=True)
    work = out / "_trabajo"
    work.mkdir(exist_ok=True)
    sem = asyncio.Semaphore(CONCURRENCY)
    clips = [None] * len(lines)

    async def one(i: int, line: dict) -> None:
        spec = spec_of(line["role"])
        dest = out / f"{line['id']}.mp3"
        raw = work / f"{line['id']}.raw.mp3"
        window = max(0.0, line["end"] - line["start"])
        async with sem:
            if not dest.exists() or dest.stat().st_size < 200:
                await speak(line["text"], spec, raw)
                spoken = process(raw, dest, window, line["role"] == "Cristal")
                raw.unlink(missing_ok=True)
            else:
                spoken = duration_of(dest)
        clips[i] = {
            "id": line["id"],
            "file": dest.name,
            "start": line["start"],
            "end": line["end"],
            "text": line["text"],
            "role": line["role"],
            "voice": spec["voice"],
            "duration": round(spoken, 4),
            "hold": spoken > window + 0.04,
            "direction": line["direction"],
        }
        print(f"{line['id']} · {line['role']} · {spoken:.2f}s / {window:.2f}s", flush=True)

    await asyncio.gather(*[one(i, normalize_line(item, i)) for i, item in enumerate(lines)])
    for leftover in work.glob("*"):
        leftover.unlink()
    work.rmdir()
    catalog = {
        "motor": "edge-tts-neural",
        "muestras": 24000,
        "clips": clips,
        "cast": CAST,
    }
    (out.parent / "voces.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf8")
    holds = sum(1 for c in clips if c["hold"])
    print(f"Listo · {len(clips)} tomas · {holds} más largas que su hueco", flush=True)
    return catalog


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--lines", required=True)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()
    lines = json.loads(Path(args.lines).read_text(encoding="utf8"))
    asyncio.run(build(lines, Path(args.out)))


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError as err:
        sys.stderr.write(err.stderr.decode("utf8", "replace") if err.stderr else str(err))
        raise
