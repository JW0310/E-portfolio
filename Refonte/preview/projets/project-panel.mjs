import {loadPortfolio, projects, projectsHref} from './projects.mjs';

export function bindProjectPanel(onSelection) {
  const dialog = document.getElementById('projects');
  const find = id => dialog.querySelector('#'+id);
  const title = find('project-title');
  const back = find('project-back');
  const list = find('project-list');
  const content = find('project-content');
  const description = find('project-description');
  const media = find('project-media');
  const image = find('project-image');
  const enlarge = find('project-enlarge');
  const previous = find('project-prev');
  const next = find('project-next');
  const counter = find('project-page');
  const links = find('project-links');
  let selected = null;
  let currentItem;
  let pageIndex = 0;
  let revision = 0;

  for (const project of projects) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const label = document.createElement('strong');
    const category = document.createElement('span');
    button.type = 'button';
    button.dataset.project = project.id;
    label.textContent = project.label;
    category.textContent = project.category;
    button.append(label, category);
    button.addEventListener('click', () => show(project.id));
    item.append(button);
    list.append(item);
  }

  function setPage(index) {
    const pictures = currentItem?.pictures || [];
    if (!pictures.length) {
      image.removeAttribute('src');
      media.hidden = true;
      return;
    }
    pageIndex = index;
    const picture = pictures[pageIndex];
    image.src = picture.src;
    image.alt = picture.alt;
    enlarge.href = picture.src;
    counter.textContent = pictures.length>1 ? (pageIndex+1)+' / '+pictures.length : '';
    previous.hidden = next.hidden = pictures.length<=1;
    previous.disabled = pageIndex===0;
    next.disabled = pageIndex===pictures.length-1;
    media.hidden = false;
  }

  function appendLink(label, href, download=false) {
    const link = document.createElement('a');
    link.textContent = label;
    link.href = href;
    if (download) link.download = '';
    else {
      link.target = '_blank';
      link.rel = 'noopener';
    }
    links.append(link);
  }

  async function show(id) {
    const project = projects.find(item => item.id===id);
    if (!project) return;
    const attempt = ++revision;
    selected = id;
    onSelection(id);
    back.hidden = false;
    list.hidden = true;
    content.hidden = false;
    title.textContent = project.label;
    title.focus({preventScroll:true});
    dialog.scrollTop = 0;
    description.textContent = 'Chargement du dossier…';
    links.replaceChildren();
    currentItem = undefined;
    setPage(0);
    try {
      const catalogue = await loadPortfolio();
      if (attempt!==revision) return;
      currentItem = catalogue.items.get(id);
      if (!currentItem) throw new Error('Dossier introuvable');
      title.textContent = currentItem.title;
      description.textContent = currentItem.description || '';
      setPage(0);
      if (currentItem.video) appendLink('Voir la vidéo ↗',currentItem.video);
      for (const file of currentItem.documents) appendLink(file.label,file.href,true);
    } catch {
      if (attempt!==revision) return;
      description.textContent = 'Le dossier n’a pas chargé.';
      appendLink('Ouvrir le portfolio ↗',projectsHref);
    }
  }

  function showList() {
    ++revision;
    selected = null;
    onSelection(null);
    title.textContent = 'Les six projets';
    back.hidden = content.hidden = true;
    list.hidden = false;
    title.focus({preventScroll:true});
    dialog.scrollTop = 0;
  }

  function open(id, trigger) {
    if (typeof dialog.showModal!=='function') return;
    if (!dialog.open) {
      trigger?.focus({preventScroll:true});
      dialog.showModal();
    }
    if (id) void show(id);
    else showList();
  }

  previous.addEventListener('click', () => setPage(pageIndex-1));
  next.addEventListener('click', () => setPage(pageIndex+1));
  back.addEventListener('click', () => {
    const former = selected;
    showList();
    list.querySelector('[data-project="'+former+'"]')?.focus();
  });
  dialog.addEventListener('click', event => { if (event.target===dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    ++revision;
    selected = null;
    onSelection(null);
  });
  return {open,dialog};
}
