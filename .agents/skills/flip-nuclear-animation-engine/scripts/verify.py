"""Prueba de navegador sin servidor. Usa Python y Playwright. --frames guarda sólo capturas de inspección."""
from pathlib import Path
import argparse,shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
base=root.parents[2] if root.parent.name=='skills' and root.parent.parent.name=='.agents' else root.parent
parser=argparse.ArgumentParser()
parser.add_argument('html',nargs='?',type=Path,default=base/'FlipNuclear_Engine_3D.html')
parser.add_argument('--frames',type=Path)
parser.add_argument('--file',action='store_true',help='Abrir mediante file:// si lo permite el navegador')
a=parser.parse_args()
if a.frames:a.frames.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1366,'height':828},offline=True)
    page.set_default_timeout(60000)
    errors=[]; requests=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('request',lambda req:requests.append(req.url) if req.url.startswith(('https:','http:')) else None)
    if a.file:page.goto(a.html.resolve().as_uri())
    else:page.set_content(a.html.read_text(encoding='utf8'))
    def js(code):return page.evaluate('()=>{const F=window.Flip;'+code+'}')
    def shot(label):
        assert js('return F.renderer.info.render.triangles>10000 && !F.renderer.getContext().isContextLost()'),label
        if a.frames:page.locator('#view').screenshot(path=str(a.frames/(label+'.jpg')),quality=94)
        print('OK',label,flush=True)
    assert not errors,errors
    shot('inicio')
    page.click('[data-tab="world"]')
    page.select_option('#quality','low')
    page.wait_for_function('Flip.renderer.domElement.width===640')
    page.click('[data-tab="actor"]')
    page.keyboard.press('h')
    page.wait_for_function('Flip.actor.bare.visible')
    for i,az in enumerate([0,90,180,-90]):
        js('Object.assign(F.state,{yaw:0,pan:'+str(az)+'});F.seek(0)')
        shot('vista'+str(i))
    page.keyboard.press('e')
    page.wait_for_function('Flip.actor.sword.visible')
    assert js('return F.actor.sword.parent.parent===F.actor.right.hand')
    shot('espada')
    page.keyboard.press('v')
    page.wait_for_function('!Flip.actor.head.visible')
    shot('primera')
    page.click('#defaults')
    page.click('#cc');page.click('#audio');page.click('#demo')
    page.wait_for_function('Flip.playing && Flip.time>0 && Flip.state.cam==="movie"')
    page.keyboard.press('p')
    assert not js('return F.playing')
    page.click('#reset');page.click('#next')
    assert abs(js('return F.time')-1/30)<1e-6
    page.click('#prev')
    assert js('return F.time===0')
    page.keyboard.press('Tab')
    assert not page.locator('header').is_visible()
    page.keyboard.press('Tab')
    assert page.locator('header').is_visible()
    js('F.state.quality="low";F.edit("quality")')
    for t in [0,2.45,4.6,6.5,8.5,9.4,13,14.8,15.28,16.3,18.9,22,27,29.65]:
        js('F.cut('+str(t)+')')
        assert js('return F.camera.position.toArray().every(Number.isFinite) && F.actor.head.visible===!F.frame.s.first')
        if t==13:assert not js('return F.actor.head.visible')
        if t==15.28:
            assert js('return F.prop.root.position.distanceTo(new F.T.Vector3(-.31,.075,.38))<.01')
        if t>=15.28:
            assert js('return F.actor.grip.getWorldPosition(new F.T.Vector3()).distanceTo(F.prop.root.position)<.0001')
        if t==29.65:
            assert js('return F.actor.root.position.z < -14 && document.querySelector("#subtitle").textContent.includes("Valdoria")')
        shot('t'+str(t))
    assert js('''const A=F.actor,V=F.T.Vector3
      const state=()=>[...A.root.position.toArray(),...F.camera.position.toArray(),...A.grip.getWorldPosition(new V()).toArray()]
      F.cut(15.72);const saved=state();F.cut(3);F.cut(15.72)
      return state().every((v,i)=>Math.abs(v-saved[i])<1e-6)''')
    print('OK rebobinado')
    result=js('''const {Actor,Performer,CameraTrack,T}=F
     const scene=new T.Scene(),gem=new T.Object3D(),cam=new T.PerspectiveCamera()
     scene.add(gem)
     const p=new Performer(scene).wait(1).pickUp(gem).walkTo(0,0,2.24).putDown().castMagic('fire').equipSword().pose('guard')
     const track=new CameraTrack(cam).orbit(p.actor,360,3).follow(p.actor,3).setFirstPerson(p.actor,1)
     p.sample(5);track.sample(5)
     if(Math.abs(p.root.position.z-1.12)>.001||gem.position.distanceTo(p.actor.grip.getWorldPosition(new T.Vector3()))>.001)return false
     p.sample(6.5);track.sample(6.5);if(p.actor.head.visible)return false
     p.sample(11.2);if(!p.actor.sword.visible)return false
     const A=p.actor
     for(const [pose,speed] of Object.entries(Actor.speed)){
       const rate=pose==='walk'?1.04:pose==='run'?1.63:pose==='fear'?.81:.84
       const pos=q=>{A.update(q/rate,{pose});A.root.position.z=speed*q/rate;return A.left.foot.getWorldPosition(new T.Vector3())}
       const a=pos(.14),b=pos(.195)
       if(Math.abs(a.z-b.z)>.005||Math.abs(a.y-.091)>.02)return false
     }
     const poses=Array.from(document.querySelector('#pose').options,o=>o.value)
     for(const name of poses){
      if(name==='putdown')continue
      for(const t of [0,.24,.78,1.1,1.65,2.4,3.7]){
       A.update(t,{pose:name});A.root.updateMatrixWorld(true)
       A.root.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error(name)})
      }
     }
     return poses.length''')
    assert result, 'Pistas y apoyos'
    print('OK coreografía, apoyos en 5 marchas y',result-1,'poses directas')
    page.click('[data-tab="world"]')
    for place in ['city','palace','alley']:
        page.select_option('#place',place)
        page.wait_for_function('(p)=>Flip.world.mode===p && Flip.actor.root.position.z===(p==="city"?-17:0) && Flip.state.cam==="manual"',arg=place)
        js('F.seek(0)')
        shot(place)
    page.click('[data-tab="actor"]')
    page.select_option('#role','elf')
    page.select_option('#power','fire')
    js('F.seek(.8)')
    assert js('return F.actor.options.ears && F.actor.magic.visible')
    shot('magia')
    page.select_option('#role','traveler')
    page.click('#pick');js('F.seek(1.72)')
    assert js('return F.frame.held')
    page.click('#drop');js('F.seek(2.5)')
    assert js('return !F.frame.held && F.state.pose==="putdown"')
    page.click('#defaults')
    assert js('return F.world.allowed(0,0) && F.world.constrain(new F.T.Vector3(),new F.T.Vector3(5,0,0)).x<3.2')
    assert not requests,requests
    assert not errors,errors
    print('OK controles, colisiones, sin solicitudes externas ni errores de JavaScript')
    browser.close()
