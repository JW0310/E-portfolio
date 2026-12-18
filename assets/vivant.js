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
  /* Un doigt qui se lève ne « survole » plus rien */
  window.addEventListener("pointerup", function(e){ if (e.pointerType !== "mouse") V.pointeur.actif = false; }, { passive: true });
  document.addEventListener("pointerleave", function(){ V.pointeur.actif = false; }, { passive: true });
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

  window.VIVANT = V;
})();
