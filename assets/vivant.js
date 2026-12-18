/* Le drop vivant : effets qui répondent au pointeur et au défilement.
   Partagé par index.html et projet.html, chargé après drop.js.
   Une seule boucle d'animation par page, en pause quand l'onglet est caché.
   Avec « réduire les animations », VIVANT.calme vaut true et les effets ne s'installent pas. */
(function(){
  "use strict";
  var mqCalme = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqFin = window.matchMedia("(hover: hover) and (pointer: fine)");

  var V = {
    calme: mqCalme.matches,
    fin: mqFin.matches,
    pointeur: { x: -9999, y: -9999, actif: false, type: "mouse" }
  };
  mqCalme.addEventListener("change", function(){ V.calme = mqCalme.matches; });
  mqFin.addEventListener("change", function(){ V.fin = mqFin.matches; });

  /* ---------- Pointeur (souris, doigt, stylet), écouteurs passifs ---------- */
  function suivre(e){
    V.pointeur.x = e.clientX; V.pointeur.y = e.clientY;
    V.pointeur.type = e.pointerType || "mouse"; V.pointeur.actif = true;
  }
  window.addEventListener("pointermove", suivre, { passive: true });
  window.addEventListener("pointerdown", suivre, { passive: true });
  /* Un doigt qui se lève ne « survole » plus rien, après un court instant pour que l'effet se voie */
  var relache;
  window.addEventListener("pointerdown", function(){ clearTimeout(relache); }, { passive: true });
  window.addEventListener("pointerup", function(e){
    if (e.pointerType === "mouse") return;
    clearTimeout(relache); relache = setTimeout(function(){ V.pointeur.actif = false; }, 700);
  }, { passive: true });
  /* Après un toucher, le navigateur envoie aussi pointerleave : seule la souris qui sort de la page coupe l'effet */
  document.addEventListener("pointerleave", function(e){ if (e.pointerType === "mouse") V.pointeur.actif = false; }, { passive: true });
  window.addEventListener("blur", function(){ V.pointeur.actif = false; });

  /* ---------- Boucle unique ---------- */
  var fonctions = [], dernier = 0, enCours = false;
  function image(t){
    if (document.hidden) { enCours = false; return; }
    var dt = dernier ? Math.min(50, t - dernier) : 16;
    dernier = t;
    for (var i = 0; i < fonctions.length; i++) fonctions[i](dt, t);
    requestAnimationFrame(image);
  }
  function lancer(){
    if (enCours || document.hidden) return;
    enCours = true; dernier = 0;
    requestAnimationFrame(image);
  }
  document.addEventListener("visibilitychange", lancer);

  V.chaqueImage = function(fn){
    fonctions.push(fn); lancer();
    return function(){ var i = fonctions.indexOf(fn); if (i >= 0) fonctions.splice(i, 1); };
  };

  /* ---------- Outils ---------- */
  function lisse(x){ x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  /* rapproche a de b, à vitesse constante quelle que soit la fréquence d'images */
  function vers(a, b, vitesse, dt){ return a + (b - a) * (1 - Math.pow(1 - vitesse, dt / 16.7)); }
  function proche(rect, marge){
    var p = V.pointeur;
    return p.actif && p.x > rect.left - marge && p.x < rect.right + marge && p.y > rect.top - marge && p.y < rect.bottom + marge;
  }
  V.outils = { lisse: lisse, vers: vers, proche: proche };

  /* ---------- Typographie élastique ----------
     Chaque lettre s'élargit (axe wdth de Nunito Sans, de 75 à `max`) et s'épaissit
     selon sa distance au pointeur. Le texte lu par les lecteurs d'écran ne change pas. */
  V.elastique = function(el, opts){
    if (!el || V.calme) return;
    opts = opts || {};
    var rayon = opts.rayon || 180, max = opts.max || 118, BASE = 75;
    var lettres = el.querySelectorAll(".lettre");
    if (lettres.length) {
      lettres.forEach(function(l){ l.classList.add("el-lettre"); });
    } else {
      var texte = el.textContent.trim();
      var html = '<span class="sr">' + texte.replace(/[&<>]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;" }[c]; }) + '</span><span aria-hidden="true">';
      html += texte.split(" ").map(function(mot){
        return '<span class="el-mot">' + mot.split("").map(function(ch){
          return '<span class="el-lettre">' + ch.replace(/[&<>]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;" }[c]; }) + '</span>';
        }).join("") + '</span>';
      }).join(" ") + '</span>';
      el.innerHTML = html;
      lettres = el.querySelectorAll(".el-lettre");
    }
    var poids = parseFloat(getComputedStyle(el).fontWeight) || 900;
    var k = new Float32Array(lettres.length), actif = false;
    V.chaqueImage(function(dt){
      if (V.calme) return;
      var pres = proche(el.getBoundingClientRect(), rayon);
      if (!pres && !actif) return;
      actif = false;
      for (var i = 0; i < lettres.length; i++) {
        var cible = 0;
        if (pres) {
          var r = lettres[i].getBoundingClientRect();
          var dx = V.pointeur.x - (r.left + r.width / 2), dy = V.pointeur.y - (r.top + r.height / 2);
          cible = lisse(1 - Math.sqrt(dx * dx + dy * dy) / rayon);
        }
        var n = vers(k[i], cible, 0.18, dt);
        if (Math.abs(n - k[i]) < 0.002 && cible === 0 && n < 0.01) n = 0;
        if (n !== k[i]) {
          k[i] = n;
          lettres[i].style.fontVariationSettings = n ? '"wdth" ' + (BASE + (max - BASE) * n).toFixed(1) + ', "wght" ' + (poids + (1000 - poids) * n).toFixed(0) : "";
        }
        if (k[i] > 0) actif = true;
      }
    });
  };

  /* ---------- Décor qui fuit, bouton aimanté ----------
     Les deux agissent sur la propriété CSS `translate`, indépendante de `transform`
     et de `rotate` : le tampon et l'inclinaison des stickers restent intacts. */
  var FOCUSABLE = "a, button, input, textarea, select, [tabindex]";
  function deplacer(el, calcul){
    var ox = 0, oy = 0;
    V.chaqueImage(function(dt){
      if (V.calme) { if (ox || oy) { ox = oy = 0; el.style.translate = ""; } return; }
      var r = el.getBoundingClientRect();
      var cx = r.left + r.width / 2 - ox, cy = r.top + r.height / 2 - oy;     /* centre au repos */
      var c = calcul(cx, cy, r);
      var v = c.vite ? 0.45 : 0.16;
      var nx = vers(ox, c.x, v, dt), ny = vers(oy, c.y, v, dt);
      if (Math.abs(nx) < 0.05 && Math.abs(ny) < 0.05 && !c.x && !c.y) nx = ny = 0;
      if (nx !== ox || ny !== oy) {
        ox = nx; oy = ny;
        el.style.translate = (ox || oy) ? ox.toFixed(1) + "px " + oy.toFixed(1) + "px" : "";
      }
    });
  }

  V.fuir = function(el, opts){
    if (!el || V.calme) return;
    if (el.matches(FOCUSABLE) || el.querySelector(FOCUSABLE)) {
      console.error("VIVANT.fuir : un élément interactif ne doit pas fuir", el); return;
    }
    opts = opts || {};
    var rayon = opts.rayon || 140, max = opts.max || 60;
    deplacer(el, function(cx, cy, r){
      var p = V.pointeur;
      if (!p.actif) return { x: 0, y: 0 };
      var portee = rayon + Math.max(r.width, r.height) / 2;
      var dx = cx - p.x, dy = cy - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > portee) return { x: 0, y: 0 };
      var f = max * lisse(1 - d / portee);
      return { x: dx / d * f, y: dy / d * f, vite: p.type === "touch" };
    });
  };

  V.aimanter = function(el, opts){
    if (!el || V.calme || !V.fin) return;
    opts = opts || {};
    var rayon = opts.rayon || 90, max = opts.max || 10;
    deplacer(el, function(cx, cy, r){
      var p = V.pointeur;
      if (!p.actif || p.type !== "mouse") return { x: 0, y: 0 };
      var dx = p.x - cx, dy = p.y - cy, d = Math.sqrt(dx * dx + dy * dy);
      if (d > rayon + Math.max(r.width, r.height) / 2) return { x: 0, y: 0 };
      var x = dx * 0.25, y = dy * 0.25, n = Math.sqrt(x * x + y * y);
      if (n > max) { x = x / n * max; y = y / n * max; }
      return { x: x, y: y };
    });
  };

  /* ---------- Traînée bleue du curseur (souris seulement) ---------- */
  V.trainee = function(){
    if (V.calme || !V.fin || document.querySelector("canvas.trainee")) return;
    var c = document.createElement("canvas");
    c.className = "trainee"; c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    var ctx = c.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), points = [], dx = null, dy = null;
    function taille(){ c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    taille(); window.addEventListener("resize", taille);
    V.chaqueImage(function(dt, t){
      var p = V.pointeur;
      if (p.actif && p.type === "mouse" && (p.x !== dx || p.y !== dy)) {
        dx = p.x; dy = p.y; points.push({ x: p.x, y: p.y, t: t });
        if (points.length > 14) points.shift();
      }
      while (points.length && t - points[0].t > 300) points.shift();
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (var i = 0; i < points.length; i++) {
        var a = 1 - (t - points[i].t) / 300;
        ctx.globalAlpha = a * 0.85;
        ctx.fillStyle = "#2340FF";
        ctx.beginPath(); ctx.arc(points[i].x, points[i].y, 3 + 7 * a, 0, 6.2832); ctx.fill();
      }
    });
  };

  /* ---------- Texte qui s'écrit ----------
     La partie déjà écrite est visible, le reste est là mais invisible : la mise en page ne bouge pas.
     Le texte complet reste dans un span.sr pour les lecteurs d'écran. */
  V.ecrire = function(el, opts){
    if (!el || V.calme) return;
    var duree = (opts && opts.duree) || 1000, texte = el.textContent;
    var esc = function(t){ return t.replace(/[&<>]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;" }[c]; }); };
    el.innerHTML = '<span class="sr">' + esc(texte) + '</span><span aria-hidden="true"><span class="ecrit"></span><span class="fantome">' + esc(texte) + '</span></span>';
    var ecrit = el.querySelector(".ecrit"), fantome = el.querySelector(".fantome");
    var io = new IntersectionObserver(function(es){
      if (!es[0].isIntersecting) return;
      io.disconnect();
      var debut = 0, n = 0, stop = V.chaqueImage(function(dt, t){
        if (!debut) debut = t;
        var m = Math.min(texte.length, Math.ceil((t - debut) / duree * texte.length));
        if (m !== n) { n = m; ecrit.textContent = texte.slice(0, n); fantome.textContent = texte.slice(n); }
        if (n >= texte.length) stop();
      });
    }, { threshold: 0.4 });
    io.observe(el);
  };

  /* ---------- Coupe franche ----------
     Une bande de la couleur d'arrivée balaie le conteneur de gauche à droite, puis disparaît d'un coup. */
  V.coupe = function(conteneur, couleur){
    if (!conteneur || V.calme) return;
    var b = conteneur.querySelector(":scope > .coupe");
    if (!b) {
      b = document.createElement("div");
      b.className = "coupe"; b.setAttribute("aria-hidden", "true");
      conteneur.appendChild(b);
    }
    b.style.backgroundColor = couleur;
    b.classList.remove("on"); void b.offsetWidth; b.classList.add("on");
  };

  /* ---------- La lampe ----------
     Sous la photo de studio, une vraie capture du projet. Le pointeur (ou le doigt)
     l'éclaire d'un disque de lumière ; hors du relief, la lampe s'éteint. */
  V.lampe = function(relief, image){
    if (!relief || !image || V.calme) return;
    var cadre = relief.querySelector(".relief-cadre");
    if (!cadre) return;
    var img = document.createElement("img");
    img.className = "lampe"; img.alt = ""; img.loading = "lazy"; img.decoding = "async";
    img.src = encodeURI(image.src);
    cadre.appendChild(img);
    var allume = false, lx = "", ly = "", touche = -1e9;
    V.chaqueImage(function(dt, t){
      var r = cadre.getBoundingClientRect(), p = V.pointeur;
      var sous = p.actif && p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;
      /* au doigt, la lampe reste allumée 2 s après le toucher, le temps de voir ce qu'elle révèle */
      if (sous && p.type !== "mouse") touche = t;
      var dedans = sous || (p.type !== "mouse" && t - touche < 2000);
      if (sous) {
        var x = (p.x - r.left).toFixed(0) + "px", y = (p.y - r.top).toFixed(0) + "px";
        if (x !== lx || y !== ly) { lx = x; ly = y; img.style.setProperty("--lx", x); img.style.setProperty("--ly", y); }
      }
      if (dedans !== allume) { allume = dedans; img.classList.toggle("allumee", dedans); }
    });
  };

  window.VIVANT = V;
})();
