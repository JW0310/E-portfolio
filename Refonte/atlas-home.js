(() => {
  'use strict';

  const sections = window.ATLAS_SECTIONS;
  const editorial = window.ATLAS_EDITORIAL;
  if (!sections || !editorial) return;

  const byId = id => document.getElementById(id);
  const atlas = document.querySelector('.atlas');
  const stage = atlas.querySelector('.stage');
  const cinema = stage.querySelector('.cinema');
  const hero = atlas.querySelector('.hero');
  const track = atlas.querySelector('.scroll-track');
  const video = byId('film');
  const still = byId('film-still');
  const poster = byId('chapter-panel');
  const art = byId('chapter-art');
  const controls = byId('route-controls');
  const skipLink = byId('skip-link');
  const transfer = byId('transfer');
  const menu = byId('index-menu');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const livePointer = matchMedia('(any-pointer: fine)');
  const portraitFilm = matchMedia('(max-width: 760px) and (max-aspect-ratio: 4/5)');
  const savesData = Boolean(navigator.connection?.saveData);
  const chapterPath = 'motion/atlas-interface/section.html?section=';
  const stillPath = index => 'assets/atlas/frame-' + index + '.webp';
  const endTime = 1103 / 24;
  const stations = [209, 332, 454, 576, 699, 821, 943, 1065].map(frame => frame / 24);
  const dwell = .40;
  const nodes = sections.map(section => byId(section.id));
  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (start, end, progress) => start + (end - start) * progress;
  const format = index => String(index + 1).padStart(2, '0') + ' / 08';

  let chapter = -1;
  let active = -1;
  let pendingFocus = '';
  let chapterArt;
  let anchors = [];
  let trackEnd = 0;
  let stillIndex = 0;
  let motionAvailable = true;
  let filmSource = '';
  let drawFrame = 0;
  let flight = null;
  let viewY = 0;
  let previousDraw = 0;
  let wantsVideo = false;
  let desiredTime = 0;
  let decodedTime = null;
  let seekTime = 0;
  let seekStarted = 0;
  let loadStarted = 0;
  let liveScene;
  let liveRequested = false;
  let liveReady = false;
  let sceneTime = 0;
  let stageVisible = true;

  const liveEligible = () => livePointer.matches && !reduced.matches && !savesData;
  const liveActive = () => liveReady && liveEligible();

  async function startLiveScene() {
    if (liveRequested || !liveEligible()) return;
    liveRequested = true;
    try {
      const [{mountLiveAtlas},{elapsedSeconds}] = await Promise.all([
        import('./atlas-live.mjs'), import('./preview/projets/clock.mjs')
      ]);
      liveScene = await mountLiveAtlas(cinema, {
        ambientClock: elapsedSeconds,
        onFrame() {
          liveReady = true;
          syncRenderer();
          requestDraw();
        },
        onFailure() {
          liveScene = undefined;
          liveReady = false;
          syncRenderer();
          requestDraw();
        }
      });
      syncRenderer();
    } catch {
      // The original film remains usable when WebGL or a scene asset fails.
    }
  }

  function syncRenderer() {
    const mode = liveActive() ? 'webgl' : 'film';
    liveScene?.setView(sceneTime, liveEligible() && stageVisible);
    if (cinema.dataset.renderer === mode) return;
    cinema.dataset.renderer = mode;
    if (mode === 'webgl' && filmSource) {
      video.classList.remove('is-visible');
      video.removeAttribute('src');
      video.load();
      filmSource = '';
      wantsVideo = false;
    }
  }

  for (const section of sections) {
    const tick = document.createElement('a');
    tick.className = 'route-tick';
    tick.dataset.stop = section.id;
    tick.href = '#' + section.id;
    tick.setAttribute('aria-label', section.label);
    tick.title = section.label;
    byId('route-ticks').append(tick);
  }

  const stopLinks = [...document.querySelectorAll('a[data-stop]')];
  for (const link of stopLinks) link.href = '#' + link.dataset.stop;

  function setStill(index) {
    if (index === stillIndex) return;
    stillIndex = index;
    still.src = stillPath(index);
  }

  function loadFilm() {
    if (liveActive() || !motionAvailable || reduced.matches || savesData) return;
    const source = 'assets/atlas/' + (portraitFilm.matches ? 'parcours-mobile.mp4' : 'parcours.mp4');
    if (source === filmSource) return;
    filmSource = source;
    decodedTime = null;
    loadStarted = performance.now();
    video.classList.remove('is-visible');
    video.preload = 'metadata';
    video.src = source;
  }

  function seekFilm(seconds, fallback, resting = false) {
    const fixed = resting || reduced.matches || savesData || !motionAvailable || seconds < .55;
    wantsVideo = !fixed;
    desiredTime = seconds;
    if (fixed || !video.classList.contains('is-visible')) setStill(fallback);
    if (fixed) {
      if (still.complete && still.naturalWidth) video.classList.remove('is-visible');
      return;
    }
    loadFilm();
    if (video.readyState < 1 || video.seeking) return;
    const target = Math.min(Math.round(seconds * 24) / 24, video.duration - .025);
    if (Math.abs(video.currentTime - target) > 1 / 48) {
      seekStarted = performance.now();
      seekTime = target;
      video.currentTime = target;
    } else if (video.readyState >= 2) {
      decodedTime = video.currentTime;
      video.classList.add('is-visible');
    }
  }

  function showScene(seconds, fallback, resting = false) {
    sceneTime = seconds;
    liveScene?.setView(seconds, liveEligible() && stageVisible);
    if (!liveActive()) seekFilm(seconds, fallback, resting);
  }

  for (const event of ['loadedmetadata', 'loadeddata']) {
    video.addEventListener(event, requestDraw);
  }
  video.addEventListener('seeked', () => {
    if (video.readyState >= 2 && !video.seeking) {
      decodedTime = video.currentTime;
      if (wantsVideo && Math.abs(decodedTime - desiredTime) < .42) video.classList.add('is-visible');
    }
    requestDraw();
  });
  still.addEventListener('load', requestDraw);
  video.addEventListener('error', () => {
    motionAvailable = false;
    video.classList.remove('is-visible');
    requestDraw();
  });

  function measure() {
    cancelFlight();
    anchors = nodes.map(node => node.getBoundingClientRect().top + window.scrollY);
    trackEnd = track.getBoundingClientRect().bottom + window.scrollY - stage.offsetHeight;
    viewY = window.scrollY;
    requestDraw();
  }

  function requestDraw() {
    if (!drawFrame) drawFrame = requestAnimationFrame(draw);
  }

  function showChapter(index) {
    if (index === chapter) return;
    chapter = index;
    const {id, label} = sections[index];
    const content = editorial[id];
    byId('chapter-title').textContent = label;
    byId('chapter-number').textContent = format(index);
    byId('chapter-lead').textContent = content.teaser;
    byId('chapter-action').textContent = content.action;
    let chapterURL = chapterPath + encodeURIComponent(id) + '&from=portfolio';
    if (id === 'accueil') chapterURL = 'preview/accueil/';
    if (id === 'competences') chapterURL = 'motion/atlas-interface/competences.html';
    byId('chapter-link').href = chapterURL;
    byId('chapter-link').style.setProperty('--poster', 'color-mix(in srgb, #c5d9e7 85%, ' + content.accent + ')');
    art.replaceChildren();
    chapterArt = window.AtlasSectionMotion?.mount(art, id);
    chapterArt?.draw(.78);
  }

  function setActive(index) {
    if (active === index) return;
    active = index;
    for (const link of stopLinks) {
      if (sections[index]?.id === link.dataset.stop) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    }
    if (index >= 0) byId('live').textContent = sections[index].label + ', étape ' + (index + 1) + ' sur 8';
  }

  function showPoster(index) {
    const entering = poster.hidden || index !== chapter;
    showChapter(index);
    poster.hidden = false;
    if (entering && !reduced.matches) {
      poster.classList.remove('is-entering');
      void poster.offsetWidth;
      poster.classList.add('is-entering');
    }
    if (pendingFocus === sections[index].id) {
      pendingFocus = '';
      byId('chapter-link').focus({preventScroll: true});
    }
  }

  function timelineAt(y) {
    if (y < anchors[0] - .5) {
      const progress = clamp((y - 12) / (anchors[0] - 12));
      return {index: -1, progress, time: stations[0] * progress};
    }

    let index = 0;
    while (index < sections.length - 1 && y >= anchors[index + 1] - .5) index++;
    const final = index === sections.length - 1;
    const nextY = final ? trackEnd : anchors[index + 1];
    const phase = clamp((y - anchors[index]) / Math.max(1, nextY - anchors[index]));
    const travel = clamp((phase - dwell) / (1 - dwell));
    return {index, final, travel, time: mix(stations[index], final ? endTime : stations[index + 1], travel)};
  }

  function waitingForFrame(now) {
    if (liveActive() || !wantsVideo || !motionAvailable) return false;
    if (video.readyState < 1) return now - loadStarted < 900;
    return video.seeking && now - seekStarted < 220 &&
      (decodedTime === null || Math.abs(seekTime - decodedTime) > .23);
  }

  function draw(now) {
    drawFrame = 0;
    if (!anchors.length) return;
    const elapsed = Math.min(40, previousDraw ? now - previousDraw : 16);
    previousDraw = now;

    if (flight) {
      advanceFlight(now, elapsed);
    } else {
      const scrollY = Math.max(0, window.scrollY);
      const difference = scrollY - viewY;
      const height = stage.offsetHeight;
      const jump = Math.abs(difference) > 3.5 * height || scrollY > trackEnd + 2;
      if (reduced.matches || savesData || (!motionAvailable && !liveActive()) || jump || Math.abs(difference) < 1 ||
          timelineAt(viewY).time === timelineAt(scrollY).time) {
        viewY = scrollY;
      } else {
        const step = Math.min(Math.abs(difference), height * .00064 * elapsed,
          Math.max(.8, Math.abs(difference) * (1 - Math.exp(-elapsed / 85))));
        if (!waitingForFrame(now)) viewY += Math.sign(difference) * step;
        requestDraw();
      }
    }

    const state = timelineAt(viewY);
    if (state.index < 0) {
      const {progress} = state;
      const fade = reduced.matches ? 0 : clamp(progress / .52);
      const time = reduced.matches ? 0 : state.time;
      atlas.dataset.phase = 'hero';
      atlas.style.setProperty('--hero-opacity', String(1 - fade));
      atlas.style.setProperty('--hero-offset', (-32 * fade) + 'px');
      atlas.style.setProperty('--map-blend', reduced.matches ? '0' : String(clamp((progress - .54) / .46)));
      hero.inert = fade > .90;
      skipLink.href = hero.inert ? '#accueil' : '#titre';
      poster.hidden = true;
      controls.hidden = true;
      transfer.hidden = reduced.matches || fade < .96;
      transfer.querySelector('p').textContent = 'Survol de La Défense';
      setActive(-1);
      showScene(time, progress > .69 && !reduced.matches ? 1 : 0);
      if (pendingFocus === 'depart' && viewY < 2) {
        pendingFocus = '';
        byId('titre').focus({preventScroll: true});
      }
      return;
    }

    const {index, final, travel} = state;
    const between = !final && travel > .035 && !reduced.matches;
    const time = reduced.matches ? stations[index] : state.time;

    atlas.dataset.phase = 'journey';
    hero.inert = true;
    atlas.style.setProperty('--hero-opacity', '0');
    atlas.style.setProperty('--map-blend', '1');
    controls.hidden = false;
    skipLink.href = between ? '#route-controls' : '#chapter-panel';
    transfer.hidden = !between;
    setActive(index);
    if (between) {
      poster.hidden = true;
      transfer.querySelector('p').textContent = 'En route vers ' + sections[index + 1].label;
    } else {
      showPoster(index);
    }
    byId('route-name').textContent = between ? sections[index + 1].label : sections[index].label;
    byId('route-number').textContent = format(between ? index + 1 : index);
    byId('route-next').disabled = final;
    controls.style.setProperty('--route-progress', String(Math.min(1, (index + (reduced.matches ? 0 : travel)) / 7)));
    const resting = travel === 0 || (final && travel === 1);
    const fallback = !reduced.matches && (between || final) && travel > .5 ? index + 2 : index + 1;
    showScene(time, fallback, resting);
  }

  function cancelFlight() {
    if (!flight) return;
    flight = null;
    pendingFocus = '';
  }

  function updateHash(id) {
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
  }

  function makeFlight(from, to, id, updateUrl) {
    const stops = anchors.flatMap((start, index) => {
      const end = anchors[index + 1] ?? trackEnd;
      return [start, mix(start, end, dwell)];
    });
    const low = Math.min(from, to);
    const high = Math.max(from, to);
    const middle = stops.filter(point => point > low && point < high);
    if (to < from) middle.reverse();
    const points = [from, ...middle, to];
    const legs = points.slice(1).map((end, index) => {
      const start = points[index];
      const seconds = Math.abs(timelineAt(end).time - timelineAt(start).time);
      const millisecondsPerSecond = Math.min(start, end) < anchors[0] ? 385 : 585;
      const duration = seconds > .025
        ? Math.max(90, seconds * millisecondsPerSecond)
        : Math.max(70, Math.min(220, Math.abs(end - start) * .33));
      return {start, end, duration};
    });
    return {legs, legIndex: 0, elapsed: 0, to, id, updateUrl};
  }

  function advanceFlight(now, elapsed) {
    const leg = flight.legs[flight.legIndex];
    if (!waitingForFrame(now)) flight.elapsed += elapsed;
    const progress = clamp(flight.elapsed / leg.duration);
    const eased = progress * progress * (3 - 2 * progress);
    viewY = mix(leg.start, leg.end, eased);
    window.scrollTo({top: viewY, behavior: 'instant'});
    if (progress === 1) {
      flight.elapsed = 0;
      flight.legIndex++;
      if (flight.legIndex === flight.legs.length) {
        viewY = flight.to;
        if (flight.updateUrl) updateHash(flight.id);
        flight = null;
      }
    }
    if (flight) requestDraw();
  }

  function go(id, {fly = false, focus = false, updateUrl = true} = {}) {
    const index = sections.findIndex(section => section.id === id);
    if (id !== 'depart' && index < 0) return;
    cancelFlight();
    const top = index < 0 ? 0 : anchors[index] + 1;
    menu.open = false;
    pendingFocus = focus ? id : '';
    if (!fly || reduced.matches || savesData || (!motionAvailable && !liveActive()) || Math.abs(viewY - top) < 2) {
      if (updateUrl) updateHash(id);
      window.scrollTo({top, behavior: 'instant'});
      viewY = top;
      requestDraw();
      return;
    }

    loadFilm();
    flight = makeFlight(viewY, top, id, updateUrl);
    requestDraw();
  }

  for (const link of stopLinks) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      go(link.dataset.stop, {fly: link.id === 'explore', focus: event.detail === 0 || menu.open});
    });
  }
  byId('route-prev').addEventListener('click', () => {
    const {travel, final} = timelineAt(viewY);
    const previous = travel > .035 && !final ? active : active - 1;
    go(sections[previous]?.id ?? 'depart', {fly: true, focus: previous < 0});
  });
  byId('route-next').addEventListener('click', () => {
    if (sections[active + 1]) go(sections[active + 1].id, {fly: true});
  });
  byId('chapter-link').addEventListener('click', event => {
    const section = sections[chapter];
    if (!section || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    history.replaceState(null, '', '#' + section.id);
  });
  skipLink.addEventListener('click', event => {
    event.preventDefault();
    const target = skipLink.hash.slice(1);
    if (target === 'accueil') go(target, {focus: true});
    else byId(target)?.focus({preventScroll: true});
  });
  byId('explore').addEventListener('pointerenter', loadFilm, {once: true});
  byId('explore').addEventListener('focus', loadFilm, {once: true});
  window.addEventListener('scroll', requestDraw, {passive: true});
  window.addEventListener('resize', measure, {passive: true});
  window.addEventListener('wheel', cancelFlight, {passive: true});
  window.addEventListener('touchstart', cancelFlight, {passive: true});
  window.addEventListener('keydown', event => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) cancelFlight();
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) cancelFlight();
    syncRenderer();
    startLiveScene();
    measure();
  });
  livePointer.addEventListener('change', () => {
    syncRenderer();
    startLiveScene();
    requestDraw();
  });
  window.addEventListener('hashchange', () => {
    if (location.hash) go(location.hash.slice(1), {updateUrl: false});
  });

  document.documentElement.classList.add('enhanced');
  measure();
  if (location.hash) go(location.hash.slice(1), {updateUrl: false});
  new IntersectionObserver(([entry]) => {
    stageVisible = entry.isIntersecting;
    syncRenderer();
  }).observe(stage);
  window.addEventListener('load', () => requestAnimationFrame(startLiveScene), {once: true});
})();
