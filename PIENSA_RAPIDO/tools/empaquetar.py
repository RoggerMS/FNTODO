"""Crea un ZIP con el proyecto completo, sin dependencias instaladas ni salidas."""
import os, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FUERA = {"node_modules", "dist", "out", "__pycache__", ".git", ".remotion"}
salida = os.path.join(ROOT, "out", "PIENSA_RAPIDO.zip")
os.makedirs(os.path.dirname(salida), exist_ok=True)
n = 0
with zipfile.ZipFile(salida, "w", zipfile.ZIP_DEFLATED) as z:
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in FUERA]
        for f in sorted(files):
            p = os.path.join(base, f)
            z.write(p, os.path.join("PIENSA_RAPIDO", os.path.relpath(p, ROOT)))
            n += 1
print(f"ZIP listo: {salida} ({n} archivos, {os.path.getsize(salida) / 1e6:.1f} MB)")
