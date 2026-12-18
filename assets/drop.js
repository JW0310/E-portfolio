/* Socle commun du « drop » : coloris des paires, relief (la paire sort du cadre) et liens vers les pages projet.
   Partagé par index.html et projet.html. Les textes restent dans contenu.js. */
(function(){
  var COLORIS = {
    clubs:      { modele:"Air Jordan 4 PSG",  nom:"Blanc, bordeaux, gris", bg:"#5E1A2B", fg:"#FFFFFF" },
    superstore: { modele:"adidas Superstar",  nom:"Blanc, noir",           bg:"#ECEAE5", fg:"#000000" },
    villes:     { modele:"München × Berlin",  nom:"City Series",           bg:"#2C4A7A", fg:"#FFFFFF" },
    steam:      { modele:"Converse Chuck 70", nom:"Toile parchemin",       bg:"#E4D9C2", fg:"#000000" },
    dashboards: { modele:"New Balance 990",   nom:"Gris",                  bg:"#A3A8AD", fg:"#000000" },
    deep:       { modele:"Nike SB Dunk Low Travis Scott", nom:"Paisley et flanelle", bg:"#6B4A2F", fg:"#FFFFFF" }
  };
  /* Matière = données utilisées, reformulées depuis le champ « fait » de contenu.js */
  var MATIERE = {
    clubs: "11 140 publications de quatre clubs européens, sur TikTok, Instagram et X.",
    superstore: "9 994 lignes de commandes d'un distributeur, de 2017 à 2020.",
    villes: "Cinq sources ouvertes, dont l'INSEE, Open-Meteo et DVF.",
    steam: "360 avis Steam sur Blender, Krita et Aseprite, stockés dans SQLite.",
    dashboards: "Relevés Bitcoin toutes les 15 minutes (2018 à 2025), insertion des diplômés de master, 371 stations RATP, équipes NBA.",
    deep: "Notes de vins blancs, puis dix types d'images (CIFAR-10)."
  };
  /* Relief : fichier, boîte du détourage dans la photo (gauche, haut, droite, bas, en fraction),
     couleur du fond de studio, et hauteur où commence le cadre (c, en fraction de la photo). */
  var RELIEF = {
    clubs:      { f:"clubs-aj4-psg",        b:[.121,.276,.878,.849], fond:"#592027", c:.52 },
    superstore: { f:"superstore-superstar", b:[.107,.294,.926,.880], fond:"#E3DED4", c:.54 },
    villes:     { f:"villes-city-series",   b:[.046,.421,.954,.591], fond:"#3C5776", c:.515 },
    steam:      { f:"steam-chuck70",        b:[.136,.320,.886,.747], fond:"#D0C2AD", c:.51 },
    dashboards: { f:"dashboards-nb990",     b:[.044,.265,.958,.754], fond:"#9DA0A5", c:.51 },
    deep:       { f:"deep-dunk-travis",     b:[.091,.370,.917,.907], fond:"#583622", c:.56, v:"deep-dunk-travis-vide" }
  };
  /* Modèles 3D (fichiers .glb dans Image/drop/3d/), par projet. Vide : la photo détourée s'affiche.
     Plusieurs noms = plusieurs chaussures côte à côte (City Series : München et Berlin). */
  var MODELES = { deep: ["deep-dunk-travis"] };
  var IMG = "Image/drop/";

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function pc(v){ return (v*100).toFixed(2) + "%"; }

  /* HTML du relief d'un projet. classe : classes en plus (ex. "visuel"). */
  function relief(id, alt, classe){
    var r = RELIEF[id], cw = COLORIS[id] || {};
    if (!r) return "";
    var l = r.b[0], t = r.b[1], w = r.b[2]-r.b[0], h = r.b[3]-r.b[1];
    var det = IMG + "detoure/" + r.f + ".webp";
    /* URL absolue : dans une variable CSS, un chemin relatif se résout depuis assets/drop.css. */
    var style = "--l:"+pc(l)+";--t:"+pc(t)+";--w:"+pc(w)+";--h:"+pc(h)+
      ";--mx:"+pc(l/(1-w))+";--my:"+pc(t/(1-h))+";--c:"+r.c+";--fond:"+r.fond+
      ";--trait:"+(cw.fg||"#000")+";--masque:url('"+new URL(det, document.baseURI).href+"')";
    return '<div class="relief ' + (classe||"") + '" style="' + style + '">' +
      '<div class="relief-scene">' +
        '<div class="relief-cadre"><img class="relief-photo" src="' + IMG + r.f + '.jpg" alt="" loading="lazy"></div>' +
        '<img class="relief-sujet" src="' + det + '" alt="' + esc(alt) + '" loading="lazy">' +
      '</div></div>';
  }

  /* Anime les reliefs d'une zone : sortie du cadre à l'apparition, bascule qui suit le pointeur. */
  function animer(racine){
    var reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var fin = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var els = (racine||document).querySelectorAll(".relief");
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        var r = e.target;
        if (e.isIntersecting){
          r.classList.add("sorti");
          clearTimeout(r._t); r._t = setTimeout(function(){ r.classList.add("calme"); }, 950);
        } else {
          clearTimeout(r._t); r.classList.remove("sorti","calme");
        }
      });
    }, { threshold: 0.45 });
    Array.prototype.forEach.call(els, function(r){
      io.observe(r);
      if (reduit || !fin) return;
      r.addEventListener("pointermove", function(e){
        var b = r.getBoundingClientRect();
        var x = (e.clientX - b.left)/b.width - .5, y = (e.clientY - b.top)/b.height - .5;
        r.classList.add("suit");
        r.style.setProperty("--ry", (x*18).toFixed(2)+"deg");
        r.style.setProperty("--rx", (-y*12).toFixed(2)+"deg");
      });
      r.addEventListener("pointerleave", function(){
        r.classList.remove("suit");
        r.style.setProperty("--ry","0deg"); r.style.setProperty("--rx","0deg");
      });
    });
  }

  window.DROP = { COLORIS:COLORIS, MATIERE:MATIERE, RELIEF:RELIEF, MODELES:MODELES, relief:relief, animer:animer, esc:esc };
})();
