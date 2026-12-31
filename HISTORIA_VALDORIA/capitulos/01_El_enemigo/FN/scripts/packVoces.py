#!/usr/bin/env python3
"""Empaqueta las tomas MP3 en voiceBank.js para el HTML autónomo."""
from pathlib import Path
import base64
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"


def pack(target: Path | None = None) -> Path:
    catalog = json.loads((ASSETS / "voces.json").read_text(encoding="utf8"))
    clips = []
    for item in catalog["clips"]:
        data = base64.b64encode((ASSETS / "voces" / item["file"]).read_bytes()).decode("ascii")
        clips.append({**item, "data": data})
    out = target or (ASSETS / "voiceBank.js")
    payload = (
        "// Generado por scripts/packVoces.py. No editar a mano.\n"
        f"export const clips={json.dumps(clips, ensure_ascii=False)}\n"
        f"export const cast={json.dumps(catalog['cast'], ensure_ascii=False)}\n"
    )
    out.write_text(payload, encoding="utf8")
    return out


if __name__ == "__main__":
    dest = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else None
    path = pack(dest)
    print(path, path.stat().st_size)
