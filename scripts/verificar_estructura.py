"""Comprueba rutas, anclas y numeración de los guiones del repositorio con Python 3.9+."""
from functools import lru_cache
from pathlib import Path
import re
import subprocess
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]


@lru_cache(maxsize=None)
def anclas(documento):
    """Identificadores de los títulos de texto plano que enlazan los índices."""
    titulos = re.findall(r"^#{1,6} +(.+)$", documento.read_text(encoding="utf-8"), re.M)
    return {re.sub(r"[^\w -]", "", titulo.lower().strip()).replace(" ", "-") for titulo in titulos}


def comprobar():
    listado = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT)
    archivos = {ROOT / nombre for nombre in listado.decode().split("\0") if nombre}
    rutas = archivos | {p for archivo in archivos for p in archivo.parents}
    errores = []
    enlaces = tramos = 0
    for doc in sorted(archivos):
        if doc.suffix != ".md":
            continue
        texto = doc.read_text(encoding="utf-8")
        for enlace in re.findall(r"\]\(([^)\n]+)\)", texto):
            url = urlsplit(enlace)
            if url.scheme or url.netloc:
                continue
            enlaces += 1
            destino = (doc.parent / unquote(url.path)).resolve() if url.path else doc
            if destino not in rutas or not destino.exists():
                errores.append(f"{doc.relative_to(ROOT)} → falta {enlace}")
            elif url.fragment and destino.suffix == ".md" and unquote(url.fragment) not in anclas(destino):
                errores.append(f"{doc.relative_to(ROOT)} → título inexistente en {enlace}")

        # Los nombres 31-33_… y N01-N22_… deben coincidir con las escenas, en orden.
        tramo = re.match(r"(N?)(\d+)-\1(\d+)_", doc.name)
        if doc.parent.name == "guiones" and tramo:
            tramos += 1
            prefijo, inicio, fin = tramo.groups()
            esperadas = [f"{prefijo}{i:02d}" for i in range(int(inicio), int(fin) + 1)]
            escenas = re.findall(r"^#{2,3} (N?\d+) · ", texto, re.M)
            if not esperadas or escenas != esperadas:
                errores.append(f"{doc.relative_to(ROOT)} → revisar secuencia {escenas}")

    if errores:
        raise SystemExit("\n".join(errores))
    print(f"OK · {enlaces} enlaces locales y {tramos} tramos de guion")


if __name__ == "__main__":
    comprobar()
