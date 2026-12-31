/* Rasatal v82: look-ahead scheduler (compatible with the v73 SceneAssets API).
   No visual, audio, scroll-distance or case-study changes. */
window.SceneAssets=(()=>{
  const groups=new Map(), warmImages=new Map();
  const phases=[
    {name:'courtyard',at:1.65},
    {name:'alley',at:2.45},
    {name:'lift',at:5.65},
    {name:'bridge',at:7.95},
    {name:'rasatala',at:10.28},
    {name:'film-entry',at:19.05},
    {name:'film-inside',at:20.72},
    {name:'film-exit',at:22.13}
  ];
  const rank=new Map(phases.map((phase,i)=>[phase.name,i]));
  const connection=navigator.connection||{};
  const constrained=()=>connection.saveData||/^(slow-2g|2g)$/.test(connection.effectiveType||'');
  const group=name=>{
    if(!groups.has(name))groups.set(name,{name,jobs:new Map(),started:false,ready:false,complete:false});
    return groups.get(name);
  };
  let inFlight=0,urgent=null,homeReady=false,position=0,pumping=false;
  let lastBlocked=false;
  const isSheet=url=>/\/film59-[^/?]+\.webp(?:\?|$)/.test(url);
  const isRefinement=url=>/\/film60\//.test(url);

  function register(node,url,name){
    const g=group(name);
    let job=g.jobs.get(url);
    if(!job){
      job={g,url,nodes:[],state:'queued',ok:false,optional:isRefinement(url)};
      g.jobs.set(url,job);
      if(!job.optional)g.ready=false;
      g.complete=false;
    }
    if(!job.nodes.includes(node)){
      job.nodes.push(node);
      // Support registration after a group has started without dropping the node.
      if(job.state==='done'||job.state==='loading')node.src=url;
    }
    if(g.started)update(g);
    return node;
  }
  function image(url,name){return register(new Image(),url,name)}
  function warm(url,name){if(!warmImages.has(url))warmImages.set(url,image(url,name))}
  function update(g){
    const jobs=[...g.jobs.values()];
    g.complete=jobs.every(j=>j.state==='done');
    const essential=jobs.filter(j=>!j.optional);
    // The existing cinematic renderer can use its authored contact sheet while
    // individual high-resolution frames finish. If the sheet failed, wait for
    // the refinements instead, just as in the original loader.
    const sheet=g.name.startsWith('film-')&&essential.find(j=>isSheet(j.url));
    const ready=sheet ? (sheet.state==='done'&&sheet.ok)||g.complete
                      : essential.every(j=>j.state==='done');
    if(ready&&!g.ready){
      g.ready=true;
      document.querySelectorAll('[data-scene-group="'+g.name+'"]').forEach(n=>n.classList.remove('scene-dormant'));
    }
  }
  function requestGroup(name){
    const g=group(name);
    if(!g.started){g.started=true;update(g)}
    return g;
  }
  function start(name){requestGroup(name);pump()}
  function load(job){
    job.state='loading';inFlight++;
    const nodes=job.nodes.slice();
    const primary=nodes[0];
    let settled=false;
    const finish=ok=>{
      if(settled)return;settled=true;
      primary.removeEventListener('load',loaded);
      primary.removeEventListener('error',failed);
      job.ok=ok;job.state='done';inFlight--;
      if(!ok)console.warn('Scene asset did not load:',job.url);
      update(job.g);pump();
    };
    const loaded=()=>finish(!!primary.naturalWidth);
    const failed=()=>finish(false);
    primary.addEventListener('load',loaded);
    primary.addEventListener('error',failed);
    // Queue at most a few unique image URLs, not every duplicate DOM layer.
    for(const node of nodes){
      node.fetchPriority=job.g.name===urgent?'high':'auto';
      node.decoding='async';
      node.src=job.url;
    }
    if(primary.complete&&primary.naturalWidth)loaded();
  }
  function pump(){
    if(pumping)return;pumping=true;
    try{
      const limit=urgent?(constrained()?3:6):(constrained()?2:4);
      while(inFlight<limit){
        let chosen=null,best=Infinity;
        for(const g of groups.values()){
          if(!g.started||g.complete)continue;
          const i=rank.get(g.name)??phases.length;
          for(const job of g.jobs.values()){
            if(job.state!=='queued')continue;
            // Essential assets for upcoming scenes (especially the film
            // sheets) precede optional full-resolution film refinements.
            const score=(job.optional?100:0)+i+(g.name===urgent?-50:0);
            if(score<best){best=score;chosen=job}
          }
        }
        if(!chosen)break;
        load(chosen);
      }
    }finally{pumping=false}
  }
  function lookAhead(p,raw){
    const first=phases.findIndex(phase=>phase.at>p);
    if(first<0)return;
    const n=constrained()?1:3;
    // Begin upcoming scenes even if the visitor is reading and not scrolling.
    // A fast scroll schedules the crossed boundaries too, but network
    // concurrency stays capped and the earliest blocked group wins priority.
    const last=Math.min(phases.length-1,first+n-1);
    for(let i=first;i<=last;i++)requestGroup(phases[i].name);
    if(raw>p){
      for(const phase of phases)if(phase.at<=raw&&!group(phase.name).started)requestGroup(phase.name);
    }
  }
  function advance(previous,next,raw){
    position=previous;
    let blocked=false;urgent=null;
    if(next>=previous){
      for(const phase of phases){
        if(next>=phase.at&&!group(phase.name).ready){
          requestGroup(phase.name);
          next=Math.max(previous,phase.at-.0001);
          urgent=phase.name;blocked=true;break;
        }
      }
    }
    if(homeReady||previous>.08||blocked)lookAhead(previous,raw);
    // Schedule enough bandwidth for the next boundary when approaching it.
    if(!urgent){
      const upcoming=phases.find(phase=>phase.at>previous&&!group(phase.name).ready);
      if(upcoming&&upcoming.at-previous<.65){requestGroup(upcoming.name);urgent=upcoming.name}
    }
    pump();
    const status=document.getElementById('sceneLoadStatus');
    if(status&&blocked!==lastBlocked)status.hidden=!blocked;
    lastBlocked=blocked;
    return next;
  }
  const a='assets/';
  document.querySelectorAll('img[data-scene-src]').forEach(node=>register(node,node.dataset.sceneSrc,node.dataset.scene));
  const files={
    courtyard:['achievements.webp','actor/action-cels.webp'],
    alley:['archive.webp','corridor-entry.webp','shrine-board.webp','lift-entry.webp','murti-awake.webp','speech-cloud.webp','actor/lantern-cels.webp','actor/lantern-prop.webp','actor/book-cels.webp'],
    lift:['lift-shaft.webp','talatala.webp','lift-deck.webp','lift-wheel.webp'],
    bridge:['mahatala-bridge.webp','mahatala.webp','rasatala/stool.webp'],
    rasatala:['rasatala/final-wide63.webp']
  };
  for(const [name,paths] of Object.entries(files))paths.forEach(path=>warm(a+path,name));
  for(const [family,count,name] of [['stairs-bare',8,'courtyard'],['door-act',6,'alley']]){
    for(let i=0;i<count;i++)warm(a+'actor/'+family+'-'+i+'.webp',name);
  }
  // Yield to the large home painting and its character before background
  // downloads begin. All deferred scene builders have now registered assets.
  function boot(){
    if(homeReady)return;
    const begin=()=>{homeReady=true;lookAhead(position,position);pump()};
    if('requestIdleCallback' in window)window.requestIdleCallback(begin,{timeout:900});
    else setTimeout(begin,350);
  }
  function init(){
    const home=document.getElementById('landscape');
    if(!home||home.complete)boot();
    else {home.addEventListener('load',boot,{once:true});home.addEventListener('error',boot,{once:true})}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else setTimeout(init,0);
  return {register,image,warm,start,advance,status:()=>Object.fromEntries([...groups].map(([name,g])=>[name,{started:g.started,ready:g.ready,complete:g.complete,files:g.jobs.size,pending:[...g.jobs.values()].filter(j=>j.state!=='done').length}]))};
})();
