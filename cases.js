(() => {
  const cases = {
    seo:{title:'Website SEO Optimization & Traffic Growth',client:'Britannica Overseas Group of Companies + Clients',left:[
      ['Objective','Improve visibility, keyword rankings and organic traffic across multiple brands.'],
      ['Projects',['Tutelage Study','Innayat Medical','MyMBBSAdmission','Education Malaysia','Britannica Bots','Mobility Solutions']],
      ['Strategy','Keyword and competitor research, on-page optimization, technical SEO and measurement through Google Search Console and Analytics.']
    ],right:[
      ['Execution',['Optimized metadata, headings and internal links.','Resolved crawl, indexing and page-speed issues.','Monitored performance and refined optimization across six brands.']],
      ['Results',['Organic clicks increased from 1,500 to 2,000+.','Search impressions increased from 100K to 250K+.','62+ first-page Google keywords.']]
    ]},
    commerce:{title:'E-Commerce Website Development & Marketplace Management',client:'Groom Canine + Shop Canine',left:[
      ['Objective','Develop a WordPress website for pet grooming and pet products, improve search visibility, and expand sales through marketplaces.'],
      ['Strategy',['Conversion-focused site structure and product UX.','SEO-led product discoverability.','Multi-platform product listings.']]
    ],right:[
      ['Execution',['Developed Groom Canine and Shop Canine on WordPress.','Optimized service and product pages, descriptions and metadata.','Managed Amazon, Flipkart and Blinkit listings, catalog, pricing and inventory.']],
      ['Results',['Products listed on 3+ platforms.','SEO-optimized product visibility.','Integrated service and product ecosystem.']]
    ]},
    web:{title:'Website Design & SEO Traffic Growth',client:'MyMBBSAdmission',left:[
      ['Objective','Build a responsive education website and drive search visibility.'],
      ['Strategy',['Keyword and competitor research.','Responsive website development and on-page SEO.','Technical optimization to support search indexing and performance.']]
    ],right:[
      ['Execution',['Optimized metadata, headings and internal links.','Worked on Core Web Vitals, image compression and page speed.','Implemented sitemap and monitored Google Search Console.']],
      ['Results',['1.48K clicks in the first 28 days.','163K impressions in the first 28 days.']]
    ]},
    social:{title:'Social Media Content, Design & Video Creation',client:'Britannica Overseas Group + Clients',left:[
      ['Focus','Social media content, branding and creative marketing across the client portfolio.'],
      ['Approach',['Content planning and social media optimization.','Creative collaboration on visual content.','Coordination with SEO and paid marketing.']]
    ],right:[
      ['Execution',['Design and content creation.','Video creation and social media content.','Canva for visual assets.']]
    ]},
    leadership:{title:'Global Marketing Leadership',client:'Britannica Overseas Group + Clients',left:[
      ['Objective','Coordinate digital marketing across multiple businesses and markets.'],
      ['Strategy',['Integrated SEO, social media and paid campaigns.','Team management and collaboration.','Marketing automation and analytics infrastructure.']]
    ],right:[
      ['Execution',['Managed a team of 15+.','Led integrated digital initiatives across 5+ international markets.']],
      ['Results',['200% digital revenue growth.','180% marketing efficiency growth.']]
    ]}
  };
  const dialog=document.getElementById('murtiReader'), close=document.getElementById('murtiClose'), listen=document.getElementById('murtiListen'), shot=document.getElementById('murtiShot'), eyes=document.getElementById('murtiEyes'), mouth=document.getElementById('murtiMouth'), details=document.getElementById('murtiDetails'), article=dialog.querySelector('.cloud-content');
  // Coordinates describe local facial areas in the 1366 x 683 painted world.
  // One alternate painted cel is masked to each eye/mouth area; all other art stays still.
  const portraits={
    seo:{x:301,y:341,eyes:[251,303,111,53],mouth:[249,366,95,39],pitch:.64,rate:.81},
    commerce:{x:550,y:205,eyes:[535,181,47,24],mouth:[550,205,43,29],pitch:.76,rate:.87},
    web:{x:749,y:268,eyes:[733,249,42,24],mouth:[749,273,34,24],pitch:.95,rate:.90},
    social:{x:909,y:275,eyes:[882,243,42,49],mouth:[924,258,28,29],pitch:1.19,rate:.79},
    leadership:{x:1158,y:259,eyes:[1110,230,91,31],mouth:[1131,263,65,31],pitch:.69,rate:.85}
  };
  let previous,savedY=0,active=null,utterance=null,zoom=null,awakenTimer=null,recording=null,mouthLoop=0;
  const supported='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
  if(!supported&&!window.MurtiAudio)listen.hidden=true;
  function fill(groups){
    details.replaceChildren();
    for(const [heading,body] of groups){
      const section=document.createElement('section'),h=document.createElement('h3');h.textContent=heading;section.append(h);
      if(Array.isArray(body)){const ul=document.createElement('ul');for(const value of body){const li=document.createElement('li');li.textContent=value;ul.append(li)}section.append(ul)}
      else{const p=document.createElement('p');p.textContent=body;section.append(p)}
      details.append(section);
    }
  }
  function mask(node,r){const [x,y,w,h]=r;node.style.clipPath='inset('+y+'px '+(1366-x-w)+'px '+(683-y-h)+'px '+x+'px round 12px)';}
  function resize(){
    if(!active)return;
    const r=portraits[active],offset=Corridor.byKey[active].offset,w=innerWidth,h=innerHeight,mobile=w<=650;
    const scale=mobile?Math.max(w/250,h/560):Math.max(h/490,w/1000);
    const focusX=mobile?w*.50:w*.31,focusY=mobile?h*.20:h*.35;
    shot.style.transform='translate3d('+(focusX-(r.x+offset)*scale)+'px,'+(focusY-r.y*scale)+'px,0) scale('+scale+')';
    eyes.style.left=mouth.style.left=offset+'px';mask(eyes,r.eyes);mask(mouth,r.mouth);
  }
  addEventListener('resize',resize);
  function stopSpeech(){
    if(supported)speechSynthesis.cancel();
    if(recording){recording.pause();recording.currentTime=0;recording=null}
    cancelAnimationFrame(mouthLoop);mouth.style.opacity='';dialog.classList.remove('recorded','speaking');
    utterance=null;listen.textContent='Listen';
  }
  function speak(){
    if(!active)return;
    if(utterance||recording){stopSpeech();return;}
    const recorded=window.MurtiAudio?.[active];
    if(recorded){
      const a=new Audio(recorded.src);recording=a;listen.textContent='Stop narration';a.preload='auto';
      a.onplaying=()=>{
        if(recording!==a)return;
        dialog.classList.add('recorded','speaking');
        const sync=()=>{if(recording!==a)return;const v=recorded.envelope[Math.floor(a.currentTime/.08)]||0;mouth.style.opacity=v>0.21?'1':'0';mouthLoop=requestAnimationFrame(sync);};sync();
      };
      a.onended=a.onerror=()=>{if(recording===a)stopSpeech()};
      a.play().catch(()=>{if(recording===a)stopSpeech()});
      return;
    }
    if(!supported)return;
    const data=cases[active],r=portraits[active];
    const narrative=[data.title,data.client,...[...data.left,...data.right].map(([heading,body])=>heading+'. '+(Array.isArray(body)?body.join('. '):body))].join('. ');
    const u=new SpeechSynthesisUtterance(narrative);u.lang='en-IN';u.pitch=r.pitch;u.rate=r.rate;u.volume=.92;
    const voices=speechSynthesis.getVoices(),voice=voices.find(v=>v.lang==='en-IN')||voices.find(v=>v.lang.startsWith('en'));if(voice)u.voice=voice;
    utterance=u;listen.textContent='Stop narration';
    u.onstart=()=>{if(utterance===u)dialog.classList.add('speaking')};
    u.onend=u.onerror=()=>{if(utterance===u){utterance=null;dialog.classList.remove('speaking');listen.textContent='Listen'}};
    speechSynthesis.speak(u);
  }
  listen.addEventListener('click',speak);
  document.querySelectorAll('[data-case]').forEach(button=>button.addEventListener('click',()=>{
    const key=button.dataset.case,data=cases[key];if(!data||dialog.open)return;
    const open=()=>{
      const startRect=document.querySelector('#caseCamera').getBoundingClientRect();
      savedY=scrollY;previous=button;active=key;dispatchEvent(new Event('manuscriptopen'));
      document.getElementById('murtiTitle').textContent=data.title;document.getElementById('murtiClient').textContent=data.client;
      fill([...data.left,...data.right]);
      resize();dialog.showModal();document.documentElement.classList.add('reading');article.scrollTop=0;
      close.focus({preventScroll:true});
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const finish=()=>{if(dialog.open&&active===key){dialog.classList.add('awake');if(supported||window.MurtiAudio?.[key])speak()}};
      if(!reduce&&shot.animate){
        zoom=shot.animate([
          {transform:'translate3d('+startRect.left+'px,'+startRect.top+'px,0) scale('+startRect.width/Corridor.width+','+startRect.height/683+')'},
          {transform:shot.style.transform}
        ],{duration:780,easing:'cubic-bezier(.22,.68,.28,1)'});
        awakenTimer=setTimeout(finish,760);
      }else requestAnimationFrame(finish);
      // A selection is an explicit request to hear this murti. If a browser
      // blocks its native voice, the Listen control remains available.
    };
    window.approachManuscript?.(button,open);
  }));
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{clearTimeout(awakenTimer);zoom?.cancel();stopSpeech();dialog.classList.remove('awake');active=null;document.documentElement.classList.remove('reading');window.cancelManuscriptApproach?.();scrollTo(0,savedY);previous?.focus({preventScroll:true})});
})();
