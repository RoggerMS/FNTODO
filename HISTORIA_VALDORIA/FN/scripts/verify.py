"""Comprueba el HTML autónomo en Chromium sin acceso a la red."""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright

src = Path(sys.argv[1]) if len(sys.argv) > 1 else (
    Path(__file__).resolve().parents[2] / "Flip_Nuclear_Valdoria_01-03.html"
)
errors = []
with sync_playwright() as p:
    opts = {"args": ["--enable-unsafe-swiftshader"]}
    exe = shutil.which("chromium")
    if exe:
        opts["executable_path"] = exe
    browser = p.chromium.launch(**opts)
    page = browser.new_page(offline=True, viewport={"width": 1366, "height": 800})
    page.set_default_timeout(120000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith(("http:", "https:")) else None)
    page.set_content(src.read_text(encoding="utf8"))
    page.wait_for_function("!!window.Flip")
    assert page.locator("#chapters button").count() == 16
    page.evaluate("Flip.state.quality='low'; Flip.state.shadows=false; Flip.edit('quality')")
    page.click("#demo")
    page.wait_for_function("Flip.time>0 && Flip.playing")
    page.keyboard.press("p")
    page.wait_for_function("!Flip.playing")
    page.keyboard.press("Tab")
    assert not page.locator("header").is_visible()
    page.keyboard.press("Tab")

    # La muestra de actuación usa la escena real y omite solo el dibujo de la GPU.
    samples = page.evaluate("""() => {
      const F=Flip, saved=F.renderer.render, el=id=>document.getElementById(id)
      let total=0
      try {
        F.renderer.render=()=>{}
        for(const [n,s] of F.score.entries()){
          const times=[...s.shots.map(([t])=>t+.01),...s.lines.map(([a,b])=>(a+b)/2),0,s.duration-.01]
          for(const local of times){
            F.cut(Math.round((s.start+local)*10000)/10000)
            const {s:state,scene,sceneTime:t,line,eye,held}=F.frame
            const check=(valid,what)=>{if(!valid)throw Error(what+' en '+scene+' / '+t)}
            check(eye && scene===n+1,'Escena')
            check(F.actor.hood.visible && !F.actor.bare.visible,'Capucha')
            const gem=(scene===3 && t<81.62)||(scene===16 && t>23.53 && t<55.32)
            check(F.prop.root.visible===gem,'Cristal')
            check(held===(gem && (scene===16 || t>=25.29)),'Mano')
            check(state.talk===(line?.[3]==='Viajero'),'Boca')
            check([...F.camera.position.toArray(),...F.camera.quaternion.toArray()].every(Number.isFinite),'Cámara')
            check(el('frame').classList.contains('manga')===(scene===9 && t>=14.35 && t<30.15),'Tinta')
            total++
          }
        }
        const point=o=>o.getWorldPosition(new F.T.Vector3())
        const cut=(n,t)=>F.cut(Math.round((F.score[n-1].start+t)*10000)/10000)
        const hero=F.actor
        for(const actor of [hero,...Object.values(F.filmSet.m).flat().filter(o=>o instanceof F.Actor)]){
          for(const hand of [actor.left,actor.right]){
            const mat=actor===hero?actor.c.glove:actor.c.skin
            if(hand.fingers.length!==4||!hand.thumbTip||hand.surface.some(part=>part.material!==mat))
              throw Error('Dedos o guantes incorrectos')
          }
        }
        cut(3,24.7)
        const base=F.prop.root.position.clone()
        if(point(hero.grip).y<base.y+.05)throw Error('Falta la pausa antes del contacto')
        cut(3,25.29)
        if(point(hero.grip).distanceTo(base)>.001)throw Error('Salto durante la recogida')
        for(const t of [25.4,26,27.24,32.43,47,53.58,68,75,80.8]){
          cut(3,t)
          if(point(hero.grip).distanceTo(F.prop.root.position)>.001)throw Error('Piedra fuera de la palma en '+t)
        }
        // Comprobar que al llegar al puesto y entregar el trapo húmedo nadie golpea ni atraviesa el poste ni la mesa.
        const hitsBox=(p,x0,x1,z0,z1,r=.17)=>p.x>x0-r&&p.x<x1+r&&p.z>z0-r&&p.z<z1+r
        for(let t=22.5;t<=48.9;t+=.2){
          cut(6,+t.toFixed(2))
          for(const [who,root] of [['Viajero',hero.root],['Teo',F.filmSet.m.teo.root],['Milo',F.filmSet.m.milo.root]]){
            if(hitsBox(root.position,-11.59,-11.43,-14.22,-13.55,.18))throw Error(who+' golpea el poste delantero en 6/'+t.toFixed(2))
            if(hitsBox(root.position,-11.46,-10.24,-13.69,-12.97,.14))throw Error(who+' atraviesa la mesa lateral en 6/'+t.toFixed(2))
          }
        }
        for(let t=0;t<=2.85;t+=.15){
          cut(7,+t.toFixed(2))
          for(const [who,root] of [['Viajero',hero.root],['Teo',F.filmSet.m.teo.root],['Milo',F.filmSet.m.milo.root]]){
            if(hitsBox(root.position,-11.59,-11.43,-14.22,-13.55,.18))throw Error(who+' golpea el poste delantero en 7/'+t.toFixed(2))
            if(hitsBox(root.position,-11.46,-10.24,-13.69,-12.97,.14))throw Error(who+' atraviesa la mesa lateral en 7/'+t.toFixed(2))
          }
        }
        cut(6,44.8)
        if(!F.filmSet.m.cloth.visible||!F.filmSet.m.washTub.visible)throw Error('Falta el trapo húmedo o la cubeta')
        cut(6,46.5)
        if(!F.filmSet.m.towel.visible)throw Error('Falta el trapo húmedo en la mano de Teo')
        for(const t of [7.19,7.2,7.99,8]){
          F.cut(t)
          const glitch=t>=7.2 && t<8
          if(el('noise').hidden===glitch || (glitch && el('subtitle').textContent))throw Error('Glitch en '+t)
        }
        const on=id=>el(id).getAttribute('aria-pressed')==='true'
        if(!on('read')||!on('audio')||!on('cc'))throw Error('Inicio sin audio o subtítulos')
        if(!el('voiceWarning').hidden&&!el('cc').disabled)throw Error('Subtítulos de respaldo')
        el('read').click(); F.cut(1)
        el('cc').click(); F.cut(1)
        if(on('read')||!on('audio')||on('cc')||el('subtitle').textContent)throw Error('Controles')
        el('audio').click(); el('cc').click(); F.cut(1)
        if(on('read')||on('audio')||!on('cc')||!el('subtitle').textContent)throw Error('Subtítulos')
        el('read').click(); el('audio').click()
      } finally { F.renderer.render=saved }
      return total
    }""")
    gap = page.evaluate(Path(__file__).with_name("solarChecks.js").read_text(encoding="utf8"))
    print(f"OK · Frutas solares · margen mínimo del salto {gap} cm", flush=True)
    # Dibujo WebGL, incluidas dos vueltas a instantes anteriores.
    frames = [0, 7.4, 19, 90.09, 203.9, 220, 298, 311, 395, 335.8, 465, 508, 548.3, 562.16, 581.3, 591.95, 600, 635, 672, 730, 783.8, 837.8, 562.16, 203.9, 90.09]
    history = {}
    for time in frames:
        result = page.evaluate("""t=>{
          const F=Flip; F.cut(t)
          if(F.renderer.getContext().isContextLost()||F.renderer.info.render.triangles<10000)throw Error('WebGL')
          F.world.scene.traverseVisible(o=>{
            if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Geometría en '+t)
          })
          return [F.camera.position.toArray(),F.camera.quaternion.toArray(),F.frame.shot,
                  F.actor.head.visible,F.prop.root.visible,document.querySelector('#subtitle').textContent]
        }""", time)
        if time in history:
            assert history[time] == result, (time, result, history[time])
        history[time] = result
    page.click("#study")
    page.wait_for_function("Flip.state.cam==='manual'")
    page.click("#study")
    page.wait_for_function("Flip.state.cam==='movie'")
    assert not errors, errors
    browser.close()
    print(f"OK · {samples} muestras de actuación y {len(frames)} renders WebGL sin red")
