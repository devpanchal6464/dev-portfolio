// Painted, scroll-scrubbable motion. One opaque drawing per shot, deformed
// around joint controls; there are never two cross-faded bodies.
window.WellMotion=(()=>{
 const A='assets/rasatala/',cache=new Map(),P=(x,y)=>({x,y});
 const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v)=>Math.min(1,Math.max(0,v));
 function make(name,points){
   const image=new Image();image.src=A+name+'.webp';return {image,points,mesh:null};
 }
 function mesh(r){
   const im=r.image;if(!im.complete||!im.naturalWidth)return null;
   if(r.mesh)return r.mesh;
   const w=im.naturalWidth,h=im.naturalHeight;
   const pins=r.points.map(p=>P(p[0]*w,p[1]*h)),pts=pins.slice();
   // Explicit controls are inserted first, then support points along a
   // regular lattice. Delaunay keeps the bone-driven texture continuous.
   for(let y=0;y<=12;y++)for(let x=0;x<=10;x++){
     const a=P(x*w/10,y*h/12);
     if(pts.every(p=>Math.hypot(p.x-a.x,p.y-a.y)>Math.min(w,h)*.022))pts.push(a)
   }
   const n=pts.length,list=pts.concat([P(-4*w,-4*h),P(5*w,-4*h),P(w/2,6*h)]);
   let tris=[[n,n+1,n+2]];
   const orientation=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
   function inside(p,t){
     const [a,b,c]=t.map(i=>list[i]),ax=a.x-p.x,ay=a.y-p.y,bx=b.x-p.x,by=b.y-p.y,cx=c.x-p.x,cy=c.y-p.y;
     const d=(ax*ax+ay*ay)*(bx*cy-cx*by)-(bx*bx+by*by)*(ax*cy-cx*ay)+(cx*cx+cy*cy)*(ax*by-bx*ay);
     return orientation(a,b,c)>0?d>1e-6:d< -1e-6;
   }
   for(let i=0;i<n;i++){
     const bad=tris.filter(t=>inside(list[i],t)),edges=new Map();
     for(const t of bad)for(let k=0;k<3;k++){
       const a=t[k],b=t[(k+1)%3],key=[Math.min(a,b),Math.max(a,b)].join(':');
       if(edges.has(key))edges.delete(key);else edges.set(key,[a,b]);
     }
     tris=tris.filter(t=>!bad.includes(t));for(const edge of edges.values())tris.push([edge[0],edge[1],i]);
   }
   tris=tris.filter(t=>t.every(i=>i<n));
   const weights=pts.map((p,i)=>i<pins.length?null:pins.map(a=>1/Math.pow(Math.min(w,h)*.019+Math.hypot(p.x-a.x,p.y-a.y),3)));
   return r.mesh={w,h,pins,pts,tris,weights,orientation};
 }
 function triangle(ctx,img,src,dst){
   const [a,b,c]=src,[p,q,r]=dst,sx=b.x-a.x,sy=b.y-a.y,tx=c.x-a.x,ty=c.y-a.y,ux=q.x-p.x,uy=q.y-p.y,vx=r.x-p.x,vy=r.y-p.y,den=sx*ty-sy*tx;
   if(Math.abs(den)<.05)return;
   const A=(ux*ty-vx*sy)/den,C=(vx*sx-ux*tx)/den,B=(uy*ty-vy*sy)/den,D=(vy*sx-uy*tx)/den;
   const E=p.x-A*a.x-C*a.y,F=p.y-B*a.x-D*a.y;
   ctx.save();const cx=(p.x+q.x+r.x)/3,cy=(p.y+q.y+r.y)/3;
   ctx.beginPath();
   dst.forEach((p,i)=>{const dx=p.x-cx,dy=p.y-cy,d=Math.hypot(dx,dy)||1;const x=p.x+dx/d*.7,y=p.y+dy/d*.7;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});
   ctx.closePath();ctx.clip();ctx.transform(A,B,C,D,E,F);ctx.drawImage(img,0,0);ctx.restore();
 }
 // Offsets normalized to the source image, independent of screen size.
 function draw(ctx,r,{x,y,h,ax=.5,ay=.5,angle=0,offsets=[],flip=1}){
   const f=mesh(r);if(!f)return null;const {w,pins,pts,tris,weights,orientation}=f,ih=f.h,sc=h/ih;
   const shifts=pins.map((p,i)=>P((offsets[i]?.[0]||0)*w,(offsets[i]?.[1]||0)*ih));
   let factor=1,dst;
   function targets(){
     return pts.map((p,i)=>{
       if(i<pins.length)return P(p.x+shifts[i].x*factor,p.y+shifts[i].y*factor);
       const ws=weights[i],sum=ws.reduce((s,a)=>s+a,0);
       return P(p.x+factor*ws.reduce((s,a,j)=>s+a*shifts[j].x,0)/sum,p.y+factor*ws.reduce((s,a,j)=>s+a*shifts[j].y,0)/sum);
     })
   }
   // Avoid inverted triangles and hard folding at elbows.
   for(let i=0;i<6;i++){
     dst=targets();if(!tris.some(t=>{const o=orientation(...t.map(i=>pts[i])),n=orientation(...t.map(i=>dst[i]));return Math.abs(o)>2&&(o*n<0||Math.abs(n)<Math.abs(o)*.13)}))break;factor*=.73;
   }
   const rad=angle*Math.PI/180;
   function world(p){const xx=(p.x-w*ax)*sc*flip,yy=(p.y-ih*ay)*sc;return P(x+xx*Math.cos(rad)-yy*Math.sin(rad),y+xx*Math.sin(rad)+yy*Math.cos(rad))}
   ctx.save();ctx.translate(x,y);ctx.rotate(rad);ctx.scale(sc*flip,sc);ctx.translate(-w*ax,-ih*ay);
   if(!offsets.length)ctx.drawImage(r.image,0,0);else for(const t of tris)triangle(ctx,r.image,t.map(i=>pts[i]),t.map(i=>dst[i]));
   ctx.restore();return dst.slice(0,pins.length).map(world);
 }
 return {make,draw};
})();
