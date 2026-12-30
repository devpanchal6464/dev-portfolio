// Scroll-scrubbed whole-body painted animation. The sole that carries the
// weight stays at one world coordinate until the next shoe lands.
window.CellarMotion=(()=>{
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),mix=(a,b,t)=>a+(b-a)*t;
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 const P=(x,y)=>({x,y}),mp=(a,b,t)=>P(mix(a.x,b.x,t),mix(a.y,b.y,t));
 const canvas=document.createElement('canvas');canvas.width=800;canvas.height=760;canvas.className='cellar-canvas';
 const ctx=canvas.getContext('2d');
 let lastKey='',lastLamp=null;
 const stairs=[P(365,268),P(365,293),P(365,322),P(367,353),P(368,387),P(370,424),P(372,464),P(374,508),P(375,558),P(375,570)];
 function descent(q){
   q=clamp(q);const n=stairs.length-1,progress=q*n,i=Math.min(n-1,Math.floor(progress)),u=progress-i;
   const scale=mix(.405,.59,smooth(q)),spread=26*scale;
   const stanceIndex=i%2,other=1-stanceIndex;
   const a=stairs[i],prev=stairs[Math.max(0,i-1)],b=stairs[i+1];
   const offset=j=>(j===0?-spread:spread);
   const support=P(a.x+offset(stanceIndex),a.y);
   const step=smooth(clamp((u-.08)/.76)),lift=Math.sin(Math.PI*step)*8*scale/.59;
   const swing=P(mix(prev.x,b.x,step)+offset(other),mix(prev.y,b.y,step)-lift);
   const feet=[];feet[stanceIndex]=support;feet[other]=swing;
   // Torso follows the gradual transfer of load, not an abrupt vertical slide.
   const mid=mp(support,swing,.5),center=P(mid.x,mix(a.y,b.y,smooth(u))*.55+mid.y*.45);
   if(q>=.999){return {kind:'front',index:0,center:stairs.at(-1),flip:1,scale:.59,idle:true,feet:[P(360,570),P(390,570)],stanceIndex:0}}
   const index=u<.20?0:u<.63?(stanceIndex===0?2:1):(stanceIndex===0?5:4);
   return {kind:'front',index,center,flip:1,scale,feet,stanceIndex,bob:Math.cos(Math.PI*2*u)*1.2};
 }
 function walk(q,from,to,dir=1,forceIdle=false,idleFacing=null){
   q=clamp(q);const length=Math.abs(to.x-from.x),sign=to.x>=from.x?1:-1,flip=idleFacing??(sign*dir);
   const center=mp(from,to,q),n=Math.max(1,Math.round(length/48));
   if(forceIdle||length<2||q<.003||q>.997)return {kind:'walk',index:0,center,flip,scale:.59,idle:true,feet:[P(center.x-18,center.y),P(center.x+18,center.y)],stanceIndex:0};
   const g=(dir>0?q:1-q)*n,i=Math.min(n-1,Math.floor(g)),u=g-i;
   const origin=dir>0?from:to,finish=dir>0?to:from,d=(finish.x-origin.x)/n;
   const floor=x=>mix(from.y,to.y,clamp((x-from.x)/(to.x-from.x)));
   const anchor=origin.x+(i+.5)*d;const ramp=Math.min(1,g/.55,(n-g)/.55);
   const planted=mix(center.x-flip*12,anchor,ramp);
   // Swing advances from the preceding footprint to the next. It plants
   // before the next transfer, making the step reversible under scrolling.
   const swingX=mix(center.x+flip*12,anchor+d*mix(-1,1,smooth(u)),ramp);
   const stance=P(planted,floor(planted)),swing=P(swingX,floor(swingX)-Math.sin(Math.PI*u)*15*ramp);
   const index=u<.18?(i%2?5:2):u<.43?(i%2?6:3):u<.72?(i%2?3:6):(i%2?7:1);
   // Choose which source sole is the planted one; the raised toe in the
   // passing poses must never become the support.
   let stanceIndex;
   if([3,6].includes(index))stanceIndex=index===3?1:0;
   else if(index===4)stanceIndex=0;
   else stanceIndex=(swing.x-stance.x)*flip>0?0:1;
   const feet=[];feet[stanceIndex]=stance;feet[1-stanceIndex]=swing;
   return {kind:'walk',index,center,flip,scale:.59,feet,stanceIndex,bob:-2.2*Math.sin(Math.PI*u)};
 }
 function turn(q,dir){
   return {kind:'front',index:q<.55?6:7,center:stairs.at(-1),flip:1,scale:.59,idle:true,feet:[P(360,570),P(390,570)],stanceIndex:0};
 }
 function draw(node,pose){
   if(canvas.parentElement!==node){node.replaceChildren(canvas);node.style.backgroundImage='none'}
   node.style.left=(pose.center.x-200)+'px';node.style.top=(pose.center.y-330)+'px';node.style.transform='none';node.style.opacity=1;
   const key=[pose.kind,pose.index,pose.flip,pose.scale.toFixed(4),pose.idle,...pose.feet.flatMap(f=>[f.x.toFixed(2),f.y.toFixed(2)]),pose.center.x.toFixed(2),pose.center.y.toFixed(2)].join('/');
   if(key===lastKey&&lastLamp)return lastLamp;
   ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,400,380);ctx.translate(200-pose.center.x,330-pose.center.y);ctx.imageSmoothingQuality='high';
   const lamp=PaintedCels.cellarDraw(ctx,pose);
   if(lamp){lastKey=key;lastLamp=lamp}
   return lamp||P(pose.center.x+pose.flip*46,pose.center.y-112);
 }
 return {descent,walk,turn,draw,landing:stairs.at(-1)};
})();
