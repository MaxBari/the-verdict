/* ============================================================
   THE VERDICT — Données de démonstration (fictives)
   ------------------------------------------------------------
   Tout le contenu de cette application est fictif et sert
   uniquement à la démonstration du concept.
   ============================================================ */

const DATA = {

  /* ---------- L'utilisateur de la démo ---------- */
  user: {
    prenom: 'Camille',
    nom: 'Dupont',
    pseudo: '@camille.d',
    membreDepuis: 'Novembre 2026',
    initiales: 'CD'
  },

  /* ---------- L'émission de ce soir ---------- */
  episode: {
    numero: 6,
    date: 'Mardi 15 décembre 2026',
    heure: '21h10',
    chaine: 'En direct du plateau',
    theme: 'Carrière & sacrifices',
    titre: 'Jusqu\'où faut-il aller pour réussir ?',
    accroche: 'Réussite professionnelle, vie privée, santé mentale : ' +
              'le débat qui divise, tranché par le public.',
    image: 'img/plateau.jpg',
    animatrice: {
      nom: 'Nabilla',
      role: 'Animatrice',
      badge: 'Animatrice',
      photo: 'img/nabilla.jpg',
      bio: 'Elle ouvre et clôture les votes, relaie les questions du public ' +
           'et annonce le verdict en fin d\'émission.'
    },
    spectateurs: 2846
  },

  /* ---------- Les intervenants du soir ---------- */
  intervenants: [
    { id: 'a', nom: 'Camille Roux',  role: 'Journaliste & essayiste',
      photo: 'img/p-camille.jpg',
      badge: 'Experte', teinte: 1,
      position: '« On a transformé l\'épuisement en médaille. »',
      bio: 'Autrice de plusieurs enquêtes sur la culture de la performance, ' +
           'elle défend une réussite qui ne se paie pas au prix de la santé.' },

    { id: 'b', nom: 'Samir Belhadj', role: 'Entrepreneur',
      photo: 'img/p-samir.jpg',
      badge: 'Invité', teinte: 2,
      position: '« Aucune réussite n\'est arrivée sans renoncement. »',
      bio: 'Fondateur de trois entreprises, il assume des années de sacrifices ' +
           'et conteste l\'idée d\'un équilibre parfait dès le départ.' },

    { id: 'c', nom: 'Léa Moreau',    role: 'Sociologue du travail',
      photo: 'img/p-lea.jpg',
      badge: 'Experte', teinte: 3,
      position: '« Le sacrifice n\'est pas un choix, c\'est une pression sociale. »',
      bio: 'Chercheuse, elle étudie la façon dont les récits de réussite ' +
           'façonnent les attentes des nouvelles générations.' },

    { id: 'd', nom: 'Thomas Vidal',  role: 'Ancien sportif de haut niveau',
      photo: 'img/p-thomas.jpg',
      badge: 'Invité', teinte: 4,
      position: '« J\'ai tout donné, et je recommencerais. »',
      bio: 'Quinze ans de compétition, une reconversion difficile : ' +
           'il raconte ce que coûte vraiment l\'excellence.' }
  ],

  /* ---------- Le déroulé du direct ---------- */
  /* type : poll | question | finalvote | verdict                 */
  sequence: [
    {
      id: 'ouverture',
      type: 'poll',
      etiquette: 'Avant le débat',
      titre: 'Sondage d\'ouverture',
      question: 'Faut-il tout sacrifier pour réussir sa carrière ?',
      aide: 'Votre première impression, avant d\'avoir entendu les intervenants.',
      options: [
        { id: 'oui', label: 'Oui',            icone: 'check', base: 62 },
        { id: 'non', label: 'Non',            icone: 'close', base: 24 },
        { id: 'nsp', label: 'Je ne sais pas', icone: 'help',  base: 14 }
      ],
      votants: 2846
    },
    {
      id: 'p1',
      type: 'poll',
      etiquette: 'Sondage 1/3',
      titre: 'Première manche',
      question: 'Peut-on réussir sans sacrifier sa vie personnelle ?',
      aide: 'Les résultats sont affichés en direct sur le plateau.',
      options: [
        { id: 'oui', label: 'Oui',            icone: 'check', base: 47 },
        { id: 'non', label: 'Non',            icone: 'close', base: 41 },
        { id: 'nsp', label: 'Je ne sais pas', icone: 'help',  base: 12 }
      ],
      votants: 3102
    },
    {
      id: 'parole',
      type: 'question',
      etiquette: 'À vous la parole',
      titre: 'Posez votre question',
      question: 'Quelle question souhaitez-vous poser à nos invités ?',
      aide: 'Votre question est transmise à l\'équipe de production, ' +
            'modérée, puis éventuellement posée à l\'antenne par Nabilla.'
    },
    {
      id: 'p2',
      type: 'poll',
      etiquette: 'Sondage 2/3',
      titre: 'Deuxième manche',
      question: 'La réussite se mesure-t-elle d\'abord à l\'argent ?',
      aide: 'Répondez pendant l\'échange entre les intervenants.',
      options: [
        { id: 'oui', label: 'Oui',            icone: 'check', base: 29 },
        { id: 'non', label: 'Non',            icone: 'close', base: 58 },
        { id: 'nsp', label: 'Je ne sais pas', icone: 'help',  base: 13 }
      ],
      votants: 3344
    },
    {
      id: 'p3',
      type: 'poll',
      etiquette: 'Sondage 3/3',
      titre: 'Troisième manche',
      question: 'Avec le recul, referiez-vous les mêmes sacrifices ?',
      aide: 'Dernière question avant la clôture du débat.',
      options: [
        { id: 'oui', label: 'Oui',            icone: 'check', base: 44 },
        { id: 'non', label: 'Non',            icone: 'close', base: 38 },
        { id: 'nsp', label: 'Je ne sais pas', icone: 'help',  base: 18 }
      ],
      votants: 3561
    },
    {
      id: 'cloture',
      type: 'poll',
      etiquette: 'Après le débat',
      titre: 'Sondage de clôture',
      question: 'Faut-il tout sacrifier pour réussir sa carrière ?',
      aide: 'La même question qu\'à l\'ouverture. Votre avis a-t-il changé ?',
      options: [
        { id: 'oui', label: 'Oui',            icone: 'check', base: 41 },
        { id: 'non', label: 'Non',            icone: 'close', base: 49 },
        { id: 'nsp', label: 'Je ne sais pas', icone: 'help',  base: 10 }
      ],
      votants: 3792
    },
    {
      id: 'final',
      type: 'finalvote',
      etiquette: 'Vote final',
      titre: 'Quel intervenant a été le plus convaincant ?',
      question: 'Quel intervenant a été le plus convaincant ?',
      aide: 'Le scrutin est ouvert par l\'animatrice. Un seul vote par spectateur.',
      resultats: { a: 38, b: 27, c: 22, d: 13 },
      votants: 3918
    },
    {
      id: 'verdict',
      type: 'verdict',
      etiquette: 'Résultat final',
      titre: 'Le verdict du public',
      aide: 'Les résultats sont révélés simultanément sur l\'application ' +
            'et sur l\'écran du plateau.'
    }
  ],

  /* ---------- Les archives ---------- */
  /* image   : miniature de l'émission
     verdict : l'intervenant désigné par le public (nom, rôle, photo, score) */
  archives: [
    { episode: 5, date: '8 déc. 2026',  theme: 'Réseaux sociaux & influence',
      titre: 'Réseaux sociaux : liberté ou pression ?', image: 'img/replay-5.jpg',
      verdict: { nom: 'Inès Caron', role: 'Psychologue', photo: 'img/p-ines.jpg', score: 44 },
      duree: '68 min', vues: '14 200',
      ouverture: 58, cloture: 37, questionCle: 'Les réseaux sociaux nuisent-ils à la santé mentale ?' },

    { episode: 4, date: '1 déc. 2026',  theme: 'Relations & confiance',
      titre: 'Faut-il tout partager dans son couple ?', image: 'img/replay-4.jpg',
      verdict: { nom: 'Hugo Lambert', role: 'Thérapeute de couple', photo: 'img/p-hugo.jpg', score: 39 },
      duree: '72 min', vues: '12 800',
      ouverture: 44, cloture: 61, questionCle: 'La transparence totale renforce-t-elle le couple ?' },

    { episode: 3, date: '24 nov. 2026', theme: 'Médias & image',
      titre: 'La télé-réalité : tremplin ou piège ?', image: 'img/replay-3.jpg',
      verdict: { nom: 'Sarah Nguyen', role: 'Productrice', photo: 'img/p-sarah.jpg', score: 47 },
      duree: '65 min', vues: '11 450',
      ouverture: 51, cloture: 34, questionCle: 'La télé-réalité est-elle un vrai tremplin professionnel ?' },

    { episode: 2, date: '17 nov. 2026', theme: 'Vie privée & exposition',
      titre: 'Peut-on refaire sa vie après une rupture médiatisée ?', image: 'img/replay-2.jpg',
      verdict: { nom: 'Julien Mercier', role: 'Avocat', photo: 'img/p-julien.jpg', score: 36 },
      duree: '70 min', vues: '10 900',
      ouverture: 39, cloture: 56, questionCle: 'L\'exposition médiatique empêche-t-elle de tourner la page ?' },

    { episode: 1, date: '10 nov. 2026', theme: 'Image publique',
      titre: 'Image publique : contrôle ou authenticité ?', image: 'img/replay-1.jpg',
      verdict: { nom: 'Claire Fontaine', role: 'Consultante en image', photo: 'img/p-claire.jpg', score: 42 },
      duree: '64 min', vues: '9 730',
      ouverture: 47, cloture: 52, questionCle: 'Peut-on rester authentique sous le regard du public ?' }
  ],

  /* ---------- Le calendrier ---------- */
  calendrier: [
    {
      mois: 'Décembre 2026',
      debats: [
        { jour: 'MAR', num: '1 DÉC',  titre: 'Épisode 4', theme: 'Relations & confiance',       etat: 'passe' },
        { jour: 'MAR', num: '8 DÉC',  titre: 'Épisode 5', theme: 'Réseaux sociaux & influence', etat: 'passe' },
        { jour: 'MAR', num: '15 DÉC', titre: 'Épisode 6', theme: 'Carrière & sacrifices',       etat: 'ce-soir' },
        { jour: 'MAR', num: '22 DÉC', titre: 'Épisode 7', theme: 'Argent & réussite',           etat: 'avenir' },
        { jour: 'MAR', num: '29 DÉC', titre: 'Épisode 8', theme: 'Famille & ambition',          etat: 'avenir' }
      ]
    },
    {
      mois: 'Janvier 2027',
      debats: [
        { jour: 'MAR', num: '5 JAN',  titre: 'Épisode 9',  theme: 'Amour & indépendance',     etat: 'avenir' },
        { jour: 'MAR', num: '12 JAN', titre: 'Épisode 10', theme: 'Célébrité & vie normale',  etat: 'avenir' },
        { jour: 'MAR', num: '19 JAN', titre: 'Épisode 11', theme: 'Travail & santé mentale',  etat: 'avenir' },
        { jour: 'MAR', num: '26 JAN', titre: 'Épisode 12', theme: 'Argent & amitié',          etat: 'avenir' }
      ]
    }
  ],

  /* ---------- Historique du spectateur (avant ce soir) ---------- */
  /* Le titre, la miniature et le verdict sont repris des archives. */
  historique: [
    { episode: 5, monVote: 'Inès Caron' },
    { episode: 4, monVote: 'Élise Garnier' },
    { episode: 3, monVote: 'Sarah Nguyen' },
    { episode: 2, monVote: 'Julien Mercier' },
    { episode: 1, monVote: 'Marc Olivier' }
  ],

  /* ---------- Questions déjà posées par le spectateur ---------- */
  mesQuestions: [
    { texte: 'Peut-on vraiment se reconstruire une image après un échec public ?',
      episode: 5, statut: 'posee' },
    { texte: 'Les plateformes ont-elles une responsabilité dans la pression ressentie ?',
      episode: 4, statut: 'moderee' }
  ],

  /* ---------- Questions du public affichées pendant le direct ---------- */
  questionsPublic: [
    { auteur: 'Sofia M.',   texte: 'Peut-on parler de sacrifice quand on a choisi son métier ?' },
    { auteur: 'Karim B.',   texte: 'Et ceux qui n\'ont pas le luxe de choisir ?' },
    { auteur: 'Élodie T.',  texte: 'La réussite d\'une génération est-elle la même que celle de la précédente ?' },
    { auteur: 'Marc L.',    texte: 'Comment on sait qu\'on est allé trop loin ?' }
  ]
};
