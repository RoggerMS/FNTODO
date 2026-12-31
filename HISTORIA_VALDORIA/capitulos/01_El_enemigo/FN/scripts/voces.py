#!/usr/bin/env python3
"""Exporta las intervenciones del capítulo 1 y genera las tomas neurales."""
from pathlib import Path
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
CHAPTER = ROOT.parent
SHARED = CHAPTER.parents[1] / "voz" / "generar.py"
LINES = ROOT / "assets" / "voces" / "lineas.json"
OUT = ROOT / "assets" / "voces"


def export_lines() -> None:
    script = """
import {voices} from './assets/cues.js'
process.stdout.write(JSON.stringify(voices))
"""
    data = subprocess.check_output(["node", "--input-type=module", "-e", script], cwd=ROOT)
    LINES.parent.mkdir(parents=True, exist_ok=True)
    LINES.write_bytes(data)


def main() -> None:
    export_lines()
    subprocess.check_call([sys.executable, str(SHARED), "--lines", str(LINES), "--out", str(OUT)])
    catalog = json.loads((ROOT / "assets" / "voces.json").read_text(encoding="utf8"))
    print("Catálogo", len(catalog["clips"]), "tomas")


if __name__ == "__main__":
    main()
