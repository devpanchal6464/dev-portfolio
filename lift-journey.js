// A single journey with a rigid suspended platform, exact shoe anchors,
// reversible scroll progress, and local lantern illumination.
window.LiftJourney=(()=>{
 const $=id=>document.getElementById(id),stage=$('stage'),upper=$('caseCamera'),upperActor=$('lanternActor'),upperLight=$('lanternLight'),shaft=$('liftShaftCamera'),room=$('talatalaCamera'),gate=$('gatePassage'),panel=$('leadershipPanel');
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,seg=(v,a,b)=>clamp((v-a)/(b-a)),smooth=t=>t*t*(3-2*t),P=(x,y)=>({x,y});
 const phases={start:5.65,edge:5.82,board:5.99,upperEnd:6.18,shaftEnd:6.78,land:7.05,off:7.23,read:7.53,hold:7.66,end:7.95};
 const middle=$('bridgeCamera'),reservoir=$('mahatalaCamera'),middleActor=$('bridgeActor'),middleLight=$('bridgeLight'),reservoirActor=$('mahatalaActor'),reservoirLight=$('mahatalaLight'),skills=$('skillsPanel'),water=$('waterReflection'),bridgePlate=$('bridgePlate'),flex=$('bridgeFlex'),flexCtx=flex.getContext('2d');
 const route2={entry:7.95,cross:8.22,arrive:9.18,land:9.36,read:9.72,hold:10.04,end:10.28};
 const DECK_W=174, upperDeck=P(3658,570),lowerDeck=P(148,584),lowerWalk=P(320,590),readAt=P(587,590),bridge=P(914,591);
 function make(parent,tag,cls){const e=document.createElement(tag);e.className=cls;parent.appendChild(e);return e}
 function rig(parent,cls,winch=false){
   const node=make(parent,'div','lift-mechanism '+cls),deck=make(node,'div','lift-deck');
   const ropes=[make(node,'div','lift-rope rope-left'),make(node,'div','lift-rope rope-right')];
   const knots=[make(node,'div','lift-knot knot-left'),make(node,'div','lift-knot knot-right')];
   const wheels=winch?[make(node,'div','lift-wheel wheel-left'),make(node,'div','lift-wheel wheel-right')]:[];
   if(winch)make(node,'div','lift-winch-beam');
   if(cls==='shaft-mechanism'){
     make(node,'div','lift-guide-shoe guide-shoe-left');
     make(node,'div','lift-guide-shoe guide-shoe-right');
   }
   return {node,deck,ropes,knots,wheels};
 }
 const topRig=rig(upper,'upper-mechanism',true),shaftRig=rig(shaft,'shaft-mechanism'),roomRig=rig(room,'room-mechanism');
 // Every moving member has a single mechanical coordinate. The rope exits
 // each drum at its right tangent, and ends at exactly the deck's knot.
 function platform(rig,x,y,w,top,travel=0){
   rig.node.style.display='block';
   rig.node.style.setProperty('--deck-x',x+'px');rig.node.style.setProperty('--deck-y',y+'px');rig.node.style.setProperty('--deck-w',w+'px');
   rig.node.style.setProperty('--rope-top',top+'px');rig.node.style.setProperty('--rope-height',Math.max(0,y-top+7)+'px');
   rig.node.style.setProperty('--rotation',(travel/22)+'rad');rig.node.style.setProperty('--rope-offset',(travel%6)+'px');
 }
 function idle(center,flip=1){return CellarMotion.walk(1,P(center.x-1,center.y),center,1,true,flip)}
 // Keep boarding, unboarding, and normal walking on the exact same floor
 // anchors and whole-body cels as the previous corridor.
 const walk=(q,a,b,dir)=>CellarMotion.walk(q,a,b,dir);
 const shadowMap=new Map();
 function contact(parent,pose){
   let shadows=shadowMap.get(parent);
   if(!shadows){shadows=[make(parent,'i','lift-sole'),make(parent,'i','lift-sole')];shadowMap.set(parent,shadows)}
   shadows.forEach((el,i)=>{el.style.left=pose.feet[i].x+'px';el.style.top=(pose.feet[i].y+1)+'px';el.style.opacity=pose.idle||i===pose.stanceIndex?.7:.12});
 }
 const roomActor=$('talatalaActor'),shaftActor=$('shaftActor'),roomLight=$('talatalaLight'),shaftLight=$('shaftLight');
 function draw(parent,node,light,pose,now){
   const lamp=CellarMotion.draw(node,pose);
   light.style.setProperty('--lx',lamp.x+'px');light.style.setProperty('--ly',lamp.y+'px');light.style.setProperty('--flicker',String(.989+.011*Math.sin(now/130)*Math.sin(now/173)));
   contact(parent,pose);
   return lamp;
 }
 function camera(cam,vw,vh,w,h,s,cx,cy){
   const ww=vw/s,hh=vh/s,x=w<ww?(w-ww)/2:clamp(cx-ww/2,0,w-ww),y=h<hh?(h-hh)/2:clamp(cy-hh/2,0,h-hh);
   cam.style.transform='translate3d('+(-x*s).toFixed(2)+'px,'+(-y*s).toFixed(2)+'px,0) scale('+s.toFixed(5)+')';
 }
 function visibility(el,on){el.style.visibility=on?'visible':'hidden';el.setAttribute('aria-hidden',String(!on))}
 function blackout(p,c,w=.055){return 1-smooth(clamp(Math.abs(p-c)/w))}
 // Each floor profile follows the actual painted plank surfaces. Contact
 // points are sampled separately, so one shoe stays on its plank while
 // the other crosses the gap, even on sloping approaches.
 const profile=points=>x=>{
   let i=0;while(i<points.length-2&&x>points[i+1][0])i++;
   const a=points[i],b=points[i+1];return mix(a[1],b[1],seg(x,a[0],b[0]));
 };
 const entryFloor=profile([[895,591],[914,591],[945,581],[967,550],[985,540],[1010,529],[1040,500],[1075,472],[1105,442],[1140,429]]);
 const spanFloor=profile([[0,483],[103,481],[145,488],[250,510],[370,523],[490,526],[620,529],[740,525],[880,520],[1000,500],[1030,494],[1050,490],[1097,484],[1214,484]]);
 const landingFloor=profile([[0,449],[42,473],[78,493],[120,514],[175,528],[218,533],[350,524],[550,520],[670,515],[710,529],[748,551],[785,574]]);
 function pathWalk(q,a,b,dir,floor,deform=()=>0,scaleAt=()=>.59){
   const pose=CellarMotion.walk(q,P(a,0),P(b,0),dir);
   const s=scaleAt(pose.center.x),ratio=s/.59;
   pose.scale=s;
   pose.feet=pose.feet.map(pt=>{
     const x=pose.center.x+(pt.x-pose.center.x)*ratio;
     return P(x,floor(x)+deform(x)+pt.y*ratio);
   });
   pose.center.y=floor(pose.center.x)+deform(pose.center.x);
   pose.bob=(pose.bob||0)*ratio;
   return pose;
 }
 // Vertical elastic deflection goes to zero at both rope anchors. The
 // painted surface, both shoe anchors and contact shadow share this field.
 function bridgeDeflection(x,weightX,stepLoad){
   if(x<=106||x>=1099)return 0;
   const t=(x-106)/993;
   return Math.sin(Math.PI*t)*(2.1+stepLoad)*Math.exp(-Math.pow((x-weightX)/255,2));
 }
 let lastFlex='';
 function paintBridge(weightX,load){
   if(!bridgePlate.complete||!bridgePlate.naturalWidth)return;
   const key=weightX.toFixed(1)+'/'+load.toFixed(2);if(key===lastFlex)return;
   lastFlex=key;
   const w=1214,h=683,sw=bridgePlate.naturalWidth/w,sh=bridgePlate.naturalHeight/h;
   flexCtx.setTransform(flex.width/w,0,0,flex.height/h,0,0);flexCtx.clearRect(0,0,w,h);
   // Resample the original high-resolution painting, rather than redraw
   // planks or ropes with a different texture. The ends never translate.
   for(let x=0;x<w;x+=12){
     const width=Math.min(12,w-x),m=x+width/2,y=spanFloor(m),dy=bridgeDeflection(m,weightX,load),sl=Math.min(w-x,width+.65);
     flexCtx.drawImage(bridgePlate,x*sw,0,sl*sw,y*sh,x,0,sl,y+dy);
     flexCtx.drawImage(bridgePlate,x*sw,y*sh,sl*sw,(h-y)*sh,x,y+dy,sl,h-y-dy);
   }
   flex.style.opacity=1;
 }
 // A continuous physical-distance gait, projected into the three angles.
 // The cut happens while the actor is already on the bridge, and again
 // before he reaches the last anchoring post. Neither cut starts a new walk.
 const routeDistance=1260,cut1=168,cut2=1090;
 const angles={
   approach:{d0:0,d1:cut1,x0:914,x1:1040,scale0:.59,scale1:.49,floor:entryFloor},
   span:{d0:cut1,d1:cut2,x0:218,x1:1012,scale0:.49,scale1:.49,floor:spanFloor},
   exit:{d0:cut2,d1:routeDistance,x0:91,x1:230,scale0:.49,scale1:.49,floor:landingFloor}
 };
 function distanceAt(p){
   const f=route2;
   if(p<f.cross)return mix(0,cut1,seg(p,f.entry,f.cross));
   if(p<f.arrive)return mix(cut1,cut2,seg(p,f.cross,f.arrive));
   return mix(cut2,routeDistance,seg(p,f.arrive,f.land));
 }
 // Only the final approach changes; the rest of version 41 retains its original gait.
 const spanX=d=>mix(angles.span.x0,angles.span.x1,(d-cut1)/(cut2-cut1))+43*smooth(seg(d,cut2-175,cut2));
 function continuousGait(distance,dir,angle,deform=()=>0){
   const pose=CellarMotion.walk(distance/routeDistance,P(0,0),P(routeDistance,0),dir);
   const map=d=>angle===angles.span?spanX(d):mix(angle.x0,angle.x1,(d-angle.d0)/(angle.d1-angle.d0));
   const pos=map(distance),scale=mix(angle.scale0,angle.scale1,seg(distance,angle.d0,angle.d1));
   pose.scale=scale;pose.center=P(pos,angle.floor(pos)+deform(pos));
   pose.feet=pose.feet.map(f=>{const x=map(f.x);return P(x,angle.floor(x)+deform(x)+f.y*scale/.59)});
   pose.bob=(pose.bob||0)*scale/.59;
   return pose;
 }
 function continuation(p,dir,vw,vh,now,mobile){
   const f=route2,inRoom=p<f.cross,inBridge=p>=f.cross&&p<f.arrive,inReservoir=p>=f.arrive;
   visibility(upper,false);visibility(shaft,false);visibility(room,inRoom);visibility(middle,inBridge);visibility(reservoir,inReservoir);
   stage.classList.remove('lift-shaft-view');stage.classList.add('talatala-view');
   panel.inert=!inRoom;skills.inert=!inReservoir;topRig.node.style.display='none';
   const s=Math.max(vw/1190,vh/683);
   let pose,message;
   if(inRoom){
     const distance=distanceAt(p);
     pose=continuousGait(distance,dir,angles.approach);
     // Track the approach into the black mouth. The camera moves only
     // as a consequence of the character's position.
     camera(room,vw,vh,1214,683,s,pose.center.x,341.5);
     platform(roomRig,lowerDeck.x,lowerDeck.y,DECK_W,-24,1954);
     draw(room,roomActor,roomLight,pose,now);
     message='Onto the rope bridge';
   }else if(inBridge){
     const distance=distanceAt(p),x=spanX(distance);
     const load=.75+1.25*Math.pow(Math.sin(Math.PI*distance/48),2);
     const d=xx=>bridgeDeflection(xx,x,load);
     pose=continuousGait(distance,dir,angles.span,d);
     paintBridge(x,load);
     camera(middle,vw,vh,1214,683,s,pose.center.x,341.5);
     draw(middle,middleActor,middleLight,pose,now);
     message='Across the underground water';
   }else{
     if(p<f.land){pose=continuousGait(distanceAt(p),dir,angles.exit);message='Stepping onto stone'}
     else if(p<f.read){pose=pathWalk(smooth(seg(p,f.land,f.read)),230,458,dir,landingFloor,()=>0,()=>.49);message='Entering Mahatala'}
     else if(p<f.hold){pose=pathWalk(1,457,458,dir,landingFloor,()=>0,()=>.49);pose.flip=1;message='Skills & Tools'}
     else{pose=pathWalk(smooth(seg(p,f.hold,f.end)),458,654,dir,landingFloor,()=>0,()=>.49);message=p>f.end-.015?'At the underground ferry':'Towards the ferry'}
     const reading=smooth(seg(p,f.land,f.read))*(1-smooth(seg(p,f.hold,f.end)));
     // Mobile readers see the full inscription rather than a cut-off
     // portion of it; the camera gently settles on the wall.
     const sr=mobile?mix(s,Math.min(s,vw/448),reading):s;
     camera(reservoir,vw,vh,1214,683,sr,mix(pose.center.x,665,reading),341.5);
     const lamp=draw(reservoir,reservoirActor,reservoirLight,pose,now);
     water.style.setProperty('--wx',lamp.x+'px');water.style.setProperty('--water-light',String(.83+.17*Math.sin(now/380)));
   }
   // Deliberate match cuts, not fades that obscure or repeat the action.
   gate.style.opacity=0;
   return message;
 }
 function reset(){
   stage.classList.remove('talatala-view','lift-shaft-view');
   visibility(shaft,false);visibility(room,false);visibility(middle,false);visibility(reservoir,false);skills.inert=true;panel.inert=true;
   platform(topRig,upperDeck.x,upperDeck.y,DECK_W,151,0);
   shadowMap.get(upper)?.forEach(e=>e.style.opacity=0);
 }
 function render(p,dir,vw,vh,now,mobile){
   if(p>=route2.entry)return continuation(p,dir,vw,vh,now,mobile);
   visibility(middle,false);visibility(reservoir,false);skills.inert=true;
   const f=phases,inUpper=p<f.upperEnd,inShaft=p>=f.upperEnd&&p<f.shaftEnd,inRoom=p>=f.shaftEnd;
   visibility(upper,inUpper);visibility(shaft,inShaft);visibility(room,inRoom);
   stage.classList.toggle('lift-shaft-view',inShaft);stage.classList.toggle('talatala-view',!inUpper);
   panel.inert=!inRoom||p<f.off;
   topRig.node.style.display=inUpper?'block':'none';
   let pose,message;
   if(inUpper){
     const edge=P(3543,570);
     let deck=upperDeck.y;
     if(p<f.edge){pose=walk(smooth(seg(p,f.start,f.edge)),P(3440,570),edge,dir);message='Approaching the pulley lift'}
     else if(p<f.board){pose=walk(smooth(seg(p,f.edge,f.board)),edge,upperDeck,dir);message='Stepping onto the platform'}
     else{const q=smooth(seg(p,f.board+.025,f.upperEnd));deck=mix(upperDeck.y,770,q);pose=idle(P(upperDeck.x,deck),1);message=dir<0?'Rising on the lift':'Descending into the shaft'}
     platform(topRig,upperDeck.x,deck,DECK_W,151,deck-upperDeck.y);
     const s=Math.max(vw/1190,vh/683);camera(upper,vw,vh,Corridor.width,683,s,pose.center.x+(vw/s)*(mobile?.08:.13),341.5);
     draw(upper,upperActor,upperLight,pose,now);
   }else if(inShaft){
     const q=smooth(seg(p,f.upperEnd,f.shaftEnd)),y=mix(560,1730,q);
     pose=idle(P(678,y),1);platform(shaftRig,678,y,DECK_W,-80,y-560+200);
     const s=Math.max(vw/1190,vh/683);
     // A camera that tracks less than the hoist's full travel: the deck
     // visibly moves downward through the frame past fixed guide sockets.
     // The composition remains deterministic (including reverse scroll).
     const frameOffset=mix(22,178,q);
     camera(shaft,vw,vh,1366,2049,s,678,y-frameOffset);
     draw(shaft,shaftActor,shaftLight,pose,now);
     message=dir<0?'Ascending the shaft':'Descending to Talatala';
   }else{
     let deck=lowerDeck.y;
     if(p<f.land){deck=mix(105,lowerDeck.y,smooth(seg(p,f.shaftEnd,f.land)));pose=idle(P(lowerDeck.x,deck),1);message='The lift approaches the landing'}
     else if(p<f.off){pose=walk(smooth(seg(p,f.land,f.off)),lowerDeck,lowerWalk,dir);message='Stepping off the lift'}
     else if(p<f.read){pose=walk(smooth(seg(p,f.off,f.read)),lowerWalk,readAt,dir);message='Into Talatala'}
     else if(p<f.hold){pose=idle(readAt,1);message='Leadership Philosophy'}
     else{pose=walk(smooth(seg(p,f.hold,f.end)),readAt,bridge,dir);message=p>f.end-.012?'At the bridge':'Towards the bridge'}
     platform(roomRig,lowerDeck.x,deck,DECK_W,-24,deck+1370);
     const s=Math.max(vw/1190,vh/683);
     const focus=mix(pose.center.x,720,smooth(seg(p,f.off,f.read))*(1-smooth(seg(p,f.hold,f.end))));
     camera(room,vw,vh,1214,683,s,focus,341.5);
     draw(room,roomActor,roomLight,pose,now);
   }
   gate.style.opacity=Math.max(blackout(p,f.upperEnd,.045),blackout(p,f.shaftEnd,.055));
   return message;
 }
 reset();return {phases,render,reset};
})();
