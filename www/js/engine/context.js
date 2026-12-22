// The canvas, the WebGL2 context and the shared engine state E.
'use strict';

const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl2', {
  antialias: false,
  alpha: false,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: !!window.KEEP,
});
const E = {}; // engine state
const NORIM = new Float32Array(4);
