"""Comprueba el HTML autónomo en Chromium sin acceso a la red."""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright

src = Path(sys.argv[1]) if len(sys.argv) > 1 else (
    Path(__file__).resolve().parents[2] / "Valdoria_Capitulo_01.html"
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
    assert page.locator("#chapters button").count() == 33
    assert page.locator("#parts button").count() == 6
    page.evaluate("Flip.state.quality='low'; Flip.state.shadows=false; Flip.edit('quality')")
    # La portada es el mismo cuadro que inicia la película.
    page.evaluate("""()=>{
      const F=Flip,b=F.filmSet.m.butterfly.root
      const snapshot=()=>[...F.camera.position.toArray(),...F.camera.quaternion.toArray(),
        ...b.position.toArray(),b.visible,F.frame.scene,F.frame.s.pose]
      const still=snapshot()
      F.cut(0)
      if(!b.visible||F.frame.scene!==1||JSON.stringify(still)!==JSON.stringify(snapshot()))
        throw Error('Salto al pasar de la portada al callejón')
    }""")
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
            const uncovered=(scene===25&&t>=10.77)||(scene===26&&(t<5||t>=10))||(scene===27&&t<=22.4)
            check(F.actor.hood.visible===!uncovered,'Capucha')
            if(uncovered||scene<25||scene>27)check(F.actor.bare.visible===uncovered,'Cuernos reales')
            const gem=(scene===3 && t<81.62)||(scene===10 && t>23.4 && t<38.96)||(scene===16 && t>23.53 && t<55.32)||
                      (scene===20 && t>=1.04)||(scene===21 && t<3.73)
            check(F.prop.root.visible===gem,'Cristal')
            check(held===(gem && (scene!==3 || t>=25.29)),'Mano')
            check(state.talk===(line?.[3]==='Viajero'),'Boca')
            check([...F.camera.position.toArray(),...F.camera.quaternion.toArray()].every(Number.isFinite),'Cámara')
            check(el('frame').classList.contains('manga')===(scene===9 && t>=14.35 && t<30.15),'Tinta')
            check(F.filmSet.kit.horns.visible===((scene===22 && !F.frame.dream)||(scene>=23&&(!F.frame.recall||F.frame.recall===28)&&!(scene===25&&t>=30.6&&t<32||scene===26&&t>=5&&t<10))),'Diadema')
            if(scene>=17){
              check(F.frame.part===(scene<23?3:scene<31?4:5) && (F.filmSet.theatre.root.visible||F.frame.recall),'Plazuela')
              check(el('subtitle').dataset.voice===(line?.[3]||''),'Voz de los subtítulos')
              check(!!el('subtitle').textContent===!!line,'Texto de los subtítulos')
            }
            total++
          }
        }
        const point=o=>o.getWorldPosition(new F.T.Vector3())
        const cut=(n,t)=>F.cut(Math.round((F.score[n-1].start+t)*10000)/10000)
        const hero=F.actor, {lira,kit,theatre,m}=F.filmSet
        const actors=new Set([hero,lira,...theatre.spectators,...Object.values(m).flat().filter(o=>o instanceof F.Actor)])
        for(const actor of actors){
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
        // El travelling de entrada y la posición del reparto continúan en la parte 4.
        if(theatre.spectators.length<10||theatre.spectators.length>15)throw Error('Aforo de la plazuela')
        const staging=()=>[hero,m.teo,lira].map(a=>a.root.position.clone())
        for(let n=16;n<33;n++){
          cut(n,F.score[n-1].duration-.0001)
          const last=staging(),eye=F.frame.eye,aim=F.frame.aim,gem=F.prop.root.position.clone()
          cut(n+1,0)
          if(staging().some((v,i)=>v.distanceTo(last[i])>.01))throw Error('Salto de posición al salir de '+n)
          if(n===16&&(eye.distanceTo(F.frame.eye)>.001||aim.distanceTo(F.frame.aim)>.001))
            throw Error('Corte al entrar en la plazuela')
          if(n===20&&gem.distanceTo(F.prop.root.position)>.01)throw Error('Salto en la devolución del cristal')
        }
        for(const [n,t] of [[18,28],[19,36],[20,28],[21,20.55],[22,10],[22,29.55]]){
          cut(n,t)
          for(const a of [hero,m.teo,lira]){
            if(a.root.visible&&a.head.visible&&F.camera.position.distanceTo(point(a.head))<.36)
              throw Error('Cámara dentro de una cabeza en '+n+'/'+t)
          }
        }
        cut(18,8)
        if(!kit.sword.visible||point(lira.right.grasp).distanceTo(kit.sword.position)>.001)
          throw Error('Espada fuera de la mano de Lira')
        cut(19,37.4)
        if(!kit.waves.some(o=>o.visible))throw Error('Falta la magia de la silla')
        cut(19,40)
        if(theatre.chair.position.y<=.4)throw Error('La silla no se eleva')
        cut(19,52)
        if(kit.waves.some(o=>o.visible)||theatre.chair.position.y!==.4)throw Error('Magia residual')
        // Antes, durante y después de los dos traspasos. La mano que entrega
        // sigue en contacto hasta que la otra sostiene la piedra.
        for(const [n,t,owner] of [[20,3,'Viajero'],[20,17,'Viajero'],[20,19.57,'Entrega'],
                                 [20,24,'Lira'],[20,73,'Lira'],[21,0,'Lira'],
                                 [21,1.13,'Entrega'],[21,2.1,'Viajero'],[21,3,'Viajero']]){
          cut(n,t)
          const gem=F.prop.root.position
          if(owner==='Entrega'&&point(hero.head).distanceTo(point(lira.head))<.81)
            throw Error('Se solapan la capucha y el pelo en '+n+'/'+t)
          if(!F.prop.root.visible||F.frame.custody!==owner)throw Error('Posesión del cristal en '+n+'/'+t)
          if(owner!=='Lira'&&point(hero.grip).distanceTo(gem)>.005)throw Error('Cristal fuera del guante en '+n+'/'+t)
          if(owner!=='Viajero'&&point(lira.left.hand).distanceTo(gem)>.12)throw Error('Cristal fuera de la mano en '+n+'/'+t)
        }
        cut(20,26.58)
        const first=m.light.intensity
        cut(20,26.86)
        const between=m.light.intensity
        cut(20,27.14)
        if(Math.min(first,m.light.intensity)<between+.15)throw Error('Faltan los dos pulsos del cristal')
        cut(21,39)
        if(!kit.coins.visible||point(lira.right.pinch).distanceTo(kit.coins.position)>.001)throw Error('Pago en cobres')
        cut(22,14)
        if(!F.frame.dream||!kit.sword.visible||point(hero.right.grasp).distanceTo(kit.sword.position)>.001)
          throw Error('Fantasía de Aldren')
        cut(22,41)
        if(!kit.horns.visible||point(lira.right.grasp).distanceTo(kit.horns.position)>.001)
          throw Error('La diadema debe seguir en la mano de Lira')
        cut(1,1)
        if(theatre.root.visible||lira.root.visible||kit.horns.visible||kit.coins.visible||F.frame.dream)
          throw Error('La utilería de la parte 4 invade el callejón')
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
        for(const t of [.1,3.93,3.94,7.19]){
          F.cut(t)
          const text=t<3.94?'Estás a punto de conocer a un chico que te va a salvar.':'Lleva tres años entrenando para matar a los…'
          if(el('subtitle').textContent!==text)throw Error('Frase de apertura en '+t)
        }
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
    page.evaluate(Path(__file__).with_name("bridgeChecks.js").read_text(encoding="utf8"))
    gap = page.evaluate(Path(__file__).with_name("solarChecks.js").read_text(encoding="utf8"))
    print(f"OK · Frutas solares · margen mínimo del salto {gap} cm", flush=True)
    for suite in ("openingChecks.js", "chestChecks.js", "routeChecks.js", "memoryChecks.js", "armChecks.js", "finaleChecks.js", "polishChecks.js", "contactChecks.js",
                  "recollectionChecks.js", "cityChecks.js", "crateChecks.js", "clapChecks.js"):
        result = page.evaluate(Path(__file__).with_name(suite).read_text(encoding="utf8"))
        print(f"OK · {suite} · {result}", flush=True)
    # Dibujo WebGL, incluidas dos vueltas a instantes anteriores.
    frames = [0, 7.4, 19, 29.5, 42, 90.09, 203.9, 220, 298, 311, 395, 335.8, 381.5, 402, 465, 498, 503, 508, 548.3,
              562.16, 581.3, 591.95, 600, 635, 672, 676, 716, 730, 768, 783.8, 837.8, 854, 926.2,
              972.37, 1028.93, 1092.8, 1121, 972.37, 854, 562.16, 203.9, 90.09]
    frames += page.evaluate('''()=>[[7,68],[8,43],[9,12.2],[9,24],[9,25.15],[15,22.2],[16,10.2],[16,26.2],[16,30.2],[12,32.4],[12,35.94],[16,59.62],[23,2.14],[24,17],[25,14],
        [25,26.5],[26,39],[27,35.4],[28,17.5],[29,18],[25,6.3],[25,8.42],[25,23.22],[26,24],[27,25.8],[27,32.9],[30,41.8],[30,45.8],[30,57.42],[30,69.17],
        [31,7],[32,11],[33,8.19],[33,11.1],[33,30.2],[33,45],[33,68],[33,172],[33,239],[33,282],
        [33,308.19],[33,329],[33,347],[33,382.48],[33,388],[33,471],[33,515],[33,519.6],
        [33,546],[33,596],[33,624.27],[33,626.7],[33,630],[33,627.6],[33,630],[33,11.1],[31,7],[1,0],[27,35.4],[25,14]]
        .map(([n,t])=>+(Flip.score[n-1].start+t).toFixed(4))''')
    history = {}
    for time in frames:
        result = page.evaluate("""t=>{
          const F=Flip; F.cut(t)
          if(F.renderer.getContext().isContextLost()||(F.frame.dark!==1&&F.renderer.info.render.triangles<(F.frame.room?100:10000)))throw Error('WebGL')
          F.world.scene.traverseVisible(o=>{
            if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Geometría en '+t)
          })
          const gem=F.prop.root
          return [F.camera.position.toArray(),F.camera.quaternion.toArray(),F.frame.shot,
                  gem.visible?gem.position.toArray():null,F.filmSet.kit.horns.visible,
                  F.actor.head.visible,F.prop.root.visible,document.querySelector('#subtitle').textContent]
        }""", time)
        if time in history:
            assert history[time] == result, (time, result, history[time])
        history[time] = result
    cursor = page.evaluate("Flip.time")
    page.click("#study")
    page.wait_for_function("Flip.state.cam==='manual'")
    page.evaluate("""()=>{
      const F=Flip,{world,filmSet:m,T}=F
      F.location('city');F.render()
      if(!m.tower.base.visible || !m.m.roofer.root.visible || m.m.p.visible ||
         ![m.tower.base,m.m.roofer.root,m.m.brush,m.m.bucket,m.m.scaffold].every(o=>world.layers.city.getObjectById(o.id)))throw Error('Falta el campanario en Estudio')
      let p=new T.Vector3(0,0,-17)
      for(const [x,z] of [[-8.5,-17],[-8.5,-26.4],[-7.79,-26.4],[-7.79,-28.21],
                         [-7.79,-26.4],[-3.91,-26.4],[-3.91,-32.43],[-13.42,-32.43],
                         [-13.42,-26.4],[-8.5,-26.4],[-8.5,-17]]){
        const goal=new T.Vector3(x,0,z)
        p=world.constrain(p,goal)
        if(p.distanceTo(goal)>.001)throw Error('Paso bloqueado hacia '+x+', '+z)
      }
    }""")
    page.click("#study")
    page.wait_for_function("Flip.state.cam==='movie'")
    assert abs(page.evaluate("Flip.time")-cursor)<.0001
    page.keyboard.press("ArrowRight")
    assert abs(page.evaluate("Flip.time")-round(cursor*30+1)/30)<.0001
    page.keyboard.press("ArrowLeft")
    assert abs(page.evaluate("Flip.time")-round(cursor*30)/30)<.0001
    # Los tres objetos del Estudio deben quedar en el guante al recogerlos
    # y volver al mismo punto al soltarlos, también si cambia la escala.
    page.evaluate('''()=>{
      const F=Flip, saved=F.renderer.render
      F.renderer.render=()=>{}
      try{
       F.state.cam='manual'
       F.location('alley')
       for(const [item,scale] of [['gem',1],['fruit',.88],['orb',1.22]]){
        Object.assign(F.state,{item,scale,yaw:-17})
        F.setPose('pickup',false)
        F.seek(0)
        const origin=F.prop.root.position.clone()
        for(const t of [1.18,1.43,1.88,2.82]){
         F.seek(t)
         const pos=F.prop.root.position, at=o=>o.getWorldPosition(new F.T.Vector3())
         if(!F.frame.held||pos.distanceTo(at(F.actor.grip))>.001)throw Error('Agarre de '+item)
         if(t===1.18&&origin.distanceTo(pos)>.002)throw Error('Salto de '+item)
         const pads=F.actor.right.fingers.map(f=>at(f.pad).distanceTo(pos)/scale)
         if(pads.some(r=>r<.054||r>.106))throw Error('Contacto con '+item+' '+pads)
        }
        F.setPose('putdown',false)
        F.seek(2.6)
        if(F.frame.held||F.prop.root.position.distanceTo(origin)>.001)throw Error('Suelta de '+item)
       }
      }finally{F.renderer.render=saved}
    }''')
    assert not errors, errors
    browser.close()
    print(f"OK · {samples} muestras de actuación y {len(frames)} renders WebGL sin red")
