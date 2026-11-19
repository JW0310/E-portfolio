const portfolioUrl = new URL('../../../index.html', import.meta.url);
export const projectsHref = new URL('#projects', portfolioUrl).href;

export const projects = Object.freeze([
  {id:'nba', label:'Analyse NBA', category:'Data & BI', dialog:'nbaDialog'},
  {id:'sncf', label:'Étude SNCF', category:'Data & BI', dialog:'sncfDialog'},
  {id:'insertion', label:'Insertion professionnelle', category:'Data & BI', dialog:'insertionDialog'},
  {id:'bitcoin', label:'Marché du Bitcoin', category:'Data & BI', dialog:'bitcoinDialog'},
  {id:'portfolio', label:'Création du portfolio', category:'Web', dialog:'portfolioDialog'},
  {id:'animation', label:'Apprendre une langue', category:'Communication', dialog:'animationDialog'}
]);

let catalogue;
export function loadPortfolio() {
  catalogue ??= readPortfolio();
  return catalogue;
}

async function readPortfolio() {
  const response = await fetch(portfolioUrl);
  if (!response.ok) throw new Error('Portfolio indisponible');

  // The template keeps the original page inert. Only its catalogued content is read.
  const template = document.createElement('template');
  template.innerHTML = await response.text();
  const root = template.content;
  const cards = [...root.querySelectorAll('#projects article.project-card')];
  if (!cards.length) throw new Error('Catalogue introuvable');

  const items = new Map();
  for (const project of projects) {
    const article = cards.find(card => card.querySelector('[data-dialog]')?.dataset.dialog === project.dialog);
    const detail = root.getElementById(project.dialog);
    if (!article || !detail) continue;

    const resolve = value => new URL(value, portfolioUrl).href;
    const pictures = [...detail.querySelectorAll('img[src]')];
    if (!pictures.length) {
      const cover = article.querySelector('img[src]');
      if (cover) pictures.push(cover);
    }
    if (project.id === 'nba') {
      const first = pictures[0];
      if (first) {
        const base = first.getAttribute('src');
        for (let i = 2; i <= 3; i++) {
          const image = first.cloneNode(false);
          image.src = base.replace('dashboard1', 'dashboard' + i);
          image.alt = 'Tableau de bord NBA, vue ' + i;
          pictures.push(image);
        }
      }
    }
    const video = detail.querySelector('video source[src]');
    items.set(project.id, {
      title: detail.querySelector('h2')?.textContent.trim() || project.label,
      description: detail.querySelector('p.fr')?.textContent.trim() || article.querySelector('p.fr')?.textContent.trim(),
      pictures: pictures.map(image => ({
        src: resolve(image.getAttribute('src')),
        alt: image.getAttribute('alt') || project.label
      })),
      video: video ? resolve(video.getAttribute('src')) : null,
      documents: [...detail.querySelectorAll('a[download]')].map(link => ({
        href: resolve(link.getAttribute('href')),
        label: link.querySelector('.fr')?.textContent.trim() || link.textContent.trim()
      }))
    });
  }
  return {cards, items};
}
