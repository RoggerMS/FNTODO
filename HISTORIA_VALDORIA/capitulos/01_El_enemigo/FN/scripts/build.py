"""Empaqueta los módulos del estudio sin red ni gestor de paquetes. Python 3.9+."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import re,sys
root=Path(__file__).resolve().parents[1]
a=root/'assets'
base=root.parent
out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else base
out.mkdir(parents=True,exist_ok=True)
def read(name):return (a/name).read_text(encoding='utf8')
def bundle(name):
    js=read(name+'.js')
    exports=re.findall(r'\bexport\s+(?:const|let|class|function)\s+(\w+)',js)
    js=re.sub(r'\bexport\s+','',js)
    def dep(m):
        spec,path=m.groups()
        lib='FNLib' if path.startswith('three') else 'modules["'+Path(path).stem+'"]'
        spec=re.sub(r'\*\s+as\s+','',spec).replace(' as ',':')
        return f'const {spec} = {lib};'
    js=re.sub(r"""\bimport\s*([\w\s,*{}]+?)\s*from\s*['"]([^'"]+)['"];?""",dep,js)
    return 'modules["'+name+'"]=(()=>{\n'+js+'\nreturn {'+','.join(exports)+'};})();\n'
src='/* Three.js r180\n'+read('THREE-LICENSE.txt')+'*/\n'+read('three.min.js')+'\n;(()=>{"use strict";const modules={};\n'
for f in ('costume','arms','actor','choreography','powers','alley','city','world','introCues','plazaCues','friendshipCues','greetingCues','offerCues','bridgeCues','finalCues','cues','director','speech','sound','market','belfry','solar','intro','plaza','friendship','theatre','requisites','chest','greeting','offer','washroom','troupe','home','headwear','bridgeCamera','bridgeScene','auditorium','finalCamera','illustrations','storyRoom','finale','sequence','studio','lastLight','main'):src+=bundle(f)
src+='})();'
html=read('studio.html').replace('/*STYLE*/',read('style.css')).replace('/*BUNDLE*/',src.replace('</script','<\\/script'))
p=out/'Valdoria_Capitulo_01.html'
p.write_text(html,encoding='utf8')
print(p,p.stat().st_size)
with ZipFile(out/'Valdoria_Capitulo_01_Fuentes.zip','w',ZIP_DEFLATED,compresslevel=9) as z:
    # Incluir solo el código del capítulo y su documentación, sin recapturar salidas locales.
    files=[root/'README.md', *a.rglob('*'), *(root/'scripts').rglob('*')]
    for f in sorted(files):
        if not f.is_file() or f.suffix not in {'.js','.mjs','.md','.css','.py','.txt','.html','.json'} or f==p:
            continue
        # Fecha estable para que dos compilaciones idénticas no cambien el ZIP.
        name=root.name+'/'+f.relative_to(root).as_posix()
        z.writestr(ZipInfo(name), f.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
