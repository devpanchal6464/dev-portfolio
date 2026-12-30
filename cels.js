// Full painted cels. The mesh moves the *continuous drawing* instead of
// rotating separate limbs. Key contact points are hard constraints in world
// coordinates; the surrounding paint moves smoothly with them.
window.PaintedCels=(()=>{
const P=(x,y)=>({x,y}),mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const avg=(a,b)=>P((a.x+b.x)/2,(a.y+b.y)/2),mp=(a,b,t)=>P(mix(a.x,b.x,t),mix(a.y,b.y,t));
const atlases={climb:new Image(),mount:new Image(),walk:new Image()};
atlases.climb.src='assets/actor/climb-cels.webp';atlases.mount.src='assets/actor/mount-atlas.webp';atlases.walk.src='assets/actor/pigment-walk.webp';
// Surveyed finger curls, shoe soles, pelvis, shoulder and head, in source atlas pixels.
const climb=[
 [[173,29],[173,86],[245,358],[329,498],[346,250],[308,114],[330,53]],
 [[651,31],[651,252],[732,359],[807,499],[841,258],[768,145],[758,83]],
 [[1167,67],[1168,158],[1227,351],[1276,437],[1338,254],[1283,151],[1267,65]],
 [[172,542],[155,677],[244,1007],[324,919],[352,746],[293,644],[281,566]],
 [[661,581],[619,748],[650,957],[843,904],[854,735],[760,661],[749,593]],
 [[1179,559],[1176,638],[1210,809],[1340,1009],[1315,746],[1260,624],[1262,553]]
];
const mount=[
 [[258,265],[315,247],[218,448],[267,440],[202,245],[274,111],[360,55]],
 [[616,268],[662,235],[778,448],[834,444],[848,313],[764,188],[732,123]],
 [[1108,179],[1161,159],[1220,382],[1307,458],[1339,233],[1253,129],[1187,83]],
 [[176,538],[173,618],[231,844],[295,996],[330,744],[286,625],[287,531]],
 [[658,593],[859,745],[689,939],[785,988],[738,735],[786,610],[834,545]],
 [[1165,755],[1360,744],[1177,997],[1362,982],[1262,745],[1260,617],[1268,534]]
];
const walk=[
 [[190,435],[255,435],[223,233],[222,110],[231,45]],
 [[653,435],[675,435],[659,235],[657,109],[668,48]],
 [[1026,431],[1171,430],[1090,232],[1091,112],[1109,52]],
 [[1460,414],[1579,433],[1552,230],[1550,115],[1564,52]],
 [[193,876],[247,839],[223,672],[215,554],[234,495]],
 [[551,866],[733,872],[662,674],[658,562],[673,493]],
 [[1063,876],[1104,838],[1100,675],[1098,552],[1107,493]],
 [[1433,871],[1635,869],[1533,675],[1526,553],[1540,494]]
];
const frames={};
function frame(kind,i){
 const tag=kind+i;if(frames[tag])return frames[tag];const img=atlases[kind];if(!img.complete||!img.naturalWidth)return null;
 const cols=kind==='walk'?4:3,rows=2,cw=img.naturalWidth/cols,ch=img.naturalHeight/rows;
 const x=Math.floor((i%cols)*cw),row=Math.floor(i/cols),y=kind==='mount'?(row?480:0):Math.floor(row*ch),w=Math.floor((i%cols+1)*cw)-x,h=kind==='mount'?(row?img.naturalHeight-480:480):Math.floor((row+1)*ch)-y;
 const tile=document.createElement('canvas');tile.width=w;tile.height=h;tile.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);
 const anchors=({climb,mount,walk}[kind][i]).map(a=>P(a[0]-x,a[1]-y));
 const pts=anchors.map(p=>({...p})); // Extra controls spread displacement through the painted fabric.
 for(let gy=0;gy<=6;gy++)for(let gx=0;gx<=4;gx++){const p=P(gx*w/4,gy*h/6);if(pts.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>10))pts.push(p);}
 const triangles=triangulate(pts,w,h);
 const weights=pts.map((p,i)=>i<anchors.length?null:anchors.map(a=>1/Math.pow(18+Math.hypot(p.x-a.x,p.y-a.y),2.6)));
 return frames[tag]={tile,anchors,pts,triangles,weights,w,h};
}
function triangulate(vertices,w,h){
 const points=vertices.concat([P(-w*4,-h*4),P(w*5,-h*4),P(w/2,h*6)]),n=vertices.length;
 let tris=[[n,n+1,n+2]];
 function inside(p,t){const [a,b,c]=t.map(i=>points[i]);const ax=a.x-p.x,ay=a.y-p.y,bx=b.x-p.x,by=b.y-p.y,cx=c.x-p.x,cy=c.y-p.y;const d=(ax*ax+ay*ay)*(bx*cy-cx*by)-(bx*bx+by*by)*(ax*cy-cx*ay)+(cx*cx+cy*cy)*(ax*by-bx*ay);const o=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);return o>0?d>1e-6:d< -1e-6;}
 for(let i=0;i<n;i++){const bad=tris.filter(t=>inside(points[i],t)),edges=new Map();for(const t of bad){for(let k=0;k<3;k++){let a=t[k],b=t[(k+1)%3];let key=[Math.min(a,b),Math.max(a,b)].join(':');if(edges.has(key))edges.delete(key);else edges.set(key,[a,b]);}}tris=tris.filter(t=>!bad.includes(t));for(const e of edges.values())tris.push([e[0],e[1],i]);}
 return tris.filter(t=>t.every(i=>i<n));
}
function tri(ctx,img,src,dst){
 const [a,b,c]=src,[p,q,r]=dst,sx=b.x-a.x,sy=b.y-a.y,tx=c.x-a.x,ty=c.y-a.y,ux=q.x-p.x,uy=q.y-p.y,vx=r.x-p.x,vy=r.y-p.y,den=sx*ty-sy*tx;
 if(Math.abs(den)<.05)return;
 const A=(ux*ty-vx*sy)/den,C=(vx*sx-ux*tx)/den,B=(uy*ty-vy*sy)/den,D=(vy*sx-uy*tx)/den;
 const E=p.x-A*a.x-C*a.y,F=p.y-B*a.x-D*a.y;
 ctx.save();const center=P((p.x+q.x+r.x)/3,(p.y+q.y+r.y)/3);
 ctx.beginPath();for(let i=0;i<3;i++){const e=dst[i],dx=e.x-center.x,dy=e.y-center.y,l=Math.hypot(dx,dy)||1;const x=e.x+dx/l*.35,y=e.y+dy/l*.35;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.clip();ctx.transform(A,B,C,D,E,F);ctx.drawImage(img,0,0);ctx.restore();
}
function warp(ctx,f,targets,scale,flip=1,rootIndex=4,pinIndex=-1){
 if(!f)return false;
 const root=f.anchors[rootIndex],destRoot=targets[rootIndex];
 const base=p=>P(destRoot.x+(p.x-root.x)*scale*flip,destRoot.y+(p.y-root.y)*scale);
 const diffs=f.anchors.map((a,i)=>{const b=base(a),t=targets[i]||b;return P(t.x-b.x,t.y-b.y);});
 let points=f.pts.map((p,i)=>{
   const b=base(p);if(i<f.anchors.length)return targets[i]||b;
   const w=f.weights[i],sum=w.reduce((x,y)=>x+y,0);
   return P(b.x+w.reduce((v,k,j)=>v+k*diffs[j].x,0)/sum,b.y+w.reduce((v,k,j)=>v+k*diffs[j].y,0)/sum);
 });
 // Keep the painted silhouette intact. If an extreme constraint would
 // fold a triangle back over itself, soften the deformation, never tear it.
 const bases=f.pts.map(base);
 const orient=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
 const initial=points;
 let factor=1;
 for(let tries=0;tries<5;tries++){
   const invalid=f.triangles.some(t=>{const [a,b,c]=t.map(i=>bases[i]),[d,e,g]=t.map(i=>points[i]);const oa=orient(a,b,c),ob=orient(d,e,g);return Math.abs(oa)>2&&(oa*ob<0||Math.abs(ob)<Math.abs(oa)*.06);});
   if(!invalid)break;factor*=.78;points=initial.map((p,i)=>mp(bases[i],p,factor));
 }
 if(pinIndex>=0){const dx=targets[pinIndex].x-points[pinIndex].x,dy=targets[pinIndex].y-points[pinIndex].y;points=points.map(p=>P(p.x+dx,p.y+dy));}
 for(const t of f.triangles)tri(ctx,f.tile,t.map(i=>f.pts[i]),t.map(i=>points[i]));
 return true;
}
function plain(ctx,f,anchor,source,scale,flip=1){if(!f)return false;ctx.save();ctx.translate(anchor.x,anchor.y);ctx.scale(scale*flip,scale);ctx.drawImage(f.tile,-source.x,-source.y);ctx.restore();return true;}
function climbDraw(ctx,pose,shadow){
 const feet=pose.feet,hs=pose.hands.slice().sort((a,b)=>a.y-b.y);
 const desiredFeet=feet[1].y-feet[0].y, desiredHands=hs[1].y-hs[0].y;
 const sc=.35;
 let best=0,bestScore=Infinity;
 for(let i=0;i<climb.length;i++){const a=climb[i];const fd=(a[3][1]-a[2][1])*sc,hd=(a[1][1]-a[0][1])*sc;const score=Math.abs(fd-desiredFeet)*1.35+Math.abs(hd-desiredHands)*.65+Math.abs((a[3][1]-a[4][1])*sc-(feet[1].y-pose.hip.y))*.35; if(score<bestScore){best=i;bestScore=score;}}
 const f=frame('climb',best);if(!f)return false;
 const sourceFeet=avg(f.anchors[2],f.anchors[3]),worldFeet=avg(feet[0],feet[1]);
 const naturalHip=P(worldFeet.x+(f.anchors[4].x-sourceFeet.x)*sc,worldFeet.y+(f.anchors[4].y-sourceFeet.y)*sc);
 const hip=mp(naturalHip,pose.hip,.30);
 const shoulder=P(hip.x+(f.anchors[5].x-f.anchors[4].x)*sc,hip.y+(f.anchors[5].y-f.anchors[4].y)*sc);
 // Head follows the motion of the drawn shoulder and neck, keeping hair and face intact.
 const head=P(shoulder.x+(f.anchors[6].x-f.anchors[5].x)*sc,shoulder.y+(f.anchors[6].y-f.anchors[5].y)*sc);
 feet.forEach(a=>shadow(a.x,a.y+2,8,1.5,.22));
 return warp(ctx,f,[hs[0],hs[1],feet[0],feet[1],hip,shoulder,head],sc,1,4,pose.index%2===0?3:2);
}
function mountDraw(ctx,pose,shadow){
 const {q,side,center}=pose;
 const i=side==='top'?(q<.48?0:1):(q<.63?4:5),f=frame('mount',i);if(!f)return false;
 // Paint intact cels at one constant scale; no stretching between joints.
 const foot=i===4?f.anchors[3]:avg(f.anchors[2],f.anchors[3]);
 // Normalized to the walking atlas (about 172 units standing).
 const sc=.34;
 shadow(center.x,center.y+1,18,2.2,.34);
 return plain(ctx,f,center,foot,sc);
}
function walkDraw(ctx,pose,shadow){
 const {center,flip,phase,stance,swing,idx,stop,paintScale=1}=pose;
 if(stop){const f=frame('walk',0);if(!f)return false;const anchor=avg(f.anchors[0],f.anchors[1]);shadow(center.x,center.y+1,18,2.1,.22);return plain(ctx,f,center,anchor,.405*paintScale,flip);}
 const f=frame('walk',idx);if(!f)return false;const sc=.405*paintScale;
 // Source feet are sorted by horizontal position. In the pass pose the
 // raised shoe is always paired with the swing foot.
 const a=f.anchors;
 let f0,f1;
 const liftDiff=a[0].y-a[1].y;
 if(Math.abs(liftDiff)>16){f0=liftDiff>0?stance:swing;f1=liftDiff>0?swing:stance;}
 else if((swing.x-stance.x)*flip>0){f0=stance;f1=swing;}else{f0=swing;f1=stance;}
 const hip=P(center.x,center.y-79*paintScale+3*Math.cos(phase*Math.PI*2));
 const shoulder=P(hip.x+flip*2,hip.y-48*paintScale);
 const head=P(shoulder.x+(a[4].x-a[3].x)*sc*flip,shoulder.y+(a[4].y-a[3].y)*sc);
 shadow(stance.x,stance.y+1,11,2.2,.22);
 return warp(ctx,f,[f0,f1,hip,shoulder,head],sc,flip,2,f0===stance?0:1);
}
// The cellar uses the same continuous painted-mesh technique, with a
// separately surveyed atlas: two shoes, pelvis, shoulders, head and the
// actual lantern flame. No isolated body parts or detached lantern.
const cellarAnchors={
  walk:[
    [[87,211],[119,211],[101,116],[99,54],[105,20],[145,111]],
    [[79,208],[137,207],[104,115],[102,54],[105,20],[143,112]],
    [[60,209],[144,208],[99,114],[91,53],[103,22],[148,111]],
    [[73,192],[112,211],[103,115],[96,54],[106,22],[153,110]],
    [[73,210],[137,195],[103,115],[96,55],[107,20],[151,110]],
    [[52,203],[137,210],[95,115],[92,55],[100,20],[147,111]],
    [[78,211],[105,189],[103,115],[92,55],[103,20],[148,110]],
    [[54,210],[151,202],[103,115],[98,52],[106,20],[149,110]]
  ],
  front:[
    [[102,211],[128,211],[115,115],[114,54],[114,19],[82,142]],
    [[98,207],[121,211],[110,115],[109,54],[109,19],[76,141]],
    [[96,211],[118,202],[109,115],[109,54],[109,20],[73,143]],
    [[93,211],[116,211],[104,115],[105,54],[104,20],[69,146]],
    [[107,209],[124,195],[115,115],[115,54],[114,20],[81,143]],
    [[102,211],[120,197],[109,115],[109,54],[109,20],[76,143]],
    [[96,210],[119,211],[108,115],[106,54],[108,20],[72,139]],
    [[92,211],[113,211],[104,115],[104,54],[104,20],[66,137]]
  ]
};
const cellarImages={walk:[],front:[]};
for(const kind of ['walk','front'])for(let i=0;i<8;i++){
 const im=SceneAssets.image('assets/actor/'+(kind==='walk'?'lantern-walk':'stairs-front')+'-'+i+'.webp','alley');cellarImages[kind].push(im);
}
function cellarFrame(kind,i){
 const tag='cellar-'+kind+i;if(frames[tag])return frames[tag];const tile=cellarImages[kind][i];
 if(!tile.complete||!tile.naturalWidth)return null;
 const w=tile.naturalWidth,h=tile.naturalHeight;
 const anchors=cellarAnchors[kind][i].map(a=>P(a[0]*w/217,a[1]*h/219));
 const pts=anchors.map(a=>({...a}));
 for(let gy=0;gy<=7;gy++)for(let gx=0;gx<=5;gx++){
   const p=P(gx*w/5,gy*h/7);if(pts.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>9))pts.push(p);
 }
 const triangles=triangulate(pts,w,h),weights=pts.map((p,i)=>i<anchors.length?null:anchors.map(a=>1/Math.pow(18+Math.hypot(p.x-a.x,p.y-a.y),2.6)));
 return frames[tag]={tile,anchors,pts,triangles,weights,w,h};
}
function cellarDraw(ctx,pose){
 const {kind,index,center,flip=1,scale=.59,feet,stanceIndex=0,idle=false}=pose;
 const f=cellarFrame(kind,index);if(!f)return null;
 const a=f.anchors,mid=avg(a[0],a[1]);
 // Keep the original upper body proportions and integrate the flame into
 // the same painted mesh. Only the sole coordinates change substantially.
 if(idle){
   plain(ctx,f,center,mid,scale,flip);
   return P(center.x+(a[5].x-mid.x)*scale*flip,center.y+(a[5].y-mid.y)*scale);
 }
 const hip=P(center.x,center.y+(a[2].y-mid.y)*scale+(pose.bob||0));
 const base=p=>P(hip.x+(p.x-a[2].x)*scale*flip,hip.y+(p.y-a[2].y)*scale);
 const targets=[feet[0],feet[1],hip,base(a[3]),base(a[4]),base(a[5])];
 warp(ctx,f,targets,scale,flip,2,stanceIndex);
 return targets[5];
}
// The low root passage uses a surveyed, already-painted recovery cel.
// Its shoes stay on the stone; a modest mesh deformation preserves the
// bent trouser silhouette and the original hair, face and clothing.
const duckImage=SceneAssets.image('assets/rasatala/water-7.webp','rasatala');
function duckFrame(){
 if(frames.duck)return frames.duck;
 if(!duckImage.complete||!duckImage.naturalWidth)return null;
 const w=duckImage.naturalWidth,h=duckImage.naturalHeight;
 const anchors=[[57,369],[141,363],[70,186],[119,100],[152,40]].map(([x,y])=>P(x,y));
 const pts=anchors.map(a=>({...a}));
 for(let y=0;y<=7;y++)for(let x=0;x<=5;x++){let p=P(x*w/5,y*h/7);if(pts.every(a=>Math.hypot(p.x-a.x,p.y-a.y)>8))pts.push(p)}
 return frames.duck={tile:duckImage,w,h,anchors,pts,triangles:triangulate(pts,w,h),weights:pts.map((p,i)=>i<anchors.length?null:anchors.map(a=>1/Math.pow(18+Math.hypot(p.x-a.x,p.y-a.y),2.6)))};
}
function duckDraw(ctx,pose,depth,shadow){
 const f=duckFrame();if(!f)return walkDraw(ctx,pose,shadow);
 const {center,flip,phase,stance,swing,stop}=pose,sc=.405, a=f.anchors;
 const d=clamp(depth),foot=P(center.x,center.y),base=p=>P(foot.x+(p.x-99)*sc*flip,foot.y+(p.y-369)*sc);
 // The hips lower, not the figure's overall scale. Neck and shoulders
 // lean together as one body; the head remains the same physical size.
 const hip=P(foot.x-12*d*flip,foot.y-mix(95,56,d));
 const shoulder=P(foot.x+(3+25*d)*flip,foot.y-mix(151,80,d));
 const head=P(shoulder.x+(a[4].x-a[3].x)*sc*flip,shoulder.y+(a[4].y-a[3].y)*sc);
 const planted=P(clamp(stance.x,foot.x-19,foot.x+19),stance.y), lifted=P(clamp(swing.x,foot.x-19,foot.x+19),foot.y+(swing.y-foot.y)*.38);
 const f0=stop?P(foot.x-14*flip,foot.y):((planted.x-lifted.x)*flip<=0?planted:lifted);
 const f1=stop?P(foot.x+14*flip,foot.y):(f0===planted?lifted:planted);
 shadow(planted.x,planted.y+1,10,2,.28);
 return warp(ctx,f,[f0,f1,hip,shoulder,head],sc,flip,2,stop?0:(f0===planted?0:1));
}
return {climbDraw,mountDraw,walkDraw,cellarDraw,duckDraw};
})();
