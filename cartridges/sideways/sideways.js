/* Sideways: keeps a sideways game sideways. No libraries. (Cartridge part, parts/sideways)
   When the page is upright (rotation locked), the stage is turned a quarter, so the player just holds the phone sideways.
   const view = Sideways(stage, fit): fit(view) runs now and whenever the screen changes;
   view.w, view.h = size of the stage; view.upright; view.point(event) = where a touch is on the stage. */
function Sideways(stage,fit){
  const view={w:0,h:0,upright:false,
    point:e=>view.upright?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY}};
  Object.assign(stage.style,{position:'fixed',left:0,top:0,transformOrigin:'0 0',overflow:'hidden'});
  function turn(){view.upright=innerHeight>innerWidth;view.w=Math.max(innerWidth,innerHeight);view.h=Math.min(innerWidth,innerHeight);
    stage.style.width=view.w+'px';stage.style.height=view.h+'px';stage.style.transform=view.upright?`translate(${innerWidth}px,0) rotate(90deg)`:'none';fit?.(view)}
  addEventListener('resize',turn);turn();return view}
