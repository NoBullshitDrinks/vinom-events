/* =========================================================
   AGENDA ÉVÉNEMENTS GDD2 × VINOM — source de données
   v3.4 — 30/11/2026
   Fichier partagé par index.html (6 mois) et agenda-3mois.html.
   ---------------------------------------------------------
   Deux modes :
   (a) autonome — les événements sont écrits dans EVENTS ci-dessous ;
   (b) Google Sheet — coller le lien CSV dans CSV_URL.
       Fichier → Partager → Publier sur le web → onglet EVENTS
       → « Valeurs séparées par des virgules (.csv) ».
   Colonnes attendues, dans cet ordre :
   Date ; Heure_debut ; Heure_fin ; Type ; Titre ; Fournisseur ;
   Lieu ; Public ; Statut ; Composantes ; Jauge ; Lien
   Date au format JJ/MM/AAAA, vide pour une venue sans date arrêtée.
   Composantes séparées par des barres verticales.
   ========================================================= */

const CSV_URL = "";

/* Bouton « Signaler un événement »
   EMAIL_ALERTE : destinataire des demandes d'ajout.
   WORKER_URL   : si renseigné, la demande part directement depuis la page
                  (Cloudflare Worker + Mailjet, voir worker-alerte-evenement.js).
                  Si vide, la page ouvre la messagerie du demandeur avec le
                  message pré-rempli. Les deux fonctionnent. */
const EMAIL_ALERTE = "vins@vinom.fr";
const WORKER_URL   = "https://agenda-alerte-worker.lecoindalex.workers.dev/";

const TYPES = {
  JV:   {nom:"Journée vigneron",     badge:"Journée",       couleur:"#1F4E79", occupeGDD2:true},
  MC:   {nom:"Master Class",         badge:"Master Class",  couleur:"#2E75B6", occupeGDD2:true},
  TV:   {nom:"Tournée vigneron",     badge:"Tournée",       couleur:"#70AD47", occupeGDD2:false},
  SO:   {nom:"Sortie clients",       badge:"Sortie",        couleur:"#C55A11", occupeGDD2:false},
  SP:   {nom:"Salon professionnel",  badge:"Salon",         couleur:"#7A5C00", occupeGDD2:false},
  PRIV: {nom:"Privatisation",        badge:"Privatisation", couleur:"#7030A0", occupeGDD2:true},
  FERM: {nom:"Fermeture",            badge:"Fermeture",     couleur:"#C00000", occupeGDD2:true},
  RC:   {nom:"Réunion commerciale",  badge:"Réunion",       couleur:"#5A6B7B", occupeGDD2:false},
  DEP:  {nom:"Déplacement",          badge:"Déplacement",   couleur:"#8C6D3F", occupeGDD2:false},
  EV:   {nom:"Événement",            badge:"Événement",     couleur:"#17858C", occupeGDD2:false}
};

/* Types qui consomment le quota mensuel de soirées GDD2 */
const TYPES_QUOTA = ["JV","MC"];

const REGLES = {
  joursPrivilegies:[1,2,3],   // lundi, mardi, mercredi
  joursOption:[4],            // jeudi, en dernier recours
  moisCreux:[6,7],            // juillet, août
  quota:2
};

const EVENTS = [
  {
    Date:"28/08/2026", Heure_debut:"", Heure_fin:"", Type:"DEP",
    Titre:"Déplacement équipe VINOM — Les Vins J.M. AUJOUX (jour 1)",
    Fournisseur:"Les Vins J.M. AUJOUX",
    Lieu:"44 rue des Sarments, 69820 Fleurie", Public:"Interne", Statut:"Confirmé",
    Composantes:"Visite du domaine|Réunion commerciale", Jauge:"", Lien:""
  },
  {
    Date:"29/08/2026", Heure_debut:"", Heure_fin:"", Type:"DEP",
    Titre:"Déplacement équipe VINOM — Les Vins J.M. AUJOUX (jour 2)",
    Fournisseur:"Les Vins J.M. AUJOUX",
    Lieu:"44 rue des Sarments, 69820 Fleurie", Public:"Interne", Statut:"Confirmé",
    Composantes:"Visite du domaine|Réunion commerciale", Jauge:"", Lien:""
  },
  {
    Date:"04/09/2026", Heure_debut:"12:30", Heure_fin:"", Type:"RC",
    Titre:"Déjeuner Champagne Gosset — vendeurs VINOM",
    Fournisseur:"Champagne Gosset",
    Lieu:"Chez Fred, 190 bis boulevard Pereire, 75017 Paris", Public:"Interne", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"23/09/2026", Heure_debut:"12:30", Heure_fin:"", Type:"RC",
    Titre:"Déjeuner — Mathieu, Le Jas des Papes et Domaine du Pavillon",
    Fournisseur:"Le Jas des Papes",
    Lieu:"La Table d'Anatole, 50 rue Anatole France, 92300 Levallois-Perret", Public:"Interne", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"23/09/2026", Heure_debut:"", Heure_fin:"", Type:"MC",
    Titre:"Famille Audibert — Châteauneuf-du-Pape",
    Fournisseur:"Le Jas des Papes",
    Lieu:"GDD2 Batignolles", Public:"B2C", Statut:"Confirmé",
    Composantes:"Soirée animée par le vigneron", Jauge:"", Lien:""
  },
  {
    Date:"25/09/2026", Heure_debut:"12:30", Heure_fin:"", Type:"RC",
    Titre:"Déjeuner équipe VINOM — Cheval Quancard",
    Fournisseur:"Cheval Quancard",
    Lieu:"GDD2 Batignolles (à confirmer)", Public:"Interne", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"18/09/2026", Heure_debut:"", Heure_fin:"", Type:"MC",
    Titre:"Domaine de la Grande Sieste",
    Fournisseur:"Domaine de la Grande Sieste",
    Lieu:"GDD2 Batignolles", Public:"B2C", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"28/09/2026", Heure_debut:"10:00", Heure_fin:"18:00", Type:"RC",
    Titre:"Journée agents Caviar de Neuvic",
    Fournisseur:"Caviar de Neuvic",
    Lieu:"Comptoir Caviar de Neuvic, 16 rue de l'Odéon, 75006 Paris", Public:"Interne", Statut:"Confirmé",
    Composantes:"Dégustation caviar, dont le Naccarii|Confit d'esturgeon fumé|Jambon ibérique Cinco Jotas|RSVP obligatoire avant le 10/09", Jauge:"", Lien:"https://nobullshitdrinks.github.io/vinom-promos/caviar-neuvic-28-septembre.html"
  },
  {
    Date:"30/09/2026", Heure_debut:"", Heure_fin:"", Type:"TV",
    Titre:"Clos Regain à Paris — Alice Vidal",
    Fournisseur:"Clos Regain (Jurançon)",
    Lieu:"Tournées clientèle Paris", Public:"Interne", Statut:"Confirmé",
    Composantes:"Créneaux libres : mercredi 30/09 après-midi ou jeudi 01/10 matin|Jeudi 01/10 après-midi : tournée avec Jean-Yves (déjeuner 13h30)|Autres dates disponibles : 27-28-29/10|Réserver : commercial@closregain.fr — 07 66 22 60 43", Jauge:"", Lien:"https://closregain.fr/"
  },
  {
    Date:"02/10/2026", Heure_debut:"09:00", Heure_fin:"12:00", Type:"RC",
    Titre:"Réunion vendeurs — M. Chapoutier et Maison Aegerter (sous réserve)",
    Fournisseur:"M. Chapoutier / Maison Aegerter",
    Lieu:"GDD2 Batignolles", Public:"Interne", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"05/10/2026", Heure_debut:"09:30", Heure_fin:"16:30", Type:"SP",
    Titre:"Salon Loire Vini Be Good",
    Fournisseur:"Vini Be Good",
    Lieu:"Le Perchoir, Paris 11e", Public:"B2B", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:"https://my.weezevent.com/le-perchoir-2026"
  },
  {
    Date:"05/10/2026", Heure_debut:"", Heure_fin:"", Type:"SP",
    Titre:"Dégustation annuelle Louis Latour — retours avant le 21/08 faits ?",
    Fournisseur:"Maison Louis Latour",
    Lieu:"Automobile Club de France, 6 place de la Concorde, 75008 Paris", Public:"B2B", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"06/10/2026", Heure_debut:"", Heure_fin:"", Type:"MC",
    Titre:"Château Latour-Martillac",
    Fournisseur:"Château Latour-Martillac",
    Lieu:"GDD2 Batignolles", Public:"B2C", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"08/10/2026", Heure_debut:"19:00", Heure_fin:"", Type:"EV",
    Titre:"La Chablisienne × Perseverance — vente aux enchères",
    Fournisseur:"La Chablisienne",
    Lieu:"Aguttes, 164 bis avenue Charles de Gaulle, 92200 Neuilly-sur-Seine", Public:"B2B", Statut:"Confirmé",
    Composantes:"Exposition les 6, 7 et 8 octobre|Dégustation le 8 à 19h|Vente aux enchères le 8 à 20h|En présence du Dr Jean-Louis Étienne, médecin explorateur|Les Magnums Vénérables 2017", Jauge:"", Lien:""
  },
  {
    Date:"09/10/2026", Heure_debut:"11:45", Heure_fin:"", Type:"RC",
    Titre:"Dégustation — Domaines Devillard (Château de Chamirey), avec Aurore Devillard",
    Fournisseur:"Domaines Devillard — Château de Chamirey",
    Lieu:"GDD2 Batignolles", Public:"Interne", Statut:"Confirmé",
    Composantes:"Présentation de tous les domaines par Aurore Devillard|Dégustation de toute la gamme|Présence de tous les vendeurs demandée", Jauge:"", Lien:""
  },
  {
    Date:"12/10/2026", Heure_debut:"", Heure_fin:"", Type:"EV",
    Titre:"Date limite de commande — Champagne Week",
    Fournisseur:"",
    Lieu:"", Public:"Interne", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"12/10/2026", Heure_debut:"10:00", Heure_fin:"18:00", Type:"SP",
    Titre:"Salon Bourgogne de Vigne en Verre",
    Fournisseur:"Bourgogne de Vigne en Verre",
    Lieu:"Restaurant Sourire Trousseau, 12 rue Théophile Roussel, 75012 Paris (métro Ledru-Rollin)", Public:"B2B", Statut:"Confirmé",
    Composantes:"Entrée libre", Jauge:"", Lien:"https://www.bourgogne-vigne-verre.com"
  },
  {
    Date:"12/10/2026", Heure_debut:"10:30", Heure_fin:"18:30", Type:"SP",
    Titre:"10e Salon Pardela — Wines & Spirits",
    Fournisseur:"Pardela Wines & Spirits",
    Lieu:"Pavillon Ledoyen, 8 avenue Dutuit, 75008 Paris", Public:"B2B", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"13/10/2026", Heure_debut:"", Heure_fin:"", Type:"MC",
    Titre:"Domaine Grosbois — Nicolas Grosbois",
    Fournisseur:"Grosbois — Domaine des Hauts Baigneux",
    Lieu:"GDD2 Batignolles", Public:"B2C", Statut:"Confirmé",
    Composantes:"Soirée animée par le vigneron", Jauge:"", Lien:""
  },
  {
    Date:"14/10/2026", Heure_debut:"", Heure_fin:"", Type:"TV",
    Titre:"Tournée et déjeuner vendeurs — Nicolas Grosbois",
    Fournisseur:"Grosbois — Domaine des Hauts Baigneux",
    Lieu:"Clientèle Île-de-France", Public:"Interne", Statut:"Confirmé",
    Composantes:"Matinée : tournée clientèle avec Nicolas Grosbois|Déjeuner au Père Louis 38 rue Monsieur Le Prince, 75006 Paris avec tous les vendeurs", Jauge:"", Lien:""
  },
  {
    Date:"16/10/2026", Heure_debut:"11:45", Heure_fin:"", Type:"RC",
    Titre:"Dégustation — Domaine de la Grande Sieste",
    Fournisseur:"Domaine de la Grande Sieste (carte LOGV)",
    Lieu:"GDD2 Batignolles", Public:"Interne", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"19/10/2026", Heure_debut:"", Heure_fin:"", Type:"EV",
    Titre:"Champagne Week — du 19 au 25 octobre",
    Fournisseur:"",
    Lieu:"", Public:"Mixte", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"20/10/2026", Heure_debut:"", Heure_fin:"", Type:"EV",
    Titre:"Clôture des commandes — Beaujolais Nouveau 2026",
    Fournisseur:"",
    Lieu:"", Public:"Interne", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"23/10/2026", Heure_debut:"", Heure_fin:"", Type:"EV",
    Titre:"Champagne Day",
    Fournisseur:"",
    Lieu:"", Public:"Mixte", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"19/11/2026", Heure_debut:"", Heure_fin:"", Type:"EV",
    Titre:"Beaujolais Nouveau 2026 — mise en vente",
    Fournisseur:"",
    Lieu:"", Public:"Mixte", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"30/10/2026", Heure_debut:"09:00", Heure_fin:"12:00", Type:"RC",
    Titre:"Réunion vendeurs VINOM — dégustation Domaine Faiveley",
    Fournisseur:"Domaine Faiveley",
    Lieu:"GDD2 Batignolles", Public:"Interne", Statut:"Confirmé",
    Composantes:"Dégustation en présence d'Eve Faiveley", Jauge:"", Lien:""
  },
  {
    Date:"03/11/2026", Heure_debut:"", Heure_fin:"", Type:"TV",
    Titre:"Clos Regain à Paris — Alice Vidal",
    Fournisseur:"Clos Regain (Jurançon)",
    Lieu:"Tournées clientèle Paris", Public:"Interne", Statut:"Confirmé",
    Composantes:"Tournées les mardi 3 et mercredi 4 novembre|Mercredi 4 : tournée avec Michele|Déjeuner du 4 ouvert à tous les vendeurs — adresse à venir|Réserver : commercial@closregain.fr — 07 66 22 60 43", Jauge:"", Lien:"https://closregain.fr/"
  },
  {
    Date:"06/11/2026", Heure_debut:"12:30", Heure_fin:"", Type:"RC",
    Titre:"Déjeuner et Master Class — M. Lurton",
    Fournisseur:"Pardela Wines & Spirits",
    Lieu:"L'Ardoise, 28 rue du Mont Thabor, 75001 Paris", Public:"Interne", Statut:"Confirmé",
    Composantes:"Master Class sur les vins français de M. Lurton|Agents VINOM invités au déjeuner|Retour souhaité : chd@pardelawines.com — 05 57 55 12 19", Jauge:"", Lien:""
  },
  {
    Date:"24/11/2026", Heure_debut:"12:00", Heure_fin:"", Type:"RC",
    Titre:"Déjeuner-dégustation Gustave Lorentz — Clara Lorentz",
    Fournisseur:"Gustave Lorentz",
    Lieu:"Le Comptoir des Résistants, 18 rue du Château d'Eau, 75010 Paris (à confirmer par Michele)", Public:"Interne", Statut:"Confirmé",
    Composantes:"Tous les vendeurs attendus", Jauge:"", Lien:""
  },
  {
    Date:"24/11/2026", Heure_debut:"19:00", Heure_fin:"", Type:"MC",
    Titre:"Gustave Lorentz — Clara Lorentz",
    Fournisseur:"Gustave Lorentz",
    Lieu:"GDD2 Batignolles", Public:"B2C", Statut:"Confirmé",
    Composantes:"Soirée animée par Clara Lorentz", Jauge:"", Lien:""
  },
  {
    Date:"26/11/2026", Heure_debut:"", Heure_fin:"", Type:"TV",
    Titre:"Tournée Clara Lorentz dans l'Oise — à confirmer",
    Fournisseur:"Gustave Lorentz",
    Lieu:"Clientèle Oise (60)", Public:"Interne", Statut:"Confirmé",
    Composantes:"Tournée avec Aurélien", Jauge:"", Lien:""
  },
  {
    Date:"02/12/2026", Heure_debut:"", Heure_fin:"", Type:"JV",
    Titre:"Caves du Roussillon — Andy, Philippe Gard et Mathieu Semper",
    Fournisseur:"Caves du Roussillon",
    Lieu:"Clientèle Île-de-France + GDD2 Batignolles", Public:"Mixte", Statut:"Confirmé",
    Composantes:"Coume del Mas (Philippe Gard) et Domaine Semper (Mathieu Semper)|Après-midi : tournée Caves du Roussillon, qui se positionne ?|Soirée Master Class aux GDD2", Jauge:"", Lien:""
  },
  {
    Date:"03/12/2026", Heure_debut:"", Heure_fin:"", Type:"TV",
    Titre:"Tournée Caves du Roussillon — Benoit Brument",
    Fournisseur:"Caves du Roussillon",
    Lieu:"Clientèle Île-de-France", Public:"Interne", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"04/12/2026", Heure_debut:"09:30", Heure_fin:"", Type:"RC",
    Titre:"Réunion vendeurs VINOM — dégustation Caves du Roussillon",
    Fournisseur:"Caves du Roussillon",
    Lieu:"GDD2 Batignolles", Public:"Interne", Statut:"Confirmé",
    Composantes:"09h30 : réunion vendeurs et dégustation Caves du Roussillon|Dégustation Les Jamelles avec Patrick Van Den Driessche|Dégustation CVBG (Thiénot \u0026 Dufouleur) avec Margaux Dufouleur|Déjeuner sur place, à confirmer|À noter dès maintenant dans vos agendas", Jauge:"", Lien:""
  },
  {
    Date:"05/12/2026", Heure_debut:"", Heure_fin:"", Type:"SO",
    Titre:"Jumping de Paris — invitation Cheval Quancard",
    Fournisseur:"Cheval Quancard",
    Lieu:"Paris Expo Porte de Versailles — entrée VIP", Public:"B2B", Statut:"Confirmé",
    Composantes:"Restaurant éphémère VIP du Jumping de Paris, en marge du Salon du Cheval|Équipe VINOM, clients et prospects invités par Jean-Thomas Paco", Jauge:"", Lien:""
  },
   {
    Date:"11/12/2026", Heure_debut:"11:00", Heure_fin:"", Type:"RC",
    Titre:"Déjeuner-dégustation Domaine Serge Laloue",
    Fournisseur:"Domaine Serge Laloue",
    Lieu:"GDD2 (sans doute)", Public:"Interne", Statut:"Confirmé",
    Composantes:"Tous les vendeurs attendus", Jauge:"", Lien:""
  },
  {
    Date:"11/01/2027", Heure_debut:"10:00", Heure_fin:"18:00", Type:"SP",
    Titre:"Salon Terra Nostrum — 3e édition",
    Fournisseur:"Tutiac",
    Lieu:"La Bonne Franquette, 2 rue des Saules / 18 rue Saint-Rustique, 75018 Paris (Montmartre)", Public:"B2B", Statut:"Confirmé",
    Composantes:"Notre fournisseur vigneron Tutiac sera présent sur l'événement|Collectif d'une dizaine de caves coopératives, vins et terroirs|Master Class animée par David Orta, parrain de l'édition|Charlotte Vernet sur les volets marketing et prospection|Visite des vignes de Montmartre possible, sur inscription le jour J|Contact : Clémence Lafon — clemence.lafon@tutiac.com — 06 37 49 86 25", Jauge:"", Lien:"https://event.oandb.fr/fr/terra-nostrum-2027"
  },
  {
    Date:"13/01/2027", Heure_debut:"10:00", Heure_fin:"16:00", Type:"EV",
    Titre:"Réunion + Dégustation + Déjeuner Carafon aux GDD2",
    Fournisseur:"Carafon (groupement de vignerons)",
    Lieu:"GDD2 Batignolles", Public:"Interne", Statut:"Confirmé",
    Composantes:"Jérôme Camps + Vignerons. À noter dans vos agendas!!!", Jauge:"", Lien:""
  },
  {
    Date:"14/02/2027", Heure_debut:"", Heure_fin:"", Type:"SP",
    Titre:"Salon Carafon",
    Fournisseur:"Carafon (groupement de vignerons)",
    Lieu:"Palais de Tokyo, 13 avenue du Président Wilson, 75116 Paris", Public:"B2B", Statut:"Confirmé",
    Composantes:"", Jauge:"", Lien:""
  },
  {
    Date:"", Heure_debut:"", Heure_fin:"", Type:"JV",
    Titre:"Domaine Pierre Chavin",
    Fournisseur:"Domaine Pierre Chavin",
    Lieu:"", Public:"Mixte", Statut:"Sur les rangs",
    Composantes:"Tournée VINOM|Mini-salon VINOM|Master Class GDD", Jauge:"", Lien:""
  }
];

/* =========================================================
   Outils communs
   ========================================================= */
const MOIS  = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const JOURS = ["dim","lun","mar","mer","jeu","ven","sam"];
const JOURS_LONG = ["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];

const AUJOURDHUI = (() => { const d = new Date(); d.setHours(0,0,0,0); return d; })();

function parseDate(s){
  if(!s) return null;
  const m = String(s).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(!m) return null;
  const d = new Date(+m[3], +m[2]-1, +m[1]);
  d.setHours(0,0,0,0);
  return isNaN(d) ? null : d;
}
const cleDate = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const cleMois = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
const echappe = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const puces = e => (e.Composantes || "").split("|").map(x => x.trim()).filter(Boolean);

function parseCSV(txt){
  const lignes = []; let champ = "", ligne = [], guill = false;
  for(let i=0;i<txt.length;i++){
    const c = txt[i];
    if(guill){
      if(c === '"'){ if(txt[i+1] === '"'){ champ += '"'; i++; } else guill = false; }
      else champ += c;
    }
    else if(c === '"') guill = true;
    else if(c === ","){ ligne.push(champ); champ = ""; }
    else if(c === "\n"){ ligne.push(champ); lignes.push(ligne); ligne = []; champ = ""; }
    else if(c !== "\r") champ += c;
  }
  if(champ.length || ligne.length){ ligne.push(champ); lignes.push(ligne); }
  if(!lignes.length) return [];
  const entetes = lignes[0].map(h => h.trim());
  return lignes.slice(1)
    .filter(l => l.some(v => String(v).trim() !== ""))
    .map(l => Object.fromEntries(entetes.map((h,i) => [h, (l[i] ?? "").trim()])));
}

/* Événements datés, triés. Les venues sans date sortent par prepareRangs(). */
function prepare(brut){
  return brut
    .map(e => ({...e, _d: parseDate(e.Date)}))
    .filter(e => e._d && e.Type && TYPES[e.Type] && e.Statut !== "Annulé")
    .sort((a,b) => a._d - b._d || (a.Heure_debut || "").localeCompare(b.Heure_debut || ""));
}
function prepareRangs(brut){
  return brut.filter(e => !parseDate(e.Date) && e.Type && TYPES[e.Type] && e.Statut !== "Annulé");
}

/* Charge le Google Sheet si CSV_URL est renseigné, sinon garde EVENTS. */
async function chargerDonnees(){
  if(!CSV_URL) return EVENTS;
  try{
    const r = await fetch(CSV_URL, {cache:"no-store"});
    if(!r.ok) throw new Error("HTTP " + r.status);
    const lignes = parseCSV(await r.text());
    return lignes.length ? lignes : EVENTS;
  }catch(err){
    console.warn("Google Sheet inaccessible, données intégrées utilisées.", err);
    return EVENTS;
  }
}
