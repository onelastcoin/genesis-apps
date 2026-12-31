/* Flight controls: two joysticks for games where the player flies something, plus mouse and keys in a desktop browser. No libraries. (Cartridge part, parts/flight-controls)
   The rules are GameOrigin's 3-patterns/player-controls, section 8. It only says how hard to turn and climb, and what the maneuver joystick asked for. How things fly stays in the game.
   const fly = FlightControls({screen, wing, live, scale, side, keep, tap, pull, letGo, busy}): see README.md. */
function FlightControls(o){
  const saved=k=>{try{return localStorage.getItem(o.keep+'-'+k)=='1'}catch{return false}},save=(k,v)=>{try{localStorage.setItem(o.keep+'-'+k,v?1:0)}catch{}};
  const limit=(v,a,b)=>Math.min(b,Math.max(a,v)),live=()=>o.live?.()??true,scale=()=>o.scale?.()||1,left=()=>o.side?.()=='left',N={tap:.18,pull:26,...o.numbers};
  let invert=saved('invert'),floating=saved('float'),stick=null,mouse=null,moved=0,click=null,press=null;const keys={},screen=o.screen,wing=o.wing;
  /* steering joystick */
  const R=()=>58*Math.max(.9,scale()),home=()=>{const r=R(),z=scale();return{x:left()?r+26*z:innerWidth-r-26*z,y:innerHeight-r-30*z,r}},now=()=>stick?.at?{...stick.at,r:R()}:home();
  const corner=(x,y)=>floating&&(left()?x<innerWidth*.5:x>innerWidth*.5)&&y>innerHeight*.3,land=(x,y)=>{const e=R()+8;return{x:limit(x,e,innerWidth-e),y:limit(y,e,innerHeight-e)}};
  function push(x,y){const j=now();let dx=(x-j.x)/j.r,dy=(y-j.y)/j.r;const d=Math.hypot(dx,dy);if(d>1){dx/=d;dy/=d}stick.dx=dx;stick.dy=dy}
  /* the mouse steers by how far it is from the middle of the screen. A steering key takes over until the mouse really moves again. Dragging the drawn joystick with the mouse works too */
  function aim(e){if(!live())return;moved+=Math.abs(e.movementX)+Math.abs(e.movementY);if(!mouse&&moved<40)return;const r=Math.min(innerWidth,innerHeight)*.34,dx=(e.clientX-innerWidth/2)/r,dy=(e.clientY-innerHeight/2)/r,d=Math.hypot(dx,dy),k=d<.1?0:Math.min(1,(d-.1)/.9)/d;mouse={dx:dx*k,dy:dy*k}}
  const grab=(e,id)=>{try{e.setPointerCapture(id)}catch{}};
  screen.addEventListener('pointerdown',e=>{if(!live())return;const x=e.clientX,y=e.clientY,j=home(),d=Math.hypot(x-j.x,y-j.y);
    if(e.pointerType=='mouse'&&e.isTrusted&&d>j.r){if(e.button==0&&wing){grab(screen,e.pointerId);click=e.pointerId;hold(e.timeStamp)}return}
    if(!stick&&(corner(x,y)||d<=j.r*1.4)){grab(screen,e.pointerId);stick={id:e.pointerId,dx:0,dy:0,at:floating?land(x,y):null};push(x,y)}});
  screen.addEventListener('pointermove',e=>{if(stick?.id==e.pointerId)push(e.clientX,e.clientY);else if(e.pointerType=='mouse'&&!stick)aim(e)});
  for(const n of['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(n,e=>{if(click==e.pointerId&&n!='lostpointercapture'){click=null;release(n=='pointerup',e.timeStamp)}if(stick?.id==e.pointerId)stick=null});
  /* maneuver joystick: a tap is the signature move, holding it is the speed boost, and pulling it while it is held asks for a maneuver. Up and down follow the climb setting, like the steering joystick */
  function hold(at){if(press||!live())return;press={t:0,on:false,at};wing.classList.add('down')}
  function release(ok,at){if(!press)return;const quick=ok&&(at-press.at)/1000<N.tap+.04;press=null;wing.classList.remove('down');if(quick)o.tap?.();else o.letGo?.()}
  const ask=dir=>{if(!press?.on||press.used)return;if(o.pull?.(invert?{up:'down',down:'up'}[dir]||dir:dir))press.used=true};
  function drag(x,y){if(!press)return;press.x??=x;press.y??=y;const dx=x-press.x,dy=y-press.y,d=Math.hypot(dx,dy),z=Math.max(.9,scale()),far=N.pull*z,out=Math.min(d,22*z)/z/Math.max(1,d);press.dx=dx*out;press.dy=dy*out;
    if(d<far*.5&&!o.busy?.())press.used=false;press.to=d<far?null:Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):dy>0?'down':'up'}
  if(wing){let finger=null;wing.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});wing.addEventListener('contextmenu',e=>e.preventDefault());
    wing.addEventListener('pointerdown',e=>{grab(wing,e.pointerId);finger=e.pointerId;hold(e.timeStamp);if(e.isTrusted)drag(e.clientX,e.clientY)}); // a key (Desktop controls) is a finger that never moves
    wing.addEventListener('pointermove',e=>{if(finger==e.pointerId)drag(e.clientX,e.clientY)});for(const n of['pointerup','pointercancel','lostpointercapture'])wing.addEventListener(n,e=>{if(finger==e.pointerId)release(n=='pointerup',e.timeStamp)})}
  /* keys steer. While the maneuver joystick is held, an arrow is the pull (or WASD, when the mouse steers) */
  const TO={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'};
  addEventListener('keydown',e=>{const to=TO[e.code];if(!to||e.repeat||!live())return;if(press?.on&&o.pull&&(mouse||e.code.startsWith('Arrow'))){press.used=!!o.busy?.();ask(to);return}keys[to]=(keys[to]||new Set).add(e.code);mouse=null;moved=0});
  addEventListener('keyup',e=>keys[TO[e.code]]?.delete(e.code));
  const key=d=>keys[d]?.size?1:0;
  function lift(){stick=mouse=click=null;moved=0;release(false);for(const k in keys)delete keys[k]}
  addEventListener('blur',lift);document.addEventListener('visibilitychange',()=>document.hidden&&lift());
  return{lift,home,
    /* once a frame: x is right, y is climb, both from -1 to 1; hold is the speed boost */
    read(dt){const s=stick||mouse,x=(s?.dx||0)+key('right')-key('left'),y=-(s?.dy||0)+key('up')-key('down');
      if(press&&(press.t+=dt)>=N.tap){press.on=true;if(press.to)ask(press.to)}
      return{x:limit(x,-1,1),y:limit(invert?-y:y,-1,1),hold:!!press?.on}},
    get invert(){return invert},set invert(v){save('invert',invert=!!v)},
    get floating(){return floating},set floating(v){save('float',floating=!!v)},
    get holding(){return!!press?.on},                                  // held long enough to be the speed boost
    get knob(){return press?.dx!=null?{x:press.dx,y:press.dy}:null},   // where the maneuver joystick's knob was pulled to, in its own pixels
    /* the steering joystick, on a canvas that covers the screen */
    draw(c,{ink='#fff4dc',dark='rgba(28,24,38,.62)',held='#ffd23c',base='rgba(28,24,38,.4)',rim='rgba(255,244,220,.6)'}={}){const j=now(),s=stick||mouse,on=!!stick,disc=(x,y,r,f,w,l)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill();c.lineWidth=w;c.strokeStyle=l;c.stroke()};
      c.globalAlpha=on?1:.75;disc(j.x,j.y,j.r,base,2.5,rim);disc(j.x+(s?.dx||0)*j.r*.62,j.y+(s?.dy||0)*j.r*.62,j.r*.42,on?held:ink,2,dark);c.globalAlpha=1}}}
