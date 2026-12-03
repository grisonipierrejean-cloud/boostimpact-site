(function () {
  const D = window.RENOM_DATA, $ = id => document.getElementById(id), vue = $("vue");
  // Textes, dates et nombres : espace/web/i18n.js (français ou anglais).
  const I = window.RENOM_I18N, t = I.t, ph = I.phrase;
  const e = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const msg = x => { const m = $("msg"); if (m) m.textContent = x; };
  const dh = I.dateHeureCourte;
  const METIERS = I.carte("metier", ["restaurant", "beaute", "sport", "autre"]);
  const INVITATION = I.carte("con.inv", ["a_envoyer", "envoyee", "acceptee", "echec"]);
  const OFFRES = window.RENOM_OFFRES;
  $("demo").hidden = D.mode !== "demo";
  // Lot 3 (15/11/2026) : plus de sur-titre « Console » sur chaque page (la barre latérale le dit).
  const entete = (titre, texte) => `<div class="entete"><h1>${titre}</h1>${texte ? `<p class="chapo">${texte}</p>` : ""}</div>`;

  // ---------------- Prise en charge (« Je prends », 26/10/2026, audit du parcours, constat 26). Le compte de la console est partagé (bloc
  // « Administrateur sans double authentification ») : la session ne dit pas QUI est connecté. Le prénom est donc choisi sur chaque appareil (stockage
  // du navigateur, simple confort) et envoyé avec chaque prise (fonction SQL admin_prendre). Chaque carte de « À faire » a une clé « <objet>:<id> » ;
  // « Pris par Pascal, 14 h 02 » et le filtre « À moi » en découlent. Base sans le bloc « Console : garantie des 24 h tenue à deux » : adminPrises
  // rend null, et tout ce qui touche à la prise est masqué.
  const CLE_PRENOM = "renom-console-prenom";
  let moi = (() => { try { return (localStorage.getItem(CLE_PRENOM) || "").trim().slice(0, 40); } catch (er) { return ""; } })();
  const garderMoi = v => { moi = String(v || "").trim().slice(0, 40); try { if (moi) localStorage.setItem(CLE_PRENOM, moi); else localStorage.removeItem(CLE_PRENOM); } catch (er) {} };
  let prises = null;
  const memeNom = (a, b) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
  const quandPris = d => new Date(d).toDateString() === new Date().toDateString() ? I.heure(d) : dh(d);
  const blocPrise = cle => { const p = prises[cle], mien = p && memeNom(p.par, moi);
    return `<div class="prise" data-prise="${e(cle)}">${p ? `<p class="note fort" data-pris-par>${t("con.prise.par", { p: e(p.par), h: quandPris(p.pris_le) })}</p>` : ""}<button type="button" class="bouton second petit" data-prendre="${mien ? 0 : 1}">${t(mien ? "con.prise.laisser" : p ? "con.prise.reprendre" : "con.prise.prendre")}</button></div>`; };
  const avecPrise = (html, cle) => cle && prises ? html.replace(/<\/article>\s*$/, blocPrise(cle) + "</article>") : html;
  const aMoi = cle => !!(prises && cle && prises[cle] && memeNom(prises[cle].par, moi));
  async function lirePrises() { try { const l = D.adminPrises ? await D.adminPrises() : null; prises = Array.isArray(l) ? Object.fromEntries(l.map(x => [x.cle, x])) : null; } catch (er) { prises = null; } }

  // ---------------- Navigation (25/10/2026, décision de PJ : « c'est trop, ajuste ») : trois onglets. À faire (une seule file triée par urgence :
  // alertes, à publier à la main, avis de l'équipe, vidéos, garanties, mises en route, options), Clients (liste, fiche de chaque client, nouveau
  // client, journal) et Prospects. Barre latérale sur ordinateur, onglets du bas sur téléphone.
  const trait = d => `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  // 29/10/2026 (demande de PJ) : « Cockpit » en tête, premier écran à l'ouverture ; les trois autres onglets inchangés.
  const ENTREES = [
    ["cockpit", t("con.entree.cockpit"), trait('<path d="M4 15a8 8 0 0 1 16 0"></path><path d="M12 15l4-5"></path><path d="M4 19h16"></path>')],
    ["afaire", t("con.entree.afaire"), trait('<rect x="4" y="4" width="16" height="16" rx="3"></rect><path d="M8.5 12.5l2.5 2.5 4.5-5"></path>')],
    ["clients", t("con.entree.clients"), trait('<path d="M4 10l1.5-5h13L20 10"></path><path d="M5 10v10h14V10"></path><path d="M4 10h16M10 20v-5h4v5"></path>')],
    ["prospects", t("con.entree.prospects"), trait('<circle cx="9" cy="8" r="3.5"></circle><path d="M3 20c.8-3.6 3.2-5.5 6-5.5s5.2 1.9 6 5.5"></path><path d="M16 6.5h5M18.5 4v5"></path>')],
  ];
  // Mode d'emploi (11/11/2026, demande de PJ : « un tuto explicatif ») : hors des quatre onglets. Barre latérale : groupe « Aide » sous le menu ;
  // téléphone : lien dans l'en-tête, comme « Réglages » dans l'espace (jamais un 5e onglet en bas).
  const GUIDE = ["guide", t("con.entree.guide"), trait('<path d="M5 4.5h9a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"></path><path d="M17 7.5h2V20"></path><path d="M8.5 9h5M8.5 12.5h5"></path>')];
  // Lot 5 B (revue design : « Clients » en surbrillance sur la page Journal) : le journal a son entrée dans la barre latérale, au-dessus du mode
  // d'emploi ; au téléphone, aucun onglet du bas n'est marqué sur cette page (le lien « Clients » ramène à la liste).
  const JOURNAL = ["journal", t("con.journal.titre"), ""];
  const large = window.matchMedia("(min-width: 900px)"); let route = "cockpit", connecte = false;
  function dessinerNav() {
    document.body.classList.toggle("hors-session", !connecte);
    const lat = $("lat"), haut = $("haut"), onglets = $("onglets"); lat.innerHTML = haut.innerHTML = onglets.innerHTML = "";
    if (!connecte) return;
    const lien = ([r, nom, icone], avecIcone) => `<a href="#/${r}" data-r="${r}"${r === route ? ' aria-current="page"' : ""}>${avecIcone ? `<span class="onglet-icone">${icone}</span>` : ""}<span>${nom}</span></a>`;
    if (large.matches) lat.innerHTML = `<div class="lat-in"><a class="logo" href="${I.lien("console.html")}" translate="no"><img class="logo-img" src="icones/logo-ligne-encre.png?v=pascal" width="482" height="80" alt="boost impact."></a><nav id="nav" class="menu" aria-label="${t("con.titre")}"><div class="groupe"><p class="groupe-lib">${t("con.titre")}</p>${ENTREES.map(x => lien(x, false)).join("")}</div></nav><nav id="nav-aide" class="menu" aria-label="${t("con.entree.guide")}"><div class="groupe">${lien(JOURNAL, false)}${lien(GUIDE, false)}</div></nav><div class="lat-pied">${I.selecteur()}<button type="button" id="sortir" class="quitter">${t("quitter")}</button></div></div>`;
    else { haut.innerHTML = `<a class="logo" href="${I.lien("console.html")}" translate="no"><img class="logo-img" src="icones/logo-ligne-encre.png?v=pascal" width="482" height="80" alt="boost impact."></a><span class="haut-note">${t("con.titre")}</span><a class="haut-guide" href="#/guide" data-r="guide"${route === "guide" ? ' aria-current="page"' : ""}>${t("con.entree.guide")}</a>${I.selecteur()}<button type="button" id="sortir" class="quitter">${t("quitter")}</button>`;
      onglets.innerHTML = ENTREES.map(x => lien(x, true)).join(""); }
  }

  // Compte connecté sans droit sur la console (un commerçant, 25/10/2026) : « Accès réservé », et « Se connecter avec un autre compte » (déconnexion,
  // puis le formulaire de connexion) en plus du retour à son espace.
  async function refuse() { connecte = false; dessinerNav(); vue.innerHTML = `<div class="connexion"><div class="carte" id="acces-reserve"><div class="connexion-tete"><p class="logo" translate="no"><img class="logo-img" src="icones/logo-ligne-encre.png?v=pascal" width="482" height="80" alt="boost impact."></p>${I.selecteur()}</div><div class="entete"><h1>${t("con.refuse.titre")}</h1><p class="chapo">${t("con.refuse.texte")}</p></div><button type="button" class="bouton plein" id="autre-compte">${t("acces.autre.compte")}</button><a class="bouton second plein" href="${I.lien("index.html")}">${t("con.retour.espace")}</a></div></div>`;
    $("autre-compte").onclick = async () => { await D.quitter(); location.hash = ""; rendre(); }; }
  async function connexion() {
    connecte = false; dessinerNav();
    // Démonstration : l'adresse de l'administrateur vient de la graine chargée (parcours ou graine publique).
    const admins = D.mode === "demo" && D.comptesDemo ? (await D.comptesDemo()).filter(x => x.role === "administrateur").map(x => x.email) : [];
    // Accès par mot de passe (17/10/2026) : même écran que l'espace (acces.js).
    window.RENOM_ACCES.connexion({ vue, I, D, titre: t("con.titre"), chapo: t("con.connexion"), apres: rendre,
      extra: admins.length ? `<p class='note' id="comptes-demo">${t("con.demo", { l: e(admins.join(", ")) })}</p>` : "",
      pied: `<p class="retour"><a href="${I.lien("index.html")}">${t("con.retour")}</a></p>` });
  }
  // Session ouverte par un lien d'email : seulement le choix du mot de passe (la base refuse tout le reste à une telle session).
  function choixMotDePasse(s) {
    connecte = false; dessinerNav();
    window.RENOM_ACCES.choixMotDePasse({ vue, I, D, email: s.email, apres: rendre, annuler: async () => { await D.quitter(); location.hash = ""; rendre(); } });
  }
  // Double authentification de l'administrateur (18/10/2026, décision de PJ) : après le mot de passe, « Activez la double authentification »
  // (aucun facteur : QR code) ou « Code de votre application ». RETIRÉE le 22/10/2026 (décision de PJ) : gardée derrière DOUBLE_AUTH_ADMIN
  // (acces.js, false) ; la console s'ouvre à l'adresse + mot de passe, la base aussi (bloc « Administrateur sans double authentification »).
  function doubleAuth(s, mode) {
    connecte = false; dessinerNav();
    window.RENOM_ACCES.doubleAuthentification({ vue, I, D, mode, email: s.email, apres: rendre, annuler: async () => { await D.quitter(); location.hash = ""; rendre(); } });
  }

  // Score de santé (automatisations de service) : niveau en toutes lettres et raisons en clair. Règles : fonction SQL sante_de (schema.sql), les mêmes en démonstration.
  const NIVEAUX = I.carte("con.niveau", ["vert", "orange", "rouge"]), RANG = { rouge: 0, orange: 1, vert: 2 };
  const COURT = I.carte("con.court", ["compte", "google", "metricool", "demarrage"]);
  // Lot 3 (15/11/2026) : la raison « mise en route en cours (x sur y) » de la base compte ses seuls points ; elle est réécrite au compte commun
  // de l'espace et de la console (window.RENOM_ETAPES.etapes, em), ou sans chiffres quand les photos du client ne sont pas lues (liste des commerces).
  const raisonSante = (r, em) => { const m = /^(mise en route (?:en cours|pas finie après \d+ jours)) \(\d+ sur \d+\)$/.exec(String(r || "")); return !m ? r : em ? `${m[1]} (${em.faits} sur ${em.total})` : m[1]; };
  const sante = (s, em) => s ? `<p><span class="sante sante-${e(s.niveau)}">${NIVEAUX[s.niveau] || e(s.niveau)}</span></p>${s.raisons.length ? `<ul class="raisons">${s.raisons.map(r => `<li>${e(ph(raisonSante(r, em)))}</li>`).join("")}</ul>` : `<p class="note">${t("con.rien.signaler")}</p>`}` : `<p class="note">${t("con.non.calcule")}</p>`;
  // ---------------- Un seul bouton par fait (v46, 11/11/2026, relecture « exploitation » : « deux boutons pour un même fait »). Avant, « Google vérifié »
  // (mise en route) ne cochait que l'étape (admin_mise_en_route) et lançait la garantie, sans relier le compte, quand « Accès vérifié » Google (Comptes)
  // reliait le compte (admin_acces_reseau) : deux effets différents pour un même constat. Désormais les deux passent par la même action complète
  // (brancherCartes, verifier) : admin_acces_reseau (compte « connecté », la base coche l'étape par le déclencheur suivre_mise_en_route et programme les
  // publications déjà validées), puis pour Google la date de départ de la garantie si elle manque (noterAccesGoogle), après une confirmation explicite.
  // Un seul bouton visible par fait : dans la mise en route tant que l'étape n'est pas faite, dans Comptes ensuite. Même règle pour les réseaux sociaux
  // et l'étape Metricool (un bouton « Instagram vérifié »… par réseau, au lieu de « Metricool vérifié » + « Accès vérifié »). Une étape cochée par erreur
  // se remet « à faire » (« Annuler » : admin_mise_en_route accepte « a_faire » ; les accès notés vérifiés sont notés retirés).
  const RES_SOCIAUX = ["instagram", "facebook", "tiktok"];
  const etapeOuverte = (c, r) => { const m = c.sante && c.sante.mise_en_route, pt = r === "google" ? "google" : RES_SOCIAUX.includes(r) ? "metricool" : null;
    const x = m && pt && (m.points || []).find(y => y.point === pt); return !!x && x.etat !== "fait"; };
  const actionMer = (c, x) => { const cid = e(c.id);
    if (x.etat === "fait") return ["google", "metricool"].includes(x.point) ? `<button type="button" class="lien" data-mer-annuler="${e(x.point)}" data-cid="${cid}">${t("con.mer.annuler")}</button>` : "";
    // v48 (12/11/2026, retour de PJ : « je ne dois rien vérifier moi-même ») : le robot des fiches Google coche l'étape seul ; la vérification à la main
    // n'est plus qu'un recours discret (même action complète, même confirmation).
    if (x.point === "google") return `<button type="button" class="lien recours" data-mer="google" data-cid="${cid}">${t("con.mer.g.manuel")}</button>`;
    if (x.point !== "metricool") return "";
    const avecLien = "lien_envoye_le" in x, aVerifier = !avecLien || !!x.lien_envoye_le || x.etat === "declare";
    // v49 (13/11/2026, retour de PJ : « Lien envoyé », gros bouton vert, se lisait comme un état) : un verbe, toujours en bouton secondaire ; l'état est
    // dit en une phrase au-dessus (etapeMetricool).
    const lien = avecLien && x.etat === "a_faire" ? `<button type="button" class="bouton second petit" data-mer-lien data-cid="${cid}">${t(x.lien_envoye_le ? "con.mer.lien.renvoye" : "con.mer.lien.bouton")}</button>` : "";
    const sociaux = window.RENOM_RESEAUX_AUTORISES(c).filter(r => RES_SOCIAUX.includes(r) && ((c.comptes || {})[r] || {}).etat !== "connecte");
    const verif = !aVerifier ? "" : sociaux.length ? sociaux.map(r => `<button type="button" class="bouton petit" data-acces="${r}" data-oui="1" data-cid="${cid}">${t("con.verifie", { x: NOM_RESEAU[r] })}</button>`).join("")
      : `<button type="button" class="bouton petit" data-mer="metricool" data-cid="${cid}">${t("con.verifie", { x: "Metricool" })}</button>`;
    return lien + verif; };
  // Carte « Mise en route » de À faire : les étapes qui restent, chacune avec les mêmes boutons que la fiche (actionMer).
  const miseEnRoute = c => { const m = c.sante && c.sante.mise_en_route; if (!m) return ""; const reste = (m.points || []).filter(x => x.etat !== "fait");
    return `${reste.map(x => { const a = actionMer(c, x);
      return `<p class="note">${COURT[x.point] || e(x.point)}${t("deux.points")}${t(x.etat === "declare" ? (x.point === "google" ? "con.mer.declare.google" : "con.mer.declare") : "con.mer.afaire")}</p>${a ? `<div class="actions">${a}</div>` : ""}`; }).join("")}`; };
  // Mise en route sur la fiche du client (11/11/2026, retour de PJ : « je ne comprends pas ») : les étapes de l'offre TOUJOURS, une ligne chacune (nom
  // clair, état en mots avec sa date, action de l'équipe à droite), puis les réponses du client aux 5 questions (commerces.demarrage), repliées.
  // v46 : « X sur 5 répondues » dans la ligne de l'étape ; « quand cliquer Google vérifié » et la procédure Metricool ne sont plus sur la fiche (trop de
  // texte) : un lien mène au Mode d'emploi, qui les garde (quandGoogle, procReseaux sans état). La carte de « À faire » garde la forme courte.
  const TONS = I.carte("ton", ["chaleureux", "sobre", "enjoue"]), ACTIONS = I.carte("action", ["reserver", "appeler", "venir", "acheter"]);
  const etatMer = x => x.etat === "fait" ? (x.maj ? t("con.mer.etat.fait.le", { d: I.date(x.maj) }) : t("con.mer.etat.fait"))
    : x.etat === "declare" ? (x.maj ? t("con.mer.etat.declare.le", { d: dh(x.maj) }) : t("con.mer.etat.declare")) : t("con.mer.etat.afaire");
  // Étape en cours : lien pas encore noté « envoyé », 1 et 2 ; noté, 4 (1 à 3 faites). Sans x (Mode d'emploi) : la procédure seule.
  const procReseaux = x => { const lien = x && x.lien_envoye_le, cur = !x || x.etat === "fait" ? 0 : lien || x.etat === "declare" ? 4 : 1;
    return `<ol class="mer-proc">${[1, 2, 3, 4].map(n => { const fait = !!x && (x.etat === "fait" || (!!lien && n < 4)), en = !!cur && (n === cur || (cur === 1 && n === 2));
      return `<li${fait ? ' class="fait"' : ""}${en ? ' aria-current="step"' : ""}>${t("con.mer.proc." + n)}${n === 3 && lien ? ` <span class="mer-proc-etat">${t("con.mer.lien.envoye.court", { d: I.date(lien) })}</span>` : fait ? ` <span class="mer-proc-etat">${t("con.mer.proc.fait")}</span>` : ""}</li>`; }).join("")}</ol>`; };
  const quandGoogle = () => `<div class="mer-quand"><p class="note"><span class="aide-lib">${t("con.mer.google.quand.lib")}</span> ${t("con.mer.google.quand")}</p><p class="note"><span class="aide-lib">${t("con.mer.google.pas.lib")}</span> ${t("con.mer.google.pas")}</p></div>`;
  // v49 (13/11/2026, retour de PJ : « je dois pouvoir remplir pour le client pendant l'appel ») : 6 questions (la 6e, « Vos réseaux sociaux », rangée
  // dans demarrage.reseaux, RENOM_RESEAUX_CLIENT de donnees.js) ; chaque réponse a « Modifier », qui ouvre le formulaire « Remplir pour le client »
  // (mêmes listes de choix que l'espace : TONS, ACTIONS, oui ou non) ; « Enregistrer les réponses » n'envoie que les champs changés
  // (admin_reponses_demarrage, journal REPONSES_DEMARRAGE_PAR_EQUIPE). Sans adminReponsesDemarrage (adaptateur ancien) : la lecture seule de la v48.
  const RSC = window.RENOM_RESEAUX_CLIENT;
  // Lot 3 (15/11/2026) : la 6e question (réseaux, facultative) reste affichée et modifiable, mais le compte « x sur 5 » est celui de l'espace
  // (window.RENOM_ETAPES.nbReponses, donnees.js) : plus de « 0 sur 6 » ici face à « 5 questions » chez le client.
  const ETP = window.RENOM_ETAPES;
  const QUESTIONS = [...ETP.QUESTIONS, "reseaux"], NB_Q = ETP.QUESTIONS.length;
  const demarrageDe = c => c.demarrage && typeof c.demarrage === "object" ? c.demarrage : null;
  const texteRep = v => Array.isArray(v) ? v.join("\n") : typeof v === "string" ? v : "";
  // v50 (retour du gérant : « Venir sur place : https://… » pas cliquable) : adresses http(s) des réponses rendues cliquables. Le texte est d'abord
  // échappé, puis seules les suites « http:// » ou « https:// » de ce texte échappé deviennent des liens (rien d'autre : ni javascript:, ni balise) ;
  // une entité (&quot; &#39; &lt; &gt;) ou une ponctuation finale arrête l'adresse. Nouvel onglet, rel=noopener noreferrer.
  const lierUrls = s => e(s).replace(/https?:\/\/(?:(?!&(?:quot|#39|lt|gt);)[^\s<>"'])+/gi, m => { const u = m.replace(/(?:[.,;:!?)\]]|&amp;)+$/, ""), reste = m.slice(u.length); return (/^https?:\/\/[^/?#&]/i.test(u) ? `<a class="casse" href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>` : u) + reste; });
  const OUI_NON = r => r === "oui" ? t("con.oui") : r === "non" ? t("con.non") : r === "nsp" ? t("con.nsp") : "";
  const resumeReseaux = r => { if (!r || typeof r !== "object" || !Object.keys(r).length) return "";
    return [r.instagram ? `Instagram${t("deux.points")}${OUI_NON(r.instagram)}${r.instagram === "oui" && r.instagram_pro ? ", " + t("con.rs.pro." + r.instagram_pro) : ""}` : "",
      r.facebook ? `Facebook${t("deux.points")}${OUI_NON(r.facebook)}${r.facebook === "oui" && r.facebook_page ? ", " + t("con.rs.page." + r.facebook_page) : ""}` : "",
      r.tiktok ? `TikTok${t("deux.points")}${OUI_NON(r.tiktok)}` : ""].filter(Boolean).join(" · "); };
  const repondue = (r, k) => { if (!r) return false; if (k === "reseaux") return RSC.repondu(r.reseaux);
    if (k === "action" && typeof r.action_detail === "string" && r.action_detail.trim()) return true; const v = r[k];
    return Array.isArray(v) ? v.some(x => String(x || "").trim()) : typeof v === "string" ? !!v.trim() : !!v; };
  const nbReponses = c => ETP.nbReponses(demarrageDe(c)), nbReponses5 = nbReponses;
  const titreQ = k => k === "reseaux" ? t("con.rs.titre") : t("q." + k + ".titre");
  const choix = (id, l, v, lib) => `<select id="${id}">${[["", t("con.mer.rep.vide")], ...l.map(k => [k, lib(k)])].map(([k, x]) => `<option value="${k}"${(v || "") === k ? " selected" : ""}>${e(x)}</option>`).join("")}</select>`;
  const formReponses = c => { const r = demarrageDe(c) || {}, rs = r.reseaux && typeof r.reseaux === "object" ? r.reseaux : {};
    const ta = (k, n) => `<div class="f" data-f-q="${k}"><label for="rq-${k}">${titreQ(k)}</label><textarea id="rq-${k}" maxlength="${n}" rows="2">${e(texteRep(r[k]))}</textarea></div>`;
    const sel = (k, l, v, lib, libelle) => `<div class="f" data-f-q="${k}"><label for="rq-${k}">${libelle}</label>${choix("rq-" + k, l, v, lib)}</div>`;
    return `<form id="f-reponses" class="pile serre form-reponses" novalidate hidden><h4>${t("con.rep.form.titre")}</h4><p class="note">${t("con.rep.form.aide")}</p>
      ${ta("phrase", 300)}${ta("distinctions", 600)}${sel("ton", Object.keys(TONS), r.ton === "enjoué" ? "enjoue" : r.ton, k => TONS[k], titreQ("ton"))}${ta("interdits", 600)}
      ${sel("action", Object.keys(ACTIONS), r.action, k => ACTIONS[k], titreQ("action"))}<div class="f" data-f-q="action_detail"><label for="rq-action_detail">${t("q.action.detail")}</label><input id="rq-action_detail" type="text" maxlength="200" value="${e(r.action_detail || "")}"></div>
      <fieldset class="pile serre" data-f-q="reseaux"><legend class="fort">${t("con.rs.titre")}</legend><div class="champs deux">
        ${sel("rs-instagram", ["oui", "non"], rs.instagram, OUI_NON, t("con.rs.instagram"))}${sel("rs-instagram_pro", ["oui", "non", "nsp"], rs.instagram_pro, OUI_NON, t("con.rs.instagram.pro"))}
        ${sel("rs-facebook", ["oui", "non"], rs.facebook, OUI_NON, t("con.rs.facebook"))}${sel("rs-facebook_page", ["oui", "non"], rs.facebook_page, OUI_NON, t("con.rs.facebook.page"))}
        ${sel("rs-tiktok", ["oui", "non"], rs.tiktok, OUI_NON, t("con.rs.tiktok"))}</div></fieldset>
      <div class="actions"><button type="submit" class="bouton second petit" id="rq-enregistrer">${t("con.rep.enregistrer")}</button><button type="button" class="lien" id="rq-fermer">${t("con.rep.fermer")}</button></div></form>`; };
  // Valeurs du formulaire, seulement celles qui changent (admin_reponses_demarrage ne touche pas aux autres).
  const lireReponses = c => { const r = demarrageDe(c) || {}, v = id => ($("rq-" + id) || {}).value || "", out = {};
    for (const k of ["phrase", "distinctions", "interdits", "action_detail"]) { const x = v(k).trim(); if (x !== texteRep(r[k]).trim()) out[k] = x; }
    for (const k of ["ton", "action"]) { const x = v(k); if (x !== ((k === "ton" && r.ton === "enjoué" ? "enjoue" : r[k]) || "")) out[k] = x; }
    const rs = RSC.normaliser({ instagram: v("rs-instagram"), instagram_pro: v("rs-instagram_pro"), facebook: v("rs-facebook"), facebook_page: v("rs-facebook_page"), tiktok: v("rs-tiktok") });
    if (JSON.stringify(Object.entries(rs).sort()) !== JSON.stringify(Object.entries(RSC.normaliser(r.reseaux)).sort())) out.reseaux = rs;
    return out; };
  const langueDe = c => ["fr", "en", "nl"].includes((c || {}).langue) ? c.langue : "fr";   // lot 9d : langue des textes du commerce
  const reponsesDemarrage = c => { const r = demarrageDe(c), vide = `<span class="mer-rep-vide" data-rep-vide>${t("con.mer.rep.vide")}</span>`, modif = !!D.adminReponsesDemarrage;
    const val = k => { const v = r ? r[k] : null;
      if (k === "ton") return TONS[v === "enjoué" ? "enjoue" : v] || (v ? e(v) : vide);
      if (k === "action") { const a = ACTIONS[v] || (v ? e(v) : ""), d = r && typeof r.action_detail === "string" ? r.action_detail.trim() : ""; return a || d ? [a, d ? lierUrls(d) : ""].filter(Boolean).join(t("deux.points")) : vide; }
      if (k === "reseaux") { const x = resumeReseaux(v); return x ? `<span class="mer-rep-texte">${e(x)}</span>${RSC.repondu(v) ? "" : " " + vide}` : vide; }
      const s_ = texteRep(v); return s_.trim() ? `<span class="mer-rep-texte" lang="${langueDe(c)}" translate="no">${lierUrls(s_.trim())}</span>` : vide; };   // lot 9d : langue du commerce
    return `<details class="repliable mer-reponses" id="mer-reponses"${nbReponses(c) < NB_Q ? " open" : ""}><summary><h3>${t("con.mer.rep.titre")}, <span data-reponses-n>${t("con.mer.rep.n", { n: nbReponses(c), t: NB_Q })}</span></h3></summary>
      ${r ? "" : `<p class="note">${t("con.mer.rep.aucune")}</p>`}${modif ? `<div class="actions"><button type="button" class="bouton second petit" data-rep-remplir>${t(r ? "con.rep.corriger" : "con.rep.remplir")}</button></div>` : ""}
      <dl class="mer-rep">${QUESTIONS.map((k, i) => `<div data-q="${k}"><dt>${i + 1}. ${titreQ(k)}</dt><dd>${val(k)}${modif ? ` <button type="button" class="lien" data-rep-modifier="${k}">${t("con.rep.modifier")}</button>` : ""}</dd></div>`).join("")}</dl>
      ${modif ? formReponses(c) : ""}</details>`; };
  // Étape « Accès à la fiche Google » pas encore faite (v48, 12/11/2026, retour de PJ : « Déclaré par le client…, à vérifier » + « Google vérifié »
  // lui demandaient une vérification inutile). Le robot n8n « RENOM, fiches Google : invitations et liens » (toutes les 30 min) accepte l'invitation
  // reçue par team@boostimpact.agency, relie la fiche (rapprocher_fiches_google) et coche l'étape seul. La fiche dit donc : ce qu'on attend du client,
  // le dernier passage du robot (passages_robots ; plus de 2 h : « robot muet »), ce qui l'empêcherait de relier seul (ni place_id ni lien de fiche,
  // alerte « Fiche Google à relier » de ce client, fiches reçues sans client trouvé) et, passé le délai, d'écrire au client sur WhatsApp. Le délai : 24 h après
  // l'invitation annoncée par le client ; sans annonce, sa date d'appel (création + J_APPEL jours), comme la bannière « Prochaine action ».
  // robotsFiche est lu par client() avant le dessin (adminPassagesRobots, adminAlertesClient) ; undefined : lecture impossible, rien n'est inventé.
  let robotsFiche = { passage: undefined, alertes: [] };
  const H2 = 2 * 3600000;
  const robotGoogle = () => { const p = robotsFiche.passage, ms = p && Date.parse(p.passe_le); return ms ? { connu: true, ms, muet: Date.now() - ms > H2 } : { connu: false }; };
  const sansIdGoogle = c => FG.sql(c) && !FG.ID.test(c.google_place_id || "") && !String(c.fiche_google_lien || "").trim();
  // v49 : seules les fiches orphelines qui ressemblent au commerce (ressemble) sont présentées sur sa fiche, avec leur titre.
  const alertesGoogle = c => { const l = (robotsFiche.alertes || []).filter(a => a.type === "FICHE_A_RELIER"); return { propres: l.filter(a => a.commerce_id === c.id), orphelines: l.filter(a => !a.commerce_id && ressemble(c, a.detail)) }; };
  const limiteGoogle = (c, x) => x.etat === "declare" ? (x.maj ? Date.parse(x.maj) + H24 : null) : c.cree_le ? Date.parse(c.cree_le) + J_APPEL * 864e5 : null;
  const etapeGoogle = (c, x) => { const decl = x.etat === "declare", r = robotGoogle(), lim = limiteGoogle(c, x), al = alertesGoogle(c), l = [];
    l.push(`<p class="note" data-google-attente="${decl ? "declare" : "client"}">${decl ? t("con.mer.g.declare", { d: x.maj ? dh(x.maj) : "" }) : t("con.mer.g.attente")}</p>`);
    l.push(r.muet ? `<p class="note fort alerte-ligne" data-robot="muet">${t("con.mer.g.muet", { h: dh(r.ms) })}</p>`
      : `<p class="note" data-robot="${r.connu ? "ok" : "inconnu"}">${r.connu ? t("con.mer.g.robot", { h: dh(r.ms) }) : t("con.mer.g.robot.inconnu")}</p>`);
    if (sansIdGoogle(c)) l.push(`<p class="note fort alerte-ligne" data-google-sans-id>${t("con.mer.g.sans.id")}</p>`);
    al.propres.forEach(a => l.push(`<p class="note fort alerte-ligne" data-google-alerte>${t("con.mer.g.alerte", { x: e(a.texte || "") })}</p>`));
    al.orphelines.forEach(a => l.push(`<p class="note" data-google-orphelines="1">${t("con.mer.g.orpheline", { x: e((a.detail || {}).titre || t("con.mer.g.sans.titre")) })}</p>`));
    l.push(lim != null && Date.now() >= lim ? `<p class="note fort" data-google-appeler>${t("con.mer.g.appeler")}</p>`
      : `<p class="note">${lim == null ? t("con.mer.g.si.sans") : t(decl ? "con.mer.g.si24" : "con.mer.g.si.appel", { d: decl ? dh(lim) : I.date(lim) })}</p>`);
    return `<div class="mer-google" id="mer-google-auto">${l.join("")}</div>`; };
  const etatMerFiche = x => x.point === "google" && x.etat !== "fait" ? t(x.etat === "declare" ? "con.mer.etat.g.declare" : "con.mer.etat.g.client") : etatMer(x);
  const merFiche = c => { const m = c.sante && c.sante.mise_en_route; if (!m) return "";
    // v49 : le Mode d'emploi seulement pour Google ; l'étape Metricool porte son mini-guide de 3 lignes (etapeMetricool).
    const guide = x => x.etat === "fait" || x.point !== "google" ? "" : `<p class="note"><a class="lien-guide" href="#/guide/e3">${t("con.mer.guide")}</a></p>`;
    const etat = x => x.point === "metricool" && x.etat !== "fait" ? `<span data-mc-etat="${etatMetricool(c, x).k}">${etatMetricool(c, x).x}</span>`
      : x.point === "metricool" && reseauxRelies(c).length ? `${etatMerFiche(x)} · <span data-mc-etat="fait">${etatMetricool(c, x).x}</span>` : etatMerFiche(x) + (x.point === "demarrage" ? " · " + `<span data-reponses>${t("con.mer.rep.n", { n: nbReponses(c), t: NB_Q })}</span>` : "");
    return `<ol class="mer-etapes" id="mer-etapes">${(m.points || []).map(x => { let a = actionMer(c, x);
      // Google pas encore fait (v48) : l'état automatique d'abord, le recours « J'ai vérifié moi-même dans team@ » ensuite, discret.
      const gAuto = x.point === "google" && x.etat !== "fait", mAuto = x.point === "metricool" && x.etat !== "fait";
      if (x.point === "demarrage") a = `<button type="button" class="lien" data-voir-reponses>${t("con.mer.rep.voir")}</button>` + (a || "");
      // Metricool pas encore fait (v49) : l'état en une phrase (dans la ligne), puis les réseaux à relier, le mini-guide, et les boutons dessous.
      return `<li class="mer-etape${x.etat === "fait" ? " fait" : ""}" id="mer-pt-${e(x.point)}" data-point="${e(x.point)}" data-etat="${e(x.etat)}"><div class="mer-ligne"><div class="mer-nom"><p class="fort">${I.a("con.mer.nom." + x.point) ? t("con.mer.nom." + x.point) : e(x.point)}</p><p class="note">${etat(x)}</p></div>${a && !gAuto && !mAuto ? `<div class="mer-action">${a}</div>` : ""}</div>${gAuto ? etapeGoogle(c, x) + (a ? `<div class="mer-recours">${a}</div>` : "") : ""}${mAuto ? etapeMetricool(c, x, false) + (a ? `<div class="mer-action mer-action-bas">${a}</div>` : "") : ""}${guide(x)}</li>`; }).join("")}</ol>
      ${reponsesDemarrage(c)}`; };
  // Étape « Réseaux sociaux (Metricool) » (v49, 13/11/2026, retour de PJ : « À faire » et un gros bouton vert « Lien envoyé », on croyait que c'était un
  // état). L'état réel en UNE phrase, dans cet ordre : étape faite (réseaux reliés), le client dit avoir relié (à vérifier), marque Metricool pas encore
  // créée (pas de blogId), lien envoyé et encore valable (71 h, admin_lien_reseaux), lien expiré, marque prête sans lien. Puis les réseaux à relier
  // (réponses du client à la 6e question, réduites aux réseaux de l'offre), la tâche « passer l'Instagram en compte professionnel » si besoin, et un
  // mini-guide de 3 lignes. Le bouton du lien est un verbe en style secondaire (actionMer).
  const H71 = 71 * 3600000;
  const lienMetricool = x => { const ms = x && x.lien_envoye_le ? Date.parse(x.lien_envoye_le) : NaN; return isNaN(ms) ? null : { ms, fin: ms + H71, expire: Date.now() >= ms + H71 }; };
  const sociauxOffre = c => window.RENOM_RESEAUX_AUTORISES(c).filter(r => RES_SOCIAUX.includes(r));
  const reseauxRelies = c => sociauxOffre(c).filter(r => ((c.comptes || {})[r] || {}).etat === "connecte");
  const instagramProAFaire = c => { const rs = (demarrageDe(c) || {}).reseaux; return RSC.proAFaire(rs) && sociauxOffre(c).includes("instagram") && ((c.comptes || {}).instagram || {}).etat !== "connecte"; };
  const etatMetricool = (c, x) => { const li = lienMetricool(x), relies = reseauxRelies(c);
    if (x.etat === "fait") return { k: "fait", x: relies.length ? t("con.mer.m.relies", { l: relies.map(r => NOM_RESEAU[r]).join(", ") }) : t("con.mer.m.fait") };
    if (x.etat === "declare") return { k: "declare", x: t("con.mer.m.declare", { d: x.maj ? dh(x.maj) : "" }) };
    if (!c.metricool_blog_id) return { k: "sans_marque", x: t("con.mer.m.sans.marque") };
    if (li && !li.expire) return { k: "lien", x: t("con.mer.m.lien", { d: dh(li.ms), f: I.date(li.fin), h: I.heure(li.fin) }) };
    if (li) return { k: "expire", x: t("con.mer.m.expire", { d: dh(li.fin) }) };
    return { k: "pret", x: t("con.mer.m.pret", { b: e(c.metricool_blog_id) }) }; };
  const etapeMetricool = (c, x, avecEtat = true) => { const et = etatMetricool(c, x), rs = (demarrageDe(c) || {}).reseaux, offre = sociauxOffre(c), relies = reseauxRelies(c), l = [];
    if (avecEtat) l.push(`<p class="note fort" data-mc-etat="${et.k}">${et.x}</p>`);
    if (x.etat !== "fait") {
      const voulus = RSC.repondu(rs) || RSC.aRelier(rs).length ? RSC.aRelier(rs).filter(r => offre.includes(r)) : null;
      l.push(`<p class="note" data-mc-a-relier>${voulus == null ? t("con.mer.m.inconnus") : voulus.length ? t("con.mer.m.a.relier", { l: voulus.map(r => NOM_RESEAU[r]).join(", ") }) : t("con.mer.m.aucun")}${relies.length ? " " + t("con.mer.m.deja", { l: relies.map(r => NOM_RESEAU[r]).join(", ") }) : ""}</p>`);
      if (instagramProAFaire(c)) l.push(`<p class="note fort" data-instagram-pro><span class="pastille">${t("con.pa.qui.vous")}</span> ${t(rs.instagram_pro === "nsp" ? "con.mer.m.pro.nsp" : "con.mer.m.pro")}</p>`);
      if (et.k === "sans_marque") l.push(`<div class="actions"><button type="button" class="bouton second petit" data-aller="mc-${e(c.id)}">${t("con.mer.m.coller")}</button></div>`);
      l.push(`<ol class="mer-mini-guide" data-mc-guide>${[1, 2, 3].map(n => `<li>${t("con.mer.m.guide." + n)}</li>`).join("")}</ol>`);
    }
    return `<div class="mer-metricool" id="mer-metricool">${l.join("")}</div>`; };
  // Fiches reçues sur team@ sans client trouvé (v49, 13/11/2026, vu en prod : la fiche « Gild-Tech », entreprise du gérant, présentée sur la fiche de
  // Fleur comme « c'est peut-être celle-ci »). Sur la fiche d'un client, seulement celles dont le titre (ou l'adresse) ressemble au commerce : un mot
  // du nom en commun (4 lettres ou plus, hors mots courants), ou le nom entier dans le titre. Les autres restent dans À faire, où « Ignorer cette fiche »
  // les sort (admin_ignorer_fiche_google).
  const MOTS_COURANTS = ["chez", "comme", "restaurant", "resto", "salon", "maison", "cafe", "boulangerie", "institut", "atelier", "studio", "sport", "club", "bar", "brasserie", "beaute", "coiffure", "the", "les", "des", "aux"];
  const motsDe = x => sansAccent(x).replace(/[^a-z0-9]+/g, " ").split(" ").filter(m => m.length >= 4 && !MOTS_COURANTS.includes(m));
  const ressemble = (c, d) => { const titre = sansAccent((d || {}).titre || "").replace(/[^a-z0-9]+/g, " ").trim(), nom = sansAccent(c.nom).replace(/[^a-z0-9]+/g, " ").trim();
    if (!titre && !(d || {}).adresse) return false;
    if (nom && titre && (titre.includes(nom) || nom.includes(titre))) return true;
    const mt = new Set([...motsDe((d || {}).titre), ...motsDe((d || {}).adresse)]); return motsDe(c.nom).some(m => mt.has(m)); };
  // ---------------- Dossier de démarrage (v49, 13/11/2026, retours de PJ sur « Comme Chez Fleur » : « on ne sait pas dire s'il faut cliquer », « on ne
  // sait pas dire si ça a été géré »). Sous « Prochaine action », un tableau d'UNE ligne par point : Accès Google, Autorisation photos, Photos (x sur 5
  // recommandées, 1 suffit depuis la v51), WhatsApp, Réponses (x sur 6), Réseaux sociaux (offres avec réseaux). Pour chaque ligne : l'état en clair
  // (Fait, En attente du client, À faire par vous, Vérification automatique), une phrase qui dit quoi faire, et « Voir » qui descend au bon bloc.
  // Décisions (expert onboarding, validées par PJ) : relances J+2 et J+5, WhatsApp à J+7. Les relances ne partent PAS seules : la ligne « Relances »
  // les donne comme tâches VOUS. Lot 10 (doctrine « zéro appel » du fondateur, 17/11/2026) : on n'appelle jamais le client. Plus d'appel de démarrage
  // ni de trame : le WhatsApp est demandé en premier, le message de démarrage part sur WhatsApp sous 48 h, le client remplit son espace lui-même
  // (l'équipe ne reporte que ce qu'il lui écrit).
  // « Copier le message au client » : message court, dans la langue du client, qui ne liste que ce qui lui manque, avec l'adresse de son espace.
  // v51 (13/11/2026, décision de PJ) : 5 photos recommandées, 1 suffit pour démarrer. La ligne « Photos » n'est « En attente du client » qu'à 0 photo
  // utilisable ; dès 1, « Fait » avec la note « 5 recommandées ». Fichier reçu mais refusé : la ligne le dit (« 1 fichier reçu, refusé »).
  const PHOTOS_RECO = 5, PHOTOS_DEMARRAGE = 1, H48 = 48 * 3600000;
  const photosUtilisables = l => Array.isArray(l) ? l.filter(p => p.statut !== "refusee" || p.refus_motif === "plafond").length : null;
  const photosRefusees = l => Array.isArray(l) ? l.filter(p => p.statut === "refusee" && p.refus_motif !== "plafond" && p.refus_motif !== "logo").length : 0;   // v52 : un logo reconnu n'est pas un refus (comme app.js)
  // Lot 4 B (revue exploitant : « des plats » proposé à une salle de sport) : les 5 photos conseillées suivent le métier du client.
  const SUJETS_PHOTOS = { restaurant: ["la façade, la salle, des plats", "the front, the dining room, dishes", "de gevel, de zaal, gerechten"],
    sport: ["l'entrée, la salle, les équipements", "the entrance, the gym floor, the equipment", "de ingang, de zaal, de toestellen"],
    beaute: ["la devanture, le salon, une réalisation", "the front, the salon, a finished look", "de gevel, het salon, een realisatie"],
    autre: ["la devanture, l'intérieur, vos produits ou services", "the front, the inside, your products or services", "de gevel, het interieur, uw producten of diensten"] };
  const parMetier = (x, metier) => { const r = SUJETS_PHOTOS.restaurant, m = SUJETS_PHOTOS[metier] || SUJETS_PHOTOS.autre; if (m === r) return x;
    let y = String(x); r.forEach((a, i) => { y = y.split(a).join(m[i]); }); return y.replace("la façade, la salle et des plats", m[0].replace(/, ([^,]+)$/, " et $1")).replace("the front, the dining room and dishes", m[1].replace(/, ([^,]+)$/, " and $1")); };
  function lignesDossier(c, phs) {
    const m = c.sante && c.sante.mise_en_route, pts = Object.fromEntries(((m && m.points) || []).map(x => [x.point, x])), o = OFFRES[c.offre_id] || {}, l = [];
    const gg = pts.google, r = robotGoogle();
    // Lot 3 : mêmes lignes que la carte de l'espace (window.RENOM_ETAPES.etapes) : le compte ouvert en tête, chaque point de la base une fois.
    if (pts.compte) l.push({ k: "compte", st: pts.compte.etat === "fait" ? "fait" : "client", x: t(pts.compte.etat === "fait" ? "con.dos.compte.fait" : "con.dos.compte.client"), cible: "client-comptes", manque: null });
    // Lot 10 (doctrine « zéro appel ») : le numéro WhatsApp est demandé EN PREMIER : tout passe ensuite par lui (message de démarrage, liens, relances).
    l.push(waActif(c) ? { k: "whatsapp", st: "fait", x: t("con.dos.wa.fait", { n: e(window.RENOM_WHATSAPP ? window.RENOM_WHATSAPP.lisible(c.whatsapp_numero) : c.whatsapp_numero) }), cible: "wa-client-num" }
      : { k: "whatsapp", st: "vous", x: t("con.dos.wa.vous"), cible: "wa-client-num", manque: "whatsapp" });
    // Lot 4 B (revue design : « Accès Google : Fait » dans le dossier, « aucune fiche Google » au cockpit) : point fait mais aucun identifiant de
    // fiche reconnu (même règle que le cockpit) : la ligne le dit, « à vous », au lieu de « Fait ».
    const ficheReconnue = /^[A-Za-z0-9_-]{10,255}$/.test(c.google_place_id || "");
    if (gg && gg.etat === "fait" && !ficheReconnue) l.push({ k: "google", st: "vous", x: t("con.dos.google.sansfiche"), cible: "mer-pt-google", manque: "google" });
    else if (gg) { const st = gg.etat === "fait" ? "fait" : r.muet || alertesGoogle(c).propres.length || (gg.etat === "declare" && sansIdGoogle(c)) ? "vous" : gg.etat === "declare" ? "robot" : "client";
      l.push({ k: "google", st, x: t("con.dos.google." + st), cible: "mer-pt-google", manque: st !== "fait" && st !== "robot" ? "google" : null }); }
    l.push(c.photos_autorisees_le ? { k: "autorisation", st: "fait", x: t("con.dos.autorisation.fait", { d: I.date(c.photos_autorisees_le) }), cible: "client-photos-ligne" }
      : { k: "autorisation", st: "client", x: t("con.dos.autorisation.client"), cible: "client-photos-ligne", manque: "autorisation" });
    const n = photosUtilisables(phs), nref = photosRefusees(phs);
    l.push(n == null ? { k: "photos", st: "client", x: parMetier(t("con.dos.photos.inconnu"), c.metier), n: "?", cible: "client-photos-ligne" }   // v52 : « Voir » mène au bloc Photos
      : n >= PHOTOS_DEMARRAGE ? { k: "photos", st: "fait", x: parMetier(t("con.dos.photos.fait", { n }), c.metier), n, cible: "client-photos" }
      : { k: "photos", st: "client", x: parMetier(nref ? t("con.dos.photos.refusees", { f: nref }) : t("con.dos.photos.client"), c.metier), n, cible: phs.length ? "client-photos" : "client-photos-ligne", manque: "photos", refuses: nref });
    const nr = nbReponses(c), qFait = pts.demarrage ? pts.demarrage.etat === "fait" : nr >= NB_Q;
    l.push({ k: "reponses", st: qFait ? "fait" : "client", x: t(nr >= NB_Q ? "con.dos.rep.fait" : qFait ? "con.dos.rep.fini" : "con.dos.rep.vous", { n: nr, t: NB_Q }), n: nr, cible: "mer-reponses", manque: qFait ? null : "reponses" });
    const rr = pts.metricool;
    if (o.reseaux_sociaux && rr) { const li = lienMetricool(rr);
      const st = rr.etat === "fait" ? "fait" : instagramProAFaire(c) || rr.etat === "declare" || !c.metricool_blog_id || !li || li.expire ? "vous" : "client";
      const x = rr.etat === "fait" ? etatMetricool(c, rr).x : instagramProAFaire(c) ? t("con.dos.rs.pro") : rr.etat === "declare" ? t("con.dos.rs.declare")
        : !c.metricool_blog_id ? t("con.dos.rs.marque") : !li ? t("con.dos.rs.lien") : li.expire ? t("con.dos.rs.expire") : t("con.dos.rs.client", { d: I.date(li.fin), h: I.heure(li.fin) });
      l.push({ k: "reseaux", st, x, cible: "mer-pt-metricool", manque: st === "client" ? "reseaux" : instagramProAFaire(c) ? "instagram_pro" : null, fin: li && li.fin }); }
    return l;
  }
  // Relances (décision du 12/11/2026) : J+2 et J+5 « Relancer le client », J+7 « Écrivez au client sur WhatsApp », comptés depuis la création du commerce, tant
  // qu'il manque quelque chose au dossier. Rien n'est envoyé seul.
  const relancesDossier = (c, l) => { if (c.en_pause || !c.cree_le || l.every(x => x.st === "fait" || x.st === "robot")) return null;
    const d0 = Date.parse(c.cree_le), j = n => d0 + n * 864e5, now = Date.now(), d = { j2: I.date(j(2)), j5: I.date(j(5)), j7: I.date(j(7)) };
    // Lot 8 (DA, tour 6 : « J+7, depuis le 26 juillet » sur un client de longue date) : passé 30 jours, plus de date de relance périmée.
    if (now >= j(30)) return { k: "j7", x: t("con.dos.rel.ancien"), vous: true };
    return now >= j(7) ? { k: "j7", x: t("con.dos.rel.j7", d), vous: true } : now >= j(5) ? { k: "j5", x: t("con.dos.rel.j5", d), vous: true }
      : now >= j(2) ? { k: "j2", x: t("con.dos.rel.j2", d), vous: true } : { k: "prevues", x: t("con.dos.rel.prevues", d), vous: false }; };
  // Message au client : dans SA langue (commerces.langue), seulement ce qui lui manque, l'adresse de son espace ; vide si rien ne lui manque.
  const lienEspace = () => { try { return new URL(I.lien("index.html"), location.href).href.replace(/[?#].*$/, ""); } catch (er) { return ""; } };
  function messageDossier(c, l) {
    const lg = ["fr", "en", "nl"].includes(c.langue) ? c.langue : "fr", T_ = (k, v) => t(k, v, lg), manques = l.filter(x => x.manque);
    if (!manques.length) return "";
    const ligne = x => x.manque === "photos" ? T_("con.msg.photos", { f: x.refuses || 0 }) : x.manque === "reponses" ? T_("con.msg.reponses", { r: NB_Q - x.n })
      : x.manque === "reseaux" ? T_("con.msg.reseaux", { d: I.date(x.fin, lg) }) : T_("con.msg." + x.manque);
    const u = lienEspace();
    return [T_("con.msg.bonjour"), T_("con.msg.manque"), ...manques.map((x, i) => `${i + 1}. ${ligne(x)}`), u ? T_("con.msg.espace", { u }) : T_("con.msg.espace.sans"), T_("con.msg.fin")].join("\n");
  }
  const ETATS_DOS = { fait: "con.dos.st.fait", client: "con.dos.st.client", vous: "con.dos.st.vous", robot: "con.dos.st.robot" };
  function blocDossier(c, phs, contacts) {
    const l = lignesDossier(c, phs), rel = relancesDossier(c, l), msg_ = messageDossier(c, l), faits = l.filter(x => x.st === "fait").length;
    // Lot 10 (doctrine « zéro appel », 17/11/2026) : plus d'appel de démarrage ni de trame. Tant que le dossier n'est pas complet, pendant la première
    // semaine : le message de démarrage à envoyer sur WhatsApp sous 48 h (ensuite, la ligne des relances dit « Écrivez au client sur WhatsApp »).
    const lim = c.cree_le ? Date.parse(c.cree_le) + H48 : null, demarrage = faits < l.length && lim != null && Date.now() < Date.parse(c.cree_le) + 7 * 864e5;
    return `<section class="carte dossier" id="dossier-demarrage" aria-labelledby="dossier-titre"><div class="carte-tete"><h2 id="dossier-titre">${t("con.dos.titre")}</h2><span class="note" data-dossier-n>${t("con.dos.n", { a: faits, b: l.length })}</span></div>
      ${demarrage ? `<p class="note${Date.now() > lim ? " fort" : ""}" data-demarrage-whatsapp>${t(Date.now() > lim ? "con.dos.demarrage.passe" : "con.dos.demarrage", { d: dh(lim) })}</p>` : ""}
      <table class="dossier-tab"><thead><tr><th>${t("con.dos.col.point")}</th><th>${t("con.dos.col.etat")}</th><th>${t("con.dos.col.quoi")}</th><th><span class="vh">${t("con.dos.voir")}</span></th></tr></thead><tbody>
        ${l.map(x => `<tr data-dossier="${x.k}" data-st="${x.st}"><td data-l="${t("con.dos.col.point")}" class="fort">${t("con.dos.k." + x.k, { n: x.n, t: NB_Q, m: PHOTOS_RECO })}</td>
          <td data-l="${t("con.dos.col.etat")}"><span class="etat-dos etat-dos-${x.st}">${t(ETATS_DOS[x.st])}</span></td><td data-l="${t("con.dos.col.quoi")}" class="note">${x.x}</td>
          <td data-l=""><button type="button" class="lien" data-aller="${x.cible}">${t("con.dos.voir")}</button></td></tr>`).join("")}</tbody></table>
      ${rel ? `<p class="note${rel.vous ? " fort" : ""}" data-relance="${rel.k}">${rel.vous ? `<span class="pastille">${t("con.pa.qui.vous")}</span> ` : ""}${rel.x}</p>` : ""}
      ${msg_ ? `<div class="pile serre" id="dossier-message-zone"><label for="dossier-message" class="note">${t("con.dos.message.lib", { l: t("con.dos.langue." + (["fr", "en", "nl"].includes(c.langue) ? c.langue : "fr")) })}</label>
        <textarea id="dossier-message" readonly rows="8" class="note" lang="${["fr", "en", "nl"].includes(c.langue) ? c.langue : "fr"}">${e(msg_)}</textarea>
        <div class="actions"><button type="button" class="bouton second petit" data-dossier-copier>${t("con.coh.copier")}</button></div></div>` : `<p class="note" data-dossier-complet>${t("con.dos.rien.client")}</p>`}</section>`;
  }
  // Style du commerce (kit de marque) : qui l'a validé et quand, demandes de changement en attente, lien vers le panneau « Style du commerce ».
  const ligneStyle = c => { const m = c.marque, n = +c.demandes_style || 0;
    const etat = m && m.verrouille ? t("con.sty.ligne." + (m.valide_par === "renom" ? "renom" : "commercant"), { d: I.date(m.verrouille_le || m.maj) }) : t(m ? "con.sty.ligne.attente" : "con.sty.ligne.aucun");
    return `<div class="pile serre style-ligne"><p class="note">${etat}</p>${n ? `<p class="note fort">${t("con.sty.ligne.demandes", { n })}</p>` : ""}<a class="bouton second petit" href="${I.lien("console.html")}#/style/${encodeURIComponent(c.id)}" data-style="${e(c.id)}">${t("con.sty.ouvrir")}</a></div>`
      + lignePhotos(c); };
  // Autorisation photos (décision de PJ du 22/10/2026, CGV article 11) : son état, et « Déposer des photos pour ce client » (panneau #/photos/<commerce>).
  // Autorisation photos (CGV article 11, 26/10/2026) : « fiche Google seulement » pour un Essentiel, ou une autorisation donnée en Essentiel et pas encore
  // étendue par le commerçant (commerces.photos_autorisees_perimetre) : l'équipe ne reprend alors que les photos publiées sur la fiche Google.
  const phAutorise = c => t((OFFRES[c.offre_id] || {}).reseaux_sociaux === false || c.photos_autorisees_perimetre === "fiche_google" ? "con.ph.autorise.google" : "con.ph.autorise", { d: I.date(c.photos_autorisees_le) });
  // Autorisation enregistrée par l'équipe (v48, 12/11/2026, demande de PJ : « je veux déposer moi-même les photos de Fleur ») : même modèle que le
  // WhatsApp, case obligatoire jamais précochée (l'accord est celui du client, recueilli par l'équipe), admin_autoriser_photos.
  const autoriserPhotos = suffixe => !D.adminAutoriserPhotos ? "" : `<div class="pile serre" id="ph-autoriser${suffixe}"><label class="option"><input type="checkbox" id="ph-accord${suffixe}"><span>${t("con.ph.accord.equipe")}</span></label>
    <button type="button" class="bouton second petit" data-a="photos-autoriser" id="ph-autoriser-ok${suffixe}">${t("con.ph.autoriser")}</button></div>`;
  const lignePhotos = c => `<div class="pile serre photos-ligne" id="client-photos-ligne"><p class="note">${c.photos_autorisees_le ? phAutorise(c) : t("con.ph.non")}</p>${c.photos_autorisees_le ? "" : autoriserPhotos("-fiche")}
    <a class="bouton second petit" href="${I.lien("console.html")}#/photos/${encodeURIComponent(c.id)}" data-photos="${e(c.id)}">${t("con.ph.bouton")}</a></div>`;
  // Panneau « Déposer des photos pour ce client » : fermé sans l'autorisation du commerçant (la base le refuse aussi : admin_deposer_photos et la règle du
  // seau). Envoi de chaque photo dans le dossier du commerce (même envoi que l'espace), puis un seul enregistrement (1 à 10 photos), source « equipe ».
  async function photosClient(cid) {
    const c = cid && (await D.adminCommerces()).find(x => x.id === cid); if (!c) { location.hash = "#/clients"; return; }
    const ouvert = !!c.photos_autorisees_le;
    vue.innerHTML = `<div class="entete"><h1>${e(c.nom)}</h1><p class="chapo">${t("con.ph.chapo")}</p></div><p class="retour-liste"><a href="#/client/${encodeURIComponent(c.id)}">${t("con.client.retour")}</a></p>
      <section class="carte" id="ph-client"><p class="fort">${ouvert ? phAutorise(c) : t("con.ph.non")}</p>
      ${ouvert ? `<form id="ph-f"><div class="f"><label for="ph-fichiers">${t("con.ph.choisir")}</label><input id="ph-fichiers" type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple></div>
        <div class="actions"><button class="bouton" type="submit" id="ph-ok">${t("con.ph.deposer")}</button><button type="button" class="lien" id="ph-retirer">${t("con.ph.retirer")}</button></div></form>`
      : `<p class="texte2" id="ph-ferme">${t("con.ph.sans")}</p>${autoriserPhotos("")}`}<p class="msg" id="msg" role="status"></p></section>`;
    if (!ouvert) { const b = $("ph-autoriser-ok"); if (b) b.onclick = async () => { b.disabled = true;
        try { if (!$("ph-accord").checked) throw new Error(t("con.ph.accord.requis")); const r = await D.adminAutoriserPhotos(cid, true);
          await photosClient(cid); msg(t(r && r.etat === "deja" ? "con.ph.autorisee.deja" : "con.ph.autorisee.ok")); }   // #msg est juste sous le dépôt, dans la même carte
        catch (er) { b.disabled = false; msg(ph(er.message)); } };
      return; }
    $("ph-f").onsubmit = async ev => {
      ev.preventDefault(); const fs = [...$("ph-fichiers").files];
      if (!fs.length) return msg(t("con.ph.aucune")); if (fs.length > 10) return msg(t("con.ph.trop"));
      $("ph-ok").disabled = true;
      try {
        const recus = [];
        for (const [i, f] of fs.entries()) { msg(t("con.ph.envoi", { i: i + 1, n: fs.length })); const r = await D.adminEnvoyerPhoto(cid, f); recus.push({ chemin: r.chemin, nom: f.name, taille: f.size }); }
        const r = await D.adminDeposerPhotos(cid, recus); $("ph-fichiers").value = ""; msg(t("con.ph.ok", { n: r.nb_photos }));
      } catch (er) { msg(ph(er.message)); } finally { $("ph-ok").disabled = false; }
    };
    $("ph-retirer").onclick = async () => { if (!window.confirm(t("con.ph.retirer") + " ?")) return;
      try { await D.adminRetirerAutorisationPhotos(cid); await photosClient(cid); msg(t("con.ph.retire")); } catch (er) { msg(ph(er.message)); } };
  }
  // Écran d'un dépôt (31/10/2026, montage à la main) : plans du client (liens signés de 10 minutes, admin_plans_depot) et dépôt d'un MP4 fini
  // (envoi dans « contenus », puis admin_deposer_montage_main : contenu « à valider », même notification, aucun nouveau montage, place de l'offre
  // déjà réservée). sous = « plans » : les liens sont demandés à l'ouverture ; « main » : le formulaire prend le focus.
  async function depotClient(id, sous) {
    const d = id && (await D.adminDepotsVideo()).find(x => x.id === id); if (!d) { location.hash = "#/afaire/videos"; return; }
    const ST = I.carte("dv.st", window.RENOM_DEPOT_VIDEO.STATUTS), R = window.RENOM_ENVOI.REGLES;
    const remplace = ["a_valider", "modification"].includes(d.contenu_statut), quota = remplace ? "con.dp.quota.remplace" : d.statut === "refuse" ? "con.dp.quota.refuse" : "con.dp.quota.reserve";
    const plansEtat = d.rushes_effaces_le ? t("con.dp.plans.effaces", { d: I.date(d.rushes_effaces_le) }) : d.effacement_demande_le ? t("con.dp.plans.efface.demande") : !(d.nb_fichiers > 0) ? t("con.dp.plans.aucun") : "";
    vue.innerHTML = `<div class="entete"><h1>${e(d.commerce || "")}</h1><p class="chapo">${t("con.dp.chapo")}</p></div>
      <p class="retour-liste"><a href="#/client/${encodeURIComponent(d.commerce_id)}">${t("con.client.retour")}</a></p>
      <section class="carte" id="dp-etat"><div class="carte-tete"><h2>${t("con.dp.depot", { d: dh(d.cree_le) })}</h2></div>
        <p class="fort">${ST[d.statut] || e(d.statut)}</p>${d.motif ? `<p class="note">${e(ph(d.motif))}</p>` : ""}
        ${d.nb_videos ? `<p class="note">${t("dv.depot.contenu", { v: d.nb_videos, p: (d.nb_fichiers || 0) - d.nb_videos, d: "" }) + secDv(d.duree_totale_s)}</p>` : ""}${d.note ? `<p class="note casse" translate="no">${e(d.note)}</p>` : ""}</section>
      <section class="carte" id="dp-plans"><h2>${t("con.dp.plans.titre")}</h2>
        ${plansEtat ? `<p class="texte2">${plansEtat}</p>` : `<p class="note">${t("con.dp.plans.note", { m: MM.LIEN_S / 60 })}</p><div class="actions"><button type="button" class="bouton second" id="dp-plans-ok">${t("con.plans")}</button></div><ul class="liste" id="dp-liens"></ul>`}</section>
      <section class="carte" id="dp-main"><h2>${t("con.main")}</h2>
        ${MM.possible(d) ? `<form id="dp-f" class="pile serre"><div class="f"><label for="dp-fichier">${t("con.dp.fichier", { s: R.DUREE_MAX_S, mo: R.VIDEO_MAX_MO })}</label><input id="dp-fichier" type="file" accept="video/mp4,.mp4,.m4v"></div>
          <div class="f"><label for="dp-legende">${t("con.dp.legende")}</label><textarea id="dp-legende" rows="5" maxlength="2200" translate="no">${e(d.contenu_legende || "")}</textarea><p class="note">${t(d.contenu_legende ? "con.dp.legende.reprise" : "con.dp.legende.note")}</p></div>
          <p class="note fort" id="dp-quota">${t(quota)}</p><p class="note">${t("con.dp.notif")}</p>
          <div class="actions"><button class="bouton" type="submit" id="dp-ok">${t("con.dp.deposer")}</button></div></form>`
        : `<p class="texte2" id="dp-ferme">${t("con.dp.ferme", { s: ST[d.statut] || e(d.statut) })}</p>`}
        <p class="msg" id="msg" role="status"></p></section>`;
    const plans = async () => { const b = $("dp-plans-ok"); if (!b) return; b.disabled = true;
      try { const l = await D.adminPlansDepot(d.id), u = $("dp-liens");
        u.innerHTML = l.length ? l.map((x, i) => `<li><div><p class="fort">${t("con.dp.plan", { n: i + 1 })}${x.duree_s != null ? secDv(x.duree_s) : ""}</p><p class="note casse" translate="no">${e(x.nom || "")}</p></div>
          ${x.url ? `<a class="bouton second petit" href="${e(x.url)}" download="${e(x.fichier || "")}" rel="noopener">${t("con.dp.telecharger")}</a>` : `<span class="note">${t("con.dp.plans.demo")}</span>`}</li>`).join("") : `<li><p class="note">${t("con.dp.plans.aucun")}</p></li>`;
        msg(l.some(x => x.url) ? t("con.dp.plans.ok", { n: l.length, m: MM.LIEN_S / 60 }) : "");
      } catch (er) { msg(ph(er.message)); } finally { b.disabled = false; } };
    if ($("dp-plans-ok")) $("dp-plans-ok").onclick = plans;
    if (sous === "plans") plans();
    if (!$("dp-f")) return;
    if (sous === "main") { $("dp-main").scrollIntoView({ block: "start" }); $("dp-fichier").focus({ preventScroll: true }); }
    $("dp-f").onsubmit = async ev => {
      ev.preventDefault(); const f = $("dp-fichier").files[0]; if (!f) { msg(t("con.dp.choisir")); return; }
      const l = MM.legende($("dp-legende").value, d.contenu_legende); if (l.raison) { msg(MM.PHRASES[l.raison]); return; }
      $("dp-ok").disabled = true; msg(t("con.dp.controle"));
      try {
        const r = await D.adminEnvoyerMontageMain(d.id, f, { onProgress: (a, n) => msg(t("con.dp.envoi", { p: n ? Math.floor(a * 100 / n) : 0 })) });
        const x = await D.adminDeposerMontageMain(d.id, r.chemin, l.legende, r.infos);
        await depotClient(d.id); msg(t("con.dp.ok", { v: x.version }));
      } catch (er) { msg(ph(er.message)); if ($("dp-ok")) $("dp-ok").disabled = false; }
    };
  }
  // Accès vérifié (22/10/2026, admin_acces_reseau) : par réseau compris dans l'offre (et retenu), l'état réel et le bouton « Accès vérifié » (l'équipe a
  // accepté l'invitation : fiche Google, Meta Business Suite, TikTok) ou « Accès retiré » (le client a retiré l'accès). Sans réseau « connecté »,
  // la base ne programme rien et la file « Contenus à publier » reste vide.
  // v46 : « Accès vérifié » n'est ici que si l'étape de mise en route du réseau est faite (sinon le bouton est dans la mise en route : un seul par fait).
  const ligneAcces = c => `<div class="pile serre acces-ligne">${window.RENOM_RESEAUX_AUTORISES(c).map(r => { const k = (c.comptes || {})[r] || {}, on = k.etat === "connecte", ailleurs = !on && etapeOuverte(c, r);
    return `<div class="pile serre" data-acces-res="${e(r)}"><p class="note${on ? " fort" : ""}">${on ? (k.maj ? t("con.acces.etat.on", { res: NOM_RESEAU[r] || e(r), d: dh(k.maj) }) : t("con.acces.etat.connecte", { res: NOM_RESEAU[r] || e(r) })) : t("con.acces.etat.off", { res: NOM_RESEAU[r] || e(r) })}${ailleurs ? " " + t("con.acces.dans.mer") : ""}</p>
      ${ailleurs ? "" : `<button type="button" class="bouton ${on ? "second " : ""}petit" data-acces="${e(r)}" data-oui="${on ? 0 : 1}" data-cid="${e(c.id)}">${t(on ? "con.acces.retirer" : "con.acces.verifier")}</button>`}</div>`; }).join("")}</div>`;
  // Marque Metricool du commerce (22/10/2026, bloc « Marque Metricool par commerce » de schema.sql) : un blogId par commerce, jamais une marque commune.
  // Sans blogId, ses publications vont dans la file « À publier à la main ». Standard et Premium seulement (l'Essentiel ne publie que sur la fiche Google).
  const ligneMarque = c => !(OFFRES[c.offre_id] || {}).reseaux_sociaux ? "" : `<div class="pile serre marque-metricool"><div class="f etroit"><label for="mc-${e(c.id)}">${t("con.mc.lib")}</label>
      <input id="mc-${e(c.id)}" type="text" inputmode="numeric" maxlength="20" autocomplete="off" value="${e(c.metricool_blog_id || "")}" data-mc></div>
      <button type="button" class="bouton second petit" data-mc-enregistrer>${t("enregistrer")}</button>${c.metricool_blog_id ? "" : `<p class="note fort">${t("con.mc.manque")}</p>`}</div>`;
  // Options commandées (22/10/2026, bloc « Options commandées » de schema.sql) : Visibilité IA et Site du restaurant payés par leur lien Stripe,
  // enregistrés par le webhook (n8n). Une carte par commande à livrer (puis par second test de la Visibilité IA), en évidence passé l'échéance.
  // Livraison : délai de l'option après le paiement et la réception des éléments du client, la plus tardive des deux dates (CGV, article 3 bis) : tant
  // que la réception n'est pas notée, l'échéance affichée est « au plus tôt ».
  const jourParis = x => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(x));
  const nomOption = k => { const o = (window.RENOM_OPTIONS || {})[k] || {}; return (I.langue === "en" ? o.nom_en : I.langue === "nl" ? o.nom_nl : o.nom) || o.nom || k; };
  const etatOption = x => t(x.etape === "second_test" ? (x.en_retard ? "con.opt.st.retard" : "con.opt.st.prevu") : x.en_retard ? "con.opt.retard" : x.elements_recus_le ? "con.opt.prevue" : "con.opt.plus.tot", { d: I.dateLongue(x.echeance) });
  const carteOption = (x, cs) => { const i = e(x.id);
    return `<article class="carte${x.en_retard ? " attention" : ""}" data-opt="${e(x.id)}" data-opt-etape="${e(x.etape)}">
        <div class="carte-tete"><h2>${e(nomOption(x.option))}</h2><span class="etat${x.en_retard ? "" : " actif"}">${etatOption(x)}</span></div>
        <p class="fort">${x.commerce ? e(x.commerce) : t("con.opt.sans.commerce")}${x.test ? ` · ${t("con.opt.test")}` : ""}</p>
        ${x.email ? `<p class="note casse" translate="no">${e(x.email)}</p>` : ""}
        <p class="note">${t("con.opt.payee", { d: dh(x.paye_le) })} · ${x.etape === "second_test" ? t("con.opt.livree.le", { d: dh(x.livree_le) }) : x.elements_recus_le ? t("con.opt.elements.le", { d: I.dateLongue(jourParis(x.elements_recus_le)) }) : t("con.opt.elements.attente")}</p>
        ${x.etape === "livraison" && !x.commerce_id ? `<div class="f"><label for="opt-c-${i}">${t("con.opt.rattacher.lib")}</label><select id="opt-c-${i}" data-opt-commerce><option value="">${t("con.opt.choisir")}</option>${cs.map(c => `<option value="${e(c.id)}">${e(c.nom)}</option>`).join("")}</select></div>` : ""}
        ${x.etape === "livraison" && !x.elements_recus_le ? `<div class="f"><label for="opt-d-${i}">${t("con.opt.elements.lib")}</label><input id="opt-d-${i}" type="date" data-opt-date required max="${jourParis(Date.now())}"></div>` : ""}
        ${x.etape === "livraison" && x.option === "visibilite_ia" ? `<p class="note" data-opt-via>${t("con.opt.via.dossier")}${x.commerce_id ? ` <a href="#/client/${encodeURIComponent(x.commerce_id)}">${t("con.opt.via.ouvrir")}</a>` : ""}</p>` : ""}
        <div class="actions">${x.etape === "second_test" ? `<button type="button" class="bouton petit" data-opt-second>${t("con.opt.second")}</button>`
          : `${!x.commerce_id ? `<button type="button" class="bouton second petit" data-opt-rattacher>${t("con.opt.rattacher")}</button>` : ""}${!x.elements_recus_le ? `<button type="button" class="bouton petit" data-opt-elements>${t("con.opt.elements.bouton")}</button>` : ""}${x.commerce_id && x.option !== "visibilite_ia" && x.elements_recus_le ? `<button type="button" class="bouton petit" data-opt-livree>${t("con.opt.livree")}</button>` : ""}`}</div><p class="msg-local" data-opt-msg role="status" hidden></p></article>`; };

  // ---------------- Prospects (audit gratuit de la page de vente) : relances J+2, J+5, J+10 envoyées par le service du jour
  const ECHEANCES = [2, 5, 10], JOUR = 86400000;
  const jourCourt = I.jourMoisCourt;
  // Tournée du jour (bloc « Prospection quotidienne ») : statut noté par PJ (lien de l'email ou boutons ci-dessous) et prochaine action.
  // Rappels à J+2, J+5, J+10 après « rappeler », annoncés dans l'email de la tournée (jamais d'email au prospect).
  // La tournée ne part que les jours ouvrés : un rappel dû un samedi ou un dimanche arrive le lundi (jours fériés non comptés ici).
  const ouvre = ms => { let d = new Date(ms); while ([0, 6].includes(d.getDay())) d = new Date(d.getTime() + JOUR); return d.getTime(); };
  function etatTournee(p) {
    const r = p.resultat || "propose";
    if (r === "pas_interesse") return [t("con.p.pas.interesse"), t("con.p.opposition.det", { d: jourCourt(p.resultat_le || p.desinscrit_le) })];
    if (r === "pilote") return [t("con.p.pilote"), t("con.p.le", { d: jourCourt(p.resultat_le) })];
    if (r === "rdv") return [t("con.p.rdv"), t("con.p.le", { d: jourCourt(p.resultat_le || p.rdv_le) })];
    if (r === "rappeler") return p.relances >= 3 ? [t("con.p.rappels.finis"), t("con.p.rappels.finis.det")]
      : [t("con.p.rappeler"), t("con.p.rappel.det", { n: p.relances + 1, d: jourCourt(ouvre(new Date(p.resultat_le).getTime() + ECHEANCES[p.relances] * JOUR)) })];
    return [t("con.p.propose"), t("con.p.propose.det", { d: jourCourt(p.propose_le || p.audit_le), c: t("con.canal." + (p.canal || "visite")) })];
  }
  function etatProspect(p) {
    if (p.origine === "tournee") return etatTournee(p);
    if (p.desinscrit_le) return [t("con.p.arrete"), t("con.p.arrete.det", { d: jourCourt(p.desinscrit_le) })];
    if (p.rdv_le) return [t("con.p.rdv"), t("con.p.le", { d: jourCourt(p.rdv_le) })];
    if (p.repondu_le) return [t("con.p.repondu"), t("con.p.repondu.det", { d: jourCourt(p.repondu_le) })];
    if (!p.rapport_envoye_le) return [t("con.p.pas.envoye"), t("con.p.pas.envoye.det")];
    if (p.relances >= 3) return [t("con.p.finies"), t("con.p.finies.det")];
    return [t("con.p.en.relance"), t("con.p.relance.det", { n: p.relances, d: jourCourt(new Date(p.rapport_envoye_le).getTime() + ECHEANCES[p.relances] * JOUR) })];
  }
  async function prospects() {
    const l = await D.adminProspects(), C = k => t("con.col." + k);
    vue.innerHTML = `${entete(t("con.entree.prospects"), t("con.prospects.chapo"))}
      <p class="note"><a href="#/emails" id="voir-emails">${t("con.em.voir")}</a></p>
      <p class="msg" id="msg" role="status"></p>${l.length ? `<section class="carte tableau"><table class="tab"><thead><tr><th>${C("prospect")}</th><th>${C("audit")}</th><th>${C("suivi")}</th><th>${C("actions")}</th></tr></thead><tbody>${l.map(p => { const [et, det] = etatProspect(p);
        const fini = p.desinscrit_le || p.rdv_le, tournee = p.origine === "tournee";
        const qui = tournee ? `${t("con.p.tournee")}, ${e([p.code_postal, p.ville].filter(Boolean).join(" "))}, SIRET ${e(p.siret || "")}` : e(p.email);
        const actions = tournee ? (p.resultat === "pas_interesse" || p.resultat === "pilote" ? "" : ["rappeler", "rdv", "pilote"].filter(r => r !== p.resultat)
            .map(r => `<button type="button" class="bouton second petit" data-r="${r}">${t("con.r." + r)}</button>`).join("") + `<button type="button" class="lien" data-r="pas_interesse">${t("con.r.pas_interesse")}</button>`)
          : null;
        return `<tr data-id="${e(p.id)}"><td data-l="${C("prospect")}"><p class="fort">${tournee ? e(p.commerce || t("con.non.nomme")) : `<a href="#/prospect/${encodeURIComponent(p.id)}" data-fiche-prospect>${e(p.commerce || t("con.non.nomme"))}</a>`}</p><p class="note casse">${qui}</p>${p.note_pj ? `<p class="note">${e(p.note_pj)}</p>` : ""}</td><td data-l="${C("audit")}">${p.audit_le ? jourCourt(p.audit_le) : ""}</td>
          <td data-l="${C("suivi")}"><p class="fort">${et}</p><p class="note">${det}</p></td>
          <td data-l="${C("actions")}"><div class="pile serre"><a class="bouton second petit" href="#/nouveau/${encodeURIComponent(p.id)}" data-creer-client>${t("con.p.creer.client")}</a>${actions !== null ? actions : fini ? "" : `${!p.rapport_envoye_le ? `<button type="button" class="bouton second petit" data-p="rapport_envoye">${t("con.rapport.envoye")}</button>` : ""}<button type="button" class="bouton second petit" data-p="rdv">${t("con.rdv")}</button>${!p.repondu_le ? `<button type="button" class="bouton second petit" data-p="reponse">${t("con.a.repondu")}</button>` : ""}<button type="button" class="lien" data-p="arreter">${t("con.arreter")}</button>`}</div></td></tr>`; }).join("")}</tbody></table></section>`
      : `<section class="carte"><p class="texte2">${t("con.aucun.prospect")}</p></section>`}`;
    vue.querySelectorAll("[data-p]").forEach(b => b.onclick = async () => { try { await D.adminProspect(b.closest("tr").dataset.id, b.dataset.p); await prospects(); msg(t("enregistre")); } catch (er) { msg(ph(er.message)); } });
    vue.querySelectorAll("[data-r]").forEach(b => b.onclick = async () => { try { await D.adminResultatProspect(b.closest("tr").dataset.id, b.dataset.r); await prospects(); msg(t("enregistre")); } catch (er) { msg(ph(er.message)); } });
  }

  // ---------------- Emails envoyés (28/11/2026, constat : un restaurant de Koh Samui dit ne pas avoir reçu son audit, rapport noté envoyé, aucune
  // trace dans la console). Journal emails_envoyes (bloc SQL « Suivi des emails envoyés ») lu par emails_envoyes_console : date, type, destinataire
  // masqué (domaine seul), statut accepté par le serveur / réponse reçue / rebond / refusé à l'envoi. Fiche prospect : ses emails et « Renvoyer
  // l'audit » (admin_renvoyer_audit : la base range la demande, n8n relance le travail d'audit ; rien n'est envoyé depuis le navigateur).
  const STATUTS_EMAIL = ["accepte", "reponse", "rebond", "echec"];
  const typeEmail = k => { const x = t("con.em.type." + k); return x === "con.em.type." + k ? k : x; };
  const statutEmail = s => `<span class="etat-dos${s === "reponse" ? " etat-dos-fait" : s === "rebond" || s === "echec" ? " etat-dos-refus" : ""}" data-statut-email="${e(s)}">${t("con.em.st." + s)}</span>`;
  const CE = k => t("con.em.col." + k);
  const ligneEmail = (x, pour) => `<tr data-email="${e(x.id)}"><td data-l="${t("con.col.date")}">${dh(x.envoye_le)}</td><td data-l="${CE("type")}">${e(typeEmail(x.type))}</td>${pour ? `<td data-l="${CE("pour")}">${
      x.prospect_id ? `<a href="#/prospect/${encodeURIComponent(x.prospect_id)}">${e(x.prospect_commerce || t("con.non.nomme"))}</a>${x.prospect_ville ? `<p class="note">${e(x.prospect_ville)}</p>` : ""}`
      : x.commerce_id ? `<a href="#/client/${encodeURIComponent(x.commerce_id)}">${e(x.commerce_nom || t("con.non.nomme"))}</a>` : ""}</td>` : ""}
    <td data-l="${CE("destinataire")}"><span class="casse" translate="no">${e(x.destinataire)}</span></td><td data-l="${CE("statut")}">${statutEmail(x.statut)}${x.raison ? `<p class="note casse">${e(x.raison)}</p>` : ""}</td></tr>`;
  const tableEmails = (l, pour) => `<table class="tab"><thead><tr><th>${t("con.col.date")}</th><th>${CE("type")}</th>${pour ? `<th>${CE("pour")}</th>` : ""}<th>${CE("destinataire")}</th><th>${CE("statut")}</th></tr></thead><tbody>${l.map(x => ligneEmail(x, pour)).join("")}</tbody></table>`;
  const sansJournal = () => `${entete(t("con.em.titre"))}<section class="carte"><p class="texte2">${t("con.em.indisponible")}</p></section>`;
  let filtreEmails = { type: "", statut: "", jours: 90 };
  async function emails() {
    const r = await D.adminEmailsEnvoyes({ type: filtreEmails.type || null, statut: filtreEmails.statut || null, jours: filtreEmails.jours });
    if (!r) { vue.innerHTML = sansJournal(); return; }
    const tt = r.totaux || {}, types = (r.types || []).slice().sort((a, b) => typeEmail(a).localeCompare(typeEmail(b)));
    const sel = (a, b) => String(a) === String(b) ? " selected" : "";
    vue.innerHTML = `${entete(t("con.em.titre"), t("con.em.chapo.court"))}<p class="retour-liste"><a href="#/prospects">${t("con.em.retour")}</a></p>
      <section class="carte formulaire" id="filtres-emails"><div class="champs trois">
        <div class="f"><label for="em-type">${t("con.em.f.type")}</label><select id="em-type"><option value="">${t("con.em.f.tous")}</option>${types.map(k => `<option value="${e(k)}"${sel(k, filtreEmails.type)}>${e(typeEmail(k))}</option>`).join("")}</select></div>
        <div class="f"><label for="em-statut">${t("con.em.f.statut")}</label><select id="em-statut"><option value="">${t("con.em.f.tous")}</option>${STATUTS_EMAIL.map(k => `<option value="${k}"${sel(k, filtreEmails.statut)}>${t("con.em.st." + k)}</option>`).join("")}</select></div>
        <div class="f"><label for="em-jours">${t("con.em.f.periode")}</label><select id="em-jours">${[7, 30, 90, 400].map(n => `<option value="${n}"${sel(n, filtreEmails.jours)}>${t("con.em.f.jours", { n })}</option>`).join("")}</select></div>
      </div><p class="note" id="totaux-emails">${t("con.em.totaux", { a: tt.accepte || 0, r: tt.reponse || 0, b: tt.rebond || 0, x: tt.echec || 0 })}</p></section>
      <section class="carte tableau" id="liste-emails">${(r.emails || []).length ? tableEmails(r.emails, true) : `<p class="texte2">${t("con.em.aucun")}</p>`}</section><p class="note" id="explication-emails">${t("con.em.chapo")}</p>`;
    [["em-type", "type"], ["em-statut", "statut"], ["em-jours", "jours"]].forEach(([id, k]) => { $(id).onchange = ev => { filtreEmails[k] = k === "jours" ? Number(ev.target.value) : ev.target.value; emails(); }; });
  }
  async function prospect(id) {
    const [l, r] = await Promise.all([D.adminProspects(), D.adminEmailsEnvoyes({ prospect: id })]), p = (l || []).find(x => x.id === id);
    if (!p) { vue.innerHTML = `${entete(t("con.em.fiche.titre"))}<p class="retour-liste"><a href="#/prospects">${t("con.em.retour")}</a></p><section class="carte"><p class="texte2">${t("con.em.prospect.introuvable")}</p></section>`; return; }
    const [et, det] = etatProspect(p), renvoyable = p.origine !== "tournee" && !!p.email && !p.desinscrit_le;
    const renvois = r && (r.renvois || []).length ? `<p class="note" id="renvois">${t("con.em.renvois", { l: I.liste(r.renvois.map(x => dh(x.demande_le))) })}</p>` : "";
    vue.innerHTML = `${entete(e(p.commerce || t("con.non.nomme")), e([p.ville, t("con.em.fiche.titre")].filter(Boolean).join(" · ")))}<p class="retour-liste"><a href="#/prospects">${t("con.em.retour")}</a></p>
      <section class="carte" id="fiche-prospect"><p class="note casse" translate="no">${e(p.email || "")}</p>
        <p class="fort">${et}</p><p class="note">${det}</p>
        <p class="note">${p.audit_le ? t("con.em.fiche.audit", { d: dh(p.audit_le) }) : ""}${p.audit_le ? " · " : ""}${p.rapport_envoye_le ? t("con.em.fiche.rapport", { d: dh(p.rapport_envoye_le) }) : t("con.em.fiche.rapport.non")}</p>
        ${renvoyable ? `<div class="actions"><button type="button" class="bouton" id="renvoyer-audit">${t("con.em.renvoyer")}</button></div><p class="aide">${t("con.em.renvoyer.aide")}</p>`
          : p.desinscrit_le ? `<p class="note fort">${t("con.em.desinscrit")}</p>` : ""}
        ${renvois}<p class="msg" id="msg" role="status"></p></section>
      <section class="carte tableau" id="emails-prospect"><h2>${t("con.em.titre")}</h2>${!r ? `<p class="texte2">${t("con.em.indisponible")}</p>`
        : (r.emails || []).length ? tableEmails(r.emails, false) : `<p class="texte2">${t("con.em.aucun.prospect")}</p>`}</section><p class="note" id="explication-emails">${t("con.em.chapo")}</p>`;
    const b = $("renvoyer-audit");
    if (b) b.onclick = async () => { b.disabled = true;
      try { const x = await D.adminRenvoyerAudit(p.id); await prospect(id); msg(t("con.em.renvoi.ok") + (x && x.fiche_connue ? " (" + t("con.em.renvoi.fiche") + ")" : "")); }
      catch (er) { b.disabled = false; msg(ph(er.message)); } };
  }

  // ================= Cartes de la file « À faire » (25/10/2026). Chaque carte garde l'action directe qu'elle avait dans son ancien onglet
  // (Alertes, À publier, Avis et garanties, Dépôts vidéo, Commerces) ; les boutons appellent les mêmes fonctions de la base.
  // Alertes : le type et le texte viennent de la base. Les phrases connues sont traduites ; ce qui est cité (texte d'un avis ou d'un commentaire,
  // message d'erreur d'un workflow) reste tel qu'il a été écrit, marqué translate="no". Rend [partie traduite, partie citée].
  const texteAlerte = x => { const s = String(x || ""); if (I.langue === "fr") return [s, ""];
    const tr = ph(s); if (tr !== s) return [tr, ""];
    const i = s.indexOf(" : "), tete = i > 0 ? s.slice(0, i).split(", ") : [];
    if (tete.length && tete.every(r => ph(r) !== r)) return [tete.map(r => ph(r)).join(", ") + ": ", s.slice(i + 3)];
    return ["", s]; };
  const alerteHtml = x => {
    // Erreur de workflow : « <workflow>, nœud <nœud> : <message> » ; le nom du workflow, celui du nœud et le message restent tels quels.
    // Lot 3 (15/11/2026) : « nœud » (mot de n8n) devient « étape », en français aussi.
    const w = String(x || "").match(/^(.*), nœud (.*?) : ([\s\S]*)$/);
    if (w) return `<span translate="no">${e(w[1])}</span>, ${t("con.noeud")} « <span translate="no">${e(w[2])}</span> »${t("deux.points")}<span translate="no">${e(w[3])}</span>`;
    const [a, b] = texteAlerte(x); return e(a) + (b ? `<span translate="no">${e(b)}</span>` : ""); };
  // Alertes en tête (26/10/2026, audit du parcours, constat 4) : « Avis sensible » et « Erreur de workflow » ont une échéance (reçue + 24 h, garantie des
  // avis) et l'étiquette « En retard » une fois passée. Boutons : « Ouvrir l'avis » (la file des avis du client, dans sa fiche) ou « Ouvrir le
  // client », et « Traité » pour une alerte de l'exploitant (admin_alerte_vue : elle sort de la file). Un avis sensible n'a pas de « Traité » ici :
  // il ne sort qu'une fois la réponse publiée (sa carte de la file des avis, en tête elle aussi, porte « Traité : réponse publiée »).
  // Étapes du journal (refus, échec) : libellé et détail lisibles, comme dans le journal.
  const ALERTES_PRIO = ["AVIS_SENSIBLE", "ERREUR_WORKFLOW"];
  const echeanceAlerte = a => ALERTES_PRIO.includes(a.code) ? Date.parse(a.date) + GD.avis_traite_heures * 3600000 : null;
  const carteAlerte = a => { const ech = echeanceAlerte(a), retard = ech != null && Date.now() > ech;
    const ouvrir = a.avis_id && a.commerce_id ? `<a class="bouton second petit" href="#/client/${encodeURIComponent(a.commerce_id)}/avis" data-ouvrir-avis>${t("con.al.ouvrir.avis")}</a>`
      : a.commerce_id ? `<a class="bouton second petit" href="#/client/${encodeURIComponent(a.commerce_id)}" data-ouvrir-client>${t("con.al.ouvrir.client")}</a>` : "";
    const traite = a.id != null && D.adminAlerteVue ? `<button type="button" class="bouton petit" data-alerte-vue>${t("con.al.traite")}</button>` : "";
    // Lot 1 (15/11/2026) : fermer une erreur de workflow demande une note courte (ce qui a été fait) et une confirmation (admin_alerte_vue, p_note).
    const noteErreur = a.code === "ERREUR_WORKFLOW" && traite ? `<div class="f"><label for="al-note-${e(a.id)}">${t("con.al.note.lib")}</label><input id="al-note-${e(a.id)}" type="text" maxlength="500" data-alerte-note></div>` : "";
    // v49 (13/11/2026, vu en prod : la fiche « Gild-Tech » du gérant reçue sur team@) : fiche Google sans client, « Ignorer cette fiche » (admin_ignorer_fiche_google).
    const ignorer = a.code === "FICHE_A_RELIER" && !a.commerce_id && a.id != null && D.adminIgnorerFicheGoogle ? `<button type="button" class="bouton second petit" data-fiche-ignorer>${t("con.al.fiche.ignorer")}</button>` : "";
    const titreFiche = a.code === "FICHE_A_RELIER" && !a.commerce_id && (a.detail_alerte || {}).titre ? `<p class="fort" data-fiche-titre>${t("con.al.fiche.titre", { x: e(a.detail_alerte.titre) })}</p>` : "";
    return `<article class="carte${retard ? " attention" : ""}" data-alerte="${e(a.id ?? "")}" data-code="${e(a.code || "")}"><div class="carte-tete"><h2>${e(a.journal ? libelleEtape(a.code) : ph(a.type))}</h2>${ech != null ? `<span class="etat${retard ? " retard" : " actif"}">${t(retard ? "con.al.retard" : "con.al.avant", { d: dh(ech) })}</span>` : `<span class="note">${dh(a.date)}</span>`}</div>
      ${a.commerce ? `<p class="fort">${e(a.commerce)}</p>` : ""}<p class="texte2 casse">${a.journal ? e(detailJournal(a.detail, { cree_le: a.date })) : alerteHtml(a.texte)}</p>${ech != null ? `<p class="note">${t("con.file.recu", { d: dh(a.date) })}</p>` : ""}
      ${titreFiche}${a.avis_id ? `<p class="note">${t("con.al.publiee.seulement")}</p>` : ""}${noteErreur}${ouvrir || traite || ignorer ? `<div class="actions">${ouvrir}${traite}${ignorer}</div>` : ""}</article>`; };
  // File « à publier à la main » : réponses aux commentaires validées par le commerçant, tant que l'accès de Meta n'est pas accordé (ou si l'API a
  // refusé). Texte prêt à copier, lien vers la publication ; « Publiée » une fois la réponse collée sous le commentaire, sous le compte du commerce.
  const RESEAUX_CM = { instagram: "Instagram", facebook: "Facebook" };
  // Mode de secours des avis (20/10/2026) : « À publier sur Google ». Tant que l'accès à l'API Google Business Profile n'est pas ouvert (variable n8n
  // RENOM_GBP_API), une réponse prête arrive ici au lieu d'échouer. L'équipe colle la réponse sous l'avis, puis « Marquer comme publiée » : la base note
  // l'heure (publication, et garantie des 24 h d'une réponse automatique). Après SECOURS_ALERTE_HEURES (4 h), la carte est en évidence.
  const etoilesAvis = n => n == null ? t("note.effacee") : t("con.etoiles", { n });
  const carteAvisGoogle = x => `<article class="carte${x.en_retard || x.attente_longue ? " attention" : ""}" data-avis-pub="${e(x.id)}"><div class="carte-tete"><h2>${e(x.commerce || "")}</h2>
          <span class="etat${x.en_retard ? "" : " actif"}">${x.echeance ? t(x.en_retard ? "con.file.retard" : "con.file.avant", { d: dh(x.echeance) }) : t("con.gbp.tenue")}</span></div>
          <p class="note">${t("con.gbp.titre")}</p>
          <p class="fort">${etoilesAvis(x.note)} · ${t(x.decision === "publication_automatique" ? "con.gbp.auto" : "con.gbp.validee")}</p>
          ${x.texte ? `<p class="texte2 casse" translate="no">${e(x.texte)}</p>` : `<p class="note">${t("con.gbp.texte.efface")}</p>`}
          <p class="note">${x.auteur ? `<span translate="no">${e(x.auteur)}</span> · ` : ""}${t("con.file.recu", { d: dh(x.recu_le) })} · ${t("con.gbp.depuis", { d: dh(x.a_publier_le) })}</p>
          ${x.attente_longue ? `<p class="note fort">${t("con.gbp.attente", { h: window.RENOM_SECOURS.ALERTE_HEURES })}</p>` : ""}
          <div class="f"><label for="gbp-${e(x.id)}">${t("con.rep.coller")}</label><textarea id="gbp-${e(x.id)}" readonly data-rep-gbp translate="no">${e(x.reponse || "")}</textarea></div>
          <div class="actions"><button type="button" class="bouton second petit" data-copier-gbp>${t("con.copier")}</button>${x.lien ? `<a class="bouton second petit" href="${e(x.lien)}" target="_blank" rel="noopener" data-ouvrir-gbp>${t("con.gbp.ouvrir")}</a>` : ""}<button type="button" class="bouton petit" data-publie-gbp>${t("con.gbp.marquer")}</button></div>
          ${x.lien ? "" : `<p class="note">${t("con.gbp.sans.lien")}</p>`}</article>`;
  // Publication à la main, sans Metricool (22/10/2026) : tant que RENOM_METRICOOL_ACTIF (n8n) ne vaut pas « oui », chaque contenu programmé arrive ici,
  // une carte par réseau (admin_publications_a_publier). Télécharger le média (lien signé au clic), copier la légende, publier depuis le compte du
  // commerce, puis « Marquer comme publiée » : la base note l'heure du clic et le journal (interne). En évidence 2 heures après l'heure prévue.
  const PM_ANNULER_MS = 6000;   // lot 8 : délai pendant lequel « Marquée publiée » s'annule, avant l'appel à la base
  const NOM_RESEAU = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", google: t("res.google") };
  const cartePublication = (x, i) => `<article class="carte${x.en_retard ? " attention" : ""}" data-pm="${e(x.id)}" data-pm-res="${e(x.reseau)}" data-pm-i="${i}">
          <div class="carte-tete"><h2>${e(x.commerce || "")}</h2><span class="etat${x.en_retard ? "" : " actif"}">${t(x.en_retard ? "con.pm.retard" : "con.pm.prevue", { d: dh(x.prevu_le) })}</span></div>
          <p class="note">${t("con.pm.titre")}</p>
          <p class="fort">${NOM_RESEAU[x.reseau] || e(x.reseau)} · ${t("con.pm.format." + (x.type === "video" ? "video" : x.format === "story" ? "story" : "publication"))}</p>
          ${x.ia ? `<p class="etiquette-ia" data-ia>${t("con.pm.ia")}</p>` : ""}
          ${(x.deja || []).length ? `<p class="note">${t("con.pm.deja", { res: x.deja.map(r => NOM_RESEAU[r] || e(r)).join(", ") })}</p>` : ""}
          ${x.son ? `<p class="note fort">${t("con.pm.son", { a: e(x.son.ambiance || "naturel") })}</p>` : ""}
          <div class="f"><label for="pm-${i}">${t("con.pm.legende", { res: NOM_RESEAU[x.reseau] || e(x.reseau) })}</label><textarea id="pm-${i}" readonly data-pm-legende translate="no" rows="${Math.min(12, Math.max(3, Math.ceil(String(x.legende || "").length / 34) + 1))}">${e(x.legende || "")}</textarea></div>
          ${(x.chemins || []).length > 1 ? `<p class="note fort" data-pm-carrousel>${t("con.pm.carrousel", { n: x.chemins.length })}</p>` : ""}
          <div class="actions"><button type="button" class="bouton second petit" data-pm-media>${(x.chemins || []).length > 1 ? t("con.pm.visuels", { n: x.chemins.length }) : t(x.type === "video" ? "con.pm.video" : "con.pm.visuel")}</button><button type="button" class="bouton second petit" data-pm-copier>${t("con.pm.copier")}</button><button type="button" class="bouton petit" data-pm-publiee>${t("con.pm.marquer")}</button></div></article>`;
  // Lot 7 (16/11/2026, revue DA : 3 lignes « À publier » pour UNE publication sur 3 réseaux) : une seule tâche par publication, qui liste ses réseaux ;
  // dedans, un bloc par réseau (son média, sa légende, son « Marquer comme publiée »), car chaque réseau se publie et se note à part.
  const carteGroupePub = l => { const x = l[0][0], retard = l.some(([y]) => y.en_retard), prevu = l.map(([y]) => y.prevu_le).sort()[0];
    return `<article class="carte${retard ? " attention" : ""}" data-pm-groupe="${e(x.id)}">
          <div class="carte-tete"><h2>${e(x.commerce || "")}</h2><span class="etat${retard ? "" : " actif"}">${t(retard ? "con.pm.retard" : "con.pm.prevue", { d: dh(prevu) })}</span></div>
          <p class="note">${t("con.pm.titre")}</p>
          <p class="fort" data-pm-reseaux>${l.map(([y]) => NOM_RESEAU[y.reseau] || e(y.reseau)).join(", ")} · ${t("con.pm.format." + (x.type === "video" ? "video" : x.format === "story" ? "story" : "publication"))}</p>
          ${x.ia ? `<p class="etiquette-ia" data-ia>${t("con.pm.ia")}</p>` : ""}
          ${(x.deja || []).length ? `<p class="note">${t("con.pm.deja", { res: x.deja.map(r => NOM_RESEAU[r] || e(r)).join(", ") })}</p>` : ""}
          ${l.map(([y, i]) => `<div class="pm-reseau" data-pm="${e(y.id)}" data-pm-res="${e(y.reseau)}" data-pm-i="${i}">
            <h3>${NOM_RESEAU[y.reseau] || e(y.reseau)}</h3>
            ${y.son ? `<p class="note fort">${t("con.pm.son", { a: e(y.son.ambiance || "naturel") })}</p>` : ""}
            <div class="f"><label for="pm-${i}">${t("con.pm.legende", { res: NOM_RESEAU[y.reseau] || e(y.reseau) })}</label><textarea id="pm-${i}" readonly data-pm-legende translate="no" rows="${Math.min(12, Math.max(3, Math.ceil(String(y.legende || "").length / 34) + 1))}">${e(y.legende || "")}</textarea></div>
            ${(y.chemins || []).length > 1 ? `<p class="note fort" data-pm-carrousel>${t("con.pm.carrousel", { n: y.chemins.length })}</p>` : ""}
            <div class="actions"><button type="button" class="bouton second petit" data-pm-media>${(y.chemins || []).length > 1 ? t("con.pm.visuels", { n: y.chemins.length }) : t(y.type === "video" ? "con.pm.video" : "con.pm.visuel")}</button><button type="button" class="bouton second petit" data-pm-copier>${t("con.pm.copier")}</button><button type="button" class="bouton petit" data-pm-publiee>${t("con.pm.marquer.sur", { res: NOM_RESEAU[y.reseau] || e(y.reseau) })}</button></div></div>`).join("")}</article>`; };
  const carteCommentaireAPublier = x => `<article class="carte" data-id="${e(x.id)}" data-cm-pub><div class="carte-tete"><h2>${e(x.commerce || "")}</h2><span class="note">${t("con.validee.le", { res: RESEAUX_CM[x.reseau] || e(x.reseau), d: dh(x.decide_le || x.cree_le) })}</span></div>
          <p class="note">${t("con.cm.titre")}</p>
          ${x.texte ? `<p class="note">${t("con.commentaire.de", { de: x.auteur ? t("con.de", { a: e(x.auteur) }) : "", x: `<span translate="no">${e(x.texte)}</span>` })}</p>` : `<p class="note">${t("con.texte.efface")}</p>`}
          <div class="f"><label for="rep-${e(x.id)}">${t("con.rep.coller")}</label><textarea id="rep-${e(x.id)}" readonly data-rep translate="no">${e(x.reponse_proposee || "")}</textarea></div>
          ${x.erreur ? `<p class="note">${e(ph(x.erreur))}</p>` : ""}
          <div class="actions"><button type="button" class="bouton second petit" data-copier>${t("con.copier")}</button>${x.lien ? `<a class="bouton second petit" href="${e(x.lien)}" target="_blank" rel="noopener">${t("con.ouvrir.sur", { res: RESEAUX_CM[x.reseau] || t("con.le.reseau") })}</a>` : ""}<button type="button" class="bouton petit" data-publie>${t("con.publiee")}</button></div></article>`;
  // Son de plateforme des vidéos programmées : l'API Metricool ne documente aucun champ pour le poser (moteur/metricool_api.py) ; l'équipe l'ajoute dans
  // l'interface web de Metricool avant l'heure de publication, puis le marque ici (fonction SQL admin_musique_posee).
  const RS_SON = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook" }, nomsSon = l => l.map(r => RS_SON[r] || e(r)).join(", ");
  const carteSon = x => { const m = x.musique_a_poser || {}; return `<article class="carte" data-pub="${e(x.id)}"><div class="carte-tete"><h2>${e(x.commerce || "")}</h2><span class="note">${t("con.son.prevue", { d: dh(x.prevu_le) })}</span></div>
          <p class="note">${t("con.son.titre")}</p>
          <p class="fort">${t("con.son.reseaux", { res: nomsSon(m.reseaux || []) })}</p>
          <p class="note">${m.volume_video == null || m.volume_musique == null ? t("con.son.ambiance.seule", { a: e(m.ambiance || "naturel") }) : t("con.son.ambiance", { a: e(m.ambiance || "naturel"), v: m.volume_video, m: m.volume_musique })}</p>
          ${(m.sans_bibliotheque || []).length ? `<p class="note">${t("con.son.sans", { res: nomsSon(m.sans_bibliotheque) })}</p>` : ""}
          <div class="actions"><button type="button" class="bouton petit" data-son-pose>${t("con.son.pose")}</button></div></article>`; };
  // Avis et garanties (trois offres, 16/10/2026 ; bloc « Trois offres » de schema.sql).
  // 1. File des avis de BoostImpact : Standard et Premium (22/10/2026), avis 1 à 3 étoiles et avis sensibles traités et publiés par l'équipe
  //    (« Réponse publiée », commerçant prévenu) ; Essentiel, avis sensibles : la réponse est PROPOSÉE au commerçant (admin_avis_proposer),
  //    publiée seulement avec son accord (admin_avis_publie, accord coché). Tant que l'accès à l'API Google n'est pas ouvert, la réponse est publiée à
  //    la main sur la fiche, puis notée ici.
  // 2. Commentaires des commerces Premium (gestion par l'équipe). 3. Garantie des délais : départ (Essentiel : accès seul, depuis le 26/10/2026 ;
  //    Croissance et Premium : accès et premières photos), fiche sous 7 jours,
  //    premier contenu sous 72 h, avis sous 24 h ; manquements → mois offert, appliqué À LA MAIN dans Stripe puis noté ici (ordres/BRANCHEMENT.md).
  // 4. Réseaux retenus et mode délégation. 5. Objectif INTERNE des pilotes (ancienne garantie « 10 avis ») : jamais montré au commerçant.
  // 3 à 5 sont dans la fiche de chaque client ; les délais en retard ou proches et les mois offerts à appliquer sont aussi dans « À faire ».
  const ETAT_OBJ = I.carte("con.obj.etat", ["en_cours", "atteinte", "non_atteint", "condition_manquante"]);
  const ETAT_DELAI = I.carte("delai.etat", ["non_demarre", "en_cours", "tenu", "manque"]);
  const ENGAGEMENT = I.carte("con.engagement", ["fiche_7j", "premier_contenu_72h", "avis_24h"]);
  const RESEAUX_RET = ["instagram", "facebook", "tiktok"], NOM_RES = I.carte("res", ["facebook", "instagram", "google", "tiktok"]);
  const etoiles = n => t("con.etoiles", { n }), COND_O = window.RENOM_CONDITIONS.objectif_interne_pilotes, GD = window.RENOM_CONDITIONS.garantie_delais;
  const jourDe = v => v ? String(v).slice(0, 10) : "";
  // Avis sensible (26/10/2026) : en tête de « À faire » (alertes), « En retard » passé reçu + 24 h tant que la réponse n'est pas PUBLIÉE (une réponse
  // proposée au commerçant ne suffit pas) ; « Traité : réponse publiée » ; « Ouvrir l'avis » (fiche du client) et « Voir sur Google » (lien de
  // l'avis ou de la fiche, si connu). Mode équipe : l'avis reste dans la file jusqu'à la publication, même s'il a été « traité » plus tôt.
  // Version du commerçant reçue (01/11/2026) : échéance suspendue, « Version reçue, à reprendre », jamais en retard.
  // « Appelez-moi avant de publier » (15/11/2026, CGV art. 9 et 10) : pendant la retenue, jamais en retard (« En attente de l'appel ») ; après l'appel,
  // l'échéance rendue par la base est « appel + 24 h » (echeance_avis).
  const retardAvis = a => a.retenue_le || a.suspendue ? false : a.sensible || a.mode === "equipe" ? a.echeance != null && Date.now() > Date.parse(a.echeance) : !!a.en_retard;
  // « Appelez-moi avant de publier » (01/11/2026, retenir_reponse_avis) : avis en tête, « Le commerçant attend votre appel », publication grisée avec la raison
  // (la base la refuse aussi : admin_avis_publie) ; « Appel fait » (admin_liberer_avis) lève la retenue. Aucune publication automatique de ces avis.
  // Lot 10 (doctrine « zéro appel », 17/11/2026) : plus de numéro « tel: » ni de jour de rappel (retenue_telephone et retenue_jour sont vides depuis le lot 8).
  const retenueAvis = a => !a.retenue_le ? "" : `<div class="encart" data-retenue role="alert"><p class="fort">${t("con.file.retenue", { d: dh(a.retenue_le) })}</p></div>`;
  // Appel promis (lot 5 B, 15/11/2026, revue exploitant) : un avis retenu est dû au commerçant le jour du rappel qu'il a choisi, avant 18 h (17 h pour
  // « 15-17 »), heure de Paris (RENOM_ECHEANCE_APPEL, donnees.js). Tâche à part de la garantie des 24 h, qui reste suspendue : « Appel en retard »
  // passé l'heure, jamais un manquement ni un mois offert. Un avis déjà en retard AVANT la retenue (échéance gardée par echeance_avis) reste « En retard ».
  // Lot 8 (décision du fondateur du 16/11/2026) : plus d'appel promis ; un avis retenu attend le MESSAGE du commerçant, sans heure promise.
  const echAppel = () => null;
  const appelEnRetard = a => (x => x != null && Date.now() > x)(echAppel(a));
  const garantieDejaPassee = a => !!a.retenue_le && a.echeance != null && Date.now() > Date.parse(a.echeance);
  const retardRetenue = a => !!a.retenue_le && (appelEnRetard(a) || garantieDejaPassee(a));
  const etatRetenue = a => { const x = echAppel(a), d = x == null ? "" : I.heure(x) + (jourParis(x) === jourParis(Date.now()) ? "" : " " + I.jourEtDate(new Date(x)).toLowerCase());
    return appelEnRetard(a) ? t("con.file.appel.retard", { d }) : garantieDejaPassee(a) ? t(x == null ? "con.file.appel.garantie" : "con.file.appel.garantie.avant", { d }) : x == null ? t("con.file.attente.appel") : t("con.file.appel.avant", { d }); };
  // Lot 6 B (revue exploitant : 3 lignes repliées « Avis sensible » identiques) : le titre dit les étoiles et le prénom de l'auteur (initiale du nom,
  // comme Google). Retenue : « publie sous 24 h » était faux (rien n'est publié avant l'appel). Réponse encore vide : « Réponse à écrire ».
  const auteurCourt = n => { const m = String(n || "").trim().split(/\s+/).filter(Boolean); if (!m.length || /^(un )?utilisateur google$|^(a )?google user$/i.test(String(n).trim())) return "";
    const i = m[1] && (m[1].match(/[A-Za-zÀ-ÿ]/) || [""])[0]; return m[0] + (i ? " " + i.toUpperCase() + "." : ""); };
  const titreSensible = a => [t("con.al.avis.sensible"), a.note ? etoiles(a.note) : "", auteurCourt(a.auteur)].filter(Boolean).join(" · ");
  // Lot 11 (17/11/2026) : où en est la publication automatique (admin_file_avis, publication_auto) ; brouillon de Claude d'un avis sensible.
  // Revue du 17/11/2026 : référence courte de l'avis (celle des alertes WhatsApp) ; FAUX bloque tout jusqu'à « Débloquer » (équipe seule, journalisé) ;
  // réponse corrigée en attente qu'une alerte précédente finisse de partir.
  const etatAuto = a => { const p = a.publication_auto || {}, l = [];
    if (p.ref) l.push(`<p class="note" data-ref-avis>${t("con.file.ref", { r: `<span class="casse" translate="no">${e(p.ref)}</span>` })}</p>`);
    if (p.faux_signale_le) { l.push(`<p class="note fort" data-faux>${t("con.file.faux", { d: dh(p.faux_signale_le) })}</p>${D.adminDebloquerFaux ? `<p><button type="button" class="bouton second petit" data-avis-debloquer>${t("con.file.debloquer")}</button></p>` : ""}`); return l.join(""); }
    // Contre-revue du 17/11/2026 : dans le doute, on ne publie pas ; avis débloqué : nouvelle réponse à envoyer.
    if (p.a_renvoyer) l.push(`<p class="note fort" data-a-renvoyer>${t("con.file.a.renvoyer")}</p>`);
    if (p.suspendue) l.push(`<p class="note fort" data-suspendue>${t("con.file.suspendue", { d: dh(p.suspendu_le) })}</p>`);
    // Contre-revue n°2 : sur un avis suspendu ou en attente, l'équipe applique la réponse du commerçant en son nom (journalisé).
    // Contre-revue n°3 : « Appliquer OK » publie le texte EXACT que le commerçant a reçu (affiché) ; jamais reçu : bouton désactivé (la base refuse aussi).
    if ((p.suspendue || a.retenue_le) && !p.faux_signale_le && D.adminAppliquerReponse) l.push(`${p.ok_possible && p.reponse_recue
      ? `<p class="note" data-texte-ok>${t("con.file.appliquer.texte")}</p><p class="texte2 casse" translate="no" data-texte-recu>${e(p.reponse_recue)}</p>`
      : `<p class="note" data-texte-ok>${t("con.file.appliquer.jamais.recu")}</p>`}<div class="actions" data-appliquer>${["ok", "attends", "faux"].map(c =>
      `<button type="button" class="bouton second petit" data-appliquer-choix="${c}"${c === "ok" && !(p.ok_possible && p.reponse_recue) ? " disabled" : ""}>${t("con.file.appliquer." + c)}</button>`).join("")}</div>`);
    if (p.renvoi_attendu_le) l.push(`<p class="note" data-renvoi>${t("con.file.renvoi", { d: dh(p.renvoi_attendu_le) })}</p>`);
    if (a.sensible && !a.propose_le && String(a.reponse_proposee || "").trim()) l.push(`<p class="note fort" data-brouillon-claude>${t("con.file.brouillon")}</p>`);
    if (p.correction_redigee_le) l.push(`<p class="note" data-reecrite>${t("con.file.reecrite", { d: dh(p.correction_redigee_le) })}</p>`);
    if (p.api === false && !a.sensible) l.push(`<p class="note" data-auto-main>${t("con.file.auto.main")}</p>`);
    else if (p.demandee_le && !a.retenue_le) l.push(`<p class="note fort" data-auto-encours>${t("con.file.auto.encours", { d: dh(p.demandee_le) })}</p>`);
    else if (p.prevue_le) l.push(`<p class="note fort" data-auto-prevue>${t("con.file.auto.prevue", { d: dh(p.prevue_le) })}</p>`);
    return l.join(""); };
  const carteAvisFile = (a, o = {}) => { const r = a.retenue_le ? retardRetenue(a) : retardAvis(a), sens = !!a.sensible, vide = !String(a.reponse_proposee || "").trim();
    // Version restée 48 h sans reprise (01/11/2026, tour 6 Premium) : « En retard », relance (admin_file_avis : relance_version).
    const etat = a.retenue_le ? etatRetenue(a) : a.relance_version ? t("con.file.version.relance", { d: dh(a.version_client_le) }) : a.suspendue ? t("con.file.version.reprendre") : sens ? t(r ? "con.al.retard" : "con.file.avant", { d: dh(a.echeance) }) : a.traite_le && a.mode !== "equipe" ? t("con.file.traite", { d: dh(a.traite_le) }) : t(r ? "con.file.retard" : "con.file.avant", { d: dh(a.echeance) });
    const ouvrir = !o.surClient && a.commerce_id ? `<a class="bouton second petit" href="#/client/${encodeURIComponent(a.commerce_id)}/avis" data-ouvrir-avis>${t("con.al.ouvrir.avis")}</a>` : "";
    const google = a.lien ? `<a class="bouton second petit" href="${e(a.lien)}" target="_blank" rel="noopener" data-avis-google>${t("con.al.google")}</a>` : "";
    return `<article class="carte${r ? " attention" : ""}" data-avis="${e(a.id)}" data-mode="${e(a.mode)}"${sens ? " data-sensible" : ""}><div class="carte-tete"><h2>${sens ? e(titreSensible(a)) : e(a.commerce || "")}</h2><span class="etat${r ? (sens ? " retard" : "") : " actif"}">${etat}</span></div>
          ${retenueAvis(a)}${!a.retenue_le && a.liberee_le && a.echeance ? `<p class="note fort" data-liberee>${t("con.file.liberee.le", { d: dh(a.liberee_le), e: dh(a.echeance) })}</p>` : ""}${sens ? `<p class="fort">${e(a.commerce || "")}</p>` : ""}<p class="note">${t("con.file.titre")}</p>
          <p class="fort">${etoiles(a.note)} · ${e(I.offre(a.offre || ""))}${a.sensible ? " · " + t("con.file.sensible", { r: e((a.raisons || []).join(", ")) }) : " · " + t("con.file.equipe")}</p>
          ${a.texte ? `<p class="texte2 casse" translate="no">${e(a.texte)}</p>` : `<p class="note">${t("con.texte.efface")}</p>`}<p class="note">${t("con.file.recu", { d: dh(a.recu_le) })}</p>${etatAuto(a)}
          <div class="f"><label for="rep-av-${e(a.id)}">${t(a.mode === "equipe" ? (vide ? "con.file.reponse.ecrire" : "con.file.reponse") : "con.file.reponse.proposer")}</label><textarea id="rep-av-${e(a.id)}" data-rep-avis maxlength="2000" translate="no">${e(a.reponse_proposee || "")}</textarea></div>
          ${a.mode === "equipe" ? `<p class="note">${t(a.retenue_le ? "con.file.mode.retenue" : "con.file.mode.equipe")}</p><label class="option"><input type="checkbox" data-accord><span>${t("con.file.ok.whatsapp")}</span></label>${a.retenue_le || !D.adminRetenirAvis ? "" : `<p><button type="button" class="lien" data-avis-retenir>${t("con.file.retenir")}</button></p>`}` : `<p class="note">${t("con.file.mode.proposer", { email: a.email_client ? `<span class="casse">${e(a.email_client)}</span>` : t("con.file.sans.email") })}</p>
          ${a.version_client ? `<div class="encart" data-version-client><p class="fort">${t("con.file.version", { d: dh(a.version_client_le) })}</p><p class="texte2 casse" translate="no">${e(a.version_client)}</p></div>` : ""}
          ${a.propose_le ? `<p class="note">${t("con.file.proposee", { d: dh(a.propose_le) })}</p>` : ""}${a.accord_espace ? `<p class="fort" data-accord-espace>${t("con.file.accord.espace", { d: dh(a.decision_client_le) })}</p>` : a.decision_client === "en_parler" ? `<p class="fort">${t("con.file.en.parler", { d: dh(a.decision_client_le) })}</p>` : ""}<label class="option"><input type="checkbox" data-accord${a.accord_espace ? " checked" : ""}><span>${t("con.file.accord")}</span></label>`}
          ${ouvrir || google ? `<div class="actions">${ouvrir}${google}</div>` : ""}
          <div class="actions"><button type="button" class="bouton second petit" data-copier-avis${vide ? " disabled" : ""}>${t("con.copier")}</button>${a.mode === "equipe" ? (a.retenue_le ? "" : `<button type="button" class="bouton second petit" data-avis-envoyer>${t("con.file.envoyer")}</button>`) : `<button type="button" class="bouton second petit" data-avis-proposer>${t("con.file.proposer")}</button>`}${a.retenue_le ? `<button type="button" class="bouton petit" data-avis-liberer>${t("con.file.liberer")}</button>` : ""}<button type="button" class="bouton petit${a.retenue_le ? " second" : ""}" data-avis-publie${a.retenue_le ? ` disabled aria-describedby="retenue-raison-${e(a.id)}"` : ""}>${t(sens ? "con.file.traite.publiee" : "con.file.publiee")}</button></div>
          ${a.retenue_le ? `<p class="note" id="retenue-raison-${e(a.id)}" data-retenue-raison>${t("con.file.retenue.raison")}</p>` : ""}</article>`; };
  const carteCommentaireEquipe = x => `<article class="carte" data-cm="${e(x.id)}"><div class="carte-tete"><h2>${e(x.commerce || "")}</h2><span class="note">${NOM_RES[x.reseau] || e(x.reseau)}</span></div>
          <p class="note">${t("con.cm.equipe.titre")}</p>
          <p class="texte2 casse" translate="no">${e(x.texte || "")}</p><p class="note">${x.auteur ? e(x.auteur) + " · " : ""}${dh(x.recu_le)}</p>
          <div class="f"><label for="cm-eq-${e(x.id)}">${t("con.cm.equipe.reponse")}</label><textarea id="cm-eq-${e(x.id)}" data-cm-texte maxlength="1000" translate="no">${e(x.reponse_proposee || "")}</textarea></div>
          <div class="actions"><button type="button" class="bouton petit" data-cm-d="valide">${t("con.cm.equipe.valider")}</button><button type="button" class="bouton second petit" data-cm-d="ignore">${t("con.cm.equipe.ignorer")}</button></div></article>`;
  // Cohérence des informations (22/10/2026, CGV article 10) : à vérifier avant de noter « Fiche optimisée le » (la base le refuse sinon) ; écarts relevés,
  // un par ligne, et message au client dans SA langue (commerces.langue), prêt à copier et à envoyer depuis team@.
  const coherenceEtat = f => { const c = (f || {}).coherence || {}; return c.verifiee_le ? `<p class="note">${t("con.coh.faite", { d: I.date(jourDe(c.verifiee_le)) })}${c.ecarts ? " · " + t("con.coh.ecarts.n", { n: c.ecarts.split("\n").filter(x => x.trim()).length }) : " · " + t("con.coh.aucun.ecart")}</p>`
    : (f || {}).fait_le ? "" : `<p class="note fort">${t("con.coh.a.faire")}</p>`; };
  const messageCoherence = (g, ecarts) => { const lg = ["fr", "en", "nl"].includes(g.langue) ? g.langue : "fr", l = String(ecarts || "").split("\n").map(x => x.trim()).filter(Boolean);
    return t("con.coh.objet", { commerce: g.commerce || "" }, lg) + "\n\n" + t("con.coh.message", { commerce: g.commerce || "", ecarts: l.length ? l.map(x => "- " + x).join("\n") : "- …" }, lg); };
  const delai = d => !d ? `<p class="note">${t("con.delais.sans.objet")}</p>` : `<p><span class="etat${d.etat === "tenu" ? " actif" : ""}">${ETAT_DELAI[d.etat] || e(d.etat)}</span></p>${d.echeance ? `<p class="note">${t(d.fait_le ? "con.delais.fait" : "con.delais.avant", { d: dh(d.fait_le || d.echeance) })}</p>` : ""}`;
  // Saisie des dates d'un commerce (accès remis, photos reçues, cohérence, écarts, fiche optimisée) : la même dans « À faire » et dans la fiche du client.
  // « Accès remis le » en date ET heure (26/10/2026) : posé à la minute par « Google vérifié », il démarre la garantie ; envoyé en heure exacte (ISO).
  const dateHeureLocale = v => { if (!v) return ""; const d = new Date(v); if (isNaN(d)) return ""; const z = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
  const valeurDate = i => !i.value ? null : i.type === "datetime-local" && !isNaN(new Date(i.value)) ? new Date(i.value).toISOString() : i.value;
  const saisieDelais = g => `<div class="pile serre">
            <div class="f etroit"><label for="acc-${e(g.commerce_id)}">${t("con.delais.acces.lib")}</label><input id="acc-${e(g.commerce_id)}" type="datetime-local" value="${e(dateHeureLocale(g.acces_remis_le))}" max="${e(dateHeureLocale(Date.now()))}" data-d="acces_remis_le" aria-describedby="acc-aide-${e(g.commerce_id)}"><p class="aide" id="acc-aide-${e(g.commerce_id)}">${t("con.delais.acces.borne")}</p></div>
            <div class="f etroit"><label for="acm-${e(g.commerce_id)}">${t("con.delais.motif.lib")}</label><input id="acm-${e(g.commerce_id)}" type="text" maxlength="500" data-d="motif"></div>
            <div class="f etroit"><label for="pho-${e(g.commerce_id)}">${t("con.delais.photos.lib")}</label><input id="pho-${e(g.commerce_id)}" type="date" value="${e(jourDe(g.photos_recues_le))}" max="${jourParis(Date.now())}" data-d="photos_recues_le"></div>
            <div class="f etroit"><label for="coh-${e(g.commerce_id)}">${t("con.coh.lib")}</label><input id="coh-${e(g.commerce_id)}" type="date" value="${e(jourDe(((g.fiche || {}).coherence || {}).verifiee_le))}" max="${jourParis(Date.now())}"${((g.fiche || {}).coherence || {}).verifiee_le ? "" : ` min="${jourParis(Date.now() - 7 * 864e5)}"`} data-d="coherence_verifiee_le"></div>
            <div class="f etroit"><label for="eca-${e(g.commerce_id)}">${t("con.coh.ecarts.lib")}</label><textarea id="eca-${e(g.commerce_id)}" rows="3" maxlength="2000" data-d="coherence_ecarts" data-coh-ecarts translate="no">${e(((g.fiche || {}).coherence || {}).ecarts || "")}</textarea><p class="aide">${t("con.coh.ecarts.aide")}</p></div>
            <div class="f etroit"><label for="fic-${e(g.commerce_id)}">${t("con.delais.fiche.lib")}</label><input id="fic-${e(g.commerce_id)}" type="date" value="${e(jourDe((g.fiche || {}).fait_le))}" max="${jourParis(Date.now())}"${(g.fiche || {}).fait_le ? "" : ` min="${jourParis(Date.now() - 7 * 864e5)}"`} data-d="fiche_optimisee_le"></div>
            <button type="button" class="bouton second petit" data-delais-enregistrer>${t("enregistrer")}</button>
            <button type="button" class="bouton second petit" data-coh-copier>${t("con.coh.copier")}</button>
            <div class="f etroit"><label for="msg-coh-${e(g.commerce_id)}">${t("con.coh.message.lib", { l: (g.langue || "fr").toUpperCase() })}</label><textarea id="msg-coh-${e(g.commerce_id)}" rows="6" readonly data-coh-message translate="no">${e(messageCoherence(g, ((g.fiche || {}).coherence || {}).ecarts))}</textarea></div></div>`;
  // Délais d'un commerce à surveiller : un engagement manqué, en retard, ou dont l'échéance tombe dans le délai d'alerte de la base (conditions_offre :
  // fiche 48 h avant, premier contenu 24 h avant, avis 4 h avant, comme garantie_delais_controle).
  const AVANT_H = { fiche: GD.alerte_fiche_avant_heures, premier_contenu: GD.alerte_contenu_avant_heures };
  const delaisAFaire = g => { const maintenant = Date.now(), raisons = [];
    for (const k of ["fiche", "premier_contenu"]) { const d = g[k]; if (!d || d.fait_le || !d.echeance) continue;
      const ech = Date.parse(d.echeance); if (d.etat === "manque" || ech < maintenant) raisons.push({ k, retard: true, ech }); else if (ech - maintenant <= AVANT_H[k] * 3600000) raisons.push({ k, retard: false, ech }); }
    for (const a of g.avis_en_cours || []) { if (a.retenue_le) continue; const ech = Date.parse(a.echeance || 0); if (a.en_retard) raisons.push({ k: "avis", retard: true, ech }); else if (ech && ech - maintenant <= GD.alerte_avis_avant_heures * 3600000) raisons.push({ k: "avis", retard: false, ech }); }
    return raisons; };
  const carteDelais = (g, raisons) => `<article class="carte${raisons.some(r => r.retard) ? " attention" : ""}" data-delais="${e(g.commerce_id)}"><div class="carte-tete"><h2>${e(g.commerce || "")}</h2><span class="note">${e(I.offre(g.offre || ""))}</span></div>
          <p class="note">${t("con.delais.titre")}</p>
          <ul class="liste raisons">${raisons.map(r => `<li><span>${C_({ fiche: "delais.fiche", premier_contenu: "delais.contenu", avis: "delais.avis" }[r.k])}</span><span class="fort">${t(r.retard ? "con.file.retard" : "con.file.avant", { d: dh(r.ech) })}</span></li>`).join("")}</ul>
          ${g.depart ? `<p class="note">${C_("delais.depart")}${t("deux.points")}${dh(g.depart)}</p>` : ""}${coherenceEtat(g.fiche)}
          ${saisieDelais(g)}</article>`;
  // Un seul mois offert par client et par mois (CGV article 10 : « plusieurs délais manqués au cours d'un même mois donnent droit à un seul mois
  // offert ») ; correctif du 29/10/2026 (bug « Appliqué » : une carte par manquement proposait d'appliquer deux fois le même mois dans Stripe).
  // Les manquements à appliquer d'un même client et d'un même mois offert forment UNE carte ; « Mois offert appliqué dans Stripe » les clôt tous.
  // Si ce mois a déjà été appliqué pour ce client, la carte le dit et propose seulement « Clore sans rien changer dans Stripe » (statut « écarté »,
  // motif écrit : le journal ne dit jamais qu'un second mois a été offert). Mêmes règles que le cockpit (cockpit.js, mois offerts à appliquer).
  const groupesManquements = g => { const ms = g.manquements || [], deja = new Set(ms.filter(m => m.statut === "applique").map(m => m.mois_offert)), gr = {};
    ms.filter(m => m.statut === "a_appliquer").forEach(m => { const x = gr[m.mois_offert] || (gr[m.mois_offert] = { commerce: g.commerce, commerce_id: g.commerce_id, mois_offert: m.mois_offert, statut: "a_appliquer", ids: [], engagements: [], echeance: m.echeance, deja: deja.has(m.mois_offert) });
      x.ids.push(m.id); x.engagements.push(m.engagement); if (Date.parse(m.echeance) < Date.parse(x.echeance)) x.echeance = m.echeance; });
    return Object.values(gr); };
  const carteManquement = m => { const ids = m.ids || [m.id], deja = !!m.deja, ouvert = m.statut === "a_appliquer", cle = e(ids.join("-"));
    return `<article class="carte${ouvert && !deja ? " attention" : ""}" data-mq="${e(ids.join(","))}"${deja ? " data-mq-deja" : ""}><div class="carte-tete"><h2>${e(m.commerce || "")}</h2><span class="etat">${t(deja ? "con.mq.st.deja" : "con.mq.st." + m.statut)}</span></div>
          <p class="note">${t("con.mq.titre")}</p>
          <p class="fort">${(m.engagements || [m.engagement]).map(k => ENGAGEMENT[k] || e(k)).join(", ")}</p><p class="note">${t("con.mq.echeance", { d: dh(m.echeance) })} · ${C_("mq.mois")}${t("deux.points")}${I.date(m.mois_offert)}</p>
          ${ouvert && deja ? `<p class="note fort" data-mq-explication>${t("con.mq.deja", { m: nomMois(m.mois_offert) })}</p><div class="pile serre"><button type="button" class="bouton petit" data-mq-d="deja">${t("con.mq.clore")}</button></div>`
          : ouvert ? `${ids.length > 1 ? `<p class="note fort" data-mq-explication>${t("con.mq.groupe", { n: ids.length, m: nomMois(m.mois_offert) })}</p>` : ""}<div class="pile serre"><div class="f etroit"><label for="mqr-${cle}">${t("con.mq.reference")}</label><input id="mqr-${cle}" type="text" maxlength="120" data-mq-ref autocomplete="off" translate="no" aria-describedby="mqr-aide-${cle}"><p class="aide" id="mqr-aide-${cle}">${t("con.mq.reference.aide")}</p></div><button type="button" class="bouton petit" data-mq-d="applique">${t("con.mq.appliquer")}</button>
            <div class="f etroit"><label for="mq-${cle}">${t("con.mq.motif")}</label><input id="mq-${cle}" type="text" maxlength="500" data-mq-motif></div><button type="button" class="bouton second petit" data-mq-d="ecarte">${t("con.mq.ecarter")}</button></div>`
          : m.motif ? `<p class="note casse">${e(m.motif)}</p>` : ""}${m.reference_stripe ? `<p class="note">${t("con.mq.reference.lue", { r: `<span class="casse" translate="no">${e(m.reference_stripe)}</span>` })}</p>` : ""}</article>`; };
  const C_ = k => t("con.col." + k);
  // Dépôts de vidéos : statut, motif ; relance du montage (fonction SQL admin_relancer_montage, qui revérifie tout).
  const ST_DV = I.carte("dv.st", window.RENOM_DEPOT_VIDEO.STATUTS);
  const RELANCABLE = ["envoye", "en_montage", "refuse"];
  const relancable = d => RELANCABLE.includes(d.statut) && !d.rushes_effaces_le && !d.effacement_demande_le;
  const secDv = d => d == null ? "" : ", " + I.nombre(+d, +d % 1 ? 1 : 0) + " s";
  // Montage à la main (31/10/2026) : filet de sécurité quand le montage automatique échoue ou ne plaît pas. « Télécharger les plans » (tant que
  // les vidéos d'origine existent) et « Déposer un montage fait à la main » ouvrent l'écran du dépôt (#/depot/<id>/plans ou /main).
  const MM = window.RENOM_MONTAGE_MAIN;
  const lienDepot = (d, sous, cle) => `<a class="bouton second petit" href="#/depot/${encodeURIComponent(d.id)}/${sous}" data-${sous === "plans" ? "plans" : "main"}>${t(cle)}</a>`;
  const actionsDepot = d => [relancable(d) ? `<button type="button" class="bouton second petit" data-relancer>${t("con.relancer")}</button>` : "",
    MM.plansDispo(d) ? lienDepot(d, "plans", "con.plans") : "", MM.possible(d) ? lienDepot(d, "main", "con.main") : ""].join("");
  // Dépôt refusé (26/10/2026, constat 25) : c'est au commerçant de refilmer ; jamais « en retard », jamais en évidence, rangé dans « Vidéos ».
  const carteDepot = d => `<article class="carte" data-depot="${e(d.id)}"><div class="carte-tete"><h2>${e(d.commerce || "")}</h2><span class="note">${dh(d.cree_le)}</span></div>
          <p class="note">${t("con.entree.videos")}</p>
          <p class="fort">${ST_DV[d.statut] || e(d.statut)}</p>${d.motif ? `<p class="note">${e(ph(d.motif))}</p>` : ""}${d.essais ? `<p class="note">${t("con.essais", { n: d.essais })}</p>` : ""}
          ${d.nb_videos ? `<p class="note">${t("dv.depot.contenu", { v: d.nb_videos, p: (d.nb_fichiers || 0) - d.nb_videos, d: "" }) + secDv(d.duree_totale_s)}</p>` : ""}${d.note ? `<p class="note casse" translate="no">${e(d.note)}</p>` : ""}
          ${actionsDepot(d) ? `<div class="actions">${actionsDepot(d)}</div>` : ""}</article>`;
  // Mise en route bloquée : pas finie 5 jours après la création (même seuil que l'alerte MISE_EN_ROUTE_BLOQUEE et le score de santé), ou un point
  // déclaré fait par le commerçant, que l'équipe doit vérifier.
  const ageJours = c => c.cree_le ? Math.floor((Date.now() - Date.parse(c.cree_le)) / 86400000) : null;
  const merBloquee = c => { const m = c.sante && c.sante.mise_en_route; if (!m || m.faits >= m.total) return false; return m.points.some(x => x.etat === "declare") || (ageJours(c) ?? 0) >= 5; };
  // Tâches de l'équipe dès le jour 0 (v46) : fiche à vérifier (nom pas confirmé, ou métier « Autre commerce » d'un client venu par le paiement en
  // ligne, jamais corrigé), lien Metricool à envoyer, blogId à noter. Les étapes du client n'entrent dans « À faire » qu'à leur date d'appel (merBloquee).
  // jl : journal de CE client (COMMERCE_CREE « paiement_en_ligne », METIER_COMMERCE) ; sans lui, le métier n'est pas contrôlé.
  const metierAVerifier = (c, jl) => c.metier === "autre" && Array.isArray(jl) && jl.some(x => x.type === "COMMERCE_CREE" && (x.detail || {}).origine === "paiement_en_ligne") && !jl.some(x => x.type === "METIER_COMMERCE");
  // Numéro WhatsApp obligatoire (11/11/2026, bloc SQL « Numéro WhatsApp obligatoire au démarrage ») : WhatsApp actif = numéro, accord daté,
  // notifications.whatsapp vrai (whatsapp_actif de schema.sql). Client actif (pas en pause) sans WhatsApp après sa date d'appel (création +
  // J_APPEL jours) : tâche « WhatsApp manquant » de À faire, en retard.
  const waActif = c => !!(c && c.whatsapp_numero && c.whatsapp_accord_le && (c.notifications || {}).whatsapp);
  // Lot 8 (décision du fondateur du 16/11/2026) : numéro WhatsApp OBLIGATOIRE, plus de repli par email pour l'alerte d'avis. Un commerce sans
  // WhatsApp actif est une tâche bloquante dès sa création (plus d'attente de J_APPEL jours) : aucune alerte garantie ne peut partir.
  const waEnRetard = c => !c.en_pause && !waActif(c);
  const tachesAdmin = (c, jl) => { if (c.en_pause) return []; const l = [], o = OFFRES[c.offre_id] || {}, m = c.sante && c.sante.mise_en_route, r = m && (m.points || []).find(x => x.point === "metricool");
    if ("nom_confirme_le" in c && !c.nom_confirme_le) l.push("fiche"); else if (metierAVerifier(c, jl)) l.push("metier");
    if (r && r.etat === "a_faire" && "lien_envoye_le" in r && !r.lien_envoye_le) l.push("lien");
    if (o.reseaux_sociaux && !c.metricool_blog_id) l.push("blog");
    if (waEnRetard(c)) l.push("whatsapp");
    if (o.reseaux_sociaux && r && r.etat !== "fait" && instagramProAFaire(c)) l.push("instagram_pro");   // v49 : 6e question, Instagram pas professionnel
    return l; };
  const carteMiseEnRoute = (c, taches) => { const bloque = merBloquee(c), lien = taches.includes("lien") && !bloque;
    // Lot 5 B (revue exploitant : la ligne repliée « Mises en route » n'avait ni état ni date) : état (bloquée, ou la première tâche) et date.
    const retardMer = (bloque && (ageJours(c) ?? 0) >= 5) || taches.includes("whatsapp");
    const etatMer = [retardMer ? t("con.ck.j.retard") : "", bloque ? t("con.mer.ligne.bloquee") : taches.length ? t("con.af.tache." + taches[0]) : "", c.cree_le ? t("con.mer.ligne.depuis", { d: I.date(c.cree_le) }) : ""].filter(Boolean).join(" · ");
    return `<article class="carte${bloque ? " attention" : ""}" data-mer-commerce="${e(c.id)}"><div class="carte-tete"><h2>${e(c.nom)}</h2><span class="etat" data-mer-etat hidden>${e(etatMer)}</span><a href="#/client/${encodeURIComponent(c.id)}">${t("con.client.ouvrir")}</a></div>
          <p class="note">${t("con.col.mer")}</p>${taches.length ? `<ul class="taches-admin">${taches.map(k => `<li data-tache="${k}">${t("con.af.tache." + k)}</li>`).join("")}</ul>` : ""}
          ${lien ? `<div class="actions"><button type="button" class="bouton second petit" data-mer-lien data-cid="${e(c.id)}">${t("con.mer.lien.bouton")}</button></div>` : ""}${bloque ? miseEnRoute(c) : ""}</article>`; };

  // ================= Relecture par l'équipe avant le client (14/11/2026, décision de PJ : un droit de regard AVANT le client). Le moteur crée les
  // contenus « a_relire » (commerces.relecture_equipe, vrai par défaut) : invisibles du commerçant, aucun email. File « À relire » de « À faire »
  // (admin_contenus_a_relire) : par client, le plus ancien d'abord ; aperçu (visuel, ou la vidéo elle-même) et légendes ; trois gestes :
  // « Envoyer au client » (admin_envoyer_au_client : « a_valider », lien et email du soir), « Corriger la légende et envoyer » (admin_corriger_legende),
  // « Refaire » (admin_refaire_contenu : rendu relancé, photo ou montage). L'horloge de la garantie des 72 h n'est PAS suspendue : quand le premier
  // contenu du client n'est pas encore parti, la carte dit l'échéance, passe en tête et en alerte sous 12 h (urgent) ou au-delà (en retard).
  const RES_RL = x => x.type === "video" ? ["instagram", "facebook", "tiktok"] : x.format === "story" ? ["instagram", "facebook"] : ["instagram", "facebook", "google", "tiktok"];
  const lignesTexte = v => Math.min(12, Math.max(3, Math.ceil(String(v || "").length / 34) + 1));
  const echeanceRelire = x => x.echeance == null ? "" : `<p class="note fort" data-rl-echeance${x.urgent || x.en_retard ? " data-rl-alerte" : ""}>${t(x.en_retard ? "con.rl.echeance.depassee" : x.urgent ? "con.rl.echeance.urgent" : "con.rl.echeance", { d: dh(x.echeance), h: I.nombre(Math.max(0, Math.floor(+x.heures_restantes || 0))) })}</p>`;
  const apercuRelire = x => x.video_url ? `<video class="rl-video" src="${e(x.video_url)}"${x.url ? ` poster="${e(x.url)}"` : ""} controls playsinline preload="metadata" data-rl-video></video>`
    : x.url ? `<img class="rl-visuel" src="${e(x.url)}" alt="${e(t("con.rl.apercu", { f: formatRelire(x) }))}" loading="lazy" data-rl-visuel>` : `<p class="note" data-rl-sans>${t("con.rl.sans.apercu")}</p>`;
  const formatRelire = x => t("con.pm.format." + (x.type === "video" ? "video" : x.format === "story" ? "story" : "publication"));
  const carteRelire = x => { const id = e(x.id), ls = x.legendes || {};
    return `<article class="carte rl${x.urgent || x.en_retard ? " attention" : ""}" data-rl="${id}" data-cid="${e(x.commerce_id)}">
          <div class="carte-tete"><h2>${e(x.commerce || "")}</h2><span class="note">${t("con.rl.recu", { d: dh(x.cree_le) })}</span></div>
          <p class="note">${t("con.rl.titre")}</p>
          <p class="fort">${formatRelire(x)}${+x.version > 1 ? " · " + t("con.rl.version", { n: x.version }) : ""}</p>${x.ia ? `<p class="etiquette-ia" data-ia>${t("con.pm.ia")}</p>` : ""}
          ${echeanceRelire(x)}${x.precision_photo ? `<p class="note">${t("con.rl.precision")} <span class="casse" translate="no">${e(x.precision_photo)}</span></p>` : ""}
          <div class="rl-apercu">${apercuRelire(x)}</div>
          <div class="f"><label for="rl-l-${id}">${t("con.rl.legende")}</label><textarea id="rl-l-${id}" data-rl-legende translate="no" rows="${lignesTexte(x.legende)}" data-avant="${e(x.legende || "")}">${e(x.legende || "")}</textarea></div>
          <details class="rl-reseaux"${Object.keys(ls).some(r => ls[r] && String(ls[r]).trim() !== String(x.legende || "").trim()) ? " open" : ""}><summary>${t("con.rl.par.reseau")}</summary><p class="note">${t("con.rl.reprend")}</p>
            ${RES_RL(x).map(r => `<div class="f"><label for="rl-${r}-${id}">${NOM_RESEAU[r] || e(r)}</label><textarea id="rl-${r}-${id}" data-rl-res="${r}" translate="no" rows="${lignesTexte(ls[r])}" data-avant="${e(ls[r] || "")}"${ls[r] && String(ls[r]).trim() === String(x.legende || "").trim() ? " data-rl-suit" : ""}>${e(ls[r] || "")}</textarea></div>`).join("")}
            ${Object.keys(ls).length ? `<button type="button" class="lien" data-rl-reprendre>${t("con.rl.reprendre")}</button>` : ""}</details>
          <div class="actions"><button type="button" class="bouton petit" data-rl-envoyer>${t("con.rl.envoyer")}</button><button type="button" class="bouton second petit" data-rl-corriger>${t("con.rl.corriger")}</button>${x.refaire !== "non" ? `<button type="button" class="lien" data-rl-refaire="${e(x.refaire)}">${t("con.rl.refaire")}</button>` : ""}</div>
          ${x.refaire === "non" ? `<p class="note" data-rl-refaire-non>${t("con.rl.refaire.non")}</p>` : ""}</article>`; };
  // Légendes de la carte : la légende commune et chaque légende par réseau (vide = la commune est reprise) ; change = une zone diffère de l'origine.
  // Lot 1 (15/11/2026) : anciennes = réseaux dont la case est restée à l'ancien texte alors que la commune a changé (la base refuse aussi l'envoi,
  // admin_corriger_legende) ; une case vidée reprend la commune.
  const legendesCarte = a => { const l = {}; a.querySelectorAll("[data-rl-res]").forEach(z => { const v = z.value.trim(); if (v) l[z.dataset.rlRes] = v; });
    const c = a.querySelector("[data-rl-legende]"), commune = c.value.trim(), communeChange = commune !== (c.dataset.avant || "").trim();
    const anciennes = communeChange ? [...a.querySelectorAll("[data-rl-res]")].filter(z => z.value.trim() && z.value.trim() === (z.dataset.avant || "").trim() && z.value.trim() !== commune) : [];
    return { legende: commune, legendes: l, anciennes, change: [...a.querySelectorAll("[data-rl-legende], [data-rl-res]")].some(z => z.value.trim() !== (z.dataset.avant || "").trim()) }; };
  // Les cases par réseau qui reprenaient mot pour mot la légende commune la suivent quand on la corrige.
  const suivreCommune = a => { const c = a.querySelector("[data-rl-legende]"); let avant = c.value;
    c.addEventListener("input", () => { a.querySelectorAll("[data-rl-res][data-rl-suit]").forEach(z => { if (z.value === avant) z.value = c.value; }); avant = c.value; }); };

  // ================= Écran « À faire » : une seule file, triée par urgence (en retard d'abord, puis l'échéance la plus proche, puis le reste, le plus
  // récent d'abord). Un compteur par type en haut ; chaque compteur filtre la file (#/afaire/<type>).
  const TYPES_AF = ["alertes", "arelire", "apublier", "avis", "videos", "garanties", "miseenroute", "options", "visibilite", "prospects"];
  // Lot 3 : rappel de prospect à faire aujourd'hui. Tournée « à rappeler » : J+2, J+5, J+10 après le résultat (jour ouvré, 3 rappels au plus) ;
  // audit demandé sur le site, rapport pas encore envoyé : dû à la demande. Rend { quand, retard, k } ou null.
  const rappelProspect = p => { if (!p || p.desinscrit_le || p.rdv_le) return null; const fin = new Date(); fin.setHours(23, 59, 59, 999);
    if (p.origine === "tournee") { if (p.resultat !== "rappeler" || (p.relances || 0) >= 3 || !p.resultat_le) return null;
      const q = ouvre(Date.parse(p.resultat_le) + ECHEANCES[p.relances || 0] * JOUR); return q <= fin.getTime() ? { quand: q, retard: q < new Date().setHours(0, 0, 0, 0), k: "rappel", n: (p.relances || 0) + 1 } : null; }
    if (!p.rapport_envoye_le && !p.repondu_le) { const q = Date.parse(p.audit_le || p.cree_le); return isNaN(q) ? null : { quand: q, retard: Date.now() - q > JOUR, k: "rapport" }; }
    return null; };
  const carteProspect = (p, r) => `<article class="carte${r.retard ? " attention" : ""}" data-prospect="${e(p.id)}"><div class="carte-tete"><h2>${e(p.commerce || t("con.non.nomme"))}</h2><span class="etat${r.retard ? "" : " actif"}">${t(r.k === "rappel" ? "con.afp.rappel" : "con.afp.rapport", { n: r.n, d: jourCourt(r.quand) })}</span></div>
      <p class="note">${p.origine === "tournee" ? e([t("con.p.tournee"), p.code_postal, p.ville].filter(Boolean).join(" ")) : `<span class="casse">${e(p.email || "")}</span>`}${p.telephone ? ` · <a href="tel:${e(p.telephone)}">${e(p.telephone)}</a>` : ""}</p>
      <div class="actions"><a class="bouton second petit" href="#/prospects">${t("con.afp.ouvrir")}</a></div></article>`;
  const G = window.RENOM_GEO;   // Visibilité IA (15/11/2026, geo.js) : bloc de la fiche client et carte de « À faire »
  let afCtx = {};
  // 26/10/2026 (garantie des 24 h tenue à deux) : les alertes prioritaires (avis sensibles, erreurs de workflow) passent avant tout, avec leur échéance ;
  // un avis sensible reste dans la file jusqu'à sa publication ; un dépôt vidéo refusé n'est jamais « en retard » ; « Charge du jour » en haut ;
  // « Je prends » sur chaque carte et le filtre « À moi ».
  // Collecte de la file (29/10/2026, extraite de afaire) : la file « À faire » et le cockpit comptent EXACTEMENT les mêmes tâches, avec les mêmes
  // règles de retard ; chaque tâche porte le commerce concerné (cid), pour la file de travail par client du cockpit.
  async function collecterAFaire() {
    const sur = p => p.catch(() => null);
    const [alertes, pubs, avisG, cmPub, sons, file, cmEq, depots, dl, cs, opts, relire] = await Promise.all([sur(D.adminAlertes()), sur(D.adminPublicationsAPublier()), sur(D.adminAvisAPublier()), sur(D.adminCommentairesAPublier()),
      sur(D.adminMusiquesAPoser()), sur(D.adminFileAvis()), sur(D.adminCommentairesEquipe()), sur(D.adminDepotsVideo()), sur(D.adminGarantieDelais()), D.adminCommerces(), D.adminCommandesOptions ? sur(D.adminCommandesOptions()) : [],
      D.adminContenusARelire ? sur(D.adminContenusARelire()) : [], lirePrises()]);
    const geos = G && D.adminDossiersGeo ? await sur(D.adminDossiersGeo()) : [];
    const prospectsL = D.adminProspects ? await sur(D.adminProspects()) : [];
    const T_ = x => x ? Date.parse(x) : NaN, items = [];
    // Lot 10 (17/11/2026) : une vidéo ne part jamais sur Facebook (CGV version 2, art. 3). La base l'écarte déjà à l'envoi ; la file « À publier à la
    // main » ne la montre plus non plus, vidéos programmées avant le lot 9d et graine de démonstration comprises (affichage seulement).
    const pubsAff = (pubs || []).filter(x => !(x.type === "video" && x.reseau === "facebook"));
    (sons || []).forEach(x => { const m = x.musique_a_poser; if (m && Array.isArray(m.reseaux)) m.reseaux = m.reseaux.filter(r => r !== "facebook"); });
    // Lot 4 B : chaque tâche garde un titre court (le titre de sa carte), repris par le cockpit (« À sortir aujourd'hui » dit quelle tâche).
    const titreCarte = html => { const m = String(html || "").match(/<h2[^>]*>([\s\S]*?)<\/h2>/); return m ? m[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim() : ""; };
    const ajout = (type, html, retard, quand, date, o = {}) => items.push({ type, titre: o.titre || titreCarte(html), types: o.types || [type], prio: !!o.prio, tete: !!o.tete, cle: o.cle || null, cid: o.cid || null, html: avecPrise(html, o.cle), retard: !!retard, quand: isNaN(quand) ? Infinity : quand, date: isNaN(date) ? 0 : date, ordre: o.ordre ?? null });
    // À relire (14/11/2026) : une carte par contenu ; l'échéance de la garantie des 72 h (si elle court encore) fait l'urgence ; ordre de la base gardé
    // pour le filtre « À relire » (par client, le plus ancien d'abord).
    (relire || []).forEach((x, i) => ajout("arelire", carteRelire(x), x.en_retard, T_(x.echeance), T_(x.cree_le), { prio: !!(x.urgent || x.en_retard), cle: "relire:" + x.id, cid: x.commerce_id, ordre: i }));
    // Avis sensibles de la file : une seule carte (l'alerte ET la réponse), en tête. Lot 5 B (revue exploitant : un avis retenu comptait 2 tâches,
    // « Avis sensible » et l'alerte « le commerçant attend votre appel ») : l'alerte AVIS_RETENU d'un avis retenu de la file n'est plus une 2e tâche.
    const sensibles = new Set((file || []).filter(a => a.sensible).map(a => a.id)), retenus = new Set((file || []).filter(a => a.retenue_le).map(a => String(a.id)));
    (alertes || []).filter(a => !(a.code === "AVIS_SENSIBLE" && sensibles.has(a.avis_id)) && !(a.code === "AVIS_RETENU" && retenus.has(String((a.detail_alerte || {}).avis || "")))).forEach(a => { const ech = echeanceAlerte(a);
      const cle = a.id != null ? "alerte:" + a.id : a.avis_id ? "avis:" + a.avis_id : a.commentaire_id ? "commentaire:" + a.commentaire_id : a.publication_id ? "publication:" + a.publication_id : null;
      ajout("alertes", carteAlerte(a), ech != null && Date.now() > ech, ech == null ? NaN : ech, T_(a.date), { prio: ech != null, cle, cid: a.commerce_id }); });
    // Lot 7 : une tâche par publication (ses réseaux regroupés), l'index de chaque réseau dans la liste gardé pour les boutons (afCtx.pubs).
    const parPub = new Map(); pubsAff.forEach((x, i) => { const k = String(x.id); if (!parPub.has(k)) parPub.set(k, []); parPub.get(k).push([x, i]); });
    parPub.forEach(l => { const x = l[0][0], retard = l.some(([y]) => y.en_retard), quand = Math.min(...l.map(([y]) => T_(y.prevu_le)));
      // Lot 8 (exploitant et DA, tour 6 : deux lignes identiques « À publier · <commerce> » au cockpit) : le titre dit les réseaux et l'heure.
      ajout("apublier", l.length > 1 ? carteGroupePub(l) : cartePublication(x, l[0][1]), retard, quand, NaN, { titre: l.map(([y]) => NOM_RESEAU[y.reseau] || y.reseau).join(", ") + (isNaN(quand) ? "" : " · " + t("con.pm.prevue", { d: dh(new Date(quand).toISOString()) })), cle: l.length > 1 ? "publication:" + x.id : "publication:" + x.id + ":" + x.reseau, cid: x.commerce_id }); });
    (avisG || []).forEach(x => ajout("apublier", carteAvisGoogle(x), x.en_retard, T_(x.echeance), T_(x.a_publier_le), { cle: "avis:" + x.id, cid: x.commerce_id }));
    (cmPub || []).forEach(x => ajout("apublier", carteCommentaireAPublier(x), false, NaN, T_(x.decide_le || x.cree_le), { cle: "commentaire:" + x.id, cid: x.commerce_id }));
    (sons || []).forEach(x => ajout("apublier", carteSon(x), false, T_(x.prevu_le), NaN, { cle: "son:" + x.id, cid: x.commerce_id }));
    // Avis retenu : l'échéance est celle de l'appel promis (pas l'heure passée de la garantie), son titre « Appel promis » ou « Appel en retard ».
    (file || []).forEach(a => ajout(a.sensible || a.retenue_le ? "alertes" : "avis", carteAvisFile(a), a.retenue_le ? retardRetenue(a) : retardAvis(a), a.retenue_le ? (echAppel(a) ?? NaN) : a.sensible || a.mode === "equipe" || !a.traite_le ? T_(a.echeance) : NaN, T_(a.recu_le),
      { cle: "avis:" + a.id, prio: !!a.sensible || !!a.retenue_le, tete: !!a.retenue_le, types: a.sensible || a.retenue_le ? ["alertes", "avis"] : ["avis"], cid: a.commerce_id,
        titre: a.retenue_le ? t(appelEnRetard(a) ? "con.file.appel.titre.retard" : "con.file.appel.titre") : undefined }));
    (cmEq || []).forEach(x => ajout("avis", carteCommentaireEquipe(x), false, NaN, T_(x.recu_le), { cle: "commentaire:" + x.id, cid: x.commerce_id }));
    (depots || []).filter(relancable).forEach(d => ajout("videos", carteDepot(d), false, NaN, T_(d.cree_le), { cle: "depot:" + d.id, cid: d.commerce_id }));
    (dl || []).forEach(g => { const r = delaisAFaire(g); if (r.length) ajout("garanties", carteDelais(g, r), r.some(x => x.retard), Math.min(...r.map(x => x.ech)), NaN, { cle: "delais:" + g.commerce_id, cid: g.commerce_id }); });
    // Mois offerts : une carte par client et par mois offert ; un mois déjà offert reste à clore, sans être « en retard » (aucun geste Stripe).
    (dl || []).flatMap(groupesManquements).forEach(m => ajout("garanties", carteManquement(m), !m.deja, T_(m.echeance), NaN, { cle: "manquement:" + m.ids[0], cid: m.commerce_id }));
    // Métier à contrôler : journal de chaque client encore en « Autre commerce » (peu nombreux), lu à part.
    const jls = Object.fromEntries(await Promise.all(cs.filter(c => c.metier === "autre" && D.adminJournalClient).map(async c => [c.id, await D.adminJournalClient(c.id).catch(() => null)])));
    cs.forEach(c => { const tk = tachesAdmin(c, jls[c.id]), bloque = merBloquee(c);
      if (bloque || tk.length) ajout("miseenroute", carteMiseEnRoute(c, tk), (bloque && (ageJours(c) ?? 0) >= 5) || tk.includes("whatsapp"), NaN, T_(c.cree_le), { cle: "mer:" + c.id, cid: c.id }); });
    // Lot 7 (16/11/2026, revue exploitant : « Visibilité IA » ET « Options commandées · Visibilité IA » pour la même commande) : VRAI doublon du code,
    // pas de la graine. Une commande de Visibilité IA payée ouvre (ou complète) le dossier du client (geo_ouvrir_dossier, déclencheur
    // geo_dossier_option) et reste « à livrer » jusqu'à « Rapport remis » dans ce dossier : admin_commandes_options ET admin_dossiers_geo la
    // rendaient toutes deux, d'où deux tâches. La tâche vient désormais du dossier seul ; la carte d'option ne reste que sans dossier lisible
    // (commande sans commerce à rattacher, ou lecture des dossiers en échec). Le bloc « Options commandées » de la fiche client est inchangé.
    const dossierGeo = new Set((geos || []).flatMap(d => [d.commerce_id && "c:" + d.commerce_id, d.commande_id && "k:" + d.commande_id]).filter(Boolean));
    const viaDossier = x => x.option === "visibilite_ia" && (dossierGeo.has("k:" + x.id) || (x.commerce_id && dossierGeo.has("c:" + x.commerce_id)));
    (opts || []).filter(x => !viaDossier(x)).forEach(x => ajout("options", carteOption(x, [...cs].sort((a, b) => a.nom.localeCompare(b.nom))), x.en_retard, T_(x.echeance), NaN, { cle: "option:" + x.id, cid: x.commerce_id }));
    // Visibilité IA (15/11/2026) : un dossier dont une étape VOUS attend, dont l'échéance tombe sous 3 jours, dont une mesure est due ou a échoué.
    (geos || []).filter(G.aFaire).forEach(x => ajout("visibilite", G.carte(x), x.en_retard, T_(x.livre_le ? x.prochaine_mesure_le : x.livraison_prevue_le), T_(x.ouvert_le), { cle: "geo:" + x.id, cid: x.commerce_id }));
    // Lot 3 (15/11/2026, revue exploitant : « les rappels de prospects n'entrent toujours pas dans À faire ») : les rappels de la tournée dus
    // aujourd'hui (ou passés) et les rapports d'audit à envoyer, filtre « Prospects ». Les relances par email du site partent seules : pas ici.
    (prospectsL || []).forEach(p => { const r = rappelProspect(p); if (r) ajout("prospects", carteProspect(p, r), r.retard, r.quand, T_(p.audit_le || p.cree_le), { cle: "prospect:" + p.id }); });
    items.sort((a, b) => (a.tete ? 0 : 1) - (b.tete ? 0 : 1) || (a.prio ? 0 : 1) - (b.prio ? 0 : 1) || (a.retard ? 0 : 1) - (b.retard ? 0 : 1) || a.quand - b.quand || b.date - a.date);
    return { items, alertes, pubs: pubsAff, dl, cs, relire: relire || [], erreurs: [alertes, pubs, avisG, cmPub, sons, file, cmEq, depots, dl, relire].some(x => x === null) };
  }
  // Alerte « À relire » en haut de « À faire » (14/11/2026) : contenus dont l'échéance de la garantie des 72 h tombe dans moins de 12 h, ou est passée.
  const alerteRelire = l => { const u = (l || []).filter(x => x.urgent || x.en_retard); if (!u.length) return "";
    return `<p class="alerte-relire fort" id="alerte-relire" role="alert"><a href="#/afaire/arelire">${t("con.rl.alerte", { n: u.length, c: I.liste([...new Set(u.map(x => x.commerce))].map(e)) })}</a></p>`; };
  // Prénom de l'appareil (compte partagé) : la même zone dans « À faire » et dans le cockpit.
  const zoneMoi = () => { if (!prises) return ""; const noms = [...new Set(Object.values(prises).map(x => x.par))];
    return moi ? `<p class="note moi" id="moi">${t("con.moi.est", { p: e(moi) })} <button type="button" class="lien" id="moi-changer">${t("con.moi.changer")}</button></p>`
      : `<form class="moi" id="f-moi"><div class="f etroit"><label for="moi-prenom">${t("con.moi.lib")}</label><input id="moi-prenom" type="text" maxlength="40" autocomplete="given-name"${noms.length ? ' list="moi-noms"' : ""}></div>${noms.length ? `<datalist id="moi-noms">${noms.map(x => `<option value="${e(x)}">`).join("")}</datalist>` : ""}<button class="bouton second petit" type="submit">${t("con.moi.ok")}</button></form>`; };
  const brancherMoi = refaire => { const fm = $("f-moi"); if (fm) fm.onsubmit = ev => { ev.preventDefault(); const v = $("moi-prenom").value.trim(); if (!v) return; garderMoi(v); refaire(); };
    const mc = $("moi-changer"); if (mc) mc.onclick = () => { garderMoi(""); refaire(true); }; };
  // Lot 3 (15/11/2026, revue : 22 cartes à la suite) : cartes groupées par client, le client le plus urgent d'abord (ordre de la file gardé dans
  // chaque groupe) ; les prospects ensemble, puis ce qui n'a pas de client.
  const parClient = l => { const gs = [], par = {}; l.forEach(x => { const k = x.cid ? "c:" + x.cid : x.type === "prospects" ? "prospects" : "sans";
      (par[k] || (gs.push(par[k] = { k, cid: x.cid || null, nom: x.cid ? ((afCtx.cs || []).find(c => c.id === x.cid) || {}).nom || "" : "", l: [] }), par[k])).l.push(x); });
    return gs; };
  // Lot 4 B (revue exploitant : « À faire » de 9,5 écrans au téléphone, nom du client répété dans chaque carte) : chaque tâche est repliée en une
  // ligne (type, titre, échéance), dépliée d'un clic ; le nom du client n'est écrit qu'une fois, en titre du groupe. Une tâche ouverte le reste
  // après un geste (mémoire de la page) ; une file d'une seule tâche s'ouvre d'elle-même. Les boutons de la carte ne changent pas.
  const tachesOuvertes = new Set();
  const replierTaches = (racine, groupes, total) => { const noms = new Set(groupes.map(g => (g.nom || "").trim()).filter(Boolean));
    racine.querySelectorAll("#file-a-faire article").forEach(a => { const h = a.querySelector(".carte-tete h2, h2"), titre = h ? h.textContent.trim() : "";
      const etat = a.querySelector(".carte-tete .etat, .carte-tete .note"), cle = a.dataset.cle || "";
      if (h && noms.has(titre)) h.classList.add("vh");
      a.querySelectorAll(":scope > p.fort").forEach(p_ => { if (noms.has(p_.textContent.trim())) p_.classList.add("vh"); });
      const d = document.createElement("details"); d.className = "af-tache" + (a.hasAttribute("data-retard") ? " af-retard" : ""); if (cle) d.dataset.cle = cle;
      d.open = total === 1 || (cle && tachesOuvertes.has(cle));
      const sm = document.createElement("summary"); sm.innerHTML = `<span class="af-type">${e(t("con.af." + (a.dataset.type || "")) || "")}</span>${titre && !noms.has(titre) ? `<span class="af-titre">${e(titre)}</span>` : ""}${a.dataset.pmRes ? `<span class="af-titre">${e(NOM_RESEAU[a.dataset.pmRes] || a.dataset.pmRes)}</span>` : ""}${etat ? `<span class="af-etat">${e(etat.textContent.trim())}</span>` : ""}`;
      d.addEventListener("toggle", () => { if (!cle) return; d.open ? tachesOuvertes.add(cle) : tachesOuvertes.delete(cle); });
      a.replaceWith(d); d.append(sm, a); }); };
  async function afaire(filtreType) {
    const { items, pubs, dl, cs, erreurs, relire } = await collecterAFaire();
    const avecMoi = !!(prises && moi), TYPES = avecMoi ? [...TYPES_AF, "moi"] : TYPES_AF;
    const de = k => k === "moi" ? items.filter(x => aMoi(x.cle)) : items.filter(x => x.types.includes(k));
    const n = Object.fromEntries(TYPES.map(k => [k, de(k).length])), f = TYPES.includes(filtreType) ? filtreType : "";
    const visibles = f === "arelire" ? de(f).sort((a, b) => a.ordre - b.ordre) : f ? de(f) : items;
    afCtx = { pubs: pubs || [], dl: dl || [], cs };   // lot 10 : pubs = liste affichée (vidéos sans Facebook), mêmes index que les cartes
    // Charge du jour (constat 7) : toutes les actions de la file ; « en retard » et « avant <heure> » (échéance aujourd'hui, l'heure de la plus tardive).
    const finJour = new Date(); finJour.setHours(23, 59, 59, 999);
    const enRetard = items.filter(x => x.retard).length, duJour = items.filter(x => !x.retard && x.quand !== Infinity && x.quand <= finJour.getTime());
    const charge = t("con.charge", { n: items.length, r: enRetard, m: duJour.length, h: duJour.length ? I.heure(Math.max(...duJour.map(x => x.quand))) : "" });
    vue.innerHTML = `${entete(t("con.entree.afaire"), t("con.afaire.chapo"))}<p class="charge fort" id="charge">${charge}</p>${zoneMoi()}<p class="msg" id="msg" role="status"></p>
      <nav class="filtres compteurs" id="a-faire" aria-label="${t("con.afaire.types")}"><a href="#/afaire" data-type=""${f ? "" : ' aria-current="page"'}>${t("con.afaire.tout", { n: items.length })}</a>${TYPES.map(k => `<a href="#/afaire/${k}" data-type="${k}" data-n="${n[k]}"${f === k ? ' aria-current="page"' : ""}>${t("con.af." + k)}, ${n[k]}</a>`).join("")}</nav>
      ${erreurs ? `<p class="note">${t("con.afaire.erreur")}</p>` : ""}${alerteRelire(relire)}
      ${visibles.length ? `<div class="pile" id="file-a-faire">${parClient(visibles).map(g => `<section class="af-groupe" data-af-client="${e(g.cid || g.k)}"><h2 class="af-client">${g.cid ? `<a href="#/client/${encodeURIComponent(g.cid)}">${e(g.nom || t("con.non.nomme"))}</a>` : t(g.k === "prospects" ? "con.af.prospects" : "con.ck.f.sans.client")} <span class="note">${t("con.af.n", { n: g.l.length, r: g.l.filter(x => x.retard).length })}</span></h2>
        <div class="pile">${g.l.map(x => x.html.replace("<article ", `<article data-type="${f && x.types.includes(f) ? f : x.type}" data-types="${x.types.join(" ")}"${x.prio ? " data-prio" : ""}${x.cle ? ` data-cle="${e(x.cle)}"` : ""}${x.retard ? " data-retard" : ""} `)).join("")}</div></section>`).join("")}</div>` : `<section class="carte"><p class="texte2" id="a-faire-vide">${t(f ? "con.afaire.vide.type" : "con.afaire.vide")}</p></section>`}`;
    replierTaches(vue, parClient(visibles), visibles.length);
    const fl = vue.querySelector(".compteurs"), fp = fl && fl.querySelector("[aria-current]");
    if (fp && fl.scrollWidth > fl.clientWidth) fl.scrollLeft += fp.getBoundingClientRect().left - fl.getBoundingClientRect().left - 8;
    brancherMoi(change => afaire(change && filtreType === "moi" ? "" : filtreType));
    brancherCartes(() => afaire(filtreType));
  }
  // Accès Google vérifié (mise en route « Google vérifié » ou « Accès vérifié » de la fiche Google, 26/10/2026, constat 24) : si la date de remise de
  // l'accès (départ de la garantie) est vide, elle est notée à maintenant, modifiable ensuite dans Garanties. Plus de double saisie.
  async function noterAccesGoogle(cid) {
    try { const g = ((await D.adminGarantieDelais()) || []).find(x => x.commerce_id === cid); if (g && g.acces_remis_le) return null;
      const maintenant = new Date().toISOString(); await D.adminDelais(cid, { acces_remis_le: maintenant }); return t("con.acces.depart", { d: dh(maintenant) }); }
    catch (er) { return null; }
  }
  // Actions des cartes (À faire et fiche du client) : chaque bouton appelle la fonction de la base, puis l'écran est redessiné (apres) et le message
  // dit ce qui a été noté.
  // « Fait à 19 h 12 : … » (v46, retour de PJ : « on clique, il y a un petit message mais ça disparaît ») : le dernier geste sur la fiche ouverte reste
  // affiché sous la bannière jusqu'au geste suivant, même après un aller-retour vers un autre écran (mémoire de la page ; le journal garde tout).
  let ficheCourante = null, dernierFait = null, clicCourant = null;
  const ANNULE = Symbol("annulé");
  const noterFait = (texte, lib) => { dernierFait = ficheCourante ? { cid: ficheCourante, x: texte === t("enregistre") && lib ? t("con.fait.bouton", { b: lib }) : texte, h: Date.now() } : dernierFait; };
  // Confirmation à côté du bouton cliqué (v48, 12/11/2026, retour de PJ sur « Comme Chez Fleur » : « Changer l'offre », plus bas dans la fiche, écrivait
  // son message dans #msg, tout en haut, hors de l'écran : « je crois que rien n'est enregistré »). Avant le geste, on note comment retrouver le bouton
  // (son formulaire, son id ou son attribut data-*, dans sa carte) ; après le nouveau dessin de l'écran, le message (role="status") s'affiche juste
  // sous le bouton, ou en tête de son bloc si le bouton a disparu (étape cochée...), et reste jusqu'au geste suivant. #msg est toujours écrit aussi.
  const selAttr = el => { const a = [...el.attributes].find(x => x.name.startsWith("data-") && !["data-cid", "data-l", "data-types", "data-prio"].includes(x.name));
    return a ? `[${a.name}${a.value ? `="${a.value.replace(/["\\]/g, "\\$&")}"` : ""}]` : ""; };
  const repereBouton = b => { if (!b || !b.closest) return null; const f = b.closest("form[id]");
    const soi = f && (b.type === "submit" || !b.id && !selAttr(b)) ? "#" + f.id + " [type=submit]" : b.id ? "#" + b.id : selAttr(b) + (b.dataset.cid ? `[data-cid="${b.dataset.cid}"]` : "");
    const porteur = !f && !b.id && b.closest("article, tr, li[data-point]"), pa = porteur ? selAttr(porteur) : "";
    const zone = b.closest("[id]:not(#vue)");
    return { bouton: soi ? (pa ? porteur.tagName.toLowerCase() + pa + " " : "") + soi : null, zone: zone ? "#" + zone.id : null }; };
  function msgPres(rep, x, erreur) {
    vue.querySelectorAll("[data-msg-local]").forEach(p => p.remove()); if (!rep || !x) return;
    const q = s_ => { try { return s_ ? vue.querySelector(s_) : null; } catch (er) { return null; } };
    const p = document.createElement("p"); p.className = "msg-local" + (erreur ? " erreur" : ""); p.setAttribute("role", erreur ? "alert" : "status"); p.dataset.msgLocal = ""; p.textContent = x;
    const b = q(rep.bouton), z = q(rep.zone);
    if (b) (b.closest(".actions, .mer-action, .mer-recours, .mer-ligne") || b).insertAdjacentElement("afterend", p);
    else if (z) { const h = z.querySelector(":scope > h2, :scope > h3"); h ? h.insertAdjacentElement("afterend", p) : z.prepend(p); }
    else return;
    p.scrollIntoView({ block: "nearest" }); }
  function brancherCartes(apres) {
    const agir = async (f, ok, b) => { const lib = b ? b.textContent.trim() : "", rep = repereBouton(b || clicCourant); if (b) b.disabled = true;
      try { const m = await f(); if (m === null) { if (b) b.disabled = false; return; } const x = ok != null ? ok : typeof m === "string" ? m : t("enregistre"); noterFait(x, lib); await apres(); msg(x); msgPres(rep, x); }
      catch (er) { if (b) b.disabled = false; const x = ph(er.message); msg(x); msgPres(rep, x, true); } };
    const cidDe = b => b.dataset.cid || ((b.closest("[data-mer-commerce]") || {}).dataset || {}).merCommerce;
    // Vérifier un accès, Google ou un réseau social : confirmation explicite, puis la même action complète d'où que vienne le clic (voir actionMer).
    const verifier = (b, r) => { const cid = cidDe(b), res = NOM_RESEAU[r] || r;
      if (!window.confirm(r === "google" ? t("con.verif.google.confirmer") : t("con.verif.res.confirmer", { res }))) return;
      agir(async () => { const x = await D.adminAccesReseau(cid, r, true), dep = r === "google" ? await noterAccesGoogle(cid) : null;
        return t("con.acces.ok", { res, n: x.programmes || 0 }) + (dep ? " " + dep.replace(/^[^.]*\.\s*/, "") : ""); }, null, b); };
    const copier = async (x, ok) => { try { await navigator.clipboard.writeText(x.value); msg(t(ok)); } catch (er) { x.select(); msg(t("con.selectionnee")); } };
    const sur = (sel, f) => vue.querySelectorAll(sel).forEach(b => { const ev = b.tagName === "INPUT" && b.type === "checkbox" ? "onchange" : "onclick"; b[ev] = () => { clicCourant = b; return f(b, b.closest("[data-type], article, tr, section")); }; });
    // Alertes de l'exploitant : « Traité » (admin_alerte_vue) ; prise en charge : « Je prends », « Je prends à la place », « Je laisse ».
    sur("[data-alerte-vue]", b => { const a = b.closest("article"), z = a.querySelector("[data-alerte-note]"), n = z ? z.value.trim() : "";
      if (z && n.length < 5) { const x = t("con.al.note.manque"); msg(x); msgPres(repereBouton(b), x, true); z.focus(); return; }
      if (!window.confirm(t(a.dataset.code === "ERREUR_WORKFLOW" ? "con.al.traite.confirmer.erreur" : "con.al.traite.confirmer"))) return;
      agir(() => D.adminAlerteVue(a.dataset.alerte, n || null), t("con.al.traite.ok"), b); });
    sur("[data-fiche-ignorer]", b => { if (!window.confirm(t("con.al.fiche.ignorer.confirmer"))) return;
      agir(async () => { const r = await D.adminIgnorerFicheGoogle(b.closest("article").dataset.alerte); return t(r && r.etat === "deja" ? "con.al.fiche.ignoree.deja" : "con.al.fiche.ignoree"); }, null, b); });
    sur("[data-prendre]", b => { if (!moi) { msg(t("con.moi.dabord")); const i = $("moi-prenom"); if (i) i.focus(); return; }
      agir(async () => { const r = await D.adminPrendre(b.closest("[data-prise]").dataset.prise, moi, b.dataset.prendre === "1"); return r && r.par ? t("con.prise.ok", { p: r.par }) : t("con.prise.laissee"); }, null, b); });
    // À publier à la main
    sur("[data-copier]", b => copier(b.closest("article").querySelector("[data-rep]"), "con.copiee"));
    sur("[data-publie]", b => agir(() => D.adminCommentairePublie(b.closest("article").dataset.id), t("con.publiee.equipe"), b));
    const pm = b => afCtx.pubs[+b.closest("[data-pm-i]").dataset.pmI];   // lot 7 : le bloc du réseau (carte seule ou carte groupée)
    sur("[data-pm-copier]", b => copier(b.closest("[data-pm-i]").querySelector("[data-pm-legende]"), "con.pm.copiee"));
    // Carrousel TikTok (02/11/2026, admin_publications_a_publier : « chemins ») : une image après l'autre, numérotées dans l'ordre de l'envoi.
    const pmMedia = async b => { b.disabled = true;
      try { const x = pm(b), liste = (x.chemins || []).length > 1 ? x.chemins.map((c, i) => Object.assign({}, x, { chemin: c, rang: i + 1 })) : [x];
        for (const y of liste) { const u = await D.adminLienMedia(y); if (!u) { msg(t("con.pm.sans.media")); return; }
          const a = document.createElement("a"); a.href = u; a.download = ""; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
          if (liste.length > 1) await new Promise(r => setTimeout(r, 400)); }
        msg(t("con.pm.telechargement")); }
      catch (er) { msg(ph(er.message)); } finally { b.disabled = false; } };
    sur("[data-pm-media]", pmMedia);
    // Lot 8 (exploitant, tour 6 : « Marquer comme publiée » en un appui, sans retour, accepté 2 h avant l'heure, carte redessinée sous le doigt) :
    // 1) avant l'heure prévue (plus de 10 min), une confirmation le dit ; 2) le bloc du réseau garde sa place et sa hauteur : ses boutons laissent
    // place à « Marquée publiée sur X » + « Annuler » pendant PM_ANNULER_MS ; « Annuler » ne répond qu'après 700 ms (un double appui ne déclenche
    // rien d'autre) ; 3) la base n'est appelée qu'à la fin du délai (ou en quittant la page) ; le bloc affiche alors l'heure notée, sans redessiner la
    // carte (la file se met à jour au prochain affichage). Rien n'est envoyé si l'on annule.
    const brancherPm = () => sur("[data-pm-publiee]", b => { const x = pm(b), bloc = b.closest("[data-pm-i]"), act = b.closest(".actions"), res = NOM_RESEAU[x.reseau] || x.reseau;
      if (!bloc || !act || bloc.dataset.pmAttente) return;
      if (x.prevu_le && new Date(x.prevu_le).getTime() - Date.now() > 10 * 60e3 && !window.confirm(t("con.pm.avance", { res, d: dh(x.prevu_le) }))) return;
      const garde = act.innerHTML; act.style.minHeight = act.offsetHeight + "px"; bloc.dataset.pmAttente = "1";
      act.innerHTML = `<p class="note fort pm-attente" role="status" data-pm-attente>${t("con.pm.attente", { res })}</p><button type="button" class="bouton second petit" data-pm-annuler disabled>${t("con.pm.annuler")}</button>`;
      const bA = act.querySelector("[data-pm-annuler]"); setTimeout(() => { bA.disabled = false; }, 700);
      let fini = false, tm = null;
      const valider = async () => { if (fini) return; fini = true; clearTimeout(tm); window.removeEventListener("pagehide", valider);
        try { const r = await D.adminPublicationPubliee(x.id, x.reseau), m = t("con.pm.notee", { res, h: dh(r.publie_le) });
          act.innerHTML = `<p class="note fort" role="status" data-pm-faite>${m}</p>`; noterFait(m); msg(m); }
        catch (er) { act.innerHTML = garde; act.style.minHeight = ""; delete bloc.dataset.pmAttente; brancherPmBlocs(); msg(ph(er.message)); } };
      bA.onclick = () => { if (fini) return; fini = true; clearTimeout(tm); window.removeEventListener("pagehide", valider);
        act.innerHTML = garde; act.style.minHeight = ""; delete bloc.dataset.pmAttente; brancherPmBlocs(); msg(t("con.pm.annulee", { res })); };
      tm = setTimeout(valider, PM_ANNULER_MS); window.addEventListener("pagehide", valider); });
    const brancherPmBlocs = () => { brancherPm();
      sur("[data-pm-copier]", b => copier(b.closest("[data-pm-i]").querySelector("[data-pm-legende]"), "con.pm.copiee")); sur("[data-pm-media]", pmMedia); };
    brancherPm();
    sur("[data-copier-gbp]", b => copier(b.closest("article").querySelector("[data-rep-gbp]"), "con.copiee"));
    sur("[data-publie-gbp]", b => { if (!window.confirm(t("con.reponse.publiee.confirmer"))) return; agir(() => D.adminAvisMarquerPubliee(b.closest("article").dataset.avisPub), t("con.gbp.publiee"), b); });   // lot 1 : confirmation
    sur("[data-son-pose]", b => agir(() => D.adminMusiquePosee(b.closest("article").dataset.pub), t("con.son.enregistre"), b));
    // Avis de la file de BoostImpact et commentaires des commerces Premium
    sur("[data-copier-avis]", b => copier(b.closest("article").querySelector("[data-rep-avis]"), "con.copiee"));
    // Lot 6 B : « Copier la réponse » grisé tant que la réponse est vide ; il s'ouvre dès qu'elle est écrite.
    vue.querySelectorAll("[data-rep-avis]").forEach(ta => ta.addEventListener("input", () => { const b = ta.closest("article").querySelector("[data-copier-avis]"); if (b) b.disabled = !ta.value.trim(); }));
    // Lot 10 : proposer = envoyer la réponse au commerçant sur WhatsApp (admin_avis_proposer met l'alerte « avis_reponse » en file, avec l'avis complet,
    // sa date, la réponse et, pour 1 à 3 étoiles, l'heure de publication annoncée). Un avis sensible ne part ensuite qu'avec son OK écrit.
    const envoyerAvis = b => { const a = b.closest("article"); agir(async () => { const r = await D.adminAvisProposer(a.dataset.avis, a.querySelector("[data-rep-avis]").value);
      return r && r.whatsapp === false ? t("con.file.envoyee.sans.wa") : r && r.sensible ? t("con.file.envoyee.sensible") : r && r.pas_avant ? t("con.file.envoyee", { d: dh(r.pas_avant) }) : t("con.file.proposee.msg"); }, null, b); };
    sur("[data-avis-proposer]", envoyerAvis); sur("[data-avis-envoyer]", envoyerAvis);
    // Lot 6 B (revue exploitant : un appui de trop au téléphone relance les 24 h) : « Appel fait » demande confirmation.
    // Lot 8 : le commerçant a répondu « ATTENDS » (ou une correction) sur WhatsApp : l'équipe met la publication en attente de son message.
    sur("[data-avis-retenir]", b => { if (!window.confirm(t("con.file.retenir.confirmer"))) return; agir(() => D.adminRetenirAvis(b.closest("article").dataset.avis), t("con.file.retenu"), b); });
    // Revue du 17/11/2026 : seule l'équipe lève un FAUX (admin_debloquer_faux, journal AVIS_FAUX_DEBLOQUE) ; rien n'est publié par ce geste.
    sur("[data-appliquer-choix]", b => { const c = b.dataset.appliquerChoix; if (!window.confirm(t("con.file.appliquer.confirmer." + c))) return;
      agir(() => D.adminAppliquerReponse(b.closest("article").dataset.avis, c), t("con.file.applique"), b); });
    sur("[data-avis-debloquer]", b => { if (!window.confirm(t("con.file.debloquer.confirmer"))) return; agir(() => D.adminDebloquerFaux(b.closest("article").dataset.avis), t("con.file.debloque"), b); });
    sur("[data-avis-liberer]", b => { if (!window.confirm(t("con.file.liberer.confirmer"))) return; agir(() => D.adminLibererAvis(b.closest("article").dataset.avis), t("con.file.liberee"), b); });
    // Lot 3 (15/11/2026, revue exploitant : la confirmation venait avant le refus d'une réponse vide) : réponse vide refusée d'abord, puis la question.
    sur("[data-avis-publie]", b => { const a = b.closest("article"), acc = a.querySelector("[data-accord]"), z = a.querySelector("[data-rep-avis]"); if (z && !z.value.trim()) { msg(ph("Écrivez la réponse publiée.")); z.focus(); return; } if (!window.confirm(t("con.reponse.publiee.confirmer"))) return; agir(() => D.adminAvisPublie(a.dataset.avis, a.querySelector("[data-rep-avis]").value, acc ? acc.checked : false), t("con.file.notee")); });
    sur("[data-cm-d]", b => { const a = b.closest("article"); agir(() => D.adminCommentaireDecider(a.dataset.cm, b.dataset.cmD, b.dataset.cmD === "valide" ? a.querySelector("[data-cm-texte]").value : null)); });
    // Garanties : dates du commerce, message de cohérence, manquements, réseaux retenus, délégation, objectif interne
    sur("[data-delais-enregistrer]", b => { const z = b.closest("[data-delais]"), p = {}; z.querySelectorAll("[data-d]").forEach(i => { if (i.dataset.d === "motif") { if (i.value.trim()) p.motif = i.value.trim(); } else p[i.dataset.d] = valeurDate(i); }); agir(() => D.adminDelais(z.dataset.delais, p)); });
    sur("[data-coh-copier]", async b => { const z = b.closest("[data-delais]"), g = afCtx.dl.find(x => x.commerce_id === z.dataset.delais) || {}, m = z.querySelector("[data-coh-message]");
      m.value = messageCoherence(g, z.querySelector("[data-coh-ecarts]").value);
      try { await navigator.clipboard.writeText(m.value); msg(t("con.coh.copie")); } catch (er) { m.select(); msg(t("con.selectionnee")); } });
    // Un geste pour tout le mois : chaque manquement de la carte reçoit la même décision (« déjà offert » : écarté, avec le motif de l'article 10).
    // Lot 4 B : « Mois offert appliqué dans Stripe » demande la référence Stripe (coupon, avoir), gardée par la base (admin_manquement).
    sur("[data-mq-d]", b => { const z = b.closest("[data-mq]"), m = z.querySelector("[data-mq-motif]"), rf = z.querySelector("[data-mq-ref]"), d = b.dataset.mqD, ids = z.dataset.mq.split(",").filter(Boolean);
      if (d === "applique" && (!rf || rf.value.trim().length < 4)) { msg(t("con.mq.reference.manque")); if (rf) rf.focus(); return; }
      agir(async () => { for (const id of ids) await D.adminManquement(id, d === "deja" ? "ecarte" : d, d === "deja" ? t("con.mq.deja.motif", {}, "fr") : m ? m.value : null, d === "applique" && rf ? rf.value.trim() : null);
        return d === "deja" ? t("con.mq.clos") : undefined; }, null, b); });   // undefined : « Enregistré » (null voudrait dire « annulé »)
    sur("[data-ret-enregistrer]", b => { const z = b.closest("[data-ret]"); agir(() => D.adminReseaux(z.dataset.ret, [...z.querySelectorAll("[data-ret-res]:checked")].map(i => i.value))); });
    sur("[data-delegation]", i => agir(() => D.adminDelegation(i.closest("[data-ret]").dataset.ret, i.checked)));
    sur("[data-gar-releve]", b => { const z = b.closest("[data-gar]"), v = z.querySelector("[data-releve]").value; agir(() => D.adminGarantie(z.dataset.gar, { avis_releve: v })); });
    sur("[data-gar-cartes]", b => agir(() => D.adminGarantie(b.closest("[data-gar]").dataset.gar, { cartes_en_place_le: window.RENOM_MAJ.aujourdhui() })));
    // Relecture par l'équipe (14/11/2026) : envoyer tel quel (refusé si une légende a été modifiée : c'est « Corriger »), corriger puis envoyer, refaire.
    const rlId = b => b.closest("[data-rl]").dataset.rl;
    sur("[data-rl-envoyer]", b => { const a = b.closest("[data-rl]"), x = legendesCarte(a); if (x.change) { msgPres(repereBouton(b), t("con.rl.modifiee"), true); msg(t("con.rl.modifiee")); return; }
      agir(async () => { const r = await D.adminEnvoyerAuClient(rlId(b)); return t(r && r.etat === "deja" ? "con.rl.deja" : "con.rl.envoye"); }, null, b); });
    vue.querySelectorAll("[data-rl]").forEach(suivreCommune);
    sur("[data-rl-reprendre]", b => { const a = b.closest("[data-rl]"); a.querySelectorAll("[data-rl-res]").forEach(z => { z.value = ""; }); msg(t("con.rl.repris")); });
    sur("[data-rl-corriger]", b => { const a = b.closest("[data-rl]"), x = legendesCarte(a);
      if (x.anciennes.length) { const m = t("con.rl.anciennes", { l: I.liste(x.anciennes.map(z => NOM_RESEAU[z.dataset.rlRes] || z.dataset.rlRes)) }); msg(m); msgPres(repereBouton(b), m, true);
        const d = a.querySelector("details.rl-reseaux"); if (d) d.open = true; x.anciennes[0].focus(); return; }
      agir(async () => { await D.adminCorrigerLegende(rlId(b), x.legende, x.legendes); return t("con.rl.corrige"); }, null, b); });
    sur("[data-rl-refaire]", b => { if (!window.confirm(t(b.dataset.rlRefaire === "montage" ? "con.rl.refaire.confirmer.montage" : "con.rl.refaire.confirmer"))) return;
      agir(async () => { const r = await D.adminRefaireContenu(rlId(b)); return t(r && r.mecanisme === "montage" ? "con.rl.refait.montage" : "con.rl.refait", { n: (r && r.contenus_effaces) || 1 }); }, null, b); });
    sur("[data-typo-enregistrer]", b => { const z = b.closest("[data-typo]"), p = {}; z.querySelectorAll("[data-ty]").forEach(i => { p[i.dataset.ty] = i.value.trim(); });
      agir(async () => { await D.adminReglerTypo(z.dataset.typo, p); return t("con.typo.ok"); }, null, b); });
    sur("[data-relecture]", i => agir(async () => { const r = await D.adminReglerRelecture(cidDe(i), i.checked); return t(r.relecture_equipe ? "con.rl.active" : "con.rl.coupee", { n: r.en_relecture || 0 }); }));
    // Dépôts vidéo, mise en route, options
    sur("[data-relancer]", b => agir(() => D.adminRelancerMontage(b.closest("[data-depot]").dataset.depot), t("con.relance.ok"), b));
    // « Google vérifié » : action complète (verifier). « Metricool vérifié » ne reste que pour une offre à réseaux sans réseau social retenu.
    sur("[data-mer]", b => b.dataset.mer === "google" ? verifier(b, "google")
      : agir(async () => { await D.adminMiseEnRoute(cidDe(b), b.dataset.mer, "fait"); return t("con.mer.fait.ok", { x: t("con.mer.nom." + b.dataset.mer) }); }, null, b));
    // « Accès vérifié » (Comptes, ou « Instagram vérifié »… dans la mise en route) et « Accès retiré ».
    sur("[data-acces]", b => { const r = b.dataset.acces, res = NOM_RESEAU[r] || r; if (b.dataset.oui === "1") { verifier(b, r); return; }
      if (!window.confirm(t("con.acces.confirmer", { res }))) return;
      agir(async () => { await D.adminAccesReseau(cidDe(b), r, false); return t("con.acces.retire", { res }); }, null, b); });
    // Étape cochée par erreur : remise « à faire » (admin_mise_en_route, état « a_faire ») ; les accès de l'étape notés vérifiés sont notés retirés,
    // sinon la base (et la démonstration) la recocheraient au premier passage. La date de départ de la garantie n'est pas effacée (Garanties).
    sur("[data-mer-annuler]", b => { const cid = cidDe(b), p = b.dataset.merAnnuler, c = (afCtx.cs || []).find(x => x.id === cid) || {}, nom = t("con.mer.nom." + p);
      const lies = window.RENOM_RESEAUX_AUTORISES(c).filter(r => (p === "google" ? r === "google" : RES_SOCIAUX.includes(r)) && ((c.comptes || {})[r] || {}).etat === "connecte");
      if (!window.confirm(p === "google" ? t("con.mer.annuler.google") : lies.length ? t("con.mer.annuler.reseaux", { l: I.liste(lies.map(r => NOM_RESEAU[r])) }) : t("con.mer.annuler.simple", { x: nom }))) return;
      agir(async () => { for (const r of lies) await D.adminAccesReseau(cid, r, false); await D.adminMiseEnRoute(cid, p, "a_faire"); return t("con.mer.annule", { x: nom }); }, null, b); });
    // Étape réseaux (27/10/2026, branche nuit-emails) : l'équipe note l'envoi du lien de connexion (admin_lien_reseaux).
    sur("[data-mer-lien]", b => agir(async () => { await D.adminLienReseaux(cidDe(b), true); return t("con.mer.lien.ok"); }, null, b));
    // Lot 3 (15/11/2026, revue exploitant : l'option se marquait livrée sans les éléments du client) : « Éléments reçus » d'abord, avec une date
    // saisie (plus de date préremplie) ; « Marquer comme livrée » refusé tant qu'elle manque (la base refuse aussi : bloc « Options : livraison
    // après les éléments reçus », admin_commande_option_livree). Visibilité IA : livrée par « Rapport remis » dans son dossier, jamais ici.
    const refusOpt = (a, k) => { const m = a.querySelector("[data-opt-msg]"); if (m) { m.hidden = false; m.textContent = t(k); } msg(t(k)); };
    sur("[data-opt-elements]", b => { const a = b.closest("article"), d = a.querySelector("[data-opt-date]").value; if (!d) { refusOpt(a, "con.opt.elements.date"); a.querySelector("[data-opt-date]").focus(); return; }
      agir(async () => { const r = await D.adminCommandeOptionElements(a.dataset.opt, d); return t("con.opt.elements.ok", { d: I.dateLongue(r.livraison_prevue_le) }); }, null, b); });
    sur("[data-opt-livree]", b => { const a = b.closest("article"); if (a.querySelector("[data-opt-elements]")) { refusOpt(a, "con.opt.livree.refus"); return; }
      agir(async () => { if (!window.confirm(t("con.opt.livree.confirmer"))) return null; const r = await D.adminCommandeOptionLivree(a.dataset.opt);
      return r.second_test_prevu_le ? t("con.opt.livree.ok.second", { d: I.dateLongue(r.second_test_prevu_le) }) : t("con.opt.livree.ok"); }, null, b); });
    sur("[data-opt-second]", b => agir(async () => { await D.adminCommandeOptionSecondTest(b.closest("article").dataset.opt); return t("con.opt.second.ok"); }, null, b));
    sur("[data-opt-rattacher]", b => { const a = b.closest("article"), s_ = a.querySelector("[data-opt-commerce]"), cid = s_ && s_.value; if (!cid) { msg(t("con.opt.choisir.dabord")); return; }
      agir(async () => { await D.adminCommandeOptionRattacher(a.dataset.opt, cid); return t("con.opt.rattacher.ok", { c: ((afCtx.cs || []).find(c => c.id === cid) || {}).nom || "" }); }, null, b); });
  }

  // ================= Clients : la liste des commerces (triée par santé), la fiche de chaque client, « Nouveau client » et le journal de tous les clients.
  async function clients() {
    const l = (await D.adminCommerces()).sort((a, b) => (RANG[(a.sante || {}).niveau] ?? 3) - (RANG[(b.sante || {}).niveau] ?? 3) || a.nom.localeCompare(b.nom));
    vue.innerHTML = `${entete(t("con.entree.clients"), t("con.commerces.chapo"))}
      <div class="actions"><a class="bouton" href="#/nouveau" id="nouveau-client">${t("con.nouveau.client")}</a><a class="bouton second" href="#/journal">${t("con.journal.tous")}</a></div>
      <section class="carte tableau" id="clients"><table class="tab"><thead><tr><th>${C_("commerce")}</th><th>${C_("sante")}</th><th>${C_("offre")}</th><th>${C_("mois")}</th><th>${C_("alertes")}</th><th>${C_("etat")}</th></tr></thead><tbody>${l.map(c => {
      const k = c.compteur || {};
      return `<tr data-id="${e(c.id)}"><td data-l="${C_("commerce")}"><p class="fort"><a href="#/client/${encodeURIComponent(c.id)}" data-client="${e(c.id)}">${e(c.nom)}</a></p><p class="note">${e(METIERS[c.metier] || "")}${c.ville ? ", " + e(c.ville) : ""}</p></td>
        <td data-l="${C_("sante")}">${sante(c.sante)}</td><td data-l="${C_("offre")}">${e(I.offre(c.offre_id))}</td>
        <td data-l="${C_("mois")}"><p>${t("con.pub.sur", { a: k.publications_utilisees, b: k.publications_plafond })}</p>${+k.videos_plafond > 0 ? `<p>${t("con.vid.sur", { a: k.videos_utilisees, b: k.videos_plafond })}</p>` : ""}</td>
        <td data-l="${C_("alertes")}"><span class="${c.alertes ? "fort" : ""}">${c.alertes}</span></td>
        <td data-l="${C_("etat")}"><span class="etat${c.en_pause ? "" : " actif"}">${t(c.en_pause ? "con.en.pause" : "con.actif")}</span></td></tr>`; }).join("")}</tbody></table></section>`;
  }
  // Fiche d'un client : état et offre, santé et mise en route, accès aux réseaux, style et photos, garanties (délais, mois offerts, réseaux retenus,
  // délégation, objectif interne), options, dépôts vidéo et journal de CE client. Mêmes actions qu'avant, aux mêmes fonctions de la base.
  // Mise en route claire (27/10/2026) : nom du commerce à confirmer (aucune demande d'avis ne part avant), fiche Google à créer ou récupérer
  // (la garantie démarre à sa vérification par Google). Rien sans le bloc SQL (colonnes absentes).
  const merClient = c => !("nom_confirme_le" in c) ? "" : `${c.nom_confirme_le ? "" : `<div class="pile serre" id="nom-a-confirmer"><p class="fort">${t("con.nom.a.confirmer")}</p>
      <div class="f"><label for="nom-console">${t("con.nom.lib")}</label><input id="nom-console" type="text" maxlength="120" value="${e(c.nom)}"></div><button type="button" class="bouton second petit" data-a="nom">${t("con.nom.confirmer")}</button></div>`}
    ${c.fiche_google_demande_le && !c.fiche_google_verifiee_le ? `<div class="pile serre" id="fiche-a-creer"><p class="fort">${t(c.fiche_google_cas === "pas_a_mon_nom" ? "con.fiche.recuperer" : "con.fiche.creer", { d: I.date(c.fiche_google_demande_le) })}</p>
      <div class="f etroit"><label for="fiche-verif">${t("con.fiche.verifiee.lib")}</label><input id="fiche-verif" type="date"></div><button type="button" class="bouton second petit" data-a="fiche-verifiee">${t("con.fiche.verifiee")}</button></div>`
    : c.fiche_google_verifiee_le ? `<p class="note">${t("con.fiche.verifiee.le", { d: I.date(c.fiche_google_verifiee_le) })}</p>` : ""}`;
  // Fiche Google de chaque commerce (28/10/2026, bloc SQL « Fiche Google du client venu du site et photos hors sujet ») : état, lien collé par le
  // client (à ouvrir pour trouver la fiche), identifiant de lieu à poser ou corriger (admin_fiche_google_lieu). Sans le bloc SQL : rien.
  const FG = window.RENOM_FICHE;
  // v49 (13/11/2026, retour de PJ : le client de « Comme Chez Fleur » a collé un lien de recherche Google, inutilisable, alors que son place_id était
  // déjà bon) : fiche reconnue (place_id valide, rien à identifier) : « Fiche identifiée : <nom> » et « Voir sur Google Maps » (lien par place_id) pour
  // vérifier d'un coup d'œil ; le lien du client est dit « pas utilisé : l'identifiant suffit » ; le champ de l'identifiant passe derrière
  // « Corriger l'identifiant ». Sans place_id : ce qu'il faut faire, champ ouvert.
  const mapsPlace = id => "https://www.google.com/maps/place/?q=place_id:" + encodeURIComponent(id);
  const ligneFiche = c => { if (!FG.sql(c)) return ""; const et = FG.etat(c), ok_ = et === "reconnue" && FG.ID.test(c.google_place_id || "");
    const lienClient = c.fiche_google_lien ? `<p class="note casse">${t("con.fg.lien")} <a href="${e(c.fiche_google_lien)}" target="_blank" rel="noopener" translate="no" id="fg-lien-client">${e(c.fiche_google_lien)}</a></p>` : "";
    const champ = `<div class="f"><label for="fg-id">${t("con.fg.id.lib")}</label><input id="fg-id" type="text" autocomplete="off" maxlength="500" value="${e(c.google_place_id || "")}" aria-describedby="fg-aide" translate="no">
        <p class="aide" id="fg-aide">${t("con.fg.aide")}${c.google_place_id && c.google_place_id_source ? " " + t("con.fg.source." + c.google_place_id_source) : ""}</p></div>
      <button type="button" class="bouton second petit" data-a="fiche-lieu">${t("con.fg.enregistrer")}</button>`;
    const reliee = "google_location_id" in c ? `<p class="note" id="fg-reliee" data-fiche-reliee="${/^locations\/[0-9]+$/.test(c.google_location_id || "") ? 1 : 0}">${/^locations\/[0-9]+$/.test(c.google_location_id || "")
        ? t("con.fg.reliee", { l: `<span class="casse" translate="no">${e(c.google_location_id)}</span>` }) : t("con.fg.non.reliee")}</p>` : "";
    return `<div class="pile serre" id="client-fiche-google"><h3>${t("con.fg.titre")}</h3>${aide("fiche", nowFiche(c))}
      ${ok_ ? `<p class="fort" data-fiche-identifiee>${t("con.fg.identifiee", { n: e(c.nom) })}</p><p><a class="bouton second petit" href="${e(mapsPlace(c.google_place_id))}" target="_blank" rel="noopener" id="fg-maps">${t("con.fg.maps")}</a></p>` : ""}
      <p class="note" data-etat-fiche="${e(et)}">${t("con.fg.etat." + et)}</p>${reliee}
      ${ok_ ? `${c.fiche_google_lien ? `<p class="note" data-lien-inutile>${t("con.fg.lien.inutile")}</p>` : ""}<details class="repliable sous" id="fg-corriger"><summary>${t("con.fg.corriger")}</summary>${lienClient}${champ}</details>`
        : `<p class="note fort" data-fiche-a-faire>${t(c.fiche_google_lien ? "con.fg.afaire.lien" : "con.fg.afaire")}</p>${lienClient || `<p class="note">${t("con.fg.aucun.lien")}</p>`}${champ}`}</div>`; };
  // 26/10/2026 : « Avis à traiter » (la file des avis de CE client, mêmes cartes et mêmes actions que dans « À faire ») ; #/client/<id>/avis y descend.
  // Votre contact (31/10/2026) : un formulaire pour tous les commerces, un pour ce commerce (prioritaire). Prénom vide : réglage retiré.
  // WhatsApp de l'équipe (lot 6 B, 15/11/2026, revue exploitant : « personne n'est prévenu quand un commerçant appuie sur le bouton ») : les numéros
  // qui reçoivent « À appeler » tout de suite (même la nuit) et le rappel de 17 h si l'appel n'est pas marqué fait (bloc SQL « Équipe prévenue sur
  // WhatsApp », workflow n8n renom-whatsapp). Lecture impossible (bloc pas encore collé) : la phrase le dit, pas de formulaire.
  const formEquipeWa = l => { if (l == null) return `<h2>${t("con.eqwa.titre")}</h2><p class="note" data-eqwa-absent>${t("con.eqwa.absent")}</p>`;
    const lignes = [...l, ...Array.from({ length: Math.max(1, 3 - l.length) }, () => ({}))].slice(0, 5);
    // Replié (cockpit compact) avec les prénoms dans le titre ; ouvert d'office quand aucun numéro n'est réglé.
    return `<details class="eqwa repliable"${l.length ? "" : " open"}><summary><h2>${t("con.eqwa.titre")}</h2><span class="note">${l.length ? e(I.liste(l.map(x => x.prenom))) : t("con.eqwa.aucun")}</span></summary><p class="note">${t("con.eqwa.chapo")}</p><form id="equipe-wa" class="pile serre" novalidate>${lignes.map((x, i) => `<div class="champs deux" data-eq-ligne><div class="f"><label for="eq-p-${i}">${t("con.contact.prenom")}</label><input id="eq-p-${i}" type="text" maxlength="40" autocomplete="off" data-eq-prenom value="${e(x.prenom || "")}"></div>
      <div class="f"><label for="eq-n-${i}">${t("con.contact.tel")}</label><input id="eq-n-${i}" type="tel" inputmode="tel" autocomplete="off" data-eq-numero value="${e(x.numero ? window.RENOM_WHATSAPP.lisible(x.numero) : "")}" placeholder="+32 470 12 34 56"></div></div>`).join("")}
      <p class="aide">${t("con.eqwa.aide")}</p><button class="bouton second petit" type="submit">${t("enregistrer")}</button></form></details>`; };
  const formContact = (id, x, titre) => `<form id="${id}" class="pile serre" novalidate><h3>${e(titre)}</h3><div class="champs deux"><div class="f"><label for="${id}-prenom">${t("con.contact.prenom")}</label><input id="${id}-prenom" type="text" maxlength="40" autocomplete="off" value="${e((x || {}).prenom || "")}"></div>
      <div class="f"><label for="${id}-tel">${t("con.contact.tel")}</label><input id="${id}-tel" type="tel" inputmode="tel" autocomplete="off" value="${e((x || {}).telephone ? window.RENOM_WHATSAPP.lisible(x.telephone) : "")}" placeholder="+33 6 12 34 56 78"></div></div>
      <div class="f"><label for="${id}-photo">${t("con.contact.photo")}</label><input id="${id}-photo" type="url" inputmode="url" maxlength="500" autocomplete="off" value="${e((x || {}).photo || "")}"><p class="aide">${t("con.contact.aide")}</p></div>
      <button class="bouton second petit" type="submit">${t("enregistrer")}</button></form>`;
  // ---------------- Aide de chaque bloc de la fiche client (11/11/2026, demande de PJ : « au moins une phrase ou deux explicatives dans chaque partie…
  // je ne sais pas si c'est moi ou le client »). Trois lignes au plus, même style que les textes d'aide : à quoi ça sert, qui le fait, ce que vous
  // faites maintenant. « Maintenant » suit l'état réel lu ici (mise en route, accès, fiche Google, dates de la garantie, lien d'avis...). Textes :
  // con.ai.* de i18n.js. Chaque phrase décrit ce que fait le code (schema.sql, workflows n8n) ; un texte vide n'est pas affiché.
  // v46 (relecture « exploitation » : trop de texte) : l'aide de chaque bloc tient en UNE ligne repliable ; la prochaine action de la fiche est dans la
  // bannière du haut ; les explications longues sont dans le Mode d'emploi.
  const aide = (cle, now, o = {}) => { const tx = k => o[k] !== undefined ? o[k] : I.a("con.ai." + cle + "." + k) ? t("con.ai." + cle + "." + k) : "";
    const l = [["sert", tx("sert")], ["qui", tx("qui")], ["now", now || ""]].filter(([, x]) => x);
    return l.length ? `<details class="aide-bloc" data-aide="${cle}"><summary>${t("con.ai.lib")}</summary>${l.map(([k, x]) => `<p class="note"${k === "now" ? " data-aide-now" : ""}><span class="aide-lib">${t("con.ai." + k)}</span> ${x}</p>`).join("")}</details>` : ""; };
  const H24 = 24 * 3600000;
  const nowEtat = c => t(c.en_pause ? "con.ai.etat.pause" : c.metier === "autre" ? "con.ai.etat.autre" : "con.ai.etat.defaut");
  const nowSante = s_ => !s_ ? "" : t("con.ai.sante." + (["vert", "orange", "rouge"].includes(s_.niveau) ? s_.niveau : "orange"));
  const nowComptes = c => { const off = window.RENOM_RESEAUX_AUTORISES(c).filter(r => ((c.comptes || {})[r] || {}).etat !== "connecte");
    return off.length ? t("con.ai.comptes.off", { l: off.map(r => NOM_RESEAU[r] || e(r)).join(", ") }) : t("con.ai.comptes.on"); };
  const nowFiche = c => { const et = FG.etat(c), reliee = /^locations\/[0-9]+$/.test(c.google_location_id || "");
    return t("con.ai.fiche." + (et === "reconnue" ? (reliee || !("google_location_id" in c) ? "reliee" : "reconnue") : et)); };
  const nowStyle = c => { const m = c.marque; return +c.demandes_style ? t("con.ai.style.demande") : !(m && m.verrouille) ? t("con.ai.style.valider") : t(c.photos_autorisees_le ? "con.ai.style.ok" : "con.ai.style.sans.photos"); };
  // v51 : sans photo utilisable mais avec un fichier refusé, « une photo utilisable (le fichier reçu a été refusé) » au lieu de « les premières photos ».
  const nowDelais = (g, o, phs) => { if (!g) return t("con.ai.delais.aucun");
    const manquePhotos = photosUtilisables(phs) === 0 && photosRefusees(phs) ? t("con.ai.delais.manque.photos_refusees") : t("con.ai.delais.manque.photos");
    if (!g.depart) { const l = [!g.acces_remis_le ? t("con.ai.delais.manque.acces") : "", o.reseaux_sociaux !== false && !g.photos_recues_le ? manquePhotos : ""].filter(Boolean);
      return l.length ? t("con.ai.delais.attente", { l: I.liste(l) }) : t("con.ai.delais.ok"); }
    return g.fiche && !g.fiche.fait_le && g.fiche.echeance ? t("con.ai.delais.fiche", { d: dh(g.fiche.echeance) }) : t("con.ai.delais.ok"); };
  const nowRet = (c, o) => !o.reseaux_sociaux ? t("con.ai.ret.google") : t("con.ai.ret.now") + (o.delegation && !c.delegation_signee_le ? " " + t("con.ai.ret.accord") : "");
  const nowVideos = l => !l.length ? t("con.ai.videos.aucun") : l.some(d => relancable(d) || d.statut === "refuse") ? t("con.ai.videos.bloque") : t("con.ai.videos.ok");
  const nowLien = c => t(String(c.lien_avis || "").trim() ? "con.ai.lien.ok" : /^[A-Za-z0-9_-]+$/.test(c.google_place_id || "") ? "con.ai.lien.place" : "con.ai.lien.aucun");
  const nowContact = x => { const k = x && x.commerce && x.commerce.prenom ? x.commerce : x && x.global && x.global.prenom ? x.global : null, W = window.RENOM_WHATSAPP;
    return t("con.ai.contact.voit", { p: k ? e(k.prenom) + (k.telephone ? ", " + e(W ? W.lisible(k.telephone) : k.telephone) : "") : "Pierre-Jean, +33 6 99 08 05 39" }); };
  // Métier (11/11/2026, fonction SQL admin_metier) : un client venu du paiement en ligne est créé en « Autre commerce ». Sans la fonction (adaptateur
  // sans adminMetier), le choix n'est pas montré.
  const choixMetier = c => !D.adminMetier ? "" : `<div class="etat-col" id="metier-zone"><label for="metier-client">${t("con.metier.lib")}</label><select id="metier-client">${Object.entries(METIERS).map(([k2, x]) => `<option value="${k2}"${c.metier === k2 ? " selected" : ""}>${e(x)}</option>`).join("")}</select><button type="button" class="bouton second petit" data-a="metier">${t("con.metier.enregistrer")}</button></div>`;
  // Numéro WhatsApp du client (v47) : lisible, avec la date de l'accord ; sinon « WhatsApp manquant ».
  // v48 (12/11/2026, demande de PJ : « je veux pouvoir saisir moi-même le numéro quand je l'ai ») : présenté comme Offre, Pays et Métier : libellé,
  // champ prérempli, case d'accord de l'équipe dessous (obligatoire, jamais précochée : l'accord est celui du client, recueilli par l'équipe), bouton
  // « Enregistrer le WhatsApp » (admin_regler_whatsapp : mêmes règles que la case du client, journal WHATSAPP_SAISI_PAR_EQUIPE). « Effacer le
  // numéro » : discret, avec confirmation. Sans adminReglerWhatsapp (adaptateur ancien) : l'affichage de la v47 seul.
  // v50 (13/11/2026, retour du gérant : la case décochée faisait croire que l'accord manquait) : numéro déjà enregistré avec accord, « Numéro
  // enregistré · Accord donné le … » et la case cachée ; elle n'apparaît (obligatoire) que si le champ désigne un autre numéro (waChange). Même numéro :
  // « Enregistrer » n'appelle pas la base et dit « déjà enregistré ».
  const blocWhatsapp = c => { const W = window.RENOM_WHATSAPP, lis = n => W ? W.lisible(n) : n, actif = waActif(c), ex = W ? W.exemple(c.pays) : "+33 6 12 34 56 78";
    const ouvrir = actif ? `<a class="casse" href="https://wa.me/${e(String(c.whatsapp_numero).replace(/^\+/, ""))}" target="_blank" rel="noopener" translate="no">${t("con.wa.ouvrir")}</a>` : "";
    const etat = actif ? `<p class="note">${ouvrir} · ${t("con.wa.accord", { d: I.date(c.whatsapp_accord_le) })}</p>` : `<p class="fort" data-wa-manquant>${t("con.wa.manquant")}</p>`;
    if (!D.adminReglerWhatsapp) return `<div class="etat-col" id="client-wa" data-wa="${actif ? "actif" : "manquant"}"><p class="note">${t("con.wa.lib")}</p>${actif ? `<p class="casse fort" translate="no">${e(lis(c.whatsapp_numero))}</p>` : ""}${etat}</div>`;
    return `<div class="etat-col" id="client-wa" data-wa="${actif ? "actif" : "manquant"}"><label for="wa-client-num">${t("con.wa.lib")}</label>
      <input id="wa-client-num" type="tel" inputmode="tel" autocomplete="off" maxlength="30" value="${e(c.whatsapp_numero ? lis(c.whatsapp_numero) : "")}" placeholder="${e(ex)}" aria-describedby="wa-client-aide" translate="no">
      <p class="aide" id="wa-client-aide">${t("con.wa.aide", { ex: e(ex) })}</p>${actif ? `<p class="fort" data-wa-enregistre>${t("con.wa.enregistre", { d: I.date(c.whatsapp_accord_le) })}</p><p class="note">${ouvrir.replace('class="casse"', 'class="casse lien-wa"')}</p>` : etat}
      <label class="option" id="wa-accord-zone"${actif ? " hidden" : ""}><input type="checkbox" id="wa-client-accord"><span>${t("con.wa.accord.equipe")}</span></label>
      <button type="button" class="bouton second petit" data-a="whatsapp">${t("con.wa.enregistrer")}</button>${actif ? `<button type="button" class="lien recours" data-a="wa-effacer">${t("con.wa.effacer")}</button>` : ""}</div>`; };
  // ---------------- Prochaine action (v46, 11/11/2026 ; relecture « exploitation » : « aucune prochaine action unique ») : UNE phrase tout en haut de la
  // fiche, le responsable d'abord (VOUS, CLIENT, ROBOT), au plus un bouton. Les règles de l'équipe passent dans l'ordre de PRIORITE ci-dessous (la
  // première qui s'applique gagne). Sinon, ce qu'on attend du client ou du robot, avec la date avant laquelle il n'y a rien à faire : pour le client, sa
  // date d'appel, création + J_APPEL jours (même seuil que la carte « Mise en route » de À faire et que l'alerte MISE_EN_ROUTE_BLOQUEE), ou lien
  // Metricool + 72 h (il expire à 71 h) ; pour le robot des fiches Google, accès déclaré + 24 h. Date passée : la tâche du client devient « écrivez-lui sur WhatsApp ».
  const J_APPEL = 5, H72 = 72 * 3600000;
  function prochaineAction(c, g, jl, avis = [], phs = null) {
    const m = c.sante && c.sante.mise_en_route, pts = Object.fromEntries(((m && m.points) || []).map(x => [x.point, x])), o = OFFRES[c.offre_id] || {};
    const maintenant = Date.now(), appel = c.cree_le ? Date.parse(c.cree_le) + J_APPEL * 864e5 : maintenant, gg = pts.google, rr = pts.metricool;
    const aller = (id, cle) => `<button type="button" class="bouton second petit" data-aller="${e(id)}">${t("con.pa.b." + cle)}</button>`;
    const attentes = [];
    if (pts.compte && pts.compte.etat !== "fait") attentes.push({ qui: "client", k: "compte", d: appel });
    if (gg && gg.etat === "declare") attentes.push({ qui: "robot", k: "google", d: (gg.maj ? Date.parse(gg.maj) : maintenant) + H24 });
    else if (gg && gg.etat === "a_faire") attentes.push({ qui: "client", k: "google", d: appel });
    if (rr && rr.etat === "a_faire" && rr.lien_envoye_le) attentes.push({ qui: "client", k: "reseaux", d: Date.parse(rr.lien_envoye_le) + H72, v: { d: I.date(rr.lien_envoye_le) } });
    if (pts.demarrage && pts.demarrage.etat !== "fait") attentes.push({ qui: "client", k: "questions", d: appel, v: { n: nbReponses5(c) } });   // les 5 questions (la 6e, réseaux, est facultative)
    if (!c.demarrage_fini && !waActif(c)) attentes.push({ qui: "client", k: "whatsapp", d: appel });   // numéro obligatoire, demandé à la fin du démarrage
    // v51 : horloge vide alors qu'un fichier est arrivé et a été refusé : « renvoyer une photo utilisable (1 fichier refusé) ».
    if (!(g && g.photos_recues_le)) { const nr = photosUtilisables(phs) === 0 ? photosRefusees(phs) : 0;
      attentes.push(nr ? { qui: "client", k: "photos_refusees", d: appel, v: { f: nr } } : { qui: "client", k: "photos", d: appel }); }
    const PRIORITE = [
      // Avis à traiter par l'équipe (garantie des 24 h) : avant tout le reste, sinon la bannière dirait « Rien à faire » avec un avis sensible ouvert.
      // Lot 4 B : un avis retenu (« Appelez-moi avant de publier ») d'abord : appeler le commerçant (aucune échéance tant que l'appel n'est pas fait).
      ["avis", () => avis.length > 0 && (avis.some(a => a.retenue_le) ? { texte: t("con.pa.avis.appel", { n: avis.filter(a => a.retenue_le).length }), bouton: aller("client-avis", "avis") } : { texte: t(avis.some(a => a.sensible) ? "con.pa.avis.sensible" : "con.pa.avis", { n: avis.length, d: dh(avis.map(a => a.echeance).filter(Boolean).sort()[0] || Date.now()) }), bouton: aller("client-avis", "avis") })],
      ["pause", () => c.en_pause && { texte: t("con.pa.pause"), bouton: aller("client-etat", "etat") }],
      ["fiche", () => "nom_confirme_le" in c && !c.nom_confirme_le && { texte: t("con.pa.fiche"), bouton: aller("nom-console", "fiche") }],
      ["metier", () => metierAVerifier(c, jl) && { texte: t("con.pa.metier"), bouton: aller("metier-client", "fiche") }],
      // Démarré sans numéro WhatsApp (ancien client, ou accord retiré dans Notifications) : à demander au client (11/11/2026).
      ["whatsapp", () => !c.en_pause && c.demarrage_fini && !waActif(c) && { texte: t("con.pa.wa"), bouton: aller("wa-client-num", "wa") }],
      // Accès Google (v48) : tant que la fiche n'est pas arrivée, CLIENT ou ROBOT (attentes ci-dessus) ; VOUS seulement si le robot ne peut pas faire
      // son travail (muet depuis plus de 2 h, alerte « Fiche Google à relier » de ce client, invitation annoncée sans identifiant ni lien de fiche),
      // ou, passé le délai, pour écrire au client sur WhatsApp (google_24h, appeler).
      ["google_robot", () => gg && gg.etat !== "fait" && robotGoogle().muet && { texte: t("con.pa.google.muet", { h: dh(robotGoogle().ms) }), bouton: aller("mer-google-auto", "mer") }],
      ["google_alerte", () => gg && gg.etat !== "fait" && alertesGoogle(c).propres.length > 0 && { texte: t("con.pa.google.alerte"), bouton: aller("fg-id", "fg") }],
      ["google_sans_id", () => gg && gg.etat === "declare" && sansIdGoogle(c) && { texte: t("con.pa.google.sans.id"), bouton: aller("fg-id", "fg") }],
      ["google_24h", () => gg && gg.etat === "declare" && gg.maj && maintenant - Date.parse(gg.maj) > H24 && { texte: t("con.pa.google.vieux", { d: dh(gg.maj) }), bouton: "" }],
      ["reseaux_declares", () => rr && rr.etat === "declare" && { texte: t("con.pa.reseaux.declare"), bouton: aller("mer-etapes", "mer") }],
      ["lien_metricool", () => rr && rr.etat === "a_faire" && "lien_envoye_le" in rr && !rr.lien_envoye_le && { texte: t("con.pa.lien"), bouton: `<button type="button" class="bouton second petit" data-mer-lien data-cid="${e(c.id)}">${t("con.mer.lien.bouton")}</button>` }],
      ["blogid", () => o.reseaux_sociaux && !c.metricool_blog_id && { texte: t("con.pa.blog"), bouton: aller("mc-" + c.id, "blog") }],
      ["appeler", () => { const l = attentes.filter(a => a.qui === "client" && maintenant >= a.d);
        return l.length > 0 && { texte: t("con.pa.appeler", { l: I.liste(l.map(a => t("con.pa.a." + a.k, a.v))), d: I.date(Math.min(...l.map(a => a.d))) }), bouton: "" }; }],
      ["style", () => (+c.demandes_style > 0 || !(c.marque && c.marque.verrouille)) && { texte: t(+c.demandes_style > 0 ? "con.pa.style.demande" : "con.pa.style"),
        bouton: `<a class="bouton second petit" href="${I.lien("console.html")}#/style/${encodeURIComponent(c.id)}" data-style="${e(c.id)}">${t("con.pa.b.style")}</a>` }],
      ["fiche_optimisee", () => g && g.fiche && !g.fiche.fait_le && g.fiche.echeance && { texte: t("con.pa.optimiser", { d: dh(g.fiche.echeance) }), bouton: aller("client-garanties", "garanties") }],
    ];
    for (const [regle, f] of PRIORITE) { const r = f(); if (r) return { qui: "vous", regle, ...r }; }
    if (attentes.length) { attentes.sort((a, b) => a.d - b.d); const qui = attentes[0].qui, l = attentes.filter(a => a.qui === qui);
      return { qui, regle: "attente", texte: t(qui === "robot" ? "con.pa.robot" : "con.pa.attente", { d: qui === "robot" ? dh(l[0].d) : I.date(l[0].d), l: I.liste(l.map(a => t("con.pa.c." + a.k, a.v))) }), bouton: "" }; }
    return { qui: "robot", regle: "fini", texte: t("con.pa.fini"), bouton: "" };
  }
  const banniere = (c, pa) => `<section class="carte prochaine" id="prochaine-action" data-qui="${pa.qui}" data-regle="${pa.regle}"><h2 class="prochaine-lib">${t("con.pa.titre")}</h2>
      <p class="prochaine-phrase"><span class="pastille" data-pastille>${t("con.pa.qui." + pa.qui)}</span> ${pa.texte}</p>${pa.bouton ? `<div class="actions">${pa.bouton}</div>` : ""}
      ${dernierFait && dernierFait.cid === c.id ? `<p class="note fait-recent" id="fait-recent">${t("con.fait.ligne", { h: I.heure(dernierFait.h), x: e(dernierFait.x) })}</p>` : ""}</section>`;
  // ---------------- Dernières actions sur ce client (v46, retour de PJ : « quand on revient, on n'a pas le récapitulatif ») : les 5 dernières lignes du
  // journal de CE client (lu à part, adminJournalClient), lisibles : quoi, quand, qui (console, robot ou client, quand le détail ou le type le dit),
  // puis le journal complet replié. Chaque geste de la fiche redessine la fiche : sa ligne apparaît en tête.
  const QUI_PAR = { administrateur: "console", console: "console", equipe: "console", automatique: "robot", recherche: "robot", renomia: "robot", commercant: "client", client: "client", espace: "client" };
  const TYPES_CONSOLE = ["MISE_EN_ROUTE", "MISE_EN_ROUTE_LIEN_RESEAUX", "MISE_EN_PAUSE", "REPRISE", "PAYS_COMMERCE", "METIER_COMMERCE", "RESEAUX_RETENUS", "METRICOOL_MARQUE_NOTEE"];
  const quiJournal = x => { const p = ((x.detail && typeof x.detail === "object" ? x.detail : {}).par || "").toLowerCase();
    // Lot 6 B (revue exploitant : « · automatique » sur une réponse publiée à la main par l'équipe) : admin_avis_publie écrit par « renomia » avec
    // depuis « escalade » ou « humain » (file de l'équipe) : c'est notre équipe, comme le dit le CSV.
    if (x.type === "AVIS_PUBLIE" && ["escalade", "humain"].includes(((x.detail || {}).depuis || ""))) return "console";
    if (x.type === "COMMERCE_CREE") return (x.detail || {}).origine === "paiement_en_ligne" ? "robot" : "console";   // paiement en ligne : créé par le robot (client_en_ligne)
    return QUI_PAR[p] || (TYPES_CONSOLE.includes(x.type) ? "console" : x.type === "MISE_EN_ROUTE_DECLAREE" ? "client" : ""); };
  const resumeJournal = x => { const d = x.detail && typeof x.detail === "object" ? x.detail : {}, pt = d.point && I.a("con.mer.nom." + d.point) ? t("con.mer.nom." + d.point) : e(d.point || "");
    if (x.type === "MISE_EN_ROUTE") return t("con.hist.mer", { p: pt, e: I.a("con.hist.etat." + d.etat) ? t("con.hist.etat." + d.etat) : e(d.etat || "") });
    const plus = x.type === "MISE_EN_ROUTE_DECLAREE" ? pt : /^ACCES_RESEAU_/.test(x.type) ? NOM_RESEAU[d.reseau] || e(d.reseau || "") : x.type === "PAYS_COMMERCE" ? (I.a("con.pays." + d.pays) ? t("con.pays." + d.pays) : e(d.pays || ""))
      : x.type === "METIER_COMMERCE" ? METIERS[d.apres] || e(d.apres || "") : x.type === "OFFRE_CHANGEE" && d.offre ? e(I.offre(d.offre)) : x.type === "METRICOOL_MARQUE_NOTEE" ? e(d.blog_id || t("con.hist.retire")) : "";
    return e(libelleEtape(x.type)) + (plus ? t("deux.points") + plus : ""); };
  // v48 (12/11/2026, demande de PJ) : « Voir tout l'historique » déplie TOUTES les lignes du journal de ce client (lu par client, 500 au plus), même
  // forme que les 5 dernières : libellé lisible, date, par qui. Le journal complet (tableau filtrable, détail brut) reste replié dessous.
  const ligneHist = x => { const q = quiJournal(x);
    return `<li data-type="${e(x.type)}"><p class="fort">${resumeJournal(x)}</p><p class="note">${dh(x.cree_le)}${q ? ` · <span data-qui="${q}">${t("con.hist.qui." + q)}</span>` : ""}</p></li>`; };
  const blocHistorique = l => `<section class="carte" id="historique-client"><h2>${t("con.hist.titre")}</h2>
      ${l.length ? `<ol class="historique" id="historique-liste">${l.slice(0, 5).map(ligneHist).join("")}</ol>${l.length > 5 ? `<button type="button" class="lien" id="historique-voir-tout" aria-expanded="false" aria-controls="historique-tout">${t("con.hist.voir.tout", { n: l.length })}</button>
      <ol class="historique" id="historique-tout" hidden>${l.slice(5).map(ligneHist).join("")}</ol>` : ""}` : `<p class="note" id="historique-vide">${t("con.hist.vide")}</p>`}
      <details class="repliable sous" id="journal-client"><summary><h3>${t("con.hist.tout", { n: l.length })}</h3></summary>${tableJournal("jc", { csv: true })}</details></section>`;
  // ---------------- Photos et contenus du client (v52, 13/11/2026, constat de PJ sur « Comme Chez Fleur » : « je ne vois qu'un compteur »). Bloc
  // « Photos » : les 20 dernières (adminPhotosClient), vignette par adresse signée créée à l'affichage, date d'envoi, qui l'a envoyée, état en clair ;
  // photo refusée : motif en mots simples et phrase exacte du contrôle de Claude (journal PHOTO_HORS_SUJET, detail.photo). Refus « doute » ou
  // « hors_sujet » : « C'est le logo » (admin_logo_depuis_photo : kit non verrouillé, jamais par-dessus un kit validé ou réglé à la main) et
  // « Accepter quand même » (admin_accepter_photo : rendu relancé sans le contrôle, par le webhook hook_photo_forcee et n8n). Bloc « Contenus » :
  // les 12 derniers visuels (adminContenusClient), état (st.contenu.*), date de publication prévue ; aucun : la vérité et l'étape suivante.
  const etatPhoto = p => p.statut === "refusee" ? (p.refus_motif === "plafond" ? "garde" : p.refus_motif === "logo" ? "logo" : ["doute", "hors_sujet"].includes(p.refus_motif) ? "refusee" : "refusee_legende")
    : p.statut === "traitee" ? "contenu" : p.statut === "en_cours" ? "acceptee" : p.controle_force ? "acceptee_equipe" : "a_controler";
  const CLASSE_ETAT_PHOTO = { contenu: "fait", logo: "fait", refusee: "vous", refusee_legende: "vous" };
  const refusControle = p => p.statut === "refusee" && ["doute", "hors_sujet"].includes(p.refus_motif);
  const cartePhoto = p => { const et = etatPhoto(p), lib = t("con.phc.st." + et), ctl = p.controle && p.controle.detail;
    return `<article data-photo="${e(p.id)}" id="ph-${e(p.id)}" data-etat="${et}"><div class="cadre">${p.url ? `<a href="${e(p.url)}" target="_blank" rel="noopener"><img src="${e(p.url)}" alt="${e(t("con.phc.alt", { d: dh(p.cree_le) }))}" loading="lazy" decoding="async"></a>` : `<span class="note">${t("con.phc.sans.apercu")}</span>`}</div>
      <div class="pile serre"><p><span class="etat-dos${CLASSE_ETAT_PHOTO[et] ? " etat-dos-" + CLASSE_ETAT_PHOTO[et] : ""}">${lib}</span></p>
        <p class="note">${dh(p.cree_le)} · ${t(p.source === "equipe" ? "con.phc.src.equipe" : "con.phc.src.client")}</p>${p.nom_fichier ? `<p class="note casse" translate="no">${e(p.nom_fichier)}</p>` : ""}
        ${et === "refusee" ? `<p class="note">${t("con.phc.motif." + p.refus_motif)}</p>` : et === "refusee_legende" ? `<p class="note">${t("con.phc.motif.legende")}</p>` : ""}
        ${et === "refusee" && ctl ? `<p class="controle" data-controle>${t("con.phc.controle", { x: e(ctl) })}</p>` : ""}
        ${refusControle(p) ? `<div class="actions-photo">${D.adminLogoDepuisPhoto ? `<button type="button" class="bouton second petit" data-a="photo-logo">${t("con.phc.logo")}</button>` : ""}${D.adminAccepterPhoto ? `<button type="button" class="bouton second petit" data-a="photo-accepter">${t("con.phc.accepter")}</button>` : ""}</div>` : ""}</div></article>`; };
  const nowPhotos = phs => !Array.isArray(phs) ? "" : phs.some(refusControle) ? t("con.ai.phc.refus") : !phs.length ? t("con.ai.phc.aucune") : t("con.ai.phc.ok");
  let metierFiche = null;   // lot 4 B : métier du client dont la fiche est ouverte (texte des photos conseillées)
  const blocPhotos = phs => `<section class="carte" id="client-photos"><h2>${t("con.phc.titre")}</h2>${aide("phc", nowPhotos(phs))}
      ${!Array.isArray(phs) ? `<p class="note">${t("con.phc.illisible")}</p>` : !phs.length ? `<p class="texte2" id="photos-vide">${parMetier(t("con.phc.vide"), metierFiche)}</p>`
      : `<p class="note" data-photos-n>${t("con.phc.n", { n: phs.length, u: photosUtilisables(phs) })}${phs.length > 20 ? " " + t("con.phc.plus", { n: phs.length }) : ""}</p><div class="galerie">${phs.slice(0, 20).map(cartePhoto).join("")}</div>`}</section>`;
  const ICONE_VIDEO = '<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M10 9.5v5l4.5-2.5z"></path></svg>';
  // Musique tendance posée par réseau (16/11/2026, contenus.musique.plateforme) : « Instagram : titre, artiste ».
  const musiqueContenu = m => { if (!m || typeof m !== "object") return ""; const l = ["instagram", "tiktok"].filter(r => m[r] && m[r].titre)
      .map(r => `${NOM_RESEAU[r] || r} : ${e(m[r].titre)}${m[r].artiste ? ", " + e(m[r].artiste) : ""}`);
    return l.length ? `<p class="note" data-musique>${t("con.ctc.musique", { m: l.join(" · ") })}</p>` : ""; };
  // Lot 9d : les textes du commerce (légendes, réponses du démarrage) gardent sa langue ; l'attribut lang le dit (lecteurs d'écran, traduction),
  // comme valider.html et l'espace. ficheLangue : langue du commerce de la fiche ouverte (posée à son affichage).
  let ficheLangue = "fr";
  const carteContenu = x => { const fmt = x.type === "video" ? "video" : x.format === "story" ? "story" : "publication", leg = String(x.legende || "").replace(/\s+/g, " ").trim();
    const date = x.prevu_le ? t(x.statut === "publie" ? "con.ctc.publie" : "con.ctc.prevu", { d: dh(x.prevu_le) }) : t("con.ctc.sans.date");
    return `<article data-contenu="${e(x.id)}" data-format="${fmt}"><div class="cadre ${fmt === "story" ? "c916" : "c45"}">${x.url ? `<a href="${e(x.url)}" target="_blank" rel="noopener"><img src="${e(x.url)}" alt="${e(t("con.ctc.alt." + fmt))}" loading="lazy" decoding="async" data-visuel></a>` : ""}<span class="icone-visuel"${x.url ? " hidden" : ""}>${fmt === "video" ? ICONE_VIDEO : `<span class="note">${t("con.phc.sans.apercu")}</span>`}</span></div>
      <div class="pile serre"><p class="etats-contenu"><span class="etat-dos${["approuve", "programme", "publie"].includes(x.statut) ? " etat-dos-fait" : ""}">${I.a("st.contenu." + x.statut) ? t("st.contenu." + x.statut) : e(x.statut)}</span>${x.ia ? ` <span class="etat-dos" data-badge-ia>${t("con.vic.badge")}</span>` : ""}</p>
        <p class="note">${t("con.ctc.format." + fmt)} · ${date}</p>${musiqueContenu(x.musique)}${leg ? `<p class="legende-courte" lang="${ficheLangue}" translate="no">${e(leg.length > 110 ? leg.slice(0, 107).trimEnd() + "…" : leg)}</p>` : ""}</div></article>`; };
  const videContenus = phs => { const l = Array.isArray(phs) ? phs : [];
    return t(l.some(p => ["a_traiter", "en_cours"].includes(p.statut) && (p.controle_force || p.statut === "en_cours")) ? "con.ctc.vide.cours" : l.some(p => p.statut === "a_traiter") ? "con.ctc.vide.controle"
      : l.some(p => p.statut === "refusee" && p.refus_motif === "plafond") ? "con.ctc.vide.plafond" : "con.ctc.vide.photo"); };
  const nowContenus = (cts, phs) => !Array.isArray(cts) ? "" : !cts.length ? videContenus(phs) : cts.some(x => x.statut === "a_relire") ? t("con.ai.ctc.relire", { n: cts.filter(x => x.statut === "a_relire").length }) : cts.some(x => x.statut === "a_valider") ? t("con.ai.ctc.valider", { n: cts.filter(x => x.statut === "a_valider").length }) : t("con.ai.ctc.ok");
  const blocContenus = (cts, phs) => `<section class="carte" id="client-contenus"><h2>${t("con.ctc.titre")}</h2>${aide("ctc", nowContenus(cts, phs))}
      ${!Array.isArray(cts) ? `<p class="note">${t("con.ctc.illisible")}</p>` : !cts.length ? `<p class="texte2" id="contenus-vide">${videContenus(phs)}</p>`
      : `<p class="note">${t("con.ctc.n", { n: cts.length })}</p><div class="galerie">${cts.map(carteContenu).join("")}</div>`}</section>`;
  // Vidéos IA de ce client (v53, 14/11/2026) : chaque tentative du moteur (journal PRODUIT, clé video_ia, moteur/rendu_cloud.py), lue dans le journal
  // de ce client déjà chargé : date, état (faite, plan B et son motif, coupée), coût estimé et s'il est facturé (« facture » : oui, possible, non).
  // Montré pour une offre avec vidéo IA (moteur/video_ia.json : Premium) ou dès qu'une tentative existe.
  const videosIaDe = jl => (jl || []).filter(j => j.type === "PRODUIT" && j.detail && j.detail.video_ia && typeof j.detail.video_ia === "object")
    .sort((a, b) => String(b.cree_le).localeCompare(String(a.cree_le)));
  const coutIa = y => { const n = y.usd_estime == null || y.usd_estime === "" ? null : Number(y.usd_estime), fact = y.etat === "faite" || y.facture === "oui";
    return y.etat === "desactivee" ? "" : fact ? (n == null ? t("con.vic.cout.inconnu") : t("con.vic.cout", { x: usd(n) })) : y.facture === "possible" && n != null ? t("con.vic.cout.possible", { x: usd(n) }) : t("con.vic.cout.non"); };
  // Accord vidéo IA du client (14/11/2026, CGV art. 11) : « Vidéo IA : accord donné le … » ou « pas d'accord », comme l'autorisation photos :
  // case de l'équipe jamais précochée, admin_regler_accord_video_ia ; accord donné : « Retirer l'accord (demande du client) », avec confirmation.
  // Sans accord, le moteur fait la vidéo sans IA (commerces.video_ia_accord_le, lue par moteur/video_ia.py).
  const ligneAccordIa = c => !D.adminReglerAccordVideoIa ? "" : `<div class="pile serre via-ligne" id="client-via-ligne" data-via="${c.video_ia_accord_le ? "oui" : "non"}"><p class="fort">${c.video_ia_accord_le ? t("con.via.oui", { d: I.date(c.video_ia_accord_le) }) : t("con.via.non")}</p>
    ${c.video_ia_accord_le ? `<p><button type="button" class="lien" id="via-retirer">${t("con.via.retirer")}</button></p>`
    : `<label class="option"><input type="checkbox" id="via-accord"><span>${t("con.via.accord.equipe")}</span></label><div class="actions"><button type="button" class="bouton second petit" id="via-ok">${t("con.via.enregistrer")}</button></div>`}</div>`;
  // Relecture par l'équipe (14/11/2026) : interrupteur du client (commerces.relecture_equipe, vrai par défaut ; admin_regler_relecture) et contenus en
  // attente de relecture, avec le lien vers la file « À relire ».
  const blocRelecture = (c, cts) => { const n = Array.isArray(cts) ? cts.filter(x => x.statut === "a_relire").length : 0, actif = c.relecture_equipe !== false;
    return `<section class="carte" id="client-relecture"><h2>${t("con.rl.bloc.titre")}</h2><p class="note">${t("con.rl.bloc.texte")}</p>
      <label class="option"><input type="checkbox" data-relecture data-cid="${e(c.id)}"${actif ? " checked" : ""}><span>${t("con.rl.interrupteur")}</span></label>
      <p class="note" data-relecture-etat>${t(actif ? "con.rl.etat.on" : "con.rl.etat.off")}</p>
      ${n ? `<p class="fort" data-relecture-n><a href="#/afaire/arelire">${t("con.rl.bloc.n", { n })}</a></p>` : ""}</section>`; };
  // Typographie du réel par client (14/11/2026, décision de PJ ; bloc SQL « Typographie du réel par client », admin_regler_typo). Ordre de source :
  // 1) relevée sur le site web du commerce (à la main : rien n'est lu automatiquement), 2) choisie par le client (sur demande : l'espace ne règle plus
  // les polices depuis le 31/10/2026), 3) déduite de ses supports (carte, flyers, PDF : à la main, non automatisé, note « supports fournis »).
  // Polices de la liste fermée (couples.json) ; surtitre de la carte de fin du réel.
  const SOURCES_TYPO = ["site", "client", "supports", "defaut"];
  const blocTypo = (c, cat) => { if (!cat) return ""; const k = c.marque || {}, id = e(c.id), fam = cat.familles || {}, nomF = x => (fam[x] || {}).nom || x;
    const opt = (l, v) => l.map(x => `<option value="${e(x)}"${x === v ? " selected" : ""}>${e(nomF(x))}</option>`).join("");
    return `<section class="carte" id="client-typo" data-typo="${id}"><h2>${t("con.typo.titre")}</h2><p class="note">${t("con.typo.texte")}</p>
      <p class="fort" data-typo-actuelle>${t("con.typo.actuelle", { a: e(nomF(k.police_titres || "bricolage")), b: e(nomF(k.police_texte || "figtree")) })} · ${t("con.typo.src." + (SOURCES_TYPO.includes(k.source_typo) ? k.source_typo : "aucune"))}</p>
      ${k.typo_note ? `<p class="note" data-typo-note>${e(k.typo_note)}</p>` : ""}${k.supports_fournis ? `<p class="note" data-typo-supports>${t("con.typo.supports.vus")} ${e(k.supports_fournis)}</p>` : ""}
      <details class="repliable sous"><summary><h3>${t("con.typo.modifier")}</h3></summary><div class="pile serre">
        <div class="f"><label for="ty-site-${id}">${t("con.typo.site")}</label><input id="ty-site-${id}" type="url" inputmode="url" maxlength="300" data-ty="site_web" value="${e(c.site_web || "")}"></div>
        <div class="champs deux"><div class="f"><label for="ty-t-${id}">${t("con.typo.titres")}</label><select id="ty-t-${id}" data-ty="police_titres">${opt(Object.keys(fam), k.police_titres)}</select></div>
          <div class="f"><label for="ty-x-${id}">${t("con.typo.texte.police")}</label><select id="ty-x-${id}" data-ty="police_texte">${opt(cat.textes || [], k.police_texte)}</select></div></div>
        <div class="f"><label for="ty-s-${id}">${t("con.typo.source")}</label><select id="ty-s-${id}" data-ty="source_typo">${SOURCES_TYPO.map(x => `<option value="${x}"${x === k.source_typo ? " selected" : ""}>${t("con.typo.src." + x)}</option>`).join("")}</select></div>
        <div class="f"><label for="ty-n-${id}">${t("con.typo.note")}</label><textarea id="ty-n-${id}" rows="2" maxlength="300" data-ty="typo_note">${e(k.typo_note || "")}</textarea></div>
        <div class="f"><label for="ty-p-${id}">${t("con.typo.supports")}</label><textarea id="ty-p-${id}" rows="2" maxlength="500" data-ty="supports_fournis">${e(k.supports_fournis || "")}</textarea></div>
        <div class="f etroit"><label for="ty-u-${id}">${t("con.typo.surtitre")}</label><input id="ty-u-${id}" type="text" maxlength="40" data-ty="surtitre" value="${e(k.surtitre || "")}"></div>
        <div class="actions"><button type="button" class="bouton second petit" data-typo-enregistrer>${t("con.typo.enregistrer")}</button></div></div></details></section>`; };
  const blocVideosIa = (c, jl) => { const l = videosIaDe(jl); if (!l.length && c.offre_id !== "premium") return "";
    return `<section class="carte" id="client-videos-ia"><h2>${t("con.vic.titre")}</h2>${ligneAccordIa(c)}<p class="note">${t("con.vic.chapo")}</p>${!l.length ? `<p class="texte2" id="videos-ia-vide">${t("con.vic.vide")}</p>`
      : `<ul class="liste-ia">${l.slice(0, 12).map(j => { const y = j.detail.video_ia, et = ["faite", "plan_b", "desactivee"].includes(y.etat) ? y.etat : "plan_b", cout = coutIa(y);
        return `<li data-video-ia-client="${e(et)}"><span class="note">${dh(j.cree_le)}</span><span class="etat-dos${et === "faite" ? " etat-dos-fait" : ""}">${t("con.vic." + et, { m: motifIa(y.motif) || "?" })}</span>${cout ? `<span>${cout}</span>` : ""}</li>`; }).join("")}</ul>`}</section>`; };
  // Lot 3 (15/11/2026, revue exploitant : fiche de 18 à 26 écrans de téléphone) : la fiche en deux étages. En haut, « À faire maintenant » : la
  // prochaine action, les contenus à relire et les avis de ce client (avec leurs cartes). Tout le reste, replié par section (le titre de la
  // section sert de volet) : aucune fonction retirée, chaque bouton reste à sa place ; un lien « Voir » ou une ancre ouvre le bon volet.
  const ouvrirVers = z => { for (let d = z && z.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true; };
  const EN_HAUT = ["prochaine-action", "client-a-relire", "client-relire-file", "client-avis", "client-avis-file"];
  function deuxEtages() {
    const enfants = [...vue.children], debut = enfants.findIndex(x => x.id === "prochaine-action" || x.id === "client-a-relire");
    // Les éléments du haut gardés hors du premier étage dans la page (options, dossier) remontent juste sous la prochaine action.
    if (debut < 0) return;
    const titreHaut = document.createElement("h2"); titreHaut.className = "fiche-etage"; titreHaut.id = "fiche-maintenant"; titreHaut.textContent = t("con.fiche.maintenant");
    vue.insertBefore(titreHaut, enfants[debut]);
    const reste = document.createElement("div"); reste.className = "fiche-reste"; reste.id = "fiche-reste";
    const titreReste = document.createElement("h2"); titreReste.className = "fiche-etage"; titreReste.textContent = t("con.fiche.reste"); reste.appendChild(titreReste);
    let courant = null;
    enfants.slice(debut).forEach(x => {
      // Dossier de démarrage incomplet (nouveau client) et options à livrer : des tâches du jour, en haut aussi.
      const haut = EN_HAUT.includes(x.id) || (x.id === "dossier-demarrage" && !x.querySelector("[data-dossier-complet]")) || x.id === "client-options"
        || (x.previousElementSibling && x.previousElementSibling.id === "client-options" && x.classList.contains("pile")) || (x.previousElementSibling && EN_HAUT.includes(x.previousElementSibling.id) && x.classList.contains("pile") && !x.querySelector(":scope > h2"));
      if (haut) { courant = null; return; }
      const titre = x.matches("section") ? x.querySelector("h2") : null;
      if (titre || !courant) { courant = document.createElement("details"); courant.className = "repliable fiche-sec"; if (x.id) courant.dataset.sec = x.id;
        const s_ = document.createElement("summary"); s_.innerHTML = `<span class="fort">${e(titre ? titre.textContent : t("con.fiche.autres"))}</span>`; courant.appendChild(s_); reste.appendChild(courant);
        if (titre && titre.parentElement === x && titre === x.firstElementChild) titre.classList.add("vh"); }
      courant.appendChild(x); });
    vue.appendChild(reste);
  }
  async function client(cid, ancre) {
    const sur = p => p.catch(() => null);
    // Journal de CE client lu à part (v46) : adminJournal s'arrête aux 300 lignes les plus récentes de tous les clients.
    const [cs, dl, gs, opts, depots, jl, fileAvis, , contacts] = await Promise.all([D.adminCommerces(), sur(D.adminGarantieDelais()), sur(D.adminGaranties()), D.adminCommandesOptions ? sur(D.adminCommandesOptions()) : [], sur(D.adminDepotsVideo()), sur(D.adminJournalClient ? D.adminJournalClient(cid) : D.adminJournal()), sur(D.adminFileAvis()), lirePrises(), D.adminContact ? sur(D.adminContact(cid)) : null]);
    const c = cs.find(x => x.id === cid); if (!c) { location.hash = "#/clients"; return; } metierFiche = c.metier;
    ficheCourante = cid;
    // v48 : dernier passage du robot des fiches Google et alertes de ce client (étape « Accès à la fiche Google », bannière). Lus seulement tant que
    // l'étape n'est pas faite ; illisibles (bloc SQL du 12/11/2026 pas collé) : undefined, la fiche dit « pas encore noté ».
    const gPt = ((c.sante && c.sante.mise_en_route && c.sante.mise_en_route.points) || []).find(x => x.point === "google");
    if (gPt && gPt.etat !== "fait") { const [pr, al] = await Promise.all([D.adminPassagesRobots ? sur(D.adminPassagesRobots()) : null, D.adminAlertesClient ? sur(D.adminAlertesClient(cid)) : null]);
      robotsFiche = { passage: pr ? pr.liens_google || null : undefined, alertes: al || [] }; }
    else robotsFiche = { passage: undefined, alertes: [] };
    // v49 : photos du client pour le dossier de démarrage (x sur 5 utilisables) ; illisibles : null, la ligne dit « nombre inconnu ».
    // v52 : contenus du client (bloc « Contenus ») lus en même temps ; illisibles : null, le bloc le dit.
    // 15/11/2026 (retour de PJ : « je ne vois pas de relecture dans la fiche du client ») : les contenus « À relire » de CE client sont lus avec le reste
    // et affichés en tête de la fiche, avec les mêmes gestes que la file de « À faire » (Envoyer au client, Corriger la légende et envoyer, Refaire).
    const [phs, cts, catT, rlTous, geo] = await Promise.all([D.adminPhotosClient ? sur(D.adminPhotosClient(cid)) : null, D.adminContenusClient ? sur(D.adminContenusClient(cid)) : null,
      MQ && MQ.charger ? sur(MQ.charger()) : null, D.adminContenusARelire ? sur(D.adminContenusARelire()) : null, G && D.adminDossierGeo ? sur(D.adminDossierGeo(cid)) : undefined]);
    const mesRelire = (rlTous || []).filter(x => x.commerce_id === cid);
    const g = (dl || []).find(x => x.commerce_id === cid), gar = (gs || []).find(x => x.commerce_id === cid), o = OFFRES[c.offre_id] || {}, ret = Array.isArray(c.reseaux_retenus) ? c.reseaux_retenus : RESEAUX_RET;
    const k = c.compteur || {}, mq = g ? [...groupesManquements(g), ...(g.manquements || []).filter(m => m.statut !== "a_appliquer").map(m => ({ ...m, commerce: g.commerce }))] : [], mesOpts = (opts || []).filter(x => x.commerce_id === cid), mesDepots = (depots || []).filter(d => d.commerce_id === cid);
    const journalClient = (jl || []).filter(x => x.commerce_id === cid);
    // v53 : badge « Vidéo IA » sur la vidéo d'une photo dont le moteur a fait la vidéo IA (journal PRODUIT, video_ia.etat = « faite »).
    const photosIa = new Set(videosIaDe(journalClient).filter(j => j.detail.video_ia.etat === "faite").map(j => String(j.detail.photo)));
    if (Array.isArray(cts)) cts.forEach(x => { if (x.type === "video" && photosIa.has(String(x.photo_id))) x.ia = true; });
    const mesAvis = (fileAvis || []).filter(a => a.commerce_id === cid).sort((a, b) => (b.retenue_le ? 1 : 0) - (a.retenue_le ? 1 : 0) || (b.sensible ? 1 : 0) - (a.sensible ? 1 : 0) || String(a.recu_le).localeCompare(String(b.recu_le)));
    afCtx = { pubs: [], dl: dl || [], cs }; ficheLangue = langueDe(c);
    vue.innerHTML = `<div class="entete"><h1>${e(c.nom)}</h1><p class="chapo">${e(METIERS[c.metier] || "")}${c.ville ? ", " + e(c.ville) : ""} · ${e(I.offre(c.offre_id))}</p></div>
      <p class="retour-liste"><a href="#/clients">${t("con.sty.retour")}</a><br><a class="lien-guide" href="#/guide" data-lien-guide>${t("con.guide.lien")}</a></p><p class="msg" id="msg" role="status"></p>
      ${mesRelire.length ? `<section class="carte" id="client-a-relire" data-client-relire="${mesRelire.length}"><h2>${t("con.rl.client.titre", { n: mesRelire.length })}</h2><p class="note">${t("con.rl.client.texte")}</p></section><div class="pile" id="client-relire-file">${mesRelire.map(carteRelire).join("")}</div>` : ""}
      ${banniere(c, prochaineAction(c, g, journalClient, mesAvis, phs))}${blocDossier(c, phs, contacts)}${blocHistorique(journalClient)}
      <section class="carte" id="client-etat" data-client-id="${e(c.id)}"><h2>${t("con.client.etat")}</h2>${aide("etat", nowEtat(c))}
        <div class="etat-offre" id="etat-offre"><div class="etat-col" id="etat-zone"><p class="note">${C_("etat")}</p><span class="etat${c.en_pause ? "" : " actif"}">${t(c.en_pause ? "con.en.pause" : "con.actif")}</span><button type="button" class="bouton second petit" data-a="pause">${t(c.en_pause ? "con.reprendre" : "con.pause")}</button></div>
        <div class="etat-col" id="offre-zone"><label for="offre-client">${C_("offre")}</label><select id="offre-client" data-offre aria-label="${t("con.offre.de", { nom: e(c.nom) })}">${Object.entries(OFFRES).filter(([k2, x]) => !x.retiree || c.offre_id === k2).map(([k2, x]) => `<option value="${k2}"${c.offre_id === k2 ? " selected" : ""}>${e(I.offre(k2))}${x.retiree ? " " + t("con.offre.retiree") : ""}</option>`).join("")}</select><button type="button" class="bouton second petit" data-a="offre">${t("con.changer.offre")}</button></div>
        <div class="etat-col" id="pays-zone"><label for="pays-client">${t("con.pays.lib")}</label><select id="pays-client">${["FR", "BE"].map(k2 => `<option value="${k2}"${(c.pays || "FR") === k2 ? " selected" : ""}>${t("con.pays." + k2)}</option>`).join("")}</select><p class="note">${t("con.pays.note")}</p><button type="button" class="bouton second petit" data-a="pays">${t("con.pays.enregistrer")}</button></div>${choixMetier(c)}${blocWhatsapp(c)}</div>
        <p>${t("con.pub.sur", { a: k.publications_utilisees, b: k.publications_plafond })}${+k.videos_plafond > 0 ? " · " + t("con.vid.sur", { a: k.videos_utilisees, b: k.videos_plafond }) : ""}</p>${merClient(c)}</section>
      <section class="carte" id="client-sante" data-mer-commerce="${e(c.id)}"><h2>${C_("sante")}</h2>${aide("sante", nowSante(c.sante))}${sante(c.sante, c.sante && c.sante.mise_en_route ? ETP.etapes(c, c.sante.mise_en_route.points, phs) : null)}<h3>${C_("mer")}</h3>${aide("mer", "")}${merFiche(c)}</section>
      ${/* Lot 8 (DA, tour 6 : carte « Avis à traiter, 3 » presque vide, les avis dessous hors de la carte) : un titre de groupe, les cartes d'avis juste dessous, dans le même bloc. */ ""}${mesAvis.length ? `<section class="groupe-cartes" id="client-avis"><div class="groupe-tete"><h2>${t("con.client.avis")}, ${mesAvis.length}</h2>${aide("avis", t("con.ai.avis.now"))}</div><div class="pile" id="client-avis-file">${mesAvis.map(a => avecPrise(carteAvisFile(a, { surClient: true }), "avis:" + a.id)).join("")}</div></section>` : ""}
      <section class="carte" id="client-comptes" data-id="${e(c.id)}"><h2>${C_("comptes")}</h2>${aide("comptes", nowComptes(c))}<p>${t("con.connectes", { n: Object.values(c.comptes || {}).filter(x => x.etat === "connecte").length })}</p>${ligneAcces(c)}${ligneMarque(c)}${ligneFiche(c)}</section>
      <section class="carte" id="client-style"><h2>${t("con.client.style")}</h2>${aide("style", nowStyle(c))}${ligneStyle(c)}</section>${blocTypo(c, catT)}
      ${blocPhotos(phs)}${blocContenus(cts, phs)}${blocVideosIa(c, journalClient)}${blocRelecture(c, cts)}
      <section class="carte" id="client-garanties"><h2>${t("con.entree.garanties")}</h2>${aide("gar", "")}
        <h3>${t("con.delais.titre")}</h3>${aide("delais", nowDelais(g, o, phs))}${g ? `<div data-delais="${e(cid)}"><dl class="liste-delais">${[["delais.depart", g.depart ? `<p>${dh(g.depart)}</p>` : `<p class="note">${t("con.delais.pas.demarre")}</p>`], ["delais.fiche", delai(g.fiche) + coherenceEtat(g.fiche)], ["delais.contenu", delai(g.premier_contenu)],
            ["delais.avis", `<p class="fort">${(g.avis_en_cours || []).length}</p>`]].map(([lib, v]) => `<div><dt class="note">${C_(lib)}</dt><dd>${v}</dd></div>`).join("")}</dl>${saisieDelais(g)}</div>`
          : `<form id="f-delais-client" class="pile serre"><div class="f etroit"><label for="dl-acces">${t("con.delais.acces.lib")}</label><input id="dl-acces" type="datetime-local" required max="${e(dateHeureLocale(Date.now()))}" aria-describedby="dl-acces-aide"><p class="aide" id="dl-acces-aide">${t("con.delais.acces.borne")}</p></div><div class="f etroit"><label for="dl-motif">${t("con.delais.motif.lib")}</label><input id="dl-motif" type="text" maxlength="500"></div><p class="note">${t(o.reseaux_sociaux === false ? "con.delais.regle.google" : "con.delais.regle")}</p><button class="bouton second petit" type="submit">${t("con.delais.demarrer.bouton")}</button></form>`}
        ${mq.length ? `<h3>${t("con.mq.titre")}</h3>${aide("mq", t("con.ai.mq.now"))}<div class="pile" id="manquements">${mq.map(carteManquement).join("")}</div>` : ""}
        <h3>${t("con.ret.titre")}</h3>${aide("ret", nowRet(c, o))}<div class="pile serre" data-ret="${e(cid)}">${o.reseaux_sociaux ? `<div class="pile serre">${RESEAUX_RET.map(r => `<label class="option"><input type="checkbox" value="${r}" data-ret-res${ret.includes(r) ? " checked" : ""}><span>${NOM_RES[r]}</span></label>`).join("")}<button type="button" class="bouton second petit" data-ret-enregistrer>${t("enregistrer")}</button></div>` : `<p class="note">${t("con.ret.google.seul")}</p>`}
          ${o.delegation ? `<label class="option"><input type="checkbox" data-delegation${c.delegation_signee_le ? " checked" : ""}><span>${t(c.delegation_signee_le ? "con.ret.delegation.le" : "con.ret.delegation.non", { d: c.delegation_signee_le ? I.date(jourDe(c.delegation_signee_le)) : "" })}</span></label>` : `<p class="note">${t("con.ret.delegation.sans")}</p>`}</div>
        <h3>${t("con.gar.titre")}</h3><p class="note">${t("con.obj.chapo")}</p>${aide("obj", t(gar ? "con.ai.obj.suivi" : "con.ai.obj.aucun"))}${gar ? `<div class="pile serre" data-gar="${e(cid)}"><p>${t("con.gar.avis", { n: gar.avis_actuel })} · ${t("con.gar.gagnes", { n: gar.gagnes, o: gar.objectif })} · <span class="etat${gar.etat === "atteinte" ? " actif" : ""}">${ETAT_OBJ[gar.etat] || e(gar.etat)}</span></p>
            <p class="note">${t("con.gar.jour", { n: gar.jour })} · ${I.date(gar.echeance)}${gar.prolongation_jours ? " · " + t("con.gar.prolongee", { n: gar.prolongation_jours }) : ""}${gar.cartes_en_place_le ? " · " + t("con.gar.cartes", { d: I.date(gar.cartes_en_place_le) }) : ""}</p>
            ${!gar.en_vue && gar.etat === "en_cours" && gar.jour >= COND_O.rappel_jour ? `<p class="note fort">${t("con.gar.pas.en.vue", { s: gar.seuil_en_vue })}</p>` : ""}
            <div class="f etroit"><label for="rel-${e(cid)}">${t("con.gar.releve.lib")}</label><input id="rel-${e(cid)}" type="number" min="0" inputmode="numeric" data-releve></div>
            <button type="button" class="bouton second petit" data-gar-releve>${t("con.gar.enregistrer")}</button>${!gar.cartes_en_place_le ? `<button type="button" class="bouton second petit" data-gar-cartes>${t("con.gar.cartes.ok")}</button>` : ""}</div>`
          : `<form id="f-gar-client" class="pile serre"><div class="champs deux"><div class="f"><label for="gar-date">${t("con.gar.date")}</label><input id="gar-date" type="date" required></div><div class="f"><label for="gar-avis">${t("con.gar.avis.capture")}</label><input id="gar-avis" type="number" min="0" inputmode="numeric" required></div></div>
            <div class="f etroit"><label for="gar-cartes">${t("con.gar.cartes.lib")}</label><input id="gar-cartes" type="date"></div><p class="note">${t("con.gar.regle")}</p><button class="bouton second petit" type="submit">${t("con.gar.demarrer.bouton")}</button></form>`}</section>
      ${G && geo !== undefined ? G.bloc(c, geo, { peutOuvrir: !!D.adminGeoOuvrir, optionPayee: mesOpts.some(x => x.option === "visibilite_ia") }) : ""}
      ${/* Lot 4 B (revue exploitant : bloc « Options commandées » vide au-dessus de sa carte) : les cartes d'option seules, le titre pour les lecteurs d'écran. */ ""}${mesOpts.length ? `<section class="pile" id="client-options" aria-labelledby="client-options-titre"><h2 class="vh" id="client-options-titre">${t("con.opt.titre")}</h2>${mesOpts.map(x => carteOption(x, cs)).join("")}</section>` : ""}
      ${!mesDepots.length && +k.videos_plafond > 0 ? `<section class="carte" id="client-videos"><h2>${t("con.entree.videos")}</h2>${aide("videos", nowVideos(mesDepots))}<p class="texte2">${t("con.aucun.depot")}</p><p class="note">${t("con.videos.client", { b: k.videos_plafond })}</p></section>` : ""}
      ${mesDepots.length ? `<section class="carte tableau" id="client-videos"><h2>${t("con.entree.videos")}</h2>${aide("videos", nowVideos(mesDepots))}<p class="texte2">${t("con.videos.client", { b: k.videos_plafond || 0 })}</p><table class="tab"><thead><tr><th>${C_("depot")}</th><th>${C_("fichiers")}</th><th>${C_("statut")}</th><th>${C_("actions")}</th></tr></thead><tbody>${mesDepots.map(d =>
        `<tr data-depot="${e(d.id)}"><td data-l="${C_("depot")}"><p>${dh(d.cree_le)}</p>${d.note ? `<p class="note casse" translate="no">${e(d.note)}</p>` : ""}</td>
          <td data-l="${C_("fichiers")}">${d.nb_videos ? t("dv.depot.contenu", { v: d.nb_videos, p: (d.nb_fichiers || 0) - d.nb_videos, d: "" }) + secDv(d.duree_totale_s) : ""}${d.rushes_effaces_le ? `<p class="note">${t("dv.efface.le", { d: I.date(d.rushes_effaces_le) })}</p>` : ""}</td>
          <td data-l="${C_("statut")}"><p class="fort">${ST_DV[d.statut] || e(d.statut)}</p>${d.motif ? `<p class="note">${e(ph(d.motif))}</p>` : ""}${d.essais ? `<p class="note">${t("con.essais", { n: d.essais })}</p>` : ""}</td>
          <td data-l="${C_("actions")}">${actionsDepot(d) ? `<div class="pile serre">${actionsDepot(d)}</div>` : ""}</td></tr>`).join("")}</tbody></table></section>` : ""}
      <section class="carte" id="client-reglages-espace"><h2>${t("con.lien.avis")}</h2>${aide("lien", nowLien(c))}<form id="f-lien-avis" class="pile serre" novalidate><div class="f"><label for="lien-avis-client">${t("con.lien.avis")}</label>
          <input id="lien-avis-client" type="url" inputmode="url" maxlength="500" autocomplete="off" value="${e(c.lien_avis || "")}" placeholder="https://g.page/r/…/review"><p class="aide">${t("con.lien.avis.aide")}</p></div>
          <button class="bouton second petit" type="submit">${t("enregistrer")}</button></form>
        <h2>${t("con.langues.titre")}</h2>${aide("langue", t("con.ai.langue.now"))}<form id="f-langues-client" class="pile serre"><div class="f"><label for="langues-client">${t("con.langues.titre")}</label>
          <select id="langues-client">${[["fr", "fiche.langues.fr"], ["nl", "fiche.langues.nl"], ["fr,nl", "fiche.langues.frnl"]].map(([v, k]) => `<option value="${v}"${(Array.isArray(c.langues_publication) && c.langues_publication.length ? ["fr", "nl"].filter(x => c.langues_publication.includes(x)).join(",") : c.langue === "nl" ? "nl" : "fr") === v ? " selected" : ""}>${t(k)}</option>`).join("")}</select></div>
          <button class="bouton second petit" type="submit">${t("enregistrer")}</button></form>
        <h2>${t("con.contact.titre")}</h2><p class="note">${t("con.contact.chapo")}</p>${aide("contact", nowContact(contacts))}${formContact("contact-tous", (contacts || {}).global, t("con.contact.titre"))}${formContact("contact-client", (contacts || {}).commerce, t("con.contact.client"))}</section>`;
    remplirJournal("jc", journalClient);
    // Chaque geste de la fiche : la fonction de la base, puis la fiche redessinée (sa ligne apparaît dans « Dernières actions »), le message, et
    // « Fait à … » qui reste sous la bannière (noterFait).
    // v48 : le message s'affiche aussi à côté du bouton (msgPres). f() rend ANNULE : geste annulé (confirmation refusée), rien n'est redessiné.
    const faire = async (b, f, ok) => { const lib = b ? b.textContent.trim() : "", rep = repereBouton(b); if (b) b.disabled = true;
      try { const r = await f(); if (r === ANNULE) { if (b) b.disabled = false; return; } const x = typeof ok === "function" ? ok(r) : ok || t("enregistre"); noterFait(x, lib); await client(cid); msg(x); msgPres(rep, x); }
      catch (er) { if (b) b.disabled = false; const x = ph(er.message); msg(x); msgPres(rep, x, true); } };
    const envoi = (id, f, ok) => { const fo = $(id); if (fo) fo.onsubmit = ev => { ev.preventDefault(); faire(ev.submitter || fo.querySelector("[type=submit]"), f, ok); }; };
    envoi("f-langues-client", () => D.adminReglerLanguesPublication(cid, $("langues-client").value.split(",")));
    envoi("f-lien-avis", () => D.adminLienAvis(cid, $("lien-avis-client").value));
    [["contact-tous", null], ["contact-client", cid]].forEach(([id, pour]) => envoi(id, () => D.adminReglerContact(pour, { prenom: $(id + "-prenom").value, telephone: $(id + "-tel").value, photo: $(id + "-photo").value })));
    const zc = $("client-etat"), clic = (z, sel, f, ok) => { const b = z && z.querySelector(sel); if (b) b.onclick = () => faire(b, f, ok); };
    clic(zc, "[data-a=pause]", () => D.adminPause(cid, !c.en_pause));
    clic(zc, "[data-a=nom]", () => D.adminConfirmerNom(cid, $("nom-console").value));
    clic(zc, "[data-a=fiche-verifiee]", () => D.adminFicheGoogleVerifiee(cid, $("fiche-verif").value));
    // Changement d'offre (27/10/2026) : la base arrête ce qui est hors de la nouvelle offre et ajoute la tâche « Mettre Stripe à jour » si besoin.
    // Pays du commerce (31/10/2026) : jours fériés de France ou de Belgique pour la programmation et l'idée de la semaine (fonction SQL admin_pays).
    clic(zc, "[data-a=pays]", () => D.adminPays(cid, $("pays-client").value));
    clic(zc, "[data-a=metier]", () => D.adminMetier(cid, $("metier-client").value), t("con.metier.ok"));
    // v48 : même offre qu'avant : rien n'est appelé, et le message le dit (admin_changer_offre ne change rien et ne dit rien). Après un vrai changement,
    // la tâche « Mettre Stripe à jour » (STRIPE_A_METTRE_A_JOUR, créée par admin_changer_offre seulement si le commerce a un abonnement Stripe en
    // cours d'une autre offre) est relue : le message dit si elle est dans À faire ; Stripe n'est jamais mis à jour par la console.
    clic(zc, "[data-a=offre]", async () => { const v = $("offre-client").value; if (v === c.offre_id) return { meme: true, v };
      await D.adminOffre(cid, v); const al = D.adminAlertesClient ? await D.adminAlertesClient(cid).catch(() => null) : null;
      return { v, stripe: al ? al.some(a => a.type === "STRIPE_A_METTRE_A_JOUR") : null }; },
      r => r.meme ? t("con.offre.meme", { o: I.offre(r.v) }) : t(r.stripe ? "con.offre.changee.stripe" : r.stripe === false ? "con.offre.changee.sans" : "con.offre.changee", { o: I.offre(r.v) }));
    // WhatsApp saisi par l'équipe (v48) : la case d'accord d'abord, puis le numéro (mêmes règles que le client, phrases de la base).
    // v50 : numéro enregistré avec accord, la case n'apparaît que si le champ change de numéro ; même numéro : rien n'est appelé.
    const waChange = () => { const W = window.RENOM_WHATSAPP, v = ($("wa-client-num") || {}).value || ""; return !waActif(c) || (W ? W.numero(v, c.pays || "FR") : v.trim()) !== c.whatsapp_numero; };
    if ($("wa-client-num") && $("wa-accord-zone")) $("wa-client-num").oninput = () => { const z = $("wa-accord-zone"), ch = waChange(); z.hidden = !ch; if (!ch) $("wa-client-accord").checked = false; };
    clic(zc, "[data-a=whatsapp]", async () => { const n = $("wa-client-num").value.trim(), ok_ = $("wa-client-accord").checked;
      if (!n) throw new Error(t("con.wa.vide")); if (!waChange()) return { etat: "deja", numero: c.whatsapp_numero }; if (!ok_) throw new Error(t("con.wa.accord.requis"));
      return D.adminReglerWhatsapp(cid, n, true); }, r => t(r && r.etat === "deja" ? "con.wa.ok.deja" : "con.wa.ok", { n: window.RENOM_WHATSAPP ? window.RENOM_WHATSAPP.lisible(r && r.numero) : (r && r.numero) }));
    clic(zc, "[data-a=wa-effacer]", async () => { if (!window.confirm(t("con.wa.effacer.confirmer"))) return ANNULE; return D.adminReglerWhatsapp(cid, null, false); }, t("con.wa.ok.efface"));
    clic(vue, "[data-a=fiche-lieu]", () => D.adminFicheGoogleLieu(cid, $("fg-id").value), t("con.fg.ok"));
    clic(vue, "#ph-autoriser-ok-fiche", async () => { if (!$("ph-accord-fiche").checked) throw new Error(t("con.ph.accord.requis")); return D.adminAutoriserPhotos(cid, true); },
      r => t(r && r.etat === "deja" ? "con.ph.autorisee.deja" : "con.ph.autorisee.ok"));
    clic(vue, "#via-ok", async () => { if (!$("via-accord").checked) throw new Error(t("con.via.requis")); return D.adminReglerAccordVideoIa(cid, true, true); },
      r => t(r && r.etat === "deja" ? "con.via.ok.deja" : "con.via.ok"));
    clic(vue, "#via-retirer", async () => { if (!window.confirm(t("con.via.retirer.confirmer"))) return ANNULE; return D.adminReglerAccordVideoIa(cid, false, false); }, t("con.via.ok.retire"));
    clic(vue, "[data-mc-enregistrer]", () => D.adminMetricoolMarque(cid, vue.querySelector("[data-mc]").value), t("con.mc.ok"));
    // Blocs « Photos » et « Contenus » (v52) : « C'est le logo », « Accepter quand même » (confirmation : la photo part sans contrôle) ; message sous
    // la photo (convention v48 : faire() redessine la fiche puis écrit près du bouton). Visuel absent ou illisible : l'icône à la place de l'image.
    vue.querySelectorAll("[data-a=photo-logo]").forEach(b => b.onclick = () => faire(b, () => D.adminLogoDepuisPhoto(b.closest("[data-photo]").dataset.photo),
      r => r && r.etat === "deja" ? t("con.phc.logo.deja") : r && r.etat === "garde" ? t("con.phc.logo.garde." + (r.raison === "main" ? "main" : "verrouille")) : t("con.phc.logo.pose", { v: r && r.marque_version })));
    vue.querySelectorAll("[data-a=photo-accepter]").forEach(b => b.onclick = () => faire(b, async () => { if (!window.confirm(t("con.phc.accepter.confirmer"))) return ANNULE; return D.adminAccepterPhoto(b.closest("[data-photo]").dataset.photo); },
      r => t(r && r.etat === "deja" ? "con.phc.accepter.deja" : r && r.webhook === false ? "con.phc.accepter.sans" : "con.phc.accepter.ok")));
    vue.querySelectorAll("#client-contenus img[data-visuel]").forEach(im => im.addEventListener("error", () => { const a = im.closest("a"), ic = im.closest(".cadre").querySelector(".icone-visuel"); if (a) a.hidden = true; if (ic) ic.hidden = false; }));
    envoi("f-delais-client", () => D.adminDelais(cid, Object.assign({ acces_remis_le: valeurDate($("dl-acces")) }, $("dl-motif") && $("dl-motif").value.trim() ? { motif: $("dl-motif").value.trim() } : {})));
    envoi("f-gar-client", () => D.adminGarantie(cid, { depart_le: $("gar-date").value, avis_depart: $("gar-avis").value, cartes_en_place_le: $("gar-cartes").value || null }));
    // Réponses du démarrage remplies par l'équipe (v49) : « Remplir pour le client », « Modifier » (ouvre le formulaire sur la bonne question),
    // « Enregistrer les réponses » (seulement les champs changés ; aucun : « rien à changer », sans appel à la base).
    const ouvrirReponses = k => { const d = $("mer-reponses"), f = $("f-reponses"); if (!d || !f) return; ouvrirVers(d); d.open = true; f.hidden = false;
      const z = k ? f.querySelector(`[data-f-q="${k}"]`) : null, champ = z ? z.querySelector("textarea, select, input") : f.querySelector("textarea");
      (z || f).scrollIntoView({ block: "center" }); if (champ) champ.focus({ preventScroll: true }); };
    vue.querySelectorAll("[data-rep-remplir]").forEach(b => b.onclick = () => ouvrirReponses(null));
    vue.querySelectorAll("[data-rep-modifier]").forEach(b => b.onclick = () => ouvrirReponses(b.dataset.repModifier));
    if ($("rq-fermer")) $("rq-fermer").onclick = () => { $("f-reponses").hidden = true; };
    envoi("f-reponses", async () => { const ch = lireReponses(c); if (!Object.keys(ch).length) return { etat: "rien" }; return D.adminReponsesDemarrage(cid, ch); },
      r => r && r.etat === "rien" ? t("con.rep.ok.rien") : t(r && r.fini && !c.demarrage_fini ? "con.rep.ok.fini" : "con.rep.ok", { n: nbReponses({ demarrage: r && r.demarrage }), t: NB_Q }));
    // Dossier de démarrage (v49) : « Copier le message au client » (lot 10 : à envoyer sur WhatsApp ; plus de trame d'appel).
    const dc = vue.querySelector("[data-dossier-copier]"); if (dc) dc.onclick = async () => { const m = $("dossier-message"), rep = repereBouton(dc);
      try { await navigator.clipboard.writeText(m.value); msg(t("con.dos.copie")); msgPres(rep, t("con.dos.copie")); } catch (er) { m.select(); msg(t("con.selectionnee")); msgPres(rep, t("con.selectionnee")); } };
    // « Voir les 5 réponses » (v48) : ouvre le volet des réponses et y descend. « Voir tout l'historique » : affiche ou masque le reste du journal.
    vue.querySelectorAll("[data-voir-reponses]").forEach(b => b.onclick = () => { const d = $("mer-reponses"); if (!d) return; d.open = true; d.scrollIntoView({ block: "start" }); });
    const vt = $("historique-voir-tout"); if (vt) vt.onclick = () => { const o = $("historique-tout"), ouvrir = o.hidden; o.hidden = !ouvrir; vt.setAttribute("aria-expanded", String(ouvrir));
      vt.textContent = ouvrir ? t("con.hist.masquer") : t("con.hist.voir.tout", { n: journalClient.length }); };
    // Bouton de la bannière qui mène au bon champ (« Vérifier la fiche », « Noter le blogId »…) : défilement et focus, sans changer d'adresse.
    vue.querySelectorAll("[data-aller]").forEach(b => b.onclick = () => { const z = $(b.dataset.aller); if (!z) return;
      ouvrirVers(z); z.scrollIntoView({ block: "center" }); if (z.matches("input, select, textarea, button")) z.focus({ preventScroll: true }); });
    // Visibilité IA (15/11/2026, geo.js) : mêmes gestes que le reste de la fiche (faire : la base, la fiche redessinée, le message près du bouton).
    if (G) G.brancher(vue, { cid, dossier: geo, D, faire, msg });
    brancherCartes(() => client(cid));
    deuxEtages(c);
    if (ancre === "avis") { const z = $("client-avis"); if (z) { ouvrirVers(z); z.scrollIntoView({ block: "start" }); } }
    if (ancre === "geo") { const z = $("client-geo"); if (z) { ouvrirVers(z); z.scrollIntoView({ block: "start" }); } }
  }
  // Journal : libellé lisible (etape.* de i18n.js, les mêmes que l'historique de l'espace), le code en petit dessous pour le filtre et le support ;
  // détail : « clé : valeur » au lieu du JSON brut (24/10/2026). Le même tableau sert au journal de tous les clients et à celui d'un client.
  const libelleEtape = ty => I.a("etape." + ty) ? t("etape." + ty) : String(ty || "").charAt(0) + String(ty || "").slice(1).toLowerCase().replace(/_/g, " ");
  // Lot 3 (15/11/2026, revue : « commande : null », UUID et codes bruts dans le Journal) : des phrases. Les identifiants techniques et les valeurs
  // vides sont tus ; chaque clé connue a son libellé (con.jk.*), les dates sont écrites, les options et les étapes nommées. Garanties et
  // livraisons : reçu, échéance, fait, délai tenu (en_retard inversé), avec la date de la ligne comme « fait le ».
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, DATE_ISO = /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/;
  const CLES_TECH = ["gabarit_video", "usage_claude", "simule", "id", "commande", "dossier", "contenu", "avis", "photo", "publication", "manquement", "jeton", "session", "objet", "depot", "commentaire", "alerte", "prospect", "user_id", "abonnement"];
  // Lot 4 B : les engagements garantis (réponse d'avis, option, Visibilité IA, délai manqué) ont leurs colonnes Reçu, Échéance, Fait, Tenu.
  // Lot 5 B (revue design : colonnes vides, échéance de la Visibilité IA restée dans « Détail ») : toute ligne qui porte une échéance la montre
  // dans sa colonne (tenu inconnu : cellule vide) ; les 4 colonnes sont cachées quand aucune ligne affichée n'en a.
  const garantieJournal = x => { const d = x && x.detail && typeof x.detail === "object" ? x.detail : null; if (!d) return null;
    if (x._echeance) return { recu: d.recu_le || d.elements_recus_le || null, echeance: x._echeance, fait: null, tenu: null, cles: ["echeance", "livraison_prevue_le", "recu_le", "elements_recus_le"] };
    if (x.type === "AVIS_PUBLIE" && "dans_les_24h" in d) return { recu: d.recu_le || null, echeance: d.echeance || null, fait: x.cree_le, tenu: !!d.dans_les_24h, cles: ["recu_le", "echeance", "dans_les_24h"] };
    if (["OPTION_LIVREE", "VISIBILITE_IA_LIVREE"].includes(x.type) && "livraison_prevue_le" in d) return { recu: d.elements_recus_le || null, echeance: d.livraison_prevue_le, fait: x.cree_le, tenu: d.en_retard === false, cles: ["livraison_prevue_le", "en_retard", "elements_recus_le"] };
    if (x.type === "GARANTIE_MANQUEMENT") return { recu: d.recu_le || null, echeance: d.echeance || null, fait: null, tenu: false, cles: ["echeance", "recu_le"] };
    if (d.echeance || d.livraison_prevue_le) return { recu: d.recu_le || d.elements_recus_le || null, echeance: d.echeance || d.livraison_prevue_le, fait: null, tenu: null, cles: ["echeance", "livraison_prevue_le", "recu_le", "elements_recus_le"] };
    return null; };
  const celluleDate = v => !v ? "" : String(v).length === 10 ? I.date(v + "T12:00:00") : dh(v);
  const cleJournal = k => I.a("con.jk." + k) ? t("con.jk." + k) : (k.charAt(0).toUpperCase() + k.slice(1)).replace(/_/g, " ");
  const valeurJournal = (k, v) => v === true ? t("con.journal.oui") : v === false ? t("con.journal.non") : Array.isArray(v) ? v.map(x => valeurJournal(k, x)).join(", ")
    : v && typeof v === "object" ? Object.entries(v).filter(([, y]) => y != null && y !== "").map(([a, y]) => `${cleJournal(a)} ${valeurJournal(a, y)}`).join(", ")
    : k === "raison" ? ph(String(v)) : k === "option" ? nomOption(v)
    // Lot 8 (copywriter, tour 6 : « Instagram erreur du catalogue : HTTP Error 404: Not Found » au journal) : une phrase, l'erreur brute tue.
    : typeof v === "string" && /^erreur du catalogue/i.test(v) ? t(/\b404\b/.test(v) ? "con.jv.catalogue.introuvable" : "con.jv.catalogue.injoignable")
    : v === "catalogue vide" ? t("con.jv.catalogue.vide") : typeof v === "string" && DATE_ISO.test(v) ? (v.length === 10 ? I.date(v + "T12:00:00") : dh(v))
    : typeof v === "string" && /^[A-Z][A-Z0-9_]{3,}$/.test(v) ? libelleEtape(v) : typeof v === "string" && /^[a-z][a-z0-9_]+$/.test(v) && I.a("con.jv." + v) ? t("con.jv." + v) : String(v);
  const detailJournal = (d, x) => { if (d == null) return ""; if (typeof d !== "object" || Array.isArray(d)) return valeurJournal("", d);
    const parts = [], o = { ...d }, gj = garantieJournal(x); if (gj) gj.cles.forEach(k => delete o[k]);
    if ("en_retard" in o && typeof o.en_retard === "boolean") { parts.push(t(o.en_retard ? "con.jk.tenu.non" : "con.jk.tenu.oui") + (x && x.cree_le ? ` (${t("con.jk.fait.le", { d: dh(x.cree_le) })})` : "")); delete o.en_retard; }
    // Lot 6 B : une valeur vide une fois écrite (liste vide, objet de listes vides : « Légendes écartées : ») ou un identifiant hexadécimal est tu.
    Object.entries(o).forEach(([k, v]) => { if (v == null || v === "" || CLES_TECH.includes(k) || (typeof v === "string" && (UUID.test(v) || /^[0-9a-f]{10,}$/i.test(v)))) return;
      const val = valeurJournal(k, v); if (!String(val).replace(/[\s,·]/g, "")) return; parts.push(`${cleJournal(k)}${t("deux.points")}${val}`); });
    return parts.join(" · "); };
  const tableJournal = (id, o = {}) => `<div class="journal-outils"><div class="f etroit"><label for="filtre-${id}">${t("con.filtrer")}</label><input id="filtre-${id}" type="text"></div>
      ${o.csv ? `<button type="button" class="bouton second petit" id="csv-${id}" data-csv-journal>${t("con.journal.csv")}</button>` : ""}</div>
      <table class="tab journal" id="table-${id}"><thead><tr><th>${C_("date")}</th><th>${C_("commerce")}</th><th>${C_("etape")}</th><th class="jg">${t("con.jc.recu")}</th><th class="jg">${t("con.jc.echeance")}</th><th class="jg">${t("con.jc.fait")}</th><th class="jg">${t("con.jc.tenu")}</th><th>${C_("detail")}</th></tr></thead><tbody id="corps-${id}"></tbody></table>`;
  // Export CSV d'un client (lot 5 B) : date, étape, reçu, échéance, fait, tenu, détail ; séparateur « ; » et BOM (Excel en français).
  // Lot 6 B (revue exploitant : « 2026-11-16T17:40:06Z » dans le CSV pour 18 h 40 à l'écran) : toute date ISO passe en heure de Paris, « 16/11/2026 18:40 ».
  const FMT_CSV = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const dateCsv = v => { const x = String(v == null ? "" : v); if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(x)) return x; const d = new Date(x); return isNaN(d) ? x : FMT_CSV.format(d).replace(",", ""); };
  const csvJournal = (l, nom) => { const q = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const lignes = [[C_("date"), C_("commerce"), C_("etape"), t("con.jc.recu"), t("con.jc.echeance"), t("con.jc.fait"), t("con.jc.tenu"), C_("detail")]].concat(l.map(x => { const g = garantieJournal(x);
      return [dateCsv(x.cree_le), x.commerce || "", libelleEtape(x.type), g ? dateCsv(g.recu) : "", g ? dateCsv(g.echeance) : "", g ? dateCsv(g.fait) : "", g && g.tenu != null ? t(g.tenu ? "con.jk.tenu.oui" : "con.jk.tenu.non") : "", detailJournal(x.detail, x)]; }));
    const b = new Blob(["\ufeff" + lignes.map(r => r.map(q).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" }), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = "journal-" + String(nom || "client").normalize("NFD").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() + ".csv";
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0); };
  function remplirJournal(id, l0) {
    const l = (l0 || []).slice().sort((a, b) => String(b.cree_le || "").localeCompare(String(a.cree_le || "")));   // lot 5 B : le plus récent d'abord
    // Lot 8 (DA, tour 6 : « Échéance 30 novembre » au journal et au CSV, « 27 novembre » partout ailleurs) : une seule échéance par dossier de
    // Visibilité IA, la dernière connue ; une ligne plus ancienne qui portait une autre date montre la date en cours et dit sa date d'alors dans
    // le détail ; la ligne du changement dit « Échéance précédente » (livraison_prevue_avant, base et démonstration).
    const derniere = {}; l.forEach(x => { const d = x.detail; if (/^VISIBILITE_IA_/.test(x.type || "") && d && d.dossier && d.livraison_prevue_le && !(d.dossier in derniere)) derniere[d.dossier] = d.livraison_prevue_le; });
    l.forEach((x, i) => { const d = x.detail; if (!(/^VISIBILITE_IA_/.test(x.type || "") && x.type !== "VISIBILITE_IA_LIVREE" && d && d.dossier && d.livraison_prevue_le)) return;
      const cour = derniere[d.dossier]; if (!cour || cour === d.livraison_prevue_le) return;
      l[i] = { ...x, _echeance: cour, detail: { ...d, livraison_prevue_le: undefined, echeance_initiale: d.livraison_prevue_le } }; });
    const csv = $("csv-" + id); if (csv) csv.onclick = () => csvJournal(l, (l[0] || {}).commerce);
    const dessiner = () => { const f = $("filtre-" + id).value.toLowerCase(), rows = l.filter(x => !f || (x.commerce + " " + x.type + " " + libelleEtape(x.type)).toLowerCase().includes(f));
      $("table-" + id).classList.toggle("sans-garanties", !rows.some(garantieJournal));
      $("corps-" + id).innerHTML = rows.map(x => `<tr><td data-l="${C_("date")}">${dh(x.cree_le)}</td><td data-l="${C_("commerce")}">${e(x.commerce || "")}</td><td data-l="${C_("etape")}"><span class="fort">${e(libelleEtape(x.type))}</span></td>${(g => !g ? `<td class="jv jg" colspan="4"></td>` : [[t("con.jc.recu"), celluleDate(g.recu)], [t("con.jc.echeance"), celluleDate(g.echeance)], [t("con.jc.fait"), celluleDate(g.fait)], [t("con.jc.tenu"), g.tenu == null ? "" : t(g.tenu ? "con.jk.tenu.oui" : "con.jk.tenu.non")]]
        .map(([lib, v], i) => `<td data-l="${lib}" class="jg${i === 3 ? " fort" : ""}${v ? "" : " vide"}">${v}</td>`).join(""))(garantieJournal(x))}${(d => `<td data-l="${C_("detail")}" class="note${d ? "" : " vide"}">${e(d)}</td>`)(detailJournal(x.detail, x))}</tr>`).join(""); };
    $("filtre-" + id).oninput = dessiner; dessiner();
  }
  async function journal() {
    const l = await D.adminJournal();
    vue.innerHTML = `${entete(t("con.journal.titre"), t("con.journal.chapo"))}<p class="retour-liste"><a href="#/clients">${t("con.sty.retour")}</a></p><section class="carte tableau" id="journal">${tableJournal("tous")}</section>`;
    remplirJournal("tous", l);
  }
  // Nouveau client : créer le commerce et inviter son propriétaire, puis le suivi des invitations (anciens onglets Créer et Invitations).
  // 26/10/2026 (constat 35) : ville, lien de la fiche Google et langue des emails (fonction SQL admin_creer_client ; sans elle, admin_creer_commerce et
  // un message le dit). #/nouveau/<prospect> : formulaire prérempli depuis un prospect (nom, ville, email, métier, langue, fiche par son identifiant de
  // lieu) ; l'offre est choisie par l'équipe, rien n'est créé sans « Créer et inviter ». Le score de l'audit n'est pas gardé par la base.
  // Villes belges connues (communes les plus peuplées et chefs-lieux), comparées sans accents ni casse ; sert seulement à l'alerte du pays.
  const VILLES_BE = ["bruxelles", "brussel", "anvers", "antwerpen", "gand", "gent", "charleroi", "liege", "luik", "bruges", "brugge", "namur", "namen", "louvain", "leuven", "mons", "bergen",
    "malines", "mechelen", "alost", "aalst", "la louviere", "hasselt", "courtrai", "kortrijk", "ostende", "oostende", "tournai", "doornik", "genk", "seraing", "roulers", "roeselare", "verviers",
    "mouscron", "moeskroen", "wavre", "waver", "arlon", "aarlen", "nivelles", "ixelles", "elsene", "uccle", "ukkel", "schaerbeek", "schaarbeek", "anderlecht", "molenbeek", "etterbeek", "waterloo",
    "ottignies", "louvain-la-neuve", "dinant", "spa", "huy", "bastogne", "marche-en-famenne", "ath", "binche", "soignies", "braine-l'alleud", "knokke", "knokke-heist", "ypres", "ieper", "turnhout", "sint-niklaas", "lier", "dendermonde", "vilvoorde", "zaventem"];
  const sansAccent = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const villeBelge = v => VILLES_BE.includes(sansAccent(v).replace(/\s+/g, " "));
  const lienFicheDe = p => /^[A-Za-z0-9_-]+$/.test(p.place_id || "") ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.commerce || "") + "&query_place_id=" + p.place_id : "";
  async function nouveau(pid) {
    const [l, ps] = await Promise.all([D.adminInvitations(), pid ? D.adminProspects().catch(() => []) : []]), pr = pid ? ps.find(x => x.id === pid) : null;
    const v = pr ? { nom: pr.commerce || "", ville: pr.ville || "", email: pr.email || "", metier: pr.metier || "", langue: ["fr", "en", "nl"].includes(pr.langue) ? pr.langue : "fr", fiche: lienFicheDe(pr) } : { langue: "fr" };
    const sel = (a, b) => a === b ? " selected" : "";
    vue.innerHTML = `${entete(t("con.nouveau.client"), t("con.creer.titre"))}<p class="retour-liste"><a href="#/${pr ? "prospects" : "clients"}">${t(pr ? "con.retour.prospects" : "con.sty.retour")}</a></p>
      <section class="carte formulaire" id="creer">${pr ? `<p class="note fort" id="depuis-prospect">${t("con.nv.depuis", { p: e(pr.commerce || pr.email || "") })}</p><p class="note">${t("con.nv.score")}</p>` : ""}<form id="f"><div class="f"><label for="nom">${t("fiche.nom")}</label><input id="nom" type="text" required value="${e(v.nom || "")}"></div>
      <div class="champs deux"><div class="f"><label for="metier">${t("fiche.metier")}</label><select id="metier">${Object.entries(METIERS).map(([k, x]) => `<option value="${k}"${sel(k, v.metier)}>${x}</option>`).join("")}</select></div>
      <div class="f"><label for="offre">${C_("offre")}</label><select id="offre">${Object.entries(OFFRES).filter(([k, o]) => !o.retiree).map(([k, o]) => `<option value="${k}">${e(I.offre(k))}</option>`).join("")}</select></div></div>
      <div class="champs deux"><div class="f"><label for="ville">${t("con.nv.ville")}</label><input id="ville" type="text" maxlength="120" autocomplete="off" value="${e(v.ville || "")}"></div>
      <div class="f"><label for="langue">${t("con.nv.langue")}</label><select id="langue">${["fr", "en", "nl"].map(k => `<option value="${k}"${sel(k, v.langue)}>${t("con.nv.langue." + k)}</option>`).join("")}</select></div></div>
      <div class="f etroit"><label for="pays">${t("con.nv.pays")}</label><select id="pays" required><option value="">${t("con.nv.pays.choisir")}</option>${["FR", "BE"].map(k => `<option value="${k}"${sel(k, v.pays)}>${t("con.nv.pays." + k)}</option>`).join("")}</select><p class="aide fort" id="pays-alerte" role="status" hidden></p></div>
      <div class="f"><label for="fiche">${t("con.nv.fiche")}</label><input id="fiche" type="url" inputmode="url" maxlength="500" autocomplete="off" placeholder="https://maps.google.com/…" value="${e(v.fiche || "")}"><p class="aide">${t("con.nv.fiche.aide")}</p></div>
      <div class="f"><label for="email">${t("con.email.proprio")}</label><input id="email" type="email" required value="${e(v.email || "")}"></div><button class="bouton" type="submit">${t("con.creer.inviter")}</button><p class="msg" id="msg" role="status"></p></form></section>
      <section class="carte tableau" id="invitations"><h2>${t("con.entree.invitations")}</h2><p class="texte2">${t("con.invitations.chapo")}</p>${l.length ? `<table class="tab"><thead><tr><th>${C_("date")}</th><th>${C_("commerce")}</th><th>${C_("email")}</th><th>${C_("etat")}</th></tr></thead><tbody>${l.map(i => `<tr><td data-l="${C_("date")}">${dh(i.cree_le)}</td><td data-l="${C_("commerce")}">${e(i.commerce || "")}</td><td data-l="${C_("email")}" class="casse">${e(i.email)}</td><td data-l="${C_("etat")}">${INVITATION[i.statut] ? `<span class="fort" data-statut="${e(i.statut)}">${INVITATION[i.statut]}</span>` : e(i.statut)}</td></tr>`).join("")}</tbody></table>` : `<p class="texte2">${t("con.aucune.invitation")}</p>`}</section>`;
    // Pays (31/10/2026, test client Essentiel, tour 5) : obligatoire ; une ville belge connue avec « France » choisi est signalée (pas bloquée).
    const alertePays = () => { const vi = $("ville").value, z = $("pays-alerte"), be = villeBelge(vi) && $("pays").value === "FR"; z.hidden = !be; z.textContent = be ? t("con.nv.pays.alerte", { v: vi.trim() }) : ""; };
    $("ville").oninput = alertePays; $("pays").onchange = alertePays;
    $("f").onsubmit = async ev => { ev.preventDefault(); const b = ev.submitter || $("f").querySelector("button[type=submit]"); b.disabled = true;
      const p = { nom: $("nom").value, metier: $("metier").value, offre: $("offre").value, email: $("email").value, ville: $("ville").value, langue: $("langue").value, fiche: $("fiche").value.trim(), pays: $("pays").value };
      if (pr) p.prospect = pr.id;
      try { const r = D.adminCreerClient ? await D.adminCreerClient(p) : await D.adminCreer(p.nom, p.metier, p.offre, p.email);
        if (pr) history.replaceState(null, "", "#/nouveau"); await nouveau(); msg(t(r && r.partiel ? "con.nv.partiel" : "con.cree")); }
      catch (er) { b.disabled = false; msg(ph(er.message)); } };
  }
  // ---------------- Style du commerce : le kit de marque est créé et réglé par BoostImpact ici (même écran et mêmes règles que « Votre style », marque.js).
  // Proposition automatique depuis le logo, sinon depuis les photos ; « Enregistrer » ou « Enregistrer et valider pour le client » (fonction SQL admin_regler_marque).
  const MQ = window.RENOM_MARQUE, ecransStyle = {};
  async function style(cid) {
    if (!cid) { location.hash = "#/clients"; return; }
    // Une lecture du commerce et de son kit par affichage complet ; relue après chaque enregistrement et à chaque ouverture du panneau.
    const x = ecransStyle[cid] || (ecransStyle[cid] = (() => {
      let lu = null; const lire = async () => lu || (lu = await D.adminMarque(cid));
      const ecran = MQ.ecran({ vue, I, mode: "renom",
        entete: c => `<div class="entete"><h1>${e(c.nom)}</h1><p class="chapo">${t("con.sty.chapo")}</p></div><p class="retour-liste"><a href="#/client/${encodeURIComponent(cid)}">${t("con.client.retour")}</a></p>`,
        commerce: async () => (await lire()).commerce, marque: lire,
        deposerLogo: f => D.adminDeposerLogo(cid, f), enregistrer: async (k, v) => { const m = await D.adminEnregistrerMarque(cid, k, v); lu = null; return m; } });
      return { ...ecran, oublier() { lu = null; ecran.oublier(); } };
    })());
    x.oublier(); await x.rendre();
  }
  // ================= Cockpit (29/10/2026, demande de PJ) : premier écran de la console. En quelques secondes : chaque client est-il bien servi,
  // dans les délais garantis, sans rien oublier ? Calculs : cockpit.js (RENOM_COCKPIT.calculer), sur les lectures de la base (aucune écriture ici,
  // sauf « Je prends », la même fonction admin_prendre que la file). Ordre de lecture : la phrase d'état, les indicateurs (le retard d'abord), les
  // garanties en danger, les contrôles techniques, le pipeline, la file de travail par client, la provenance.
  const CK = window.RENOM_COCKPIT;
  const duree = x => { const m = Math.max(1, Math.round(Math.abs(x) / 60000)); return m < 60 ? t("con.ck.min", { n: m }) : m < 48 * 60 ? t("con.ck.h", { n: Math.round(m / 60) }) : t("con.ck.j", { n: Math.round(m / 1440) }); };
  const nomMois = iso => { const [a, m] = String(iso).split("-").map(Number); return I.mois()[m - 1] + " " + a; };
  const euros = x => t("con.ck.euros", { x: I.nombre(x, x % 1 ? 2 : 0) });
  const lienClient = (cid, texte) => cid ? `<a href="#/client/${encodeURIComponent(cid)}">${e(texte)}</a>` : e(texte);
  // Glyphes d'état des contrôles (traits seuls, aucune couleur d'accent ; le rouge seulement pour « À régler »).
  const GLYPHE = { ok: '<path d="M5 12.5l4.5 4.5L19 7.5"></path>', alerte: '<path d="M12 6v8"></path><path d="M12 18h.01"></path>', a_verifier: '<circle cx="12" cy="12" r="7.5"></circle><path d="M12 9v4"></path><path d="M12 15.8h.01"></path>', inconnu: '<path d="M7 12h10"></path>' };
  const glyphe = k => `<svg class="ck-glyphe" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${GLYPHE[k] || GLYPHE.inconnu}</svg>`;

  // Lot 7 (16/11/2026, revue DA : au téléphone, les retards dits 3 fois : la phrase, la liste du jour, la tuile) : sansRetard = la phrase sans le
  // compte des retards, montrée au téléphone quand « À sortir aujourd'hui » liste déjà chaque tâche en retard (8 tâches au plus) ; la tuile
  // « En retard » est repliée avec les autres indicateurs. Les retards ne sont donc dits qu'une fois : dans la liste, ligne par ligne.
  function verdictTexte(r, sansRetard) { const v = r.verdict;
    if (r.niveau === "rouge") { const parts = [v.retard && !sansRetard ? t("con.ck.v.retard", { n: v.retard }) : "", v.depasses ? t("con.ck.v.depasses", { n: v.depasses }) : "",
        v.a_appliquer ? t("con.ck.v.appliquer", { n: v.a_appliquer }) : "", v.systeme ? t("con.ck.v.systeme", { n: v.systeme, l: I.liste((v.systeme_noms || []).map(k => I.a("con.ck.c." + k) ? t("con.ck.c." + k) : k)) }) : ""   /* lot 8 : nomme les contrôles */].filter(Boolean);
      if (!parts.length) return t("con.ck.v.liste");
      const s = I.liste(parts); return s.charAt(0).toUpperCase() + s.slice(1) + "."; }
    if (r.niveau === "or") return v.risques ? t("con.ck.v.risques", { n: v.risques }) : v.attente_longue ? t("con.ck.v.attente", { n: v.attente_longue }) : t("con.ck.v.verifier", { n: r.controles.filter(c => c.etat === "a_verifier").length });
    return t(r.niveau === "vide" ? "con.ck.v.vide" : "con.ck.v.calme"); }

  const kpi = (k, lien, val, det, o = {}) => `<a class="kpi${o.alerte ? " kpi-alerte" : ""}${o.vide ? " kpi-vide" : ""}" href="${lien}" data-kpi="${k}"><span class="kpi-lib">${t("con.ck.k." + k)}${o.sous ? `<span class="kpi-sous">${o.sous}</span>` : ""}</span><span class="kpi-val">${val}</span><span class="kpi-det">${det}</span></a>`;
  const retardsDejaListes = r => (r.aujourdhui || {}).n != null && r.aujourdhui.n <= 8 && ((r.aujourdhui || {}).retards || []).length > 0;
  function blocKpi(r) { const k = r.kpi, per = t("con.ck.per." + r.periode), sansRetard = retardsDejaListes(r);   // lot 8 : tuile « En retard » tue quand « À sortir » les liste
    return `<details class="ck-pli ck-pli-kpis" id="kpis-pli" data-pli-tel><summary><span class="fort">${t("con.ck.kpis")}</span><span class="note ck-pli-resume">${t("con.ck.kpis.resume")}</span></summary><section class="kpis${sansRetard ? " kpis-4" : ""}" id="kpis" aria-label="${t("con.ck.kpis")}">
      ${sansRetard ? "" : kpi("retard", "#/afaire", I.nombre(k.retard.n), k.retard.n ? (k.retard.garanties ? t("con.ck.k.retard.gar", { n: k.retard.garanties }) : t("con.ck.k.retard.det")) : k.retard.total ? t("con.ck.k.retard.aucun", { n: k.retard.total }) : t("con.ck.k.retard.vide"), { alerte: k.retard.n > 0 })}
      ${kpi("clients", "#/clients", k.clients.n ? I.nombre(k.clients.n) : t("con.ck.aucun"), k.clients.n ? [k.clients.mise_en_route ? t("con.ck.k.clients.mer", { n: k.clients.mise_en_route }) : t("con.ck.k.clients.servis"), k.clients.pause ? t("con.ck.k.clients.pause", { n: k.clients.pause }) : ""].filter(Boolean).join(", ") : t("con.ck.k.clients.vide"), { vide: !k.clients.n })}
      ${kpi("mrr", "#/clients", k.mrr.n ? euros(k.mrr.total) : t("con.ck.pas.encore"), k.mrr.n ? t("con.ck.k.mrr.det", { n: k.mrr.n }) + (k.mrr.estime ? " " + t("con.ck.k.mrr.estime") : "") + (k.mrr.impayes ? " " + t("con.ck.k.mrr.impayes", { n: k.mrr.impayes }) : "") + (k.mrr.remplaces ? " " + t("con.ck.k.mrr.remplaces", { n: k.mrr.remplaces }) : "") : t("con.ck.k.mrr.vide"), { vide: !k.mrr.n, alerte: k.mrr.impayes > 0 })}
      ${kpi("audits", "#/prospects", k.audits.n ? I.nombre(k.audits.n) : t("con.ck.aucun"), k.audits.n ? (k.audits.a_envoyer ? t("con.ck.k.audits.envoyer", { n: k.audits.a_envoyer }) : t("con.ck.k.audits.envoyes")) : t("con.ck.k.audits.vide"), { vide: !k.audits.n })}
      ${kpi("avis", "#/afaire/avis", k.avis.n ? I.nombre(k.avis.n) : t("con.ck.aucun"), (k.avis.n ? t("con.ck.k.avis.det", { a: k.avis.dans24, b: k.avis.n }) : t("con.ck.k.avis.vide")) + ", " + per, { vide: !k.avis.n })}
    </section></details>`; }

  // Lot 3 (15/11/2026, revue exploitant : « qui est en retard » à 4,4 écrans sous la phrase, aucun « à sortir aujourd'hui ») : juste sous la
  // phrase en tête, le nombre de tâches à sortir avant minuit (retards compris) et leur liste (8 au plus), puis les retards par client.
  function blocJour(r) { const j = r.aujourdhui || { n: 0, items: [], retards: [] }, MAX = 8;
    // Lot 4 B (revue exploitant : « En retard Alertes » sans dire laquelle ; seules les lignes de client étaient des liens) : chaque ligne mène à sa
    // tâche (filtre de son type, carte ouverte) et dit laquelle (titre de la carte, sauf s'il répète le nom du client).
    const ligne = x => { const titre = x.titre && x.titre !== x.nom ? x.titre : "";
      return `<li data-jour-type="${e(x.type)}"${x.retard ? ' class="ck-rouge"' : ""}><a class="ck-jour-tache" href="#/afaire/${e(x.type)}"${x.cle ? ` data-ouvrir-tache="${e(x.cle)}"` : ""}><span class="fort">${x.retard ? t("con.ck.j.retard") : x.quand !== Infinity ? I.heure(x.quand) : ""}</span> ${t("con.af." + x.type)}${titre ? " · " + e(titre) : ""}${x.nom ? " · " + e(x.nom) : ""}</a></li>`; };
    return `<section class="carte ck-jour" id="a-sortir" aria-labelledby="a-sortir-titre"><h2 id="a-sortir-titre">${t("con.ck.j.titre", { n: j.n })}</h2>
      ${j.n ? `<ul class="ck-jour-liste">${j.items.slice(0, MAX).map(ligne).join("")}</ul>${j.n > MAX ? `<p><a href="#/afaire">${t("con.ck.j.plus", { n: j.n - MAX })}</a></p>` : ""}` : `<p class="texte2">${t("con.ck.j.vide")}</p>`}
      ${/* Lot 5 B (revue design : la liste « En retard, par client » redisait les lignes juste au-dessus) : elle n'apparaît que si la liste du jour
         est coupée (plus de 8 tâches), seul cas où elle apprend quelque chose. */ ""}
      ${j.retards.length && j.n > MAX ? `<h3>${t("con.ck.j.retards")}</h3><ul class="ck-jour-retards" id="retards-clients">${j.retards.map(g => `<li data-retard-client="${e(g.cid || (g.prospects ? "prospects" : ""))}">${g.cid ? lienClient(g.cid, g.nom || t("con.non.nomme")) : g.prospects ? `<a href="#/afaire/prospects">${t("con.af.prospects")}</a>` : `<a href="#/afaire">${t("con.ck.f.sans.client")}</a>`} : <span class="ck-rouge fort">${t("con.ck.j.n.retard", { n: g.n })}</span></li>`).join("")}</ul>` : ""}
      <p><a class="bouton second petit" href="#/afaire">${t("con.ck.f.ouvrir")}</a></p></section>`; }
  const ENG = { fiche: "con.ck.g.fiche", premier_contenu: "con.ck.g.contenu", avis: "con.ck.g.avis" };
  function blocGaranties(r) { const g = r.garanties, now = r.maintenant;
    const barre = d => { const total = d.echeance - (d.debut || d.echeance), fait = total > 0 ? Math.min(1, Math.max(0, (now - d.debut) / total)) : 1;
      return `<div class="ck-barre" role="img" aria-label="${t("con.ck.g.ecoule", { p: Math.round(fait * 100) })}"><span style="width:${Math.round(fait * 1000) / 10}%"></span></div>`; };
    const ligne = d => `<li class="ck-g ck-${d.etat}${d.pause ? " ck-pause" : ""}" data-garantie="${e(d.engagement)}" data-etat="${d.etat}" data-client="${e(d.cid)}">
        <div class="ck-g-tete"><p class="fort">${lienClient(d.cid, d.nom)}</p><p class="ck-g-etat">${d.etat === "depasse" ? t("con.ck.g.depasse", { d: duree(now - d.echeance) }) : t("con.ck.g.reste", { d: duree(d.echeance - now) })}</p></div>
        <p class="ck-g-eng">${t(ENG[d.engagement], { n: d.note })}<span class="note">${t("con.ck.g.echeance", { d: dh(d.echeance) })}</span></p>${barre(d)}
        <p class="note">${d.pause ? t("con.ck.g.pause") : t(d.etat === "depasse" ? "con.ck.g.mois.depasse" : "con.ck.g.mois.risque", { m: nomMois(d.mois_offert) })}</p></li>`;
    const vide = !g.danger.length ? `<p class="texte2 ck-vide" id="garanties-vide">${g.suivis ? t("con.ck.g.calme", { n: g.suivis }) : t("con.ck.g.aucune")}</p>` : "";
    // Lot 3 : les retards de la file hors délais garantis (horloge pas démarrée, publications, alertes…), pour que le bloc ne contredise plus la file.
    // Lot 6 B (revue design : les mêmes retards dits 4 fois au téléphone) : quand « À sortir aujourd'hui » liste déjà toutes les tâches (8 au plus),
    // les retards hors délais garantis tiennent en une phrase qui y renvoie ; la liste par client ne revient que si la liste du jour est coupée.
    const dejaDits = (r.aujourdhui || {}).n != null && r.aujourdhui.n <= 8;
    // Lot 8 (DA, tour 6) : quand « À sortir aujourd'hui » les liste déjà, plus aucune phrase ici (ni au téléphone, ni au bureau).
    const hors = (g.hors || []).length && dejaDits ? ""
      : (g.hors || []).length ? `<div class="ck-hors" id="garanties-hors"><p class="fort">${t("con.ck.g.hors", { n: g.hors.reduce((x, h) => x + h.n, 0) })}</p><ul class="ck-c-det">${g.hors.map(h => `<li data-hors-client="${e(h.cid || (h.prospects ? "prospects" : ""))}">${h.cid ? lienClient(h.cid, h.nom || t("con.non.nomme")) : h.prospects ? t("con.af.prospects") : t("con.ck.f.sans.client")} : ${I.nombre(h.n)} (${I.liste(h.types.map(k => { const x = t("con.af." + k); return /\bIA\b|\bAI\b/.test(x) ? x : x.toLowerCase(); }))})</li>`).join("")}</ul><p class="note">${t("con.ck.g.hors.pourquoi")}</p></div>` : "";
    const appl = g.a_appliquer.length ? `<h3>${t("con.ck.g.appliquer.titre")}</h3><ul class="ck-liste" id="mois-a-appliquer">${g.a_appliquer.map(m => `<li class="ck-g ${m.deja ? "ck-attente" : "ck-depasse"}" data-mois="${e(m.mois_offert)}"${m.deja ? " data-deja" : ""}>
        <p class="fort">${lienClient(m.cid, m.nom)}</p><p>${t(m.deja ? "con.ck.g.appliquer.deja" : "con.ck.g.appliquer", { m: nomMois(m.mois_offert) })}</p>
        <p class="note">${t("con.ck.g.appliquer.det", { l: I.liste(m.engagements.map(k => C_({ fiche_7j: "delais.fiche", premier_contenu_72h: "delais.contenu", avis_24h: "delais.avis" }[k]).toLowerCase())) })} ${m.deja ? "" : t(m.rythme === "annuel" ? "con.ck.g.appliquer.annuel" : "con.ck.g.appliquer.mensuel")}</p>
        <p><a href="#/afaire/garanties">${t("con.ck.g.appliquer.ouvrir")}</a></p></li>`).join("")}</ul>` : "";
    const att = g.attente.length ? `<h3>${t("con.ck.g.attente.titre")}</h3><ul class="ck-liste" id="delais-attente">${g.attente.map(a => `<li class="ck-g ck-attente${a.long ? " ck-long" : ""}" data-client="${e(a.cid)}">
        <div class="ck-g-tete"><p class="fort">${lienClient(a.cid, a.nom)}</p>${a.jours != null ? `<p class="ck-g-etat">${t("con.ck.g.attente.depuis", { n: a.jours })}</p>` : ""}</div>
        <p class="note">${I.liste(a.raisons.map(x => t("con.ck.g.raison." + x, { f: a.refuses || 0 })))}${a.long ? ". " + t("con.ck.g.attente.long") : "."}</p></li>`).join("")}</ul>` : "";
    const resume = g.danger.length ? t("con.ck.g.resume.danger", { n: g.danger.length }) : g.a_appliquer.length ? t("con.ck.g.resume.appliquer", { n: g.a_appliquer.length }) : t("con.ck.g.resume.calme");
    return `<section class="carte ck-bloc" id="garanties"><details class="ck-pli repliable" id="garanties-pli" data-pli-tel><summary><h2>${t("con.ck.g.titre")}</h2><span class="note ck-pli-resume">${resume}</span></summary><div class="pile ck-pli-corps"><p class="note ck-chapo">${t("con.ck.g.chapo")}</p>
      ${g.danger.length ? `<ul class="ck-liste" id="garanties-danger">${g.danger.map(ligne).join("")}</ul>` : vide}${hors}${appl}${att}</div></details></section>`; }

  const ligneControle = (c, x) => { const qui = x.nom ? lienClient(x.cid, x.nom) : "", q = x.quand ? dh(x.quand) : "";
    const k = I.a("con.ck.c.i." + c.k + "." + x.cle) ? "con.ck.c.i." + c.k + "." + x.cle : "con.ck.c.i." + c.k + ".defaut";
    return `<li>${t(k, { qui, d: q, texte: x.texte ? `<span class="casse" translate="no">${e(String(x.texte).replace(/, nœud (.*?) : /, (m, n) => `, ${t("con.noeud")} « ${n} » : `).slice(0, 160))}</span>` : "" })}</li>`; };
  // Vidéo IA (11/11/2026 ; 14/11/2026, v53 : compte API Higgsfield de BoostImpact). Le dernier essai vient du journal PRODUIT (cockpit.js) ; le compte,
  // les vidéos et la dépense du mois viennent de admin_video_ia_mois() (table higgsfield_verifications, écrite chaque jour par le workflow GitHub
  // « Vérifier la clé Higgsfield », moteur/verifier_higgsfield.py). Le solde n'est pas lisible : l'API Higgsfield n'en publie aucun (docs.higgsfield.ai,
  // 14/11/2026). Relancer : un lien vers GitHub et les clics à faire, jamais un bouton (il faudrait une clé GitHub dans le navigateur).
  const usd = x => { const n = Number(x) || 0; return I.nombre(n, Math.abs(n - Math.round(n)) < 1e-9 ? 0 : Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? 2 : 3); };
  const motifIa = m => m ? (I.a("con.ck.c.ia.motif." + m) ? t("con.ck.c.ia.motif." + m) : t("con.ck.c.ia.motif.defaut", { x: `<span translate="no">${e(m)}</span>` })) : "";
  const DEPOT_SUR = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/, RUN_SUR = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/actions\/runs\/[0-9]+$/;
  const ligneVideoIa = c => { const x = c.details[0] || {}, qui = x.nom ? " · " + lienClient(x.cid, x.nom) : "", d = x.quand ? dh(x.quand) : "";
    const k = x.cle === "faite" ? "faite" : x.cle === "plan_b" ? (c.etat === "ok" ? "normal" : c.etat === "alerte" ? "grave" : "planb") : x.cle === "desactivee" ? "coupee" : x.cle === "illisible" ? "illisible" : x.cle === "jamais" ? "jamais" : "planb";
    const dernier = `<p class="note" data-video-ia="${e(x.cle || "")}">${t("con.ck.c.ia." + k, { d, qui, motif: motifIa(x.motif), m: x.modele ? ` (<span translate="no">${e(x.modele)}</span>)` : "" })}</p>`;
    if (x.verif === undefined && x.mois === undefined) return dernier + `<p class="note">${t("con.ck.c.ia.fixe")}</p>`;      // ancien adaptateur
    const v = x.verif, m = x.mois, nm = m && m.mois ? nomMois(m.mois) : "";
    const lig = (lib, val, attr) => `<div${attr ? ` ${attr}` : ""}><dt class="note">${lib}</dt><dd>${val}</dd></div>`;
    const q = v ? t("con.ck.c.ia.q." + (I.a("con.ck.c.ia.q." + v.declenchement) ? v.declenchement : "local")) : "";
    const cle = m === null ? t("con.ck.c.ia.cle.illisible") : !v ? t("con.ck.c.ia.cle.jamais")
      : t("con.ck.c.ia.cle." + (I.a("con.ck.c.ia.cle." + v.cle_etat) ? v.cle_etat : "inattendue"), { d: dh(v.verifie_le), q, h: v.http == null ? "?" : v.http }) + (x.vieille ? " " + t("con.ck.c.ia.cle.vieille") : "");
    const inter = !v ? t("con.ck.c.ia.inter.inconnu") : v.video_ia_active ? t("con.ck.c.ia.inter.oui")
      : t("con.ck.c.ia.inter.non", { v: v.interrupteur ? `« <span translate="no">${e(v.interrupteur)}</span> »` : t("con.ck.c.ia.inter.vide") });
    const solde = (v && v.solde_lisible && v.solde_usd != null ? t("con.ck.c.ia.solde.oui", { x: usd(v.solde_usd), d: dh(v.verifie_le) }) : t("con.ck.c.ia.solde.non"))
      + (v && v.estimation_usd != null ? `<br><span class="note">${t("con.ck.c.ia.solde.prix", { x: usd(v.estimation_usd), p: usd(v.plafond_usd) })}</span>` : "");
    const depense = !m ? t("con.ck.c.ia.mois.illisible") : t("con.ck.c.ia.depense", { x: usd(m.depense_usd || 0), n: Number(m.facturees ?? m.faites) || 0 })
      + (Number(m.depense_possible_usd) > 0 ? " " + t("con.ck.c.ia.depense.possible", { x: usd(m.depense_possible_usd) }) : "")
      + `<br><span class="note">${t("con.ck.c.ia.depense.total", { x: usd(m.depense_totale_usd || 0) })}</span>`;
    const motifs = m ? Object.entries(m.motifs || {}).sort((a, b) => b[1] - a[1]).map(([mo, n]) => `${motifIa(mo)} ${I.nombre(n)}`).join(", ") : "";
    const videos = !m ? t("con.ck.c.ia.mois.illisible") : t("con.ck.c.ia.videos", { f: Number(m.faites) || 0, b: Number(m.plan_b) || 0, m: motifs, c: Number(m.desactivees) || 0 });
    const depot = v && DEPOT_SUR.test(v.depot || "") ? v.depot : null, run = v && RUN_SUR.test(v.run_url || "") ? v.run_url : null;
    const relancer = `<details class="ck-ia-relancer"><summary>${t("con.ck.c.ia.relancer")}</summary><ol class="ck-c-det">${depot ? `<li><a href="https://github.com/${e(depot)}/actions/workflows/verifier-higgsfield.yml" target="_blank" rel="noopener" data-ia-relancer>${t("con.ck.c.ia.relancer.lien")}</a></li>` : `<li>${t("con.ck.c.ia.relancer.e1")}</li>`}
        <li>${t("con.ck.c.ia.relancer.e2")}</li><li>${t("con.ck.c.ia.relancer.e3")}</li></ol><p class="note">${t("con.ck.c.ia.relancer.pourquoi")}</p>${run ? `<p class="note"><a href="${e(run)}" target="_blank" rel="noopener">${t("con.ck.c.ia.relancer.dernier")}</a></p>` : ""}</details>`;
    return `<div class="ck-ia" data-compte-ia="${e(v ? v.cle_etat : m === null ? "illisible" : "jamais")}"><p class="fort ck-ia-compte">${t("con.ck.c.ia.compte")}</p>
      <p class="note">${t("con.ck.c.ia.compte.det", { a: `<span translate="no">${e((v && v.compte) || "team@boostimpact.agency")}</span>`, f: v && v.cle_fin ? `<span translate="no">…${e(v.cle_fin)}</span>` : "" })}</p>
      <dl class="ck-ia-liste">${lig(t("con.ck.c.ia.l.cle"), cle, 'data-ia="cle"')}${lig(t("con.ck.c.ia.l.inter"), inter, 'data-ia="interrupteur"')}${lig(t("con.ck.c.ia.l.solde"), solde, 'data-ia="solde"')}
        ${lig(t("con.ck.c.ia.l.depense", { m: nm || "…" }), depense, 'data-ia="depense"')}${lig(t("con.ck.c.ia.l.videos", { m: nm || "…" }), videos, 'data-ia="videos"')}${lig(t("con.ck.c.ia.l.dernier"), dernier, 'data-ia="dernier"')}</dl>${relancer}</div>`; };
  // Lot 3 (15/11/2026, revue : le bloc Higgsfield faisait 15 lignes dans le cockpit) : une ligne, le détail se déplie.
  const resumeVideoIa = c => { const x = c.details[0] || {}, v = x.verif;
    const cle = x.mois === null ? t("con.ck.c.ia.cle.illisible") : !v ? t("con.ck.ia.resume.jamais") : t("con.ck.ia.resume.verifiee", { d: dh(v.verifie_le), etat: t("con.ck.ia.cle." + (["acceptee", "refusee", "absente", "solde_insuffisant"].includes(v.cle_etat) ? v.cle_etat : "autre")) });
    return `${cle} <span class="lien">${t("con.ck.ia.voir")}</span>`; };
  function blocControles(r) {
    return `<section class="carte ck-bloc" id="controles"><h2>${t("con.ck.c.titre")}</h2><p class="note ck-chapo">${t("con.ck.c.chapo")}</p>
      <ul class="ck-controles">${r.controles.map(c => `<li class="ck-c ck-c-${c.etat}" data-controle="${c.k}" data-etat="${c.etat}">${glyphe(c.etat)}<div>
        <p class="ck-c-tete"><span class="fort">${t("con.ck.c." + c.k)}</span><span class="ck-c-etat">${t("con.ck.etat." + c.etat)}</span></p>
        ${c.k === "video_ia" ? `<details class="ck-ia-plie" id="video-ia-detail"><summary>${resumeVideoIa(c)}</summary>${ligneVideoIa(c)}</details>` : c.etat === "ok" ? `<p class="note">${t("con.ck.c.ok." + c.k)}</p>` : c.k === "donnees" ? `<p class="note">${t("con.ck.c.i.donnees", { l: e(c.details.map(d => d.texte).join(", ")) })}</p>`
          : `<ul class="ck-c-det">${c.details.slice(0, 5).map(x => ligneControle(c, x)).join("")}${c.details.length > 5 ? `<li class="note">${t("con.ck.c.plus", { n: c.details.length - 5 })}</li>` : ""}</ul>${I.a("con.ck.c.pourquoi." + c.k) ? `<p class="note">${t("con.ck.c.pourquoi." + c.k)}</p>` : ""}`}
      </div></li>`).join("")}</ul></section>`; }

  // Lot 4 B (revue design : « RESTAURANT D'EXEMPLE » en capitales) : un nom tout en capitales (registre SIRENE de la tournée) s'écrit en casse
  // normale à l'affichage ; « Le Petit Zinc », « Bistrot de la Gare », « Restaurant d'Exemple ». Un nom en casse mixte reste tel quel.
  const PETITS = new Set(["d", "l", "de", "du", "des", "la", "le", "les", "et", "à", "au", "aux", "en", "sur", "sous"]);
  const nomLisible = x => { const s0 = String(x || ""); if (!/[A-ZÀ-Ý]{3}/.test(s0) || s0 !== s0.toUpperCase()) return s0;
    return s0.toLowerCase().replace(/[\p{L}]+/gu, (m, i) => i > 0 && PETITS.has(m) ? m : m.charAt(0).toUpperCase() + m.slice(1)).replace(/\b([dl])'(\p{L})/gu, (m, a, b) => a + "'" + b.toUpperCase()); };
  function blocPipeline(r) { const total = r.pipeline.reduce((s, x) => s + x.n, 0);
    const det = x => x.k === "relance" && r.rdv ? t("con.ck.p.rdv", { n: r.rdv }) : x.k === "actif" && r.pauses ? t("con.ck.p.pause", { n: r.pauses }) : x.k === "perdu" ? t("con.ck.per." + r.periode) : "";
    return `<section class="carte ck-bloc" id="pipeline"><details class="ck-pli repliable" id="pipeline-pli" data-pli-tel><summary><h2>${t("con.ck.p.titre")}</h2><span class="note ck-pli-resume">${t("con.ck.p.resume", { n: total })}</span></summary><div class="pile ck-pli-corps"><p class="note ck-chapo">${t("con.ck.p.chapo")}</p>
      <ol class="ck-etapes">${r.pipeline.map(x => `<li class="ck-etape${x.n ? "" : " ck-zero"}${x.k === "perdu" ? " ck-perdu" : ""}" data-etape="${x.k}" data-n="${x.n}"><span class="ck-etape-n">${I.nombre(x.n)}</span><span class="ck-etape-lib">${t("con.ck.p." + x.k)}</span>${det(x) ? `<span class="note">${det(x)}</span>` : ""}${x.noms.filter(Boolean).length ? `<span class="note ck-noms">${e(x.noms.filter(Boolean).map(nomLisible).join(", "))}${x.n > x.noms.length ? "…" : ""}</span>` : ""}</li>`).join("")}</ol>
      ${total ? "" : `<p class="texte2 ck-vide">${t("con.ck.p.vide")}</p>`}</div></details></section>`; }

  function blocFile(r) {
    const qui = g => !g.cle || !prises ? "" : blocPrise(g.cle), avecRetard = !retardsDejaListes(r);   // lot 8 : colonne « En retard » tue quand « À sortir » les liste
    return `<section class="carte ck-bloc" id="file-travail"><h2>${t("con.ck.f.titre")}</h2><p class="note ck-chapo">${t("con.ck.f.chapo")}</p>${zoneMoi()}
      ${r.file.length ? `<table class="tab ck-tab"><thead><tr><th>${C_("commerce")}</th><th>${t("con.ck.f.taches")}</th>${avecRetard ? `<th>${t("con.ck.f.retard")}</th>` : ""}<th>${t("con.ck.f.prochaine")}</th>${prises ? `<th>${t("con.ck.f.qui")}</th>` : ""}</tr></thead><tbody>
        ${r.file.map(g => `<tr data-file-client="${e(g.cid || (g.prospects ? "prospects" : ""))}"><td data-l="${C_("commerce")}"><p class="fort">${g.cid ? lienClient(g.cid, g.nom || t("con.non.nomme")) : g.prospects ? `<a href="#/afaire/prospects">${t("con.af.prospects")}</a>` : `<a href="#/afaire">${t("con.ck.f.sans.client")}</a>`}</p>${g.prises ? `<p class="note">${t("con.ck.f.cartes.prises", { n: g.prises })}</p>` : ""}</td>
          <td data-l="${t("con.ck.f.taches")}">${I.nombre(g.n)}</td>${avecRetard ? `<td data-l="${t("con.ck.f.retard")}"${g.retard ? ' class="ck-rouge fort"' : ""}>${I.nombre(g.retard)}</td>` : ""}
          <td data-l="${t("con.ck.f.prochaine")}">${g.prochaine !== Infinity ? dh(g.prochaine) : `<span class="note">${t("con.ck.f.sans.echeance")}</span>`}</td>${prises ? `<td data-l="${t("con.ck.f.qui")}">${qui(g)}</td>` : ""}</tr>`).join("")}</tbody></table>
        <p><a class="bouton second petit" href="#/afaire">${t("con.ck.f.ouvrir")}</a></p>` : `<p class="texte2 ck-vide">${t("con.ck.f.vide")}</p>`}</section>`; }

  function blocProvenance(r) { const p = r.provenance, ligne = (k, n, max) => `<li data-source="${k}"><span class="ck-src-lib">${t("con.ck.s." + k)}</span><span class="ck-src-n">${I.nombre(n)}</span><span class="ck-src-barre"><span style="width:${max ? Math.round(n / max * 100) : 0}%"></span></span></li>`;
    const gr = (titre, o) => { const max = Math.max(0, ...Object.values(o)); return `<h3>${titre}</h3><ul class="ck-sources">${Object.entries(o).map(([k, n]) => ligne(k, n, max)).join("")}</ul>`; };
    const rien = !Object.values(p.prospects).some(Boolean) && !Object.values(p.clients).some(Boolean);
    return `<section class="carte ck-bloc" id="provenance"><details class="ck-pli repliable" id="provenance-pli" data-pli-tel><summary><h2>${t("con.ck.s.titre")}</h2><span class="note ck-pli-resume">${t("con.ck.per.long." + r.periode)}</span></summary><div class="pile ck-pli-corps"><p class="note ck-chapo">${t("con.ck.per.long." + r.periode)}</p>
      ${rien ? `<p class="texte2 ck-vide">${t("con.ck.s.vide")}</p>` : gr(t("con.ck.s.prospects"), p.prospects) + gr(t("con.ck.s.clients"), p.clients)}</div></details></section>`; }

  async function cockpit(periodeDemandee) {
    const periode = CK.periodeValide(periodeDemandee), sur = p => p.catch(() => null), maintenant = Date.now();
    const debut = CK.PERIODES[periode] == null ? null : maintenant - CK.PERIODES[periode] * 864e5;
    const [col, prospectsL, brut, equipeWa] = await Promise.all([collecterAFaire(), sur(D.adminProspects()), D.adminCockpit ? sur(D.adminCockpit(debut)) : null, D.adminEquipeWhatsapp ? sur(D.adminEquipeWhatsapp()) : null]);
    const r = CK.calculer({ maintenant, periode, commerces: col.cs, delais: col.dl, prospects: prospectsL, alertes: col.alertes, afaire: col.items, prises,
      afaireIllisible: !!col.erreurs, prospectsTronques: Array.isArray(prospectsL) && prospectsL.length >= 200,   // adminProspects lit 200 prospects au plus
      brut: brut || { illisible: ["cockpit"] }, offres: OFFRES, conditions: window.RENOM_CONDITIONS, stripe: (window.RENOM_CONFIG || {}).stripe || null, mode: D.mode,
      etatFiche: FG && FG.sql ? (c => FG.sql(c) ? FG.etat(c) : (/^[A-Za-z0-9_-]{10,255}$/.test(c.google_place_id || "") ? "reconnue" : "aucune")) : null });
    afCtx = { pubs: [], dl: col.dl || [], cs: col.cs };
    vue.innerHTML = `<div class="entete ck-entete"><h1>${t("con.entree.cockpit")}</h1>
        <nav class="filtres ck-periode" id="periode" aria-label="${t("con.ck.periode")}">${Object.keys(CK.PERIODES).map(k => `<a href="#/cockpit/${k}" data-periode="${k}"${k === periode ? ' aria-current="page"' : ""}>${t("con.ck.per.bouton." + k)}</a>`).join("")}</nav></div>
      ${(() => { const plein = verdictTexte(r), dejaListes = (r.aujourdhui || {}).n != null && r.aujourdhui.n <= 8, court = dejaListes ? verdictTexte(r, true) : plein;
        // Lot 8 (DA, tour 6 : au bureau, les retards dits 5 fois) : la phrase courte partout dès que « À sortir aujourd'hui » liste les retards.
        return `<p class="ck-verdict ck-verdict-${r.niveau}" id="verdict" data-niveau="${r.niveau}">${e(court)}</p>`; })()}
      ${blocJour(r)}
      <p class="note ck-lu" id="lu">${t("con.ck.lu", { h: I.heure(maintenant) })} <button type="button" class="lien" id="relire">${t("con.ck.relire")}</button> · <a class="lien-guide" href="#/guide" data-lien-guide>${t("con.guide.lien")}</a></p><p class="msg" id="msg" role="status"></p>
      ${blocKpi(r)}
      ${/* Lot 4 B (revue design : trou d'environ 560 px sous Garanties, au bureau) : deux colonnes qui se remplissent chacune, Garanties puis
         la file par client à gauche, Contrôles techniques puis Provenance à droite ; le pipeline en pleine largeur dessous. Téléphone : même ordre. */ ""}
      ${/* Lot 8 (DA, tour 6 : grand vide sous « File de travail » au bureau) : le pipeline rejoint la colonne de gauche, le WhatsApp de l'équipe
         celle de droite ; au téléphone, même ordre qu'avant (garanties, file, pipeline, contrôles, provenance, WhatsApp). */ ""}
      <div class="ck-grille"><div class="pile ck-col">${blocGaranties(r)}${blocFile(r)}${blocPipeline(r)}</div><div class="pile ck-col">${blocControles(r)}${blocProvenance(r)}
      <section class="carte ck-bloc" id="equipe-whatsapp">${formEquipeWa(equipeWa)}<p class="msg" id="msg-eqwa" role="status"></p></section></div></div>`;
    vue.querySelectorAll("[data-pli-tel]").forEach(d => { d.open = large.matches; });
    $("relire").onclick = () => cockpit(periode);
    // WhatsApp de l'équipe (lot 6 B) : la liste entière est renvoyée (lignes vides ignorées par la base), puis le cockpit est relu.
    const fe = $("equipe-wa"); if (fe) fe.onsubmit = async ev => { ev.preventDefault(); const b = fe.querySelector("[type=submit]"); b.disabled = true;
      try { await D.adminReglerEquipeWhatsapp([...fe.querySelectorAll("[data-eq-ligne]")].map(l => ({ prenom: l.querySelector("[data-eq-prenom]").value, numero: l.querySelector("[data-eq-numero]").value })));
        await cockpit(periode); const dz = document.querySelector("details.eqwa"); if (dz) dz.open = true; const m = $("msg-eqwa"); if (m) { m.textContent = t("con.eqwa.ok"); m.scrollIntoView({ block: "nearest" }); } }
      catch (er) { b.disabled = false; const m = $("msg-eqwa"); if (m) m.textContent = ph(er.message); } };
    brancherMoi(() => cockpit(periode));
    brancherCartes(() => cockpit(periode));
  }

  // ================= Mode d'emploi (11/11/2026, demande de PJ : « il me faudrait un tuto explicatif ») : le parcours d'un nouveau client, du paiement
  // à « actif », étape par étape (le client, le robot, vous, où cliquer, combien de temps, si ça bloque, message prêt à copier), la routine du jour
  // et le glossaire. Textes fixes (con.guide.* de i18n.js), rien n'est lu dans la base. #/guide/<ancre> descend à la partie demandée.
  const ETAPES_GUIDE = ["e1", "e2", "e3", "e4", "e5", "e6", "e7"], ROUTINE = [1, 2, 3, 4, 5, 6];
  const GLOSSAIRE = ["place_id", "reliee", "acces", "declare", "delegation", "garanties", "metricool", "apublier", "sensible", "ia", "sante", "objectif"];
  async function guide(ancre) {
    const L = k => t("con.guide.l." + k), G = (e_, k) => t("con.guide." + e_ + "." + k);
    const etape = (k, i) => `<section class="carte guide-etape" id="guide-${k}"><h2>${i + 1}. ${G(k, "titre")}</h2>
        <dl class="guide-dl">${["client", "robot", "vous", "ou", "duree", "bloque"].map(r => `<div data-role="${r}"><dt>${L(r)}</dt><dd>${G(k, r)}</dd></div>`).join("")}</dl>
        ${k === "e3" ? `<div class="encart guide-mer" id="guide-google-verifie"><p class="fort">${t("con.mer.google.titre")}</p>${quandGoogle()}</div>` : ""}
        ${k === "e4" ? `<div class="encart guide-mer" id="guide-reseaux-proc"><p class="fort">${t("con.mer.proc.titre")}</p>${procReseaux()}</div>` : ""}
        ${I.a("con.guide." + k + ".message") ? `<div class="encart guide-message"><p class="fort">${L("message")}</p><p class="texte2" data-message>${G(k, "message")}</p><button type="button" class="bouton second petit" data-copier-message>${t("con.guide.copier")}</button></div>` : ""}</section>`;
    vue.innerHTML = `${entete(t("con.entree.guide"), t("con.guide.chapo"))}<p class="msg" id="msg" role="status"></p>
      <nav class="carte guide-sommaire" id="guide-sommaire" aria-label="${t("con.guide.sommaire")}"><p class="fort">${t("con.guide.sommaire")}</p>
        <ol>${ETAPES_GUIDE.map(k => `<li><a href="#/guide/${k}">${G(k, "titre")}</a></li>`).join("")}</ol>
        <p><a href="#/guide/fiche">${t("con.guide.fiche.titre")}</a> · <a href="#/guide/mer">${t("con.guide.mer.titre")}</a> · <a href="#/guide/routine">${t("con.guide.routine.titre")}</a> · <a href="#/guide/glossaire">${t("con.guide.glossaire")}</a></p></nav>
      <h2 class="guide-partie" id="guide-parcours">${t("con.guide.parcours")}</h2>
      <div class="pile" id="guide-etapes">${ETAPES_GUIDE.map(etape).join("")}</div>
      <section class="carte" id="guide-fiche"><h2>${t("con.guide.fiche.titre")}</h2><ol class="guide-liste">${[1, 2, 3, 4, 5].map(n => `<li>${t("con.guide.fiche." + n)}</li>`).join("")}</ol></section>
      <section class="carte" id="guide-mer"><h2>${t("con.guide.mer.titre")}</h2><p class="texte2">${t("con.guide.mer.chapo")}</p>
        <dl class="guide-dl">${["compte", "google", "metricool", "demarrage"].map(k => `<div data-point="${k}"><dt>${t("con.mer.nom." + k)}</dt><dd>${t("con.guide.mer." + k)}</dd></div>`).join("")}</dl></section>
      <section class="carte" id="guide-routine"><h2>${t("con.guide.routine.titre")}</h2><ol class="guide-liste">${ROUTINE.map(n => `<li>${t("con.guide.routine." + n)}</li>`).join("")}</ol></section>
      <section class="carte" id="guide-glossaire"><h2>${t("con.guide.glossaire")}</h2><dl class="guide-dl guide-glossaire">${GLOSSAIRE.map(k => `<div data-terme="${k}"><dt translate="no">${t("con.guide.g." + k + ".t")}</dt><dd>${t("con.guide.g." + k)}</dd></div>`).join("")}</dl></section>`;
    vue.querySelectorAll("[data-copier-message]").forEach(b => b.onclick = async () => { const x = b.parentElement.querySelector("[data-message]").textContent;
      try { await navigator.clipboard.writeText(x); msg(t("con.guide.copie")); } catch (er) { const r = document.createRange(); r.selectNodeContents(b.parentElement.querySelector("[data-message]")); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); msg(t("con.selectionnee")); } });
    const z = ancre && $("guide-" + ancre); if (z) z.scrollIntoView({ block: "start" });
  }

  // Routes. Anciennes adresses (emails d'alerte, workflows n8n, favoris) : chacune ouvre le même contenu à sa nouvelle place, sans étape d'historique.
  const ROUTES = { cockpit, afaire, clients, client, nouveau, journal, prospects, prospect, emails, style, photos: photosClient, depot: depotClient, guide };
  const ANCIENNES = { commerces: "clients", alertes: "afaire/alertes", apublier: "afaire/apublier", garanties: "afaire/garanties", videos: "afaire/videos", invitations: "nouveau", creer: "nouveau" };
  // Onglet allumé pour chaque écran.
  const ONGLET = { cockpit: "cockpit", afaire: "afaire", clients: "clients", client: "clients", nouveau: "clients", journal: "journal", style: "clients", photos: "clients", depot: "clients", prospects: "prospects", prospect: "prospects", emails: "prospects", guide: "guide" };
  let derniere = null;
  async function rendre() {
    const s = await D.session(); if (!s) return connexion();
    // Lien d'email d'un compte qui a ENCORE un facteur TOTP vérifié : Supabase exige le code avant de changer le mot de passe, interrupteur ou
    // non (« AAL2 session is required to update email or password when MFA is enabled ») ; retirer le facteur l'évite (BRANCHEMENT, étape 81).
    if (s.codeRequis) return doubleAuth(s, "code");
    if (s.motDePasseRequis || s.doubleAuth === "mot_de_passe") return choixMotDePasse(s);
    if (s.role !== "administrateur") return refuse();
    if (window.RENOM_ACCES.DOUBLE_AUTH_ADMIN && s.doubleAuth !== "ok") return doubleAuth(s, s.doubleAuth === "code" ? "code" : "activer");
    const [r, param, sous] = location.hash.replace("#/", "").split("/");
    if (ANCIENNES[r]) { history.replaceState(null, "", "#/" + ANCIENNES[r] + (param ? "/" + param : "")); return rendre(); }
    const ecran = ROUTES[r] ? r : "cockpit";
    ficheCourante = null;   // « Fait à … » ne se note que pour un geste fait sur la fiche ouverte (client la rouvre et la remet)
    route = ONGLET[ecran]; connecte = true; dessinerNav();
    const cle = ecran + "/" + (param || "") + "/" + (sous || ""); if (derniere !== cle) window.scrollTo(0, 0); derniere = cle;
    try { await ROUTES[ecran](param ? decodeURIComponent(param) : undefined, sous ? decodeURIComponent(sous) : undefined); } catch (er) { vue.innerHTML = `<section class="carte"><h1>${t("souci")}</h1><p>${e(ph(er.message))}</p></section>`; }
  }
  document.addEventListener("click", ev => { const a = ev.target.closest && ev.target.closest("[data-ouvrir-tache]"); if (a) tachesOuvertes.add(a.dataset.ouvrirTache); });
  document.addEventListener("click", async ev => { if (ev.target.closest("#sortir")) { await D.quitter(); location.hash = ""; rendre(); } });
  large.addEventListener("change", dessinerNav);
  // Lot 7 : volets du cockpit ouverts au bureau, repliés au téléphone (indicateurs, garanties, provenance, pipeline), recalés quand la largeur change.
  large.addEventListener("change", () => document.querySelectorAll("[data-pli-tel]").forEach(d => { d.open = large.matches; }));
  window.addEventListener("hashchange", rendre); rendre();
})();
