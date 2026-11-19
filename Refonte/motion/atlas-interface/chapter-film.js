(() => {
  'use strict';

  const stage = document.querySelector('.case-stage');
  const story = document.querySelector('.case-story');
  const film = document.querySelector('.case-film');
  const chapters = [...document.querySelectorAll('.case-chapter')];
  const stops = [...document.querySelectorAll('.case-stops a')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  const frameRate = 24;

  if (new URLSearchParams(location.search).get('from') === 'atlas') {
    document.querySelectorAll('[data-atlas-href]').forEach(link => {
      link.href = link.dataset.atlasHref;
    });
  }

  let anchors = [];
  let frame = 0;
  let activeStop = -1;
  let failed = false;

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function measure() {
    const offset = parseFloat(getComputedStyle(stage).top);
    const top = element => element.getBoundingClientRect().top + scrollY - offset;
    const lastChapter = chapters.at(-1);
    anchors = [{y: top(story), time: 0}, ...chapters.map(chapter => ({
      y: top(chapter),
      time: Number(chapter.dataset.time)
    })), {
      y: top(lastChapter) + lastChapter.offsetHeight - stage.offsetHeight * 1.28,
      time: film.duration
    }];
    schedule();
  }

  function draw() {
    frame = 0;
    const y = scrollY;
    let index = 0;
    while (index + 1 < anchors.length - 1 && y >= anchors[index + 1].y - 1) index++;
    const stop = index - 1;
    if (stop !== activeStop) {
      stops[activeStop]?.removeAttribute('aria-current');
      stops[stop]?.setAttribute('aria-current', 'step');
      activeStop = stop;
    }

    if (reduced.matches || connection?.saveData || failed || film.readyState < 1 || film.seeking) return;
    const from = anchors[index];
    const to = anchors[index + 1];
    const progress = Math.max(0, Math.min(1, (y - from.y) / (to.y - from.y)));
    const time = from.time + (to.time - from.time) * progress;
    const target = Math.min(Math.round(time * frameRate) / frameRate, film.duration - 1 / frameRate);
    if (Math.abs(film.currentTime - target) > 0.5 / frameRate) {
      film.currentTime = target;
    } else if (film.readyState >= 2) {
      film.classList.add('is-visible');
    }
  }

  function syncPreference() {
    if (reduced.matches || connection?.saveData) {
      film.classList.remove('is-visible');
      if (film.hasAttribute('src')) {
        film.removeAttribute('src');
        film.load();
      }
    } else if (!failed && !film.hasAttribute('src')) {
      film.preload = 'auto';
      film.src = film.dataset.src;
    }
    measure();
  }

  film.addEventListener('loadedmetadata', measure);
  film.addEventListener('loadeddata', schedule);
  film.addEventListener('seeked', schedule);
  film.addEventListener('error', () => {
    if (film.hasAttribute('src')) failed = true;
    film.classList.remove('is-visible');
  });
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', measure, {passive: true});
  addEventListener('pageshow', measure);
  reduced.addEventListener('change', syncPreference);
  connection?.addEventListener('change', syncPreference);
  document.fonts.ready.then(measure);
  syncPreference();
})();
