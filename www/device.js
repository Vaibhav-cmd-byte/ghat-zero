// ---------------------------------------------------------------- device.js: what this phone and browser can do, and their quirks, in one place
'use strict';
const APP=!!window.Capacitor,IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),BRAVE=!!navigator.brave;
// memory in GB, as far as the browser tells. Safari and Firefox do not say (0), Brave gives a made-up number on purpose, so it is ignored there
const MEM=BRAVE?0:navigator.deviceMemory||0;
// phones that start on Lite graphics. Everything else starts normal, and gets lighter by itself when it runs slowly (pace in help.js)
const weakPhone=()=>IOS||MEM>0&&MEM<=3;
const fullScreen=()=>APP||navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
// no graphics: say what to do about it, not what went wrong inside
const noGL=()=>BRAVE?"Brave Shields are blocking the game's graphics. Tap the lion icon, turn Shields off for this site, then reload.":IOS?'This iPhone needs iOS 15 or newer for the game. Update it in Settings, General, Software Update.':'This browser cannot draw the game. Update it, or open the link in Chrome, Safari or Edge.';

// ---- browsers only: the back button, or Safari's swipe from the edge, would throw you out of a match. Treat it like the phone's own back button
if(!APP){const arm=()=>{try{history.pushState({gz:1},'')}catch{}};
  addEventListener('pointerup',arm,{once:true}); /* browsers only count history that follows a tap */
  addEventListener('popstate',()=>{if(window.__ghatBack&&window.__ghatBack())arm();else history.back()})}
// Safari zooms on a two-finger pinch whatever the page asks for
addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
// a phone call or the lock screen stops the sound for good on iPhones: wake it on the next touch
for(const ev of['touchend','pointerup'])addEventListener(ev,()=>{if(typeof A!=='undefined'&&A.c&&A.c.state!=='running'&&A.c.state!=='closed')A.c.resume().catch(()=>{})},{passive:true});
