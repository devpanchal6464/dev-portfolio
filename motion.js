// Scene-space animation. All rung coordinates were surveyed from the painting.
// Positions are in the 1024 × 1536 source painting, not the browser viewport.
window.PaintMotion=(()=>{
const mix=(a,b,t)=>a+(b-a)*t, lerp=mix, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const rungTable=[
  [325,388,465],[332,394,503],[341,405,556],[350,414,611],
  [359,424,666],[368,433,722],[378,443,778],[387,453,836],
  [397,464,893],[407,475,950],[416,484,1008],[426,495,1065],
  [436,505,1122],[445,516,1174]
];
const pos=(i,side,hand=false)=>{
  i=clamp(i,0,rungTable.length-1);if(i===0&&hand)side=side<.5?0:1;const a=rungTable[Math.floor(i)],b=rungTable[Math.ceil(i)],f=i%1;
  return {x:lerp(lerp(a[0],a[1],side),lerp(b[0],b[1],side),f),y:lerp(a[2],b[2],f)+(hand?1:-1)};
};
const mixP=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)});
const moveP=(a,b,t,hand)=>{const q=smooth(t),p=mixP(a,b,q);p.x-=Math.sin(Math.PI*q)*(hand?8:13);p.y-=Math.sin(Math.PI*q)*(hand?3:7);return p};
const avg=(a,b)=>mixP(a,b,.5);
function limbPose(q){
 const progress=clamp(q)*9,s=Math.min(8,Math.floor(progress)),f=progress-s;
 const n=s+2,leading=s%2===0?0:1,other=1-leading;
 const feet=[],hands=[],footSide=[.35,.76],handSide=[.34,.54];
 feet[leading]=pos(n,footSide[leading]);feet[other]=pos(n+1,footSide[other]);
 hands[leading]=pos(n-2,handSide[leading],true);hands[other]=pos(n-1,handSide[other],true);
 // Three-point contact. The high hand releases and moves first, then the
 // elevated foot drops past the supported one; next stroke alternates sides.
 const handPhase=clamp(f/.48),footPhase=clamp((f-.36)/.64);
 hands[leading]=moveP(hands[leading],pos(n,handSide[leading],true),handPhase,true);
 feet[leading]=moveP(feet[leading],pos(n+2,footSide[leading]),footPhase,false);
 const floor=avg(feet[0],feet[1]),grip=avg(hands[0],hands[1]);
 const bodyY=mix(pos(n+.5,.5).y,pos(n+1.5,.5).y,smooth(f));
 const hip={x:floor.x+34+Math.sin(f*Math.PI)*3,y:bodyY-72+5*Math.sin(f*Math.PI)};
 const shoulder={x:hip.x-17,y:hip.y-50};
 return {feet,hands,hip,shoulder,ground:floor,climbing:true,index:s,phase:f};
}
function knee(a,b,len1,len2,side){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy)),u={x:dx/d,y:dy/d};
  const cos=clamp((len1*len1+d*d-len2*len2)/(2*len1*d),-1,1);
  const h=Math.sqrt(Math.max(0,1-cos*cos))*len1;
  return {x:a.x+u.x*len1*cos-u.y*h*side,y:a.y+u.y*len1*cos+u.x*h*side};
}
const walkImg=new Image();walkImg.src='assets/actor/pigment-walk.webp';
// Source atlas: explicit shoe contact positions (rather than bounding-box bottoms).
const cells=[
 {r:[0,0,443,443],anchor:[222,434]},
 {r:[443,0,443,443],anchor:[659,434]},
 {r:[886,0,443,443],anchor:[1178,430]},
 {r:[1329,0,445,443],anchor:[1578,433]},
 {r:[0,443,443,444],anchor:[190,875]},
 {r:[443,443,443,444],anchor:[736,870]},
 {r:[886,443,443,444],anchor:[1065,874]},
 {r:[1329,443,445,444],anchor:[1637,871]}
];
const canvas=document.createElement('canvas');canvas.width=640;canvas.height=570;canvas.className='motion-canvas';
const ink=document.createElement('canvas');ink.width=canvas.width;ink.height=canvas.height;const ctx=ink.getContext('2d'),out=canvas.getContext('2d');const S=2;
function begin(center){ctx.setTransform(S,0,0,S,0,0);ctx.clearRect(0,0,320,285);ctx.translate(160-center.x,245-center.y);ctx.imageSmoothingQuality='high';}
function finish(mode){
 out.setTransform(1,0,0,1,0,0);out.clearRect(0,0,canvas.width,canvas.height);
 if(mode==='climb'){out.save();out.shadowColor='rgba(55,33,17,.45)';out.shadowBlur=10;out.shadowOffsetX=23;out.shadowOffsetY=14;out.drawImage(ink,0,0);out.restore();}
 else out.drawImage(ink,0,0);
}
function set(canvasParent,center){canvasParent.style.width='320px';canvasParent.style.height='285px';canvasParent.style.transform='translate3d('+(center.x-160)+'px,'+(center.y-245)+'px,0)';}
function drawCell(index,anchor,flip=1,breath=1){
 if(!walkImg.complete||!walkImg.naturalWidth)return;
 const {r,anchor:a}=cells[index],scale=.405;
 ctx.save();ctx.translate(anchor.x,anchor.y);ctx.scale(flip*scale,scale*breath);ctx.drawImage(walkImg,...r,r[0]-a[0],r[1]-a[1],r[2],r[3]);ctx.restore();
}
// Keep the supporting shoe in the same world-space location throughout each step.
function walkAt(q,from,to,dir,idle,now){
 const sign=to.x>from.x?1:-1,flip=dir>0?sign:-sign;
 const length=Math.abs(to.x-from.x),n=Math.max(1,Math.round(length/37)),stride=length/n;
 const progress=clamp(dir>0?q:1-q)*n,i=Math.min(n-1,Math.floor(progress)),phase=progress-i;
 const origin=dir>0?from:to,finish=dir>0?to:from;
 const center=P2(mix(origin.x,finish.x,clamp(progress/n)),mix(origin.y,finish.y,clamp(progress/n)));
 function terrain(x){return mix(from.y,to.y,clamp((x-from.x)/(to.x-from.x)));}
 const stepX=origin.x+flip*(i+.5)*stride;
 const sx=stepX+flip*mix(-stride,stride,smooth(phase));
 const ramp=Math.min(1,progress/.4,(n-progress)/.4);
 const stance=P2(mix(center.x-flip*5,stepX,ramp),terrain(mix(center.x-flip*5,stepX,ramp)));
 const swing=P2(mix(center.x+flip*5,sx,ramp),terrain(mix(center.x+flip*5,sx,ramp))-Math.sin(phase*Math.PI)*12*ramp);
 const idx=phase<.18?(i%2?5:2):phase<.46?(i%2?6:3):phase<.76?4:(i%2?7:2);
 return {center,stance,swing,phase,idx,flip,stop:q<.013||q>.987||idle};
}
// Fixed tread contact coordinates for the lower stone staircase. The
// supporting foot stays on its tread while the other is lifted to the next.
function stairsAt(q,points,dir){
 const path=dir>0?points:points.slice().reverse(),n=path.length-1;
 const progress=(dir>0?q:1-q)*n,i=Math.min(n-1,Math.floor(progress)),phase=progress-i;
 const a=path[i],b=path[i+1],prev=path[Math.max(0,i-1)],flip=b.x>a.x?1:-1;
 const step=smooth(phase),center=mixP(a,b,step);
 const stance=a,swing=mixP(prev,b,step);
 swing.y-=Math.sin(phase*Math.PI)*10;
 const idx=phase<.18?(i%2?5:2):phase<.46?(i%2?6:3):phase<.76?4:(i%2?7:2);
 return {center,stance,swing,phase,idx,flip,stop:q<.01||q>.99};
}
const P2=(x,y)=>({x,y});
function contactShadow(x,y,w,h,alpha=.19){ctx.save();ctx.fillStyle='rgba(72,47,28,'+alpha+')';ctx.beginPath();ctx.ellipse(x,y,w,h,-.05,0,Math.PI*2);ctx.fill();ctx.restore();}
let lastDraw='';
function drawWalk(parent,pose,now){
 set(parent,pose.center);const key='w'+[pose.center.x,pose.center.y,pose.phase*100,pose.idx,pose.flip].map(x=>Math.round(x*2)).join(',');
 if(key===lastDraw)return;begin(pose.center);
 contactShadow(pose.center.x+16,pose.center.y+2,31,4.4,.30);
 const sceneId=parent.parentElement?.id;
 if(window.PaintedCels?.walkDraw(ctx,{...pose,paintScale:sceneId==='camera'?1.12:sceneId==='achievementCamera'?1.30:1},contactShadow)!==false){finish('ground');lastDraw=key;}
}
function drawClimb(parent,pose){
 const center=pose.ground;set(parent,center);const key='c'+pose.index+':'+Math.round(pose.phase*120);
 if(key===lastDraw)return;begin(center);if(window.LadderRig?.draw(ctx,pose,contactShadow)!==false){finish('climb');lastDraw=key;}
}
function drawMount(parent,pose){
 const center=pose.center;set(parent,center);const key='m'+pose.side+Math.round(pose.q*80);
 if(key===lastDraw)return;begin(center);contactShadow(center.x+7,center.y+1,20,3.2,.25);if(window.PaintedCels?.mountDraw(ctx,pose,contactShadow)!==false){finish('ground');lastDraw=key;}
}
// Four physically lowered painted cels, all anchored to the same mat.
// No scale changes between poses; only the posture changes.
const sitImage=new Image();sitImage.src='assets/actor/sit-atlas.webp';
const sitFrames=[
 {r:[0,0,540,724],a:[280,703]},
 {r:[540,0,540,724],a:[745,703]},
 {r:[1080,0,540,724],a:[1324,703]},
 {r:[1620,0,552,724],a:[1837,703]}
];
function drawSit(parent,center,q){
 const index=Math.min(3,Math.floor(clamp(q)*3.99)),f=sitFrames[index];
 if(!sitImage.complete||!sitImage.naturalWidth){drawWalk(parent,walkAt(1,{x:center.x-1,y:center.y},center,1,true,0),0);return;}
 set(parent,center);const key='sit'+index+':'+center.x+':'+center.y;if(key===lastDraw)return;
 begin(center);contactShadow(center.x,center.y+2,index<2?22:38,4,.30);
 ctx.save();ctx.translate(center.x,center.y);ctx.scale(.254,.254);
 ctx.drawImage(sitImage,...f.r,f.r[0]-f.a[0],f.r[1]-f.a[1],f.r[2],f.r[3]);ctx.restore();
 finish('ground');lastDraw=key;
}
return {canvas,drawSit,limbPose:q=>window.LadderRig.pose(q),drawClimb,drawMount,drawWalk,walkAt,stairsAt};
})();
