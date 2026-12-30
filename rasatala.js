// Reversible painted film: the hull, character, water and strike all share
// physical coordinates. The old rowing implement is not constructed at all.
window.RasatalaJourney=(()=>{
 const $=id=>document.getElementById(id),stage=$('stage'), W=1214,H=683,A='assets/rasatala/';
 const c=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),m=(a,b,t)=>a+(b-a)*t,q=(p,a,b)=>c((p-a)/(b-a)),e=t=>t*t*(3-2*t),P=(x,y)=>({x,y});
 const make=(p,tag,cls)=>{const n=document.createElement(tag);n.className=cls;p.append(n);return n};
 const img=(p,file,cls)=>{const n=make(p,'img',cls);SceneAssets.register(n,file,'rasatala');n.alt='';n.draggable=false;return n};
 const scene=plate=>{const n=make(stage,'div','camera lift-camera ras-camera');stage.insertBefore(n,$('gatePassage'));img(n,A+plate+'.webp','landscape');n.setAttribute('aria-hidden','true');n.hidden=true;return n};
 const dock=scene('dock'),river=scene('river'),deep=scene('underwater'),eye=scene('eyes-closed'),root=scene('banyan'),passage=scene('root-shaft'),court=scene('testimonials');
 const transit=scene('blood-shaft'),final=scene('final-wide63'); court.classList.add('well-court');final.classList.add('approved-final');
 const cameras=[dock,river,deep,eye,root,passage,court,transit,final],old=['caseCamera','liftShaftCamera','talatalaCamera','bridgeCamera','mahatalaCamera'];
 const inscription=$('skillsPanel').cloneNode(true);inscription.removeAttribute('id');inscription.removeAttribute('aria-labelledby');inscription.querySelector('h2').removeAttribute('id');dock.append(inscription);
 const walker=make(dock,'div','lantern-actor ras-dock-walker'),shadow=make(dock,'div','ras-foot-shadow');
 const light=cam=>make(cam,'div','lantern-light ras-light');
 const dockLight=light(dock),riverLight=light(river);
 // The dock uses one painted background; only the physical hull moves.
 const spriteNames=[...Array.from({length:8},(_,i)=>'board-'+i),...Array.from({length:8},(_,i)=>'water-'+i),'act-2','act-3','act-4','act-5','act-6','act-7','stand','lantern','stool','snake','smoke','broken-lantern','impact','boat','dock','river','underwater','eyes-closed','eyes-open','banyan'];
 const images=Object.fromEntries(spriteNames.map(f=>{let im=SceneAssets.image(A+f+'.webp','rasatala');return [f,im]}));
 // Clean, cropped sprite cels. Feet/seat anchors stay tied to the world
 // surface rather than interpolating between the image rectangles.
 // Per-cel head measurements in original pixels; every pose shares a
 // single physical head size. Crouching lowers the body, never scales it.
 const headPixels=window.RasatalaPoseHeadPixels||{'board-0':81,'board-1':80,'board-2':80,'board-3':77,'board-4':82,'board-5':82,'board-6':82,'board-7':81,'water-0':73,'water-1':73,'water-2':73,'water-3':76,'water-4':80,'water-5':78,'water-6':77,'water-7':80,stand:61};
 function pose(node,name,x,y,h,angle=0,opacity=1,flip=1,anchor=.5){
   const im=images[name];if(!im?.naturalWidth){node.style.opacity=0;return}
   h=im.naturalHeight*(30.5/(headPixels[name]||75));
   const w=h*im.naturalWidth/im.naturalHeight,src=A+name+'.webp';
   if(node.getAttribute('src')!==src)node.src=src;
   // The little seat is now a separate boat prop, not part of the person.
   node.style.clipPath=({'board-3':'polygon(0 0,100% 0,100% 100%,49% 100%,49% 77%,40% 79%,25% 79%,14% 76%,8% 70%,0 70%)','board-4':'polygon(0 0,100% 0,100% 100%,49% 100%,51% 78%,40% 79%,25% 79%,14% 76%,8% 70%,0 70%)','board-5':'polygon(0 0,100% 0,100% 100%,52% 100%,53% 78%,42% 79%,28% 79%,19% 76%,15% 69%,0 69%)'})[name]||'none';
   Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',transform:'translate('+(-anchor*100)+'%,-100%) rotate('+angle+'deg) scaleX('+flip+')',opacity:opacity});
 }
 // Motion between painted key poses: continuously adjust root, height,
 // and lean; swap drawings only within a short, spatially aligned blend.
 function figure(cam,cls){
   return [img(cam,A+'board-3.webp','ras-pose '+cls),img(cam,A+'board-3.webp','ras-pose '+cls)];
 }
 function hide(pair){pair.forEach(n=>n.style.opacity=0)}
 function draw(pair,keys,t,opacity=1){
   t=c(t);let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;
   const a=keys[i],b=keys[i+1],f=e(q(t,a[0],b[0])),blend=e(q(f,.47,.53));
   const x=m(a[2],b[2],f),y=m(a[3],b[3],f),h=m(a[4],b[4],f),r=m(a[5]||0,b[5]||0,f);
   if(a[1]===b[1]){pose(pair[0],a[1],x,y,h,r,opacity,1,a[6]??.5);pair[1].style.opacity=0}
   else{pose(pair[0],a[1],x,y,h,r,opacity*(1-blend),1,a[6]??.5);pose(pair[1],b[1],x,y,h,r,opacity*blend,1,b[6]??.5)}
 }
 function boatRig(cam){
   const smoke=img(cam,A+'smoke.webp','ras-smoke'),wake=make(cam,'div','ras-wake'),n=make(cam,'div','ras-boat-rig');
   const hull=img(n,A+'boat.webp','ras-hull'),stool=img(n,A+'stool.webp','ras-boat-stool'),rider=figure(n,'ras-rider'),lamp=img(n,A+'lantern.webp','ras-boat-lamp'),front=img(n,A+'boat.webp','ras-hull ras-gunwale');
   return {n,wake,hull,stool,rider,lamp,front,smoke};
 }
 const db=boatRig(dock),rb=boatRig(river);
 // Fracture exposes two actual jagged halves of the same painted hull.
 const wreck=make(river,'div','ras-wreck'),stern=img(wreck,A+'boat.webp','ras-fragment ras-stern'),bow=img(wreck,A+'boat.webp','ras-fragment ras-bow');
 const wreckStool=img(wreck,A+'stool.webp','ras-wreck-stool');
 const splinters=Array.from({length:9},()=>make(wreck,'i','ras-splinter'));
 const waterPlane=make(river,'div','ras-serpent-plane'),serpent=img(waterPlane,A+'snake.webp','ras-serpent');
 const impact=img(river,A+'impact.webp','ras-impact'),landSplash=img(river,A+'impact.webp','ras-impact');
 const jumper=figure(river,'ras-jumper'),surfacePlane=make(river,'div','ras-surface-plane'),surface=figure(surfacePlane,'ras-surface'),fallLamp=img(river,A+'broken-lantern.webp','ras-loose-lamp');
 const body=figure(deep,'ras-sunk'),bubbles=make(deep,'div','ras-bubbles'),dark=make(deep,'div','ras-blackout');
 const opened=img(eye,A+'eyes-open.webp','landscape ras-open-eye'),eyeDark=make(eye,'div','ras-eye-dark');
 const lying=figure(root,'ras-wet'),lanternDead=img(root,A+'broken-lantern.webp','ras-dead-lamp');
 const ground=make(root,'div','ras-foot-shadow'),contact=make(root,'div','ras-foot-shadow ras-banyan-contact'),bare=make(root,'canvas','ras-bare');bare.width=W*1.5;bare.height=H*1.5;const ctx=bare.getContext('2d');
 const career=make(root,'section','ras-career');career.setAttribute('aria-label','Professional experience');
 career.innerHTML='<div class="ras-career-head"><h2>Professional<br>Experience</h2><p>Britannica Overseas</p></div><div class="ras-career-roles"><h3>Digital Marketing Executive</h3><p>Nov 2025 – Jul 2026</p><h3>Digital Marketing Intern</h3><p>Aug 2025 – Nov 2025</p></div>';
 // A narrow crevice behind the existing right-hand roots. The light is
 // tied to that physical opening, and the existing stone lip occludes
 // the traveler as gravity pulls him behind it.
 const crevice=make(root,'div','ras-crevice-light');
 const ledge=img(root,A+'banyan.webp','landscape ras-fall-ledge');
 const slipActor=img(root,A+'water-0.webp','ras-fall-cel');
 const dust=make(root,'div','ras-slip-dust');
 for(let i=0;i<10;i++)make(dust,'i','ras-dirt');
 // The camera moves down a single tall painted cutaway, independent of
 // the falling body; roots remain anchored to the world.
 const SH=1821;
 passage.style.height=SH+'px';passage.classList.add('ras-vertical-shaft');
 const shaftActor=img(passage,A+'water-0.webp','ras-fall-cel'),shaftShadow=make(passage,'div','ras-shaft-vignette');
 const shaftRoots=img(passage,A+'root-shaft.webp','landscape ras-shaft-foreground');
 const shaftCareer=make(passage,'div','ras-shaft-career');shaftCareer.setAttribute('aria-hidden','true');
 shaftCareer.innerHTML='<div><b>Professional<br>Experience</b><i>Britannica Overseas</i></div><div><b>Digital Marketing Executive</b><i>Nov 2025 – Jul 2026</i><b>Digital Marketing Intern</b><i>Aug 2025 – Nov 2025</i></div>';
 const arrivalActor=img(court,A+'water-2.webp','ras-fall-cel');
 const arrivalShadow=make(court,'div','ras-foot-shadow ras-passage-shadow');
 const out=make(court,'canvas','ras-bare ras-passage-actor');out.width=W*1.5;out.height=H*1.5;const outCtx=out.getContext('2d');
 const outContact=make(court,'div','ras-foot-shadow ras-banyan-contact');
 const courtShade=make(court,'div','ras-court-shade');
 const testimony=make(court,'section','ras-testimony');testimony.setAttribute('aria-label','Testimonials');
 testimony.innerHTML='<h2>Testimonials</h2><p class="ras-review-note">Fictional examples</p><blockquote>“Clear and practical SEO recommendations.”<cite>— Aarav Mehta</cite></blockquote><blockquote>“Thoughtful content and campaign planning.”<cite>— Priya Sharma</cite></blockquote><blockquote>“Great clarity on analytics and technical SEO.”<cite>— Rohan Verma</cite></blockquote>';
 // The well is now physically part of the courtyard: no extra cut to a
 // different room. Foreground stone is a duplicate of the same painting.
 const finalWalk=make(final,'canvas','ras-bare final-walker'),finalCtx=finalWalk.getContext('2d');
 finalWalk.width=W*1.5;finalWalk.height=H*1.5;
 // Cinematic inserts are complete painted frames; no mesh, sprite
 // interpolation, independent limbs, or overlapping poses are used.
 const film=make(stage,'canvas','well-cinematic');
 stage.insertBefore(film,$('gatePassage'));
 film.setAttribute('aria-hidden','true');
 const filmCtx=film.getContext('2d',{alpha:false});
 const filmWall=SceneAssets.image(A+'blood-shaft.webp','rasatala');
 const filmInset=document.createElement('canvas'),filmInsetCtx=filmInset.getContext('2d');let filmInsetFrame=-1,filmInsetSource=null;
 const filmSheets=['entry','inside','exit'].map(name=>({image:SceneAssets.image(A+'film59-'+name+'.webp'+(name==='entry'?'':'?v=66'),'film-'+name),cols:3,rows:4,count:12}));
 const filmFrames=['entry','inside','exit'].map(name=>Array.from({length:12},(_,i)=>SceneAssets.image(A+'film60/'+name+'-'+String(i).padStart(2,'0')+'.webp'+((name==='exit'&&i>=3&&i<=5)||(name==='inside'&&i===7)?'?v=66':''),'film-'+name)));
 // The whole stage is a fixed viewport, while the optical camera rotates
 // a larger painting behind it. Constant diagonal overscan guarantees
 // that no image edge can ever enter the viewport at any roll angle.
 function filmShot(kind,t,vw,vh){
   const {image:backup,cols,rows,count}=filmSheets[kind];
   const frame=Math.max(0,Math.min(count-1,Math.floor(t*count)));
   const refined=filmFrames[kind][frame],ready=refined.complete&&refined.naturalWidth;
   const image=ready?refined:backup; if(!image.complete||!image.naturalWidth)return false;
   const ratio=Math.min(2,devicePixelRatio||1),width=Math.round(vw*ratio),height=Math.round(vh*ratio);
   if(film.width!==width||film.height!==height){film.width=width;film.height=height}
   filmCtx.imageSmoothingEnabled=true;filmCtx.imageSmoothingQuality='high';
   const cw=ready?image.naturalWidth:image.naturalWidth/cols,ch=ready?image.naturalHeight:image.naturalHeight/rows;
   const sx=ready?0:(frame%cols)*cw+2,sy=ready?0:Math.floor(frame/cols)*ch+2,sw=ready?cw:cw-4,sh=ready?ch:ch-4;
   const flip=kind===1?e(q(t,.51,.82)):0,roll=Math.PI*flip;
   const scale=kind===1?Math.min(width,height)*1.09/Math.max(sw,sh):Math.max(width/sw,height/sh)*1.006;
   // Use a locked camera centre. Frames do not scale individually, and
   // the fixed ornamental border and controls never rotate or shrink.
   filmCtx.setTransform(1,0,0,1,0,0);
   filmCtx.translate(width/2,height/2);filmCtx.rotate(roll);
   if(kind===1 && filmWall.complete && filmWall.naturalWidth){
     // Overscanned, complete painted chamber. No black triangles or
     // reduced image rectangle can enter this fixed camera viewport.
     const d=Math.hypot(width,height)*1.015,ww=filmWall.naturalWidth,wh=filmWall.naturalHeight,k=d/Math.min(ww,wh);
     filmCtx.filter='saturate(.82) brightness(.76)';
     filmCtx.drawImage(filmWall,-ww*k/2,-wh*k/2,ww*k,wh*k);
   }
   filmCtx.scale(scale,scale);
   filmCtx.filter=kind===1?'saturate(.86) brightness(.86)':'saturate(.82) brightness(.93)';
   const cx=kind===0?c(sw*.61,width/(2*scale),Math.max(width/(2*scale),sw-width/(2*scale))):sw/2;
   if(kind===1){
     // Extend the artwork into the original chamber. Feather only the
     // outer stone/liquid margins, not the individual bodies or limbs.
     if(filmInsetFrame!==frame||filmInsetSource!==image){
       filmInset.width=Math.round(sw);filmInset.height=Math.round(sh);
       const w=filmInset.width,h=filmInset.height,ix=filmInsetCtx;
       ix.imageSmoothingQuality='high';ix.globalCompositeOperation='source-over';ix.drawImage(image,sx,sy,sw,sh,0,0,w,h);
       ix.globalCompositeOperation='destination-in';
       let fade=ix.createLinearGradient(0,0,w,0);fade.addColorStop(0,'transparent');fade.addColorStop(.07,'black');fade.addColorStop(.93,'black');fade.addColorStop(1,'transparent');ix.fillStyle=fade;ix.fillRect(0,0,w,h);
       fade=ix.createLinearGradient(0,0,0,h);fade.addColorStop(0,'transparent');fade.addColorStop(.09,'black');fade.addColorStop(.91,'black');fade.addColorStop(1,'transparent');ix.fillStyle=fade;ix.fillRect(0,0,w,h);
       ix.globalCompositeOperation='source-over';filmInsetFrame=frame;filmInsetSource=image;
     }
     filmCtx.drawImage(filmInset,-sw/2,-sh/2,sw,sh);
   } else filmCtx.drawImage(image,sx,sy,sw,sh,-cx,-sh/2,sw,sh);
   // The plaque remains unlettered throughout the cinematic.
   filmCtx.setTransform(1,0,0,1,0,0);filmCtx.filter='none';
   film.style.visibility='visible';stage.classList.add('well-film-active');
   return true;
 }
 const exitShadow=make(final,'div','ras-foot-shadow');
 const finalLongShadow=make(final,'div','final-long-shadow');
 const contactLinks=make(final,'section','final-contact');
 contactLinks.setAttribute('aria-label','Contact Dev Panchal');
 contactLinks.innerHTML='<h2>Let’s<br>Connect</h2><a href="mailto:devpanchal446@gmail.com">Email</a><a href="https://www.linkedin.com/in/dev-panchal-50a5a9254/" target="_blank" rel="noopener noreferrer" title="View Dev Panchal on LinkedIn">LinkedIn</a><a href="Dev_Panchal_Resume.pdf" target="_blank" rel="noopener">Résumé</a>';
 function finalWalkAt(canvas,context,t,x0,x1,y,dir,now,shadow){
   canvas.style.opacity=1;context.setTransform(1.5,0,0,1.5,0,0);context.clearRect(0,0,W,H);
   const g=PaintMotion.walkAt(t,P(x0,y),P(x1,y),dir,false,now);
   PaintedCels.walkDraw(context,{...g,paintScale:1.35,stance:P(g.center.x+(g.stance.x-g.center.x)*1.65,g.stance.y),swing:P(g.center.x+(g.swing.x-g.center.x)*1.65,y+(g.swing.y-y)*1.65)},(sx,sy,sw)=>footShadow(shadow,sx,sy,sw*2.6,.62));
   return g.center.x;
 }
 function ripple(n,t,opacity){n.style.opacity=opacity;n.style.transform='translate(-50%,-50%) scale('+(0.38+1.12*t)+','+(0.32+0.74*t)+')'}
 function anchored(node,x,y,h,angle,opacity,ax=.5,ay=.5,flip=1){
   if(!node.naturalWidth){node.style.opacity=0;return}
   const w=h*node.naturalWidth/node.naturalHeight;
   Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',opacity,transformOrigin:(ax*100)+'% '+(ay*100)+'%',transform:'translate('+(-ax*100)+'%,'+(-ay*100)+'%) rotate('+angle+'deg) scaleX('+flip+')'});
 }
 function bloodBody(node,name,x,y,angle,opacity,head=44){
   const im=images[name];if(!im?.naturalWidth){node.style.opacity=0;return}
   const sc=head/(headPixels[name]||78),w=im.naturalWidth*sc,h=im.naturalHeight*sc;
   if(node.getAttribute('src')!==A+name+'.webp')node.src=A+name+'.webp';
   Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',transformOrigin:'50% 50%',transform:'translate(-50%,-50%) rotate('+angle+'deg)',opacity});
 }
 const rootShade=make(root,'div','ras-root-shade'),blackout=make(stage,'div','ras-cut-black');stage.insertBefore(blackout,$('gatePassage'));
 for(let i=0;i<22;i++){const b=make(bubbles,'i','ras-bubble');b.style.width=(2+(i%5)*1.5)+'px';b.style.height=b.style.width}
 function cam(n,vw,vh,s,x=607,y=341.5){
   const ww=vw/s,hh=vh/s,xx=W<ww?(W-ww)/2:c(x-ww/2,0,W-ww),yy=H<hh?(H-hh)/2:c(y-hh/2,0,H-hh);
   n.style.transform='translate3d('+(-xx*s)+'px,'+(-yy*s)+'px,0) scale('+s+')';
 }
 function vis(n,on){n.style.visibility=on?'visible':'hidden';if(n.classList.contains('ras-camera'))n.hidden=!on;n.setAttribute('aria-hidden',String(!on))}
 function reset(){stage.classList.remove('well-film-active');film.style.visibility='hidden';cameras.forEach(x=>vis(x,false));blackout.style.opacity=0;career.inert=true;testimony.inert=true;inscription.inert=true;contactLinks.inert=true;stage.classList.remove('rasatala-view')}
 function illumination(n,x,y,amount=1){n.style.setProperty('--lx',x+'px');n.style.setProperty('--ly',y+'px');n.style.opacity=amount}
 function boat(b,x,y,w,rot,mist,phase){
   b.n.style.left=x+'px';b.n.style.top=y+'px';b.n.style.transform='translate(-50%,-100%) rotate('+rot+'deg) scale('+w/300+')';
   b.wake.style.left=x+'px';b.wake.style.top=(y-3)+'px';b.wake.style.width=(w*1.22)+'px';b.wake.style.opacity=mist*.22;
   b.smoke.style.left=(x-15+Math.sin(phase*7)*9)+'px';b.smoke.style.top=(y-15)+'px';b.smoke.style.width=(w*1.2)+'px';
   b.smoke.style.opacity=mist;b.smoke.style.transform='translate(-50%,-20%) scaleY('+(.8+.14*Math.sin(phase*8))+')';
 }
 const floor=x=>x<670?m(520,515,c((x-550)/120)):x<710?m(515,529,(x-670)/40):x<748?m(529,551,(x-710)/38):m(551,574,c((x-748)/37));
 function footShadow(el,x,y,w=58,op=.55){el.style.left=x+'px';el.style.top=y+'px';el.style.width=w+'px';el.style.opacity=op}
 function walking(p,dir,from,to,terrain){let g=CellarMotion.walk(p,P(from,0),P(to,0),dir);g.scale=.49;g.center.y=terrain(g.center.x);g.feet=g.feet.map(f=>P(f.x,terrain(f.x)+f.y*.83));return g}
 function fx(n,x,y,w,opacity){Object.assign(n.style,{left:x+'px',top:y+'px',width:w+'px',opacity,transform:'translate(-50%,-76%)'})}
 // Airborne cels stay at the original head scale and rotate about their
 // centre of mass. There is only one visible body, even on reverse scroll.
 function airborne(node,name,x,y,angle=0,opacity=1,light=.77){
   const im=images[name];if(!im?.naturalWidth){node.style.opacity=0;return}
   const sc=30.5/(headPixels[name]||78),w=im.naturalWidth*sc,h=im.naturalHeight*sc;
   if(node.getAttribute('src')!==A+name+'.webp')node.src=A+name+'.webp';
   Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',transform:'translate(-50%,-50%) rotate('+angle+'deg)',opacity});
   node.style.setProperty('--fall-light',light);
 }
 function tallCam(n,vw,vh,s,x,y){
   const ww=vw/s,hh=vh/s,xx=W<ww?(W-ww)/2:c(x-ww/2,0,W-ww),yy=c(y-hh/2,0,SH-hh);
   n.style.transform='translate3d('+(-xx*s)+'px,'+(-yy*s)+'px,0) scale('+s+')';
 }
 const F={dockStart:10.28,steps:10.55,boarded:10.90,depart:11.03,alarm:11.37,rise:11.52,strike:11.66,jump:11.86,surface:12.16,deep:12.16,eye:12.92,root:13.25,stand:13.92,read:14.31,leave:14.54,look:14.99,slip:15.26,passage:15.59,court:16.49,impact:16.74,kneel:16.87,arise:17.13,visit:18.10,courtExit:19.05,wellWalk:19.52,wellSink:20.19,submerge:20.72,emerge:22.13,climb:22.63,land:23.30,finalWalk:23.57,end:24.5};
 function render(p,dir,vw,vh,now,mobile){
   old.forEach(id=>vis($(id),false));$('skillsPanel').inert=true;$('leadershipPanel').inert=true;$('gatePassage').style.opacity=0;
   stage.classList.add('talatala-view','rasatala-view');stage.classList.remove('lift-shaft-view');
   let s=Math.max(vw/1190,vh/H),active=p<F.depart?dock:p<F.deep?river:p<F.eye?deep:p<F.root?eye:p<F.passage?root:p<F.court?passage:p<F.submerge?court:p<F.emerge?transit:final;
   cameras.forEach(n=>vis(n,n===active));career.inert=active!==root;testimony.inert=active!==court;inscription.inert=active!==dock;contactLinks.inert=active!==final;blackout.style.opacity=0;
   let message='';stage.classList.remove('well-film-active');film.style.visibility='hidden';
   if(p>=F.courtExit&&p<F.finalWalk){
     const kind=p<F.submerge?0:p<F.emerge?1:2;
     const t=kind===0?q(p,F.courtExit,F.submerge):kind===1?q(p,F.submerge,F.emerge):q(p,F.emerge,F.finalWalk);
     if(filmShot(kind,t,vw,vh)){
       cameras.forEach(n=>vis(n,false));testimony.inert=true;contactLinks.inert=true;
       // Matching cuts go through the same dark liquid at entry/exit.
       if(kind===0)blackout.style.opacity=.92*e(q(t,.93,1));
       else if(kind===1)blackout.style.opacity=Math.max(.92*(1-e(q(t,0,.06))),.85*e(q(t,.94,1)),.08*Math.sin(Math.PI*e(q(t,.51,.82))));
       else blackout.style.opacity=.85*(1-e(q(t,0,.08)));
       return '';
     }
   }
   if(active===dock){
     let t=e(q(p,F.dockStart,F.steps)),b=q(p,F.steps,F.boarded),depart=e(q(p,F.boarded,F.depart)),x=m(654,782,t),y=floor(x);
     // The ferry drifts to the bottom tread before the traveler boards it.
     let bx=m(1043,921,e(q(p,10.30,10.51)))+depart*155,by=586+3*Math.sin(b*Math.PI),tilt=-4*Math.sin(b*Math.PI)+depart*1.3;
     boat(db,bx,by,300,tilt,.14*e(q(p,10.30,10.52))+.56*depart,p);
     db.n.style.opacity=1;
     if(p<F.steps){
       const g=walking(t,dir,654,782,floor),lamp=CellarMotion.draw(walker,g);walker.style.opacity=1;footShadow(shadow,g.center.x,g.center.y+1,49,.61);
       illumination(dockLight,lamp.x,lamp.y);hide(db.rider);db.lamp.style.opacity=0;
     }else{
       walker.style.opacity=0;shadow.style.opacity=0;
       // The first planted shoe remains at the stern while the second leg
       // clears the gunwale. Then the body settles onto the inner seat.
       draw(db.rider,[[0,'board-0',16,77,174,-2,.21],[.25,'board-1',48,74,161,1,.57],[.60,'board-2',91,73,133,0,.34],[1,'board-3',139,71,125,0,.5]],b);
       if(depart>0)draw(db.rider,[[0,'board-3',139,71,125,0],[.35,'board-4',139,71,125,0],[.68,'board-3',139,71,125,0],[1,'board-3',139,71,125,0]],depart);
       db.lamp.style.opacity=e(q(b,.79,.96));x=bx-150+m(23,139,e(b));illumination(dockLight,m(x+48,bx+46,e(b)),m(by-112,by-40,e(b)))
     }
     cam(dock,vw,vh,s,x+100);message=p<F.steps?'Towards the ferry':p<F.boarded?'':p<F.depart?'The ferry moves by itself':'';
   }else if(active===river){
     const drift=e(q(p,F.depart,F.alarm)),reveal=e(q(p,F.alarm,F.rise)),attack=e(q(p,F.rise,F.strike)),jump=q(p,F.strike,F.jump),struggle=q(p,F.jump,F.deep);
     const hit=q(p,F.strike,F.jump),post=q(p,F.jump,F.deep);
     const bx=m(218,625,drift)+45*reveal+12*attack,by=540+2.1*Math.sin(p*24),tilt=1.2*Math.sin(p*19)-13*attack;
     boat(rb,bx,by,300,tilt,.64*(1-e(q(p,F.rise,F.strike))),p);rb.lamp.style.opacity=1;
     // He remains calm until the head of the serpent breaks the surface.
     const react=q(p,F.alarm+.075,F.strike);
     draw(rb.rider,[[0,'board-3',139,71,125,0],[.28,'board-5',139,71,125,-4],[.65,'board-5',139,71,125,-8],[1,'board-6',151,72,144,0]],react);
     rb.n.style.opacity=p<F.strike?1:0;rb.smoke.style.opacity*=p<F.strike?1:0;
     hide(jumper);hide(surface);wreck.style.opacity=0;fallLamp.style.opacity=0;
     // Only the portion above the water plane is drawn. It rises through
     // the surface; the massive body strikes up THROUGH the hull.
     const sx=bx+25,sy=by-8;
     waterPlane.style.height=sy+'px';
     const riseH=350+attack*58,sw=images.snake.naturalWidth?riseH*images.snake.naturalWidth/images.snake.naturalHeight:230;
     Object.assign(serpent.style,{width:sw+'px',height:riseH+'px',left:sx+'px',top:(sy-riseH*reveal+post*riseH*.90)+'px',opacity:reveal>0?1:0,transform:'translateX(-50%) rotate('+m(6,-8,attack)+'deg)'});
     waterPlane.style.zIndex=p<F.strike?3:6;
     fx(impact,sx,sy,265+80*attack,p<F.alarm?0:(.7*reveal+.3*attack)*(1-e(q(p,F.strike+.12,F.jump+.15))));
     fx(landSplash,bx+215,by+6,230,0);
     if(p>=F.strike){
       // The two broken ends rotate apart and descend separately. The
       // splinters start at the same impact point, not at random positions.
       const d=e(q(p,F.strike,F.jump+.08));wreck.style.opacity=1-.75*post;
       wreck.style.left=bx+'px';wreck.style.top=by+'px';
       stern.style.transform='translate('+(-150-92*d)+'px,'+(-84+80*d)+'px) rotate('+(-14-36*d)+'deg)';
       bow.style.transform='translate('+(-150+92*d)+'px,'+(-84+53*d)+'px) rotate('+(11+29*d)+'deg)';
       wreckStool.style.transform='translate('+(-57-92*d)+'px,'+(-49+80*d)+'px) rotate('+(-14-36*d)+'deg)';wreckStool.style.opacity=1-e(q(d,.5,1));
       for(let i=0;i<splinters.length;i++){const el=splinters[i],u=hit,xx=(i%2?1:-1)*(15+i*9)*u,yy=-47-(65+i*5)*Math.sin(Math.PI*u)+70*u*u;el.style.transform='translate('+xx+'px,'+yy+'px) rotate('+(i*47+u*190)+'deg)';el.style.opacity=1-e(q(u,.65,1))}
       // Push off from the same boat position; a ballistic arc ends at
       // water level. The serpent is behind his escape path, never on him.
       if(p<F.jump){
         const j=jump,jx=bx+28+175*j,jy=by-15-108*Math.sin(Math.PI*j)+97*j*j;
         draw(jumper,[[0,'board-6',jx,jy,142,-7],[.23,'board-7',jx,jy,147,-12],[1,'board-7',jx,jy,147,21]],j,1-e(q(j,.83,1)));
         fallLamp.style.opacity=1-e(q(j,.58,1));fallLamp.style.left=(bx-35-62*j)+'px';fallLamp.style.top=(by-80-45*Math.sin(Math.PI*j)+118*j*j)+'px';fallLamp.style.transform='rotate('+190*j+'deg)';
       }else{
         // Thrashing is not rowing or tranquil swimming: uneven reaches,
         // failed kicks, then the head drops under the surface.
         const z=struggle,wx=bx+204+9*Math.sin(z*8),waterY=by+5;
         surfacePlane.style.height=waterY+'px';
         // A first gasp, a failed reach, one brief resurface, then loss
         // of strength. The waterline clips in scene space, not sprite space.
         const base=waterY+108;
         draw(surface,[[0,'water-0',wx,base+13,168,-5],[.16,'water-1',wx-5,base-22,168,8],[.39,'water-2',wx+7,base+8,168,-9],[.55,'water-0',wx-6,base-16,168,5],[.72,'water-1',wx+5,base+10,168,-6],[1,'water-2',wx+12,base+98,168,9]],z,1-e(q(z,.93,1)));
         fx(landSplash,wx,waterY+7,120+50*Math.abs(Math.sin(z*11)),(.55+.28*Math.abs(Math.sin(z*11)))*(1-e(q(z,.70,1))));
       }
     }
     const lx=p<F.strike?bx+46:bx-35-62*jump,ly=p<F.strike?by-40:by-70+100*jump;
     illumination(riverLight,lx,ly);riverLight.style.background=p<F.strike?'':'radial-gradient(ellipse 500px 330px at '+lx+'px '+ly+'px,#d9ad7621,#12140f6b 65%,#060805c9 100%)';
     blackout.style.opacity=.34*e(q(p,F.jump,F.deep));
     const shake=attack*(1-hit)*Math.sin(attack*20)*8;
     cam(river,vw,vh,s,bx+100+shake,341.5+shake*.55);
     message=p<F.alarm?'':p<F.rise?'':p<F.strike?'':p<F.jump?'': '';
   }else if(active===deep){
     let t=q(p,F.deep,F.eye),x=m(790,620,e(t))+10*Math.sin(t*15)*(1-t),y=m(190,590,t*.78+.22*e(t));
     // Failed upward reaches slow, kicks stop and limbs go limp.
     draw(body,[[0,'water-0',x,y,168,-8],[.16,'water-1',x,y,168,7],[.32,'water-2',x,y,168,-12],[.46,'water-1',x,y,168,8],[.59,'water-2',x,y,168,15],[.74,'water-3',x,y,168,10],[1,'water-3',x,y,168,24]],t,1-e(q(t,.86,1)));
     bubbles.style.left=(x+11)+'px';bubbles.style.top=(y-129+(t>.68?32:0))+'px';bubbles.style.opacity=.89*(1-e(q(t,.56,.90)));
     [...bubbles.children].forEach((n,i)=>{let v=(t*2.4+i*.061)%1;n.style.transform='translate('+(Math.sin(i*3+v*2)*23+v*7)+'px,'+(-165*v)+'px)';n.style.opacity=Math.sin(Math.PI*v)*.85});
     dark.style.opacity=e(q(t,.60,.98));cam(deep,vw,vh,s,x,341.5);message='';
   }else if(active===eye){
     const t=q(p,F.eye,F.root);eyeDark.style.opacity=1-e(q(t,.07,.36));opened.style.opacity=e(q(t,.42,.60))*(1-.6*Math.sin(Math.PI*q(t,.73,.85)));
     cam(eye,vw,vh,s,500,341.5);message='';
   }else if(active===root){
     const t=q(p,F.root,F.stand);let x=215,fy=603;bare.style.opacity=0;contact.style.opacity=0;hide(lying);
     if(p<F.stand){
       draw(lying,[[0,'water-4',205,603,64,0],[.26,'water-4',205,603,65,0],[.45,'water-5',215,603,103,0],[.68,'water-6',233,603,126,0],[.87,'water-7',245,603,153,0],[1,'stand',248,603,177,0]],t);
       x=m(205,248,e(t));
     }else{
       bare.style.opacity=1;let z=e(q(p,F.stand,F.read)),out=p>F.leave,forward=e(q(p,F.leave,F.look));
       x=out?m(610,1076,forward):m(248,610,z);fy=out?605:m(603,605,z);
       const g=out?window.PaintMotion.walkAt(forward,P(610,605),P(1076,605),dir,false,now):window.PaintMotion.walkAt(z,P(248,603),P(610,605),dir,false,now);ctx.setTransform(1.5,0,0,1.5,0,0);ctx.clearRect(0,0,W,H);
       const lean=14*e(q(p,F.look,F.slip)),pivot=P(g.center.x,g.center.y);
       ctx.save();ctx.translate(pivot.x,pivot.y);ctx.rotate(lean*Math.PI/180);ctx.translate(-pivot.x,-pivot.y);
       PaintedCels.walkDraw(ctx,{...g,stop:p>=F.look||g.stop,flip:p>=F.look?1:g.flip,paintScale:1.20},(sx,sy,sw)=>footShadow(contact,sx,sy,sw*1.9,.59));ctx.restore();
       // The painted diya is above him. Preserve the original drawing but
       // let its warm light fall off down the body into the ground shadows.
       ctx.save();ctx.globalCompositeOperation='source-atop';
       const lampGrade=ctx.createLinearGradient(x,fy-200,x,fy);
       lampGrade.addColorStop(0,'rgba(213,127,66,0.055)');
       lampGrade.addColorStop(.45,'rgba(92,43,21,0.035)');
       lampGrade.addColorStop(1,'rgba(32,17,12,0.13)');
       ctx.fillStyle=lampGrade;ctx.fillRect(0,0,W,H);ctx.restore();
     }
     // Only the root chamber is re-lit: pigment temperature and exposure
     // follow the existing diya, while the main scene vignette stays intact.
     const distance=Math.hypot(x-597,fy-104-344);
     root.style.setProperty('--banyan-actor-light',(.65+.16*Math.exp(-distance*distance/(2*230*230))).toFixed(3));
     footShadow(ground,x,fy+1,p<F.root+.2?155:56,.51);rootShade.style.setProperty('--rx',(p>F.leave?m(780,1110,e(q(p,F.leave,F.passage))):m(320,780,e(q(p,F.stand,F.read))))+'px');
     let reading=e(q(p,F.stand+.14,F.read))*(1-e(q(p,F.leave,F.passage))),focus=mobile?m(x+50,835,reading):x+40,zoom=mobile?m(s,Math.min(s,vw/415),reading):s;
     cam(root,vw,vh,zoom,focus,341.5);career.style.opacity=1;message=p<F.read?'':'Professional Experience';
     const discovery=e(q(p,F.leave-.07,F.look)),slip=q(p,F.slip,F.passage);
     crevice.style.opacity=.72*discovery;ledge.style.opacity=p>=F.slip?1:0;slipActor.style.opacity=0;dust.style.opacity=0;
     if(p>=F.slip){
       // The supporting shoe gives way. Body pitches over the edge and
       // accelerates down behind the foreground stone, not through it.
       const fall=slip*slip,fx=m(1081,1145,e(slip)),fy0=510+fall*235;
       bare.style.opacity=0;contact.style.opacity=0;ground.style.opacity=.45*(1-fall);
       airborne(slipActor,slip<.26?'water-0':slip<.64?'water-1':'water-2',fx,fy0,m(9,44,slip),1,.69);
       dust.style.opacity=Math.sin(Math.PI*slip)*.7;
       [...dust.children].forEach((el,i)=>{const dx=(i-4)*5*slip,dy=-Math.sin(Math.PI*slip)*(8+(i%4)*5)+fall*38;el.style.transform='translate('+dx+'px,'+dy+'px) rotate('+i*43+'deg)'});
       cam(root,vw,vh,s,1140,341.5);
     }
     if(p>=F.look)message='';
     if(p<F.root+.065)blackout.style.opacity=.65*(1-e(q(p,F.root,F.root+.065)));
   }else if(active===passage){
     // Falling body travels the full depth of the vertical shaft.
     // Gravity gives a growing downward velocity; collisions with
     // the roots are avoided, and a slight roll carries through the cut.
     const t=q(p,F.passage,F.court),g=.24*t+.76*t*t;
     const x=m(666,540,g)+30*Math.sin(t*Math.PI*2.1)-12*Math.sin(t*Math.PI*4.1),y=m(375,1395,g);
     let name=t<.18?'water-1':t<.40?'water-2':t<.62?'water-0':t<.83?'water-2':'water-1';
     const roll= m(44,400,t)+19*Math.sin(t*Math.PI*2);
     airborne(shaftActor,name,x,y,roll,1,.63+.14*t);
     tallCam(passage,vw,vh,s,x,y+30);
     message='';
   }else if(active===court){
     // Same vertical momentum on the other side. He lands on the left
     // stone walkway, takes the weight on a bent knee and one hand, then
     // recovers the original standing pose before walking horizontally.
     const a=q(p,F.court,F.impact),b=q(p,F.impact,F.kneel),rise=e(q(p,F.kneel,F.arise)),walk=e(q(p,F.arise,F.visit));
     let x=168,y=598;arrivalActor.style.opacity=0;out.style.opacity=0;outContact.style.opacity=0;
     if(p<F.impact){
       x=m(108,168,a);const cy=m(-74,516,.30*a+.70*a*a);
       airborne(arrivalActor,a<.72?'water-1':'act-2',x,cy,m(40,0,a),1,.84);
       footShadow(arrivalShadow,x,y,40+30*a,.12+.35*a);
     }else if(p<F.kneel){
       x=m(168,183,e(b));pose(arrivalActor,b<.38?'act-2':'water-6',x,y,120,m(-3,0,b),1,1,.5);arrivalActor.style.setProperty('--fall-light',.83);
       footShadow(arrivalShadow,x,y,62,.6);
     }else if(p<F.arise){
       x=m(183,216,rise);const name=rise<.37?'water-6':rise<.74?'water-7':'stand';
       pose(arrivalActor,name,x,y,145,0,1);arrivalActor.style.setProperty('--fall-light',.84);
       footShadow(arrivalShadow,x,y,50,.55);
     }else if(p<F.courtExit){
       const leaving=p>=18.44,travel=leaving?e(q(p,18.44,F.courtExit)):walk;
       x=leaving?m(728,905,travel):m(216,728,travel);
       const g=PaintMotion.walkAt(travel,P(leaving?728:216,y),P(leaving?905:728,y),dir,false,now);out.style.opacity=1;
       outCtx.setTransform(1.5,0,0,1.5,0,0);outCtx.clearRect(0,0,W,H);
       PaintedCels.walkDraw(outCtx,{...g,paintScale:1.20},(sx,sy,sw)=>footShadow(outContact,sx,sy,sw*1.65,.65));
       footShadow(arrivalShadow,x,y,48,.48);
     }else{
       // Safe static fallback while the cinematic assets preload.
       x=905;out.style.opacity=1;outCtx.setTransform(1.5,0,0,1.5,0,0);outCtx.clearRect(0,0,W,H);
       const g=PaintMotion.walkAt(1,P(728,y),P(905,y),dir,false,now);
       PaintedCels.walkDraw(outCtx,{...g,paintScale:1.20},(sx,sy,sw)=>footShadow(outContact,sx,sy,sw*1.65,.65));
       footShadow(arrivalShadow,x,y,48,.48);
     }
     const reading=e(q(p,F.visit-.25,F.visit))*(1-e(q(p,18.44,F.courtExit))),focus=m(x+50,925,reading);
     const close=e(q(p,18.75,F.wellWalk))*(p<F.submerge?1:0);
     const zoom=mobile?m(s,Math.min(s,vw/440),reading):s*(1+.18*close);
     cam(court,vw,vh,zoom,m(focus,1070,close),m(341.5,455,close));message=p>=F.visit&&p<18.65?'Testimonials':'';
   }else if(active===transit){
     cam(transit,vw,vh,s,607,341.5);message='';
   }else if(active===final){
     finalWalk.style.opacity=0;exitShadow.style.opacity=0;finalLongShadow.style.opacity=0;
     // Exact 2:1 approved painting, with all objects in one background.
     // The camera always covers the viewport; no isolated desk layer.
     const t=e(q(p,F.finalWalk,24.30)),x=finalWalkAt(finalWalk,finalCtx,t,413,467,493,dir,now,exitShadow);
     const fh=607,reading=e(q(p,23.65,24.30));
     const cover=Math.max(vw/W,vh/fh),zoom=cover*(mobile?1+.10*(1-reading):1+.12*(1-reading));
     const ww=vw/zoom,hh=vh/zoom,cx=mobile?m(470,570,reading):m(510,607,reading);
     const xx=c(cx-ww/2,0,Math.max(0,W-ww)),yy=c(fh/2-hh/2,0,Math.max(0,fh-hh));
     final.style.transform='translate3d('+(-xx*zoom)+'px,'+(-yy*zoom)+'px,0) scale('+zoom+')';message='';
   }
   return message;
 }
 reset();return {render,reset};
})();
