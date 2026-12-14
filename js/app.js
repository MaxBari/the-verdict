/* ============================================================
   THE VERDICT — Logique de l'application (démonstration)
   ============================================================ */
(function () {
'use strict';

/* ---------- Utilitaires ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const ico = (n, s = 18, cls = '') =>
  `<svg width="${s}" height="${s}" ${cls ? `class="${cls}"` : ''} aria-hidden="true"><use href="#i-${n}"/></svg>`;
/* Espaces fines insécables avant la ponctuation double (typographie française) */
const typo = (t = '') => String(t)
  .replace(/\s+([?!;:])/g, ' $1')
  .replace(/«\s+/g, '« ')
  .replace(/\s+»/g, ' »');
const esc = (t = '') => typo(t).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Texte de titre : les mots à trait d'union (« souhaitez-vous ») ne sont jamais coupés */
const txt = t => esc(t).replace(/[^\s<>]+-[^\s<>]+/g, m => `<span class="nw">${m}</span>`);
const nbr = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const img = (src, cls = 'ph') => `<img class="${cls}" src="${src}" alt="" decoding="async">`;

/* ---------- État persistant ---------- */
const KEY = 'the-verdict-demo-v2';
const defaultState = () => ({
  connecte: false,
  phase: 0,                 // index dans DATA.sequence
  reponses: {},             // { idSondage: idOption }
  voteFinal: null,          // id intervenant
  question: null,           // { texte, statut }
  moisCalendrier: 0,
  rappels: {}
});
let S = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return Object.assign(defaultState(), JSON.parse(raw));
  } catch (e) { /* stockage indisponible : on reste en mémoire */ }
  return defaultState();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
}
function resetDemo() {
  S = defaultState();
  S.connecte = true;
  Object.keys(live).forEach(k => delete live[k]);
  save();
  go('accueil');
  toast('Démonstration réinitialisée.', 'reset');
}

/* ---------- Notifications ---------- */
function toast(msg, icone = 'check') {
  const zone = $('#toasts');
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `${ico(icone, 18)}<span>${esc(msg)}</span>`;
  zone.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 3200);
}

/* ---------- Feuille modale ---------- */
function openSheet(html) {
  $('#sheet-body').innerHTML = html;
  $('#sheet').scrollTop = 0;
  $('#sheet').classList.add('on');
  $('#sheet').setAttribute('aria-hidden', 'false');
  $('#sheet-back').classList.add('on');
}
function closeSheet() {
  $('#sheet').classList.remove('on');
  $('#sheet').setAttribute('aria-hidden', 'true');
  $('#sheet-back').classList.remove('on');
}
$('#sheet-back').addEventListener('click', closeSheet);

/* ---------- Compteurs « en direct » ----------
   Pendant un sondage ou le vote final, le nombre de votes augmente
   tout seul, comme si le public votait au même moment.            */
const live = {};                       // { idEtape: votes simulés }
function votesDe(et) {
  if (!(et.id in live)) live[et.id] = et.votants;
  const moi = et.type === 'finalvote' ? !!S.voteFinal : !!S.reponses[et.id];
  return live[et.id] + (moi ? 1 : 0);
}
let spectateurs = DATA.episode.spectateurs;
let transition = false;

setInterval(() => {
  if (!S.connecte || transition || document.hidden) return;
  // spectateurs connectés (bandeau du haut)
  if (Math.random() < .5) {
    spectateurs = Math.max(2800, spectateurs + Math.floor(Math.random() * 6) - 2);
    const el = $('#live-count'); if (el) el.textContent = nbr(spectateurs);
  }
  // votes de l'étape en cours
  if (onglet !== 'direct') return;
  const et = DATA.sequence[S.phase];
  if (et.type !== 'poll' && et.type !== 'finalvote') return;
  const rafale = Math.random() < .8 ? 1 + Math.floor(Math.random() * 4) : 0;
  if (!rafale) return;
  votesDe(et); live[et.id] += rafale;
  const el = $('#votes-live');
  if (el) {
    el.textContent = nbr(votesDe(et));
    el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
  }
}, 650);

const votesPill = et =>
  `<span class="votes">${ico('users', 16)}<span><b id="votes-live">${nbr(votesDe(et))}</b> votes</span></span>`;

/* ---------- Calcul des résultats ---------- */
function arrondir100(lignes) {              // pourcentages entiers dont la somme fait 100
  const arr = lignes.map(o => ({ ...o, p: Math.floor(o.raw), r: o.raw % 1 }));
  const reste = 100 - arr.reduce((s, o) => s + o.p, 0);
  const tri = [...arr].sort((a, b) => b.r - a.r);
  for (let i = 0; i < reste; i++) tri[i % tri.length].p++;
  return arr;
}
function resultats(etape) {
  const choix = S.reponses[etape.id];
  const N = etape.votants + (choix ? 1 : 0);
  return arrondir100(etape.options.map(o => {
    const c = Math.round(o.base / 100 * etape.votants) + (choix === o.id ? 1 : 0);
    return { id: o.id, label: o.label, raw: c / N * 100 };
  }));
}
function pctDe(etape, idOption) {
  if (!S.reponses[etape.id]) return etape.options.find(o => o.id === idOption).base;
  return resultats(etape).find(l => l.id === idOption).p;
}
function resultatsFinal() {
  const et = DATA.sequence.find(e => e.type === 'finalvote');
  const N = et.votants + (S.voteFinal ? 1 : 0);
  const lignes = arrondir100(DATA.intervenants.map(p => {
    const c = Math.round(et.resultats[p.id] / 100 * et.votants) + (S.voteFinal === p.id ? 1 : 0);
    return { ...p, raw: c / N * 100 };
  })).sort((a, b) => b.p - a.p);
  return { total: votesDe(et), lignes, gagnant: lignes[0] };
}

/* ============================================================
   CONNEXION (factice : n'importe quelles informations conviennent)
   ============================================================ */
function initAuth() {
  $$('[data-auth]').forEach(b => b.addEventListener('click', e => {
    const a = e.currentTarget.dataset.auth;
    if (a === 'back') { $('#auth-home').hidden = false; $('#auth-form').hidden = true; return; }
    $('#auth-home').hidden = true;
    $('#auth-form').hidden = false;
    const inscription = a === 'signup';
    $('#field-pseudo').hidden = !inscription;
    $('#auth-title').textContent  = inscription ? 'Créer un compte' : 'Se connecter';
    $('#auth-desc').textContent   = inscription ? 'Rejoignez le public du débat.' : 'Accédez au débat de ce soir.';
    $('#auth-submit').textContent = inscription ? 'Créer mon compte' : 'Se connecter';
  }));
  $('#form-auth').addEventListener('submit', e => { e.preventDefault(); entrer(); });
}
function entrer() {
  S.connecte = true; save();
  if (document.activeElement) document.activeElement.blur();
  $('#screen-auth').classList.remove('is-active');
  $('#screen-app').classList.add('is-active');
  go('accueil');
}

/* ============================================================
   NAVIGATION
   ============================================================ */
let onglet = 'accueil';
function go(tab) {
  onglet = tab;
  $$('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.tab === tab));
  render();
  window.scrollTo(0, 0);
}
$$('.tab').forEach(t => t.addEventListener('click', () => go(t.dataset.tab)));

function majBandeau() {
  const et = DATA.sequence[S.phase];
  const labels = { poll: 'Sondage en direct', question: 'À vous la parole',
                   finalvote: 'Vote final en direct', verdict: 'Résultat final' };
  $('#live-label').textContent = labels[et.type];
  $('#topbar').classList.toggle('has-live', onglet === 'direct');
  $('#live-dot').hidden = onglet === 'direct';
}

/* ============================================================
   RENDU
   ============================================================ */
/* Les pages où le public agit passent en thème bordeaux (classe « bx »),
   l'accueil et les sondages restent en ivoire. */
function estBordeaux() {
  if (onglet === 'accueil') return false;
  if (onglet !== 'direct') return true;                  // replays, calendrier, mon espace
  return DATA.sequence[S.phase].type !== 'poll';         // question, vote final, résultat
}

function render(opts = {}) {
  majBandeau();
  document.body.classList.toggle('bx', estBordeaux());
  const v = $('#view');
  v.classList.toggle('still', !!opts.still);     // still : pas d'animation d'entrée
  v.innerHTML = ({
    accueil: vueAccueil, direct: vueDirect, replays: vueReplays,
    calendrier: vueCalendrier, espace: vueEspace
  })[onglet]();
  brancher();
}

/* ---------- Accueil ---------- */
function carteIntervenant(p, id) {
  return `
  <button class="person" data-person="${id}">
    ${img(p.photo)}
    <span class="tx">
      <span class="nm">${esc(p.nom)}</span>
      <span class="rl">${esc(p.role)}</span>
      <span class="badge">${esc(p.badge)}</span>
    </span>
    ${ico('chev', 18, 'chev')}
  </button>`;
}

function vueAccueil() {
  const e = DATA.episode;
  const et = DATA.sequence[S.phase];
  const cta = { poll: 'Répondre au sondage', question: 'Poser ma question',
                finalvote: 'Voter maintenant', verdict: 'Voir le résultat final' }[et.type];
  const prochain = DATA.calendrier.flatMap(c => c.debats).find(d => d.etat === 'avenir');

  return `
  <article class="hero reveal">
    <div class="hero-img">${img(e.image, '')}
      <span class="live-chip"><span class="dot-live"></span>En direct</span></div>
    <div class="hero-body">
      <div class="eyebrow">Épisode ${e.numero} · ${esc(e.theme)}</div>
      <h2>${esc(e.titre)}</h2>
      <p class="meta">${esc(e.date)} · ${esc(e.heure)}</p>
      <button class="btn btn-primary" data-act="aller-direct">${cta}</button>
    </div>
  </article>

  <h1 class="screen-title mt28 reveal d1" style="margin-top:36px">Nos intervenants</h1>
  <p class="screen-sub reveal d1">Découvrez les profils de nos experts et invités de la semaine.</p>
  <div class="people reveal d2">
    ${carteIntervenant(e.animatrice, 'anim')}
    ${DATA.intervenants.map(p => carteIntervenant(p, p.id)).join('')}
  </div>

  <div class="sec-head reveal d3">
    <h3>Prochain débat</h3>
    <button class="link-more" data-act="aller-calendrier">Calendrier ${ico('chev', 14)}</button>
  </div>
  <div class="cal-list reveal d3">${calRow(prochain)}</div>`;
}

/* ---------- Direct ---------- */
function vueDirect() {
  const et = DATA.sequence[S.phase];
  const corps = ({ poll: blocSondage, question: blocQuestion,
                   finalvote: blocVoteFinal, verdict: blocVerdict })[et.type](et);
  return `
  <div class="steps" aria-label="Déroulé du débat">
    ${DATA.sequence.map((e, i) => `
      <button class="${i < S.phase ? 'done' : ''} ${i === S.phase ? 'now' : ''}" data-phase="${i}"
        ${i > S.phase ? 'disabled' : ''} title="${esc(e.etiquette)}" aria-label="${esc(e.etiquette)}"></button>`).join('')}
  </div>
  ${corps}`;
}

function suivant(label = 'Continuer', act = 'next') {
  return `<button class="btn btn-primary narrow mt28 pop" data-act="${act}">${label}</button>`;
}

/* --- Sondage --- */
function blocSondage(et) {
  const choix = S.reponses[et.id];
  const r = choix ? resultats(et) : null;

  const options = et.options.map(o => {
    if (!choix) {
      return `<button class="opt" data-vote="${et.id}:${o.id}">
        ${ico(o.icone, 28)}<span class="lb">${esc(o.label)}</span></button>`;
    }
    const p = r.find(x => x.id === o.id).p;
    return `<div class="opt ${choix === o.id ? 'is-picked' : ''}">
      <i class="fill" data-w="${p}"></i>
      ${ico(o.icone, 28)}<span class="lb">${esc(o.label)}</span>
      <span class="pct">${p}&#8239;%</span></div>`;
  }).join('');

  return `
  <div class="eyebrow reveal">${esc(et.etiquette)}</div>
  <h1 class="screen-title reveal">${txt(et.question)}</h1>
  <div class="options reveal d1">${options}</div>
  <div class="center mt20 reveal d2">${votesPill(et)}</div>
  ${choix ? suivant() : ''}`;
}

/* --- Question du public --- */
const STATUTS = { moderee: 'En modération', selectionnee: 'Sélectionnée', posee: 'Posée à l\'antenne' };
const statut = st => `<span class="statut ${st}">${ico(st === 'moderee' ? 'clock' : 'check', 13)} ${STATUTS[st]}</span>`;

function blocQuestion(et) {
  if (S.question) {
    return `
    ${ico('check', 54, 'q-icon reveal')}
    <h1 class="big-title reveal">Question<br>envoyée</h1>
    <span class="rule reveal"></span>
    <p class="lead reveal">Elle est transmise à l'équipe de production.</p>
    <div class="q-item narrow mt20 reveal d1">
      <span class="qt">« ${esc(S.question.texte)} »</span>
      ${statut(S.question.statut)}
    </div>
    ${suivant()}`;
  }
  return `
  <h1 class="big-title reveal">À vous<br>la parole</h1>
  <span class="rule reveal"></span>
  <p class="lead reveal">${txt(et.question)}</p>
  <div class="textarea-wrap narrow reveal d1">
    <textarea class="q" id="q-text" maxlength="200" placeholder="Écrivez votre question ici…"></textarea>
    <span class="counter"><span id="q-count">0</span>/200</span>
  </div>
  <button class="btn btn-primary narrow mt16 reveal d2" id="q-send" disabled>${ico('send', 19)} Envoyer ma question</button>
  <button class="btn-text reveal d2" data-act="next">Passer cette étape</button>`;
}

/* --- Vote final --- */
function blocVoteFinal(et) {
  const v = S.voteFinal;
  return `
  <h1 class="pill-title reveal">${esc(et.etiquette)}</h1>
  <p class="lead reveal">${txt(et.question)}</p>
  <div class="vgrid ${v ? 'has-vote' : ''} reveal d1">
    ${DATA.intervenants.map(p => `
      <button class="vcard ${v === p.id ? 'is-picked' : ''}" data-final="${p.id}" ${v ? 'disabled' : ''}>
        ${img(p.photo)}
        <span class="nm">${esc(p.nom)}</span>
        <span class="rl">${esc(p.role)}</span>
        <span class="voter">${v === p.id ? ico('check', 17) + ' A voté' : 'Voter'}</span>
      </button>`).join('')}
  </div>
  <div class="center mt20 reveal d2">${votesPill(et)}</div>
  ${v ? suivant('Découvrir le verdict', 'verdict') : ''}`;
}

/* --- Résultat final --- */
function blocEvolution(avant, apres, lignes) {
  return `
  <div class="card evo">
    <div class="evo-head">
      <div class="before"><div class="lb">Avant</div><div class="vl">${avant}&#8239;%</div><div class="of">de « Oui »</div></div>
      ${ico('arrow-r', 26, 'arrow')}
      <div><div class="lb">Après</div><div class="vl">${apres}&#8239;%</div><div class="of">de « Oui »</div></div>
    </div>
    ${lignes ? `
    <div class="evo-rows">
      ${lignes.map(l => `
        <div class="evo-row">
          <span class="lb">${esc(l.label)}</span>
          <span class="bars"><i class="a" data-w="${l.a}"></i><i class="b" data-w="${l.b}"></i></span>
          <span class="nums">${l.a}&#8239;% → <b>${l.b}&#8239;%</b></span>
        </div>`).join('')}
    </div>
    <div class="legend"><span><i></i>Avant le débat</span><span class="b"><i></i>Après le débat</span></div>` : ''}
  </div>`;
}

function blocVerdict() {
  const r = resultatsFinal();
  const g = r.gagnant;
  const ouv = DATA.sequence.find(e => e.id === 'ouverture');
  const clo = DATA.sequence.find(e => e.id === 'cloture');
  const lignes = ouv.options.map(o => ({ label: o.label, a: pctDe(ouv, o.id), b: pctDe(clo, o.id) }));

  return `
  <h1 class="pill-title reveal">Résultat final</h1>
  <p class="lead reveal">${txt(DATA.sequence.find(e => e.type === 'finalvote').question)}</p>

  <div class="winner reveal d1">
    <div class="ring">${ico('crown', 34, 'crown')}${img(g.photo)}</div>
    <div class="nm">${esc(g.nom)}</div>
    <div class="rl">${esc(g.role)}</div>
    <div class="pc" data-count="${g.p}">0&#8239;%</div>
  </div>

  <div class="rank reveal d2">
    ${r.lignes.map((p, i) => `
      <div class="rank-row ${i === 0 ? 'win' : ''}">
        ${img(p.photo)}
        <span class="mid">
          <span class="nm">${esc(p.nom)}${i === 0 ? ico('crown', 16, 'crown-s') : ''}${
            S.voteFinal === p.id ? '<span class="me">Mon vote</span>' : ''}</span>
          <span class="bar"><i data-w="${p.p}"></i></span>
        </span>
        <span class="pc">${p.p}&#8239;%</span>
      </div>`).join('')}
  </div>
  <div class="center mt16 reveal d2">
    <span class="votes">${ico('users', 16)}<span><b>${nbr(r.total)}</b> votes</span></span>
  </div>

  <h2 class="section-title reveal d3">L'évolution de l'opinion</h2>
  <p class="screen-sub reveal d3">« ${esc(ouv.question)} »</p>
  <div class="reveal d3">${blocEvolution(lignes[0].a, lignes[0].b, lignes)}</div>`;
}

/* ---------- Replays ---------- */
const vignette = (src, taille = 30, cls = '') =>
  `<span class="thumb ${cls}">${img(src, '')}${ico('play', taille, 'play')}</span>`;

function vueReplays() {
  return `
  <h1 class="pill-title reveal">Les débats précédents</h1>
  <div class="replays reveal d1">
    ${DATA.archives.map(a => `
      <button class="replay" data-replay="${a.episode}">
        ${vignette(a.image)}
        <span class="tx">
          <span class="ep">Épisode ${a.episode} · ${esc(a.date)}</span>
          <span class="ti">${esc(a.titre)}</span>
          <span class="vtag">${img(a.verdict.photo)}<span class="t">Verdict : ${esc(a.verdict.nom)}</span>${ico('crown', 12)}</span>
        </span>
      </button>`).join('')}
  </div>`;
}

function sheetReplay(n) {
  const a = DATA.archives.find(x => x.episode === n);
  return `
  <button class="thumb thumb-xl" data-act="lecture" aria-label="Lire le replay">
    ${img(a.image, '')}${ico('play', 56, 'play')}</button>
  <div class="eyebrow mt20">Épisode ${a.episode} · ${esc(a.date)} · ${esc(a.duree)}</div>
  <h2 class="screen-title sm">${esc(a.titre)}</h2>

  <div class="verdict-card">
    ${img(a.verdict.photo)}
    <span class="tx">
      <small>Le verdict du public</small>
      <b>${esc(a.verdict.nom)}</b>
      <em>${esc(a.verdict.role)} · ${a.verdict.score}&#8239;% des votes</em>
    </span>
    ${ico('crown', 26, 'crown-s')}
  </div>

  <h3 class="section-title" style="margin-top:26px;font-size:21px">L'évolution de l'opinion</h3>
  <p class="screen-sub">« ${esc(a.questionCle)} »</p>
  ${blocEvolution(a.ouverture, a.cloture)}

  <button class="btn btn-outline mt20" data-act="fermer">Fermer</button>`;
}

/* ---------- Calendrier ---------- */
function vueCalendrier() {
  const i = S.moisCalendrier, n = DATA.calendrier.length;
  return `
  <h1 class="pill-title reveal">Le calendrier des débats</h1>
  <p class="lead ic reveal">${ico('cal', 30)}<span>Découvrez les prochaines émissions et leurs thématiques</span></p>
  <div class="month-switch reveal d1">
    <button class="arw" data-mois="-1" ${i === 0 ? 'disabled' : ''} aria-label="Mois précédent">${ico('chev-l', 17)}</button>
    ${DATA.calendrier.map((c, k) => `
      <button class="mbtn ${k === i ? 'on' : ''}" data-mois-set="${k}">${esc(c.mois)}</button>`).join('')}
    <button class="arw" data-mois="1" ${i === n - 1 ? 'disabled' : ''} aria-label="Mois suivant">${ico('chev', 17)}</button>
  </div>
  <div class="cal-list reveal d2">${DATA.calendrier[i].debats.map(calRow).join('')}</div>`;
}

function calRow(d) {
  const info = `
    <span class="cal-date"><span class="d">${esc(d.jour)}</span><span class="n">${esc(d.num)}</span></span>
    <span class="cal-info"><span class="tt">${esc(d.titre)}</span><span class="th">${esc(d.theme)}</span></span>`;
  if (d.etat === 'ce-soir') {
    return `<button class="cal-row ce-soir" data-act="aller-direct">${info}<span class="chip">Ce soir</span></button>`;
  }
  if (d.etat === 'passe') {
    const ep = parseInt(d.titre.replace(/\D/g, ''), 10);
    return `<button class="cal-row passe" data-replay="${ep}">${info}${ico('chev', 18, 'chev')}</button>`;
  }
  const on = !!S.rappels[d.num];
  return `<div class="cal-row">${info}
    <button class="bell ${on ? 'on' : ''}" data-rappel="${esc(d.num)}"
      aria-label="${on ? 'Désactiver le rappel' : 'Me rappeler ce débat'}">${ico('bell', 18)}</button></div>`;
}

/* ---------- Mon espace ---------- */
function vueEspace() {
  const u = DATA.user;
  const passes = DATA.historique.map(h => {
    const a = DATA.archives.find(x => x.episode === h.episode);
    return { episode: a.episode, theme: a.theme, image: a.image, monVote: h.monVote, verdict: a.verdict.nom };
  });
  const hist = [];
  if (S.voteFinal) {
    const revele = DATA.sequence[S.phase].type === 'verdict';
    hist.push({ episode: DATA.episode.numero, theme: DATA.episode.theme, image: DATA.episode.image,
                monVote: DATA.intervenants.find(p => p.id === S.voteFinal).nom,
                verdict: revele ? resultatsFinal().gagnant.nom : null });
  }
  hist.push(...passes);

  const participe = Object.keys(S.reponses).length || S.question || S.voteFinal;
  const bons = hist.filter(h => h.verdict && h.monVote === h.verdict).length;

  const mesQ = [];
  if (S.question) mesQ.push({ texte: S.question.texte, episode: DATA.episode.numero, statut: S.question.statut });
  mesQ.push(...DATA.mesQuestions);

  return `
  <h1 class="pill-title reveal">Mon espace</h1>

  <div class="card profile reveal d1">
    <span class="avatar-u">${esc(u.initiales)}</span>
    <span class="tx">
      <span class="nm">${esc(u.prenom)} ${esc(u.nom)}</span>
      <span class="sb">Membre depuis ${esc(u.membreDepuis.toLowerCase())}</span>
    </span>
  </div>
  <div class="stats reveal d1">
    <div class="card stat">${ico('check', 24)}<div class="vv">${hist.length}</div><div class="ll">Votes</div></div>
    <div class="card stat">${ico('play', 24)}<div class="vv">${passes.length + (participe ? 1 : 0)}</div><div class="ll">Participations</div></div>
    <div class="card stat">${ico('crown', 24)}<div class="vv">${bons}</div><div class="ll">Bons verdicts</div></div>
  </div>

  <div class="sec-head reveal d2">
    <h3>Mes derniers votes</h3>
    <button class="link-more" data-act="aller-replays">Voir tout ${ico('chev', 14)}</button>
  </div>
  <div class="reveal d2">
    ${hist.map(h => `
      <div class="card hist">
        ${vignette(h.image, 24)}
        <span class="tx">
          <span class="ti">Épisode ${h.episode}</span>
          <span class="th">${esc(h.theme)}</span>
          <span class="tags">
            <span class="tag">Mon vote : ${esc(h.monVote)}</span>
            ${h.verdict
              ? `<span class="tag ${h.monVote === h.verdict ? 'ok' : ''}">${ico('crown', 11)} Verdict : ${esc(h.verdict)}</span>`
              : '<span class="tag">Verdict à venir</span>'}
          </span>
        </span>
      </div>`).join('')}
  </div>

  <div class="sec-head reveal d3"><h3>Mes questions</h3></div>
  <div class="reveal d3" style="margin-top:12px">
    ${mesQ.map(q => `
      <div class="q-item">
        <span class="qa">Épisode ${q.episode}</span>
        <span class="qt">« ${esc(q.texte)} »</span>
        ${statut(q.statut)}
      </div>`).join('')}
  </div>

  <div class="card rows reveal d4" style="margin-top:30px">
    <button class="row-link" data-act="install">
      <span class="ic">${ico('share', 20)}</span>Ajouter à l'écran d'accueil<span class="ch">${ico('chev', 17)}</span></button>
    <button class="row-link" data-act="apropos">
      <span class="ic">${ico('info', 20)}</span>À propos<span class="ch">${ico('chev', 17)}</span></button>
    <button class="row-link" data-act="reset">
      <span class="ic">${ico('reset', 20)}</span>Réinitialiser la démonstration<span class="ch">${ico('chev', 17)}</span></button>
    <button class="row-link" data-act="logout">
      <span class="ic">${ico('arrow-r', 20)}</span>Se déconnecter<span class="ch">${ico('chev', 17)}</span></button>
  </div>`;
}

/* ============================================================
   INTERACTIONS
   ============================================================ */
function brancher() {
  const V = $('#view');

  // barres et compteur animés
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('[data-w]', V).forEach(b => { b.style.width = b.dataset.w + '%'; });
    const pc = $('.pc[data-count]', V);
    if (pc && !transition) compteur(pc, parseInt(pc.dataset.count, 10));
  }));

  // sondage
  $$('[data-vote]', V).forEach(b => b.addEventListener('click', e => {
    const [sid, oid] = e.currentTarget.dataset.vote.split(':');
    if (S.reponses[sid]) return;
    e.currentTarget.classList.add('is-picked');
    S.reponses[sid] = oid; save();
    setTimeout(() => { render({ still: true }); montrerSuite(); }, 260);
  }));

  // question
  const ta = $('#q-text', V);
  if (ta) {
    ta.addEventListener('input', () => {
      $('#q-count', V).textContent = ta.value.length;
      $('#q-send', V).disabled = ta.value.trim().length < 8;
    });
    $('#q-send', V).addEventListener('click', () => {
      S.question = { texte: ta.value.trim(), statut: 'moderee' };
      save(); render();
      // modération simulée : la question est « sélectionnée » quelques secondes plus tard
      setTimeout(() => {
        if (!S.question || S.question.statut !== 'moderee') return;
        S.question.statut = 'selectionnee'; save();
        const et = DATA.sequence[S.phase];
        if (onglet === 'espace' || (onglet === 'direct' && et.type === 'question')) render({ still: true });
        toast('Votre question a été sélectionnée.', 'check');
      }, 6000);
    });
  }

  // vote final
  $$('[data-final]', V).forEach(b => b.addEventListener('click', e => {
    if (S.voteFinal) return;
    S.voteFinal = e.currentTarget.dataset.final; save();
    render({ still: true });
    montrerSuite();
  }));

  // étapes du direct (retour en arrière uniquement)
  $$('[data-phase]', V).forEach(b => b.addEventListener('click', e => {
    const i = parseInt(e.currentTarget.dataset.phase, 10);
    if (i >= S.phase) return;
    S.phase = i; save(); render();
  }));

  // calendrier
  $$('[data-mois]', V).forEach(b => b.addEventListener('click', e => {
    S.moisCalendrier = Math.max(0, Math.min(DATA.calendrier.length - 1,
      S.moisCalendrier + parseInt(e.currentTarget.dataset.mois, 10)));
    save(); render({ still: true });
  }));
  $$('[data-mois-set]', V).forEach(b => b.addEventListener('click', e => {
    S.moisCalendrier = parseInt(e.currentTarget.dataset.moisSet, 10); save(); render({ still: true });
  }));
  $$('[data-rappel]', V).forEach(b => b.addEventListener('click', e => {
    const k = e.currentTarget.dataset.rappel;
    S.rappels[k] = !S.rappels[k]; save(); render({ still: true });
    toast(S.rappels[k] ? 'Rappel activé pour le ' + k.toLowerCase() + '.' : 'Rappel désactivé.', 'bell');
  }));

  // replays
  $$('[data-replay]', V).forEach(b => b.addEventListener('click', e => {
    const n = parseInt(e.currentTarget.dataset.replay, 10);
    if (DATA.archives.some(a => a.episode === n)) openSheet(sheetReplay(n));
  }));

  // fiches des intervenants
  $$('[data-person]', V).forEach(b => b.addEventListener('click', e => {
    const id = e.currentTarget.dataset.person;
    const p = id === 'anim' ? DATA.episode.animatrice : DATA.intervenants.find(x => x.id === id);
    openSheet(`
      ${img(p.photo, 'ph ph-xl')}
      <h2 class="screen-title sm mt16">${esc(p.nom)}</h2>
      <p class="screen-sub">${esc(p.role)}</p>
      ${p.position ? `<p class="quote">${esc(p.position)}</p>` : ''}
      <p class="txt center mt16">${esc(p.bio)}</p>
      <button class="btn btn-outline mt20" data-act="fermer">Fermer</button>`);
  }));

  // actions génériques
  $$('[data-act]', V).forEach(b => b.addEventListener('click', e => action(e.currentTarget.dataset.act)));
}

// après un vote : on amène le bouton « Continuer » à l'écran s'il est sous le pli
function montrerSuite() {
  const b = $('#view .pop');
  if (!b) return;
  const r = b.getBoundingClientRect();
  const bas = window.innerHeight - (window.innerWidth >= 840 ? 60 : 112);
  if (r.bottom > bas) window.scrollBy({ top: r.bottom - bas + 16, behavior: 'smooth' });
}

// actions à l'intérieur de la feuille modale
document.addEventListener('click', e => {
  const t = e.target.closest('#sheet [data-act]');
  if (t) action(t.dataset.act);
});

function action(a) {
  switch (a) {
    case 'next':
      if (S.phase >= DATA.sequence.length - 1) break;
      if (DATA.sequence[S.phase + 1].type === 'question') {       // après le dernier sondage d'avant-question
        rideau({ haut: 'À vous', bas: 'La parole', long: true, pause: 2300 }, () => { S.phase++; });
        break;
      }
      S.phase++; save(); render(); window.scrollTo(0, 0);
      break;
    case 'verdict':          reveler(); break;
    case 'aller-direct':     closeSheet(); go('direct'); break;
    case 'aller-replays':    go('replays'); break;
    case 'aller-calendrier': go('calendrier'); break;
    case 'lecture': toast('La lecture vidéo n\'est pas incluse dans la démonstration.', 'play'); break;
    case 'fermer':  closeSheet(); break;
    case 'reset':   closeSheet(); resetDemo(); break;
    case 'logout':
      $('#screen-app').classList.remove('is-active');
      $('#screen-auth').classList.add('is-active');
      $('#auth-home').hidden = false; $('#auth-form').hidden = true;
      S.connecte = false; save(); window.scrollTo(0, 0);
      break;
    case 'install': openSheet(aideInstallation()); break;
    case 'apropos': openSheet(apropos()); break;
  }
}

/* ---------- Transitions plein écran ----------
   Les deux rubans balaient l'écran depuis les angles, se retirent en
   découvrant un titre (« À VOUS LA PAROLE » ou « THE VERDICT »), puis
   l'écran suivant apparaît en fondu.
   - t.haut / t.bas : les deux lignes du titre ; t.long : titre plus large
   - changer()      : modifie l'étape pendant que l'écran est masqué      */
function rideau(t, changer) {
  if (transition) return;
  transition = true;
  const sp = $('#splash');
  $('.the span', sp).textContent = t.haut;
  $('.verdict', sp).textContent = t.bas;
  $('.sp-logo', sp).classList.toggle('long', !!t.long);
  const pause = t.pause || 2700;
  // les rubans (26 % du petit côté de l'écran) grandissent jusqu'à couvrir tout l'écran
  const petit = Math.min(innerWidth, innerHeight), grand = Math.max(innerWidth, innerHeight);
  sp.style.setProperty('--k', Math.ceil(2.5 * grand / (0.26 * petit)));
  sp.className = 'splash on';                       // 1) les rubans balaient l'écran
  setTimeout(() => {                                // 2) le titre apparaît, l'écran suivant se prépare dessous
    changer(); save();
    onglet = 'direct'; render({ still: true }); window.scrollTo(0, 0);
    sp.classList.add('show');
  }, 560);
  setTimeout(() => {                                // 3) fondu vers l'écran suivant
    transition = false;
    render();
    sp.classList.add('out');
  }, 560 + pause);
  setTimeout(() => { sp.className = 'splash'; }, 560 + pause + 520);
}

/* « THE VERDICT » puis révélation du résultat */
function reveler() {
  rideau({ haut: 'THE', bas: 'VERDICT' },
    () => { S.phase = DATA.sequence.findIndex(e => e.type === 'verdict'); });
}

function compteur(el, cible) {
  const t0 = performance.now(), dur = 1400;
  (function pas(t) {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(cible * (1 - Math.pow(1 - k, 3))) + ' %';
    if (k < 1) requestAnimationFrame(pas);
  })(t0);
}

/* ---------- Feuilles d'information ---------- */
function aideInstallation() {
  return `
  <h2 class="screen-title sm">Ajouter à l'écran d'accueil</h2>
  <div class="card box">
    <p class="txt"><b>Sur iPad ou iPhone (Safari)</b></p>
    <ol class="txt">
      <li>Touchez le bouton <b>Partager</b>.</li>
      <li>Choisissez <b>« Sur l'écran d'accueil »</b>.</li>
      <li>Validez avec <b>Ajouter</b>.</li>
    </ol>
  </div>
  <div class="card box">
    <p class="txt"><b>Sur Android (Chrome)</b></p>
    <p class="txt mt8">Menu <b>⋮</b> puis <b>« Ajouter à l'écran d'accueil »</b>.</p>
  </div>
  <button class="btn btn-outline mt20" data-act="fermer">Fermer</button>`;
}

function apropos() {
  return `
  <h2 class="screen-title sm">À propos</h2>
  <div class="card box">
    <p class="txt">
      THE VERDICT est une <b>démonstration</b> réalisée pour un projet d'école.
      Les intervenants, les questions, les résultats et les archives sont <b>fictifs</b>.
      Rien n'est envoyé en ligne : vos réponses restent sur cet appareil.
    </p>
  </div>
  <p class="credits">
    Crédits — Photo de l'animatrice : « Nabilla Benattia 2023 » par Gilzetbase,
    Wikimedia Commons, licence CC BY-SA 4.0 (recadrée).
    Portraits des intervenants : visages générés par ordinateur (ces personnes n'existent pas), incrustés devant le décor du plateau.
    Visuels du plateau : dossier de présentation du projet.
    Polices : Montserrat, Playfair Display et Inter (licence SIL OFL).
  </p>
  <button class="btn btn-outline mt20" data-act="reset">${ico('reset', 18)} Réinitialiser la démonstration</button>
  <button class="btn btn-primary mt12" data-act="fermer">Fermer</button>`;
}

$('#btn-infos').addEventListener('click', () => openSheet(apropos()));

/* ============================================================
   DÉMARRAGE
   ============================================================ */
initAuth();
if (S.connecte) {
  $('#screen-auth').classList.remove('is-active');
  $('#screen-app').classList.add('is-active');
  go('accueil');
}

// Préchargement des images : rien ne « saute » pendant la présentation
window.addEventListener('load', () => {
  const urls = [DATA.episode.image, DATA.episode.animatrice.photo,
    ...DATA.intervenants.map(p => p.photo),
    ...DATA.archives.flatMap(a => [a.image, a.verdict.photo])];
  urls.forEach(u => { const i = new Image(); i.src = u; });
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

})();
