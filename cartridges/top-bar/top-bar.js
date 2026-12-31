/* Top bar: the accessibility bar on a game's first screen. No libraries. (Cartridge part, parts/top-bar)
   Language and joystick side on the left, interface size in the middle, settings and sound on the right.
   const bar = TopBar(element, options): see README.md. From Tiny Last Camp's first menu screen (Guilherme's sketch, 2026-12-23). */
function TopBar(el,o={}){
  const T={language:'Language',right:'Joystick: right',left:'Joystick: left',size:'Interface size',small:'Small',medium:'Medium',large:'Large',settings:'Settings',sound:'Sound',...o.text};
  const Z={small:.85,medium:1,large:1.4,...o.sizes},BAR={small:.9,medium:1,large:1.22};
  const root=document.documentElement,key=k=>(o.keep||'game')+'-'+k;
  const load=k=>{try{return localStorage.getItem(key(k))}catch{return null}},save=(k,v)=>{try{localStorage.setItem(key(k),v)}catch{}};
  const PIC={
    side:'<rect x="1.5" y="4" width="21" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.8" cy="14.3" r="3.6"/><circle cx="5.2" cy="16.6" r="1.4"/><circle cx="8.8" cy="16.6" r="1.4"/><circle cx="5.2" cy="13" r="1.4"/>',
    settings:'<path d="M10.2 2h3.6l.5 2.7 1.9.8 2.3-1.6 2.5 2.5-1.6 2.3.8 1.9 2.7.5v3.6l-2.7.5-.8 1.9 1.6 2.3-2.5 2.5-2.3-1.6-1.9.8-.5 2.7h-3.6l-.5-2.7-1.9-.8-2.3 1.6L3 19.4l1.6-2.3-.8-1.9L1 14.7v-3.6l2.8-.5.8-1.9L3 6.4l2.5-2.5 2.3 1.6 1.9-.8zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill-rule="evenodd"/>',
    sound:'<path d="M3 9v6h4l5.5 4.6V4.4L7 9z"/><path class="tb-on" d="M15.5 8.2a5.4 5.4 0 0 1 0 7.6M18.3 5.4a9.4 9.4 0 0 1 0 13.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path class="tb-off" d="M16 9.2l5.6 5.6M21.6 9.2L16 14.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'};
  if(!document.getElementById('tb-css')){const s=document.createElement('style');s.id='tb-css';s.textContent=`
.tb{--tb-z:1;zoom:var(--tb-z);display:flex;justify-content:space-between;align-items:flex-start;gap:6px;color:var(--tb-ink,#fff4da);font-weight:700}
.tb *{box-sizing:border-box}.tb button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation}.tb button:focus-visible{outline:3px solid currentColor;outline-offset:2px}
.tb-col{display:flex;flex-direction:column;gap:10px;flex:none;width:58px}
.tb-b{width:100%;padding:0;background:none!important;font-size:14px!important;line-height:1.1;text-align:center;text-shadow:0 1px 2px #000,0 0 5px #000}
.tb-b i{display:flex;width:56px;height:56px;margin:0 auto 4px;border-radius:50%;background:var(--tb-back,#2a1f14e6);border:2px solid var(--tb-line,#6b5236);align-items:center;justify-content:center;font-style:normal;font-size:22px;font-weight:800;text-shadow:none}
.tb-b svg{width:30px;height:30px;fill:currentColor}.tb-b span{display:block;margin:0 -4px}
.tb-left svg{transform:scaleX(-1)}.tb-b:not(.tb-quiet) .tb-off,.tb-quiet .tb-on{display:none}.tb-quiet i{opacity:.75}
.tb-mid{flex:1;min-width:0;max-width:260px;text-align:center;font-size:15px;text-shadow:0 1px 2px #000,0 0 5px #000}
.tb-low{flex-wrap:wrap}.tb-low .tb-mid{order:3;flex:1 0 100%;max-width:none}
.tb-size{display:flex;margin-top:4px;padding:3px;border-radius:26px;background:var(--tb-back,#2a1f14e6);border:2px solid var(--tb-line,#6b5236);text-shadow:none}
.tb-size button{flex:1 1 auto;min-width:0;min-height:max(44px,calc(44px/var(--tb-z)));padding:0 1px;border-radius:24px;background:none;font-size:15px}
.tb-size button[aria-pressed=true]{background:var(--tb-pick,#ffc04a);color:var(--tb-pick-ink,#2a1a06)}`;document.head.append(s)}
  const btn=(k,pic,tap)=>{const b=document.createElement('button');b.type='button';b.className='tb-b tb-'+k;b.innerHTML=`<i aria-hidden="true">${pic?`<svg viewBox="0 0 24 24">${pic}</svg>`:''}</i><span></span>`;b.onclick=tap;return b};
  const col=(...b)=>{const d=document.createElement('div');d.className='tb-col';d.append(...b.filter(Boolean));return d};
  const B={language:o.language&&btn('language','',o.language),side:o.side&&btn('side',PIC.side,()=>bar.side(bar.now.side=='right'?'left':'right')),
    settings:o.settings&&btn('settings',PIC.settings,o.settings),sound:o.sound&&btn('sound',PIC.sound,o.sound)};
  const mid=document.createElement('div'),sizes=document.createElement('div'),head=document.createElement('span');
  mid.className='tb-mid';sizes.className='tb-size';sizes.setAttribute('role','group');mid.append(head,sizes);
  for(const n of['small','medium','large']){const b=document.createElement('button');b.type='button';b.dataset.size=n;b.onclick=()=>bar.size(n);sizes.append(b)}
  // words that don't fit between the corners: the size row moves under them, full width
  const fit=()=>{el.classList.remove('tb-low');el.classList.toggle('tb-low',[...sizes.children].some(b=>b.scrollWidth>b.clientWidth))};
  const words=()=>{for(const k of['language','settings','sound'])if(B[k])B[k].lastChild.textContent=T[k];if(B.side)B.side.lastChild.textContent=T[bar.now.side];
    head.textContent=T.size;sizes.setAttribute('aria-label',T.size);for(const b of sizes.children)b.textContent=T[b.dataset.size];fit()};
  const setSize=n=>{n=n in BAR?n:'small';bar.now.size=n;root.dataset.size=n;root.style.setProperty('--z',Z[n]);el.style.setProperty('--tb-z',BAR[n]);
    for(const b of sizes.children)b.setAttribute('aria-pressed',b.dataset.size==n);fit();o.onSize?.(n,Z[n])};
  const setSide=s=>{s=s=='left'?'left':'right';bar.now.side=s;B.side?.classList.toggle('tb-left',s=='left');words();o.side?.(s)};
  const bar={now:{size:'small',side:'right'},
    size(n){setSize(n);save('size',bar.now.size)},side(s){setSide(s);save('side',bar.now.side)},
    quiet(v){B.sound?.classList.toggle('tb-quiet',!!v)},code(c){if(B.language)B.language.firstChild.textContent=c},text(t){Object.assign(T,t);words()}};
  el.classList.add('tb');el.replaceChildren(col(B.language,B.side),mid,col(B.settings,B.sound));
  words();setSize(load('size'));if(o.side)setSide(load('side'));let wide=0;new ResizeObserver(()=>{if(el.clientWidth!=wide){wide=el.clientWidth;fit()}}).observe(el);document.fonts?.ready.then(fit);return bar}
