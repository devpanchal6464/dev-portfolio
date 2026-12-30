(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const stage=$('stage'),camera=$('camera'),person=$('person'),actor=$('actor'),shadow=$('shadow'),homePanel=$('homePanel'),aboutPanel=$('aboutPanel'),guide=$('guide'),guideText=$('guideText'),indicator=$('indicator'),achievementCamera=$('achievementCamera'),achievementPanel=$('achievementPanel'),gatePassage=$('gatePassage'),caseCamera=$('caseCamera'),casePanel=$('casePanel'),hatchLid=$('hatchLid'),actionActor=$('actionActor'),lanternActor=$('lanternActor'),lanternLight=$('lanternLight');
  const mq=matchMedia('(max-width:650px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, ease=t=>{t=clamp(t);return t*t*(3-2*t);},seg=(p,a,b)=>clamp((p-a)/(b-a));
  
  const scene={w:1024,h:1536},achievementScene={w:1366,h:683},archiveScene={w:Corridor.width,h:Corridor.height};
  const TOTAL=24.5,achStop=2.15,caseWalkStart=2.23,caseSwap=2.78,caseArrival=2.89,caseStop=5.65,aboutStop=1.02,nextStart=1.16,stairsStart=1.36,gateStart=1.65,swap=1.77,passEnd=1.88;
  const terraceEnd={x:750,y:1215},stairs=[terraceEnd,{x:770,y:1190},{x:795,y:1170},{x:819,y:1148},{x:845,y:1126},{x:872,y:1103},{x:900,y:1080},{x:925,y:1058},{x:949,y:1037},{x:977,y:1011}];
  const gate={x:977,y:1011},insideGate={x:990,y:985},exitGate={x:82,y:510},arrival={x:230,y:618},achievementEnd={x:645,y:630},hatchEdge={x:1195,y:609},hatchCenter={x:1225,y:584};
  const motion=window.PaintMotion;person.appendChild(motion.canvas);window.LadderRig.decorate($('landscape'),camera);actor.style.display='none';shadow.style.display='none';
  for(const family of [["unified-action",8],["unified-book",4],["stairs-front",8],["stairs-bare",8],["door-act",6],["lantern-walk",8]])for(let i=0;i<family[1];i++){const im=new Image();im.src="assets/actor/"+family[0]+"-"+i+".webp";}
  function cel(node,family,frame,position,facing=1,scale=1,verticalCorrection=1){
    const asset='url("assets/actor/'+family+'-'+frame+'.webp")';
    if(node.style.backgroundImage!==asset)node.style.backgroundImage=asset;
    node.style.left=position.x+'px';node.style.top=position.y+'px';
    node.style.transform='translate(-50%,-100%) scale('+facing*scale+','+(scale*verticalCorrection)+')';
    node.style.opacity=1;
  }
  function stairFrame(q,numSteps){
    const progress=clamp(q)*numSteps,step=Math.floor(progress),u=progress-step;
    if(q<.015)return 0;
    if(q>.97)return 6;
    return step%2===0?(u<.25?0:u<.60?1:2):(u<.25?3:u<.60?4:5);
  }
  const start={x:175,y:575}, ladderTop={x:320,y:630},ladderBottom={x:441,y:1216},end={x:626,y:1235};
  const courtStairs=[exitGate,{x:94,y:529},{x:118,y:549},{x:146,y:567},{x:171,y:585},{x:201,y:603},arrival];
  const cellarLanding=CellarMotion.landing,cellarRest={x:475,y:570},cellarEnd={x:3440,y:570},hallStart=3.13;
  const corridorProgress=x=>mix(hallStart,caseStop,clamp((x-cellarRest.x)/(cellarEnd.x-cellarRest.x)));
  const stairRoof=document.createElement('div');stairRoof.className='stair-roof';caseCamera.appendChild(stairRoof);
  const floorShadow=document.createElement('div');floorShadow.className='ground-shadow';caseCamera.appendChild(floorShadow);
  const shoeShadows=[0,1].map(()=>{const el=document.createElement('div');el.className='cellar-shoe-shadow';caseCamera.appendChild(el);return el;});
  const murtiButtons=[...document.querySelectorAll('[data-case]')],caseHeading=$('caseHeading');
  let liftActive=false,selection=null,restTarget={...cellarRest},lanternPosition={...cellarRest},lanternFacing=1, p=0,raw=0,prevP=0,dir=1,started=performance.now(),lastTime=started,lastMove=started,currentFrame='',currentSection='',lastGuide='',autoplay=null,viewport={w:0,h:0},cameraPose=null,lastScrollAt=started;
  const scrollMax=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight);
  // Keep every scene's original physical scroll distance except the three
  // well-film shots. Compress that cinematic to 24% of its old distance;
  // the 36 authored cels and the reversible timeline remain intact.
  const FILM_START=19.05,FILM_END=23.57,FILM_SCROLL=.24;
  const filmUnits=(FILM_END-FILM_START)*FILM_SCROLL, scrollUnits=TOTAL-(FILM_END-FILM_START)+filmUnits;
  const unitAt=(progress)=>progress<=FILM_START?progress:progress<=FILM_END?FILM_START+(progress-FILM_START)*FILM_SCROLL:progress-(FILM_END-FILM_START)+filmUnits;
  const progressAt=(unit)=>unit<=FILM_START?unit:unit<=FILM_START+filmUnits?FILM_START+(unit-FILM_START)/FILM_SCROLL:unit+(FILM_END-FILM_START)-filmUnits;
  const progressFromScroll=()=>progressAt(clamp(scrollY/scrollMax())*scrollUnits);
  const scrollForProgress=progress=>scrollMax()*unitAt(progress)/scrollUnits;
  const destinations={home:0,about:aboutStop,achievements:achStop,'case-studies':3.19,leadership:7.59,skills:9.86,experience:14.42,testimonials:18.28,contact:24.5};
  function setSection(section){
    if(currentSection===section)return;
    currentSection=section;
    document.querySelectorAll('#portfolioNav a').forEach(a=>a.dataset.dest===section?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  }
  const menuToggle=$('menuToggle'),nav=$('portfolioNav'),header=menuToggle.closest('.navigation'),menuMedia=matchMedia('(max-width:1100px)');
  function setMenu(open,focusToggle=false){
    header.classList.toggle('menu-open',open);
    menuToggle.setAttribute('aria-expanded',String(open));
    menuToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    if(focusToggle)menuToggle.focus();
  }
  menuToggle.addEventListener('click',()=>setMenu(!header.classList.contains('menu-open')));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false);});
  document.addEventListener('pointerdown',e=>{if(!header.contains(e.target))setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('menu-open'))setMenu(false,true);});
  menuMedia.addEventListener('change',()=>setMenu(false));
  function measure(initial){
    viewport={w:stage.clientWidth,h:stage.clientHeight};cameraPose=null;
    for(const panel of [homePanel,aboutPanel,achievementPanel,casePanel]){const target=panel===casePanel?caseCamera:mq.matches?stage:panel===achievementPanel?achievementCamera:camera;if(panel.parentElement!==target)target.appendChild(panel);}
    for(const [name,progress] of Object.entries(destinations)){const anchor=$(name);if(anchor)anchor.style.top=scrollForProgress(progress)+'px';}
    raw=progressFromScroll();if(initial===true){p=raw;prevP=raw;}
  }
  addEventListener('resize',measure,{passive:true});mq.addEventListener('change',measure);
  addEventListener('scroll',()=>{raw=progressFromScroll();lastScrollAt=performance.now();},{passive:true});
  function go(dest){
    if(!(dest in destinations))return;const target=scrollForProgress(destinations[dest]);if(reduced.matches){scrollTo(0,target);return;}
    const distance=Math.abs(target-scrollY);
    autoplay={from:scrollY,to:target,start:performance.now(),duration:Math.max(850,Math.min(8500,900+distance*1.25))};
  }
  window.addEventListener('manuscriptopen',()=>{autoplay=null;});
  // Physical book approach; scroll controls the journey, click controls this short interaction.
  window.approachManuscript=(book,callback)=>{
    if(selection||p<hallStart||book.getAttribute("aria-hidden")==="true")return false;
    autoplay=null;
    const bookX=Number(book.dataset.approachX||480), floor=570;const facing=bookX>=lanternPosition.x?1:-1,target=clamp(bookX-facing*85,cellarRest.x,cellarEnd.x);
    selection={from:{...lanternPosition},to:{x:target,y:floor},facing,start:performance.now(),duration:reduced.matches?0:Math.max(650,Math.min(3000,Math.abs(target-lanternPosition.x)*4+400)),callback,done:false};
    casePanel.classList.add('approaching');return true;
  };
  window.cancelManuscriptApproach=()=>{selection=null;restTarget={...lanternPosition};casePanel.classList.remove('approaching');};

  document.querySelectorAll('[data-dest]').forEach(el=>el.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();go(el.dataset.dest);}));
  for(const event of ['wheel','touchstart','pointerdown','keydown'])addEventListener(event,e=>{if(event==='keydown'&&!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))return;autoplay=null;},{passive:true});
  function route(t){
    if(t<.155)return {x:mix(start.x,276,ease(seg(t,.055,.155))),y:mix(start.y,603,ease(seg(t,.055,.155))),type:'walkTop'};
    if(t<.203){const q=seg(t,.155,.203);return {x:mix(276,314,ease(q)),y:mix(603,615,ease(q)),type:'mount',q};}
    if(t<.29){const q=seg(t,.203,.29),climb=window.LadderRig.entry(q);return {...climb.ground,type:'climb',climb};}
    if(t<.79){const q=seg(t,.29,.79),climb=motion.limbPose(q);return {...climb.ground,type:'climb',climb};}
    if(t<.84){const q=seg(t,.79,.84),climb=window.LadderRig.exit(q);return {...climb.ground,type:'climb',climb};}
    if(t<.875){const q=seg(t,.84,.875);return {x:mix(438,480,ease(q)),y:mix(1216,1228,ease(q)),type:'dismount',q};}
    return {x:mix(480,626,ease(seg(t,.875,.955))),y:mix(1228,1235,ease(seg(t,.875,.955))),type:'walkBottom'};
  }
  // Camera travels on its own continuous path, rather than snapping from
  // the walking/mount cel's foot anchor to the first rung's ground anchor.
  // Monotone Hermite interpolation keeps the shot and its velocity continuous.
  function track(p,keys){
    const slopes=keys.slice(0,-1).map((k,i)=>(keys[i+1][1]-k[1])/(keys[i+1][0]-k[0]));
    const tangent=i=>i===0||i===keys.length-1?0:slopes[i-1]*slopes[i]<=0?0:2/(1/slopes[i-1]+1/slopes[i]);
    let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++;
    const a=keys[i],b=keys[i+1],h=b[0]-a[0],t=clamp((p-a[0])/h),t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*h*tangent(i)+(-2*t3+3*t2)*b[1]+(t3-t2)*h*tangent(i+1);
  }
  const cameraYKeys=[[0,575],[.06,577],[.155,603],[.203,620],[.29,644],[.79,1154],[.84,1216],[.90,1233],[.97,1243],[1,1243]];
  const cameraXKeys=[[0,175],[.06,177],[.155,276],[.203,321],[.29,336],[.79,441],[.84,441],[.90,545],[.97,587],[1,587]];
  const smoother=t=>{t=clamp(t);return t*t*t*(t*(6*t-15)+10);};
  function render(now){
    const dt=Math.min(60,now-lastTime);lastTime=now;
    if(autoplay){
      const t=clamp((now-autoplay.start)/autoplay.duration);
      // Mostly constant travel, eased on launch and landing so it never jumps.
      const curve=(1-Math.cos(Math.PI*t))/2;
      scrollTo(0,mix(autoplay.from,autoplay.to,curve));raw=progressFromScroll();if(t===1)autoplay=null;
    }
    // Wheel input still determines the destination and stays reversible.
    // In the well sequence, meter the rendered playhead instead of forcing
    // the visitor to perform extra scroll gestures to see each painted cel.
    const smooth=reduced.matches?1:1-Math.exp(-dt/65);
    let next=mix(p,raw,smooth);
    const cinematicStart=FILM_START,cinematicEnd=24.30;
    if(!reduced.matches && !autoplay && Math.abs(raw-p)<7){
      if(next>p && next>cinematicStart && p<cinematicEnd){
        next=Math.min(next,Math.max(p,cinematicStart)+dt*.00105);
      }else if(next<p && next<cinematicEnd && p>cinematicStart){
        next=Math.max(next,Math.min(p,cinematicEnd)-dt*.00105);
      }
    }
    p=next;
    if(Math.abs(p-raw)<.00005)p=raw;
    window.RasatalSound?.setProgress(p);
    const delta=p-prevP;if(Math.abs(delta)>.000025){dir=delta>0?1:-1;lastMove=now;}prevP=p;
    if(p>=caseStop){
      if(!liftActive){liftActive=true;selection=null;casePanel.classList.remove('approaching');}
      stage.classList.add('chapter-view','cellar-view');stage.classList.remove('courtyard-view');
      camera.style.visibility='hidden';achievementCamera.style.visibility='hidden';person.style.opacity=0;actionActor.style.opacity=0;
      homePanel.style.opacity=0;homePanel.inert=true;aboutPanel.style.opacity=0;aboutPanel.inert=true;achievementPanel.style.opacity=0;achievementPanel.inert=true;
      casePanel.inert=true;casePanel.style.pointerEvents='none';for(const b of murtiButtons){b.tabIndex=-1;b.setAttribute('aria-hidden','true')}
      floorShadow.style.opacity=0;shoeShadows.forEach(s=>s.style.opacity=0);
      const message=p>=10.28?RasatalaJourney.render(p,dir,viewport.w,viewport.h,now,mq.matches):(RasatalaJourney.reset(),LiftJourney.render(p,dir,viewport.w,viewport.h,now,mq.matches));
      if(message!==lastGuide){lastGuide=message;guideText.textContent=message}
      guide.style.opacity=1;indicator.style.top=(p/TOTAL*100).toFixed(2)+'%';
      setSection(p<7.23?'case-studies':p<9.36?'leadership':p<13.92?'skills':p<16.87?'experience':p<23.57?'testimonials':'contact');
      requestAnimationFrame(render);return;
    }else if(liftActive){liftActive=false;RasatalaJourney.reset();LiftJourney.reset();cameraPose=null;}
    const moving=now-lastMove<160&&p>.035&&p<.97;
    const oldP=Math.min(p,1), entering=p>=swap,inCase=p>=caseSwap;
    let pose=route(oldP,now,moving);
    const mobile=mq.matches, vw=viewport.w,vh=viewport.h;
    // The camera is independent of the artwork and the actor's world-space
    // route. Keep the Home establishing shot, push in for the ladder,
    // then travel right during the descent and pull back into the About shot.
    const chap=inCase?archiveScene:achievementScene;
    const activeScene=entering?chap:scene;
    const base=inCase?Math.max(vw/1190,vh/683):mobile?Math.max(vw/activeScene.w,vh/(entering?690:780)):entering?vw/chap.w:Math.max(vw/scene.w,vh/720);
    const shotZoom=track(oldP,[[0,0],[.035,0],[.155,.035],[.29,.12],[.50,.23],[.72,.22],[.85,.13],[.99,.02],[1,.02]]);
    // Wider displays need additional headroom, not a larger heading.
    const maxEndZoom=Math.max(0,Math.min(.025,vh/(base*505)-1));
    const desktopZoom=mix(shotZoom,maxEndZoom,smoother(seg(oldP,.72,.99)));
    let zoom=reduced.matches?0:mobile?.085*smoother(seg(oldP,.065,.34))*(1-smoother(seg(oldP,.68,.98))):desktopZoom;
    let tx=track(oldP,cameraXKeys),ty=track(oldP,cameraYKeys);
    let gait=null;
    if(p>=nextStart&&!entering){
      if(p<stairsStart)gait=motion.walkAt(ease(seg(p,nextStart,stairsStart)),end,terraceEnd,dir,false,now);
      else if(p<gateStart)gait=motion.stairsAt(seg(p,stairsStart,gateStart),stairs,dir);
      else gait=motion.walkAt(seg(p,gateStart,swap),gate,insideGate,dir,false,now);
      if(gait){tx=gait.center.x;ty=gait.center.y;}else{tx=end.x;ty=end.y;}
      zoom+=reduced.matches?0:.18*smoother(seg(p,nextStart,gateStart))+.42*smoother(seg(p,gateStart,swap));
    }else if(inCase){
      if(p<3.02)gait=CellarMotion.descent(seg(p,caseSwap,3.02));
      else if(p<3.044)gait=CellarMotion.turn(seg(p,3.02,3.044),dir);
      else if(p<hallStart)gait=CellarMotion.walk(seg(p,3.044,hallStart),cellarLanding,cellarRest,dir);
      else gait=CellarMotion.walk(seg(p,hallStart,caseStop),cellarRest,cellarEnd,dir);
      if(selection){
        const t=selection.duration?clamp((now-selection.start)/selection.duration):1;
        gait=CellarMotion.walk(smoother(t),selection.from,selection.to,1,t>=.999,selection.facing);
      }
      tx=gait.center.x;ty=gait.center.y;
      zoom=0;
    }else if(entering){
      if(p>=caseWalkStart)gait=motion.walkAt(ease(seg(p,caseWalkStart,2.48)),achievementEnd,hatchEdge,dir,false,now);
      else if(p<passEnd)gait=motion.stairsAt(seg(p,swap,passEnd),courtStairs,dir);
      else gait=motion.walkAt(ease(seg(p,1.90,2.09)),arrival,achievementEnd,dir,false,now);
      tx=gait.center.x;ty=gait.center.y;if(p>2.48){tx=mix(hatchEdge.x,hatchCenter.x,ease(seg(p,2.68,caseSwap)));ty=hatchEdge.y;}
      zoom=reduced.matches?0:.21*(1-smoother(seg(p,swap,2.10)))+.32*smoother(seg(p,caseWalkStart,caseSwap));
    }
    const fittedChapter=base;
    const desiredScale=fittedChapter*(1+zoom);
    const worldWidth=vw/desiredScale,worldHeight=vh/desiredScale;
    let x,y;
    if(!entering){
      const homeY=Math.max(0,620-worldHeight*.79);
      const aboutY=clamp(1246-worldHeight*.985,0,scene.h-worldHeight);
      const follow=clamp(ty-worldHeight*.69,0,scene.h-worldHeight);
      y=mix(homeY,follow,smoother(seg(oldP,.035,.28)));
      y=mix(y,aboutY,smoother(seg(oldP,.73,.98)));
      const pan=track(oldP,[[0,0],[.155,.05],[.29,.18],[.50,.56],[.73,.92],[.90,1],[1,1]]);
      x=mobile?clamp(tx-worldWidth*.45,0,scene.w-worldWidth):Math.max(0,scene.w-worldWidth)*pan;
      if(mobile)y=clamp(ty-worldHeight*.52,0,scene.h-worldHeight);
      if(p>=nextStart){
        const turn=smoother(seg(p,nextStart,gateStart));
        y=mix(y,clamp(ty-worldHeight*.72,0,scene.h-worldHeight),turn);
        x=mix(x,clamp(tx-worldWidth*.50,0,scene.w-worldWidth),turn);
      }
    }else if(inCase){
      x=clamp(tx-worldWidth*(mobile?.42:.37),0,Math.max(0,chap.w-worldWidth));
      // Keep the whole stair and wall height in view; no floating character
      // or sudden change of scale on the landing.
      y=clamp((chap.h-worldHeight)*.65,0,Math.max(0,chap.h-worldHeight));
    }else{
      // A new painted courtyard is revealed as the camera emerges from the arch.
      const settle=inCase?smoother(seg(p,caseSwap,3.20))*(selection?1-.68*smoother(seg(selection.duration?clamp((now-selection.start)/selection.duration):1,.68,1)):1):smoother(seg(p,swap,2.10))*(1-smoother(seg(p,caseWalkStart,caseSwap)));
      x=mobile?clamp(tx-worldWidth*.4,0,chap.w-worldWidth):mix(clamp(tx-worldWidth*.38,0,chap.w-worldWidth),Math.max(0,chap.w-worldWidth)*(inCase?.85:.5),settle);
      y=mobile?clamp(ty-worldHeight*.5,0,chap.h-worldHeight):mix(clamp(ty-worldHeight*.70,0,chap.h-worldHeight),inCase?Math.max(0,(chap.h-worldHeight)*.65):Math.max(0,(chap.h-worldHeight)*.48),settle);
    }
    const cx=x+worldWidth/2,cy=y+worldHeight/2,sceneName=inCase?'archive':entering?'achievement':'original';
    if(!cameraPose||cameraPose.scene!==sceneName||reduced.matches||inCase)cameraPose={x:cx,y:cy,s:desiredScale,scene:sceneName};
    else{const f=1-Math.exp(-dt/75);cameraPose.x=mix(cameraPose.x,cx,f);cameraPose.y=mix(cameraPose.y,cy,f);cameraPose.s=mix(cameraPose.s,desiredScale,f);}
    const scale=cameraPose.s;
    const scaleY=inCase?scale:entering&&!mobile?Math.max(scale,vh/chap.h):scale;
    stage.style.setProperty('--court-correction',String(scale/scaleY));
    x=activeScene.w<vw/scale?(activeScene.w-vw/scale)/2:clamp(cameraPose.x-vw/scale/2,0,Math.max(0,activeScene.w-vw/scale));
    y=activeScene.h<vh/scaleY?(activeScene.h-vh/scaleY)/2:clamp(cameraPose.y-vh/scaleY/2,0,Math.max(0,activeScene.h-vh/scaleY));
    stage.classList.toggle('chapter-view',entering);stage.classList.toggle('courtyard-view',entering&&!inCase);stage.classList.toggle('cellar-view',inCase);
    const activeCamera=inCase?caseCamera:entering?achievementCamera:camera;
    if(person.parentElement!==activeCamera)activeCamera.appendChild(person);
    camera.style.visibility=entering?'hidden':'visible';
    achievementCamera.style.visibility=entering&&!inCase?'visible':'hidden';caseCamera.style.visibility=inCase?'visible':'hidden';caseCamera.setAttribute('aria-hidden',String(!inCase));
    achievementCamera.setAttribute('aria-hidden',String(!entering||inCase));
    activeCamera.style.transform='translate3d('+(-x*scale).toFixed(2)+'px,'+(-y*scaleY).toFixed(2)+'px,0) scale('+scale.toFixed(5)+','+scaleY.toFixed(5)+')';
    const darkness=smoother(seg(p,gateStart+.025,swap-.009))*(1-smoother(seg(p,swap+.009,passEnd)));
    const archiveDark=smoother(seg(p,2.711,caseSwap-.003))*(1-smoother(seg(p,caseSwap+.004,2.84)));
    const lidQ=smoother(seg(p,2.535,2.65));
    hatchLid.style.transform='rotateY('+(84*lidQ)+'deg)';
    hatchLid.style.filter='brightness('+(1-.52*lidQ)+')';
    hatchLid.parentElement.style.setProperty('--door-open',lidQ);
    gatePassage.style.opacity=Math.max(darkness,archiveDark);
    const courtDescent=entering&&!inCase&&p<passEnd;
    const special=entering&&!inCase&&(p>=2.48||courtDescent);
    person.style.opacity=inCase||special?0:1;
    person.style.filter='';
    // The character stays in a fixed world scale; only the scene camera zooms.
    person.style.setProperty('--paint-scale','1');
    if(inCase){/* The frontal cel is rendered below. */} else if(p>=.955&&p<nextStart){motion.drawWalk(person,motion.walkAt(1,{x:end.x-1,y:end.y},end,1,true,now),now);}
    else if(gait)motion.drawWalk(person,gait,now);
    else if(pose.type==='climb')motion.drawClimb(person,pose.climb);
    else if(pose.type==='mount'||pose.type==='dismount')motion.drawMount(person,{center:{x:pose.x,y:pose.y},q:pose.q,side:pose.type==='mount'?'top':'bottom'});
    else {
      const upper=pose.type==='walkTop';
      const gait=motion.walkAt(upper?ease(seg(oldP,.055,.155)):ease(seg(oldP,.875,.955)),upper?start:{x:480,y:1228},upper?{x:276,y:603}:end,dir,false,now);
      motion.drawWalk(person,gait,now);
    }
    // The door is a stationary foreground aperture. Its panel swings into the
    // recess, never across the character. The whole sequence is reversible.
    if(actionActor.parentElement!==activeCamera)activeCamera.appendChild(actionActor);
    actionActor.style.opacity=0;
    if(courtDescent){
      const q=seg(p,swap,passEnd);
      cel(actionActor,'stairs-bare',stairFrame(q,courtStairs.length-1),gait.center,1);
    }else if(entering&&!inCase&&p>=2.48){
      let q,frame=0,position={...hatchEdge},scale=1;
      if(p<2.535){q=ease(seg(p,2.48,2.535));frame=q<.4?0:1;position.x+=18*q;}
      else if(p<2.65){q=ease(seg(p,2.535,2.65));frame=q<.24?1:q<.60?2:3;position.x+=mix(18,4,q);position.y-=2*q;}
      else{
        q=ease(seg(p,2.65,caseSwap));
        frame=q<.28?4:q<.60?5:4;
        position={x:mix(hatchEdge.x+4,hatchCenter.x,q),y:mix(hatchEdge.y-2,hatchCenter.y,q)};
        scale=1-.06*q;
      }
      cel(actionActor,'door-act',frame,position,1,scale);
    }
    if(inCase){
      const position=gait.center;
      if(selection){
        const q=selection.duration?clamp((now-selection.start)/selection.duration):1;
        if(q>=1&&!selection.done){
          selection.done=true;
          const targetP=corridorProgress(selection.to.x);
          scrollTo(0,scrollForProgress(targetP));raw=p=prevP=targetP;
          const picked=selection;setTimeout(()=>{if(selection===picked)selection.callback();},reduced.matches?0:160);
        }
      }
      if(p<hallStart&&selection){selection=null;casePanel.classList.remove('approaching');}
      lanternPosition=position;lanternFacing=gait.flip;
      person.style.opacity=0;
      const lamp=CellarMotion.draw(lanternActor,gait);
      floorShadow.style.left=position.x+'px';floorShadow.style.top=(position.y+2)+'px';
      floorShadow.style.transform='translate(-50%,-50%) scale('+gait.scale/.59+')';
      floorShadow.style.opacity=gait.kind==='front'?.30:.66;
      shoeShadows.forEach((el,i)=>{
        const foot=gait.feet[i];el.style.left=foot.x+'px';el.style.top=(foot.y+1)+'px';
        el.style.opacity=gait.idle||i===gait.stanceIndex?.80:.15;
        el.style.transform='translate(-50%,-50%) scale('+gait.scale/.59+')';
      });
      // The light is attached to the flame anchor inside the whole painted
      // figure: no floating lantern, no second source of environmental light.
      lanternLight.style.setProperty('--lx',lamp.x+'px');
      lanternLight.style.setProperty('--ly',lamp.y+'px');
      lanternLight.style.setProperty('--flicker',String(.985+.015*Math.sin(now/115)*Math.sin(now/171)));
      $('handLantern').style.opacity=0;
    }else{lanternActor.style.opacity=0;$('handLantern').style.opacity=0;}
    const homeOpacity=1-ease(seg(p,.09,.185));
    const aboutOpacity=ease(seg(p,.84,.94))*(1-ease(seg(p,1.24,1.43)));
    const achOpacity=ease(seg(p,1.91,2.08))*(1-ease(seg(p,2.50,caseSwap)));
    const caseOpacity=ease(seg(p,2.96,3.13));
    casePanel.style.opacity=caseOpacity;casePanel.style.pointerEvents=caseOpacity>.75?"auto":"none";casePanel.inert=p<hallStart;
    // The shrine board is mounted on the right-hand plaster, revealed by
    // the traveler's proximity. On narrow screens the wall may be visible
    // after the figure leaves the viewport; it remains its own click target.
    if(inCase){
      const heroX=lanternPosition.x,viewRight=x+vw/scale;
      caseHeading.style.opacity=String((1-ease(seg(Math.abs(heroX-720),210,400)))*ease(seg(p,3.01,3.13))*ease(seg(Math.abs(heroX-720),125,175)));
      for(const button of murtiButtons){
        const r=Corridor.byKey[button.dataset.case],wall=r.inscription;
        const distance=Math.abs(r.world-heroX);
        const figureVisible=r.world>x+35&&r.world<viewRight-35;
        const inscriptionVisible=wall.center>x+22&&wall.center<viewRight-22;
        const proximity=1-ease(seg(distance,255,410));
        const illumination=1-ease(seg(Math.abs(wall.center-heroX),285,435));
        // Do not reveal cut-off words at the screen edges.
        const framed=ease(seg(Math.min(wall.left-x,viewRight-wall.left-wall.width),3,30));
        const shown=p>=hallStart&&distance<410&&(figureVisible||inscriptionVisible);
        // Keep lettering legible rather than compositing it across the
        // traveller's silhouette when he passes directly in front.
        const actorClearance=ease(seg(Math.abs(wall.center-heroX),wall.width/2+8,wall.width/2+58));
        const opacity=p>=hallStart?proximity*illumination*framed*actorClearance:0;
        button.style.setProperty('--inscription-light',opacity.toFixed(3));
        button.classList.toggle('inscription-lit',shown&&opacity>.055);
        button.tabIndex=shown?0:-1;button.setAttribute('aria-hidden',String(!shown));
      }
    }
    homePanel.style.opacity=homeOpacity;homePanel.style.pointerEvents=homeOpacity>.5?'auto':'none';homePanel.inert=homeOpacity<.5;
    aboutPanel.style.opacity=aboutOpacity;aboutPanel.style.pointerEvents=aboutOpacity>.5?'auto':'none';aboutPanel.inert=aboutOpacity<.5;
    achievementPanel.style.opacity=achOpacity;achievementPanel.style.pointerEvents=achOpacity>.5?'auto':'none';achievementPanel.inert=achOpacity<.5;
    const section=p<.53?'home':p<swap?'about':p<caseSwap?'achievements':'case-studies';
    setSection(section);
    const message=p<.08?'Scroll to descend':p<.155?'Follow the path':p<.29?'Taking hold':p<.79?(dir<0?'Climbing back':'Descending'):p<.90?'Stepping onto the terrace':p<.955?'Approaching About Me':p<nextStart?'Scroll to continue':p<stairsStart?'Across the terrace':p<gateStart?'Climbing the stone stairs':p<passEnd?'Through the gate':p<2.00?'Into the courtyard':p<2.09?'Approaching Achievements':p<caseWalkStart?'Scroll to continue':p<2.48?'Across the courtyard':p<2.55?'Taking hold of the door':p<2.65?'Opening the cellar door':p<caseSwap?'Entering the cellar':p<3.02?'Descending the cellar steps':p<hallStart?'Finding a way by lantern light':p>5.55?'At the pulley':murtiButtons.some(b=>b.getAttribute('aria-hidden')==='false')?(mobile?'Tap a statue to reveal its case study':'Click a statue to reveal its case study · Scroll to explore'):(mobile?'Scroll to find the case studies':'Scroll to find the statues · Click to explore');
    if(message!==lastGuide){lastGuide=message;guideText.textContent=message;}
    guide.style.opacity=p>.22&&p<.82?.62:1;
    indicator.style.top=(p/TOTAL*100).toFixed(1)+'%';
    requestAnimationFrame(render);
  }
  measure(true);requestAnimationFrame(render);
})();
