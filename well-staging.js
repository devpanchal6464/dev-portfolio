// Contact-driven articulated painted figures. Each pose is a set of world
// joint positions, not a rotated picture. Bone maps keep fabric and anatomy
// attached to the moving skeleton; contact points remain exact.
window.WellStaging=(()=>{
 const P=(x,y)=>({x,y}),mix=(a,b,t)=>a+(b-a)*t,cp=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=cp(t);return t*t*(3-2*t)},q=(t,a,b)=>cp((t-a)/(b-a));
 const interpolate=(a,b,t)=>a.map((p,i)=>[mix(p[0],b[i][0],t),mix(p[1],b[i][1],t)]);
 function timeline(frames,t){for(let i=1;i<frames.length;i++)if(t<=frames[i][0])return interpolate(frames[i-1][1],frames[i][1],ease(q(t,frames[i-1][0],frames[i][0])));return frames.at(-1)[1]}
 const W=1214,H=683;
 function make(name,w,h,joints,edges){const im=new Image();im.src='assets/rasatala/'+name+'.webp';return {im,w,h,joints,edges,mesh:null}}
 function geom(r){
   if(!r.im.complete||!r.im.naturalWidth)return null;if(r.mesh)return r.mesh;
   const pts=r.joints.map(([x,y])=>P(x,y)),pins=pts.length;
   for(let y=0;y<=15;y++)for(let x=0;x<=14;x++){const p=P(x*r.w/14,y*r.h/15);if(pts.every(a=>Math.hypot(p.x-a.x,p.y-a.y)>4))pts.push(p)}
   const n=pts.length,all=pts.concat([P(-4*r.w,-4*r.h),P(5*r.w,-4*r.h),P(r.w/2,6*r.h)]);
   let ts=[[n,n+1,n+2]];
   const orient=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
   function inside(p,t){const [a,b,c]=t.map(i=>all[i]),ax=a.x-p.x,ay=a.y-p.y,bx=b.x-p.x,by=b.y-p.y,cx=c.x-p.x,cy=c.y-p.y,d=(ax*ax+ay*ay)*(bx*cy-cx*by)-(bx*bx+by*by)*(ax*cy-cx*ay)+(cx*cx+cy*cy)*(ax*by-bx*ay);return orient(a,b,c)>0?d>1e-6:d< -1e-6}
   for(let i=0;i<n;i++){const bad=ts.filter(t=>inside(all[i],t)),es=new Map();for(const t of bad)for(let k=0;k<3;k++){let a=t[k],b=t[(k+1)%3],key=[Math.min(a,b),Math.max(a,b)].join(':');if(es.has(key))es.delete(key);else es.set(key,[a,b])}ts=ts.filter(t=>!bad.includes(t));for(const e of es.values())ts.push([...e,i])}
   ts=ts.filter(t=>t.every(i=>i<n)&&Math.abs(orient(...t.map(i=>pts[i])))>.1);
   // Skin weights depend on distance to bone segments, not merely the
   // nearest joint; a forearm rotates around its elbow without stretching
   // the head or the opposite arm. Keep hard constraints at every joint.
   const weights=pts.map((p,i)=>i<pins?null:r.edges.map(([a,b],j)=>{
     const u=pts[a],v=pts[b],dx=v.x-u.x,dy=v.y-u.y,len=Math.hypot(dx,dy)||1,L=dx*dx+dy*dy||1;
     const t=((p.x-u.x)*dx+(p.y-u.y)*dy)/L,cl=cp(t),d=Math.hypot(p.x-u.x-cl*dx,p.y-u.y-cl*dy);
     const side=(-(p.x-u.x)*dy+(p.y-u.y)*dx)/len;
     return {j,t,side,weight:1/Math.pow(9+d,4)}
   }).sort((a,b)=>b.weight-a.weight).slice(0,4));
   const tile=document.createElement('canvas');tile.width=r.w;tile.height=r.h;tile.getContext('2d').drawImage(r.im,0,0,r.w,r.h);r.tile=tile;
   return r.mesh={pts,ts,weights,pins};
 }
 function tri(ctx,r,src,dst){
   const [a,b,c]=src,[p,q,s]=dst,sx=b.x-a.x,sy=b.y-a.y,tx=c.x-a.x,ty=c.y-a.y,ux=q.x-p.x,uy=q.y-p.y,vx=s.x-p.x,vy=s.y-p.y,den=sx*ty-sy*tx;
   if(Math.abs(den)<.05)return;
   const A=(ux*ty-vx*sy)/den,C=(vx*sx-ux*tx)/den,B=(uy*ty-vy*sy)/den,D=(vy*sx-uy*tx)/den;
   const E=p.x-A*a.x-C*a.y,F=p.y-B*a.x-D*a.y;
   ctx.save();const cx=(p.x+q.x+s.x)/3,cy=(p.y+q.y+s.y)/3;ctx.beginPath();
   dst.forEach((a,i)=>{const dx=a.x-cx,dy=a.y-cy,d=Math.hypot(dx,dy)||1;i?ctx.lineTo(a.x+.34*dx/d,a.y+.34*dy/d):ctx.moveTo(a.x+.34*dx/d,a.y+.34*dy/d)});
   ctx.closePath();ctx.clip();ctx.transform(A,B,C,D,E,F);ctx.drawImage(r.tile||r.im,0,0,r.w,r.h);ctx.restore()
 }
 function draw(ctx,r,targets){
   const m=geom(r);if(!m)return;const d=targets.map(([x,y])=>P(x,y));
   const dst=m.pts.map((p,i)=>{
     if(i<m.pins)return d[i];
     let x=0,y=0,sw=0;
     for(const k of m.weights[i]){const [a,b]=r.edges[k.j],u=d[a],v=d[b],dx=v.x-u.x,dy=v.y-u.y,len=Math.hypot(dx,dy)||1,orig=Math.hypot(m.pts[b].x-m.pts[a].x,m.pts[b].y-m.pts[a].y)||1,sc=Math.max(.28,Math.min(1.65,len/orig));
       x+=(u.x+k.t*dx-k.side*dy/len*sc)*k.weight;y+=(u.y+k.t*dy+k.side*dx/len*sc)*k.weight;sw+=k.weight
     }return P(x/sw,y/sw)
   });
   // Paint back-to-front, skipping extreme inverted slivers. No global
   // deformation limiter: an anchored hand is never moved off its contact.
   for(const t of m.ts)tri(ctx,r,t.map(i=>m.pts[i]),t.map(i=>dst[i]));
 }
 const L=[[279,64],[243,91],[195,119],[239,130],[114,222],[140,193],[131,266],[274,205],[347,274],[128,335],[114,480],[152,496],[183,332],[172,470],[224,481]];
 const le=[[0,1],[1,2],[1,3],[2,4],[3,4],[2,5],[5,6],[3,7],[7,8],[4,9],[9,10],[10,11],[4,12],[12,13],[13,14]];
 const lean=make('well-lean',480,525,L,le);
 const base=L.map(([x,y])=>[862+x*.40,398+y*.40]);
 const entryFrames=[
 [0,base],
 [.20,[[977,422],[963,438],[942,450],[963,450],[908,489],[916,478],[913,509],[978,481],[1000,508],[913,534],[908,590],[922,598],[939,536],[930,586],[951,590]]],
 [.40,[[995,446],[979,453],[958,451],[976,465],[929,498],[942,478],[938,515],[995,485],[1024,524],[930,543],[920,590],[936,598],[954,541],[951,581],[969,588]]],
 [.63,[[1042,485],[1025,473],[1000,462],[1018,482],[967,482],[980,475],[958,508],[1032,498],[1057,544],[955,527],[947,573],[963,581],[976,520],[982,563],[998,574]]],
 [.82,[[1070,552],[1057,529],[1036,512],[1052,529],[1002,488],[1020,536],[1009,550],[1072,548],[1080,575],[975,467],[953,505],[963,519],[1022,460],[999,501],[1010,517]]],
 [1,[[1071,640],[1061,622],[1050,608],[1062,620],[1038,584],[1036,621],[1040,654],[1072,639],[1081,660],[1015,560],[999,546],[1010,559],[1050,550],[1030,545],[1045,559]]]
 ];
 function splash(ctx,x,y,t,size=1){
   if(t<=0||t>=1)return;
   const k=Math.sin(Math.PI*t);
   ctx.save();ctx.strokeStyle='rgba(151,67,47,'+(.55*k)+')';ctx.lineWidth=1.7;
   for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y,(18+48*t+i*12)*size,(3+8*t+i*2)*size,0,0,Math.PI*2);ctx.stroke()}
   for(let i=0;i<14;i++){const a=i*2.39996,dx=Math.cos(a)*(18+i*3)*size*t,dy=-k*(10+(i*13)%36)*size;ctx.fillStyle='rgba(131,51,39,'+(.55*k)+')';ctx.beginPath();ctx.ellipse(x+dx,y+dy,1.3*size,2.4*size,dx*.04,0,Math.PI*2);ctx.fill()}
   ctx.restore();
 }
 function entry(ctx,look,grab,pull,armRig){
   const upright=base.map(([x,y],i)=>[x-(i<4?18:i===7?14:i===8?30:i===5?9:0),y-(i<4?9:0)]);
   const pose=pull>0?timeline(entryFrames,pull):interpolate(upright,base,ease(look));
   const wrist=pose[8];
   ctx.save();
   if(pull>0){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W,0);ctx.lineTo(W,535);ctx.lineTo(947,535);ctx.lineTo(947,H);ctx.lineTo(0,H);ctx.closePath();ctx.clip()}
   draw(ctx,lean,pose);ctx.restore();
   if(grab>0&&pull<.94){
     const rise=ease(q(grab,0,.72)),wx=mix(1045,wrist[0],rise),wy=mix(553,wrist[1],rise);
     ctx.save();ctx.beginPath();ctx.rect(945,0,269,533);ctx.clip();
     // The base follows the liquid opening, while the grasp stays pinned
     // to the traveler's wrist throughout the actual pull.
     const angle=mix(57,17,rise)+13*q(pull,.1,.7);
     if(rise<.94||!struggle.im.complete){
       window.WellMotion.draw(ctx,armRig,{x:wx,y:wy,h:50,ax:.13,ay:.24,angle,offsets:[]});
     }else{
       // The closed clasp is the very same painted hand seen underwater.
       // It is drawn on the wrist, not as a disconnected claw.
       ctx.translate(wx,wy);ctx.rotate(.55);ctx.scale(.65,.65);ctx.translate(-198,-111);
       ctx.beginPath();[[187,103],[193,99],[203,100],[214,110],[234,116],[255,116],[270,108],[279,118],[263,135],[239,137],[212,130],[197,122],[187,115]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.drawImage(struggle.im,0,0,480,320);
     }
     ctx.restore();
   }
   splash(ctx,1040,518,q(grab,0,1),.65);splash(ctx,1060,518,q(pull,.36,1),1.2);
 }
 // Exact survey of the two-character grip drawing. The clasp is shared
 // by both arm chains, so neither can slide through the other.
 const S=[[125,63],[132,89],[151,106],[105,105],[105,184],[167,124],[198,111],[74,147],[132,139],[111,227],[66,288],[58,303],[171,215],[197,284],[216,300],
 [296,55],[316,87],[290,91],[355,97],[333,169],[251,126],[373,128],[342,115],[275,203],[299,269],[305,286],[389,224],[432,289],[440,309]];
 const se=[[0,1],[1,2],[1,3],[2,4],[3,4],[2,5],[5,6],[3,7],[7,8],[4,9],[9,10],[10,11],[4,12],[12,13],[13,14],[15,16],[16,17],[16,18],[17,19],[18,19],[17,20],[20,6],[18,21],[21,22],[19,23],[23,24],[24,25],[19,26],[26,27],[27,28]];
 const struggle=make('well-struggle',480,320,S,se);
 const U=[[105,54],[114,83],[140,101],[96,105],[147,175],[65,138],[26,160],[180,147],[224,160],[97,248],[64,291],[67,305],[203,225],[173,287],[195,302],
 [271,51],[276,83],[280,103],[304,110],[331,163],[230,108],[161,105],[232,126],[160,121],[273,229],[251,287],[240,305],[397,234],[448,295],[455,310]];
 const ue=[[0,1],[1,2],[1,3],[2,4],[3,4],[3,5],[5,6],[2,7],[7,8],[4,9],[9,10],[10,11],[4,12],[12,13],[13,14],[15,16],[16,17],[16,18],[17,19],[18,19],[17,20],[20,21],[18,22],[22,23],[19,24],[24,25],[25,26],[19,27],[27,28],[28,29]];
 const shove=make('well-shove',480,320,U,ue);
 function oriented(joints,scale,x,y){return joints.map(([a,b])=>[x+(a-240)*scale,y+(b-160)*scale])}
 function rotate(points,indices,pivot,angle){const a=angle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);for(const i of indices){const p=points[i],x=p[0]-pivot[0],y=p[1]-pivot[1];points[i]=[pivot[0]+x*cs-y*sn,pivot[1]+x*sn+y*cs]}}
 const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 function fight(ctx,t,escapeHero,escapeDouble){
   if(t<.43){
     const a=q(t,0,.43),g=Math.sin(a*Math.PI*2),f=Math.sin(a*Math.PI*3),p=oriented(S,1.11,600+14*Math.sin(a*Math.PI),330+24*Math.sin(a*Math.PI));
     // A tug of war about the same wrist. Both pelvises, heads, elbows,
     // knees and ankles travel; left and right kicks are out of phase.
     const grip=p[6].slice();rotate(p,seq(0,14),grip,-18*g);rotate(p,seq(15,28),grip,10*g);
     p[7][0]-=12*f;p[8][0]-=26*f;p[8][1]-=26*Math.sin(a*Math.PI*2+.5);
     p[9][0]+=24*f;p[10][0]-=22*f;p[10][1]+=30*g;p[11][0]-=22*f;p[11][1]+=30*g;
     p[12][0]-=23*g;p[13][0]+=35*g;p[13][1]-=26*f;p[14][0]+=35*g;p[14][1]-=26*f;
     p[21][0]+=13*f;p[22][1]-=22*f;p[23][1]-=20*g;p[24][0]-=25*g;p[24][1]+=15*f;p[25][0]-=25*g;p[25][1]+=15*f;
     p[26][0]+=20*f;p[27][0]-=25*f;p[27][1]-=22*g;p[28][0]-=25*f;p[28][1]-=22*g;
     p[6]=grip;draw(ctx,struggle,p)
   }else if(t<.77){
     const a=q(t,.43,.77),wind=Math.sin(Math.PI*a),imp=ease(q(a,.15,.8)),p=oriented(U,1.11,600,340);
     // Hands on the chest, elbows bend during wind-up then extend.
     // The actor's chest moves away as the double drives through it.
     const dx=mix(28,-44,imp),dy=mix(16,-18,imp);
     for(let i=0;i<15;i++){p[i][0]+=dx;p[i][1]+=dy}
     rotate(p,seq(0,14),p[4],mix(12,-15,imp));
     const palm1=p[21].slice(),palm2=p[23].slice();
     p[21]=[p[2][0]+12,p[2][1]+3];p[23]=[p[2][0]+16,p[2][1]+17];
     p[20][0]=mix(p[20][0]+23*wind,(p[17][0]+p[21][0])*.5,imp);p[20][1]+=25*wind;
     p[22][0]+=17*wind;p[22][1]+=26*wind;
     p[18][0]-=16*wind;p[19][0]+=17*wind;
     p[6][0]-=38*wind;p[6][1]-=42*wind;p[8][0]+=23*wind;p[8][1]-=36*wind;
     p[9][0]-=22*wind;p[10][1]-=38*wind;p[11][1]-=38*wind;p[12][0]+=14*wind;p[13][1]-=25*wind;p[14][1]-=25*wind;
     p[24][0]+=24*wind;p[25][1]-=23*wind;p[26][1]-=23*wind;p[27][0]-=13*wind;
     draw(ctx,shove,p)
   }else{
     const a=q(t,.77,1),g=Math.sin(a*Math.PI*2),j=ease(a);
     // After contact, momentum carries the hero toward the far surface.
     // Independent roll and limb strokes oppose the chamber's rotation.
     window.WellMotion.draw(ctx,escapeDouble,{x:mix(725,960,j),y:mix(350,220,j),h:320,angle:mix(8,-105,j),offsets:[[0,.02*g],[.04*g,0],[.09*g,-.08*j],[.08*g,.07*j],[.08*g,-.06*g],[-.09*g,.06*g]]});
     window.WellMotion.draw(ctx,escapeHero,{x:mix(480,610,j),y:mix(355,770,j),h:270,angle:mix(-15,-155,j),offsets:[[0,.025*g],[.07*g,-.07*g],[-.075*g,.07*g],[.11*g,.065*g],[-.11*g,-.08*g]]})
   }
 }
 const C=[[310,61],[286,92],[246,123],[313,135],[168,245],[236,178],[236,265],[333,188],[344,265],[280,169],[272,248],[315,259],[152,365],[136,484],[153,526]];
 const ce=[[0,1],[1,2],[1,3],[2,4],[3,4],[2,5],[5,6],[3,7],[7,8],[4,9],[9,10],[10,11],[4,12],[12,13],[13,14]];
 const climb=make('well-climb',480,553,C,ce);
 const exitFrames=[
 [0,[[242,577],[233,595],[215,610],[250,614],[194,655],[226,582],[246,560],[269,582],[294,557],[242,649],[248,682],[268,687],[184,705],[178,750],[193,766]]],
 [.18,[[257,488],[248,504],[231,513],[269,511],[211,571],[234,532],[249,531],[286,527],[304,519],[251,570],[252,609],[271,618],[200,620],[194,677],[209,695]]],
 [.38,[[275,422],[267,440],[244,453],[286,454],[224,512],[239,480],[249,531],[299,480],[304,519],[274,481],[273,520],[297,529],[211,565],[200,624],[215,645]]],
 [.55,[[302,410],[291,428],[272,445],[312,444],[251,493],[260,480],[249,531],[316,481],[304,519],[306,465],[309,513],[329,522],[240,541],[223,592],[238,611]]],
 [.72,[[326,433],[314,449],[297,463],[332,465],[289,507],[277,493],[267,531],[333,489],[304,519],[343,514],[343,564],[361,576],[277,507],[275,549],[294,555]]],
 [.88,[[352,444],[340,459],[323,477],[359,479],[327,514],[319,508],[294,530],[363,507],[383,519],[367,552],[365,597],[384,611],[310,546],[318,569],[336,579]]],
 [1,[[382,441],[365,457],[349,475],[383,473],[349,520],[345,511],[348,551],[388,505],[379,551],[378,551],[376,598],[395,611],[345,555],[337,600],[357,611]]]
 ];
 // The climb drawing contains crossing legs and arms. A global mesh can
 // fold this region; instead use overlapping painted bone segments in
 // the correct depth order. The knee and elbow cover the adjoining seam.
 function part(ctx,im,poly,a,b,A,B,thick=.51,sourceH=553){
   if(!im.complete||!im.naturalWidth)return;
   const sx=b[0]-a[0],sy=b[1]-a[1],tx=B[0]-A[0],ty=B[1]-A[1],sl=Math.hypot(sx,sy)||1,tl=Math.hypot(tx,ty)||1;
   ctx.save();ctx.translate(A[0],A[1]);ctx.rotate(Math.atan2(ty,tx));ctx.scale(tl/sl,thick);ctx.rotate(-Math.atan2(sy,sx));ctx.translate(-a[0],-a[1]);
   ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.drawImage(im,0,0,480,sourceH);ctx.restore()
 }
 const thigh=[[126,226],[156,219],[190,228],[208,245],[203,274],[187,316],[171,354],[174,372],[159,385],[139,378],[126,360],[123,329],[128,292],[126,265]];
 const shin=[[136,346],[159,345],[174,358],[174,382],[163,410],[151,446],[153,470],[150,489],[127,497],[112,487],[113,466],[119,432],[126,397],[126,374]];
 const shoe=[[116,464],[149,471],[153,486],[163,507],[164,526],[153,540],[130,530],[110,512],[103,493],[109,480]];
 const body=[[131,241],[128,219],[145,178],[176,122],[210,90],[250,78],[271,84],[263,62],[268,32],[285,17],[310,11],[338,18],[356,48],[354,79],[342,100],[319,110],[302,106],[312,123],[330,147],[342,158],[338,174],[313,176],[300,145],[283,139],[257,158],[238,183],[221,210],[209,240],[208,255],[181,246],[148,249]];
 const farUpper=[[293,130],[311,120],[330,132],[341,156],[345,182],[333,194],[313,191],[311,168],[300,154]];
 const farLower=[[315,174],[339,171],[345,194],[342,235],[345,253],[361,256],[374,265],[374,273],[350,278],[327,273],[320,260],[322,239],[320,209]];
 const nearUpper=[[223,108],[246,106],[257,122],[258,146],[249,173],[244,185],[222,185],[212,169],[214,142]];
 const nearLower=[[222,169],[246,171],[248,188],[241,224],[242,248],[242,258],[258,265],[266,276],[246,280],[216,275],[211,265],[218,234],[219,204]];
 function drawClimb(ctx,p){
   let I=climb.im;
   const get=i=>p[i],A=C[4],K=C[12],F=C[13],T=C[14];
   function leg(hip,knee,ankle,toe,far){
     ctx.save();if(far)ctx.filter='brightness(.92)';part(ctx,I,shoe,F,T,ankle,toe,.51);part(ctx,I,shin,K,F,knee,ankle,.51);part(ctx,I,thigh,A,K,hip,knee,.51);ctx.restore()
   }
   // The leg swinging over the rim is visible behind the torso.
   leg(get(4),get(9),get(10),get(11),true);
   leg(get(4),get(12),get(13),get(14),false);
   part(ctx,I,farLower,C[7],C[8],get(7),get(8));part(ctx,I,farUpper,C[3],C[7],get(3),get(7));
   // The lean painting has a fully painted shirt beneath the arms; use
   // that intact torso so moving a limb cannot expose a transparent hole.
   const torso=[[61,204],[58,187],[75,150],[105,119],[147,96],[185,82],[225,74],[233,68],[230,48],[242,25],[274,19],[300,26],[321,40],[326,62],[312,85],[302,107],[283,115],[261,108],[248,107],[248,131],[234,150],[209,164],[188,183],[167,194],[158,216],[161,231],[134,234],[111,226],[93,218],[71,211]];
   part(ctx,lean.im,torso,L[4],L[1],get(4),get(1),.51,525);
   part(ctx,I,nearLower,C[5],C[6],get(5),get(6));part(ctx,I,nearUpper,C[2],C[5],get(2),get(5));
 }
 function exit(ctx,progress){
   const p=timeline(exitFrames,progress);
   ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W,0);ctx.lineTo(W,H);ctx.lineTo(333,H);ctx.lineTo(333,534);ctx.lineTo(0,534);ctx.closePath();ctx.clip();drawClimb(ctx,p);ctx.restore();
   splash(ctx,231,515,q(progress,0,.55),.8);
 }
 return {entry,fight,exit};
})();
