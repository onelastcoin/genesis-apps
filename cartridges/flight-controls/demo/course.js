/* The demo's own part: flight school, then a timed course. Flying, camera, joysticks, sound and yard are FlyZ's files, untouched.
   School teaches one gesture at a time, and only moves on when the player has done it. */
const COURSE=(()=>{
  const RAD=11,GOLD_='#ffd23c',BLUE='#35b6ff',ACES=['up','down','left','right'],ARROW={up:'↑',down:'↓',left:'←',right:'→'};
  /* the course: rings in order, and a note for the hairpin */
  const ROUTE=[[0,62,105],[28,50,30],[92,60,-40],[135,84,-105],[216,96,-160],[165,74,-222],[70,66,-240],[-20,80,-225],[-98,62,-196],[-150,58,-122],[-222,56,-40],[-238,82,55],[-190,98,112],[-122,74,168],[-58,58,150],[30,56,178],[120,66,122],[222,74,70],[120,96,40],[20,66,10]],HAIRPIN=17;
  const gold=new THREE.MeshLambertMaterial({color:GOLD_,emissive:'#b06a00',emissiveIntensity:.75}),blue=new THREE.MeshLambertMaterial({color:BLUE,emissive:'#0a62b8',emissiveIntensity:.8}),later=new THREE.MeshLambertMaterial({color:'#fff4dc',transparent:true,opacity:.42,depthWrite:false}),geo=new THREE.TorusGeometry(RAD,.85,8,36);
  let part='',rings=[],count=0,total=0,need='',clean=0,wait=0,then=null,behind=0,missed=0,fastT=0,told=0,lap=1e9,best=+keep.get('best')||0;const was=V();
  const goal=$('goal'),pips=$('goalP');

  /* rings */
  function ring(p,n){const o=new THREE.Mesh(geo,later);o.position.copy(p);o.quaternion.setFromUnitVectors(V(0,0,1),n);scene.add(o);return{o,p:p.clone(),n:n.clone().normalize()}}
  const drop=()=>{for(const r of rings)scene.remove(r.o);rings=[]};
  const open=(p,r=RAD+7)=>!solids.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<s.r+r&&p.y-RAD<s.top+5);
  /* a line of rings in front of the player, turning a little from one to the next, inside the yard and clear of the big things */
  function lay(n,gap,bend){drop();let at=P.pos.clone(),f=F(P.q).setY(0).normalize(),yaw=Math.atan2(-f.x,-f.z);
    for(let i=0;i<n;i++){let p=null,a=yaw;for(let k=0;k<40&&!p;k++){a=yaw+(i?bend*(i%2?1:-1)*(1-k%5*.2):0)+(k?(k%2?1:-1)*.16*Math.ceil(k/2):0);const q=V(-Math.sin(a),0,-Math.cos(a)).multiplyScalar(i?gap:gap*.85).add(at);q.y=clamp(at.y+(i%3-1)*10,46,92);const far=v=>Math.max(Math.abs(v.x),Math.abs(v.z));if((far(q)<R-95||far(q)<far(at)-30)&&open(q))p=q}
      if(!p){p=V(-at.x,0,-at.z).setLength(gap).add(at);p.y=100}
      rings.push(ring(p,V().subVectors(p,at)));at=p;yaw=a}paint();behind=missed=0}
  function paint(){rings.forEach((r,i)=>r.o.material=i?later:need=='fast'?blue:gold)}
  function passed(){const r=rings.shift(),fast=need=='fast';scene.remove(r.o);count++;puffs.blast(r.p,22,20,.8,.7,fast?[BLUE,'#d8f3ff']:[GOLD_,'#fff4dc'],0,.4);const m=[72,74,76,79,81,84][Math.min(5,count%6)];Juice.tone({f:Juice.hz(m),d:.22,v:.15,w:'triangle'});Juice.tone({f:Juice.hz(m+7),d:.3,v:.1,w:'triangle',at:.07});Juice.buzz([18]);P.energy=Math.min(1,P.energy+({course:.3,fast:1}[part]||0));paint();dots()}

  /* what to do now, in the corner of the screen */
  const line=(k,v={})=>T(k+(document.documentElement.classList.contains('desk')?'.desk':'')).replace('{side}',T(lefty?'demo.right':'demo.left')).replace('{steer}',T(lefty?'demo.left':'demo.right')).replace('{arrow}',v.arrow||'');
  const pull=()=>{const d=ACES[count];return ARROW[fly.invert&&(d=='up'||d=='down')?{up:'down',down:'up'}[d]:d]};
  function dots(){if(part=='course')return;pips.innerHTML=Array.from({length:total},(_,i)=>`<i class="${i<count?'on':''}"></i>`).join('')}
  function words_(){if(!part)return;const S={steer:['demo.steer'],fast:['demo.fast'],roll:['demo.roll'],aces:['demo.ace.'+ACES[Math.min(3,count)],{arrow:pull()}],course:['demo.course']}[part];
    $('goalA').textContent=T('demo.'+part+'.name');$('goalB').textContent=part=='course'?'':part=='aces'?T(S[0])+' '+line('demo.pull',S[1]):line(S[0])}
  function go(p){part=p;count=0;told=G.clock;need='';({steer(){total=5;lay(5,88,.5)},fast(){total=3;need='fast';P.energy=1;lay(3,130,.12)},roll(){total=2;drop();P.energy=1},aces(){total=4;drop();P.energy=1},course(){total=ROUTE.length;drop();rings=ROUTE.map((a,i)=>{const p=V(...a),b=V(...(ROUTE[i+1]||a)),c=V(...(ROUTE[i-1]||[0,62,190]));return ring(p,i==HAIRPIN?V().subVectors(p,c):V().subVectors(b,c))});paint()}})[p]();
    words_();dots();goal.classList.remove('pop');void goal.offsetWidth;goal.classList.add('pop');$('wing').classList.toggle('show',p=='fast'||p=='roll'||p=='aces')}
  const NEXT={steer:'fast',fast:'roll',roll:'aces'};
  function done(){if(then)return;$('wing').classList.remove('show');sfx.clean();if(part=='course')return finish();UI.banner('demo.well');cue.banT=1.3;wait=1.5;then=NEXT[part]?()=>go(NEXT[part]):finish}
  function finish(){lap=G.time;const c=part=='course';if(c&&(!best||lap<best)){best=lap;keep.set('best',best.toFixed(2))}G.mode='won';setTimeout(()=>{if(G.mode=='won')UI.end(true)},c?1100:300)}
  const clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');

  UI.end=won=>{const c=part=='course';G.lastWon=won;$('eA').textContent=T(c?'demo.done':'demo.ready');$('eB').textContent=T(c?(lap<=best?'demo.best':'demo.again'):'demo.readyB');
    $('eS').innerHTML=(c?[['demo.time',clock(lap)],['demo.record',clock(best)],['demo.clean',clean]]:[['demo.clean',clean+'/4']]).map(([k,v])=>`<div><b>${v}</b><span>${T(k)}</span></div>`).join('');$('eS').classList.toggle('one',!c);
    $('again').textContent=T(c?'demo.once':'demo.toCourse');$('again').onclick=()=>{sfx.tap();show_(null);begin(1)};show_('end')};
  for(const[id,w]of[['go',0],['race',1]])$(id).onclick=()=>{Juice.start();sfx.tap();show_(null);begin(w)};
  new MutationObserver(words_).observe(document.documentElement,{attributes:true,attributeFilter:['class']});

  return{
    get part(){return part},get rings(){return rings},get count(){return count},words:words_,
    begin(w){then=null;wait=0;clean=0;G.time=0;G.wave=0;was.copy(P.pos);UI.banner(w?'demo.course.name':'demo.school');cue.banT=1.8;go(w?'course':'steer')},
    leave(){drop();part='';then=null;$('wing').classList.remove('show')},
    step(dt){if(then){if((wait-=dt)<=0){const f=then;then=null;f()}was.copy(P.pos);return}
      if(part=='course'){pips.textContent=clock(G.time)+'  ·  '+T('demo.ring')+' '+Math.min(total,count+1)+'/'+total}
      fastT=P.burst?.45:fastT-dt;const r=rings[0];if(r){r.o.scale.setScalar(1+Math.sin(G.clock*5)*.035);const a=V().subVectors(was,r.p).dot(r.n),b=V().subVectors(P.pos,r.p).dot(r.n);
        if(a*b<=0&&a!=b){missed=1.1;const hit=V().lerpVectors(was,P.pos,a/(a-b));if(hit.distanceTo(r.p)<RAD+1.2){if(need=='fast'&&fastT<=0){if(G.clock-told>1.5){told=G.clock;UI.toast('demo.faster');sfx.empty()}}else{missed=0;passed();if(!rings.length)done();else if(part=='course'&&count==HAIRPIN+1)UI.toast('demo.back')}}}
        /* school: rings that were missed or left behind come back in front */
        if(rings.length&&part!='course'){const to=V().subVectors(rings[0].p,P.pos),d=to.length();behind=to.dot(F(P.q))<0&&d>16?behind+dt:0;if((behind>1.4||missed>0&&(missed-=dt)<=0)&&!P.ace){lay(total-count,part=='fast'?130:88,part=='fast'?.12:.5);if(part=='fast')P.energy=1}}}
      was.copy(P.pos)},
    roll(){if(part!='roll'||then)return;count++;dots();if(count>=total)done()},
    ace(dir,ok){if(ok)clean++;if(part!='aces'||then||dir!=ACES[count])return;count++;P.energy=1;dots();if(count>=total)done();else words_()},
    /* an arrow to a ring that is off the screen, and a halo on the steering joystick until it has been used */
    draw(k){const r=rings[0];if(r){const s=screen(r.p);if(!s.on){let dx=s.x-W/2,dy=s.y-H/2;if(s.back){dx=-dx;dy=-dy}const a=Math.atan2(dy,dx),x=W/2+Math.cos(a)*Math.min(W*.4,H*.6),y=H/2+Math.sin(a)*Math.min(H*.3,W*.6),w=19*k;c2.save();c2.translate(x,y);c2.rotate(a);c2.beginPath();c2.moveTo(w,0);c2.lineTo(-w*.7,-w*.85);c2.lineTo(-w*.3,0);c2.lineTo(-w*.7,w*.85);c2.closePath();c2.lineWidth=5;c2.strokeStyle=DARK;c2.stroke();c2.fillStyle=need=='fast'?BLUE:GOLD_;c2.fill();c2.restore()}}
      if(part=='steer'&&!count&&!document.documentElement.classList.contains('desk')){const j=fly.home(),t=G.clock*1.1%1;c2.globalAlpha=1-t;c2.lineWidth=5;c2.strokeStyle=GOLD_;c2.beginPath();c2.arc(j.x,j.y,j.r*(1+t*.45),0,7);c2.stroke();c2.globalAlpha=1}}}})();
