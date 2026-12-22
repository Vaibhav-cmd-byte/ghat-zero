"""Draws the 16 surface textures once with the game's own shader (S.tex in www/engine.js) and saves them as four 4x4 atlases in www/tex.
Run again after changing that shader: python3 tools/textures/bake.py   (needs playwright, pillow, numpy)"""
import asyncio,base64,functools,http.server,os,threading
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../www');N=512
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
JS="""([o,l,n])=>{const g=gl;if(!window.BK){if(!P.tex)compileOne('tex');const t=g.createTexture();g.activeTexture(g.TEXTURE15);g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,n,n);BK=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,BK);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0)}
 window.HOLD=true;g.bindFramebuffer(g.FRAMEBUFFER,BK);g.viewport(0,0,n,n);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.disable(g.CULL_FACE);const u=use('tex');g.bindVertexArray(E.nov);g.uniform2f(u.uRes,n,n);g.uniform1f(u.uO,o);g.uniform1f(u.uL,l);g.drawArrays(g.TRIANGLES,0,3);
 const d=new Uint8Array(n*n*4);g.readPixels(0,0,n,n,g.RGBA,g.UNSIGNED_BYTE,d);let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode(...d.subarray(i,i+32768));return btoa(s)}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        g=await b.new_page(viewport={'width':200,'height':120});await g.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
        await g.wait_for_function("document.body.classList.contains('ready')",timeout=240000)
        os.makedirs(ROOT+'/tex',exist_ok=True)
        for o,name in enumerate('ab'):
            A=np.zeros((4*N,4*N,4),np.uint8)
            for l in range(16):
                d=np.frombuffer(base64.b64decode(await g.evaluate(JS,[o,l,N])),np.uint8).reshape(N,N,4);y,x=l//4*N,l%4*N;A[y:y+N,x:x+N]=d
            Image.fromarray(A[...,:3]).save(f'{ROOT}/tex/{name}.jpg',quality=88,subsampling=0,optimize=True)
            Image.fromarray(A[...,3]).save(f'{ROOT}/tex/{name}x.jpg',quality=85,optimize=True)
        await b.close()
asyncio.run(main())
