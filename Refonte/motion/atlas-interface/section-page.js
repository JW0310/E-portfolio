(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const sections = window.ATLAS_SECTIONS;
  const params = new URLSearchParams(location.search);
  const requestedId = params.get('section');
  if (requestedId === 'accueil') {
    const legacyAnchors = {'#chapitre-1': '#source', '#chapitre-2': '#preparer', '#chapitre-3': '#decider'};
    location.replace('accueil.html' + (legacyAnchors[location.hash] ?? location.hash));
    return;
  }
  const fromPortfolio = params.get('from') === 'portfolio';
  if (['profil', 'passions', 'valeur', 'competences', 'parcours'].includes(requestedId)) {
    const origin = fromPortfolio ? '' : '?from=atlas';
    const anchor = location.hash === '#section-main' ? '#contenu' : location.hash;
    location.replace(requestedId + '.html' + origin + anchor);
    return;
  }
  const index = sections.findIndex(section => section.id === requestedId);
  if (index < 0) return;

  const section = sections[index];
  const editorial = window.ATLAS_EDITORIAL[section.id];
  const number = String(index + 1).padStart(2, '0');
  const story = byId('story');
  const header = document.querySelector('.detail-header');
  const stage = story.querySelector('.story-stage');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function sectionUrl(id) {
    if (id === 'accueil') return 'accueil.html';
    return 'section.html?section=' + encodeURIComponent(id) + (fromPortfolio ? '&from=portfolio' : '');
  }

  function atlasUrl() {
    return (fromPortfolio ? '../../index.html' : 'index.html') + '#' + section.id;
  }

  document.title = section.label + ' — Atlas · Justin Walme';
  document.body.style.setProperty('--ink-accent', editorial.accent);
  byId('atlas-return').href = atlasUrl();
  if (fromPortfolio) document.querySelector('.detail-name').href = '../../index.html#depart';
  byId('stage-edition').textContent = number + ' / ' + section.label;
  byId('stage-label').textContent = editorial.artLabel;
  byId('detail-eyebrow').textContent = 'Destination ' + number + ' / ' + section.label;
  byId('detail-title').textContent = section.title;
  byId('detail-lead').textContent = section.lead;

  const chapterContainer = byId('chapters');
  editorial.chapters.forEach((chapter, chapterIndex) => {
    const article = element('article', 'story-chapter');
    article.id = 'chapitre-' + (chapterIndex + 1);
    article.append(
      element('p', 'chapter-index', '0' + (chapterIndex + 1) + ' / ' + chapter.label),
      element('h2', '', chapter.title),
      element('p', 'chapter-text', chapter.text)
    );
    chapterContainer.append(article);
  });

  const extra = byId('detail-extra');
  if (section.items.length || section.links.length) {
    byId('extra-title').textContent = section.id === 'contact' ? 'Échanger' : 'À retenir';
    for (const item of section.items) {
      const row = element('article', 'detail-item');
      const title = element('h3', '', item.title);
      if (item.meta) title.append(element('span', 'item-tag', item.meta));
      row.append(title, element('p', '', item.text));
      byId('detail-items').append(row);
    }
    for (const link of section.links) {
      const anchor = element('a', '', link.label + ' ↗');
      anchor.href = link.href.startsWith('#') ? sectionUrl(link.href.slice(1)) : link.href;
      byId('detail-links').append(anchor);
    }
    extra.hidden = false;
  }

  const nav = byId('detail-nav');
  for (const [offset, label] of [[-1, 'Destination précédente'], [1, 'Destination suivante']]) {
    const destination = sections[index + offset];
    const link = element('a', 'detail-neighbor');
    link.href = destination ? sectionUrl(destination.id) : atlasUrl();
    link.append(
      element('span', '', destination ? label : 'Carte du parcours'),
      element('strong', '', destination ? destination.label : 'Atlas')
    );
    nav.append(link);
  }

  byId('detail-missing').hidden = true;
  story.hidden = false;
  nav.hidden = false;

  const motion = window.AtlasSectionMotion.mount(byId('stage-art'), section.id);
  const meter = byId('stage-meter');
  const count = byId('stage-count');
  let frame = 0;
  let lastProgress = -1;

  function draw() {
    frame = 0;
    const travel = Math.max(1, story.offsetHeight - stage.offsetHeight);
    const progress = Math.max(0, Math.min(1, (header.offsetHeight - story.getBoundingClientRect().top) / travel));
    const artProgress = reducedMotion.matches ? .62 : progress;
    if (artProgress !== lastProgress) {
      motion.draw(artProgress);
      lastProgress = artProgress;
    }
    meter.style.transform = 'scaleX(' + progress + ')';
    const percentage = Math.round(progress * 100) + ' %';
    if (count.textContent !== percentage) count.textContent = percentage;
  }

  function scheduleDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  addEventListener('scroll', scheduleDraw, { passive: true });
  addEventListener('resize', scheduleDraw, { passive: true });
  addEventListener('pageshow', scheduleDraw);
  reducedMotion.addEventListener('change', scheduleDraw);
  draw();
})();
