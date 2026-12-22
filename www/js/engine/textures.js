// Textures painted in code at start-up.
'use strict';

function makeTextures(sz) {
  const N = 16;
  const mk = () => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(sz) + 1, gl.RGBA8, sz, sz, N);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  };
  if (E.ta) {
    gl.deleteTexture(E.ta);
    gl.deleteTexture(E.tb);
  }
  E.ta = mk();
  E.tb = mk();
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.viewport(0, 0, sz, sz);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.disable(gl.BLEND);
  const u = use('tex');
  gl.uniform2f(u.uRes, sz, sz);
  const ex = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.bindVertexArray(E.nov);
  [E.ta, E.tb].forEach((t, o) => {
    gl.uniform1f(u.uO, o);
    for (let l = 0; l < N; l++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, l);
      gl.uniform1f(u.uL, l);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.activeTexture(gl.TEXTURE15);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    if (ex) gl.texParameterf(gl.TEXTURE_2D_ARRAY, ex.TEXTURE_MAX_ANISOTROPY_EXT, sz > 512 ? 8 : 4);
  });
  gl.deleteFramebuffer(fb);
}
function signTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 2048;
  const x = c.getContext('2d');
  const T = [
    ['#9c1f1a', '#ffe9a8', 'बनारसी साड़ी', 'BANARASI SAREE CENTRE'],
    ['#0f4f8a', '#ffffff', 'गंगा मेडिकल', 'GANGA MEDICAL STORE'],
    ['#e0a514', '#5a120c', 'चाय • समोसा', 'GARAM CHAI & SNACKS'],
    ['#14603a', '#fff3c4', 'किराना भंडार', 'KIRANA BHANDAR'],
    ['#f1ead8', '#a3180f', 'मोबाइल रिपेयर', 'MOBILE REPAIR · RECHARGE'],
    ['#5b1d5e', '#ffd76a', 'पान महल', 'PAAN MAHAL'],
    ['#c24a12', '#fff', 'कचौड़ी जलेबी', 'KACHORI · JALEBI'],
    ['#1a2c4a', '#9fe0ff', 'घाट होटल', 'GHAT HOTEL & LODGE'],
    ['#e9dcc0', '#8c1d12', 'DINER', 'OPEN ALL NIGHT'],
    ['#7a1f16', '#f6e3b0', 'SALOON', 'COLD DRINKS · ROOMS'],
    ['#21485c', '#ffe9b0', 'MOTEL', 'VACANCY'],
    ['#d9481f', '#fff', 'GAS & GO', 'FUEL · TYRES · ICE'],
    ['#2f4a2c', '#f3e5b8', 'GENERAL STORE', 'FEED · TOOLS · DRY GOODS'],
    ['#efe6d2', '#1f3c66', 'BARBER', 'SHAVE & HAIRCUT'],
    ['#3a2a1e', '#e7b552', 'PAWN SHOP', 'WE BUY GOLD'],
    ['#101010', '#ff5a4a', 'CINEMA', 'TONIGHT: LAST MAN STANDING'],
  ];
  T.forEach((t, i) => {
    const y = i * 128;
    x.fillStyle = t[0];
    x.fillRect(0, y, 1024, 128);
    x.strokeStyle = t[1];
    x.lineWidth = 5;
    x.strokeRect(9, y + 9, 1006, 110);
    x.fillStyle = t[1];
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = '700 62px "Noto Sans Devanagari","Kohinoor Devanagari","Nirmala UI",sans-serif';
    x.fillText(t[2], 512, y + 50, 960);
    x.font = '700 27px "Barlow Condensed","Arial Narrow",sans-serif';
    x.fillText(t[3], 512, y + 100, 940);
    for (let k = 0; k < 900; k++) {
      x.fillStyle = `rgba(${k % 3 ? '30,20,12' : '210,190,160'},${Math.random() * 0.13})`;
      const r = Math.random() * 9;
      x.fillRect(Math.random() * 1024, y + Math.random() * 128, r * 2, r);
    }
  });
  E.sign = imgTex(c, 5);
}
function imgTex(src, unit) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const ex = gl.getExtension('EXT_texture_filter_anisotropic');
  if (ex) gl.texParameterf(gl.TEXTURE_2D, ex.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return t;
}
