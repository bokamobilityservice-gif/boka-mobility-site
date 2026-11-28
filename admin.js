/* Espace privé BOKA : clients, rendez-vous, publications, sauvegardes.
   Les données sont gardées dans le navigateur (localStorage) de l'appareil utilisé. */
(function () {
  var C = window.BOKA_CONFIG || {};
  var CLE = "boka_espace_prive_v1";
  var STATUTS = ["Nouveau", "Contacté", "Devis envoyé", "Client", "Perdu"];
  var SERVICES = ["BOKA 360 Fleet Management", "Audit 360 de flotte", "Agent Mécanicien Expert", "Autre"];
  var SOURCES = ["WhatsApp", "Facebook", "Site web", "Téléphone", "Bouche-à-oreille", "Autre"];
  var $ = function (s) { return document.querySelector(s); };

  // ---------- Données ----------
  var D = charger();
  function charger() {
    try { var d = JSON.parse(localStorage.getItem(CLE)); if (d && d.clients) return d; } catch (e) {}
    return { clients: [], rdv: [] };
  }
  function sauver() { localStorage.setItem(CLE, JSON.stringify(D)); toutAfficher(); }
  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function auj() { return new Date().toISOString().slice(0, 10); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dateFr(d) { return d ? d.split("-").reverse().join("/") : ""; }
  function wa(tel, msg) { return "https://wa.me/" + String(tel || "").replace(/\D/g, "") + (msg ? "?text=" + encodeURIComponent(msg) : ""); }

  // ---------- Connexion ----------
  async function empreinte(txt) {
    var b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
    return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
  }
  function ouvrir() { $("#ecranConnexion").hidden = true; $("#appli").hidden = false; toutAfficher(); }
  if (sessionStorage.getItem("boka_connecte") === C.motDePasseEmpreinte) ouvrir();
  $("#formConnexion").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!window.crypto || !crypto.subtle) { alert("Ouvrez cette page depuis l'adresse https:// de votre site."); return; }
    var h = await empreinte($("#mdp").value);
    if (h === C.motDePasseEmpreinte) { sessionStorage.setItem("boka_connecte", h); ouvrir(); }
    else { $("#erreur").hidden = false; }
  });
  $("#deconnexion").addEventListener("click", function () { sessionStorage.removeItem("boka_connecte"); location.reload(); });

  // ---------- Onglets ----------
  $("#onglets").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    document.querySelectorAll("#onglets button").forEach(function (x) { x.classList.toggle("actif", x === b); });
    document.querySelectorAll("[data-panneau]").forEach(function (p) { p.hidden = p.getAttribute("data-panneau") !== b.getAttribute("data-onglet"); });
    window.scrollTo(0, 0);
  });

  // ---------- Fenêtre d'édition générique ----------
  function editer(titre, champs, valeurs, quandOk) {
    $("#titreFenetre").textContent = titre;
    $("#champsFenetre").innerHTML = champs.map(function (c) {
      var v = esc(valeurs[c.n] != null ? valeurs[c.n] : (c.def || ""));
      var cls = c.large ? ' class="large"' : "";
      if (c.choix) return "<label" + cls + ">" + c.l + '<select name="' + c.n + '">' + c.choix.map(function (o) { return "<option" + (o === valeurs[c.n] ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select></label>";
      if (c.t === "zone") return "<label" + cls + ">" + c.l + '<textarea name="' + c.n + '" rows="3">' + v + "</textarea></label>";
      return "<label" + cls + ">" + c.l + '<input name="' + c.n + '" type="' + (c.t || "text") + '" value="' + v + '"' + (c.req ? " required" : "") + "></label>";
    }).join("");
    var f = $("#fenetre");
    f.onclose = function () {
      if (f.returnValue !== "ok") return;
      var o = {}; new FormData($("#formFenetre")).forEach(function (v, k) { o[k] = String(v).trim(); });
      quandOk(o);
    };
    f.returnValue = ""; f.showModal();
  }

  // ---------- Clients ----------
  var CHAMPS_CLIENT = [
    { n: "nom", l: "Nom *", req: true }, { n: "entreprise", l: "Entreprise" },
    { n: "tel", l: "Téléphone / WhatsApp", t: "tel" }, { n: "email", l: "E-mail", t: "email" },
    { n: "service", l: "Service", choix: SERVICES }, { n: "vehicules", l: "Nombre de véhicules", t: "number" },
    { n: "source", l: "Venu par", choix: SOURCES }, { n: "statut", l: "Statut", choix: STATUTS },
    { n: "date", l: "Date de la demande", t: "date" }, { n: "relance", l: "Date de relance", t: "date" },
    { n: "notes", l: "Notes", t: "zone", large: true }
  ];
  $("#nouveauClient").addEventListener("click", function () {
    editer("Nouveau client / demande", CHAMPS_CLIENT, { date: auj(), statut: "Nouveau" }, function (o) { o.id = id(); D.clients.unshift(o); sauver(); });
  });
  STATUTS.forEach(function (s) { $("#filtreStatut").insertAdjacentHTML("beforeend", "<option>" + s + "</option>"); });
  $("#recherche").addEventListener("input", afficherClients);
  $("#filtreStatut").addEventListener("change", afficherClients);

  function afficherClients() {
    var q = $("#recherche").value.toLowerCase(), st = $("#filtreStatut").value;
    var liste = D.clients.filter(function (c) {
      return (!st || c.statut === st) && (!q || [c.nom, c.entreprise, c.tel, c.email, c.notes].join(" ").toLowerCase().indexOf(q) >= 0);
    });
    $("#tableClients tbody").innerHTML = liste.length ? liste.map(function (c) {
      var msg = "Bonjour " + (c.nom || "") + ", ici BOKA Mobility Service. ";
      return "<tr><td>" + dateFr(c.date) + "</td><td><b>" + esc(c.nom) + "</b><br><small>" + esc(c.entreprise) + "</small></td><td>" + esc(c.tel) +
        "</td><td>" + esc(c.service) + "</td><td>" + esc(c.vehicules) + '</td><td><span class="pastille s-' + esc((c.statut || "").split(" ")[0]) + '">' + esc(c.statut) + "</span>" +
        (c.relance ? "<br><small>Relance : " + dateFr(c.relance) + "</small>" : "") + "</td><td style=\"white-space:nowrap\">" +
        (c.tel ? '<a class="mini" title="WhatsApp" target="_blank" rel="noopener" href="' + wa(c.tel, msg) + '">💬</a> ' : "") +
        '<button class="mini" data-modif="' + c.id + '" title="Modifier">✏️</button> <button class="mini" data-suppr="' + c.id + '" title="Supprimer">🗑️</button></td></tr>';
    }).join("") : '<tr><td colspan="7" class="vide">Aucun client pour le moment. Cliquez sur « + Ajouter ».</td></tr>';
  }
  $("#tableClients").addEventListener("click", function (e) {
    var m = e.target.closest("[data-modif]"), s = e.target.closest("[data-suppr]");
    if (m) { var c = D.clients.find(function (x) { return x.id === m.dataset.modif; }); editer("Modifier le client", CHAMPS_CLIENT, c, function (o) { Object.assign(c, o); sauver(); }); }
    if (s && confirm("Supprimer ce client ?")) { D.clients = D.clients.filter(function (x) { return x.id !== s.dataset.suppr; }); sauver(); }
  });

  // ---------- Rendez-vous ----------
  function champsRdv() {
    return [{ n: "date", l: "Date *", t: "date", req: true }, { n: "heure", l: "Heure", t: "time" },
      { n: "client", l: "Client", choix: [""].concat(D.clients.map(function (c) { return c.nom + (c.entreprise ? " – " + c.entreprise : ""); })) },
      { n: "objet", l: "Objet (démo, audit, relance…)", large: true }];
  }
  $("#nouveauRdv").addEventListener("click", function () {
    editer("Nouveau rendez-vous / tâche", champsRdv(), { date: auj() }, function (o) { o.id = id(); o.fait = false; D.rdv.push(o); sauver(); });
  });
  function afficherRdv() {
    var l = D.rdv.slice().sort(function (a, b) { return (a.date + a.heure).localeCompare(b.date + b.heure); });
    $("#tableRdv tbody").innerHTML = l.length ? l.map(function (r) {
      return "<tr" + (r.fait ? ' style="opacity:.5"' : "") + '><td><input type="checkbox" data-fait="' + r.id + '"' + (r.fait ? " checked" : "") + "></td><td>" + dateFr(r.date) + "</td><td>" + esc(r.heure) + "</td><td>" + esc(r.client) + "</td><td>" + esc(r.objet) +
        '</td><td style="white-space:nowrap"><button class="mini" data-modif="' + r.id + '">✏️</button> <button class="mini" data-suppr="' + r.id + '">🗑️</button></td></tr>';
    }).join("") : '<tr><td colspan="6" class="vide">Aucun rendez-vous.</td></tr>';
  }
  $("#tableRdv").addEventListener("click", function (e) {
    var f = e.target.closest("[data-fait]"), m = e.target.closest("[data-modif]"), s = e.target.closest("[data-suppr]");
    if (f) { D.rdv.find(function (x) { return x.id === f.dataset.fait; }).fait = f.checked; sauver(); }
    if (m) { var r = D.rdv.find(function (x) { return x.id === m.dataset.modif; }); editer("Modifier", champsRdv(), r, function (o) { Object.assign(r, o); sauver(); }); }
    if (s && confirm("Supprimer ?")) { D.rdv = D.rdv.filter(function (x) { return x.id !== s.dataset.suppr; }); sauver(); }
  });

  // ---------- Tableau de bord ----------
  function afficherTableau() {
    var n = function (st) { return D.clients.filter(function (c) { return c.statut === st; }).length; };
    var mois = auj().slice(0, 7);
    var stats = [
      [D.clients.length, "contacts au total"],
      [D.clients.filter(function (c) { return (c.date || "").slice(0, 7) === mois; }).length, "nouvelles demandes ce mois"],
      [n("Devis envoyé"), "devis en attente"],
      [n("Client"), "clients signés"]
    ];
    $("#stats").innerHTML = stats.map(function (s) { return '<div class="stat"><strong>' + s[0] + "</strong><span>" + s[1] + "</span></div>"; }).join("");
    var prochains = D.rdv.filter(function (r) { return !r.fait && r.date >= auj(); }).sort(function (a, b) { return (a.date + a.heure).localeCompare(b.date + b.heure); }).slice(0, 6);
    $("#prochainsRdv").innerHTML = prochains.length ? prochains.map(function (r) { return "<li><b>" + dateFr(r.date) + " " + esc(r.heure) + "</b> – " + esc(r.client) + " " + esc(r.objet) + "</li>"; }).join("") : '<li class="aide">Aucun rendez-vous à venir.</li>';
    var rel = D.clients.filter(function (c) { return c.relance && c.relance <= auj() && c.statut !== "Client" && c.statut !== "Perdu"; });
    $("#aRelancer").innerHTML = rel.length ? rel.map(function (c) { return "<li><b>" + esc(c.nom) + "</b> " + esc(c.entreprise) + (c.tel ? ' – <a target="_blank" rel="noopener" href="' + wa(c.tel, "Bonjour " + c.nom + ", ici BOKA Mobility Service. Je reviens vers vous concernant votre demande.") + '">relancer sur WhatsApp</a>' : "") + "</li>"; }).join("") : '<li class="aide">Personne à relancer aujourd\'hui.</li>';
    $("#lienFb").href = C.facebook;
  }

  // ---------- Publications ----------
  var siteUrl = location.href.replace(/admin\.html.*$/, "");
  var MODELES = {
    "Offre BOKA 360": "🚚 Votre flotte automobile vous coûte-t-elle plus qu'elle ne le devrait ?\n\nAvec BOKA 360 Fleet Management & Audit Pro :\n✅ Carburant contrôlé\n✅ Assurances, visites techniques et entretiens suivis\n✅ Coût au kilomètre de chaque véhicule\n\n💰 Exemple : 15 véhicules, 5 % de carburant mieux maîtrisé = 1 305 000 FCFA économisés par an.\n\n👉 Calculez vos économies : " + siteUrl + "\n📲 WhatsApp : " + (C.telephone || ""),
    "Audit 360": "🔍 AUDIT 360 DE VOTRE FLOTTE\n\nDirecteurs généraux, DAF, responsables logistique : savez-vous combien coûte VRAIMENT chaque véhicule ?\n\nNous analysons votre flotte et vous remettons un plan d'économies chiffré.\n\n👉 Réservez votre audit : " + siteUrl + "\n📲 " + (C.telephone || ""),
    "Agent Mécanicien Expert": "🔧 Une panne ? Chaque heure d'immobilisation vous coûte de l'argent.\n\nL'Agent Concessionnaire – Mécanicien Expert BOKA 360 :\n✅ Toutes marques : diesel, essence, hybride, électrique\n✅ 47 pannes courantes, 22 voyants, 43 codes défaut\n✅ Fonctionne même sans Internet\n\n👉 " + siteUrl,
    "Texte libre": ""
  };
  Object.keys(MODELES).forEach(function (k) { $("#modelePub").insertAdjacentHTML("beforeend", "<option>" + k + "</option>"); });
  function majPub() {
    var t = $("#textePub").value;
    $("#partWa").href = "https://wa.me/?text=" + encodeURIComponent(t);
    $("#partFb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(siteUrl);
  }
  $("#modelePub").addEventListener("change", function () { $("#textePub").value = MODELES[this.value]; majPub(); });
  $("#textePub").addEventListener("input", majPub);
  $("#textePub").value = MODELES["Offre BOKA 360"]; majPub();
  function copier(t, bouton) {
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () {
      var a = bouton.textContent; bouton.textContent = "✅ Copié !"; setTimeout(function () { bouton.textContent = a; }, 1500);
    }, function () { prompt("Copiez ce texte :", t); });
  }
  $("#copierPub").addEventListener("click", function () { copier($("#textePub").value, this); });
  $("#partFb").addEventListener("click", function () { if (navigator.clipboard) navigator.clipboard.writeText($("#textePub").value); });

  // ---------- Sauvegarde ----------
  function telecharger(nom, contenu, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([contenu], { type: type }));
    a.download = nom; document.body.appendChild(a); a.click(); a.remove();
  }
  $("#exportJson").addEventListener("click", function () { telecharger("boka-sauvegarde-" + auj() + ".json", JSON.stringify(D, null, 2), "application/json"); });
  $("#importJson").addEventListener("change", function () {
    var f = this.files[0]; if (!f) return;
    f.text().then(function (t) {
      var d = JSON.parse(t);
      if (!d.clients) throw 0;
      if (confirm("Remplacer les données actuelles par cette sauvegarde ?")) { D = d; D.rdv = D.rdv || []; sauver(); alert("Sauvegarde restaurée ✅"); }
    }).catch(function () { alert("Ce fichier n'est pas une sauvegarde BOKA valide."); });
    this.value = "";
  });
  $("#exportCsv").addEventListener("click", function () {
    var cols = ["date", "nom", "entreprise", "tel", "email", "service", "vehicules", "source", "statut", "relance", "notes"];
    var lignes = [cols.join(";")].concat(D.clients.map(function (c) { return cols.map(function (k) { return '"' + String(c[k] || "").replace(/"/g, '""') + '"'; }).join(";"); }));
    telecharger("boka-clients-" + auj() + ".csv", "﻿" + lignes.join("\r\n"), "text/csv;charset=utf-8");
  });

  // ---------- Réglages ----------
  $("#genererCode").addEventListener("click", async function () {
    var m = $("#nouveauMdp").value;
    if (m.length < 8) { alert("Choisissez au moins 8 caractères."); return; }
    $("#codeMdp").value = await empreinte(m);
  });
  $("#copierCode").addEventListener("click", function () { if ($("#codeMdp").value) copier($("#codeMdp").value, this); });
  $("#cfgActuelle").innerHTML = ["whatsapp", "telephone", "facebook", "email", "adresse", "horaires", "annonce"].map(function (k) { return "<li><b>" + k + "</b> : " + esc(C[k]) + "</li>"; }).join("");

  function toutAfficher() { afficherTableau(); afficherClients(); afficherRdv(); }
})();
