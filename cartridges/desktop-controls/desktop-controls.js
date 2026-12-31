/* Desktop controls: a keyboard and mouse layer over a phone game's own buttons. No libraries. (Cartridge part, parts/desktop-controls)
   A key does exactly what a finger on that button would do, so a button that is hidden, off or moved elsewhere needs no code here.
   Key labels show only while a keyboard or a mouse is in use. A touch takes them away, so the phone game looks the same.
   const desk = Desktop({keys, names, spots}): see README.md. */
function Desktop(o={}){
  const root=document.documentElement,NAMES={Space:'Space',Escape:'Esc',Enter:'Enter',ShiftLeft:'Shift',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',...o.names};
  const word=c=>NAMES[c]||c.replace(/^(Key|Digit)/,''),find=q=>typeof q=='string'?document.querySelector(q):q;
  if(!document.getElementById('dk-css')){const s=document.createElement('style');s.id='dk-css';s.textContent=`
html.desk .dk-touch,html:not(.desk) .dk-desk{display:none!important}
.dk-l{position:fixed;left:0;top:0;z-index:2147483000;display:flex;gap:4px;pointer-events:none;user-select:none;-webkit-user-select:none}
.dk-l i{min-width:24px;padding:1px 6px 2px;box-sizing:border-box;border-radius:6px;background:#fff8e8;color:#1b1610;box-shadow:0 2px 0 #1b1610,0 0 0 1.5px #1b1610;font:700 16px/20px system-ui,sans-serif;text-align:center;white-space:nowrap}`;document.head.append(s)}
  // only what a finger could press right now
  const usable=e=>!!e&&!e.disabled&&e.getClientRects().length>0&&(s=>s.visibility!='hidden'&&s.pointerEvents!='none')(getComputedStyle(e));
  const targets=v=>Array.isArray(v)?v:[v],query=t=>t?.hold||t;
  const pick=v=>{for(const t of targets(v)){if(typeof t=='function')return{run:t};const e=find(query(t));if(usable(e))return{e,hold:!!t.hold}}return null};
  const map=()=>o.keys?.()||{};
  /* a held key is a finger that stays on the button: pointer down now, pointer up when the key comes up */
  let finger=900;const down=new Map(),say=(e,type,id)=>{const r=e.getBoundingClientRect();e.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'mouse',isPrimary:false,bubbles:true,cancelable:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}))};
  const lift=(code,type='pointerup')=>{const d=down.get(code);down.delete(code);if(d?.e)say(d.e,type,d.id)},letGo=()=>{for(const c of[...down.keys()])lift(c,'pointercancel')};
  const typing=e=>{const t=e.target;if(!t?.matches)return false;if(t.matches('input[type=range]'))return /^(Arrow|Home|End|Page)/.test(e.code);return t.matches('input:not([type=button],[type=checkbox],[type=radio]),textarea,select,[contenteditable]')&&e.code!='Escape'};
  addEventListener('keydown',e=>{
    if(!e.code||typing(e))return;if(!e.ctrlKey&&!e.metaKey&&!e.altKey)use(true);else return;
    const v=map()[e.code];if(!v)return;
    const a=document.activeElement;if(e.code=='Enter'&&a?.matches?.('button:focus-visible,a:focus-visible')&&usable(a))return; // a button reached with Tab keeps its own Enter
    e.preventDefault();if(e.repeat||down.has(e.code))return;
    const p=pick(v);down.set(e.code,{});if(!p)return;
    if(p.run)p.run(e);else if(p.hold){const id=++finger;down.set(e.code,{e:p.e,id});say(p.e,'pointerdown',id)}else p.e.click();
    mark()},true);
  addEventListener('keyup',e=>{if(!down.has(e.code))return;e.preventDefault();lift(e.code);mark()},true);
  addEventListener('blur',letGo);document.addEventListener('visibilitychange',()=>document.hidden&&letGo());
  /* which device is in use: a computer starts with the labels on; a finger turns them off, a key or a mouse turns them on */
  const desk={on:false,lift:letGo,names(n){Object.assign(NAMES,n);mark()}};
  function use(v){if(v==desk.on)return;desk.on=v;root.classList.toggle('desk',v);mark();if(v)requestAnimationFrame(follow);o.change?.(v)}
  addEventListener('pointerdown',e=>{if(e.isTrusted)use(e.pointerType=='mouse')},true);
  addEventListener('pointermove',e=>{if(e.isTrusted&&e.pointerType=='mouse'&&(e.movementX||e.movementY))use(true)},true);
  /* labels: their own layer over the page, outside the body, so a button's style, text or overflow never touches them */
  const label=(...w)=>{const el=document.createElement('div');el.className='dk-l';el.setAttribute('aria-hidden','true');el.setAttribute('translate','no');el.append(...w.map(x=>Object.assign(document.createElement('i'),{textContent:x})));root.append(el);return el};
  const spots=(o.spots||[]).map(s=>({...s,words:''})),shown=new Map; // button -> {el, word}
  const seen=e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return!!h&&(e.contains(h)||h.contains(e))}; // not under a panel, not scrolled away
  function mark(){const now=new Map;
    if(desk.on)for(const[code,v]of Object.entries(map())){const p=pick(v);if(p?.e&&!now.has(p.e)&&seen(p.e))now.set(p.e,word(code))} // the first key written for a button is the one shown
    for(const[e,l]of shown)if(now.get(e)!=l.word){l.el.remove();shown.delete(e)}
    for(const[e,w]of now)if(!shown.has(e))shown.set(e,{el:label(w),word:w});
    for(const s of spots){const w=s.keys.map(word).join();if(s.words!=w){s.el?.remove();s.el=label(...s.keys.map(word));s.words=w}}
    place()}
  function place(){for(const[e,{el}]of shown){const r=e.getBoundingClientRect(),out=r.width<50?14:6;el.style.transform=`translate(${Math.max(3,Math.round(r.x-out))}px,${Math.max(3,Math.round(r.y-out))}px)`} // further out on a small button, so its picture stays visible
    for(const s of spots){const at=desk.on&&s.at();s.el.style.display=at?'':'none';if(at)s.el.style.transform=`translate(${Math.round(at.x)}px,${Math.round(at.y)}px) translate(-50%,-50%)`}}
  let next=0;const follow=t=>{if(!desk.on)return;requestAnimationFrame(follow);if(t>=next){next=t+150;mark()}else place()};
  if(matchMedia('(hover:hover) and (pointer:fine)').matches)use(true);
  return desk}
