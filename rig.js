// Hand-painted source artwork, with articulated points registered to the
// actual ladder. Continuous texture is preserved by rotating/scaling painted
// sections; overlapping clothing at each joint hides the segment boundaries.
window.PaintedRig=(()=>{
const P=(x,y)=>({x,y});
const parts={
  torso:{a:P(576,192),b:P(641,421),poly:[[489,0],[653,0],[659,137],[681,160],[703,244],[712,340],[724,407],[708,428],[670,438],[613,421],[550,389],[527,360],[534,321],[541,275],[547,221],[527,175],[495,145]]},
  farUpper:{a:P(549,181),b:P(470,198),poly:[[558,159],[511,158],[487,159],[470,157],[449,170],[446,202],[456,222],[480,233],[523,222],[557,212]]},
  farFore:{a:P(470,198),b:P(391,130),poly:[[460,156],[468,169],[469,185],[457,205],[425,182],[390,151],[371,140],[374,114],[393,111],[421,142]]},
  farHand:{a:P(358,115),poly:[[333,83],[375,80],[397,95],[407,120],[402,139],[375,145],[351,131],[334,127]]},
  nearUpper:{a:P(552,211),b:P(508,310),poly:[[540,179],[574,183],[581,230],[557,277],[536,312],[529,334],[506,345],[481,334],[472,313],[478,279],[493,239],[513,200]]},
  nearFore:{a:P(508,310),b:P(414,294),poly:[[507,291],[524,309],[515,333],[503,348],[479,347],[438,331],[408,311],[390,304],[391,277],[414,271],[445,288],[479,294]]},
  nearHand:{a:P(384,273),poly:[[358,241],[393,241],[415,256],[428,285],[418,302],[389,306],[364,289],[356,277]]},
  farThigh:{a:P(644,437),b:P(618,613),poly:[[586,421],[676,402],[710,419],[703,465],[680,520],[665,588],[653,635],[611,641],[572,623],[567,553],[566,486]]},
  farShin:{a:P(618,613),b:P(628,806),poly:[[572,581],[647,575],[666,605],[673,643],[665,695],[659,746],[670,791],[668,822],[600,827],[586,798],[594,743],[584,685],[573,645]]},
  nearThigh:{a:P(625,426),b:P(444,413),poly:[[529,351],[598,364],[660,392],[672,447],[631,482],[581,489],[531,481],[487,465],[450,453],[419,440],[400,413],[403,384],[444,363],[502,358]]},
  nearShin:{a:P(444,413),b:P(489,563),poly:[[402,392],[431,382],[470,398],[487,435],[496,486],[514,525],[522,560],[490,576],[454,562],[435,528],[413,476],[402,439]]},
  farShoe:{a:P(605,858),poly:[[535,805],[598,791],[654,797],[670,827],[667,864],[534,868]]},
  nearShoe:{a:P(475,620),poly:[[410,574],[443,556],[484,549],[517,556],[536,597],[539,627],[414,628]]}
};
function clip(ctx,poly){ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();}
function seg(ctx,img,name,a,b,width=.234){
 const p=parts[name],dx=p.b.x-p.a.x,dy=p.b.y-p.a.y,src=Math.hypot(dx,dy),len=Math.max(1,Math.hypot(b.x-a.x,b.y-a.y));
 ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));ctx.scale(len/src,width);ctx.rotate(-Math.atan2(dy,dx));ctx.translate(-p.a.x,-p.a.y);clip(ctx,p.poly);ctx.drawImage(img,0,0);ctx.restore();
}
function stamp(ctx,img,name,point,scale=.234,angle=0){
 const p=parts[name];ctx.save();ctx.translate(point.x,point.y);ctx.rotate(angle);ctx.scale(scale,scale);ctx.translate(-p.a.x,-p.a.y);clip(ctx,p.poly);ctx.drawImage(img,0,0);ctx.restore();
}
function draw(ctx,img,pose,ik,shadow){
 const {hands,feet,hip,shoulder}=pose;
 const legs=[],arms=[];
 for(let i=0;i<2;i++){
   const near=i===1;
   const h=P(hip.x+(near?6:-7),hip.y+(near?3:-2));
   const shoe=feet[i],ankle=P(shoe.x+4,shoe.y-10);
   const k=ik(h,ankle,43,43,1);legs.push({h,k,ankle,shoe});
   const s=P(shoulder.x+(near?6:-9),shoulder.y+(near?4:-2));
   const hand=hands[i],wrist=P(hand.x+8,hand.y+5);
   const ea=ik(s,wrist,35,34,1),eb=ik(s,wrist,35,34,-1);
   // Elbow should bend on the ladder side of the shoulder, not behind the back.
   const e=ea.x<eb.x?ea:eb;arms.push({s,e,wrist,hand});
   shadow(shoe.x,shoe.y+2,9,1.8,.22);
 }
 // Render far limbs first, then shirt and the two nearer limbs. The same
 // hand stamps align the curl of the painted fingers with each wooden rung.
 const leg=(i)=>{const l=legs[i],prefix=i?'near':'far';seg(ctx,img,prefix+'Thigh',l.h,l.k,.236);seg(ctx,img,prefix+'Shin',l.k,l.ankle,.228);stamp(ctx,img,prefix+'Shoe',l.shoe,.225);};
 const arm=(i)=>{const a=arms[i],prefix=i?'near':'far';seg(ctx,img,prefix+'Upper',a.s,a.e,.23);seg(ctx,img,prefix+'Fore',a.e,a.wrist,.22);stamp(ctx,img,prefix+'Hand',a.hand,.225);};
 leg(0);arm(0);leg(1);
 seg(ctx,img,'torso',shoulder,hip,.234);
 arm(1);
 // A contact grip is only as convincing as the small dark crease beneath it.
 // These are the painted finger shadows on the wood, not a floating drop shadow.
}
return {draw};
})();
