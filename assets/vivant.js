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

  window.VIVANT = V;
})();
