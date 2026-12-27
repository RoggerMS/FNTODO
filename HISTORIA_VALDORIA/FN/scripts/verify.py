"""Prueba del HTML local en Chromium con Playwright. El reproductor funciona sin Python."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,shutil
src=Path(sys.argv[1]).resolve()
assert src.exists()
with sync_playwright() as p:
    opts={'args':['--enable-unsafe-swiftshader']}
    exe=shutil.which('chromium')
    if exe:opts['executable_path']=exe
    b=p.chromium.launch(**opts)
    page=b.new_page(offline=True,viewport={'width':1366,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
    page.goto(src.as_uri())
    page.wait_for_function('window.Flip && Flip.duration===350',timeout=60000)
    page.evaluate("Flip.state.quality='low';Flip.edit('quality')")
    assert page.locator('#chapters button').count()==16
    page.click('#demo')
    page.wait_for_function('Flip.time>0 && Flip.playing')
    page.keyboard.press('p')
    page.wait_for_function('!Flip.playing')
    page.keyboard.press('Tab')
    assert not page.locator('header').is_visible()
    page.keyboard.press('Tab')
    tests=[0,5.58,5.65,6.42,8.7,13,15.27,15.28,16.3,19.65,23,29.65,30.65,31.5,31.82,32.4,48,50,59,61,87,105,110,122,133.3,145,153,161,187.9,188.1,201,208,216,224,229,245,258,263,298,304,316,325,336.97,337.03,349.97,350,349,15,320,31,100,0,115]
    history={}
    for t in tests:
        result=page.evaluate("""t=>{
         const F=Flip;F.cut(t)
         let ok=!F.renderer.getContext().isContextLost()&&F.renderer.info.render.triangles>10000
         F.world.scene.traverseVisible(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))ok=false})
         return [ok,F.camera.position.toArray(),F.camera.quaternion.toArray(),F.frame.shot,F.actor.head.visible,F.prop.root.visible,document.querySelector('#subtitle').textContent]
        }""",t)
        assert result[0],(t,result)
        if t in history:assert result==history[t]
        history[t]=result
        if t==13:assert not result[4]
        if 50<=t<320:assert not result[5]
        if t<132.95:assert 'Valdoria' not in result[6]
        if t==133.3:assert 'Valdoria' in result[6]
    page.click('#study')
    page.wait_for_function("Flip.state.cam==='manual'")
    page.click('#study')
    page.wait_for_function("Flip.state.cam==='movie'")
    assert not errors,errors
    print('OK',len(tests),'muestras')
    b.close()
