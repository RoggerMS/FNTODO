"""Comprueba a Ivo sin red. Python 3.9+, Playwright y Chromium con WebGL 2."""
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
with sync_playwright() as p:
    options={"args":["--enable-unsafe-swiftshader"]}
    if shutil.which("chromium"):
        options["executable_path"]=shutil.which("chromium")
    browser=p.chromium.launch(**options)
    page=browser.new_page(offline=True,viewport={"width":1280,"height":800},reduced_motion="reduce")
    page.set_default_timeout(90000)
    errors=[]
    page.on("pageerror",lambda exc: errors.append(str(exc)))
    page.on("request",lambda r: errors.append(r.url) if r.url.startswith(("http:", "https:")) else None)
    page.set_content((root/"Ivo_3D.html").read_text(encoding="utf8"))
    page.wait_for_function("!!window.Neral")
    report=page.evaluate("""()=>{
      const {actor:a,T,show,renderer}=Neral
      const render=renderer.render
      const assert=(ok,what)=>{if(!ok)throw new Error(what)}
      const world=o=>o.getWorldPosition(new T.Vector3())
      const v=new T.Vector3()
      function maxZ(part){
        let z=-Infinity
        part.traverseVisible(o=>{
          if(!o.isMesh||o.material.side===T.BackSide)return
          const p=o.geometry.attributes.position
          for(let j=0;j<p.count;j++)z=Math.max(z,v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld).z)
        })
        return z
      }
      try{
        renderer.render=()=>{}
        const [R,L]=[a.right,a.left]
        const pose=()=>[a.head,R.foot,L.foot,R.hand,L.hand,R.indexTip].flatMap(k=>world(k).toArray())
        // El ensayo comparte tiempo y plano de contacto con la película.
        const door=t=>show({pose:'door',stage:'boots',time:t+2,face:'worried'})
        const z=Neral.door.position.z
        let gap=Infinity,count=0,slip=0,step=0
        let last=null
        for(let n=-60;n<=226;n++){
          const t=n/30
          door(t)
          count++
          const left=maxZ(L.hand),right=maxZ(R.hand)
          gap=Math.min(gap,z-left,z-right)
          assert(gap>=-.0001,'Una mano cruza la puerta en '+t+' por '+gap)
          if(t>=0)assert(z-left<.001,'Falta apoyo en '+t)
          if(t>=5.9)assert(z-right<.001,'Falta la segunda mano en la súplica')
          const feet=[world(L.foot),world(R.foot)],wrist=world(R.hand)
          if(last){
            step=Math.max(step,wrist.distanceTo(last.wrist))
            feet.forEach((p,i)=>{
              if(Math.max(p.y,last.feet[i].y)<.0547)slip=Math.max(slip,p.distanceTo(last.feet[i]))
            })
          }
          last={wrist,feet}
        }
        assert(slip<.001,'La bota resbala en el suelo '+slip)
        assert(step<.054,'Salto al levantar la mano '+step)
        for(const t of [0,.43,.86,2.86]){
          door(t)
          for(const f of R.fingers)assert(Math.abs(z-maxZ(f.tip))<.001,'Yema fuera de la tabla')
          const at=pose()
          door(t+.21)
          assert(z-maxZ(R.hand)>.04,'La mano no se retira en '+t)
          door(t)
          assert(at.every((x,j)=>Math.abs(x-pose()[j])<1e-7),'Gesto al rebobinar')
        }
        for(const stage of ['road','care','boots']){
          for(const pose of ['idle','walk','run','wave']){
            show({pose,stage,time:1.18})
            for(const d of [L,R]){
              assert(d.fingers.length===4&&d.thumbTip&&d.bare.visible===(stage==='road')&&
                d.wraps.visible===(stage==='care')&&d.boot.visible===(stage==='boots'),'Vestuario '+stage)
            }
            a.root.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),'Postura '+pose))
          }
        }
        a.update(1,{stage:'care',bootL:true})
        assert(L.boot.visible&&R.wraps.visible,'Prueba de una bota en N07')
        return {count,gapMm:gap*1000,slipMm:slip*1000,stepMm:step*1000}
      }finally{renderer.render=render;show({stage:'road',pose:'idle',azimuth:.25,time:0})}
    }""")
    print("OK · Aproximación y cuatro contactos",report,flush=True)
    for angle in [0,1.5708,3.14159,-1.5708]:
        page.evaluate("angle=>Neral.show({azimuth:angle})",angle)
        assert page.evaluate("!Neral.renderer.getContext().isContextLost()&&Neral.renderer.info.render.triangles>50000")
    page.click('[data-stage=care]')
    page.select_option("#face","sad")
    page.click("#portrait")
    page.wait_for_function("Neral.actor.left.wraps.visible&&Neral.state.zoom>2")
    page.select_option("#pose","door")
    page.wait_for_function("Neral.actor.right.boot.visible&&Neral.door.visible")
    page.click("#play")
    page.wait_for_function("Neral.state.time>3")
    page.click("#play")
    with page.expect_download() as ready:
        page.click("#save")
    output=ready.value.path().read_bytes()
    assert output[:8]==b"\x89PNG\r\n\x1a\n" and len(output)>10000
    page.click("#clean")
    page.keyboard.press("Escape")
    page.set_viewport_size({"width":390,"height":844})
    page.wait_for_function("Neral.camera.aspect<1")
    assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
    assert not errors,errors
    print("OK · Vistas, vestuario, reproducción, exportación PNG y móvil sin red")
    browser.close()
