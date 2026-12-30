/* The original five painted alcoves are not redrawn or stretched. Each is
   carried into a continuous, longer world at its original painted scale. */
window.Corridor=(()=>{
 const width=3980,height=683;
 const shrines=[
  {key:'seo',src:140,end:453,center:301,world:1010,hit:[154,215,278,326]},
  {key:'commerce',src:408,end:662,center:550,world:1510,hit:[440,159,204,365]},
  {key:'web',src:646,end:844,center:749,world:2010,hit:[652,233,175,294]},
  {key:'social',src:838,end:1014,center:909,world:2510,hit:[845,224,160,291]},
  {key:'leadership',src:1000,end:1274,center:1158,world:3010,hit:[1021,155,255,371]}
 ].map(s=>({...s,offset:s.world-s.center,left:s.world-s.center+s.src,right:s.world-s.center+s.end}));
 const pulley={src:1254,end:1366,offset:2238,left:3492,right:3604};
 // Use the actual plaster between niches, not the figure or floor.
 shrines.forEach((s,i)=>{
   const next=shrines[i+1]?.left??pulley.left;
   const w=Math.min(224,next-s.right-24);
   s.inscription={left:s.right+(next-s.right-w)/2,width:w,center:(s.right+next)/2,top:276};
 });
 function tile(parent,kind,left,width,source,fade=0){
  const el=document.createElement('div');el.className='corridor-tile '+kind;
  Object.assign(el.style,{left:left+'px',width:width+'px',backgroundPositionX:-source+'px'});
  if(fade)el.style.maskImage='linear-gradient(90deg,transparent,#000 '+fade+'px,#000 calc(100% - '+fade+'px),transparent)';
  parent.appendChild(el);return el;
 }
 function create(mountBoards=false){
  const layer=document.createElement('div'); layer.className='corridor-art';layer.setAttribute('aria-hidden','true');
  // Base wall is the blank painted portion of the entry plate. Overlap
  // successive sections so there is no empty space between art plates.
  let x=0,i=0;while(x<width){let n=Math.min(515,width-x);tile(layer,'entry-plate',x,n,745+(i%2)*55);x+=n;i++}
  tile(layer,'entry-plate',0,835,0,0);
  // Blend the entrance's empty right wall into the next painted span.
  tile(layer,'entry-plate',800,175,800,20);
  // Cut each niche on the cracked masonry, never across the murti.
  // The polygon follows the original wall rather than feathering the face,
  // shoulders, feet or outstretched fingers into another painting.
  const outlines={
   seo:[[142,117],[194,119],[268,121],[357,123],[409,126],[426,157],[433,219],[431,300],[432,392],[431,465],[447,500],[453,563],[355,580],[140,555]],
   commerce:[[408,117],[458,108],[565,108],[620,116],[650,137],[655,205],[652,290],[660,366],[651,417],[646,500],[651,544],[453,544],[452,519],[426,503],[424,439],[425,368],[426,278],[418,202],[417,149]],
   web:[[646,117],[682,119],[735,119],[786,120],[837,129],[844,165],[839,222],[841,340],[842,460],[840,537],[648,540],[648,450],[651,355],[650,260],[646,180]],
   social:[[838,126],[876,121],[962,119],[1009,133],[1011,188],[1009,240],[1011,325],[1013,432],[1010,541],[838,541]],
   leadership:[[1000,119],[1043,111],[1165,111],[1246,118],[1274,152],[1272,215],[1274,310],[1274,401],[1274,538],[1004,543],[1006,480],[1008,383],[1005,292],[1008,204]]
  };
  shrines.forEach(s=>{
   const el=tile(layer,'shrine-plate',s.left,s.end-s.src,s.src);
   el.style.clipPath='polygon('+outlines[s.key].map(([x,y])=>(x-s.src)+'px '+y+'px').join(',')+')';
  });
  // The lift mouth is a single clean painting; no baked-in platform or rope.
  const lift=document.createElement('div');lift.className='corridor-lift-entry';layer.appendChild(lift);
  // Real mounted plaques: world-space art, behind every actor and lit by
  // exactly the same lantern as the surrounding masonry.
  if(mountBoards){
   const locations=[{left:587,top:265,width:266},...shrines.map(s=>s.inscription)];
   for(const pos of locations){
    const board=document.createElement('div');board.className='shrine-mounted-board';
    Object.assign(board.style,{left:pos.left+'px',top:pos.top+'px',width:pos.width+'px'});
    layer.appendChild(board);
   }
  }
  return layer;
 }
 const camera=document.getElementById('caseCamera');camera.querySelector('.landscape').replaceWith(create(true));
 const shot=document.getElementById('murtiShot');shot.querySelector('.murti-scene-art').replaceWith(create());
 const buttons=[...document.querySelectorAll('[data-case]')];
 for(const s of shrines){
  const b=buttons.find(b=>b.dataset.case===s.key);
  const [x,y,w,h]=s.hit;
  b.style.setProperty('--book-x',x+s.offset+'px');b.style.setProperty('--book-y',y+'px');b.style.setProperty('--book-w',w+'px');b.style.setProperty('--book-h',h+'px');
  b.style.setProperty('--inscription-x',(s.inscription.left-x-s.offset)+'px');
  b.style.setProperty('--inscription-y',(s.inscription.top-y)+'px');
  b.style.setProperty('--inscription-width',s.inscription.width+'px');
  b.dataset.approachX=s.world;b.dataset.approachY='570';
 }
 return {width,height,shrines,pulley,byKey:Object.fromEntries(shrines.map(s=>[s.key,s]))};
})();
