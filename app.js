/* Fonctionnement du site public BOKA Mobility Service.
   Les coordonnées viennent de config.js : ne rien changer ici. */
(function () {
  var C = window.BOKA_CONFIG || {};

  function lienWhatsApp(message) {
    return "https://wa.me/" + String(C.whatsapp || "").replace(/\D/g, "") +
      "?text=" + encodeURIComponent(message || "Bonjour BOKA Mobility Service !");
  }
  function formatFCFA(n) {
    return Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ") + " FCFA";
  }

  // Liens WhatsApp et Facebook
  document.querySelectorAll(".js-wa").forEach(function (a) {
    a.href = lienWhatsApp(a.getAttribute("data-msg"));
    a.target = "_blank"; a.rel = "noopener";
  });
  document.querySelectorAll(".js-fb").forEach(function (a) { a.href = C.facebook; });

  // Coordonnées
  document.querySelectorAll("[data-cfg]").forEach(function (el) { el.textContent = C[el.getAttribute("data-cfg")] || ""; });
  document.querySelectorAll("[data-cfg-tel]").forEach(function (a) { a.textContent = C.telephone; a.href = "tel:" + String(C.telephone).replace(/[^\d+]/g, ""); });
  document.querySelectorAll("[data-cfg-mail]").forEach(function (a) {
    a.textContent = C.email; a.href = "mailto:" + C.email;
    // Deuxième e-mail (email2) : ajouté juste en dessous, seulement s'il est rempli
    if (C.email2) {
      var ligne = a.parentNode, copie = ligne.cloneNode(true), lien = copie.querySelector("a");
      lien.removeAttribute("data-cfg-mail");
      lien.textContent = C.email2; lien.href = "mailto:" + C.email2;
      ligne.parentNode.insertBefore(copie, ligne.nextSibling);
    }
  });

  // Annonce
  var ann = document.getElementById("annonce");
  if (C.annonce) { ann.textContent = C.annonce; ann.hidden = false; }

  // Page Facebook intégrée (fil d'actualité)
  var fb = document.getElementById("fbBoite");
  if (fb && C.facebook) {
    var f = document.createElement("iframe");
    f.loading = "lazy";
    f.title = "Page Facebook BOKA Mobility Service";
    f.src = "https://www.facebook.com/plugins/page.php?href=" + encodeURIComponent(C.facebook) +
      "&tabs=timeline&width=500&height=330&small_header=true&adapt_container_width=true&hide_cover=false";
    f.setAttribute("allow", "encrypted-media");
    fb.appendChild(f);
  }

  // Menu téléphone
  var menu = document.getElementById("menu");
  document.getElementById("burger").addEventListener("click", function () { menu.classList.toggle("ouvert"); });
  menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("ouvert"); }); });

  // Simulateur d'économies
  function calc() {
    var v = +document.getElementById("simV").value || 0,
        l = +document.getElementById("simL").value || 0,
        p = +document.getElementById("simP").value || 0,
        t = +document.getElementById("simT").value || 0;
    var r = v * l * 12 * p * t / 100;
    document.getElementById("simR").textContent = formatFCFA(r);
    document.getElementById("simWa").href = lienWhatsApp(
      "Bonjour BOKA, j'ai fait le calcul sur votre site : " + v + " véhicules, " + l +
      " L/mois chacun, " + p + " FCFA/L. Économie estimée : " + formatFCFA(r) +
      " par an. Je souhaite une étude gratuite.");
    document.getElementById("simWa").target = "_blank";
  }
  document.getElementById("simForm").addEventListener("input", calc);
  calc();

  // Formulaire de devis -> WhatsApp
  document.getElementById("devis").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(e.target);
    var msg = "Bonjour BOKA Mobility Service, je demande un devis.\n" +
      "• Nom : " + d.get("nom") + "\n" +
      (d.get("entreprise") ? "• Entreprise : " + d.get("entreprise") + "\n" : "") +
      "• Téléphone : " + d.get("tel") + "\n" +
      (d.get("vehicules") ? "• Nombre de véhicules : " + d.get("vehicules") + "\n" : "") +
      "• Service : " + d.get("service") + "\n" +
      (d.get("message") ? "• Message : " + d.get("message") : "");
    window.open(lienWhatsApp(msg), "_blank");
  });

  document.getElementById("annee").textContent = new Date().getFullYear();
})();
