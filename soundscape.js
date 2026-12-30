// One continuous, reversible ambience bed, independent of animation playback.
window.RasatalSound=(()=>{
  const button=document.getElementById('soundToggle'), label=button.querySelector('.sound-label');
  const audio=document.createElement('audio');
  audio.src='assets/namgyal-chant-loop.mp3';audio.loop=true;audio.preload='none';audio.hidden=true;
  document.body.append(audio);
  const storage='rasatal-sound';
  let preference=null;
  try{preference=localStorage.getItem(storage)}catch{}
  let enabled=false,starting=false,ctx=null,filter=null,gain=null,dry=null,echoSend=null,p=0,lastUpdate=0;
  const mix=(a,b,t)=>a+(b-a)*t;
  const points=[
    [0,.54,10000],[1.2,.58,8500],[2.2,.66,6500],[3,.48,4800],[5.65,.60,5500],
    [7,.68,5000],[10.28,.72,5000],[11.55,.76,4500],[11.86,.7,3800],
    [12.16,.44,650],[12.70,.16,290],[12.92,.045,230],[13.25,.10,400],
    [13.85,.60,5200],[15.26,.67,4300],[15.59,.50,2600],[16.49,.43,4200],
    [17.15,.64,8500],[18.44,.56,10000],[20.85,.20,350],[21.5,.12,250],[22.18,.2,450],[23.2,.5,4500],[24.5,.56,10000]
  ];
  function profile(){
    let left=points[0],right=points[1];
    for(let i=1;i<points.length;i++){right=points[i];left=points[i-1];if(p<=right[0])break}
    let t=Math.max(0,Math.min(1,(p-left[0])/(right[0]-left[0])));t=t*t*(3-2*t);
    const quiet=document.getElementById('murtiReader')?.open?.25:1;
    return [mix(left[1],right[1],t)*quiet,Math.exp(mix(Math.log(left[2]),Math.log(right[2]),t))];
  }
  // The banyan slip, shaft and courtyard arrival share the same progress
  // clock as the painted body: F.slip=15.26, F.impact=16.74.
  function shaftEcho(){
    if(p<15.26||p>=16.74)return 0;
    const t=Math.min(1,(p-15.26)/.30);
    return .42+.58*t*t*(3-2*t);
  }
  function apply(force=false){
    const now=performance.now();if(!force&&now-lastUpdate<100)return;lastUpdate=now;
    const [v,cutoff]=profile();
    if(gain&&ctx){
      const time=ctx.currentTime,playing=enabled||starting,echo=shaftEcho();
      gain.gain.setTargetAtTime(playing?v:0,time,playing?.28:.06);
      filter.frequency.setTargetAtTime(cutoff,time,.22);
      // Stop feeding the chamber on impact; existing reflections continue
      // decaying naturally. Scrubbing backward follows the same window.
      if(dry&&echoSend){
        dry.gain.setTargetAtTime(1-.30*echo,time,.13);
        echoSend.gain.setTargetAtTime(playing?.85*echo:0,time,.075);
      }
    }else audio.volume=enabled||starting?v:0;
  }
  function paint(){
    button.dataset.playing=String(enabled);
    button.setAttribute('aria-pressed',String(enabled));
    button.setAttribute('aria-label',enabled?'Mute ambient soundtrack':'Enable ambient soundtrack');
    label.textContent=enabled?'Sound on':'Sound off';
  }
  function remember(value){preference=value;try{localStorage.setItem(storage,value)}catch{}}
  function connect(){
    if(ctx)return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    try{
      ctx=new AC();const source=ctx.createMediaElementSource(audio);
      filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.55;
      gain=ctx.createGain();gain.gain.value=0;
      // A dry path plus a filtered, decaying echo of the SAME chant,
      // not a new audio clip, so it stays phase-continuous with the journey.
      dry=ctx.createGain();dry.gain.value=1;
      echoSend=ctx.createGain();echoSend.gain.value=0;
      const reflection=ctx.createDelay(1);reflection.delayTime.value=.36;
      const damp=ctx.createBiquadFilter();damp.type='lowpass';damp.frequency.value=3000;damp.Q.value=.4;
      const feedback=ctx.createGain();feedback.gain.value=.43;
      const wet=ctx.createGain();wet.gain.value=.64;
      source.connect(filter);filter.connect(dry);dry.connect(gain);
      filter.connect(echoSend);echoSend.connect(reflection);reflection.connect(damp);
      damp.connect(feedback);feedback.connect(reflection);damp.connect(wet);wet.connect(gain);
      gain.connect(ctx.destination);
      audio.volume=1;
    }catch{ctx=null;filter=null;gain=null;dry=null;echoSend=null}
  }
  async function start(){
    if(enabled||starting)return;
    starting=true;
    connect();const resumed=ctx?.resume().catch(()=>{});
    apply(true);
    try{
      await audio.play();await resumed;
      if(preference==='off'&&!starting){audio.pause();return;}
      enabled=true;remember('on');paint();apply(true);
    }catch{enabled=false;paint()}
    finally{starting=false;}
  }
  function stop(){
    starting=false;enabled=false;remember('off');audio.pause();apply(true);paint();
  }
  button.addEventListener('click',()=>enabled||starting?stop():start());
  // Standard browser autoplay restrictions require a genuine user gesture.
  const unlock=e=>{
    if(preference==='off'||!e.isTrusted||e.target===button||button.contains(e.target))return;
    if(e.type==='keydown'&&['Escape','Tab','Shift','Control','Alt','Meta'].includes(e.key))return;
    start();
  };
  document.addEventListener('pointerup',unlock,{passive:true});
  document.addEventListener('keydown',unlock);
  document.addEventListener('touchend',unlock,{passive:true});
  const dialog=document.getElementById('murtiReader');
  if(dialog)new MutationObserver(()=>apply(true)).observe(dialog,{attributes:true,attributeFilter:['open']});
  paint();
  return {setProgress(value){p=value;if(enabled||starting)apply();}};
})();
