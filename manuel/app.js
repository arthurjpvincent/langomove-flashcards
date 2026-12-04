/* Manuel V2 numérique « L'anglais en mouvement » : la fiche en poche (A), le mode séance (B), le carnet de classe (C), Voice check, relevés par élève et livret scolaire. Français et anglais.
   Données : data.js et data-en.js (export_web.py). Tout ce qui est saisi reste sur l'appareil (localStorage) : le carnet, les prénoms et les relevés, l'avancement du Voice check. Aucun envoi. */
(function () {
  'use strict';
  var MD = window.MD, app = document.getElementById('app'), nav = document.getElementById('nav');
  var CACHE = 'manuel-v4', LANG = 'fr', M, G, TH, FLAGS = {};
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cap = function (s) { return s.replace(/^./, function (c) { return c.toUpperCase(); }); };
  var fold = function (s) { s = String(s == null ? '' : s).toLowerCase(); return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s; };
  var COL = { 'é': '#c2410c', 'j': '#0f766e', 'r': '#6d28d9' }, MC = { 'é': 'e', 'j': 'j', 'r': 'r' };
  var SPK = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a4 4 0 010 6"/></svg>';
  var st = { q: '', mom: '', th: '' }, SEL = {}, T0 = {}, keepScroll = false, tick = null, lock = null;
  var prep = { theme: 'couleurs', niv: 'gs', mode: 'connus', off: {} };

  /* ---------- textes de l'interface ---------- */
  var T = {
    fr: {
      nav: ['Jeux', 'Thèmes', 'Phrases', 'Séances', 'Carnet'], other: 'English', kick: "L'anglais en mouvement · GS et CP", h24: '25 jeux, 2 rituels de fin', st1: 'Démarrer : cinq jeux que vos élèves connaissent déjà', st1s: 'Jacadi, 1, 2, 3, soleil, le béret, le jeu du chat, les chaises musicales : les règles ne changent pas, seuls les mots changent.', st2: 'Les vingt autres jeux', search: 'Chercher un jeu ou un mot', sph: 'béret, colours, cerceaux…',
      all: 'Tous', mom: { 'é': 'Échauffement', 'j': 'Jeu principal', 'r': 'Retour au calme' }, theme: 'Thème', allth: 'Tous les thèmes', none: 'Aucun jeu ne correspond. Effacer la recherche ou choisir « Tous ».',
      back24: '‹ Les jeux', inten: 'intensité', de: 'de {} à {}', but: "But pour l'élève", vid: 'Voir le jeu en 30 secondes', film: 'Le film du jeu', which: 'Avec quel thème ?', base: 'base', change: 'Ce qui change',
      dire: "Ce que l'on dit", ens: "L'enseignant dit", el: "L'élève dit", disp: 'Dispositif et matériel', mener: 'Mener le jeu', regle: 'Règle à connaître', vig: 'Point de vigilance', room: 'Mener ce jeu dans la salle',
      vocab: 'Le vocabulaire : ', reserve: 'En réserve', fc: 'Flashcards à imprimer et sons', objobs: 'Objectifs et observation', langue: 'Objectif de langue', al: 'Activité langagière', corps: 'Objectif pour le corps',
      obs: "Ce que l'enseignant observe", vars: 'Les variables', simp: 'Pour simplifier', comp: 'Pour complexifier', intens: "Pour monter ou baisser l'intensité", altname: 'Nom du jeu chez les volontaires : ', adapted: 'Toute la fiche est écrite pour ce thème.', basethm: 'Thème de base du jeu. Choisir un autre thème réécrit toute la fiche.', also: 'Avec ce thème', vidbase: 'tournée avec le thème ', basemore: 'Les autres versions du jeu et ses compléments sont décrits avec le thème de base : ', listen: 'Écouter : ',
      k6: 'Six mots par séance', h12: 'Les 12 thèmes', back12: '‹ Les 12 thèmes', six: 'Les six mots de la séance', gbase: "Jeux dont c'est le thème de base", gplug: 'Jeux où il se branche', nonegame: 'Aucun.', today6: 'les mots de la séance du jour',
      kcl: '31 phrases, toujours avec le même geste', hcl: 'Phrases pour gérer la classe', pcl: "La phrase n'est pas traduite aux élèves : le français est là pour l'enseignant.", geste: 'geste : ',
      kse: 'Composer sa séance', hse: 'Huit séances prêtes', pse: "En GS : 30 minutes, trois jeux, six mots. En CP : 45 minutes, quatre jeux, six mots. L'ordre suit la courbe calme, intense, calme.", prepbtn: 'Préparer une séance en trois questions',
      backse: '‹ Les séances', kready: 'Séance toute prête', keep: "Cinq jeux, dans l'ordre. En GS, en garder trois ; en CP, quatre ; toujours le premier et le dernier.", fiche: 'Fiche', launch: 'Lancer la séance', game1: 'jeu', gameN: 'jeux',
      sixof: 'Les six mots : ', caching: 'Enregistrement des sons de la séance…', cached: 'Sons enregistrés : la séance se mène sans réseau (les vidéos, non).', miss1: ' son non enregistré : la séance aura besoin du réseau.', missN: ' sons non enregistrés : la séance aura besoin du réseau.', nocache: 'Ce navigateur ne permet pas le mode sans réseau.',
      quit: 'Quitter', quitl: 'Quitter le mode séance', gameof: 'Jeu {} sur {}', step: 'Étape', withth: 'Avec le thème ', inthis: 'Dans cette séance', replay: 'Rejouer une manche', nextg: 'Jeu suivant : ', endse: 'Terminer la séance', endg: 'Terminer le jeu', prev: 'Étape précédente',
      done: 'Séance terminée', done1: 'Jeu terminé', noteit: 'Noter dans le carnet', backto: 'Revenir', other2: 'Choisir une autre séance',
      kprep: 'Préparer', hprep: 'Trois questions, une séance', q1: '1 · Quel thème ?', q2: '2 · Quelle classe ?', gs: 'GS · 3 jeux · 30 min', cp: 'CP · 4 jeux · 45 min', q3: '3 · Des jeux connus ou un jeu nouveau ?', connus: 'Plutôt des jeux déjà joués', nouveaux: 'Plutôt des jeux nouveaux',
      prop: 'La séance proposée', swap: 'Changer', already: 'déjà joué', newg: 'nouveau', again: 'à rejouer', nover: 'pas de version écrite pour ce thème : reprendre ses six mots', later: 'Garder pour plus tard', prepnote: "Le choix suit le manuel : un échauffement, un ou deux jeux principaux, un retour au calme, pris parmi les jeux de ce thème ou ceux où il se branche.",
      kcar: 'Carnet', hcar: 'Le carnet de la classe', priv: "Enregistré sur cet appareil seulement. Aucun nom d'élève : le carnet décrit la classe, pas les enfants.", nostore: "Ce navigateur n'enregistre rien : le carnet sera perdu à la fermeture de la page.", cname: 'Nom de la classe', cnph: 'CP de Mme …',
      planned: 'Séances prévues', played: 'Séances jouées', empty: "Rien encore. Une séance s'inscrit ici quand elle est préparée ou menée jusqu'au bout.", toreplay: 'À rejouer', suite: { tel: 'à rejouer tel quel', simp: 'à simplifier', comp: 'à complexifier' },
      thplayed: 'Thèmes joués', gplayed: 'Jeux joués', of24: ' sur 24', times: ' fois', obsgrid: "Observation : dernier relevé par item", lev: ['', 'Pas encore', 'Quelques-uns', 'La plupart'], exp: 'Exporter le carnet (fichier)', erase: 'Effacer le carnet', erase2: 'Confirmer : tout effacer',
      knote: 'Noter la séance', next: 'Pour la prochaine fois', seen: "Ce que j'ai observé", free: 'Notes', freeph: 'Ce qui a marché, ce qui est à changer…', finish: 'Terminé', del: 'Supprimer cette séance', del2: 'Confirmer la suppression', backcar: '‹ Le carnet', start: 'Lancer', gsl: 'GS : ', min: 'min', to: 'à'
    },
    en: {
      nav: ['Games', 'Themes', 'Phrases', 'Sessions', 'Logbook'], other: 'Français', kick: 'English on the move · ages 5 to 7', h24: '25 games, 2 closing rituals', st1: 'Getting started: five games the children already know', st1s: 'The rules stay the same; only the words change.', st2: 'The twenty other games', search: 'Search for a game or a word', sph: 'flag, colours, hoops…',
      all: 'All', mom: { 'é': 'Warm-up', 'j': 'Main game', 'r': 'Cool-down' }, theme: 'Theme', allth: 'All themes', none: 'No game matches. Clear the search or choose “All”.',
      back24: '‹ The games', inten: 'intensity', de: '{} to {}', but: "The child's goal", vid: 'Watch the game in 30 seconds', film: 'The game in pictures', which: 'With which theme?', base: 'base', change: 'What changes',
      dire: 'What is said', ens: 'The teacher says', el: 'The child says', disp: 'Set-up and equipment', mener: 'Running the game', regle: 'Rule to know', vig: 'Watch out', room: 'Run this game in the hall',
      vocab: 'Vocabulary: ', reserve: 'Extra words', fc: 'Printable flashcards and sounds', objobs: 'Aims and observation', langue: 'Language aim', al: 'Language activity', corps: 'Movement aim',
      obs: 'What the teacher looks for', vars: 'Variations', simp: 'Easier', comp: 'Harder', intens: 'More or less intense', altname: 'Name in the French handbook: ', adapted: 'The whole sheet is written for this theme.', basethm: "The game's base theme. Choosing another theme rewrites the whole sheet.", also: 'With this theme', vidbase: 'filmed with the theme: ', basemore: 'Other versions of the game and its extras are described with the base theme: ', listen: 'Listen: ',
      k6: 'Six words per session', h12: 'The 12 themes', back12: '‹ The 12 themes', six: 'The six words of the session', gbase: 'Games with this base theme', gplug: 'Games it plugs into', nonegame: 'None.', today6: "the words of the day's session",
      kcl: '31 phrases, always with the same gesture', hcl: 'Classroom-management phrases', pcl: 'Phrases to keep in English for the whole session. Each one always goes with the same gesture.', geste: 'gesture: ',
      kse: 'Building a session', hse: 'Eight ready-made sessions', pse: 'Ages 5 to 6 (GS): 30 minutes, three games, six words. Ages 6 to 7 (CP): 45 minutes, four games, six words. The order follows a calm, intense, calm curve.', prepbtn: 'Plan a session in three questions',
      backse: '‹ Sessions', kready: 'Ready-made session', keep: 'Five games, in order. Keep three in GS and four in CP, always the first and the last.', fiche: 'Sheet', launch: 'Start the session', game1: 'game', gameN: 'games',
      sixof: 'The six words: ', caching: 'Saving the sounds of the session…', cached: 'Sounds saved: the session runs without a network (the videos do not).', miss1: ' sound not saved: the session will need a network.', missN: ' sounds not saved: the session will need a network.', nocache: 'This browser cannot work offline.',
      quit: 'Quit', quitl: 'Quit session mode', gameof: 'Game {} of {}', step: 'Step', withth: 'With the theme: ', inthis: 'In this session', replay: 'Play another round', nextg: 'Next game: ', endse: 'End the session', endg: 'End the game', prev: 'Previous step',
      done: 'Session over', done1: 'Game over', noteit: 'Record in the logbook', backto: 'Go back', other2: 'Choose another session',
      kprep: 'Plan', hprep: 'Three questions, one session', q1: '1 · Which theme?', q2: '2 · Which class?', gs: 'GS · 3 games · 30 min', cp: 'CP · 4 games · 45 min', q3: '3 · Familiar games or a new one?', connus: 'Mostly games already played', nouveaux: 'Mostly new games',
      prop: 'Suggested session', swap: 'Change', already: 'played before', newg: 'new', again: 'play again', nover: 'no written version for this theme: reuse its six words', later: 'Keep for later', prepnote: 'The choice follows the handbook: a warm-up, one or two main games, a cool-down, taken from the games of this theme or those it plugs into.',
      kcar: 'Logbook', hcar: 'The class logbook', priv: 'Saved on this device only. No child names: the logbook describes the class, not the children.', nostore: 'This browser saves nothing: the logbook will be lost when the page is closed.', cname: 'Class name', cnph: "Ms …'s class",
      planned: 'Planned sessions', played: 'Sessions played', empty: 'Nothing yet. A session appears here once it has been planned or run to the end.', toreplay: 'To play again', suite: { tel: 'play again as is', simp: 'make easier', comp: 'make harder' },
      thplayed: 'Themes played', gplayed: 'Games played', of24: ' of 24', times: ' times', obsgrid: 'Observation: latest record per item', lev: ['', 'Not yet', 'A few', 'Most'], exp: 'Export the logbook (file)', erase: 'Erase the logbook', erase2: 'Confirm: erase everything',
      knote: 'Record the session', next: 'For next time', seen: 'What I observed', free: 'Notes', freeph: 'What worked, what to change…', finish: 'Done', del: 'Delete this session', del2: 'Confirm deletion', backcar: '‹ Logbook', start: 'Start', gsl: 'GS: ', min: 'min', to: 'to'
    }
  };
  var L;
  function setLang(l) {
    LANG = MD[l] ? l : 'fr'; M = MD[LANG]; L = T[LANG]; G = {}; TH = {};
    M.games.forEach(function (g) { G[g.k] = g; }); M.themes.forEach(function (t) { TH[t.id] = t; });
    document.documentElement.lang = LANG;
  }
  function H(p) { return '#/' + (LANG === 'en' ? 'en/' : '') + (p || ''); }
  function shortT(g) { return g.titre.split(' (')[0]; }
  function nGames(c) { return c + ' ' + (c > 1 ? L.gameN : L.game1); }
  function fdate(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString(LANG === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return d; } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ---------- carnet : stockage sur l'appareil ---------- */
  var KEY = 'aem-carnet-v1', DB = { v: 1, classe: '', seances: [] }, persists = true;
  /* Mode interne (Planet Citizens) : le carnet, les relevés par élève et la synthèse pour le livret ne servent que sur un appareil où l'on a ouvert #/interne.
     Pour les enseignants, le manuel n'enregistre rien sur la classe ni sur les élèves (décision d'Arthur du 26/11/2026). */
  var IKEY = 'aem-interne-v1', INT = false;
  try { INT = localStorage.getItem(IKEY) === '1'; } catch (e) {}
  if (INT) { try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); if (o && o.seances) DB = o; } localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { persists = false; } }
  DB.eleves = DB.eleves || []; DB.rel = DB.rel || []; DB.niv = DB.niv || '';        /* élèves (prénom ou initiales), relevés par élève, niveau de la classe */
  function save() { if (!INT) return; try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { persists = false; } }
  function rec(id) { return DB.seances.filter(function (s) { return s.id === id; })[0]; }
  function newRec(theme, niv, jeux, fait) { var r = { id: 's' + Date.now().toString(36), d: today(), theme: theme, niv: niv || '', jeux: jeux.map(function (j) { return { k: j.k, plus: j.plus || '', suite: '', obs: {} }; }), note: '', fait: !!fait }; DB.seances.unshift(r); save(); return r; }
  function stats() {
    var n = {}, th = {}, suite = {}, obs = {};
    DB.seances.slice().reverse().forEach(function (s) {
      if (!s.fait) return; th[s.theme] = (th[s.theme] || 0) + 1;
      s.jeux.forEach(function (j) { n[j.k] = (n[j.k] || 0) + 1; suite[j.k] = j.suite || ''; Object.keys(j.obs || {}).forEach(function (c) { if (j.obs[c]) obs[c] = j.obs[c]; }); });
    });
    return { n: n, th: th, suite: suite, obs: obs };
  }

  /* ---------- sons ---------- */
  var player = new Audio(), lit = null;
  function play(el) { var a = el.getAttribute('data-a'); if (!a) return; if (lit) lit.classList.remove('on'); lit = el; el.classList.add('on'); player.src = a; player.play().catch(function () { el.classList.remove('on'); }); }
  player.addEventListener('ended', function () { if (lit) lit.classList.remove('on'); });
  document.addEventListener('click', function (ev) { var el = ev.target.closest('[data-a]'); if (el) { ev.preventDefault(); play(el); } });
  document.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('say')) { ev.preventDefault(); play(ev.target); } });

  /* ---------- briques ---------- */
  function ph(s, cls, extra) {
    var sub = [s.fr, s.note, extra].filter(Boolean).join(' · ');
    return '<button class="' + (cls || 'ph') + '" data-a="' + esc(s.a) + '" aria-label="' + L.listen + esc(s.en) + '"><span class="spk" style="color:' + (cls === 'psay' ? '#1c1917' : '#fff') + '">' + SPK + '</span><span class="t"><b lang="en">' + esc(s.en) + '</b>' + (s.pr ? '<i>[' + esc(s.pr) + ']</i>' : '') + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</span></button>';
  }
  function sayInline(s) { return '<span class="say" role="button" tabindex="0" data-a="' + esc(s.a) + '"><b lang="en">' + esc(s.en) + '</b>' + (s.pr ? ' <i>[' + esc(s.pr) + ']</i>' : '') + (s.fr ? ' <em>(' + esc(s.fr) + ')</em>' : '') + '</span>'; }
  function tile(w) { return '<button class="tile" data-a="' + esc(w.a) + '" aria-label="' + L.listen + esc(w.en) + '">' + (w.img ? '<img loading="lazy" alt="" src="' + esc(w.img) + '">' : '') + '<b lang="en">' + esc(w.en) + '</b>' + (w.pr ? '<i>' + esc(w.pr) + '</i>' : '') + '<span>' + esc(w.fr) + '</span></button>'; }
  function vocab(tid) {
    var t = TH[tid]; if (!t) return '';
    if (!t.six.length) return '<p class="small">' + esc(t.note || '') + '</p>';
    var h = '<div class="tiles">' + t.six.map(tile).join('') + '</div>';
    if (t.res.length) h += '<h3>' + L.reserve + '</h3><div class="res">' + t.res.map(function (w) { return tile({ en: w.en, fr: w.fr, pr: w.pr, a: w.a }); }).join('') + '</div>';
    if (t.fc) h += '<div class="btns"><a class="btn" href="../#' + esc(t.fc) + '">' + L.fc + '</a></div>';
    return h;
  }
  function row(g, href, sub) { return '<li><a class="row" href="' + href + '"><span class="num m' + MC[g.m] + '">' + (g.n || '★') + '</span><span class="tx"><b>' + esc(g.titre) + '</b><span>' + esc(sub || (M.thn[g.theme] + ' · ' + g.duree)) + '</span></span><span class="go" aria-hidden="true"></span></a></li>'; }
  function dots(a, b) { var d = function (n) { return '●●●'.slice(0, n) + '○○○'.slice(0, 3 - n); }; return a === b ? d(a) : L.de.replace('{}', d(a)).replace('{}', d(b)); }
  function top(kick, h1, back) { return '<div class="top">' + (back ? '<a class="small" href="' + back[0] + '">' + back[1] + '</a>' : '') + (kick ? '<span class="kick">' + kick + '</span>' : '') + '<h1>' + esc(h1) + '</h1></div>'; }
  function thChip(id) { return cap(M.thn[id].replace(/^(Les |Le |La |L'|Se |The )/, '')); }

  /* ---------- A · accueil ---------- */
  function listHtml() {
    var q = fold(st.q.trim());
    var out = M.games.filter(function (g) {
      if (st.mom === '5') { if (!g.rit) return false; } else if (st.mom && g.ms.indexOf(st.mom) < 0) return false;
      if (st.th && g.theme !== st.th && !g.themes.some(function (t) { return t.id === st.th; })) return false;
      if (!q) return true;
      var words = (TH[g.theme].six || []).map(function (w) { return w.en + ' ' + w.fr; }).join(' ');
      return fold(g.titre + ' ' + g.titre_fr + ' ' + g.en + ' ' + M.thn[g.theme] + ' ' + g.dispositif + ' ' + words).indexOf(q) >= 0;
    });
    if (!out.length) return '<p class="empty">' + L.none + '</p>';
    if (!q && !st.mom && !st.th && out.some(function (g) { return g.start; })) {          /* cahier n° 14 : « Démarrer » en tête, puis les autres jeux */
      var li = function (gs) { return '<ul class="list two">' + gs.map(function (g) { return row(g, H('jeu/' + g.k)); }).join('') + '</ul>'; };
      return '<h3 class="grp">' + L.st1 + '</h3><p class="small">' + L.st1s + '</p>' + li(out.filter(function (g) { return g.start; })) + '<h3 class="grp">' + L.st2 + '</h3>' + li(out.filter(function (g) { return !g.start; }));
    }
    return '<ul class="list two">' + out.map(function (g) { return row(g, H('jeu/' + g.k + (st.th && st.th !== g.theme ? '/' + st.th : ''))); }).join('') + '</ul>';
  }
  function pspec(theme, niv, ks) { return (theme || '-') + '~' + (niv || '-') + '~' + ks.join('.'); }
  function first() {                       /* « Ma première séance » : deux jeux que l'on connaît en français, quatre phrases */
    var f = M.premiere; if (!f) return '';
    return '<div class="first"><span class="kick">' + L.f0 + '</span><b>' + esc(f.jeux.map(function (k) { return G[k].titre; }).join(' · ')) + '</b><p>' + L.f1 + '</p><div class="btns two"><a class="btn" href="' + H('voix/ps/-/0') + '">' + L.f2 + '</a><a class="btn acc" href="' + H('go/p/' + pspec('', 'cp', f.jeux) + '/0/0') + '">' + L.launch + '</a></div></div>';
  }
  function a2hs() {                        /* invitation à poser le manuel sur l'écran d'accueil ; se referme pour de bon */
    var alone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone, seen = false;
    try { seen = localStorage.getItem('aem-a2hs') === '1'; } catch (e) {}
    return alone || seen ? '' : '<p class="a2hs small">' + L.a2 + ' <button class="lnk" id="a2x">' + L.a2x + '</button></p>';
  }
  function copyText(text, st, ok) {
    var done = function () { if (st) st.textContent = ok; };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, function () { fallback(); }); } else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} ta.remove(); }
  }
  function home() {
    var chip = function (v, l, c) { return '<button class="chip ' + c + '" data-mom="' + v + '" aria-pressed="' + (st.mom === v) + '">' + l + '</button>'; };
    app.innerHTML = top(L.kick, L.h24) + first() + '<div class="search"><label for="q">' + L.search + '</label><input id="q" type="search" autocomplete="off" placeholder="' + L.sph + '" value="' + esc(st.q) + '"></div>' +
      '<div class="chips">' + chip('', L.all, '') + chip('é', L.mom['é'], 'e') + chip('j', L.mom.j, 'j') + chip('r', L.mom.r, 'r') + chip('5', L.rit, 'r5') +
      '<label class="small" for="th" style="align-self:center">' + L.theme + '</label><select class="sel" id="th"><option value="">' + L.allth + '</option>' + M.themes.map(function (t) { return '<option value="' + t.id + '"' + (st.th === t.id ? ' selected' : '') + '>' + esc(t.nom) + '</option>'; }).join('') + '</select></div><div id="lst">' + listHtml() + '</div>' +
      '<h2>' + (INT ? L.tools : L.tool1) + '</h2><div class="tools"><a class="row" href="' + H('voix') + '"><span class="tx"><b>Voice check</b><span>' + L.vtag + '</span></span><span class="go" aria-hidden="true"></span></a>' + (INT ? '<a class="row" href="' + H('livret') + '"><span class="tx"><b>' + L.hlv + '</b><span>' + L.lvtag + '</span></span><span class="go" aria-hidden="true"></span></a>' : '') + '</div>' + a2hs() + foot();
    var ax = document.getElementById('a2x'); if (ax) ax.addEventListener('click', function () { try { localStorage.setItem('aem-a2hs', '1'); } catch (e) {} ax.parentNode.remove(); });
    var upd = function () { document.getElementById('lst').innerHTML = listHtml(); };
    document.getElementById('q').addEventListener('input', function (e) { st.q = e.target.value; upd(); });
    document.getElementById('th').addEventListener('change', function (e) { st.th = e.target.value; upd(); });
    app.querySelectorAll('[data-mom]').forEach(function (b) { b.addEventListener('click', function () { st.mom = b.getAttribute('data-mom'); app.querySelectorAll('[data-mom]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); upd(); }); });
  }

  /* ---------- A · fiche du jeu : toute la fiche suit le thème choisi ---------- */
  var TC = { couleurs: '#be185d', nombres: '#1d4ed8', corps: '#c2410c', verbes: '#15803d', animaux: '#a16207', alphabet: '#4338ca', emotions: '#7e22ce', presenter: '#0f766e', nourriture: '#b91c1c', jours: '#0369a1', meteo: '#475569', revision: '#44403c' };
  var flash = false;
  function redraw(svg, mode) {            /* objets de couleur au sol → cartes blanches, ou rien */
    return svg.replace(/<path d="M([\d.]+),([\d.]+) L[^"]*Z" fill="(?:#d5342a|#2f6fd0|#2a9d5c|#e8b900)"[^>]*\/>/g, function (_, x, y) {
      if (mode === 'none') return ''; x = +x; y = +y + 7;
      return '<rect x="' + (x - 5) + '" y="' + (y - 6.5) + '" width="10" height="13" rx="1.3" fill="#fff" stroke="#111" stroke-width="1.2"/>';
    });
  }
  function rebub(svg, texts) {            /* les bulles des vues prennent les phrases du thème */
    var n = -1;
    return svg.replace(/(<line [^>]*stroke-width="1\.2"\/>)?<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="14" rx="5" fill="#fbf3e4"[^>]*\/><text x="([\d.]+)"([^>]*)>[^<]*<\/text>/g, function (m, line, x, y, w0, cx, rest) {
      n++; var t = texts[n]; if (t === undefined) return '';
      var w = Math.max(22, 4.75 * t.length + 10), nx = Math.min(Math.max(+cx - w / 2, 4), 196 - w);
      return (line || '') + '<rect x="' + nx + '" y="' + y + '" width="' + w + '" height="14" rx="5" fill="#fbf3e4" stroke="#111" stroke-width="1.2"/><text x="' + (nx + w / 2) + '"' + rest + '>' + esc(t) + '</text>';
    });
  }
  function themed(g, tid) {
    var v = g.themes.filter(function (t) { return t.id === tid; })[0];
    if (!v || !v.o) return { g: g, v: v || null, ch: {} };
    var o = v.o, x = Object.create(g), ch = {};
    ['but', 'langue', 'dispositif', 'regle', 'vig', 'observe', 'simp', 'comp', 'intens', 'mener', 'adulte', 'eleve'].forEach(function (f) { if (o[f] !== undefined) { x[f] = o[f]; ch[f] = 1; } });
    x.vues = g.vues.map(function (u, i) {
      var says = o.says[i + 1], svg = u.svg;
      if (o.draw) svg = redraw(svg, o.draw);
      if (says) svg = rebub(svg, says.map(function (s) { return s.en; }));
      if (o.v[i] || says || o.draw) ch.vues = 1;
      return { t: u.t, fr: o.v[i] || u.fr, says: says || u.says, svg: svg };
    });
    x.autres = []; x.extra = [];
    return { g: x, v: v, ch: ch };
  }
  function game(k, tid) {
    var g0 = G[k]; if (!g0) return home();
    var tv = themed(g0, tid), g = tv.g, v = tv.v, ch = tv.ch, cur = v ? tid : g0.theme, col = TC[cur] || COL[g0.m];
    document.documentElement.style.setProperty('--a', col);
    var tg = function () { for (var i = 0; i < arguments.length; i++) if (ch[arguments[i]]) return '<span class="tg">' + esc(thChip(cur)) + '</span>'; return ''; };
    var cg = function () { for (var i = 0; i < arguments.length; i++) if (ch[arguments[i]]) return ' chg'; return ''; };
    var chips = [g0.theme].concat(g0.themes.map(function (t) { return t.id; })).map(function (id) { return '<button class="chip" style="--c:' + TC[id] + '" data-th="' + id + '" aria-pressed="' + (id === cur) + '"><span class="dot" aria-hidden="true"></span>' + esc(thChip(id)) + (id === g0.theme ? ' · ' + L.base : '') + '</button>'; }).join('');
    var det = function (t, h) { return '<details><summary>' + t + '</summary><div class="in">' + h + '</div></details>'; };
    var card = function (f, label, h, cls) { return h ? '<div class="card' + (cls || '') + cg(f) + '"><b>' + label + tg(f) + '</b>' + h + '</div>' : ''; };
    var vars = card('simp', L.simp, g.simp) + card('comp', L.comp, g.comp) + card('intens', L.intens, g.intens) + g.autres.map(function (a) { return '<div class="card"><b>' + esc(a[0]) + '</b>' + a[1] + '</div>'; }).join('');
    var obj = card('langue', L.langue, esc(g.langue) + '<br><span class="small">' + L.al + ' : ' + esc(g.al.join(' · ')) + '</span>') + card('', L.corps, esc(g.corps)) + card('observe', L.obs, g.observe) +
      g.items.map(function (c) { var it = M.items[c]; return '<p><span class="pill">' + c + '</span>' + (it ? esc(it.cp) + (it.gs && it.gs !== '—' ? ' <span class="small">(' + L.gsl + esc(it.gs) + ')</span>' : '') : '') + '</p>'; }).join('');
    var alt = LANG === 'fr' ? '<b>' + esc(g.en) + '</b> [' + esc(g.enpr) + ']' : '<b>' + esc(g.titre_fr) + '</b>';
    var more = v && (g0.autres.length || g0.extra.length) ? '<p class="small" style="margin-top:12px">' + L.basemore + '<a href="' + H('jeu/' + k) + '">' + esc(thChip(g0.theme)) + '</a>.</p>' : '';
    app.innerHTML = '<div class="hero" style="background:' + col + '"><a class="back" href="' + H() + '">' + L.back24 + '</a><h1>' + (g.n ? g.n + ' · ' : '') + esc(g.titre) + '</h1><span class="meta">' + esc(cap(g.place)) + ' · ' + esc(g.duree) + ' · ' + esc(g.niveau) + ' · ' + L.inten + ' ' + dots(g.inten[0], g.inten[1]) + '</span></div>' +
      '<div class="thbar"><div class="thl"><b>' + L.theme + ' : ' + esc(M.thn[cur]) + '</b><span>' + (v ? L.adapted : L.basethm) + '</span></div><div class="chips">' + chips + '</div></div><div id="vid"></div>' +
      '<div class="but' + cg('but') + '"><b>' + L.but + tg('but') + '</b>' + esc(g.but) + '</div>' + (v ? '<div class="change chg"><b class="small">' + L.change + '</b><br>' + v.h + '</div>' : '') +
      (!v ? g0.aussi.map(function (a) { return '<div class="change"><b class="small">' + L.also + '</b><br>' + a.h + (a.ph.length ? '<br>' + a.ph.map(sayInline).join(' · ') : '') + '</div>'; }).join('') : '') +
      '<div class="btns"><button class="btn pri" id="vbtn"><span class="tri" aria-hidden="true"></span>' + L.vid + (v ? ' · ' + L.vidbase + esc(thChip(g0.theme).toLowerCase()) : '') + '</button></div>' + (g0.vplus || []).map(function (x, i) { return '<div class="btns"><button class="btn" data-vplus="' + i + '"><span class="tri" aria-hidden="true"></span>' + esc(x.t) + '</button></div>'; }).join('') +
      '<h2>' + L.film + tg('vues') + '</h2><div class="film" style="--n:' + g.vues.length + '">' + g.vues.map(function (u, i) { return '<div class="vue' + cg('vues') + '">' + u.svg + '<div class="cap"><span class="n">' + (i + 1) + '</span><span>' + esc(u.fr) + '</span></div></div>'; }).join('') + '</div>' +
      '<h2>' + L.mener + tg('mener', 'regle') + '</h2>' + g.mener.map(function (m) { return '<div class="card' + cg('mener') + '"><b>' + m.t + '</b>' + m.h + '</div>'; }).join('') + card('regle', L.regle, g.regle) +
      '<h2>' + L.dire + tg('adulte', 'eleve') + '</h2><div class="who">' + L.ens + '</div>' + (v && !ch.adulte ? v.ph.map(function (s) { return ph(s); }).join('') : '') + g.adulte.map(function (s) { return ph(s); }).join('') +
      (g.eleve.length ? '<div class="who">' + L.el + '</div>' + g.eleve.map(function (s) { return ph(s); }).join('') : '') +
      '<div class="btns"><a class="btn" href="' + H('voix/j/' + k + (v ? '~' + cur : '') + '/0') + '">' + L.vbtn + '</a></div>' +
      '<h2>' + L.disp + tg('dispositif') + '</h2><p class="' + cg('dispositif').trim() + '">' + esc(g.dispositif) + '</p>' + (!v && g0.mat ? '<p class="small"><b>' + L.matl + '</b> ' + esc(g0.mat) + ' <b>' + L.lieul + '</b> ' + L.lieux[g0.lieu] + '.</p>' : '') +
      card('vig', L.vig, g.vig, ' vig') +
      '<h2>' + L.vocab + esc(M.thn[cur].toLowerCase()) + '</h2>' + vocab(cur) + det(L.objobs + tg('langue', 'observe'), obj) + det(L.vars + tg('simp', 'comp', 'intens'), vars) + g.extra.map(function (x) { return det(esc(x.t), x.h); }).join('') + more +
      '<p class="small" style="margin-top:14px">' + L.altname + alt + '</p><div class="btns stick"><a class="btn acc" href="' + H('go/j/' + g.k + (v ? '~' + cur : '') + '/0') + '">' + L.room + '</a></div>';
    var vb = document.getElementById('vbtn'), showVid = function (auto) { document.getElementById('vid').innerHTML = '<div class="video"><video controls playsinline preload="metadata"' + (auto ? ' autoplay' : '') + ' src="' + esc(g.video) + '"></video></div>'; vb.parentNode.style.display = 'none'; };
    if (!g.video) { if (vb) vb.parentNode.style.display = 'none'; } else vb.addEventListener('click', function () { showVid(true); var b = document.getElementById('vid'); if (b.scrollIntoView) b.scrollIntoView({ block: 'center' }); });
    if (FLAGS.video && g.video) showVid(false);
    app.querySelectorAll('[data-vplus]').forEach(function (b) { b.addEventListener('click', function () { var x = g0.vplus[+b.getAttribute('data-vplus')]; document.getElementById('vid').innerHTML = '<div class="video"><video controls playsinline autoplay preload="metadata" src="' + esc(x.src) + '"></video></div>'; var d = document.getElementById('vid'); if (d.scrollIntoView) d.scrollIntoView({ block: 'center' }); }); });            /* le QR code de la fiche papier ouvre la fiche, vidéo en tête */
    app.querySelectorAll('[data-th]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-th'); if (id === cur) return; keepScroll = true; flash = true; location.replace(H('jeu/' + k + (id === g0.theme ? '' : '/' + id))); }); });
    var on = app.querySelector('.thbar [aria-pressed="true"]'); if (on && on.scrollIntoView) { var bar = on.parentNode; bar.scrollLeft = Math.max(0, on.offsetLeft - 40); }
    if (flash) { flash = false; app.classList.remove('flash'); void app.offsetWidth; app.classList.add('flash'); }
  }

  /* ---------- thèmes, phrases de classe ---------- */
  function themes() {
    app.innerHTML = top(L.k6, L.h12) + '<ul class="list two">' + M.themes.map(function (t) { return '<li><a class="row" href="' + H('theme/' + t.id) + '"><span class="tx"><b>' + esc(t.nom) + '</b><span>' + esc(t.six.map(function (w) { return w.en; }).join(' · ') || L.today6) + '</span></span><span class="go" aria-hidden="true"></span></a></li>'; }).join('') + '</ul>';
  }
  function theme(id) {
    var t = TH[id]; if (!t) return themes();
    var lk = function (ks, th) { return ks && ks.length ? '<ul class="list">' + ks.map(function (k) { return row(G[k], H('jeu/' + k + (th ? '/' + id : '')), L.mom[G[k].m] + ' · ' + G[k].duree); }).join('') + '</ul>' : '<p class="small">' + L.nonegame + '</p>'; };
    app.innerHTML = top('', t.nom, [H('themes'), L.back12]) + '<h2>' + L.six + '</h2>' + vocab(id) + (t.six.length ? '<div class="btns"><a class="btn" href="' + H('voix/th/' + id + '/0') + '">' + L.vbtn2 + '</a></div>' : '') + (t.six.length ? '<h2>' + L.gbase + '</h2>' + lk(t.base) + '<h2>' + L.gplug + '</h2>' + lk(t.branche, true) : '');
  }
  function classe() {
    var gest = function (r) { return r.geste ? L.geste + r.geste.replace(/^./, function (x) { return x.toLowerCase(); }) : ''; };
    app.innerHTML = top(L.kcl, L.hcl) + '<p>' + L.pcl + '</p><div class="btns"><a class="btn pri" href="' + H('voix') + '">' + L.vbtn3 + '</a></div>' +
      '<h2>' + L.hsig + '</h2><p class="small">' + L.psig + '</p>' + M.signaux.map(function (r) { return ph(r, 'ph', gest(r)); }).join('') + M.classe.map(function (c) { return '<h2>' + esc(c.t) + '</h2>' + c.rows.map(function (r) { return ph({ en: r.en, pr: r.pr, a: r.a, fr: r.fr }, 'ph', r.geste ? L.geste + r.geste.replace(/^./, function (x) { return x.toLowerCase(); }) : ''); }).join(''); }).join('');
  }

  /* ---------- B · séances ---------- */
  function seances() {
    app.innerHTML = top(L.kse, L.hse) + '<p>' + L.pse + '</p><div class="btns"><a class="btn pri" href="' + H('preparer') + '">' + (INT ? L.prepbtn : L.prepbtn2) + '</a></div><ul class="list two">' +
      M.seances.map(function (s, i) { return '<li><a class="row" href="' + H('seance/' + i) + '"><span class="tx"><b>' + esc(M.thn[s.theme]) + '</b><span>' + esc(s.jeux.map(function (j) { return shortT(G[j.k]); }).join(' · ')) + '</span></span><span class="go" aria-hidden="true"></span></a></li>'; }).join('') + '</ul>';
  }
  function sel(i) { if (!SEL[i]) SEL[i] = [true, true, true, true, true]; return SEL[i]; }
  function audioOf(list) {
    var set = {}, add = function (a) { if (a) set[a] = 1; }, scan = function (h) { (h || '').replace(/data-a="([^"]+)"/g, function (_, a) { add(a); }); };
    list.forEach(function (en) {
      var g = themed(en.g, en.theme).g; g.adulte.concat(g.eleve).forEach(function (s) { add(s.a); }); g.vues.forEach(function (u) { u.says.forEach(function (s) { add(s.a); }); });
      en.g.themes.forEach(function (t) { if (t.id === en.theme) { t.ph.forEach(function (s) { add(s.a); }); scan(t.h); } }); scan(g.observe);
      var t = TH[en.theme]; if (t) t.six.forEach(function (w) { add(w.a); });
    });
    return Object.keys(set);
  }
  function precache(list, off) {
    if (!off) return;
    if (!(window.caches && navigator.serviceWorker)) { off.textContent = L.nocache; return; }
    off.textContent = L.caching; var miss = 0;
    caches.open(CACHE).then(function (c) { return Promise.all(audioOf(list).map(function (u) { return c.match(u).then(function (r) { return r || c.add(u); }).catch(function () { miss++; }); })); })
      .then(function () { off.textContent = miss ? miss + (miss > 1 ? L.missN : L.miss1) : L.cached; });
  }
  function range(ks) { var lo = 0, hi = 0; ks.forEach(function (k) { var m = G[k].duree.match(/(\d+) \D+ (\d+)/); if (m) { lo += +m[1]; hi += +m[2]; } }); return lo + ' ' + L.to + ' ' + hi + ' ' + L.min; }
  function seance(i) {
    var s = M.seances[i]; if (!s) return seances();
    var on = sel(i); document.documentElement.style.setProperty('--a', '#c2410c');
    app.innerHTML = top(L.kready, M.thn[s.theme], [H('seances'), L.backse]) + '<p id="tot" class="small"></p><p class="small">' + L.keep + '</p><ul class="list">' +
      s.jeux.map(function (j, n) { var g = G[j.k]; return '<li class="sl"><span class="bar m' + MC[g.m] + '"></span><label><input type="checkbox" data-n="' + n + '"' + (on[n] ? ' checked' : '') + '><span class="tx"><span>' + L.mom[g.m] + ' · ' + esc(g.duree) + '</span><b>' + esc(j.nom) + '</b></span></label><a href="' + H('jeu/' + g.k + (g.themes.some(function (t) { return t.id === s.theme; }) ? '/' + s.theme : '')) + '">' + L.fiche + '</a></li>'; }).join('') + '</ul>' +
      '<div class="btns"><a class="btn acc" id="go" href="' + H('go/s/' + i + '/0/0') + '">' + L.launch + '</a><a class="btn" href="' + H('voix/se/' + i + '/0') + '">' + L.vbtn4 + '</a><a class="btn" href="' + H('fiche/s/' + i) + '">' + L.fbtn + '</a></div><p class="status" id="off"></p><p class="small">' + L.spk + '</p><h2>' + L.sixof + esc(M.thn[s.theme].toLowerCase()) + '</h2>' + vocab(s.theme);
    var tot = function () { var ks = s.jeux.filter(function (_, n) { return on[n]; }).map(function (j) { return j.k; }); document.getElementById('tot').textContent = nGames(ks.length) + ' · ' + range(ks); document.getElementById('go').style.visibility = ks.length ? 'visible' : 'hidden'; };
    app.querySelectorAll('input[data-n]').forEach(function (b) { b.addEventListener('change', function () { on[+b.getAttribute('data-n')] = b.checked; tot(); }); });
    tot(); precache(s.jeux.map(function (j) { return { g: G[j.k], theme: s.theme }; }), document.getElementById('off'));
  }

  /* ---------- C · préparer en trois questions ---------- */
  function candidates(m, used, S) {
    var th = prep.theme;
    return M.games.filter(function (g) { return g.ms.indexOf(m) >= 0 && used.indexOf(g.k) < 0; }).map(function (g) {
      var sc = g.theme === th ? 3 : (g.themes.some(function (t) { return t.id === th; }) ? 2 : (g.theme === 'revision' || th === 'revision' ? 1 : 0));
      var known = !!S.n[g.k], again = !!S.suite[g.k];
      var bonus = prep.mode === 'connus' ? (known ? 1.5 : 0) + (again ? 2 : 0) : (known ? 0 : 1.5);
      return { g: g, sc: sc, tot: (sc ? sc + bonus : 0), known: known, again: again };
    }).sort(function (a, b) { return b.tot - a.tot || (a.g.n || 99) - (b.g.n || 99); });
  }
  function slots() { return prep.niv === 'cpl' ? ['é', 'j', 'j', 'r'] : ['é', 'j', 'r']; }       /* 30 minutes, trois jeux ; format long du CP : 45 minutes, quatre jeux */
  function proposal() {
    var S = stats(), used = [], out = [];
    slots().forEach(function (m, i) { var c = candidates(m, used, S); if (!c.length) return; var p = c[(prep.off[i] || 0) % c.length]; used.push(p.g.k); out.push(p); });
    return out;
  }
  function preparer() {
    document.documentElement.style.setProperty('--a', INT ? '#5b21b6' : '#c2410c');
    var chip = function (grp, v, l) { return '<button class="chip" data-' + grp + '="' + v + '" aria-pressed="' + (prep[grp] === v) + '">' + esc(l) + '</button>'; };
    var P = proposal(), ks = P.map(function (p) { return p.g.k; }), sl = slots(), nv = prep.niv === 'gs' ? 'gs' : 'cp', spec = pspec(prep.theme, nv, ks);
    app.innerHTML = top(L.kprep, INT ? L.hprep : L.hprep2, INT ? [H('carnet'), L.backcar] : [H('seances'), L.backse]) +
      '<h2>' + L.q1 + '</h2><div class="chips">' + M.themes.map(function (t) { return chip('theme', t.id, thChip(t.id)); }).join('') + '</div>' +
      '<h2>' + L.q2 + '</h2><div class="chips">' + chip('niv', 'gs', L.gs) + chip('niv', 'cp', L.cp) + chip('niv', 'cpl', L.cpl) + '</div>' +
      (INT ? '<h2>' + L.q3 + '</h2><div class="chips">' + chip('mode', 'connus', L.connus) + chip('mode', 'nouveaux', L.nouveaux) + '</div>' : '') +
      '<h2>' + L.prop + ' · ' + range(ks) + '</h2><ul class="list">' + P.map(function (p, i) {
        var tags = [L.mom[p.g.ms.indexOf(sl[i]) >= 0 ? sl[i] : p.g.m], p.g.duree];
        if (INT) tags.push(p.again ? L.again : (p.known ? L.already : L.newg));
        if (!p.sc) tags.push(L.nover);
        return '<li class="sl"><span class="bar m' + MC[p.g.m] + '"></span><label><span class="tx"><span>' + esc(tags.join(' · ')) + '</span><b>' + esc(shortT(p.g)) + '</b></span></label><button class="lnk" data-swap="' + i + '">' + L.swap + '</button></li>';
      }).join('') + '</ul><p class="small" style="margin-top:8px">' + L.prepnote + '</p>' +
      '<div class="btns"><button class="btn acc" id="pgo">' + L.launch + '</button>' + (INT ? '<button class="btn" id="pkeep">' + L.later + '</button>' : '') +
      '<a class="btn" href="' + H('fiche/p/' + spec) + '">' + L.fbtn + '</a><button class="btn" id="psh">' + L.fshare + '</button></div><p class="status" id="pst"></p>';
    ['theme', 'niv', 'mode'].forEach(function (grp) { app.querySelectorAll('[data-' + grp + ']').forEach(function (b) { b.addEventListener('click', function () { prep[grp] = b.getAttribute('data-' + grp); prep.off = {}; keepScroll = true; route(); }); }); });
    app.querySelectorAll('[data-swap]').forEach(function (b) { b.addEventListener('click', function () { var i = b.getAttribute('data-swap'); prep.off[i] = (prep.off[i] || 0) + 1; keepScroll = true; route(); }); });
    var mk = function () { return newRec(prep.theme, nv, P.map(function (p) { return { k: p.g.k }; }), false); };
    document.getElementById('pgo').addEventListener('click', function () { location.hash = INT ? H('go/c/' + mk().id + '/0/0') : H('go/p/' + spec + '/0/0'); });
    var pk = document.getElementById('pkeep'); if (pk) pk.addEventListener('click', function () { mk(); location.hash = H('carnet'); });
    document.getElementById('psh').addEventListener('click', function () { copyText(location.origin + location.pathname + H('seance-p/' + spec), document.getElementById('pst'), L.fshared); });
  }

  /* ---------- « Ma fiche de préparation » : la séance en une page, à imprimer ou à copier. Rien n'est enregistré. ---------- */
  function specList(kind, id) {             /* une séance en exemple (s) ou une séance décrite dans l'adresse (p) : thème~niveau~jeu.jeu.jeu */
    if (kind === 's') { var s = M.seances[+id]; if (!s) return null; var on = sel(+id); return { theme: s.theme, niv: '', title: M.thn[s.theme], back: H('seance/' + id), list: s.jeux.filter(function (_, n) { return on[n]; }).map(function (j) { return { g: G[j.k], theme: s.theme, k: j.k, nom: j.nom, plus: j.plus }; }) }; }
    var p = String(id || '').split('~'), th = p[0] && p[0] !== '-' && M.thn[p[0]] ? p[0] : '', ks = (p[2] || '').split('.').filter(function (k) { return G[k]; });
    if (!ks.length) return null;
    return { theme: th, niv: p[1] === 'gs' || p[1] === 'cp' ? p[1] : '', title: th ? M.thn[th] : L.f0, back: H('preparer'), list: ks.map(function (k) { return { g: G[k], theme: th || G[k].theme, k: k }; }) };
  }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function fiche(kind, id) {
    var sp = specList(kind, id); if (!sp || !sp.list.length) return seances();
    document.documentElement.style.setProperty('--a', '#c2410c');
    var ks = sp.list.map(function (e) { return e.k; }), sub = nGames(ks.length) + ' · ' + range(ks) + (sp.niv ? ' · ' + sp.niv.toUpperCase() : ''), txt = [L.fh + ' · ' + sp.title, sub, ''];
    var say = function (x) { return x.en + (x.fr ? ' (' + x.fr + ')' : ''); };
    var body = sp.list.map(function (en, n) {
      var g = themed(en.g, en.theme).g, it = g.items.map(function (c) { return c + (M.items[c] ? ' ' + M.items[c].cp : ''); }), nom = en.nom || g.titre;
      var alt = en.plus ? (en.g.autres || []).filter(function (a) { return fold(a[0]) === fold(en.plus); })[0] : null, inthis = en.plus ? L.inthis + ' : ' + cap(en.plus) + (alt ? '. ' + plain(alt[1]) : '') : '';
      txt.push((n + 1) + '. ' + nom + ' · ' + L.mom[g.m] + ' · ' + g.duree, L.but + ' : ' + g.but, L.disp + ' : ' + g.dispositif, L.ens + ' : ' + g.adulte.map(say).join(' · '));
      if (g.eleve.length) txt.push(L.el + ' : ' + g.eleve.map(say).join(' · '));
      if (inthis) txt.push(inthis);
      g.mener.forEach(function (m) { txt.push(plain(m.t) + ' : ' + plain(m.h)); });
      txt.push(L.fobs + ' : ' + plain(g.observe), L.fprog + ' : ' + g.al.join(', ') + ' · ' + it.join(' ; '), '');
      return '<div class="card fz"><h2>' + (n + 1) + ' · ' + esc(nom) + '</h2><p class="small">' + L.mom[g.m] + ' · ' + esc(g.duree) + '</p>' + (inthis ? '<p><b>' + L.inthis + '</b> ' + esc(cap(en.plus)) + (alt ? '. ' + alt[1] : '') + '</p>' : '') +
        '<p><b>' + L.but + '</b> ' + esc(g.but) + '</p><p><b>' + L.disp + '</b> ' + esc(g.dispositif) + '</p>' +
        '<p><b>' + L.ens + '</b> ' + g.adulte.map(sayInline).join(' · ') + '</p>' + (g.eleve.length ? '<p><b>' + L.el + '</b> ' + g.eleve.map(sayInline).join(' · ') + '</p>' : '') +
        g.mener.map(function (m) { return '<p><b>' + m.t + '</b> ' + m.h + '</p>'; }).join('') +
        '<p><b>' + L.fobs + '</b> ' + g.observe + '</p><p class="small"><b>' + L.fprog + '</b> ' + esc(g.al.join(', ')) + ' · ' + g.items.map(function (c) { return '<span class="pill">' + c + '</span>' + esc(M.items[c] ? M.items[c].cp : ''); }).join(' ') + '</p></div>';
    }).join('');
    app.innerHTML = top(L.fh, sp.title, [sp.back, L.fback]) + '<p class="small">' + esc(sub) + '</p><div class="btns two"><button class="btn pri" id="fpr">' + L.fprint + '</button><button class="btn" id="fcp">' + L.fcopy + '</button></div><p class="status" id="fst"></p>' + body + '<p class="small">' + L.fnote + '</p>';
    document.getElementById('fpr').addEventListener('click', function () { window.print(); });
    document.getElementById('fcp').addEventListener('click', function () { copyText(txt.join('\n'), document.getElementById('fst'), L.fcopied); });
  }
  function seanceP(id) {                    /* une séance reçue par un lien : la liste des jeux, puis lancer ou imprimer */
    var sp = specList('p', id); if (!sp) return seances();
    document.documentElement.style.setProperty('--a', '#c2410c');
    var ks = sp.list.map(function (e) { return e.k; });
    app.innerHTML = top(L.kshared, sp.title, [H('seances'), L.backse]) + '<p class="small">' + nGames(ks.length) + ' · ' + range(ks) + (sp.niv ? ' · ' + sp.niv.toUpperCase() : '') + '</p><ul class="list">' +
      sp.list.map(function (e) { return row(e.g, H('jeu/' + e.k + (e.g.themes.some(function (t) { return t.id === e.theme; }) ? '/' + e.theme : '')), L.mom[e.g.m] + ' · ' + e.g.duree); }).join('') + '</ul>' +
      '<div class="btns"><a class="btn acc" href="' + H('go/p/' + id + '/0/0') + '">' + L.launch + '</a><a class="btn" href="' + H('fiche/p/' + id) + '">' + L.fbtn + '</a></div><p class="small">' + L.spk + '</p>';
  }

  /* ---------- C · carnet ---------- */
  function carnet() {
    document.documentElement.style.setProperty('--a', '#5b21b6');
    var S = stats(), plan = DB.seances.filter(function (s) { return !s.fait; }), done = DB.seances.filter(function (s) { return s.fait; });
    var line = function (s) {
      var flags = s.jeux.filter(function (j) { return j.suite; }).map(function (j) { return shortT(G[j.k]) + ' : ' + L.suite[j.suite]; });
      return '<li><a class="row" href="' + H((s.fait ? 'note/' : 'plan/') + s.id) + '"><span class="tx"><span>' + esc(fdate(s.d)) + (s.niv ? ' · ' + s.niv.toUpperCase() : '') + '</span><b>' + esc(M.thn[s.theme]) + '</b><span>' + esc(s.jeux.map(function (j) { return shortT(G[j.k]); }).join(' · ')) + '</span>' + (flags.length ? '<span class="flag">' + esc(flags.join(' ; ')) + '</span>' : '') + '</span><span class="go" aria-hidden="true"></span></a></li>';
    };
    var again = Object.keys(S.suite).filter(function (k) { return S.suite[k]; });
    var thp = Object.keys(S.th), codes = Object.keys(M.items);
    app.innerHTML = top(L.kcar, L.hcar) + '<p class="small">' + (persists ? L.priv : L.nostore) + '</p>' +
      '<div class="search"><label for="cn">' + L.cname + '</label><input id="cn" type="text" autocomplete="off" placeholder="' + esc(L.cnph) + '" value="' + esc(DB.classe) + '"></div>' +
      '<div class="btns"><a class="btn acc" href="' + H('preparer') + '">' + L.prepbtn + '</a></div>' +
      '<h2>' + L.evsec + '</h2>' + (DB.eleves.length ? '<p class="small">' + L.evcount.replace('{}', DB.eleves.length).replace('{}', DB.rel.length) + '</p><div class="btns two"><a class="btn" href="' + H('releve') + '">' + L.gorel + '</a><a class="btn" href="' + H('livret') + '">' + L.golv + '</a></div>' : '<p class="small">' + L.evnone + '</p><div class="btns"><a class="btn" href="' + H('livret') + '">' + L.hlv + '</a></div>') +
      (DB.seances.length ? '' : '<p class="empty">' + L.empty + '</p>') +
      (plan.length ? '<h2>' + L.planned + '</h2><ul class="list">' + plan.map(line).join('') + '</ul>' : '') +
      (again.length ? '<h2>' + L.toreplay + '</h2><ul class="list">' + again.map(function (k) { return row(G[k], H('jeu/' + k), L.suite[S.suite[k]]); }).join('') + '</ul>' : '') +
      (done.length ? '<h2>' + L.played + '</h2><ul class="list">' + done.map(line).join('') + '</ul>' +
        '<h2>' + L.thplayed + '</h2><p>' + thp.map(function (t) { return '<span class="pill">' + esc(thChip(t)) + ' · ' + S.th[t] + '</span>'; }).join(' ') + '</p>' +
        '<h2>' + L.gplayed + ' : ' + Object.keys(S.n).length + L.of24 + '</h2><p class="small">' + Object.keys(S.n).map(function (k) { return esc(shortT(G[k])) + ' (' + S.n[k] + ')'; }).join(' · ') + '</p>' +
        '<h2>' + L.obsgrid + '</h2><div class="ogrid">' + codes.map(function (c) { var v = S.obs[c] || 0; return '<div class="og l' + v + '"><b>' + c + '</b><span>' + esc(M.items[c].cp) + '</span><i>' + (v ? L.lev[v] : '—') + '</i></div>'; }).join('') + '</div>' : '') +
      (DB.seances.length ? '<div class="btns"><button class="btn" id="exp">' + L.exp + '</button><button class="btn danger" id="era">' + L.erase + '</button></div>' : '') + foot();
    document.getElementById('cn').addEventListener('input', function (e) { DB.classe = e.target.value; save(); });
    var ex = document.getElementById('exp'); if (ex) ex.addEventListener('click', function () {
      download(JSON.stringify(DB, null, 1), 'carnet-anglais-en-mouvement_' + today() + '.json', 'application/json');
    });
    var er = document.getElementById('era'); if (er) er.addEventListener('click', function () { if (er.getAttribute('data-sure')) { DB.seances = []; save(); route(); } else { er.setAttribute('data-sure', '1'); er.textContent = L.erase2; } });
  }
  function plan(id) {
    var s = rec(id); if (!s) return carnet();
    document.documentElement.style.setProperty('--a', '#5b21b6');
    app.innerHTML = top(L.planned, M.thn[s.theme], [H('carnet'), L.backcar]) + '<p class="small">' + nGames(s.jeux.length) + ' · ' + range(s.jeux.map(function (j) { return j.k; })) + (s.niv ? ' · ' + s.niv.toUpperCase() : '') + '</p><ul class="list">' +
      s.jeux.map(function (j) { var g = G[j.k]; return row(g, H('jeu/' + g.k + (g.themes.some(function (t) { return t.id === s.theme; }) ? '/' + s.theme : '')), L.mom[g.m] + ' · ' + g.duree); }).join('') + '</ul>' +
      '<div class="btns"><a class="btn acc" href="' + H('go/c/' + s.id + '/0/0') + '">' + L.launch + '</a><button class="btn danger" id="del">' + L.del + '</button></div><p class="status" id="off"></p><h2>' + L.sixof + esc(M.thn[s.theme].toLowerCase()) + '</h2>' + vocab(s.theme);
    delBtn(s); precache(s.jeux.map(function (j) { return { g: G[j.k], theme: s.theme }; }), document.getElementById('off'));
  }
  function delBtn(s) { var d = document.getElementById('del'); d.addEventListener('click', function () { if (d.getAttribute('data-sure')) { DB.seances = DB.seances.filter(function (x) { return x !== s; }); save(); location.hash = H('carnet'); } else { d.setAttribute('data-sure', '1'); d.textContent = L.del2; } }); }
  function note(id) {
    var s = rec(id); if (!s) return carnet();
    document.documentElement.style.setProperty('--a', '#5b21b6');
    app.innerHTML = top(L.knote, M.thn[s.theme], [H('carnet'), L.backcar]) + '<p class="small">' + esc(fdate(s.d)) + (s.niv ? ' · ' + s.niv.toUpperCase() : '') + '</p>' +
      s.jeux.map(function (j, n) {
        var g = G[j.k];
        return '<div class="card nc"><h2 style="margin:0 0 6px">' + (g.n ? g.n + ' · ' : '') + esc(shortT(g)) + '</h2><div class="who">' + L.next + '</div><div class="chips">' + ['tel', 'simp', 'comp'].map(function (v) { return '<button class="chip" data-suite="' + n + ':' + v + '" aria-pressed="' + (j.suite === v) + '">' + cap(L.suite[v]) + '</button>'; }).join('') + '</div>' +
          '<div class="who">' + L.seen + '</div>' + g.items.map(function (c) { return '<div class="orow"><span><span class="pill">' + c + '</span>' + esc(M.items[c] ? M.items[c].cp : '') + '</span><div class="seg">' + [3, 2, 1].map(function (v) { return '<button data-obs="' + n + ':' + c + ':' + v + '" aria-pressed="' + ((j.obs || {})[c] === v) + '">' + L.lev[v] + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>';
      }).join('') +
      '<div class="search"><label for="nt">' + L.free + '</label><textarea id="nt" rows="4" placeholder="' + esc(L.freeph) + '">' + esc(s.note || '') + '</textarea></div>' +
      '<div class="btns"><a class="btn acc" href="' + H('carnet') + '">' + L.finish + '</a><a class="btn" href="' + H('releve/' + s.id) + '">' + L.relsess + '</a><button class="btn danger" id="del">' + L.del + '</button></div>';
    app.querySelectorAll('[data-suite]').forEach(function (b) { b.addEventListener('click', function () { var p = b.getAttribute('data-suite').split(':'), j = s.jeux[+p[0]]; j.suite = j.suite === p[1] ? '' : p[1]; save(); keepScroll = true; route(); }); });
    app.querySelectorAll('[data-obs]').forEach(function (b) { b.addEventListener('click', function () { var p = b.getAttribute('data-obs').split(':'), j = s.jeux[+p[0]]; j.obs = j.obs || {}; j.obs[p[1]] = j.obs[p[1]] === +p[2] ? 0 : +p[2]; save(); keepScroll = true; route(); }); });
    document.getElementById('nt').addEventListener('input', function (e) { s.note = e.target.value; save(); });
    delBtn(s);
  }

  /* ---------- B · pendant le jeu ---------- */
  function wake() { if (navigator.wakeLock && !lock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () {}); }
  function unwake() { if (lock) { lock.release().catch(function () {}); lock = null; } }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && document.body.classList.contains('play')) wake(); });
  function mmss(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); }
  function go(p) {
    var list, pos, step, base, quit, theme, niv = '', r = null, multi = true;
    if (p[1] === 's') { var i = +p[2], s = M.seances[i]; if (!s) return seances(); var on = sel(i); theme = s.theme; list = s.jeux.filter(function (_, n) { return on[n]; }).map(function (j) { return { g: G[j.k], theme: theme, plus: j.plus, k: j.k }; }); base = 'go/s/' + i + '/'; quit = H('seance/' + i); }
    else if (p[1] === 'c') { r = rec(p[2]); if (!r) return carnet(); theme = r.theme; niv = r.niv; list = r.jeux.map(function (j) { return { g: G[j.k], theme: theme, plus: j.plus, k: j.k }; }); base = 'go/c/' + r.id + '/'; quit = H((r.fait ? 'note/' : 'plan/') + r.id); }
    else if (p[1] === 'p') { var sp = specList('p', p[2]); if (!sp) return seances(); theme = sp.theme; niv = sp.niv; list = sp.list; base = 'go/p/' + p[2] + '/'; quit = H('seance-p/' + p[2]); }
    else { var kk = (p[2] || '').split('~'); if (!G[kk[0]]) return home(); theme = kk[1] || G[kk[0]].theme; list = [{ g: G[kk[0]], theme: theme, k: kk[0] }]; base = 'go/j/' + p[2] + '/'; quit = H('jeu/' + kk[0] + (kk[1] ? '/' + kk[1] : '')); multi = false; }
    pos = multi ? (p[3] === 'fin' ? 'fin' : +p[3]) : (p[3] === 'fin' ? 'fin' : 0); step = multi ? (+p[4] || 0) : (+p[3] || 0);
    document.body.classList.add('play'); wake();
    var key = p.slice(1, 3).join('/');
    var url = function (ps, stp) { return H(base + (multi ? ps + '/' + stp : stp)); };
    if (pos === 'fin' || !list[pos]) {
      var t = T0[key], nid = '';
      if (t && INT) { if (r) { r.fait = true; r.d = today(); save(); nid = r.id; } else nid = newRec(theme, niv, list, true).id; t.rec = nid; }
      app.innerHTML = '<div class="pend"><span class="pk">' + (multi ? L.done : L.done1) + '</span><h1>' + esc(multi ? (M.thn[theme] || L.f0) : shortT(list[0].g)) + '</h1><p class="pstep">' + nGames(list.length) + (t ? ' · ' + mmss(Date.now() - t.start) : '') + '</p><div class="pnav2">' +
        (nid ? '<a class="hi" href="' + H('note/' + nid) + '">' + L.noteit + '</a><a href="' + H('releve/' + nid) + '">' + L.relsess + '</a>' : '') + '<a href="' + quit + '">' + L.backto + '</a>' + (multi ? '<a href="' + H('seances') + '">' + L.other2 + '</a>' : '') + '</div></div>';
      delete T0[key]; return;
    }
    if (!T0[key]) T0[key] = { start: Date.now(), games: {} };
    var en = list[pos], tv = themed(en.g, en.theme), g = tv.g, v = tv.v, N = g.vues.length; step = Math.min(N - 1, Math.max(0, step)); var u = g.vues[step];
    if (!T0[key].games[pos]) T0[key].games[pos] = Date.now();
    var says = u.says.slice();
    var sig = g.rep;                       /* la vue du signal : celle où reprend « rejouer une manche » */
    if (step === sig && v && !v.o) says = v.ph.concat(says).slice(0, 2);
    if (step === sig && !says.length && g.adulte.length && !g.vues.some(function (x) { return x.says.some(function (y) { return y.en === g.adulte[0].en; }); })) says = [g.adulte[0]];
    var nt = '';
    if (step === 0) nt += '<div class="pnote"><b>' + L.disp + '</b>' + esc(g.dispositif) + '</div>' + (v ? '<div class="pnote"><b>' + L.withth + esc(M.thn[en.theme].toLowerCase()) + '</b>' + v.h + '</div>' : (en.plus ? '<div class="pnote"><b>' + L.inthis + '</b>' + esc(cap(en.plus)) + '</div>' : ''));
    if (step === g.pe && g.eleve.length) nt += '<div class="pnote"><b>' + L.el + '</b>' + sayInline(g.eleve[0]) + '</div>';
    if (step === N - 1) nt += '<div class="pnote"><b>' + L.obs + '</b>' + g.observe + '</div>';
    var last = step === N - 1, nextG = list[pos + 1];
    var next = !last ? '<a class="next" href="' + url(pos, step + 1) + '">' + L.step + ' ' + (step + 2) + ' · ' + esc(g.vues[step + 1].t) + ' ›</a>'
      : (nextG ? '<a class="next" href="' + url(pos + 1, 0) + '">' + L.nextg + esc(shortT(nextG.g)) + ' ›</a>' : '<a class="next" href="' + H(base + 'fin') + '">' + (multi ? L.endse : L.endg) + '</a>');
    var prev = step > 0 ? url(pos, step - 1) : (pos > 0 ? url(pos - 1, list[pos - 1].g.vues.length - 1) : quit);
    app.innerHTML = '<div class="ptop"><b>' + esc(shortT(g)) + '</b><span>' + (multi ? L.gameof.replace('{}', pos + 1).replace('{}', list.length) + ' · ' : '') + '<span id="clk">00:00</span></span><a href="' + quit + '" aria-label="' + L.quitl + '">' + L.quit + '</a></div>' +
      '<div class="segs" style="grid-template-columns:repeat(' + N + ',minmax(0,1fr))" role="img" aria-label="' + L.step + ' ' + (step + 1) + ' / ' + N + '">' + g.vues.map(function (_, n) { return '<span class="' + (n < step ? 'd' : n === step ? 'c' : '') + '"></span>'; }).join('') + '</div>' +
      '<div><span class="pk">' + L.step + ' ' + (step + 1) + ' · ' + esc(u.t) + '</span><p class="pstep">' + esc(u.fr) + '</p></div><div class="pview">' + u.svg + '</div>' + says.map(function (x) { return ph(x, 'psay'); }).join('') + nt +
      (last ? '<div class="pnav2"><a href="' + url(pos, sig) + '">' + L.replay + '</a></div>' : '') + '<div class="pnav"><a class="prev" href="' + prev + '" aria-label="' + L.prev + '">‹</a>' + next + '</div>';
    var clk = document.getElementById('clk'), t0 = T0[key].games[pos], up = function () { if (clk) clk.textContent = mmss(Date.now() - t0); };
    up(); tick = setInterval(up, 1000);
  }

  /* ---------- textes des outils ajoutés le 26/11/2026 : Voice check, relevés par élève, livret scolaire, données ---------- */
  var TX = {
    fr: {
      tools: "Deux outils pour l'enseignant", vtag: "S'entraîner à dire les phrases : le téléphone indique si elles sont comprises.", lvtag: 'Relever les acquis par élève et préparer le livret scolaire.',
      vbtn: "M'entraîner à dire ces phrases (Voice check)", vbtn2: "M'entraîner à dire ces mots (Voice check)", vbtn3: "Voice check : m'entraîner à dire les phrases", vbtn4: "M'entraîner avant la séance (Voice check)",
      hsig: 'Les signaux et les mots de classe', psig: 'Toujours les mêmes mots, toujours le même geste. Ils ne sont jamais traduits aux élèves.',
      data: 'Confidentialité et données', synth: 'Les voix sont des voix de synthèse, à faire valider par un volontaire.', ver: 'Version du ',
      priv: "Enregistré sur cet appareil seulement. Le carnet décrit la classe ; les relevés par élève, si vous en faites, restent eux aussi sur cet appareil.",
      kvx: "Pour l'enseignant", vintro: "Écoutez le modèle, dites la phrase : le téléphone indique si elle a été comprise. Le but est d'être compris, pas d'avoir un accent parfait.", vkids: "Voice check n'est pas fait pour les élèves : ne les faites pas parler dans le téléphone.",
      vacc: 'Accent du modèle', acc: { gb: 'Londres', us: 'Californie', 'in': 'Inde' }, vmode: 'Affichage', simple: 'Simple', detail: 'Détails',
      vsets: 'Que voulez-vous travailler ?', vsig: 'Les signaux et les mots de classe', vcl: 'Les phrases pour gérer la classe', vth: "Les mots d'un thème", vse: "Les phrases d'une séance", vgame: "Pour les phrases d'un jeu : ouvrir la fiche du jeu, puis « M'entraîner à dire ces phrases ».",
      vdone: '{} sur {} comprises', vback: '‹ Voice check', vmodel: 'Écouter le modèle', vsay: 'Je dis la phrase', vstop: 'Arrêter', vlisten: "J'écoute… dites la phrase.", vself: "Je m'écoute (sans analyse)", vrec: 'Enregistrement… dites la phrase.', vme: 'Me réécouter', vselfq: 'Vous êtes-vous compris ?', vyes: "C'est bon", vno: 'À reprendre',
      vok: 'Compris. All good!', vokt: 'Chaque mot a été reconnu.', valmost: 'Presque : {} à reprendre', vword1: 'un mot', vwordn: '{} mots', vnot: 'Pas encore compris', vnott: 'Réécoutez le modèle, puis redites la phrase un peu plus lentement, en appuyant sur les syllabes en MAJUSCULES.',
      vheard: 'Le téléphone a entendu : ', vnothing: 'rien', vtip: 'À reprendre : ', vwhole: 'La phrase : ', vforce: 'Je me suis compris : compter comme réussi', vnext: 'Phrase suivante ›', vof: '{} sur {}',
      vconf: 'confiance du navigateur : ', valts: 'propositions du navigateur : ', veng: 'analyse : ', vlocal: "sur l'appareil", vcloud: 'par le service de reconnaissance du navigateur', vlang: 'langue de reconnaissance : ',
      vch: 'Avant le premier essai', vc1: 'Voice check utilise la reconnaissance vocale de votre navigateur pour transformer votre voix en texte. Le manuel ne reçoit et ne garde aucun son.',
      vcloc: "Sur ce téléphone, l'analyse se fait sur l'appareil : votre voix ne le quitte pas.", vcnet: "Sur ce navigateur, l'enregistrement de votre voix peut être envoyé à l'éditeur du navigateur (Google, Apple…) pour être analysé. C'est lui, et non le manuel, qui le traite.",
      vcdl: "Ce navigateur peut analyser la voix sur l'appareil, après un téléchargement.", vinst: "Installer l'analyse sur l'appareil", vinsting: 'Téléchargement en cours…',
      vagree: "D'accord, activer la reconnaissance", vrefuse: "Non : utiliser « Je m'écoute »", vnosr: "Ce navigateur ne propose pas de reconnaissance vocale. « Je m'écoute » fonctionne : vous vous enregistrez, vous comparez au modèle, rien ne quitte le téléphone.",
      verr: { 'not-allowed': 'Le micro est refusé. Autorisez-le dans les réglages du navigateur, puis réessayez.', 'service-not-allowed': 'La reconnaissance vocale est désactivée sur ce navigateur.', 'no-speech': "Je n'ai rien entendu. Rapprochez le téléphone et réessayez.", 'network': 'La reconnaissance vocale de ce navigateur a besoin du réseau.', 'audio-capture': "Aucun micro n'a été trouvé.", 'language-not-supported': 'Ce navigateur ne reconnaît pas cet accent : essayez « Londres ».', x: "La reconnaissance vocale n'a pas fonctionné." },
      vselfhint: "« Je m'écoute » fonctionne sans reconnaissance vocale.", vnomic: "Le micro n'est pas disponible sur ce navigateur : écoutez le modèle, dites la phrase, et jugez vous-même.", vreset: 'Remettre le Voice check à zéro', vstudio: 'Pour aller plus loin : le Pronunciation Studio de langomove.fr',
      vnote: "Première version, jamais essayée sur de vraies voix. La reconnaissance vocale d'un téléphone se trompe aussi : un mot isolé ou une lettre de l'alphabet sont plus difficiles à reconnaître qu'une phrase.", vprn: "La prononciation écrite est celle du manuel ; elle ne change pas avec l'accent choisi.",
      kev: 'Évaluations', hel: 'Mes élèves', hrel: 'Relever les acquis', hlv: 'Relevés et livret scolaire', backel: '‹ Relevés et livret',
      elpriv: "Un prénom ou des initiales, jamais de nom de famille. La liste et les relevés restent sur cet appareil : rien n'est envoyé. La grille papier du manuel fait le même travail.",
      niv: 'Niveau de la classe', eladd: 'Ajouter des élèves (séparés par une virgule)', elph: 'Léa, Sam, Inès', add: 'Ajouter', remove: 'Retirer', remove2: 'Confirmer', nobs: ' relevé', nobsN: ' relevés', noel: "Aucun élève pour l'instant.",
      gorel: 'Relever les acquis', golv: 'Synthèse pour le livret scolaire', goel: 'Mes élèves', eraseel: 'Effacer les élèves et leurs relevés', eraseel2: 'Confirmer : tout effacer',
      relhow: "Environ cinq élèves par séance. On ne note que ce que l'on a observé ; toucher une seconde fois efface.", relitem: 'Quel item ?', relfor: 'Relevé du ', reldone: 'Terminé', relsess: 'Relever par élève',
      evsec: 'Les élèves et le livret scolaire', evnone: 'Pour passer des jeux au livret scolaire : un relevé par élève, en quatre niveaux, puis une synthèse par période.', evcount: '{} élèves · {} relevés',
      period: 'Période (laisser vide pour tout prendre)', from: 'du', to: 'au', worked: '« Principaux éléments du programme travaillés durant la période »', noworked: 'Aucune séance terminée dans le carnet sur cette période.', themesw: 'Thèmes : ', gamesw: 'Jeux joués : ',
      copy: 'Copier', copied: 'Copié', perel: 'Par élève', pos: 'positionnement proposé', acq: '« Acquisitions, progrès et difficultés éventuelles »', notobs: 'pas encore observé', obsn: ' obs.',
      gsh: 'Pour le carnet de suivi des apprentissages', gsp: "Il n'y a pas de livret scolaire unique à l'école maternelle : le carnet de suivi garde les réussites, sans niveau.", gshelp: 'Avec aide : ', gsnone: 'Rien à noter encore.',
      print: 'Imprimer la synthèse', csv: 'Exporter pour un tableur (CSV)', csvh: 'Élève',
      lvnote: "Le niveau proposé est celui que vous avez le plus souvent relevé sur la période ; à égalité, le plus récent. Les intitulés du livret viennent des modèles nationaux de 2016 : vérifiez-les dans l'application LSU de l'école. Les formulations sont des points de départ à ajuster ; l'enseignant reste seul à renseigner le livret.",
      lvempty: "Ajoutez d'abord vos élèves.", apqnote: "P1 (court, saute, suit un parcours) relève de l'activité physique quotidienne : il n'entre pas dans les langues vivantes.",
      hdata: 'Confidentialité et données', d1: "Ce manuel n'a ni compte, ni publicité, ni mesure d'audience. Il ne reçoit aucune donnée : tout ce que vous saisissez reste dans ce navigateur, sur cet appareil.",
      dwhat: 'Ce qui est enregistré sur cet appareil', dcar: 'Le carnet : {} séances.', dele: 'Les élèves et leurs relevés : {} élèves, {} relevés.', dvx: "Voice check : votre choix, l'accent, et {} phrases réussies. Aucun son n'est gardé.", dsnd: 'Les sons et les images déjà ouverts, pour fonctionner sans réseau.',
      dvoice: 'Voice check et votre voix', dvoice2: "Voice check utilise la reconnaissance vocale du navigateur. Selon le téléphone, votre voix est analysée sur l'appareil ou envoyée à l'éditeur du navigateur (Google, Apple) : le manuel vous le dit avant le premier essai. « Je m'écoute » n'envoie rien. Voice check n'est pas fait pour les élèves.",
      dkids: 'Les prénoms des élèves', dkids2: "Les relevés portent un prénom ou des initiales. Ils ne quittent l'appareil que si vous exportez un fichier. Avant d'en saisir, suivez les règles de votre école et de votre académie sur l'usage d'un appareil personnel ; en cas de doute, la grille papier du manuel suffit. Effacez les relevés en fin d'année.",
      dext: "Ce qui vient d'ailleurs", dext2: 'Les vidéos, les images et une partie des sons sont servis par flashcards.langomove.fr, comme le manuel. Les liens des chansons ouvrent YouTube, qui a ses propres règles.',
      dhost: "Hébergement : GitHub Pages (société américaine). Le manuel ne dépose aucun cookie ; l'hébergeur peut enregistrer l'adresse IP des visiteurs, comme tout serveur web.",
      derase: 'Tout effacer sur cet appareil', derase2: 'Confirmer : effacer le carnet, les élèves, les relevés et le Voice check', derased: 'Tout est effacé.'
    },
    en: {
      tools: 'Two tools for the teacher', vtag: 'Practise saying the phrases: the phone tells you whether they were understood.', lvtag: 'Record progress pupil by pupil and prepare the French school report.',
      vbtn: 'Practise saying these phrases (Voice check)', vbtn2: 'Practise saying these words (Voice check)', vbtn3: 'Voice check: practise saying the phrases', vbtn4: 'Practise before the session (Voice check)',
      hsig: 'The signals and classroom words', psig: 'Always the same words, always the same gesture.',
      data: 'Privacy and data', synth: 'The voices are synthetic and need validating by a volunteer.', ver: 'Version of ',
      priv: 'Saved on this device only. The logbook describes the class; pupil records, if you keep any, also stay on this device.',
      kvx: 'For the teacher', vintro: 'Listen to the model, say the phrase: the phone tells you whether it was understood. The aim is to be understood, not to have a perfect accent.', vkids: 'Voice check is not meant for pupils: do not have them speak into the phone.',
      vacc: 'Accent of the model', acc: { gb: 'London', us: 'California', 'in': 'India' }, vmode: 'Display', simple: 'Simple', detail: 'Details',
      vsets: 'What would you like to work on?', vsig: 'The signals and classroom words', vcl: 'Classroom-management phrases', vth: 'The words of a theme', vse: 'The phrases of a session', vgame: 'For the phrases of one game: open the game sheet, then “Practise saying these phrases”.',
      vdone: '{} of {} understood', vback: '‹ Voice check', vmodel: 'Listen to the model', vsay: 'I say the phrase', vstop: 'Stop', vlisten: 'Listening… say the phrase.', vself: 'I listen to myself (no analysis)', vrec: 'Recording… say the phrase.', vme: 'Play me back', vselfq: 'Could you understand yourself?', vyes: 'Yes, fine', vno: 'Try again',
      vok: 'Understood. All good!', vokt: 'Every word was recognised.', valmost: 'Almost: {} to work on', vword1: 'one word', vwordn: '{} words', vnot: 'Not understood yet', vnott: 'Listen to the model again, then say the phrase a little more slowly.',
      vheard: 'The phone heard: ', vnothing: 'nothing', vtip: 'To work on: ', vwhole: 'The phrase: ', vforce: 'I understood myself: count it as done', vnext: 'Next phrase ›', vof: '{} of {}',
      vconf: 'browser confidence: ', valts: 'browser suggestions: ', veng: 'analysis: ', vlocal: 'on the device', vcloud: "by the browser's recognition service", vlang: 'recognition language: ',
      vch: 'Before the first try', vc1: "Voice check uses your browser's speech recognition to turn your voice into text. The handbook receives and keeps no sound.",
      vcloc: 'On this phone the analysis is done on the device: your voice does not leave it.', vcnet: "On this browser, the recording of your voice may be sent to the browser's publisher (Google, Apple…) to be analysed. It is the publisher, not the handbook, that processes it.",
      vcdl: 'This browser can analyse speech on the device, after a download.', vinst: 'Install on-device analysis', vinsting: 'Downloading…',
      vagree: 'All right, turn recognition on', vrefuse: 'No: use “I listen to myself”', vnosr: 'This browser has no speech recognition. “I listen to myself” works: you record yourself, compare with the model, and nothing leaves the phone.',
      verr: { 'not-allowed': "The microphone is blocked. Allow it in the browser's settings, then try again.", 'service-not-allowed': 'Speech recognition is turned off on this browser.', 'no-speech': 'I heard nothing. Bring the phone closer and try again.', 'network': "This browser's speech recognition needs a network.", 'audio-capture': 'No microphone was found.', 'language-not-supported': 'This browser does not recognise that accent: try “London”.', x: 'Speech recognition did not work.' },
      vselfhint: '“I listen to myself” works without speech recognition.', vnomic: 'The microphone is not available on this browser: listen to the model, say the phrase, and judge for yourself.', vreset: 'Reset Voice check', vstudio: 'Going further: the Pronunciation Studio on langomove.fr',
      vnote: "First version, never tried on real voices. A phone's speech recognition makes mistakes too: a single word or a letter of the alphabet is harder to recognise than a phrase.", vprn: '',
      kev: 'Assessment', hel: 'My pupils', hrel: 'Recording progress', hlv: 'Records and school report', backel: '‹ Records and report',
      elpriv: 'A first name or initials, never a family name. The list and the records stay on this device: nothing is sent. The paper grid in the handbook does the same job.',
      niv: 'Class level', eladd: 'Add pupils (separated by a comma)', elph: 'Léa, Sam, Inès', add: 'Add', remove: 'Remove', remove2: 'Confirm', nobs: ' record', nobsN: ' records', noel: 'No pupils yet.',
      gorel: 'Record progress', golv: 'Summary for the school report', goel: 'My pupils', eraseel: 'Erase the pupils and their records', eraseel2: 'Confirm: erase everything',
      relhow: 'About five pupils per session. Only note what you observed; tapping a second time clears it.', relitem: 'Which item?', relfor: 'Record of ', reldone: 'Done', relsess: 'Record pupil by pupil',
      evsec: 'Pupils and the school report', evnone: 'From the games to the French school report: one record per pupil, on four levels, then a summary per period.', evcount: '{} pupils · {} records',
      period: 'Period (leave empty for everything)', from: 'from', to: 'to', worked: '“Main curriculum elements worked on during the period”', noworked: 'No finished session in the logbook for this period.', themesw: 'Themes: ', gamesw: 'Games played: ',
      copy: 'Copy', copied: 'Copied', perel: 'Pupil by pupil', pos: 'suggested level', acq: '“Achievements, progress and difficulties”', notobs: 'not observed yet', obsn: ' obs.',
      gsh: 'For the nursery-school progress book', gsp: 'There is no LSU school report in nursery school: the “carnet de suivi” keeps successes, with no level.', gshelp: 'With help: ', gsnone: 'Nothing to note yet.',
      print: 'Print the summary', csv: 'Export for a spreadsheet (CSV)', csvh: 'Pupil',
      lvnote: "The suggested level is the one you recorded most often over the period; in a tie, the most recent. The report headings (kept in French) come from the 2016 national templates: check them in the school's LSU application. The wordings are starting points to adjust; the class teacher alone fills in the report.",
      lvempty: 'Add your pupils first.', apqnote: 'P1 (runs, jumps, follows a course) belongs to daily physical activity: it is not part of modern languages.',
      hdata: 'Privacy and data', d1: 'This handbook has no account, no advertising and no audience measurement. It receives no data: everything you enter stays in this browser, on this device.',
      dwhat: 'What is saved on this device', dcar: 'The logbook: {} sessions.', dele: 'The pupils and their records: {} pupils, {} records.', dvx: 'Voice check: your choice, the accent, and {} phrases done. No sound is kept.', dsnd: 'Sounds and pictures already opened, so that the handbook works offline.',
      dvoice: 'Voice check and your voice', dvoice2: "Voice check uses the browser's speech recognition. Depending on the phone, your voice is analysed on the device or sent to the browser's publisher (Google, Apple): the handbook tells you before the first try. “I listen to myself” sends nothing. Voice check is not meant for pupils.",
      dkids: "Pupils' first names", dkids2: "Records carry a first name or initials. They only leave the device if you export a file. Before entering any, follow your school's rules on using a personal device; if in doubt, the paper grid in the handbook is enough. Erase the records at the end of the year.",
      dext: 'What comes from elsewhere', dext2: 'Videos, pictures and some sounds are served by flashcards.langomove.fr, like the handbook. The song links open YouTube, which has its own rules.',
      dhost: 'Hosting: GitHub Pages (a US company). The handbook sets no cookie; the host may log visitors’ IP addresses, like any web server.',
      derase: 'Erase everything on this device', derase2: 'Confirm: erase the logbook, pupils, records and Voice check', derased: 'Everything has been erased.'
    }
  };
  Object.keys(TX).forEach(function (l) { Object.keys(TX[l]).forEach(function (k) { T[l][k] = TX[l][k]; }); });

  /* ---------- textes du 26/11/2026 (après-midi) : Voice check par le service de langomove.fr, mode interne, fiche de préparation, première séance ---------- */
  var TX2 = {
    fr: {
      tool1: "Un outil pour l'enseignant", matl: 'Matériel :', lieul: 'Lieu :', lieux: { salle: 'salle, gymnase ou cour', classe: 'salle, gymnase ou cour ; aussi en classe', sol: 'en salle seulement, sur un sol propre' }, prepbtn2: 'Préparer une séance en deux questions', rit: 'Rituels de 5 min', vtag: "S'entraîner à dire les phrases : Voice check dit si vous seriez compris, et ce qui vous rapprocherait de l'accent choisi.",
      f0: 'Ma première séance', f1: 'Deux jeux que vous connaissez déjà en français, quatre phrases à dire. Entraînez-vous une fois, puis lancez.', f2: "M'entraîner sur les quatre phrases",
      a2: "Pour ouvrir le manuel comme une application : dans le menu du navigateur, « Ajouter à l'écran d'accueil ».", a2x: 'Compris',
      pse: "Trois formats. Le format de base : 30 minutes, trois jeux, six mots, en GS comme en CP ; c'est le créneau d'activité physique quotidienne. Le format long, en CP : 45 minutes, quatre jeux. Le format court : un jeu-rituel de cinq à dix minutes, en classe. L'ordre suit une courbe calme, intense, calme.",
      keep: 'Cinq jeux, dans l\'ordre. Gardez-en trois pour 30 minutes, quatre pour le format long du CP, toujours le premier et le dernier.',
      q2: '2 · Quel format ?', gs: 'GS · 3 jeux · 30 min', cp: 'CP · 3 jeux · 30 min', cpl: 'CP, format long · 4 jeux · 45 min', hprep2: 'Deux questions, une séance',
      fbtn: 'Ma fiche de préparation', fh: 'Fiche de préparation', fback: '‹ Retour', fprint: 'Imprimer', fcopy: 'Copier le texte', fcopied: 'Texte copié.', fobs: "Ce que j'observe", fprog: 'Programme et grille',
      fnote: "Cette fiche n'est pas enregistrée : imprimez-la, ou copiez-la dans votre cahier journal.", fshare: 'Copier le lien de cette séance', fshared: "Lien copié. Il contient la liste des jeux, rien d'autre.", kshared: 'Séance partagée',
      spk: "Dans une grande salle, le haut-parleur d'un téléphone ne porte pas : branchez une petite enceinte, ou écoutez avant la séance et dites les phrases vous-même.",
      vintro: "Écoutez le modèle, puis dites la phrase. Voice check vous dit si elle serait comprise et, quand c'est le cas, ce qui vous rapprocherait de l'accent choisi. Le but est d'être compris, pas d'avoir un accent parfait.",
      vs1: "Pour être analysée, votre voix est envoyée au service Voice check de langomove.fr, le site de l'association Planet Citizens. L'enregistrement est analysé puis supprimé immédiatement : aucun son n'est conservé, et rien n'est relié à votre nom.",
      vsy: "D'accord, analyser ma voix", vana: 'Analyse en cours…', vretry: 'Réessayer', vvok: 'Tout bon !', vvso: 'Moyen : essayez encore !', vvko: 'Quoi ? Redites-le !', vperf: 'Parfait !',
      vbon: 'Compris ! Pour un accent {} parfait, essayez :', vbl: "Écouter l'accent {}", adj: { gb: 'britannique', us: 'californien', 'in': 'indien' },
      vlh1: 'Entendu', vlh: 'Entendu (en lettres françaises)', vlr: 'Référence {} (en lettres françaises)', vlhi: 'Entendu (en alphabet phonétique)', vlri: 'Référence {} (en alphabet phonétique)', vsame: '✓ comme la référence',
      vunw: "L'écriture française ne montre pas la différence : voir « Détails ».", vpriv: "L'enregistrement est analysé puis supprimé immédiatement.",
      vaudt: 'Je vous entends mal.', vauda: 'Parlez à voix normale, rapprochez le téléphone (10 à 20 cm), ou éloignez-vous du bruit.',
      vaud: { quiet: 'Votre voix est trop faible.', noisy: 'Il y a trop de bruit autour de vous.', whisper: 'On dirait un chuchotement : utilisez votre voix normale.', cut_start: 'Le début a été coupé : attendez le signal avant de parler.', unclear: "Je n'ai pas pu distinguer les sons." },
      vmic: { insecure: 'Le micro ne fonctionne que sur une page sécurisée (https).', nodevice: "Aucun micro n'a été trouvé.", busy: 'Le micro est déjà utilisé par une autre application.', denied: 'Le micro est refusé. Autorisez-le dans les réglages du navigateur, puis réessayez.', api: "Ce navigateur ne donne pas accès au micro." },
      vsil: "Le micro n'a rien capté. Vérifiez qu'il n'est pas coupé, ou choisissez un autre micro dans les réglages.", v429: "Trop d'essais en une minute : attendez un instant, puis réessayez.", vlong: "L'enregistrement est trop long pour être analysé : dites seulement la phrase.",
      vsrvx: "Le service n'a pas pu analyser cet enregistrement.", vnov: "Le service n'a pas pu juger les sons de cet essai.",
      vdown: 'Le service Voice check de langomove.fr ne répond pas depuis cette page.', vdown2: "En attendant, la reconnaissance vocale du navigateur dit seulement quels mots ont été reconnus ; « Je m'écoute » n'envoie rien.", vusebr: 'Reconnaissance du navigateur',
      vdleg: 'Vert : juste. Orange : presque. Rouge : à travailler.', vdacc: 'Accent choisi : {} · accent le plus proche : {}', vdasr: 'Reconnu par la machine : ',
      veng0: 'Analyse : service Voice check de langomove.fr.', veng1: 'Analyse : service Voice check de langomove.fr.', veng2: "Analyse simplifiée par le navigateur : le service de langomove.fr ne répond pas depuis cette page.", veng3: "Sans analyse sur ce navigateur : « Je m'écoute ».",
      vnote: "Le jugement vient du service Voice check de langomove.fr, mis au point en novembre 2026 : il compare vos sons à ceux de l'accent choisi. Les modèles à écouter sont des voix de synthèse.",
      vprn: "La prononciation écrite sous la phrase est celle du manuel ; les lettres de la réponse sont celles du Voice check, pour l'accent choisi.",
      d1: "Ce manuel n'a ni compte, ni publicité, ni mesure d'audience. Il ne reçoit aucune donnée, à une exception près : l'enregistrement de votre voix quand vous utilisez Voice check.",
      dno: "Il n'enregistre rien sur la classe ni sur les élèves : les relevés se tiennent sur le papier, avec la grille de classe et le passeport de l'élève du manuel.",
      dvoice2: "Voice check envoie l'enregistrement de votre voix au service de langomove.fr (association Planet Citizens), qui l'analyse puis le supprime immédiatement : aucun son n'est conservé. Comme tout serveur web, celui de langomove.fr voit l'adresse IP de votre appareil ; il s'en sert pour limiter le nombre d'essais (trente par minute). Quand vous ouvrez Voice check, le manuel vérifie d'abord que ce service répond, sans rien lui envoyer ; aucun son ne part avant votre accord. Si ce service ne répond pas, le manuel propose la reconnaissance vocale du navigateur, qui peut envoyer votre voix à son éditeur (Google, Apple) : il vous le dit aussi. « Je m'écoute » n'envoie rien. Voice check n'est pas fait pour les élèves.",
      derasep: 'Confirmer : effacer le Voice check et les sons gardés', ml: 'Mentions légales', mlinc: "Page à compléter : il manque l'adresse postale et le téléphone de l'hébergeur du manuel."
    },
    en: {
      tool1: 'A tool for the teacher', matl: 'Equipment:', lieul: 'Where:', lieux: { salle: 'hall, gym or playground', classe: 'hall, gym or playground; also in the classroom', sol: 'indoors only, on a clean floor' }, prepbtn2: 'Plan a session in two questions', rit: '5-minute rituals', vtag: 'Practise saying the phrases: Voice check tells you whether you would be understood, and what would bring you closer to the accent you chose.',
      f0: 'My first session', f1: 'Two games you already know in French, four phrases to say. Practise once, then start.', f2: 'Practise the four phrases',
      a2: 'To open the handbook like an app: in the browser menu, “Add to Home screen”.', a2x: 'Got it',
      pse: 'Three formats. The basic format: 30 minutes, three games, six words, for ages 5 to 7; it is the daily physical activity slot. The long format, in CP: 45 minutes, four games. The short format: one ritual game of five to ten minutes, in the classroom. The order follows a calm, intense, calm curve.',
      keep: 'Five games, in order. Keep three for 30 minutes, four for the long CP format, always the first and the last.',
      q2: '2 · Which format?', gs: 'GS · 3 games · 30 min', cp: 'CP · 3 games · 30 min', cpl: 'CP, long format · 4 games · 45 min', hprep2: 'Two questions, one session',
      fbtn: 'My lesson plan', fh: 'Lesson plan', fback: '‹ Back', fprint: 'Print', fcopy: 'Copy the text', fcopied: 'Text copied.', fobs: 'What I watch for', fprog: 'Curriculum and grid',
      fnote: 'This plan is not saved: print it, or copy it into your planning book.', fshare: 'Copy the link to this session', fshared: 'Link copied. It holds the list of games, nothing else.', kshared: 'Shared session',
      spk: 'In a big hall a phone speaker does not carry: plug in a small speaker, or listen before the session and say the phrases yourself.',
      vintro: 'Listen to the model, then say the phrase. Voice check tells you whether it would be understood and, when it is, what would bring you closer to the accent you chose. The aim is to be understood, not to have a perfect accent.',
      vs1: 'To be analysed, your voice is sent to the Voice check service of langomove.fr, the site of the Planet Citizens association. The recording is analysed and deleted immediately: no sound is kept, and nothing is linked to your name.',
      vsy: 'All right, analyse my voice', vana: 'Analysing…', vretry: 'Try again', vvok: 'All good!', vvso: 'So-so: try once more!', vvko: 'What? Say it again!', vperf: 'Perfect!',
      vbon: 'Understood! For a perfect {} accent, try:', vbl: 'Listen to the {} accent', adj: { gb: 'British', us: 'Californian', 'in': 'Indian' },
      vlh1: 'Heard', vlh: 'Heard (in French letters)', vlr: 'Reference {} (in French letters)', vlhi: 'Heard (in IPA)', vlri: 'Reference {} (in IPA)', vsame: '✓ same as the reference',
      vunw: 'The letters cannot show the difference: see “Details”.', vpriv: 'The recording is analysed and deleted immediately.',
      vaudt: 'I can’t hear you well.', vauda: 'Speak at a normal volume, hold the phone 10 to 20 cm from your mouth, or move away from the noise.',
      vaud: { quiet: 'Your voice is too faint.', noisy: 'There is too much noise around you.', whisper: 'It sounds like a whisper: use your normal voice.', cut_start: 'The beginning was cut off: wait for the signal before you speak.', unclear: 'I could not make out the sounds.' },
      vmic: { insecure: 'The microphone only works on a secure page (https).', nodevice: 'No microphone was found.', busy: 'The microphone is already in use by another app.', denied: 'The microphone is blocked. Allow it in the browser settings, then try again.', api: 'This browser gives no access to the microphone.' },
      vsil: 'The microphone picked up nothing. Check that it is not muted, or choose another microphone in the settings.', v429: 'Too many tries in one minute: wait a moment, then try again.', vlong: 'The recording is too long to be analysed: say only the phrase.',
      vsrvx: 'The service could not analyse this recording.', vnov: 'The service could not judge the sounds of this try.',
      vdown: 'The Voice check service of langomove.fr does not answer from this page.', vdown2: 'Meanwhile, the browser’s speech recognition only says which words were recognised; “I listen to myself” sends nothing.', vusebr: 'Browser recognition',
      vdleg: 'Green: right. Orange: close. Red: to work on.', vdacc: 'Accent chosen: {} · closest accent: {}', vdasr: 'Recognised by the machine: ',
      veng0: 'Analysis: the Voice check service of langomove.fr.', veng1: 'Analysis: the Voice check service of langomove.fr.', veng2: 'Simplified analysis by the browser: the langomove.fr service does not answer from this page.', veng3: 'No analysis in this browser: “I listen to myself”.',
      vnote: 'The verdict comes from the Voice check service of langomove.fr, tuned in November 2026: it compares your sounds with those of the accent you chose. The models you listen to are synthetic voices.',
      vprn: '',
      d1: 'This handbook has no account, no advertising and no audience measurement. It receives no data, with one exception: the recording of your voice when you use Voice check.',
      dno: 'It records nothing about the class or the pupils: progress is kept on paper, with the class grid and the pupil passport of the handbook.',
      dvoice2: 'Voice check sends the recording of your voice to the langomove.fr service (Planet Citizens association), which analyses it and deletes it immediately: no sound is kept. Like any web server, langomove.fr sees your device’s IP address; it uses it to limit the number of tries (thirty a minute). When you open Voice check, the handbook first checks that this service answers, without sending it anything; no sound leaves before you agree. If that service does not answer, the handbook offers the browser’s speech recognition, which may send your voice to its maker (Google, Apple): it tells you that too. “I listen to myself” sends nothing. Voice check is not meant for pupils.',
      derasep: 'Confirm: erase Voice check and the saved sounds', ml: 'Legal notice', mlinc: 'Page to be completed: the postal address and phone number of the handbook’s host are missing.'
    }
  };
  Object.keys(TX2).forEach(function (l) { Object.keys(TX2[l]).forEach(function (k) { T[l][k] = TX2[l][k]; }); });

  function foot() { return '<p class="foot small"><a href="' + H('donnees') + '">' + L.data + '</a> · ' + L.synth + ' ' + L.ver + esc(M.version) + '.</p>'; }
  function download(text, name, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function twoStep(b, label, fn) { if (b) b.addEventListener('click', function () { if (b.getAttribute('data-sure')) fn(); else { b.setAttribute('data-sure', '1'); b.textContent = label; } }); }

  /* ---------- Voice check : pour l'enseignant seulement. Reconnaissance vocale du navigateur, ou « Je m'écoute » sans analyse. ---------- */
  var VKEY = 'aem-voix-v1', VX = { ok: null, oks: null, acc: 'gb', det: false, done: {} };
  try { var vraw = JSON.parse(localStorage.getItem(VKEY) || 'null'); if (vraw && vraw.done) VX = vraw; } catch (e) {}
  function vsave() { try { localStorage.setItem(VKEY, JSON.stringify(VX)); } catch (e) {} }
  var ACCS = { gb: 'en-GB', us: 'en-US', 'in': 'en-IN' }, SRC = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var vrec = null, vmr = null, vurl = '', vloc = 'unknown', vcur = null;
  function vfile(s) { var m = /^a\/([^\/]+\.mp3)$/.exec(s.a || ''); return m ? m[1] : String(s.en).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '.mp3'; }
  function vid(s) { return vfile(s).replace(/\.mp3$/, ''); }
  function vplay(s) {                       /* le modèle dans l'accent choisi ; à défaut, la voix du manuel */
    var a = VX.acc === 'gb' ? s.a : 'a/' + VX.acc + '/' + vfile(s); if (!a) return;
    player.onerror = function () { player.onerror = null; if (a !== s.a && s.a) { player.src = s.a; player.play().catch(function () {}); } };
    player.src = a; player.play().catch(function () {});
  }
  function vstopAll() {
    if (window.VCS) { try { VCS.abort(); } catch (e) {} }
    if (vrec) { try { vrec.onresult = vrec.onerror = vrec.onend = null; vrec.abort(); } catch (e) {} vrec = null; }
    if (vmr) { try { vmr.onstop = null; if (vmr.state !== 'inactive') vmr.stop(); if (vmr.stream) vmr.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} vmr = null; }
  }
  /* comparaison : mots attendus retrouvés, dans l'ordre, dans ce que le navigateur a entendu */
  var NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  var CONTR = { "what's": 'what is', "it's": 'it is', "i'm": 'i am', "don't": 'do not', "let's": 'let us', "we're": 'we are', "you're": 'you are', "that's": 'that is', "how's": 'how is', "where's": 'where is', "who's": 'who is', "he's": 'he is', "she's": 'she is', "isn't": 'is not', "can't": 'can not', "they're": 'they are' };
  var HOMO = { to: 'two', too: 'two', 'for': 'four', fore: 'four', ate: 'eight', won: 'one', read: 'red', blew: 'blue', knows: 'nose', know: 'no', eye: 'i', sea: 'see', c: 'see', be: 'b', bee: 'b', are: 'r', you: 'u', why: 'y', tea: 't', tee: 't', pea: 'p', pee: 'p', queue: 'q', cue: 'q', oh: 'o', owe: 'o', gee: 'g', jay: 'j', kay: 'k', el: 'l', em: 'm', en: 'n', es: 's', ex: 'x', dee: 'd', ef: 'f', aitch: 'h', vee: 'v', zed: 'z', zee: 'z', hi: 'high', bye: 'by', buy: 'by', hallo: 'hello', okay: 'ok', their: 'there', hear: 'here', write: 'right', whether: 'weather', leah: 'lea', lee: 'lea' };
  var OPT = ['lea'];                         /* le prénom de l'exemple : l'enseignant dit le sien */
  function toks(t) {
    t = fold(t).replace(/[’`]/g, "'").replace(/double[ -]?(u|you)\b/g, 'w');
    t = t.replace(/[a-z]+'[a-z]+/g, function (m) { return CONTR[m] || m.replace(/'s$/, '').replace(/'/g, ''); });
    var out = [];
    t.replace(/[a-z]+|\d+/g, function (w) {
      if (/^\d+$/.test(w)) { if (+w <= 20) out.push(NUMW[+w]); else w.split('').forEach(function (d) { out.push(NUMW[+d]); }); }
      else out.push(HOMO[w] || w);
    });
    return out;
  }
  function lcs(a, b) {
    var m = a.length, n = b.length, d = [], i, j, hit = [];
    for (i = 0; i <= m; i++) { d[i] = [0]; for (j = 1; j <= n; j++) d[i][j] = i === 0 ? 0 : (a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1])); }
    i = m; j = n; while (i > 0 && j > 0) { if (a[i - 1] === b[j - 1]) { hit[i - 1] = 1; i--; j--; } else if (d[i - 1][j] >= d[i][j - 1]) i--; else j--; }
    return hit;
  }
  function vwords(s) { return String(s.en).match(/[A-Za-zÀ-ÿ'’\-]*[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9'’\-]*/g) || []; }
  function vjudge(s, alts) {
    var words = vwords(s), prs = (s.pr || '').split(' '), map = [], exp = [], best = { sc: -1 };
    words.forEach(function (w, wi) { toks(w).forEach(function (t) { if (OPT.indexOf(t) < 0) { exp.push(t); map.push(wi); } }); });
    alts.forEach(function (al) { var hit = lcs(exp, toks(al.t)), n = 0; exp.forEach(function (_, k) { if (hit[k]) n++; }); var sc = exp.length ? n / exp.length : 0; if (sc > best.sc) best = { sc: sc, hit: hit, heard: al.t, conf: al.c }; });
    var miss = []; exp.forEach(function (_, k) { if (!(best.hit && best.hit[k]) && miss.indexOf(map[k]) < 0) miss.push(map[k]); });
    return { sc: Math.max(0, best.sc), heard: best.heard || '', conf: best.conf, miss: miss.map(function (wi) { return { w: words[wi].replace(/^['’\-]+|['’\-]+$/g, ''), pr: prs.length === words.length ? prs[wi] : '' }; }) };
  }
  /* les séries de phrases */
  function uniq(list) { var seen = {}, out = []; list.forEach(function (s) { if (s && s.en && s.a && !seen[s.en]) { seen[s.en] = 1; out.push(s); } }); return out; }
  function gphr(g0, tid) { var tv = themed(g0, tid); return (tv.v && !tv.ch.adulte ? tv.v.ph : []).concat(tv.g.adulte, tv.g.eleve); }
  function vset(kind, id) {
    if (kind === 'ps' && M.premiere) return { t: L.f0, items: uniq(M.premiere.phrases), back: H(), bl: L.back24 };
    if (kind === 'sig') return { t: L.vsig, items: uniq(M.signaux), back: H('voix'), bl: L.vback };
    if (kind === 'cl') return { t: L.vcl, items: uniq([].concat.apply([], M.classe.map(function (c) { return c.rows; }))), back: H('voix'), bl: L.vback };
    if (kind === 'th' && TH[id] && TH[id].six.length) return { t: TH[id].nom, items: uniq(TH[id].six.concat(TH[id].res)), back: H('voix'), bl: L.vback };
    if (kind === 'se' && M.seances[+id]) { var s = M.seances[+id], l = []; s.jeux.forEach(function (j) { l = l.concat(gphr(G[j.k], s.theme)); }); return { t: M.thn[s.theme], items: uniq(l.concat(TH[s.theme] ? TH[s.theme].six : [])), back: H('voix'), bl: L.vback }; }
    if (kind === 'j') { var kk = String(id).split('~'); if (G[kk[0]]) return { t: shortT(G[kk[0]]), items: uniq(gphr(G[kk[0]], kk[1])), back: H('jeu/' + kk[0] + (kk[1] ? '/' + kk[1] : '')), bl: '‹ ' + esc(shortT(G[kk[0]])) }; }
    return null;
  }
  function vprog(set) { var n = 0; set.items.forEach(function (s) { if (VX.done[vid(s)] === 2) n++; }); return L.vdone.replace('{}', n).replace('{}', set.items.length); }
  function vsettings() {
    var chip = function (grp, v, l) { return '<button class="chip" data-v' + grp + '="' + v + '" aria-pressed="' + (String(VX[grp]) === String(v)) + '">' + esc(l) + '</button>'; };
    return '<div class="who">' + L.vacc + '</div><div class="chips">' + ['gb', 'us', 'in'].map(function (a) { return chip('acc', a, L.acc[a]); }).join('') + '</div>' +
      '<div class="who">' + L.vmode + '</div><div class="chips">' + chip('det', false, L.simple) + chip('det', true, L.detail) + '</div>';
  }
  function vfoot() {
    return '<p class="small" style="margin-top:16px">' + L.vnote + ' ' + L.vprn + '</p><div class="btns"><button class="btn" id="vreset">' + L.vreset + '</button><a class="btn" target="_blank" rel="noopener" href="https://langomove.fr/pronunciation-studio/">' + L.vstudio + '</a></div><p class="small"><a href="' + H('donnees') + '">' + L.data + '</a></p>';
  }
  function vbind() {
    app.querySelectorAll('[data-vacc]').forEach(function (b) { b.addEventListener('click', function () { VX.acc = b.getAttribute('data-vacc'); vloc = 'unknown'; vsave(); keepScroll = true; route(); }); });
    app.querySelectorAll('[data-vdet]').forEach(function (b) { b.addEventListener('click', function () { VX.det = b.getAttribute('data-vdet') === 'true'; vsave(); keepScroll = true; route(); }); });
    var rs = document.getElementById('vreset'); if (rs) rs.addEventListener('click', function () { VX.done = {}; VX.ok = null; VX.oks = null; vsave(); keepScroll = true; route(); });
  }
  var VLOCAL = false;                       /* éteint le 26/11/2026 : dans le navigateur de test (Chromium 158 sans écran), l'appel à SpeechRecognition.available() fait planter la page. À rallumer seulement après un essai sur de vrais téléphones. */
  function vprobe(then) {                   /* le navigateur sait-il analyser sur l'appareil ? (API récente, absente de la plupart des navigateurs) */
    if (!VLOCAL || !SRC || typeof SRC.available !== 'function' || vloc !== 'unknown') return;
    try { SRC.available({ langs: [ACCS[VX.acc]], processLocally: true }).then(function (v) { vloc = v || 'unknown'; if (then) then(); }, function () {}); } catch (e) {}
  }
  function voix() {
    document.documentElement.style.setProperty('--a', '#1d4ed8');
    var S = function (kind, id) { var x = vset(kind, id); return x ? '<li><a class="row" href="' + H('voix/' + kind + '/' + id + '/0') + '"><span class="tx"><b>' + esc(x.t) + '</b><span>' + vprog(x) + '</span></span><span class="go" aria-hidden="true"></span></a></li>' : ''; };
    app.innerHTML = top(L.kvx, 'Voice check') + '<p>' + L.vintro + '</p><p class="small">' + L.vkids + '</p>' + vsettings() +
      '<h2>' + L.vsets + '</h2><ul class="list">' + S('sig', '-') + S('cl', '-') + '</ul>' +
      '<h2>' + L.vth + '</h2><ul class="list two">' + M.themes.map(function (t) { return S('th', t.id); }).join('') + '</ul>' +
      '<h2>' + L.vse + '</h2><ul class="list two">' + M.seances.map(function (s, i) { return S('se', i); }).join('') + '</ul>' +
      '<p class="small" style="margin-top:12px">' + L.vgame + '</p><p class="small" id="veng"></p>' + vfoot();
    vbind(); vcheck();
  }
  function vprac(kind, id, i) {
    var set = vset(kind, id); if (!set || !set.items.length) return voix();
    document.documentElement.style.setProperty('--a', '#1d4ed8');
    i = Math.min(set.items.length - 1, Math.max(0, +i || 0));
    var s = set.items[i], base = 'voix/' + kind + '/' + id + '/', cls = function (x) { var d = VX.done[vid(x)]; return d === 2 ? 'ok' : d === 1 ? 'try' : ''; };
    app.innerHTML = top('Voice check · ' + L.vof.replace('{}', i + 1).replace('{}', set.items.length), set.t, [set.back, set.bl]) +
      '<div class="vcard"><b lang="en">' + esc(s.en) + '</b>' + (s.pr ? '<i>[' + esc(s.pr) + ']</i>' : '') + (s.fr ? '<span>' + esc(s.fr) + '</span>' : '') + '</div>' +
      '<div class="vbtns"><button class="btn" id="vm">' + SPK + '<span>' + L.vmodel + ' · ' + L.acc[VX.acc] + '</span></button><button class="btn acc" id="vs"><span class="mic" aria-hidden="true"></span><span>' + L.vsay + '</span></button></div>' +
      '<p class="small" id="veng"></p><div id="vres" aria-live="polite"></div>' +
      '<div class="pnav vnav"><a class="prev" href="' + H(base + Math.max(0, i - 1)) + '" aria-label="' + L.prev + '">‹</a>' + (i < set.items.length - 1 ? '<a class="next" href="' + H(base + (i + 1)) + '">' + L.vnext + '</a>' : '<a class="next" href="' + set.back + '">' + L.finish + '</a>') + '</div>' +
      '<div class="btns"><button class="btn" id="vself">' + L.vself + '</button></div>' + vsettings() +
      '<h2 id="vpg">' + esc(set.t) + ' · ' + vprog(set) + '</h2><ol class="vlist">' + set.items.map(function (x, n) { return '<li class="' + cls(x) + (n === i ? ' cur' : '') + '"><a href="' + H(base + n) + '"><b lang="en">' + esc(x.en) + '</b></a></li>'; }).join('') + '</ol>' + vfoot();
    vbind(); vprobe(); vcheck();
    var res = document.getElementById('vres'); vcur = { s: s, set: set };
    document.getElementById('vm').addEventListener('click', function () { vplay(s); });
    document.getElementById('vs').addEventListener('click', function () { vstart(s, res); });
    document.getElementById('vself').addEventListener('click', function () { vselfrec(s, res); });
  }
  function vmark(s, v) {                    /* v : 2 compris, 1 essayé */
    var id = vid(s); if (v === 2 || VX.done[id] !== 2) VX.done[id] = v; vsave();
    var li = app.querySelector('.vlist li.cur'); if (li) { li.classList.remove('ok', 'try'); li.classList.add(VX.done[id] === 2 ? 'ok' : 'try'); }
    var pg = document.getElementById('vpg'); if (pg && vcur) pg.textContent = vcur.set.t + ' · ' + vprog(vcur.set);
  }
  function vconsent(s, res) {
    var draw = function () {
      var state = vloc === 'available' ? L.vcloc : vloc === 'downloadable' ? L.vcdl : vloc === 'downloading' ? L.vinsting : L.vcnet;
      res.innerHTML = '<div class="vmsg"><b>' + L.vch + '</b><p>' + L.vc1 + '</p><p>' + state + '</p><p>' + L.vkids + '</p><div class="btns">' + (vloc === 'downloadable' ? '<button class="btn" id="vin">' + L.vinst + '</button>' : '') + '<button class="btn pri" id="vy">' + L.vagree + '</button><button class="btn" id="vn">' + L.vrefuse + '</button></div></div>';
      document.getElementById('vy').addEventListener('click', function () { VX.ok = true; vsave(); vbrowser(s, res); });
      document.getElementById('vn').addEventListener('click', function () { VX.ok = false; vsave(); vselfrec(s, res); });
      var bi = document.getElementById('vin'); if (bi) bi.addEventListener('click', function () {
        vloc = 'downloading'; draw();
        try { SRC.install({ langs: [ACCS[VX.acc]], processLocally: true }).then(function (ok) { vloc = ok ? 'available' : 'unavailable'; draw(); }, function () { vloc = 'unavailable'; draw(); }); } catch (e) { vloc = 'unavailable'; draw(); }
      });
    };
    draw(); vprobe(function () { if (VX.ok !== true && document.getElementById('vy')) draw(); });
  }
  /* ---------- Voice check par le service de langomove.fr : le moteur mis au point en novembre 2026 (phonèmes, accent choisi, lettres) ---------- */
  var SACC = { gb: 'rp', us: 'general_american', 'in': 'indian' }, RACC = { rp: 'gb', general_american: 'us', indian: 'in' }, vsrv = 'unknown';     /* 'ok' ; 'down' : le service ne répond pas depuis cette page */
  function vsrvOk() { return !!(window.VCS && VCS.supported()) && vsrv !== 'down'; }
  function vlive(res) { return !!(res && document.body.contains(res)); }
  function vengine() {                      /* la ligne qui dit, avant de parler, qui va écouter */
    var el = document.getElementById('veng'); if (!el) return;
    el.textContent = vsrvOk() ? (vsrv === 'ok' ? L.veng1 : L.veng0) : (SRC ? L.veng2 : L.veng3);
  }
  function vcheck() {                       /* une lecture, sans son : la page a-t-elle le droit d'appeler le service ? */
    vengine();
    if (!(window.VCS && VCS.supported()) || vsrv !== 'unknown' || vcheck.busy) return;
    vcheck.busy = true;
    VCS.probe().then(function (ok) { vcheck.busy = false; if (vsrv === 'unknown') vsrv = ok ? 'ok' : 'down'; vengine(); });
  }
  function vstart(s, res) {
    vstopAll(); player.pause();
    if (vsrvOk()) return vsrvStart(s, res);
    vbrowser(s, res);
  }
  function vsrvStart(s, res) {
    if (VX.oks !== true) {
      res.innerHTML = '<div class="vmsg"><b>' + L.vch + '</b><p>' + L.vs1 + '</p><p>' + L.vkids + '</p><div class="btns"><button class="btn pri" id="vy">' + L.vsy + '</button><button class="btn" id="vn">' + L.vrefuse + '</button></div></div>';
      document.getElementById('vy').addEventListener('click', function () { VX.oks = true; vsave(); vsrvStart(s, res); });
      document.getElementById('vn').addEventListener('click', function () { VX.oks = false; vsave(); vselfrec(s, res); });
      return;
    }
    res.innerHTML = '<div class="vmsg live"><span class="pulse" aria-hidden="true"></span><span>' + L.vlisten + '</span><span class="vmeter" aria-hidden="true"><i id="vmt"></i></span><button class="lnk" id="vx">' + L.vstop + '</button></div><div class="vring" aria-hidden="true"><i id="vrg"></i></div>';
    var mt = document.getElementById('vmt'), rg = document.getElementById('vrg');
    document.getElementById('vx').addEventListener('click', function () { VCS.stop(); });
    VCS.record(s.en, { onLevel: function (rms, prog) { if (mt) mt.style.width = Math.min(100, Math.round(rms * 700)) + '%'; if (rg) rg.style.width = Math.round(prog * 100) + '%'; } }).then(function (r) {
      if (!vlive(res)) return null;
      res.innerHTML = '<div class="vmsg live"><span class="pulse" aria-hidden="true"></span><span>' + L.vana + '</span></div>';
      return VCS.score(r.blob, s.en, SACC[VX.acc] || 'rp', LANG).then(function (p) { vsrv = 'ok'; vengine(); if (vlive(res)) vsrvResult(s, p, res); });
    }).catch(function (e) { if (vlive(res)) vsrvError(s, e || {}, res); });
  }
  function vsrvError(s, e, res) {
    if (e.code === 'aborted') { res.innerHTML = ''; return; }
    var again = '<button class="btn" id="vag">↻ ' + L.vretry + '</button>', msg;
    if (e.code === 'network' || (e.code === 'http' && (e.status === 403 || e.status >= 500))) {
      vsrv = 'down'; vengine();
      res.innerHTML = '<div class="vmsg no"><b>' + L.vdown + '</b><p>' + L.vdown2 + '</p><div class="btns">' + again + (SRC ? '<button class="btn" id="vbr">' + L.vusebr + '</button>' : '') + '<button class="btn" id="vsf">' + L.vself + '</button></div></div>';
      document.getElementById('vag').addEventListener('click', function () { vsrv = 'unknown'; vstart(s, res); });
      var b = document.getElementById('vbr'); if (b) b.addEventListener('click', function () { vbrowser(s, res); });
      document.getElementById('vsf').addEventListener('click', function () { vselfrec(s, res); });
      return;
    }
    if (e.code === 'http') msg = e.status === 422 ? L.verr['no-speech'] : e.status === 429 ? L.v429 : /too long/i.test(e.message || '') ? L.vlong : L.vsrvx;
    else if (e.code === 'silent' || e.code === 'noaudio') msg = L.vsil;
    else msg = L.vmic[e.code] || L.vmic.denied;
    res.innerHTML = '<div class="vmsg no"><b>' + msg + '</b><div class="btns">' + again + '</div></div>';
    document.getElementById('vag').addEventListener('click', function () { vstart(s, res); });
  }
  function vsyl(text, diff, same, kind) {   /* une écriture en syllabes ; celles qui diffèrent de la référence sont marquées */
    return String(text || '–').split('-').map(function (sy, i) {
      var d = !same && diff && diff.length ? (i < diff.length ? diff[i] : true) : false;
      return '<span class="sy' + (d ? ' sd sd' + (kind === 'wrong' ? 'w' : 'n') : '') + '">' + esc(sy) + '</span>';
    }).join('-');
  }
  function vline(label, p, key, marks, tail) {
    var ws = p.words || [];
    return '<p class="vfr"><span class="lb">' + label + ' : </span>[' + ws.map(function (w, i) { return '<span' + (i === p.decisive_word && ws.length > 1 ? ' class="dec"' : '') + '>' + vsyl(w[key], marks ? w.letters_diff : null, w.letters_same, w.fr_kind) + '</span>'; }).join(' ') + ']' + (tail || '') + '</p>';
  }
  function vletters(p) {
    var ws = p.words || [], fr = p.letters_lang === 'fr', acc = L.acc[RACC[p.accent] || VX.acc];
    if (!ws.length || !ws.some(function (w) { return w.letters_reference; })) return p.transcript ? '<p class="small">' + L.vdasr + '« <span lang="en">' + esc(p.transcript) + '</span> »</p>' : '';
    if (p.letters_same) return vline(L.vlh1, p, 'letters_heard', false, ' <span class="vsame">' + L.vsame + '</span>');
    var h = vline(fr ? L.vlh : L.vlhi, p, 'letters_heard', true) + vline((fr ? L.vlr : L.vlri).replace('{}', acc), p, 'letters_reference', true);
    if (ws.some(function (w) { return !w.letters_same && w.letters_heard && w.letters_heard === w.letters_reference; })) h += '<p class="small">' + L.vunw + '</p>';
    return h;
  }
  function vbonus(p) {                      /* compris : ce qui rapprocherait de l'accent choisi */
    var b = p.bonus; if (!b) return '';
    if (b.kind === 'perfect') return '<p class="vperf">' + L.vperf + '</p>';
    var h = '<div class="vbon">', ref = String(b.letters_reference || b.fr_reference || '');
    if (b.kind !== 'r') h += '<p>' + L.vbon.replace('{}', L.adj[RACC[p.accent] || VX.acc] || '') + '</p>' + (ref ? '<p class="vfr">[' + ref.split('-').map(function (sy, i) { return '<span class="sy' + (i === b.syllable ? ' sd sd' + (b['class'] === 1 ? 'n' : 'g') : '') + '">' + esc(sy) + '</span>'; }).join('-') + ']</p>' : '');
    if (b.tip_fr) h += '<p>' + esc(b.tip_fr) + '</p>';
    if (b.audio_url) h += '<button class="lnk" id="vbl" data-u="' + esc(/^https?:/.test(b.audio_url) ? b.audio_url : 'https://langomove.fr' + b.audio_url) + '">▶ ' + L.vbl.replace('{}', L.acc[RACC[p.accent] || VX.acc]) + '</button>';
    return h + '</div>';
  }
  function vdetails(p) {
    var KM = { ok: '✓', near: '~', wrong: '✗', missing: '✗', extra: '✗' }, SM = { ok: '✓', 'so-so': '~', ko: '✗' }, ca = RACC[p.closest_accent];
    var h = '<div class="vdet"><p class="small">' + L.vdleg + '</p>';
    (p.words || []).forEach(function (w) {
      h += '<div class="vw"><b lang="en">' + esc(w.word || '') + '</b> <span class="small">' + (SM[w.status] || '') + '</span><div class="vph">' + (w.phonemes || []).map(function (f) {
        return '<span class="k-' + esc(f.kind || 'ok') + '"><b>' + esc(f.target || '–') + '</b><i>' + esc(f.heard || '–') + '</i><em>' + (KM[f.kind] || '') + '</em></span>';
      }).join('') + '</div>';
      (w.phonemes || []).filter(function (f) { return f.kind !== 'ok' && (f.geste || f.tip_fr); }).forEach(function (f) {
        h += '<p class="small"><b>' + esc((f.target || '–') + ' → ' + (f.heard || '–')) + '</b> ' + esc([f.geste, f.tip_fr].filter(Boolean).join(' ')) + '</p>';
      });
      h += '</div>';
    });
    return h + '<p class="small">' + L.vdacc.replace('{}', L.acc[RACC[p.accent] || VX.acc]).replace('{}', ca ? L.acc[ca] : '–') + (p.transcript ? '<br>' + L.vdasr + '« <span lang="en">' + esc(p.transcript) + '</span> »' : '') + '<br>' + L.veng1 + '</p></div>';
  }
  function vsrvResult(s, p, res) {
    var again = '<button class="btn" id="vag">↻ ' + L.vretry + '</button>', force = '<button class="lnk" id="vf">' + L.vforce + '</button>';
    var bind = function () {
      document.getElementById('vag').addEventListener('click', function () { vstart(s, res); });
      var f = document.getElementById('vf'); if (f) f.addEventListener('click', function () { vmark(s, 2); f.textContent = L.vyes + ' ✓'; f.disabled = true; });
      var bl = document.getElementById('vbl'); if (bl) bl.addEventListener('click', function () { try { player.onerror = null; player.src = bl.getAttribute('data-u'); player.play().catch(function () {}); } catch (e) {} });
    };
    if (p.verdict === 'audio') {            /* l'enregistrement ne peut pas être jugé : pas de verdict, une raison et un conseil */
      var q = p.audio_quality || {};
      res.innerHTML = '<div class="vmsg mid"><b>🎤 ' + L.vaudt + '</b><p>' + (L.vaud[q.reason] || L.vaud.unclear) + (q.reason === 'cut_start' ? '' : ' ' + L.vauda) + '</p><div class="btns">' + again + '</div></div>';
      bind(); return;
    }
    if (!p.verdict) {                       /* le service n'a pas pu juger les sons : ce que la machine a reconnu, sans verdict */
      res.innerHTML = '<div class="vmsg"><b>' + L.vnov + '</b>' + (p.transcript ? '<p>' + L.vdasr + '« <span lang="en">' + esc(p.transcript) + '</span> »</p>' : '') + '<div class="btns">' + again + '</div>' + force + '</div>';
      vmark(s, 1); bind(); return;
    }
    var V = p.verdict === 'ok' ? ['ok', '✓', L.vvok] : p.verdict === 'so-so' ? ['mid', '~', L.vvso] : ['no', '✗', L.vvko];
    res.innerHTML = '<div class="vmsg ' + V[0] + '" data-verdict="' + esc(p.verdict) + '"><b>' + V[1] + ' ' + V[2] + (typeof p.score_100 === 'number' ? ' <span class="vsc">' + p.score_100 + '/100</span>' : '') + '</b>' +
      (p.tip_fr ? '<p class="vtip">' + esc(p.tip_fr) + '</p>' : '') + vbonus(p) + vletters(p) + (VX.det ? vdetails(p) : '') +
      '<div class="btns">' + again + '</div>' + (p.verdict !== 'ok' ? force : '') + '<p class="small">' + L.vpriv + '</p></div>';
    vmark(s, p.verdict === 'ok' ? 2 : 1); bind();
  }

  /* ---------- repli : la reconnaissance vocale du navigateur (des mots, pas des sons) ---------- */
  function vbrowser(s, res) {
    vstopAll(); player.pause();
    if (!SRC) { res.innerHTML = '<div class="vmsg"><p>' + L.vnosr + '</p></div>'; return; }
    if (VX.ok !== true) return vconsent(s, res);
    var r, done = false, fin = function (err, alts) { if (done) return; done = true; vrec = null; if (err) verror(err, res); else vresult(s, alts, res); };
    try { r = new SRC(); } catch (e) { return verror('x', res); }
    r.lang = ACCS[VX.acc]; r.interimResults = false; r.continuous = false; try { r.maxAlternatives = 5; } catch (e) {}
    if (vloc === 'available') { try { r.processLocally = true; } catch (e) {} }
    r.onresult = function (ev) { var x = ev.results[ev.results.length - 1], alts = [], n; for (n = 0; n < x.length; n++) alts.push({ t: x[n].transcript, c: x[n].confidence }); fin(null, alts); };
    r.onerror = function (ev) { fin(ev.error || 'x'); };
    r.onend = function () { fin('no-speech'); };
    res.innerHTML = '<div class="vmsg live"><span class="pulse" aria-hidden="true"></span><span>' + L.vlisten + '</span><button class="lnk" id="vx">' + L.vstop + '</button></div>';
    document.getElementById('vx').addEventListener('click', function () { try { r.stop(); } catch (e) {} });
    try { r.start(); vrec = r; } catch (e) { fin('x'); }
  }
  function verror(err, res) {
    if (err === 'aborted') { res.innerHTML = ''; return; }
    res.innerHTML = '<div class="vmsg no"><b>' + (L.verr[err] || L.verr.x) + '</b><p class="small">' + L.vselfhint + '</p></div>';
  }
  function vresult(s, alts, res) {
    var j = vjudge(s, alts), pct = Math.round(j.sc * 100), cls = j.sc >= 1 ? 'ok' : j.sc >= 0.5 ? 'mid' : 'no';
    var head = j.sc >= 1 ? '<b>' + L.vok + '</b><p>' + L.vokt + '</p>' : j.sc >= 0.5 ? '<b>' + L.valmost.replace('{}', j.miss.length > 1 ? L.vwordn.replace('{}', j.miss.length) : L.vword1) + '</b>' : '<b>' + L.vnot + '</b><p>' + L.vnott + '</p>';
    var tip = j.sc < 1 && j.miss.length ? '<p class="vtip">' + L.vtip + j.miss.map(function (m) { return '<span><b lang="en">' + esc(m.w) + '</b>' + (m.pr ? ' <i>[' + esc(m.pr) + ']</i>' : '') + '</span>'; }).join(' · ') + '</p>' : '';
    var heard = '<p class="small">' + L.vheard + (j.heard ? '« <span lang="en">' + esc(j.heard) + '</span> »' : L.vnothing) + '</p>';
    var det = VX.det ? '<p class="small">' + L.vlang + ACCS[VX.acc] + ' · ' + L.veng + (vloc === 'available' ? L.vlocal : L.vcloud) + (typeof j.conf === 'number' && j.conf > 0 ? ' · ' + L.vconf + Math.round(j.conf * 100) + ' %' : '') + (alts.length > 1 ? '<br>' + L.valts + alts.slice(0, 5).map(function (a) { return '« ' + esc(a.t) + ' »'; }).join(', ') : '') + '</p>' : '';
    res.innerHTML = '<div class="vmsg ' + cls + '"><div class="vbar" role="img" aria-label="' + pct + ' %"><span style="width:' + Math.max(4, pct) + '%"></span></div>' + head + tip + (j.sc < 1 || VX.det ? heard : '') + det + (j.sc < 1 ? '<button class="lnk" id="vf">' + L.vforce + '</button>' : '') + '</div>';
    vmark(s, j.sc >= 1 ? 2 : 1);
    var f = document.getElementById('vf'); if (f) f.addEventListener('click', function () { vmark(s, 2); f.textContent = L.vyes + ' ✓'; f.disabled = true; });
  }
  function vselfrec(s, res) {               /* « Je m'écoute » : enregistrement gardé en mémoire le temps de la page, jamais envoyé ni stocké */
    vstopAll(); player.pause();
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder)) return vselfask(s, res, '');
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var chunks = [], mr, timer;
      try { mr = new MediaRecorder(stream); } catch (e) { stream.getTracks().forEach(function (t) { t.stop(); }); return vselfask(s, res, ''); }
      vmr = mr;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = function () { clearTimeout(timer); stream.getTracks().forEach(function (t) { t.stop(); }); vmr = null; if (vurl) URL.revokeObjectURL(vurl); vurl = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); vselfask(s, res, vurl); };
      res.innerHTML = '<div class="vmsg live"><span class="pulse" aria-hidden="true"></span><span>' + L.vrec + '</span><button class="lnk" id="vx">' + L.vstop + '</button></div>';
      document.getElementById('vx').addEventListener('click', function () { if (mr.state !== 'inactive') mr.stop(); });
      mr.start(); timer = setTimeout(function () { if (mr.state !== 'inactive') mr.stop(); }, 8000);
    }, function () { res.innerHTML = '<div class="vmsg no"><b>' + L.verr['not-allowed'] + '</b></div>'; });
  }
  function vselfask(s, res, url) {
    res.innerHTML = '<div class="vmsg">' + (url ? '<div class="vbtns"><button class="btn" id="vm2">' + SPK + '<span>' + L.vmodel + '</span></button><button class="btn" id="vme">' + SPK + '<span>' + L.vme + '</span></button></div>' : '<p>' + L.vnomic + '</p>') +
      (s.pr ? '<p class="vtip">' + L.vwhole + '<i>[' + esc(s.pr) + ']</i></p>' : '') + '<b>' + L.vselfq + '</b><div class="vbtns"><button class="btn pri" id="vyes">' + L.vyes + '</button><button class="btn" id="vno">' + L.vno + '</button></div></div>';
    document.getElementById('vyes').addEventListener('click', function () { vmark(s, 2); res.innerHTML = '<div class="vmsg ok"><b>' + L.vyes + ' ✓</b></div>'; });
    document.getElementById('vno').addEventListener('click', function () { vmark(s, 1); res.innerHTML = ''; });
    if (url) { document.getElementById('vm2').addEventListener('click', function () { vplay(s); }); document.getElementById('vme').addEventListener('click', function () { player.onerror = null; player.src = url; player.play().catch(function () {}); }); }
  }

  /* ---------- relevés par élève et livret scolaire (LSU). Prénoms et relevés : sur l'appareil seulement. ---------- */
  var RV = { c: '' }, LV = { from: '', to: '' };
  function nivC() { return DB.niv || 'cp'; }
  function itemLabel(c) { var it = M.items[c]; if (!it) return ''; return nivC() === 'gs' && it.gs && it.gs !== '—' ? it.gs : it.cp; }
  function evhead(h1, back) { document.documentElement.style.setProperty('--a', '#5b21b6'); return top(L.kev, h1, back); }
  function eleves() {
    var chip = function (v, l) { return '<button class="chip" data-niv="' + v + '" aria-pressed="' + (nivC() === v) + '">' + l + '</button>'; };
    app.innerHTML = evhead(L.hel, [H('livret'), L.backel]) + '<p class="small">' + L.elpriv + '</p>' +
      '<div class="who">' + L.niv + '</div><div class="chips">' + chip('gs', 'GS') + chip('cp', 'CP') + '</div>' +
      '<div class="search"><label for="eln">' + L.eladd + '</label><div class="addrow"><input id="eln" type="text" autocomplete="off" autocapitalize="words" placeholder="' + esc(L.elph) + '"><button class="btn pri" id="eladd">' + L.add + '</button></div></div>' +
      (DB.eleves.length ? '<ul class="list">' + DB.eleves.map(function (e) { var n = DB.rel.filter(function (r) { return r.e === e.id; }).length; return '<li class="sl"><label><span class="tx"><b>' + esc(e.n) + '</b><span>' + n + (n > 1 ? L.nobsN : L.nobs) + '</span></span></label><button class="lnk" data-del="' + e.id + '">' + L.remove + '</button></li>'; }).join('') + '</ul>' : '<p class="empty">' + L.noel + '</p>') +
      (DB.eleves.length ? '<div class="btns"><a class="btn acc" href="' + H('releve') + '">' + L.gorel + '</a><a class="btn" href="' + H('livret') + '">' + L.golv + '</a><button class="btn danger" id="elera">' + L.eraseel + '</button></div>' : '');
    var add = function () {
      document.getElementById('eln').value.split(/[,;\n]+/).forEach(function (n, k) { n = n.trim().slice(0, 24); if (n && DB.eleves.length < 40) DB.eleves.push({ id: 'e' + Date.now().toString(36) + k + Math.floor(Math.random() * 1296).toString(36), n: n }); });
      save(); keepScroll = true; route();
    };
    document.getElementById('eladd').addEventListener('click', add);
    document.getElementById('eln').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') add(); });
    app.querySelectorAll('[data-niv]').forEach(function (b) { b.addEventListener('click', function () { DB.niv = b.getAttribute('data-niv'); save(); keepScroll = true; route(); }); });
    app.querySelectorAll('[data-del]').forEach(function (b) { twoStep(b, L.remove2, function () { var id = b.getAttribute('data-del'); DB.eleves = DB.eleves.filter(function (e) { return e.id !== id; }); DB.rel = DB.rel.filter(function (r) { return r.e !== id; }); save(); keepScroll = true; route(); }); });
    twoStep(document.getElementById('elera'), L.eraseel2, function () { DB.eleves = []; DB.rel = []; save(); route(); });
  }
  function releve(sid) {
    var s = sid ? rec(sid) : null, d = s ? s.d : today(), all = Object.keys(M.items), want = [], gs = nivC() === 'gs';
    if (s) s.jeux.forEach(function (j) { G[j.k].items.forEach(function (c) { want.push(c); }); });
    var codes = all.filter(function (c) { return (!s || want.indexOf(c) >= 0) && !(gs && (c === 'E4' || c === 'E6')); });
    var back = s ? [H('note/' + s.id), L.backcar] : [H('livret'), L.backel];
    if (!DB.eleves.length || !codes.length) { app.innerHTML = evhead(L.hrel, back) + '<p class="empty">' + L.lvempty + '</p><div class="btns"><a class="btn acc" href="' + H('eleves') + '">' + L.goel + '</a></div>'; return; }
    if (codes.indexOf(RV.c) < 0) RV.c = codes[0];
    var find = function (e) { return DB.rel.filter(function (r) { return r.e === e && r.c === RV.c && r.d === d && (r.s || '') === (s ? s.id : ''); })[0]; };
    app.innerHTML = evhead(L.hrel, back) + '<p class="small">' + L.relfor + esc(fdate(d)) + (s ? ' · ' + esc(M.thn[s.theme]) : '') + '. ' + L.relhow + '</p>' +
      '<div class="who">' + L.relitem + '</div><div class="chips">' + codes.map(function (c) { return '<button class="chip" data-c="' + c + '" aria-pressed="' + (c === RV.c) + '">' + c + '</button>'; }).join('') + '</div>' +
      '<div class="card" style="margin-top:10px"><b>' + RV.c + '</b>' + esc(itemLabel(RV.c)) + '</div>' +
      DB.eleves.map(function (e) { var r = find(e.id); return '<div class="orow"><span><b>' + esc(e.n) + '</b></span><div class="seg s4">' + [1, 2, 3, 4].map(function (n) { return '<button data-r="' + e.id + ':' + n + '" aria-pressed="' + (!!r && r.n === n) + '">' + esc(M.lsu.obs[n]) + '</button>'; }).join('') + '</div></div>'; }).join('') +
      '<div class="btns"><a class="btn acc" href="' + H('livret') + '">' + L.golv + '</a><a class="btn" href="' + back[0] + '">' + L.reldone + '</a></div>';
    app.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { RV.c = b.getAttribute('data-c'); keepScroll = true; route(); }); });
    app.querySelectorAll('[data-r]').forEach(function (b) { b.addEventListener('click', function () {
      var p = b.getAttribute('data-r').split(':'), r = find(p[0]);
      if (r && r.n === +p[1]) DB.rel = DB.rel.filter(function (x) { return x !== r; }); else if (r) r.n = +p[1]; else DB.rel.push({ d: d, e: p[0], c: RV.c, n: +p[1], s: s ? s.id : '' });
      save(); keepScroll = true; route();
    }); });
  }
  function inPer(d) { return (!LV.from || d >= LV.from) && (!LV.to || d <= LV.to); }
  function modeLevel(obs) {                 /* le niveau le plus souvent relevé ; à égalité, le plus récent */
    var cnt = [0, 0, 0, 0, 0], last = ['', '', '', '', ''], best = 0, n;
    obs.forEach(function (o) { cnt[o.n]++; if (o.d >= last[o.n]) last[o.n] = o.d; });
    for (n = 1; n <= 4; n++) if (cnt[n] && (cnt[n] > cnt[best] || (cnt[n] === cnt[best] && last[n] >= last[best]))) best = n;
    return best;
  }
  function sentence(t) { t = String(t); return t.charAt(0).toUpperCase() + t.slice(1) + '.'; }
  function copyBtn(text) { return '<button class="lnk cp" data-copy="' + esc(text) + '">' + L.copy + '</button>'; }
  function livret() {
    var gs = nivC() === 'gs', els = DB.eleves, rel = DB.rel.filter(function (r) { return inPer(r.d); }), head = evhead(L.hlv, [H('carnet'), L.backcar]);
    if (!els.length) { app.innerHTML = head + '<p>' + L.evnone + '</p><p class="small">' + L.elpriv + '</p><div class="btns"><a class="btn acc" href="' + H('eleves') + '">' + L.goel + '</a></div><p class="small">' + L.lvnote + '</p>'; return; }
    var tools = '<div class="btns two"><a class="btn" href="' + H('eleves') + '">' + L.goel + ' (' + els.length + ')</a><a class="btn acc" href="' + H('releve') + '">' + L.gorel + '</a></div>';
    var per = '<div class="who">' + L.period + '</div><div class="per"><label>' + L.from + ' <input type="date" id="pf" value="' + esc(LV.from) + '"></label><label>' + L.to + ' <input type="date" id="pt" value="' + esc(LV.to) + '"></label></div>';
    var ss = DB.seances.filter(function (s) { return s.fait && inPer(s.d); }), ths = [], ks = [], work = '';
    ss.forEach(function (s) { if (s.theme !== 'revision' && ths.indexOf(s.theme) < 0) ths.push(s.theme); s.jeux.forEach(function (j) { if (ks.indexOf(j.k) < 0) ks.push(j.k); }); });
    if (!gs) {
      var thl = ths.map(function (t) { return M.thn[t].toLowerCase(); }).join(', ');
      var blocks = M.lsu.lignes.filter(function (l) { return l.lsu; }).map(function (l) { return { h: l.lsu, t: l.trav + (thl && l.c !== 'EOI' ? ' ' + L.themesw + thl + '.' : '') }; });
      var cult = ks.filter(function (k) { return M.lsu.culture.jeux.indexOf(k) >= 0; }).map(function (k) { return shortT(G[k]); });
      if (cult.length) blocks.push({ h: M.lsu.culture.lsu, t: M.lsu.culture.trav + ' : ' + cult.join(', ') + '.' });
      work = '<h2>' + L.worked + '</h2>' + (ss.length ? blocks.map(function (b) { return '<div class="card"><b>« ' + esc(b.h) + ' »</b><span class="ct">' + esc(b.t) + '</span>' + copyBtn(b.t) + '</div>'; }).join('') + '<p class="small">' + L.gamesw + esc(ks.map(function (k) { return shortT(G[k]); }).join(', ')) + '</p>' : '<p class="small">' + L.noworked + '</p>');
    }
    var rows = els.map(function (e) {
      var mine = rel.filter(function (r) { return r.e === e.id; }), body;
      if (gs) {
        var ok = [], help = [];
        Object.keys(M.lsu.gs).forEach(function (c) { var lv = modeLevel(mine.filter(function (r) { return r.c === c; })); if (lv >= 3) ok.push(M.lsu.gs[c]); else if (lv === 2) help.push(M.lsu.gs[c]); });
        var txt = ok.map(sentence).join(' ') + (help.length ? (ok.length ? ' ' : '') + L.gshelp + help.join(' ; ') + '.' : '');
        body = txt ? '<span class="ct">' + esc(txt) + '</span>' + copyBtn(txt) : '<span class="small">' + L.gsnone + '</span>';
      } else {
        var parts = [], pos = M.lsu.lignes.map(function (l) {
          var o = mine.filter(function (r) { return l.items.indexOf(r.c) >= 0; }), lv = modeLevel(o); if (lv) parts.push(sentence(M.lsu.phr[l.c][lv]));
          return '<tr><th>' + esc(l.lsu || l.nom) + '</th><td class="l' + lv + '">' + (lv ? esc(M.lsu.niv[lv]) : L.notobs) + '</td><td>' + (o.length ? o.length + L.obsn : '') + '</td></tr>';
        }).join(''), txt2 = parts.join(' ');
        body = '<table class="lvt">' + pos + '</table>' + (txt2 ? '<div class="who">' + L.acq + '</div><span class="ct">' + esc(txt2) + '</span>' + copyBtn(txt2) : '');
      }
      return '<div class="card el"><h3>' + esc(e.n) + ' <span class="small">' + mine.length + (mine.length > 1 ? L.nobsN : L.nobs) + '</span></h3>' + body + '</div>';
    }).join('');
    app.innerHTML = head + tools + per + (gs ? '<h2>' + L.gsh + '</h2><p class="small">' + L.gsp + '</p>' : work + '<h2>' + L.perel + ' · ' + L.pos + '</h2>') + rows +
      '<div class="btns"><button class="btn" id="lvp">' + L.print + '</button><button class="btn" id="lvc">' + L.csv + '</button></div><p class="small">' + L.lvnote + (gs ? '' : ' ' + L.apqnote) + '</p>';
    ['pf', 'pt'].forEach(function (id, k) { document.getElementById(id).addEventListener('change', function (ev) { LV[k ? 'to' : 'from'] = ev.target.value; keepScroll = true; route(); }); });
    app.querySelectorAll('[data-copy]').forEach(function (b) { b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy'), ok = function () { b.textContent = L.copied; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () {});
      else { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) {} ta.remove(); }
    }); });
    document.getElementById('lvp').addEventListener('click', function () { window.print(); });
    document.getElementById('lvc').addEventListener('click', function () {
      var codes = Object.keys(M.items), q = function (x) { return '"' + String(x).replace(/"/g, '""') + '"'; };
      var lines = [[L.csvh].concat(M.lsu.lignes.map(function (l) { return l.lsu || l.nom; }), codes).map(q).join(';')];
      els.forEach(function (e) {
        var mine = rel.filter(function (r) { return r.e === e.id; });
        lines.push([e.n].concat(M.lsu.lignes.map(function (l) { var lv = modeLevel(mine.filter(function (r) { return l.items.indexOf(r.c) >= 0; })); return lv ? M.lsu.niv[lv] : ''; }), codes.map(function (c) { return modeLevel(mine.filter(function (r) { return r.c === c; })) || ''; })).map(q).join(';'));
      });
      download('﻿' + lines.join('\r\n'), 'releves-anglais-en-mouvement_' + today() + '.csv', 'text/csv');
    });
  }

  /* ---------- confidentialité et données ---------- */
  function donnees() {
    var nd = 0; Object.keys(VX.done).forEach(function (k) { if (VX.done[k] === 2) nd++; });
    if (!INT) {
      app.innerHTML = top('', L.hdata, [H(), L.back24]) + '<p>' + L.d1 + '</p><p>' + L.dno + '</p><h2>' + L.dwhat + '</h2><ul class="plain"><li>' + L.dvx.replace('{}', nd) + '</li><li>' + L.dsnd + '</li></ul>' +
        '<h2>' + L.dvoice + '</h2><p>' + L.dvoice2 + '</p><h2>' + L.dext + '</h2><p>' + L.dext2 + '</p><p class="small">' + L.dhost + '</p>' +
        '<div class="btns"><button class="btn danger" id="dera">' + L.derase + '</button></div><p class="status" id="dst"></p><p class="small">' + (M.legal && M.legal.complet ? '<a href="' + H('mentions') + '">' + L.ml + '</a> · ' : '') + L.synth + ' ' + L.ver + esc(M.version) + '.</p>';
      twoStep(document.getElementById('dera'), L.derasep, function () {
        VX = { ok: null, oks: null, acc: 'gb', det: false, done: {} }; vsave(); try { localStorage.removeItem('aem-a2hs'); } catch (e) {}
        try { if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { if (k.indexOf('manuel-') === 0) caches.delete(k); }); }); } catch (e) {}
        route(); var st3 = document.getElementById('dst'); if (st3) st3.textContent = L.derased;
      });
      return;
    }
    app.innerHTML = top('', L.hdata, [H(), L.back24]) + '<p>' + L.d1 + '</p><h2>' + L.dwhat + '</h2><ul class="plain"><li>' + L.dcar.replace('{}', DB.seances.length) + '</li><li>' + L.dele.replace('{}', DB.eleves.length).replace('{}', DB.rel.length) + '</li><li>' + L.dvx.replace('{}', nd) + '</li><li>' + L.dsnd + '</li></ul>' +
      '<h2>' + L.dvoice + '</h2><p>' + L.dvoice2 + '</p><h2>' + L.dkids + '</h2><p>' + L.dkids2 + '</p><h2>' + L.dext + '</h2><p>' + L.dext2 + '</p><p class="small">' + L.dhost + '</p>' +
      '<div class="btns"><button class="btn" id="exp2">' + L.exp + '</button><button class="btn danger" id="dera">' + L.derase + '</button></div><p class="status" id="dst"></p><p class="small">' + L.synth + ' ' + L.ver + esc(M.version) + '.</p>';
    document.getElementById('exp2').addEventListener('click', function () { download(JSON.stringify(DB, null, 1), 'carnet-anglais-en-mouvement_' + today() + '.json', 'application/json'); });
    twoStep(document.getElementById('dera'), L.derase2, function () {
      DB = { v: 1, classe: '', seances: [], eleves: [], rel: [], niv: '' }; save(); VX = { ok: null, oks: null, acc: 'gb', det: false, done: {} }; vsave();
      try { if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { if (k.indexOf('manuel-') === 0) caches.delete(k); }); }); } catch (e) {}
      route(); var st2 = document.getElementById('dst'); if (st2) st2.textContent = L.derased;
    });
  }

  function mentions() {                     /* mentions légales : seulement ce qui est établi ; la page n'est reliée que lorsqu'elle est complète */
    var m = M.legal || {};
    app.innerHTML = top('', L.ml, [H('donnees'), '‹ ' + L.data]) + (m.rows || []).map(function (r) { return '<h2>' + esc(r[0]) + '</h2><p>' + esc(r[1]) + '</p>'; }).join('') + (m.complet ? '' : '<p class="small">' + L.mlinc + '</p>');
  }

  /* ---------- routeur ---------- */
  function route() {
    var hq = location.hash.replace(/^#\/?/, '').split('?'), p = hq[0].split('/').map(decodeURIComponent);
    FLAGS = {}; (hq[1] || '').split('&').forEach(function (f) { if (f) FLAGS[f.split('=')[0]] = 1; });      /* ?video : la fiche s'ouvre sur sa vidéo (QR code du cahier) */
    vstopAll();
    var l = p[0] === 'en' ? 'en' : 'fr'; if (l === 'en') p.shift();
    if (p[0] === 'interne') {               /* #/interne : ouvre le carnet et les relevés sur cet appareil ; #/interne/off : les referme */
      try { if (p[1] === 'off') localStorage.removeItem(IKEY); else localStorage.setItem(IKEY, '1'); } catch (e) {}
      location.replace(location.pathname + location.search + '#/' + (l === 'en' ? 'en/' : '') + (p[1] === 'off' ? '' : 'carnet')); location.reload(); return;
    }
    if (!INT && ({ carnet: 1, plan: 1, note: 1, eleves: 1, releve: 1, livret: 1 }[p[0]] || (p[0] === 'go' && p[1] === 'c'))) p = [''];
    if (l !== LANG || !M) setLang(l);
    if (tick) { clearInterval(tick); tick = null; }
    if (p[0] !== 'go') { document.body.classList.remove('play'); unwake(); }
    document.documentElement.style.setProperty('--a', '#0f766e');
    var r = 0;
    if (p[0] === 'jeu') game(p[1], p[2]);
    else if (p[0] === 'themes') { r = 1; themes(); }
    else if (p[0] === 'theme') { r = 1; theme(p[1]); }
    else if (p[0] === 'classe') { r = 2; classe(); }
    else if (p[0] === 'seances') { r = 3; seances(); }
    else if (p[0] === 'seance') { r = 3; seance(+p[1]); }
    else if (p[0] === 'go') { r = p[1] === 'c' ? 4 : 3; go(p); }
    else if (p[0] === 'preparer') { r = INT ? 4 : 3; preparer(); }
    else if (p[0] === 'fiche') { r = 3; fiche(p[1], p[2]); }
    else if (p[0] === 'seance-p') { r = 3; seanceP(p[1]); }
    else if (p[0] === 'mentions') { r = -1; mentions(); }
    else if (p[0] === 'carnet') { r = 4; carnet(); }
    else if (p[0] === 'plan') { r = 4; plan(p[1]); }
    else if (p[0] === 'note') { r = 4; note(p[1]); }
    else if (p[0] === 'voix') { r = 2; if (p[1]) vprac(p[1], p[2], p[3]); else voix(); }
    else if (p[0] === 'eleves') { r = 4; eleves(); }
    else if (p[0] === 'releve') { r = 4; releve(p[1]); }
    else if (p[0] === 'livret') { r = 4; livret(); }
    else if (p[0] === 'donnees') { r = -1; donnees(); }
    else home();
    var paths = INT ? ['', 'themes', 'classe', 'seances', 'carnet'] : ['', 'themes', 'classe', 'seances'];
    nav.style.gridTemplateColumns = 'repeat(' + paths.length + ', minmax(0, 1fr))'; document.body.classList.toggle('int', INT);
    nav.innerHTML = paths.map(function (x, i) { return '<a href="' + H(x) + '"' + (i === r ? ' class="on" aria-current="page"' : '') + '>' + L.nav[i] + '</a>'; }).join('');
    if (!document.body.classList.contains('play')) {
      var rest = p.join('/'), a = document.createElement('a'); a.className = 'lang'; a.textContent = L.other; a.setAttribute('lang', LANG === 'fr' ? 'en' : 'fr');
      a.href = '#/' + (LANG === 'fr' ? 'en/' : '') + rest; app.insertBefore(a, app.firstChild);
    }
    document.title = LANG === 'fr' ? "L'anglais en mouvement · le manuel" : 'English on the move · the handbook';
    if (!keepScroll) window.scrollTo(0, 0);
    keepScroll = false;
  }
  window.addEventListener('hashchange', route);
  route();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
