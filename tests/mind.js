// In-page checks for www/mind.js. Load the game and tests/stress.js, then: await MINDTEST()
window.MINDTEST=async()=>{const o={},rf=renderFrame;renderFrame=()=>{};const ok=(k,v)=>o[k]=v?'ok':'FAIL',go=m=>{G.sel=m;start();if(m!=='aura'){pl.air=false;pl.y=ground(pl.x,pl.z)}},sim=(n,f)=>{for(let i=0;i<n;i++){if(f&&f(i)===false)break;tick(0,.033)}};
  const force=(b,a,k='hold')=>{b.wj={task:{kind:k,reward:.5,penalty:.5,difficulty:.3,watch:.3},d:{action:a},hp:b.hp,k:0,t0:E.time-1,end:E.time+99}};
  localStorage.removeItem('ghat-minds');opt.mind=true;
  // letting someone go
  go('aura');sim(5);let b=bots[0];b.want='yield';b.vis=true;b.d=10;pl.down=0;const c0=au.carry;for(let i=0;i<100;i++){b.want='yield';b.vis=true;b.d=10;mindTick(.033)}ok('sparePaysAura',au.carry>c0);ok('spareTruce',b.truce>E.time);view.me=b;ok('truceHidesYou',!view.actors.includes(you));const c1=au.carry;for(let i=0;i<200;i++){b.want='yield';mindTick(.033)}ok('spareOnlyOnce',au.carry===c1);hurtBot(b,1,[0,0,1],you);ok('shootingEndsTruce',!(b.truce>E.time));
  // killed while charging: regrets it, and the same mind comes back in the new body
  b=bots[1];const m=b.mind;force(b,'shortcut','fight');const n0=m.state.pending.length+m.state.scars;killBot(b,you,[0,0,1]);ok('deathIsCaught',m.state.pending.length+m.state.scars>n0);ok('youAreRemembered',b.vs[0]===1);const br=b.brain;sim(200,()=>b.dead);ok('sameMindNewBody',!b.dead&&b.mind===m&&b.brain!==br&&Object.hasOwn(b.brain,'do_rush'));
  // saved for the next round
  hunt.t=.01;sim(3);const S=store.get('minds',{});ok('savedAtEnd',S[b.name]&&S[b.name].vs[0]===1);await new Promise(r=>setTimeout(r,1500));ok('resultScreen',!$('over').hidden);
  // a broken save must never stop a match
  store.set('minds',Object.fromEntries(NAMES.map(n=>[n,{s:{confidence:null}}])));go('medium');sim(300);ok('badSaveSurvives',bots.every(b=>b.mind&&Number.isFinite(b.mind.state.confidence)));
  // theft: only offline, never when you are short of ammo
  localStorage.removeItem('ghat-minds');go('medium');bots.forEach(b=>{b.x=130;b.z=-280});zs=[];sim(400,()=>crowd.length<3);const c=crowd[0];ok('crowdThere',!!c);
  if(c){let box=null;for(let i=0;i<40&&!box;i++){const q=openCell(c.x+rnd(-9,9),c.z+rnd(-9,9),4);if(q<0)continue;const p=cellPos(q),w=findPath(c.x,c.z,p.x,p.z,5000);if(w&&w.full){drop('med',p.x,p.z);box=W.pool.find(l=>!l.hide&&Math.hypot(l.x-p.x,l.z-p.z)<.5)}}
    if(box){pl.x=box.x+20;c.src=[c.x+30,c.z];c.wj={task:{kind:'panic',reward:.5,penalty:.5,difficulty:.2,watch:.4},d:{action:'shortcut'}};civMind(c);c.box=box;c.st='grab';c.tm=9;goTo(c,box.x,box.z,true);sim(300,()=>!box.hide);ok('theft',box.hide);sim(5);ok('thiefRuns',['flee','safe','freeze','duck','decide'].includes(c.st))}
    gun.mag=5;gun.res=0;ok('noTheftWhenLow',civBox(c)===null)}
  // switched off = the old game; waves and Friends never use it
  opt.mind=false;go('hard');sim(60);ok('offIsOff',!minds.on&&bots.every(b=>!b.mind&&!Object.hasOwn(b.brain,'do_rush')));opt.mind=true;go('waves');sim(60);ok('wavesUntouched',!mindOn());
  go('hard');sim(200);const bt=bots.find(b=>!b.dead),t0=performance.now();view.me=bt;for(let i=0;i<20000;i++)bt.mind.decide({kind:'fight',reward:.5,penalty:.5,difficulty:.3,watch:.3},{allow:FIGHT});o.decideMicros=+((performance.now()-t0)/20).toFixed(1);
  clearMatch();zone.on=false;G.state='menu';renderFrame=rf;return o};
