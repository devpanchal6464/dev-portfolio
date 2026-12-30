// A single painted body, separated at natural garment seams. All segments
// rotate at fixed length; body and head use one fixed scale at all heights.
window.LadderRig=(()=>{
  const P=(x,y)=>({x,y}),mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>{t=clamp(t);return t*t*(3-2*t);},soft=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
  // Match the walking atlas's 26-world-unit head and standing proportions.
  // The ladder drawing has a different native resolution, so share physical
  // proportions rather than reusing the walking atlas's pixel scale.
  const S=.275,K=S/.245,ROOT=83,SHIFT=0,img=new Image();img.src='assets/actor/ladder-rear.webp';
  const part=(a,b,poly)=>({a:P(...a),b:b?P(...b):null,poly});
  const pieces={
    torso:part([255,367],null,[[208,139],[211,131],[211,40],[302,39],[303,129],[311,143],[326,151],[324,190],[311,213],[304,250],[307,292],[322,343],[317,369],[290,385],[249,378],[202,371],[183,350],[196,305],[194,254],[186,211],[188,151]]),
    lU:part([202,167],[105,168],[[212,150],[219,197],[194,214],[156,205],[112,192],[96,181],[95,155],[107,144],[145,151],[178,151],[191,148]]),
    lF:part([105,168],[119,87],[[79,165],[81,145],[90,116],[101,88],[104,78],[133,80],[140,88],[132,106],[120,146],[118,168],[107,183],[87,178]]),
    lH:part([125,66],null,[[102,51],[139,49],[146,64],[146,75],[132,90],[105,92],[103,72]]),
    rU:part([306,167],[407,167],[[297,145],[332,149],[371,151],[398,146],[415,157],[421,179],[408,193],[370,206],[325,213],[296,196]]),
    rF:part([407,167],[391,87],[[387,81],[408,79],[413,100],[421,134],[429,166],[416,181],[398,179],[391,155],[379,109],[380,90]]),
    rH:part([386,66],null,[[366,51],[407,49],[410,83],[400,91],[376,90],[365,72]]),
    lT:part([224,360],[155,493],[[183,339],[245,345],[267,374],[251,417],[215,455],[183,498],[164,521],[139,519],[127,495],[140,453],[160,405]]),
    lS:part([155,493],[172,679],[[132,467],[178,478],[187,508],[178,542],[188,600],[198,657],[194,687],[146,694],[142,668],[145,634],[137,586],[129,539],[128,493]]),
    lShoe:part([168,717],null,[[147,672],[193,672],[196,709],[191,721],[142,720],[140,704]]),
    rT:part([280,360],[296,516],[[252,347],[317,342],[327,393],[327,444],[327,507],[320,543],[275,544],[264,519],[257,470],[248,422],[244,381]]),
    rS:part([296,516],[310,679],[[273,493],[323,489],[334,529],[331,590],[337,639],[337,681],[291,691],[283,670],[276,621],[271,566],[269,530]]),
    rShoe:part([314,717],null,[[288,673],[331,671],[340,701],[341,716],[333,722],[285,720],[286,695]])
  };
  const len=k=>Math.hypot(pieces[k].b.x-pieces[k].a.x,pieces[k].b.y-pieces[k].a.y)*S;
  const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function clip(ctx,poly){ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();}
  function stamp(ctx,key,p,angle=0){const r=pieces[key];ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.scale(S,S);ctx.translate(-r.a.x,-r.a.y);clip(ctx,r.poly);ctx.drawImage(img,0,0);ctx.restore();}
  function bone(ctx,key,a,b,project=false){const r=pieces[key],srcAngle=Math.atan2(r.b.y-r.a.y,r.b.x-r.a.x),angle=Math.atan2(b.y-a.y,b.x-a.x);
   if(!project){stamp(ctx,key,a,angle-srcAngle);return;}
   // Depth foreshortening: the knee bends toward the cliff, not sideways.
   // Never enlarge a limb. Only its screen projection shortens.
   const projected=clamp(length(a,b)/len(key),.16,1);
   ctx.save();ctx.translate(a.x,a.y);ctx.rotate(angle);ctx.scale(S*projected,S);ctx.rotate(-srcAngle);ctx.translate(-r.a.x,-r.a.y);clip(ctx,r.poly);ctx.drawImage(img,0,0);ctx.restore();
  }
  // A 3D bend toward the rock is foreshortened in the rear view. Build one
  // continuous projected joint from the line between its two endpoints.
  // No elbow branch selection: a left or right elbow cannot suddenly flip.
  function projectedJoint(a,b,l1,l2,side,arm){
    const d=length(a,b),total=l1+l2,r=l1/total;
    const base=P(mix(a.x,b.x,r),mix(a.y,b.y,r));
    const flex=Math.sqrt(Math.max(0,1-(Math.min(d,total)/total)**2));
    const dx=side*(arm?16:4.7)*flex,dy=(arm?13:-3)*flex;
    // Restrict the projected bones to their true physical lengths.
    let low=0,high=1;
    for(let n=0;n<12;n++){
      const k=(low+high)/2,p=P(base.x+dx*k,base.y+dy*k);
      if(length(a,p)<=l1&&length(p,b)<=l2)low=k;else high=k;
    }
    return P(base.x+dx*low,base.y+dy*low);
  }
  // Coordinates taken from the actual rung top surfaces, in 1024x1536 artwork.
  const originalRungs=[
    [280,340,596],[291,358,638],[300,369,685],[309,378,735],
    [318,387,783],[328,397,832],[337,408,881],[346,419,932],
    [355,429,983],[365,439,1038],[375,451,1093],[384,464,1147],[398,478,1216]
  ];
  // The actual timber is the contact surface. No painted-in extra rungs.
  const rung=originalRungs, LAST=rung.length-1;
  const at=(n,i)=>{const r=rung[clamp(n,0,LAST)];return P(mix(r[0],r[1],i?.70:.30),r[2]-(n===LAST?0:5));};
  function rail(y,i){
    y=clamp(y,rung[0][2],rung[LAST][2]);
    let j=0;while(j<rung.length-2&&y>rung[j+1][2])j++;
    const a=rung[j],b=rung[j+1],q=(y-a[2])/(b[2]-a[2]);
    return P(mix(a[i],b[i],q)+(i?-2:2),y);
  }
  function decorate(){} // Never modify the approved painting.
  const move=(a,b,f,i,hand)=>{
    const t=soft(f),lift=Math.sin(t*Math.PI)**2;
    return P(mix(a.x,b.x,t)+(i?1:-1)*lift*(hand?2:3.2),mix(a.y,b.y,t)-lift*(hand?0:5));
  };
  function build(feet,hands,f,k,handMoving,footMoving,lead){
    const x=(feet[0].x+feet[1].x)/2,y=(feet[0].y+feet[1].y)/2;
    const hip=P(x,y-ROOT);
    const lean=-.10;
    return constrained(x,y,hip,lean,hands,feet,f,k,handMoving,footMoving,lead);
  }
  // One foot at a time, each landing on a real rung. Both feet briefly
  // share the rung before the next descent. Hands grip the two rails.
  function state(n,half){
    const lead=n%2,other=1-lead,feet=[at(n,0),at(n,1)];
    if(half)feet[lead]=at(n+1,lead);
    const hands=feet.map((p,i)=>rail(p.y-124,i));
    return {feet,hands,lead:half?other:lead};
  }
  const STEPS=(LAST-2)*2;
  function pose(q){
    const t=clamp(q)*STEPS,k=Math.min(STEPS-1,Math.floor(t)),f=t-k,n=1+Math.floor(k/2),half=k%2;
    const a=state(n,half),b=half?state(n+1,0):state(n,1),lead=a.lead;
    const feet=a.feet.slice(),hands=a.hands.slice();
    const hm=clamp((f-.04)/.43),fm=clamp((f-.38)/.59);
    hands[lead]=move(a.hands[lead],b.hands[lead],hm,lead,true);
    feet[lead]=move(a.feet[lead],b.feet[lead],fm,lead,false);
    return build(feet,hands,f,k,hm,fm,lead);
  }
  function handJoint(hand,i,handMoving,lead){
    const pre=i?'r':'l',roll=i===lead?(i?1:-1)*Math.sin(soft(handMoving)*Math.PI)**2*.10:0;
    const dx=(pieces[pre+'F'].b.x-pieces[pre+'H'].a.x)*S,dy=(pieces[pre+'F'].b.y-pieces[pre+'H'].a.y)*S;
    return {wrist:P(hand.x+dx*Math.cos(roll)-dy*Math.sin(roll),hand.y+dx*Math.sin(roll)+dy*Math.cos(roll)),roll};
  }
  function constrained(hfx,y,hip,lean,hands,feet,f,k,handMoving,footMoving,lead){
    const rotate=(x,y)=>P(K*(x*Math.cos(lean)-y*Math.sin(lean)),K*(x*Math.sin(lean)+y*Math.cos(lean)));
    const offsets=[rotate(-7.5,-1),rotate(6,-1)],shoulders=[rotate(-13,-49),rotate(12.5,-49)];
    let lo=-Infinity,hi=Infinity;
    for(let i=0;i<2;i++){
      const pre=i?'r':'l',a=P(feet[i].x,feet[i].y-9.5*K),w=handJoint(hands[i],i,handMoving,lead).wrist;
      const maxLeg=len(pre+'T')+len(pre+'S')-.4,maxArm=len(pre+'U')+len(pre+'F')-.4;
      const legY=Math.sqrt(Math.max(1,maxLeg**2-(a.x-hip.x-offsets[i].x)**2));
      const armY=Math.sqrt(Math.max(1,maxArm**2-(w.x-hip.x-shoulders[i].x)**2));
      lo=Math.max(lo,a.y-offsets[i].y-legY,w.y-shoulders[i].y-armY);
      hi=Math.min(hi,a.y-offsets[i].y+legY,w.y-shoulders[i].y+armY);
    }
    if(lo<=hi)hip.y=clamp(hip.y,lo,hi);
    else hip.y=(lo+hi)/2;
    return {ground:P(hfx,y),hip,lean,hands,feet,phase:f,index:k,handMoving,footMoving,lead};
  }
  function entry(q){
    const t=clamp(q),goal=state(1,0),start=[P(302,615),P(329,615)];
    const a=clamp(t/.58),b=clamp((t-.42)/.58);
    const feet=[move(start[0],goal.feet[0],a,0,false),move(start[1],goal.feet[1],b,1,false)];
    return build(feet,goal.hands,t,100,0,t<.5?a:b,t<.5?0:1);
  }
  function exit(q){
    const t=clamp(q),start=state(LAST-1,0),goal=[at(LAST,0),at(LAST,1)];
    const a=clamp((t-.05)/.53),b=clamp((t-.45)/.55);
    const feet=[move(start.feet[0],goal[0],a,0,false),move(start.feet[1],goal[1],b,1,false)];
    const hands=start.hands.map((p,i)=>move(p,rail(goal[i].y-124,i),i?b:a,i,true));
    return build(feet,hands,t,101,t<.5?a:b,t<.5?a:b,t<.5?0:1);
  }
  function draw(ctx,p,shadow){
    if(!img.complete||!img.naturalWidth)return false;
    const {hip,lean,hands,feet}=p;
    const local=(x,y)=>P(hip.x+K*(x*Math.cos(lean)-y*Math.sin(lean)),hip.y+K*(x*Math.sin(lean)+y*Math.cos(lean)));
    const legs=[],arms=[];
    for(let i=0;i<2;i++){
      const pre=i?'r':'l',s=local(i?12.5:-13,-49),h=local(i?6:-7.5,-1),ankle=P(feet[i].x,feet[i].y-9.5*K),{wrist,roll}=handJoint(hands[i],i,p.handMoving,p.lead);
      const k1=projectedJoint(h,ankle,len(pre+'T'),len(pre+'S'),i?1:-1,false);
      const el=projectedJoint(s,wrist,len(pre+'U'),len(pre+'F'),i?1:-1,true);
      const fs=i===p.lead?Math.sin(soft(p.footMoving)*Math.PI)**2:0;
      legs.push({pre,h,k:k1,ankle,foot:feet[i],roll:(i?1:-1)*fs*.09});
      arms.push({pre,s,el,wrist,hand:hands[i],roll});
      if(i!==p.lead||p.footMoving===0||p.footMoving===1)shadow(feet[i].x,feet[i].y+1,8,1.7,.42);
      if(i!==p.lead||p.handMoving===0||p.handMoving===1)shadow(hands[i].x,hands[i].y+1,4,1.8,.36);
    }
    for(const l of legs){bone(ctx,l.pre+'S',l.k,l.ankle,true);bone(ctx,l.pre+'T',l.h,l.k,true);stamp(ctx,l.pre+'Shoe',l.foot,l.roll);}
    for(const a of arms){bone(ctx,a.pre+'F',a.el,a.wrist,true);bone(ctx,a.pre+'U',a.s,a.el,true);stamp(ctx,a.pre+'H',a.hand,a.roll);}
    stamp(ctx,'torso',hip,lean);
    return true;
  }
  return {pose,entry,exit,draw,decorate};
})();
