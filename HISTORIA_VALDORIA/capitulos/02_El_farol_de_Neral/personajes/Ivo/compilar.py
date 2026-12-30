"""Genera la ficha 3D autónoma con el mismo motor que usa el capítulo 1."""
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[2] / "01_El_enemigo" / "FN" / "scripts"))
from build import bundle, header

def local(name):
    return (here / name).read_text(encoding="utf8")

src = "\n".join(line.rstrip() for line in header().split("\n")) + "".join(bundle(n) for n in ("costume", "arms", "actor", "finalCues", "ivo", "door"))
src += local("viewer.js") + "\n})();"
html = local("viewer.html").replace("/*BUNDLE*/", src.replace("</script", "<\\/script"))
out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else here / "Ivo_3D.html"
out.write_text(html, encoding="utf8")
print(out, out.stat().st_size)
