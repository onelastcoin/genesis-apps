/* Loading bar: follows the download of the page, then whatever else the game waits for. No libraries. (Cartridge part, parts/loading-bar)
   const bar = LoadingBar(element, {least}): see README.md. The rule it follows is GameOrigin 2-standards/load-screen.schema.md. */
function LoadingBar(el,o={}){
  const from=performance.now(),least=(o.least??2.5)*1000,ease=250,also=[];   // ease: how long the fill takes to slide to a new width
  let page=0,over=false,most=0;
  if(!document.getElementById('lb-css')){const s=document.createElement('style');s.id='lb-css';s.textContent=`
.lb{box-sizing:border-box;width:100%;height:var(--lb-height,16px);padding:var(--lb-pad,4px);border-radius:var(--lb-round,3px);background:var(--lb-back,#12304a)}
.lb i{display:block;width:0;height:100%;border-radius:inherit;background:var(--lb-fill,#ffd23f);transition:width ${ease}ms linear}`;document.head.append(s)}
  const fill=document.createElement('i');el.classList.add('lb');el.append(fill);
  el.setAttribute('role','progressbar');el.setAttribute('aria-valuemin',0);el.setAttribute('aria-valuemax',100);el.setAttribute('aria-label',o.label||'Loading');
  /* a page sent in one piece says nothing while it arrives: once the browser has it all, the download is over */
  const down=()=>document.readyState=='loading'?page:1;
  const share=o.page??.9;
  const rest=()=>also.length?also.reduce((a,f)=>a+Math.min(1,f()||0),0)/also.length:1;
  const real=()=>over?1:down()<1?down()*share:share+(1-share)*rest();
  function draw(){const t=least>ease?(performance.now()-from)/(least-ease):1;most=Math.max(most,Math.min(real(),t,1));fill.style.width=most*100+'%';el.setAttribute('aria-valuenow',Math.round(most*100))}
  const timer=setInterval(draw,50);
  return{
    at(p){page=Math.max(page,p)},                    // this much of the page has arrived, 0 to 1: written by pieces.py
    also(f){also.push(f)},                           // something else to wait for: a function that says how much is ready, 0 to 1
    async done(){over=true;draw();await new Promise(r=>setTimeout(r,Math.max(ease+30,least-(performance.now()-from))));clearInterval(timer)},   // everything is ready: resolves once the bar is seen full
    get now(){return most}};
}
