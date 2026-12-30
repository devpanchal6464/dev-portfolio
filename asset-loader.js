/* Scene-aware loading for the scroll timeline. All original asset bytes are
   retained; only request timing changes. No service worker or external CDN. */
window.SceneAssets=(()=>{
 const groups=new Map(), warmImages=new Map();
 const phases=[
  {name:'courtyard',at:1.65,lead:.9},
  {name:'alley',at:2.45,lead:1.85},
  {name:'lift',at:5.65,lead:4.7},
  {name:'bridge',at:7.95,lead:6.9},
  {name:'rasatala',at:10.28,lead:8.3},
  {name:'film-entry',at:19.05,lead:15.3},
  {name:'film-inside',at:20.72,lead:17.0},
  {name:'film-exit',at:22.13,lead:18.2}
 ];
 const group=name=>{if(!groups.has(name))groups.set(name,{entries:[],started:false,ready:false,results:[]});return groups.get(name)};
 function register(node,url,name){
   const g=group(name);g.entries.push({node,url});return node;
 }
 function image(url,name){return register(new Image(),url,name)}
 function warm(url,name){if(!warmImages.has(url))warmImages.set(url,image(url,name))}
 function start(name){
   const g=group(name);if(g.started)return;g.started=true;
   const jobs=g.entries.map(({node,url})=>new Promise(resolve=>{
     const done=()=>{node.removeEventListener('load',done);node.removeEventListener('error',done);resolve(!!node.naturalWidth)};
     node.addEventListener('load',done,{once:true});node.addEventListener('error',done,{once:true});
     node.src=url;
     if(node.complete&&node.naturalWidth)done();
   }));
   Promise.all(jobs).then(results=>{
     g.results=results;g.ready=true;
     if(results.includes(false))console.warn('Some scene assets could not load:',name);
     document.querySelectorAll('[data-scene-group="'+name+'"]').forEach(node=>node.classList.remove('scene-dormant'));
   });
 }
 function advance(previous,next,raw){
   // Preload only the upcoming scene(s), not the whole site at launch.
   for(const phase of phases){
     if(!group(phase.name).started && previous>=phase.lead && previous<phase.at)start(phase.name);
   }
   let blocked=false;
   if(next>=previous){
     for(const phase of phases){
       if(next>=phase.at && !group(phase.name).ready){
         start(phase.name);next=Math.max(previous,phase.at-.0001);blocked=true;break;
       }
     }
   }
   const status=document.getElementById('sceneLoadStatus');
   if(status)status.hidden=!blocked;
   return next;
 }
 // HTML images and CSS artwork. Hidden scene artwork is requested only
 // after its corresponding group is reached.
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
 return {register,image,warm,start,advance,status:()=>Object.fromEntries([...groups].map(([name,g])=>[name,{started:g.started,ready:g.ready,files:g.entries.length}]))};
})();
