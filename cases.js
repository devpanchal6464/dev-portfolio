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
  // Evidence from the previous portfolio. Images are requested only inside the
  // selected reader, never while loading the animated journey.
  const imageBase = 'assets/case-studies/';
  const videoBase = 'assets/case-studies/';
  const isVideo = file => /\.mp4$/i.test(file);
  const mediaURL = file => (isVideo(file) ? videoBase : imageBase) + file;
  const evidence = {
    seo: [
      ['mob1.png','Keyword: Gangrene treatment'],
      ['mob3.png','Keyword: Cyprus student visa'],
      ['mob2.png','Keyword: AIIMS Delhi online registration']
    ],
    commerce: ['groom1.png','groom2.png','groom3.png','groom4.png','groom5.png'].map((file,i)=>[file,'Groom Canine / Shop Canine — '+(i+1)]),
    web: ['mymbbs1.png','mymbbs3.png','mymbbs2.png','mymbbs4.png','mymbbs5.png','mymbbs6.png'].map((file,i)=>[file,'MyMBBSAdmission — '+(i+1)]),
    social: [
      ...['social1.png','social3.png','social2.png','social4.png','social5.jpg','social6.jpg'].map((file,i)=>[file,'Social media & creative work — '+(i+1)]),
      ['social7.mp4','Social media video — 1'],
      ['social8.mp4','Social media video — 2'],
      ['social9.png','Social media & creative work — 7']
    ],
    leadership: []
  };
  const galleryStyle=document.createElement('style');
  galleryStyle.textContent=`
    #murtiDetails .case-summary{margin:12px 0 17px}
    #murtiDetails .case-summary h3{margin:0 0 10px}
    #murtiDetails .case-stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,132px),1fr));gap:7px;margin:0 0 9px}
    #murtiDetails .case-stat{display:flex;flex-direction:column;min-width:0;gap:3px;padding:10px 11px;background:linear-gradient(125deg,#e0bb81b0,#f1d5a575);border:1px solid #a5794990;box-shadow:inset 0 0 0 2px #edc99360}
    #murtiDetails .case-stat strong{display:block;font-size:clamp(23px,2.1vw,34px);font-weight:500;letter-spacing:-.03em;line-height:1.05;color:#753a22;font-variant-numeric:tabular-nums}
    #murtiDetails .case-stat span{font-size:.75em;line-height:1.25;font-weight:600;color:#51301e}
    #murtiDetails .case-stat small{font-size:.64em;line-height:1.25;color:#70492d}
    #murtiDetails .case-contents{display:flex;gap:5px 8px;flex-wrap:wrap;margin:0 0 12px;padding:7px 0;border-bottom:1px solid #97653980}
    #murtiDetails .case-contents button{font:inherit;font-size:.72em;line-height:1.25;color:#60381f;background:#c59b6450;border:1px solid #ac7847;padding:5px 9px;cursor:pointer;text-align:left}
    #murtiDetails .case-contents button:hover{background:#b57d4360}
    #murtiDetails .case-contents button:focus-visible{outline:2px solid #7a4424;outline-offset:2px}
    #murtiDetails .case-tools{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px;padding:0}
    #murtiDetails .case-tools li{list-style:none;background:#e9c99880;border:1px solid #aa7c4f60;padding:3px 8px!important;font-size:.77em!important;margin:0!important;color:#573923}
    #murtiDetails .case-detail-section{scroll-margin-top:4px}
    #murtiDetails .case-outcome{margin:6px 0 10px}
    @media(max-width:650px){#murtiDetails .case-stat-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}#murtiDetails .case-stat{padding:7px 5px}#murtiDetails .case-stat strong{font-size:22px}#murtiDetails .case-stat span{font-size:.73em}#murtiDetails .case-stat small{font-size:.66em}}

    #murtiDetails .case-evidence {margin:20px 0 8px;padding-top:12px;border-top:1px solid #80523480}
    #murtiDetails .case-evidence h3{margin:0 0 7px}
    #murtiDetails .case-evidence-note{font-size:.75em;font-style:italic;color:#684329;margin:0 0 10px}
    #murtiDetails .case-evidence-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));gap:10px}
    #murtiDetails .case-evidence-card{box-sizing:border-box;display:flex;flex-direction:column;align-items:stretch;gap:0;min-width:0;width:100%;padding:4px;background:#d3b17c;border:1px solid #805538;border-radius:2px;box-shadow:0 2px 4px #4b271d35;cursor:zoom-in;color:#412819;font:inherit;text-align:left;white-space:normal}
    #murtiDetails .case-evidence-card:hover,#murtiDetails .case-evidence-card:focus-visible{border-color:#743a22;box-shadow:0 0 0 2px #743a2290;outline:none}
    #murtiDetails .case-evidence-card img{display:block;width:100%;aspect-ratio:4/3;object-fit:contain;background:#e5d4b5;border:1px solid #956d44;box-sizing:border-box}
    #murtiDetails .case-evidence-card.video-card{cursor:pointer}
    #murtiDetails .case-evidence-card .video-preview{display:grid;place-items:center;box-sizing:border-box;width:100%;aspect-ratio:4/3;background:radial-gradient(ellipse,#6c4129,#35251b);border:1px solid #a67948;color:#f4dbb4;padding:5px}
    #murtiDetails .video-preview b{display:grid;place-items:center;border:1px solid #c89c65;border-radius:50%;width:44px;height:44px;font-size:20px;font-weight:400;padding-left:2px;box-sizing:border-box}
    #caseEvidenceViewer .evidence-image-area video{display:block;position:absolute;inset:0;width:100%;height:100%;max-height:100%;object-fit:contain;background:#19110d;transition:opacity .18s}
    #caseEvidenceViewer .evidence-image-area{position:relative}
    #caseEvidenceViewer .evidence-image-area.video-stage{background:radial-gradient(ellipse at 50% 42%,#513525 0%,#261912 52%,#18110c 100%);overflow:hidden}
    #caseEvidenceViewer .video-stage.preview-pending video{opacity:0}
    #caseEvidenceViewer .video-stage .video-overlay{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;pointer-events:none;background:linear-gradient(transparent 27%,#160c0750 50%,transparent 73%)}
    #caseEvidenceViewer .video-stage button.video-play{pointer-events:auto;display:grid;place-items:center;gap:9px;border:0;background:transparent;color:#fff1d3;font:600 clamp(14px,1.2vw,19px) Georgia,serif;text-shadow:0 2px 5px #000;min-width:120px;padding:10px}
    #caseEvidenceViewer .video-play .play-disc{box-sizing:border-box;width:clamp(74px,8vw,108px);height:clamp(74px,8vw,108px);border-radius:50%;display:grid;place-items:center;padding-left:.08em;background:#281810db;border:2px solid #e4c18b;box-shadow:0 3px 25px #0009,inset 0 0 0 4px #b98a4733;color:#ffe5ac;font:400 clamp(27px,3vw,42px) Georgia,serif;transition:background .18s,transform .18s}
    #caseEvidenceViewer button.video-play:hover .play-disc,#caseEvidenceViewer button.video-play:focus-visible .play-disc{background:#6c442a;transform:scale(1.07)}
    #caseEvidenceViewer .video-status{margin:0;color:#f1d7ad;font-size:13px;text-shadow:0 2px 4px #000;background:#23160edc;padding:5px 10px;border-radius:2px;line-height:1.25;text-align:center}
    #caseEvidenceViewer .video-status:empty{display:none}
    @media(prefers-reduced-motion:reduce){#caseEvidenceViewer .video-play .play-disc,#caseEvidenceViewer .evidence-image-area video{transition:none}}
    #caseEvidenceViewer [hidden]{display:none!important}
    #murtiDetails .case-evidence-card img[hidden]{display:none}
    #murtiDetails .case-evidence-card span{display:block;padding:6px 4px 4px;font-size:.69em;line-height:1.25;overflow-wrap:anywhere}
    #caseEvidenceViewer{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(96vw,1400px);height:min(94dvh,1000px);max-width:none;max-height:none;padding:14px;border:1px solid #a37a4a;border-radius:2px;background:#2d2018;color:#f4dfbf;font-family:Georgia,serif;overflow:hidden}
    #caseEvidenceViewer[open]{display:flex;flex-direction:column;gap:9px}
    #caseEvidenceViewer::backdrop{background:#120d0adb}
    #caseEvidenceViewer .evidence-header,#caseEvidenceViewer .evidence-footer{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap}
    #caseEvidenceViewer h2{font-size:clamp(15px,2vw,23px);line-height:1.2;margin:0;flex:1;min-width:0;overflow-wrap:anywhere}
    #caseEvidenceViewer button,#caseEvidenceViewer a{box-sizing:border-box;background:#473125;border:1px solid #aa8053;color:#f4dfbf;border-radius:2px;padding:8px 12px;min-height:38px;font:inherit;font-size:14px;cursor:pointer;text-decoration:none}
    #caseEvidenceViewer button:hover,#caseEvidenceViewer a:hover{background:#60432f}
    #caseEvidenceViewer button:focus-visible,#caseEvidenceViewer a:focus-visible{outline:2px solid #f1d49f;outline-offset:2px}
    #caseEvidenceViewer button:disabled{opacity:.35;cursor:default}
    #caseEvidenceViewer .evidence-image-area{min-height:0;flex:1;display:grid;grid-template: minmax(0,1fr) / minmax(0,1fr);place-items:center;overflow:auto;overscroll-behavior:contain;background:#18120e;border:1px solid #6a4833}
    #caseEvidenceViewer .evidence-image-area img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain}
    #caseEvidenceViewer .evidence-image-area.enlarged{display:block;cursor:zoom-out}
    #caseEvidenceViewer .evidence-image-area.enlarged img{max-width:none;max-height:none;min-width:100%;height:auto}
    #caseEvidenceViewer .evidence-counter{font-size:13px}
    @media(max-width:650px){#murtiDetails .case-evidence-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#murtiDetails .case-evidence-card{padding:3px}#caseEvidenceViewer{padding:9px}#caseEvidenceViewer button,#caseEvidenceViewer a{padding:7px 9px;font-size:12px}}

    /* Case reader: dark ink against the existing painted parchment. */
    #murtiReader .cloud-art{filter:brightness(1.075) saturate(.86)}
    #murtiReader .cloud-content{color:#20140d;font-weight:500;scrollbar-color:#62462e #efd29d;line-height:1.48}
    #murtiReader .cloud-content h2{color:#2d160e;font-weight:700}
    #murtiReader .cloud-content h3{color:#331909;font-weight:700}
    #murtiReader .cloud-content .cloud-client{color:#352015;font-weight:600;border-bottom-color:#8b5d36}
    #murtiDetails .case-stat{background:#f5e0b7;border:1px solid #83603b;box-shadow:inset 0 0 0 2px #fff1ce}
    #murtiDetails .case-stat strong{color:#371a0c;font-weight:700}
    #murtiDetails .case-stat span{color:#28180e;font-weight:700;font-size:.82em}
    #murtiDetails .case-stat small{color:#392719;font-weight:500;font-size:.74em}
    #murtiDetails .case-contents{border-bottom-color:#86603a}
    #murtiDetails .case-contents button{color:#fff3ce;background:#51301d;border:1px solid #392010;font-size:.79em;font-weight:600}
    #murtiDetails .case-contents button:hover{background:#6b4027;color:#fff7e2}
    #murtiDetails .case-contents button:focus-visible{outline-color:#2d160e}
    #murtiDetails .case-tools li{background:#f3dfb9;border:1px solid #987044;color:#2b190f;font-weight:600}
    #murtiDetails .case-evidence{border-top-color:#86603a}
    #murtiDetails .case-evidence-note{color:#392318;font-size:.82em;font-weight:500}
    #murtiDetails .case-evidence-card{background:#efd7af;color:#29180e;border-color:#805538}
    #murtiDetails .case-evidence-card span{font-size:.77em;font-weight:600}
    @media(max-width:650px){
      #murtiDetails .case-stat small{font-size:.74em}
      #murtiDetails .case-stat strong{font-size:22px}
      #murtiDetails .case-stat span{font-size:.82em}
      #murtiDetails .case-evidence-card span{font-size:.78em}
    }
  `;
  document.head.append(galleryStyle);
  const viewer=document.createElement('dialog');
  viewer.id='caseEvidenceViewer';
  viewer.setAttribute('aria-labelledby','caseEvidenceTitle');
  viewer.innerHTML='<div class="evidence-header"><h2 id="caseEvidenceTitle"></h2><button type="button" data-action="close">Close ×</button></div><div class="evidence-image-area"><img alt=""><video controls playsinline preload="none" hidden></video><div class="video-overlay" hidden><button type="button" class="video-play" aria-label="Play video"><span class="play-disc" aria-hidden="true">▶</span><span class="play-label">Play video</span></button><p class="video-status" role="status" aria-live="polite"></p></div></div><div class="evidence-footer"><button type="button" data-action="prev">‹ Previous</button><span class="evidence-counter" aria-live="polite"></span><button type="button" data-action="next">Next ›</button><button type="button" data-action="zoom" aria-pressed="false">Zoom in</button><a target="_blank" rel="noopener noreferrer">Open original</a></div>';
  document.body.append(viewer);
  const viewImg=viewer.querySelector('img'), viewTitle=viewer.querySelector('h2'), viewArea=viewer.querySelector('.evidence-image-area'), viewCounter=viewer.querySelector('.evidence-counter'), viewLink=viewer.querySelector('a'), viewPrev=viewer.querySelector('[data-action="prev"]'), viewNext=viewer.querySelector('[data-action="next"]'), viewZoom=viewer.querySelector('[data-action="zoom"]'), viewClose=viewer.querySelector('[data-action="close"]');
  const viewVideo=viewer.querySelector('video'),videoOverlay=viewer.querySelector('.video-overlay'),videoPlay=viewer.querySelector('.video-play'),videoStatus=viewer.querySelector('.video-status'),playLabel=videoPlay.querySelector('.play-label');
  let previewTimer=0,previewPosition=0,videoStarted=false,videoAttempt=0,activeVideoURL='';
  function previewReady(){
    if(!activeVideoURL)return;
    viewArea.classList.remove('preview-pending');
    clearTimeout(previewTimer);
    if(!videoStarted && viewVideo.paused)videoStatus.textContent='';
  }
  function showVideoPrompt(label='Play video',status=''){
    videoOverlay.hidden=false;videoPlay.hidden=false;playLabel.textContent=label;videoPlay.setAttribute('aria-label',label);videoStatus.textContent=status;
  }
  function startVideo(){
    if(!activeVideoURL)return;
    const attempt=++videoAttempt;
    videoStatus.textContent='Starting video…';
    if(viewVideo.error){viewVideo.load();}
    viewVideo.play().catch(()=>{
      if(attempt===videoAttempt && activeVideoURL)showVideoPrompt('Play video','Press Play to retry, or open the original video.');
    });
  }
  videoPlay.addEventListener('click',startVideo);
  viewVideo.addEventListener('loadedmetadata',()=>{
    if(!activeVideoURL || videoStarted || !viewVideo.paused)return;
    // A short seek requests an actual preview frame without autoplay.
    if(Number.isFinite(viewVideo.duration)&&viewVideo.duration>0){
      previewPosition=Math.min(1,viewVideo.duration/4);
      try{viewVideo.currentTime=previewPosition;}catch(_){}
    }
    if(viewVideo.readyState>=2)previewReady();
  });
  viewVideo.addEventListener('loadeddata',previewReady);
  viewVideo.addEventListener('seeked',()=>{if(viewVideo.readyState>=2)previewReady()});
  viewVideo.addEventListener('play',()=>{
    if(!activeVideoURL)return;
    // Both the central and native Play controls start at the beginning.
    if(!videoStarted){
      videoStarted=true;
      if(previewPosition>0 && Math.abs(viewVideo.currentTime-previewPosition)<.4){
        try{viewVideo.currentTime=0;}catch(_){}
      }
    }
    videoPlay.hidden=true;videoOverlay.hidden=false;videoStatus.textContent='Starting video…';
  });
  viewVideo.addEventListener('playing',()=>{if(activeVideoURL){previewReady();videoOverlay.hidden=true;videoStatus.textContent=''}});
  viewVideo.addEventListener('waiting',()=>{if(activeVideoURL&&videoStarted&&!viewVideo.paused){videoOverlay.hidden=false;videoPlay.hidden=true;videoStatus.textContent='Buffering video…'}});
  viewVideo.addEventListener('pause',()=>{if(activeVideoURL&&videoStarted&&!viewVideo.ended){videoOverlay.hidden=true;videoStatus.textContent=''}});
  viewVideo.addEventListener('ended',()=>{if(activeVideoURL)showVideoPrompt('Replay video')});
  viewVideo.addEventListener('error',()=>{if(activeVideoURL){clearTimeout(previewTimer);showVideoPrompt('Retry video','Video could not load. Try again or open the original.')}});

  let evidenceList=[],evidenceIndex=0,returnFocus=null;
  function setZoom(on){
    viewArea.classList.toggle('enlarged',on);viewZoom.textContent=on?'Fit image':'Zoom in';viewZoom.setAttribute('aria-pressed',String(on));viewArea.scrollTop=0;viewArea.scrollLeft=0;
  }
  function clearVideo(){
    activeVideoURL='';++videoAttempt;clearTimeout(previewTimer);
    videoStarted=false;previewPosition=0;videoOverlay.hidden=true;videoStatus.textContent='';
    viewArea.classList.remove('video-stage','preview-pending');
    viewVideo.pause();viewVideo.preload='none';
    if(viewVideo.hasAttribute('src')){viewVideo.removeAttribute('src');viewVideo.load();}
  }
  function updateViewer(){
    const [file,label]=evidenceList[evidenceIndex];setZoom(false);
    clearVideo();
    const video=isVideo(file),url=mediaURL(file);
    viewTitle.textContent=label;viewLink.href=url;
    viewImg.hidden=video;viewVideo.hidden=!video;viewZoom.hidden=video;
    if(video){
      viewImg.removeAttribute('src');
      clearTimeout(awakenTimer);stopSpeech();
      activeVideoURL=url;viewArea.classList.add('video-stage','preview-pending');
      showVideoPrompt('Play video','Loading preview…');
      viewVideo.setAttribute('aria-label',label);
      viewVideo.preload='metadata';viewVideo.src=url;viewVideo.load();
      previewTimer=setTimeout(()=>{
        if(activeVideoURL===url&&!videoStarted)videoStatus.textContent='Press Play to watch';
      },5000);
    }else{
      viewImg.alt=label;viewImg.src=url;
    }
    viewCounter.textContent=(evidenceIndex+1)+' / '+evidenceList.length;
    viewPrev.disabled=evidenceIndex===0;viewNext.disabled=evidenceIndex===evidenceList.length-1;
  }
  function openEvidence(list,index,trigger){
    returnFocus=trigger;evidenceList=list;evidenceIndex=index;updateViewer();
    viewer.showModal();viewClose.focus({preventScroll:true});
  }
  function stepEvidence(delta){
    const next=evidenceIndex+delta;
    if(next>=0&&next<evidenceList.length){evidenceIndex=next;updateViewer();}
  }
  viewClose.addEventListener('click',()=>viewer.close());
  viewPrev.addEventListener('click',()=>stepEvidence(-1));
  viewNext.addEventListener('click',()=>stepEvidence(1));
  viewZoom.addEventListener('click',()=>setZoom(!viewArea.classList.contains('enlarged')));
  viewer.addEventListener('keydown',e=>{
    if(e.target===viewVideo)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();stepEvidence(e.key==='ArrowLeft'?-1:1);}
  });
  viewer.addEventListener('close',()=>{clearVideo();viewImg.removeAttribute('src');if(dialog.open)returnFocus?.focus({preventScroll:true});returnFocus=null});
  dialog.addEventListener('close',()=>{if(viewer.open)viewer.close()});
  function fillEvidence(key){
    const list=evidence[key]||[];
    if(!list.length)return;
    const section=document.createElement('section');section.className='case-evidence';section.dataset.caseSection='evidence';
    const title=document.createElement('h3');title.textContent='Visual Highlights';
    const note=document.createElement('p');note.className='case-evidence-note';note.textContent=list.some(([file])=>isVideo(file))?'Select an image to inspect it or a video to play.':'Select an image to inspect it.';
    const grid=document.createElement('div');grid.className='case-evidence-grid';
    list.forEach(([file,label],index)=>{
      const button=document.createElement('button');button.type='button';button.className='case-evidence-card';
      const caption=document.createElement('span');caption.textContent=label;
      if(isVideo(file)){
        button.classList.add('video-card');button.setAttribute('aria-label','Play '+label);
        const preview=document.createElement('div');preview.className='video-preview';preview.setAttribute('aria-hidden','true');
        const icon=document.createElement('b');icon.textContent='▶';preview.append(icon);
        button.append(preview,caption);
      }else{
        button.setAttribute('aria-label','Enlarge '+label);
        const img=document.createElement('img');img.alt=label;img.loading='lazy';img.decoding='async';
        img.addEventListener('error',()=>{img.hidden=true;caption.textContent=label+' — image unavailable';},{once:true});
        img.src=mediaURL(file);
        button.append(img,caption);
      }
      button.addEventListener('click',()=>openEvidence(list,index,button));
      grid.append(button);
    });
    section.append(title,note,grid);details.append(section);
  }
  // Results and responsibilities are derived from the existing portfolio and résumé.
  // No new performance figures or client sites are inferred.
  const caseMeta={
    seo:{metrics:[['2,000+','Organic clicks','From 1,500'],['250K+','Search impressions','From 100K'],['62+','First-page keywords','Google search results']],role:'Managed SEO across six brands, including keyword research, on-page changes, technical fixes and performance monitoring.',tools:['Google Search Console','Google Analytics','Keyword research','Technical SEO']},
    commerce:{metrics:[['3+','Marketplace platforms','Amazon, Flipkart, Blinkit']],role:'Developed WordPress websites for pet grooming and products, optimized product and service pages, and managed marketplace catalog, pricing and inventory.',tools:['WordPress','Amazon','Flipkart','Blinkit','Product SEO']},
    web:{metrics:[['1.48K','Organic clicks','First 28 days'],['163K','Search impressions','First 28 days']],role:'Designed and developed the responsive education website, implemented on-page and technical SEO, improved page speed and monitored organic performance.',tools:['Google Search Console','Core Web Vitals','Sitemaps','On-page SEO']},
    social:{metrics:[],role:'Planned and created social media content, visual designs and videos, working with the wider marketing team.',tools:['Canva','Content planning','Social media optimization','Video editing']},
    leadership:{metrics:[['15+','Team members','Team management'],['5+','International markets','Integrated initiatives'],['200%','Digital revenue growth','Portfolio-reported'],['180%','Marketing efficiency growth','Portfolio-reported']],role:'Coordinated integrated campaigns, team collaboration, marketing automation and analytics across businesses and markets.',tools:['SEO','Social media','Paid campaigns','Marketing automation','Analytics']}
  };
  function makeSection(title,value,key){
    const section=document.createElement('section');section.className='case-detail-section';section.dataset.caseSection=key;
    const h=document.createElement('h3');h.textContent=title;section.append(h);
    if(Array.isArray(value)){const ul=document.createElement('ul');for(const line of value){const li=document.createElement('li');li.textContent=line;ul.append(li)}section.append(ul)}
    else if(value){const p=document.createElement('p');p.textContent=value;section.append(p)}
    return section;
  }
  function jumpTo(key){
    const target=[...details.querySelectorAll('[data-case-section]')].find(el=>el.dataset.caseSection===key);
    if(!target)return;
    const top=article.scrollTop+target.getBoundingClientRect().top-article.getBoundingClientRect().top-5;
    article.scrollTo({top:Math.max(0,top),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  function renderCase(key){
    const data=cases[key],meta=caseMeta[key];
    document.getElementById('murtiTitle').textContent=data.title;
    document.getElementById('murtiClient').textContent=data.client;
    details.replaceChildren();
    const list=[...data.left,...data.right],outcome=list.find(([h])=>h==='Results');
    const contents=document.createElement('nav');contents.className='case-contents';contents.setAttribute('aria-label','Jump to case study section');
    const jumps=[...(meta.metrics.length||outcome?[['Results','results']]:[]),['My role','role'],['Strategy & execution','strategy']];
    if(evidence[key].length)jumps.push(['Visual highlights ('+evidence[key].length+')','evidence']);
    for(const [label,dest] of jumps){const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.addEventListener('click',()=>jumpTo(dest));contents.append(btn)}
    details.append(contents);
    if(meta.metrics.length||outcome){
      const summary=makeSection('Key results',null,'results');summary.classList.add('case-summary');
      if(meta.metrics.length){
        const grid=document.createElement('div');grid.className='case-stat-grid';
        for(const [number,label,sub] of meta.metrics){const stat=document.createElement('div');stat.className='case-stat';const n=document.createElement('strong');n.textContent=number;const l=document.createElement('span');l.textContent=label;const sm=document.createElement('small');sm.textContent=sub;stat.append(n,l,sm);grid.append(stat)}
        summary.append(grid);
      }
      // Keep qualitative outcomes too; quantified results are already displayed above.
      if(key==='commerce'&&outcome){const ul=document.createElement('ul');ul.className='case-outcome';for(const line of outcome[1].slice(1)){const li=document.createElement('li');li.textContent=line;ul.append(li)}summary.append(ul)}
      details.append(summary);
    }
    details.append(makeSection('My contribution',meta.role,'role'));
    const toolSection=makeSection('Tools & platforms',null,'tools');const ul=document.createElement('ul');ul.className='case-tools';for(const name of meta.tools){const li=document.createElement('li');li.textContent=name;ul.append(li)}toolSection.append(ul);details.append(toolSection);
    for(const [heading,value] of list){
      if(heading==='Results')continue;
      const id=(heading==='Strategy'||heading==='Approach')?'strategy':heading.toLowerCase().replaceAll(' ','-');
      details.append(makeSection(heading,value,id));
    }
    fillEvidence(key);
  }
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
      renderCase(key);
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
