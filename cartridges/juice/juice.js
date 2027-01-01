/* Juice: sound, music and touch feedback for one-file demos. No libraries. (Cartridge part, parts/juice)
   Juice.start() at load and again from a tap; tone / noise / metal make effects; load + play use recorded sounds;
   Juice.song + Juice.mix drive music, and Juice.moods + Juice.mood(name, x) make it follow the game; buzz = vibration.
   Juice.volume('music' or 'sfx', 0 to 1) sets the player's own volumes; pan in play(), -1 to 1, puts a sound left or right;
   Juice.engine({...}).set({v, pitch, pan}) keeps a motor, wing or insect running.
   Juice.effects({hit(){...}}) names the game's effects, so a recording can take the place of any of them (README, Named effects). */
const Juice=(()=>{
  let ac,out,end,tail,mus,low,sfx,echo,fxSend,musSend,whirG,whirF,nb,mode=0,step=0,next=0,raw={},job=Promise.resolve(),got=0,all=0;const bank={};
  const SG=3.4,MG=1.9;                             // loudness of effects and music
  const vol={music:1,sfx:1};                       // the player's own volumes
  const hz=m=>440*2**((m-69)/12);
  const mix={bpm:116,lead:1,bell:0,stab:1,drum:.7,cut:9000,vol:1,wobble:0},calm={...mix},now={...mix};
  /* a recorded song on the music volume. Call it every frame: it loops, and every change eases in. Another name fades the old song out. v 0 = silence, cut = muffled.
     resume: true picks the song up where it was left */
  let trk,tr=null;
  function track(n,{v=.3,cut=20000,resume}={}){if(!ac)return false;if(!bank[n]){if(!shelf[n])return false;warm(n);return!!tr}const t=ac.currentTime;
    if(tr?.n!==n){const o=tr,b=bank[n],off=resume&&left[n]||0;if(o){left[o.n]=(o.off+t-o.t)%o.s.buffer.duration;o.g.gain.setTargetAtTime(0,t,.25);o.s.stop(t+1.5)}for(const k in shelf)if(k!==n&&k!==o?.n)delete bank[k];
      const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=cut;g.gain.value=0;s.connect(f).connect(g).connect(trk);s.start(t,off);tr={n,s,f,g,t,off}}
    tr.g.gain.setTargetAtTime(v,t,.2);tr.f.frequency.setTargetAtTime(cut,t,.15);return true}
  /* many songs: an open song takes about 23 MB a minute, so tracks({battle: bytes}) keeps them closed. track opens the one it needs, and the last song goes on until
     it is ready; only that one and the one before stay open. warm(name) opens one ahead, for a load screen: a promise of whether it can play. null takes a song off */
  const shelf={},left={},opening={};
  function tracks(m){for(const n in m){delete bank[n];delete left[n];if(m[n])shelf[n]=new Uint8Array(m[n].slice(0));else delete shelf[n]}}
  function warm(n){if(bank[n])return Promise.resolve(true);if(!ac||!shelf[n])return Promise.resolve(false);return opening[n]??=ac.decodeAudioData(shelf[n].slice().buffer).then(b=>{bank[n]=b;return true},()=>{delete shelf[n];return false}).finally(()=>{delete opening[n]})}
  let song=null,queued=null,moods={},bend=0;
  function wire(c){ac=c;out=ac.createDynamicsCompressor();out.threshold.value=-12;out.ratio.value=8;out.attack.value=.002;out.release.value=.12;end=ac.createGain();end.gain.value=.66;out.connect(end);tail=ac.createGain();tail.connect(ac.destination);master();
    sfx=ac.createGain();sfx.gain.value=SG;sfx.connect(out);mus=ac.createGain();mus.gain.value=MG;trk=ac.createGain();trk.connect(out);low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=9000;mus.connect(low).connect(out);
    fxSend=ac.createGain();musSend=ac.createGain();echo=ac.createDelay(1);fxSend.connect(echo);musSend.connect(echo);echo.delayTime.value=.23;const fb=ac.createGain();fb.gain.value=.38;const wet=ac.createGain();wet.gain.value=.45;echo.connect(fb).connect(echo);echo.connect(wet).connect(low);
    nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const w=ac.createBufferSource();w.buffer=nb;w.loop=true;whirF=ac.createBiquadFilter();whirF.type='bandpass';whirF.Q.value=6;whirG=ac.createGain();whirG.gain.value=0;w.connect(whirF).connect(whirG).connect(sfx);w.start();next=ac.currentTime+.08;decode()}
  function start(){if(!ac){try{wire(new (window.AudioContext||window.webkitAudioContext)())}catch(e){return}setInterval(()=>ac.state==='running'&&until(ac.currentTime+.18),45);
      document.addEventListener('visibilitychange',()=>document.hidden?ac.suspend():ac.resume());
      for(const n of['pointerup','touchend','click','keydown'])document.addEventListener(n,()=>{if(ac.state!=='running')ac.resume()},true);   // any tap wakes sound the phone has paused
      setMode(mode)}ac.resume?.()}
  /* volume and equalizer, in dB: dials({master:{vol,low,mid,high}, sounds:{hit:{vol:-3}}}). sounds are effects or recorded sounds */
  let set={master:{},sounds:{}},into=null,hush=false,bare=false,dry=false;
  const EQ=[['lowshelf',200,'low'],['peaking',1000,'mid'],['highshelf',4000,'high']];
  function through(m,to){if(bare||!m||!(m.vol||m.low||m.mid||m.high))return to;const g=ac.createGain();g.gain.value=10**((m.vol||0)/20);let n=g;for(const[t,f,k]of EQ)if(m[k]){const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.gain.value=m[k];if(t==='peaking')b.Q.value=.9;n.connect(b);n=b}n.connect(to);return g}
  function master(){if(!ac)return;end.disconnect();end.connect(through(set.master,tail))}
  function dials(m={}){set={master:m.master||{},sounds:m.sounds||{}};master()}
  function env(g,t,v,a,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
  function tone({f,to=f,d=.15,v=.2,w='sine',a=.004,at=0,t,cut,bus,send}){if(!ac||hush)return;t=t??ac.currentTime+at;const o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.setValueAtTime(f,t);if(to!==f)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+a+d);env(g,t,v,a,d);
    let n=o;if(cut){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;n.connect(l);n=l}n.connect(g);g.connect(bus||into||sfx);if(send)g.connect(bus===mus?musSend:fxSend);o.start(t);o.stop(t+a+d+.03)}
  function noise({f=1500,to=f,q=1,d=.2,v=.3,a=.003,type='bandpass',at=0,t,bus}){if(!ac||hush)return;t=t??ac.currentTime+at;const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const b=ac.createBiquadFilter(),g=ac.createGain();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to!==f)b.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+a+d);env(g,t,v,a,d);s.connect(b).connect(g).connect(bus||into||sfx);s.start(t,Math.random()*.9);s.stop(t+a+d+.03)}
  const metal=(f,v=.12,d=.35,at=0)=>[[1,1],[2.76,.5],[5.4,.25]].forEach(([k,g])=>tone({f:f*k,v:v*g,d:d/Math.sqrt(k),at}));
  /* recorded sounds: load({name:'data:audio/mpeg;base64,...' or bytes}), or load(a promise of that, like SoundPack.open(...)), then play(name,{v,rate,at,off,d,cut,send}); false if not ready */
  function decode(){const L=Object.entries(raw);raw={};return job=Promise.all([job,...L.map(([n,u])=>{let a=u;if(typeof u==='string'){const b=atob(u.slice(u.indexOf(',')+1));a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i)}return ac.decodeAudioData(a.buffer).then(x=>{bank[n]=x},()=>{}).then(()=>{got++})})])}
  function load(m){if(m.then){all++;const p=m.then(load,e=>console.warn('Recorded sounds are missing.',e)).then(()=>{got++});job=Promise.all([job,p]);return}all+=Object.keys(m).length;Object.assign(raw,m);if(ac)decode()}
  /* for a load screen: ready() is a promise, done once every recorded sound can play (or failed); progress goes 0 to 1 */
  const ready=async()=>{start();let j;do{j=job;await j}while(j!==job)};
  /* randomize({hit:['hit1','hit2',{n:'hit3',v:.8}]}): from then on play('hit') plays one of them, picked every time. v there is loudness next to the others. With {force:true} after the list, never the same one twice in a row. In co-op, give play a pick, 0 to 1, that came from the host.
     An item can also bring its own bytes: {data:bytes, v}. A list of null or nothing goes back to the sound there was */
  const lists={},forced={},last={};let serial=0;
  function randomize(m,{force=false}={}){const files={};for(const n in m){delete last[n];if(!m[n]?.length){delete lists[n];continue}
    lists[n]=m[n].map(x=>{if(!x.data)return x;const id=n+'~'+ ++serial;files[id]=new Uint8Array(x.data.slice(0));return{n:id,v:x.v}});forced[n]=force}if(Object.keys(files).length)load(files)}
  function play(n,{v=.2,rate=1,at=0,off=0,d,a=.004,cut,send,pan,pick}={}){if(hush)return true;const id=n,l0=!bare&&lists[n];if(l0){const c=l0.length,r=pick??Math.random();let i=Math.min(c-1,Math.floor(r*c));if(forced[n]&&c>1&&i===last[n])i=(i+1+Math.floor(r*7919%1*(c-1)))%c;last[n]=i;const x=l0[i];v*=x.v??1;n=x.n??x}const b=bank[n];if(!ac||!b)return false;const t=ac.currentTime+at,L=Math.min(d||9,(b.duration-off)/rate),s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,L-.05));g.gain.linearRampToValueAtTime(0,t+L);let o=s;if(cut){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;s.connect(l);o=l}if(pan&&ac.createStereoPanner){const q=ac.createStereoPanner();q.pan.value=pan;o.connect(q);o=q}o.connect(g);g.connect(through(set.sounds[id],into||sfx));if(send)g.connect(fxSend);s.start(t,off);s.stop(t+L+.02);return true}
  /* named effects: const fx=Juice.effects({hit(){Juice.tone(...)}, grab(kind){...}}). Each one plays as written until randomize({hit:[...]}) gives it
     recordings; then one of them plays in its place, and only the vibration of the written one stays. An effect called with a word first has a name per word: grab('coin') is 'grab-coin'.
     where, for effects with a place in the world: {boom: at => ({v, pan, cut, pick})}, called with the same words as the effect. It gives the recording its distance, side and pick */
  function effects(m,where={}){for(const k in m){const f=m[k];m[k]=(...a)=>{if(hush||bare)return f.apply(m,a);const id=typeof a[0]==='string'?k+'-'+a[0]:k,was=into;
    try{hush=!!lists[id]&&play(id,{v:1,...where[k]?.(...a)});if(ac&&!hush)into=through(set.sounds[id],was||sfx);return f.apply(m,a)}finally{hush=false;into=was}}}return m}
  /* runs f with every sound as written: no recordings in their place, no dials */
  const plain=f=>{bare=true;try{return f()}finally{bare=false}};
  /* what f sounds like, written down instead of played: a promise of an AudioBuffer, before the game's own loudness. To measure a sound */
  function render(f,sec=1){const keep=[ac,out,end,tail,mus,trk,low,sfx,echo,fxSend,musSend,whirG,whirF,nb,next],wait=raw;raw={};const c=new OfflineAudioContext(1,Math.ceil(44100*sec),44100);
    try{wire(c);end.disconnect();sfx.disconnect();sfx.gain.value=1;sfx.connect(c.destination);dry=true;plain(f)}finally{dry=false;[ac,out,end,tail,mus,trk,low,sfx,echo,fxSend,musSend,whirG,whirF,nb,next]=keep;raw=wait}return c.startRendering()}
  /* a running engine: made from tones ({low, high, beat, cut}, in hertz) or from a loop of a recorded sound ({sound, from, to}, in seconds).
     Call set({v, pitch, pan}) every frame, v 0 for silence. It starts by itself once sound is on, and eases every change.
     With a name, randomize({name:[...]}) gives it a recording to loop instead, and dials reach it: usual is the v at which that recording plays at its own loudness.
     With several recordings, it takes another one each time it starts from silence. stop(seconds) ends it */
  /* a recording made to loop without a gap: its end fades into its start */
  function seamless(b){const r=b.sampleRate,d=b.getChannelData(0),A=Math.min(.05,b.duration/10)*r|0,n=d.length-A-Math.min(.08,b.duration/8)*r|0,X=Math.min(.2*r,n/4)|0,o=ac.createBuffer(1,n-X,r),q=o.getChannelData(0);
    for(let i=0;i<n-X;i++)q[i]=d[A+i];for(let i=0;i<X;i++){const k=i/X;q[i]=d[A+i]*Math.sqrt(k)+d[A+n-X+i]*Math.sqrt(1-k)}return o}
  function engine({low=74,high=420,beat=27,cut=1500,sound,from=0,to,name,usual=.2}){let g,p,run,srcs=[],own=null,dial=null,k=1,still=true;
    const begin=s=>{s.start(...(sound&&!own?[0,from]:[]));srcs.push(s)};
    const osc=(type,f,v,out)=>{const o=ac.createOscillator(),l=ac.createGain();o.type=type;o.frequency.value=f;l.gain.value=v;o.connect(l).connect(out);begin(o);run.push([o.frequency,f])};
    const ready=l=>l&&l.every(x=>bank[x.n??x])?l:null;
    const build=()=>{own=!bare&&name?ready(lists[name]):null;if(!ac||!own&&sound&&!bank[sound])return false;dial=set;k=1;g=ac.createGain();g.gain.value=0;p=ac.createStereoPanner?.();const to_=name?through(set.sounds[name],sfx):sfx;p?g.connect(p).connect(to_):g.connect(to_);run=[];
      if(own||sound){let b=bank[sound];if(own){let i=Math.random()*own.length|0;if(forced[name]&&own.length>1&&i===last[name])i=(i+1)%own.length;last[name]=i;const x=own[i];k=(x.v??1)/usual;b=seamless(bank[x.n??x])}
        const s=ac.createBufferSource();s.buffer=b;s.loop=true;if(!own){s.loopStart=from;s.loopEnd=to||b.duration}s.connect(g);begin(s);run.push([s.playbackRate,1])}
      else{const l=ac.createBiquadFilter(),m=ac.createGain();l.type='lowpass';l.frequency.value=cut;l.connect(g);m.gain.value=.7;m.connect(l);osc('sine',beat,.3,m.gain);osc('sawtooth',low,.55,m);osc('triangle',high,.16,m)}return true};
    const stop=(sec=0)=>{if(!g)return;const t=ac.currentTime+sec;g.gain.setTargetAtTime(0,t,.05);for(const s of srcs)s.stop(t+.4);srcs=[];g=null};
    return{stop,set({v=0,pitch=1,pan=0}={}){if(g&&name){const now=bare?null:ready(lists[name]);if(now!==own||dial!==set||now?.length>1&&still&&v>0)stop()}still=!(v>0);if(!g&&!build())return;const t=ac.currentTime;g.gain.setTargetAtTime(v*k,t,.07);p?.pan.setTargetAtTime(pan,t,.07);for(const[q,f]of run)q.setTargetAtTime(f*pitch,t,.09)}}}
  /* music: eighth notes with swing, scheduled a little ahead */
  const tuned=m=>hz(m+bend);                       // music notes; bend is the drunk band, in semitones
  function beat(i,t,L){const S=song,hz=tuned,bar=(i>>3)%S.chords.length,p=i&7,c=[].concat(S.chords[bar]),[root,notes,fifth=7]=S.names[c[p<4?0:c.length-1]],m=S.tune[bar][p],v=now.vol;
    if(p===0||p===4)tone({f:hz(p&&c.length<2?root+fifth-(root>45?12:0):root),d:.24,v:.34*v,w:'triangle',t,bus:mus}),tone({f:hz(root)*2,d:.14,v:.1*v,w:'sawtooth',cut:700,t,bus:mus});
    if((p===2||p===6)&&now.stab>.03)for(const n of notes)tone({f:hz(n),d:.1,v:.05*v*now.stab,w:'sawtooth',cut:2200,t,bus:mus});
    if(m){if(now.lead>.03){tone({f:hz(m),d:L*1.1,v:.1*v*now.lead,w:'square',cut:1900,a:.012,t,bus:mus});tone({f:hz(m)*1.004,d:L,v:.05*v*now.lead,w:'triangle',t,bus:mus})}
      if(now.bell>.03&&p%2===0){tone({f:hz(m),d:.7,v:.13*v*now.bell,t,bus:mus,send:1});tone({f:hz(m)*4,d:.12,v:.03*v*now.bell,t,bus:mus})}}
    if(now.drum>.03){if(p%4===0)tone({f:120,to:45,d:.12,v:.3*v*now.drum,t,bus:mus});if(p%4===2)noise({f:1900,q:.7,d:.09,v:.14*v*now.drum,t,bus:mus});noise({f:8000,type:'highpass',d:p%2?.025:.045,v:.05*v*now.drum,t,bus:mus})}}
  function until(T){if(next<ac.currentTime)next=ac.currentTime+.05;while((song||queued)&&next<T){if(queued&&(!song||step%8===0)){song=queued;queued=null;step=0}for(const k in mix)now[k]+=(mix[k]-now[k])*.22;
    bend=now.wobble*(Math.sin(next*2.1)*.8+Math.sin(next*5.3)*.2);const L=60/now.bpm/2*(1+now.wobble*.12*Math.sin(next*1.7));low.frequency.setTargetAtTime(now.cut,next,.1);if(mode===0&&vol.music)beat(step,next,L);next+=L*(step%2?.84:1.16);step=(step+1)%(song.chords.length*8)}}
  /* adaptable music: a mood is a mix, or a function that makes one from the game's numbers; a new song waits for the next bar */
  function mood(name,x){const m=moods[name];if(!m)return;const{song:s,...rest}=typeof m==='function'?m(x):m;Object.assign(mix,calm,rest);if(s&&s!==(queued||song))queued=s;else if(s===song)queued=null}
  function levels(){if(!ac)return;const s=mode===2?0:vol.sfx**2,m=mode?0:vol.music**2;     // squared, so a slider feels even
    sfx.gain.value=SG*s;fxSend.gain.value=s;mus.gain.setTargetAtTime(MG*m,ac.currentTime,.04);trk.gain.setTargetAtTime(m,ac.currentTime,.04);musSend.gain.setTargetAtTime(m,ac.currentTime,.04)}
  function setMode(m){mode=m;levels()}
  function volume(k,x){if(x!==undefined){vol[k]=Math.min(1,Math.max(0,+x||0));levels()}return vol[k]}
  return{start,load,randomize,picked:n=>last[n],effects,plain,render,dials,ready,engine,track,tracks,warm,get context(){return ac},get last(){return tail},get progress(){return all?got/all:1},play,tone,noise,metal,hz,mix,volume,setMode,get mode(){return mode},get running(){return!!ac&&ac.state==='running'},set song(s){song=s;queued=null},get song(){return queued||song},set moods(m){moods=m},mood,
    whir(x){if(!ac)return;whirG.gain.setTargetAtTime(x*.09,ac.currentTime,.05);whirF.frequency.setTargetAtTime(260+x*620,ac.currentTime,.05)},
    buzz(p){if(!dry&&mode!==2&&vol.sfx)try{navigator.vibrate?.(p)}catch(e){}},_test(c){const m=raw;raw={};wire(c);raw=m;return decode().then(()=>until)}}
})();
