"""Empaqueta los módulos del estudio sin red ni gestor de paquetes. Python 3.9+."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import re,sys
root=Path(__file__).resolve().parents[1]
a=root/'assets'
sys.path.insert(0,str(Path(__file__).resolve().parent))
from packVoces import pack
base=root.parent
# El original del niño vive en Neral. El ZIP conserva una copia local para
# que también se pueda reconstruir la película fuera del repositorio.
neral=base.parent/'02_El_farol_de_Neral'/'personajes'/'Ivo'
child=('ivo.js','door.js')
def source(name):
    if name in child and (neral/name).is_file():return neral/name
    return a/name
def read(name):return source(name).read_text(encoding='utf8')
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
def header():return '/* Three.js r180\n'+read('THREE-LICENSE.txt')+'*/\n'+read('three.min.js')+'\n;(()=>{"use strict";const modules={};\n'
def build(out):
    out.mkdir(parents=True,exist_ok=True)
    pack()
    src=header()
    for f in ('costume','arms','actor','choreography','powers','alley','city','world','introCues','plazaCues','friendshipCues','greetingCues','offerCues','applause','bridgeCues','finalCues','cues','director','voiceBank','speech','sound','market','butterfly','belfry','solar','intro','plaza','friendship','theatre','requisites','chest','greeting','offer','washroom','troupe','home','recollection','headwear','bridgeCamera','bridgeScene','auditorium','finalCamera','illustrations','storyRoom','finale','sequence','studio','lastLight','ivo','door','main'):src+=bundle(f)
    src+='})();'
    html=read('studio.html').replace('/*STYLE*/',read('style.css')).replace('/*BUNDLE*/',src.replace('</script','<\\/script'))
    p=out/'Valdoria_Capitulo_01.html'
    p.write_text(html,encoding='utf8')
    print(p,p.stat().st_size)
    with ZipFile(out/'Valdoria_Capitulo_01_Fuentes.zip','w',ZIP_DEFLATED,compresslevel=9) as z:
        # Incluir solo el código del capítulo y su documentación, sin recapturar salidas locales.
        files={f.relative_to(root):f for f in [root/'README.md', *a.rglob('*'), *(root/'scripts').rglob('*')]
               if f.is_file() and f.suffix in {'.js','.mjs','.md','.css','.py','.txt','.html','.json','.mp3'} and f!=p and f.name not in {'voiceBank.js','lineas.json'}}
        for name in child:
            files[Path('assets')/name]=source(name)
        for path,original in sorted(files.items()):
            # Fecha estable para que dos compilaciones idénticas no cambien el ZIP.
            z.writestr(ZipInfo(root.name+'/'+path.as_posix()), original.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)

if __name__=='__main__':
    build(Path(sys.argv[1]).resolve() if len(sys.argv)>1 else base)
