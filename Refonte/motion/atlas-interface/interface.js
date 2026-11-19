(() => {
  'use strict';
  const sections=window.ATLAS_SECTIONS, D=64, unit=8, INTRO=14;
  const byId=id=>document.getElementById(id), app=document.querySelector('.atlas-app'), canvas=byId('map');
  const content=byId('screen-content'), screen=byId('section-screen'), slider=byId('progress'), play=byId('play');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
  const landing=byId('depart'), mapPlace=byId('map-place'), flightCaption=byId('flight-caption');
  const drawnDecor = new URLSearchParams(location.search).get('decor') === 'atlas';
  const aerial = drawnDecor ? null : new Image();
  const motion=new AtlasMotion(canvas,aerial), nav=byId('section-nav'), select=byId('section-select');
  let time=-INTRO,section=-1,playing=false,raf=0,anchor=0,base=0,scrollPending=false,scrollTarget=null,transition=null,geometry=null;
  let posterMotion;
  const buttons=[];
  sections.forEach((s,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=s.label;b.addEventListener('click',()=>go(i));nav.append(b);buttons.push(b);
    const option=document.createElement('option');option.value=i;option.textContent=s.label;select.append(option);
  });
  function showTeaser(destination, index) {
    const editorial = window.ATLAS_EDITORIAL[destination.id];
    const link = document.createElement('a');
    link.className = 'teaser-poster';
    link.href = destination.id === 'accueil' ? 'accueil.html' : 'section.html?section=' + encodeURIComponent(destination.id);
    link.style.setProperty('--ink-accent', editorial.accent);

    const copy = document.createElement('div');
    copy.className = 'teaser-copy';
    const title = document.createElement('h1');
    title.id = 'section-title';
    title.textContent = destination.label;
    const pitch = document.createElement('p');
    pitch.textContent = editorial.teaser;
    const action = document.createElement('span');
    action.className = 'poster-action';
    action.textContent = editorial.action;
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    action.append(arrow);
    copy.append(title, pitch, action);

    const art = document.createElement('div');
    art.className = 'teaser-art';
    art.setAttribute('aria-hidden', 'true');
    const edition = document.createElement('span');
    edition.className = 'poster-edition';
    edition.textContent = String(index + 1).padStart(2, '0') + ' / ATLAS';
    const signature = document.createElement('span');
    signature.className = 'poster-signature';
    signature.textContent = editorial.artLabel;
    art.append(edition, signature);
    posterMotion = window.AtlasSectionMotion.mount(art, destination.id);
    link.append(copy, art);
    content.replaceChildren(link);
  }

  function showSection(k){
    if(k===section)return;const s=sections[k];
    showTeaser(s, k);
    section=k;
    content.scrollTop=0;byId('section-label').textContent=s.label;byId('section-index').textContent=`${String(k+1).padStart(2,'0')} / 08`;
    byId('progress-label').textContent=s.label;byId('progress-value').textContent=`${String(k+1).padStart(2,'0')} — 08`;byId('map-location').textContent=s.label;
    byId('announcement').textContent=`Section ${k+1} sur 8 : ${s.label}`;select.value=String(k);
    buttons.forEach((b,i)=>i===k?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
    byId('previous').disabled=k===0;byId('next').disabled=k===7;
    byId('continue').innerHTML=k===7?'Revenir à l’accueil <span aria-hidden="true">↗</span>':'Étape suivante <span aria-hidden="true">↗</span>';
  }

  function drawOpening(progress, photo) {
    const frame = reduced.matches ? 0 : progress;
    const skyline = 1 - ease((frame - .24) / .51);
    const flight = ease((frame - .22) / .17) * (1 - ease((frame - .69) / .29));
    const copy = 1 - ease((frame - .09) / .34);
    const straighten = ease((frame - .27) / .63);
    const crop = ease((frame - .76) / .24);
    app.dataset.skyline = String(skyline > .02);
    app.dataset.aerialVisible = String(photo && skyline < .95);
    app.style.setProperty('--skyline-opacity', skyline.toFixed(4));
    app.style.setProperty('--skyline-scale', String(1 + .16 * ease(frame / .74)));
    app.style.setProperty('--skyline-shift', `${-44 * ease(frame / .74)}px`);
    app.style.setProperty('--copy-opacity', copy.toFixed(4));
    app.style.setProperty('--copy-shift', `${-48 * (1 - copy)}px`);
    app.style.setProperty('--flight-opacity', String(.48 * flight));
    app.style.setProperty('--flight-label', String(flight));
    app.style.setProperty('--map-pitch', `${photo ? 34 * (1 - straighten) : 0}deg`);
    app.style.setProperty('--map-scale', String(photo ? 1 + .23 * (1 - straighten) : 1));
    app.style.setProperty('--map-mobile-height', `${100 - 44 * crop}%`);
    app.style.setProperty('--map-mobile-origin', `${72 + 16 * crop}%`);
    landing.inert = copy < .35;
    const caption = frame < .68 ? 'Survol de La Défense' : photo ? 'Vue aérienne · Ouest parisien' : 'Carte du parcours';
    if (flightCaption.textContent !== caption) flightCaption.textContent = caption;
  }

  function draw(t){
    time=clamp(t,-INTRO,D);
    const routeTime = Math.max(0, time);
    const opening = time < 0;
    const introProgress = clamp((time + INTRO) / INTRO, 0, 1);
    const k=Math.min(7,Math.floor(routeTime/unit)),local=routeTime-k*unit;
    const phase = opening ? 'opening' : 'route';
    if (app.dataset.phase !== phase) {
      app.dataset.phase = phase;
      byId('skip-main').href = opening ? '#depart' : '#section-screen';
    }
    showSection(k);
    const reducedTime=k*unit+1.2;
    const cameraTime = reduced.matches ? reducedTime : routeTime;
    const cameraOpening = reduced.matches ? 1 : introProgress;
    const mapVisible = !opening || (!reduced.matches && introProgress > .24);
    const m = mapVisible ? motion.draw(cameraTime, cameraOpening) : motion.state(cameraTime, cameraOpening);
    app.dataset.photo = String(m.photo);
    drawOpening(introProgress, m.photo);
    if (opening) {
      screen.inert = true;
      screen.setAttribute('aria-hidden', 'true');
      geometry = null;
      return;
    }
    posterMotion.draw(reduced.matches ? .62 : .43 + .43 * ease(local / 4.7));
    const place = m.photo ? m.place : 'Un parcours, huit destinations.';
    if (mapPlace.textContent !== place) mapPlace.textContent = place;
    const reveal=reduced.matches?1:ease((local-.1)/.95)*(k===7?1:1-ease((local-4.75)/.65));
    const inner=reduced.matches?1:ease((local-.4)/.8)*(k===7?1:1-ease((local-4.65)/.65));
    const departing = k < 7 && local >= 4.75 ? 1 - reveal : 0;
    app.style.setProperty('--reveal',reveal.toFixed(4));app.style.setProperty('--content-reveal',inner.toFixed(4));app.style.setProperty('--shift',`${(1-reveal)*12}px`);app.style.setProperty('--screen-scale',String(.94+.06*reveal));app.style.setProperty('--travel',String(departing));
    screen.inert=reveal<.8;screen.setAttribute('aria-hidden',String(reveal<.2));
    const nextName=sections[Math.min(7,k+1)].label;if(byId('next-label').textContent!==nextName)byId('next-label').textContent=nextName;
    byId('travel-caption').setAttribute('aria-hidden',String(departing < .2));
    slider.value=String(routeTime);slider.setAttribute('aria-valuetext',`${sections[k].label}, ${Math.round(routeTime/D*100)} pour cent du parcours`);
    app.dataset.reduced=String(reduced.matches);
    // Anchor the HTML callout to the actual map point, including cover cropping.
    if(!geometry){const r=canvas.getBoundingClientRect(),scale=Math.max(r.width/1920,r.height/1080);geometry={r,scale,x:(r.width-1920*scale)*(innerWidth<=760?.88:.5),y:(r.height-1080*scale)*.5};}
    const pointX=geometry.r.left+geometry.x+m.focusX*geometry.scale,pointY=geometry.r.top+geometry.y+m.focusY*geometry.scale;
    const marker=byId('position-marker');marker.style.left=`${clamp(pointX+17,16,innerWidth-100)}px`;marker.style.top=`${pointY+(innerWidth<=760?-44:38)}px`;
    if(innerWidth>760){const start=screen.offsetLeft+screen.offsetWidth,mid=innerHeight/2,span=Math.max(0,pointX-start),end=pointY-mid+30,connector=byId('connector');connector.style.left=`${start}px`;connector.style.width=`${span}px`;connector.style.top=`${mid-30}px`;const svg=connector.querySelector('svg');svg.setAttribute('viewBox',`0 0 ${Math.max(1,span)} 60`);svg.querySelector('path').setAttribute('d',`M0 30 H${span*.44} Q${span*.58} 30 ${span*.68} ${end} H${span}`);}
    updateReadingHint();
  }
  function updateReadingHint(){byId('screen-state').textContent=content.scrollTop+content.clientHeight<content.scrollHeight-3?'Faites défiler cet écran pour lire la suite':'Vous êtes à destination';}
  content.addEventListener('scroll',updateReadingHint,{passive:true});
  function range(){return Math.max(1,document.documentElement.scrollHeight-innerHeight);}
  function syncScroll(){
    window.scrollTo({top:(time+INTRO)/(D+INTRO)*range(),behavior:'instant'});
    scrollTarget = window.scrollY;
  }
  function request(){if(!raf)raf=requestAnimationFrame(tick);}
  function stop(){playing=false;transition=null;play.querySelector('span').textContent='Lire l’animation';play.setAttribute('aria-label','Lire l’animation');play.setAttribute('aria-pressed','false');}
  function tick(now){
    raf=0;
    if(transition){const p=clamp((now-transition.start)/transition.ms);draw(transition.from+(transition.to-transition.from)*ease(p));if(p===1){const focusAfter=transition.focusAfter;transition=null;syncScroll();if(focusAfter)screen.focus({preventScroll:true});}else request();}
    else if(playing){draw(base+(now-anchor)/1000);if(time>=D){stop();syncScroll();}else request();}
    else if(scrollPending){scrollPending=false;draw(window.scrollY/range()*(D+INTRO)-INTRO);}
  }
  function seek(t){stop();scrollPending=false;draw(t);syncScroll();}
  function go(k){
    const focusAfter=screen.contains(document.activeElement);stop();scrollPending=false;const target=k*unit+1.25;
    if(time<0||reduced.matches||Math.abs(k-section)>1){seek(target);if(focusAfter)screen.focus({preventScroll:true});return;}
    // Keep the spatial journey when following neighbouring destinations.
    transition={from:time,to:target,start:performance.now(),ms:Math.max(750,Math.min(2500,Math.abs(target-time)*360)),focusAfter};request();
  }
  play.addEventListener('click',()=>{if(playing){stop();syncScroll();return;}stop();if(time>=D)draw(1.25);playing=true;base=time;anchor=performance.now();play.querySelector('span').textContent='Mettre en pause';play.setAttribute('aria-label','Mettre l’animation en pause');play.setAttribute('aria-pressed','true');request();});
  byId('previous').addEventListener('click',()=>go(Math.max(0,section-1)));byId('next').addEventListener('click',()=>go(Math.min(7,section+1)));byId('continue').addEventListener('click',()=>go(section===7?0:section+1));select.addEventListener('change',()=>go(Number(select.value)));
  byId('explore').addEventListener('click', event => {
    event.preventDefault();
    stop();
    scrollPending = false;
    if (reduced.matches) {
      seek(1.25);
      screen.focus({ preventScroll: true });
      return;
    }
    transition = {from:time,to:1.25,start:performance.now(),ms:2250,focusAfter:true};
    request();
  });
  byId('back-to-opening').addEventListener('click', event => {
    event.preventDefault();
    seek(-INTRO);
  });
  slider.addEventListener('input',()=>seek(Number(slider.value)));
  function release(){if(playing||transition){stop();syncScroll();}scrollTarget=null;}
  const scrollingInside=(target,dy)=>content.contains(target)&&(dy>0?content.scrollTop+content.clientHeight<content.scrollHeight-2:content.scrollTop>1);
  addEventListener('wheel',e=>{if(!scrollingInside(e.target,e.deltaY))release();},{passive:true});
  let touchY=0;
  addEventListener('touchstart',e=>{touchY=e.touches[0]?.clientY||0;},{passive:true});
  addEventListener('touchmove',e=>{const y=e.touches[0]?.clientY||0,dy=touchY-y;touchY=y;if(!scrollingInside(e.target,dy)&&!e.target.closest('input,select'))release();},{passive:true});
  addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea,[contenteditable="true"]'))return;if(e.key===' '&&e.target.closest('button,a'))return;if(['PageDown','PageUp','ArrowDown','ArrowUp','Home','End',' '].includes(e.key)){const dy=['PageUp','ArrowUp','Home'].includes(e.key)?-1:1;if(!scrollingInside(e.target,dy))release();}});
  addEventListener('pointerdown',e=>{if(!e.target.closest('button,input,select,a')&&!content.contains(e.target))release();},{passive:true});
  addEventListener('scroll',()=>{
    if (playing || transition) return;
    const synced = scrollTarget !== null && Math.abs(window.scrollY - scrollTarget) < 1;
    scrollTarget = null;
    if (synced) return;
    scrollPending = true;
    request();
  },{passive:true});
  addEventListener('resize',()=>{geometry=null;syncScroll();draw(time);},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();syncScroll();}});
  reduced.addEventListener('change',()=>{stop();draw(time);syncScroll();});
  // Local render contract: absolute time controls both map and HTML screen.
  window.__seek=t=>{app.dataset.render='true';stop();scrollPending=false;draw(t);content.scrollTop=0;updateReadingHint();};
  draw(-INTRO);
  const hash=location.hash.slice(1),initial=sections.findIndex(s=>s.id===hash);
  if(initial>=0)seek(initial*unit+1.25);
  if (aerial) {
    aerial.addEventListener('load', () => draw(time), { once: true });
    aerial.src = 'media/ouest-paris-ign.webp';
  }
  window.__ready=true;
})();
