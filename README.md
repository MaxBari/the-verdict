# THE VERDICT — application de démonstration

Application compagnon d'une émission de débat : sondages en direct, questions du
public, vote final et verdict. Version de démonstration, 100 % fonctionnelle,
avec des données fictives.

---

## 1. Ce qu'il y a dedans

| Écran | Contenu |
|---|---|
| **Connexion / Inscription** | Factice : n'importe quel e-mail et mot de passe ouvrent l'application. |
| **Accueil** | L'émission de ce soir, les intervenants (avec photo et fiche détaillée), le prochain débat. |
| **Direct** | Le déroulé du débat en 8 étapes : sondage d'ouverture → sondage → à vous la parole → 2 sondages → sondage de clôture → vote final → **résultat final**. |
| **Replays** | Les 5 débats précédents avec leur miniature ; la fiche montre le verdict du public (photo de l'intervenant désigné) et l'évolution de l'opinion. |
| **Calendrier** | Décembre 2026 / Janvier 2027, « ce soir » mis en avant, rappel activable. |
| **Mon espace** | Profil, statistiques (votes, participations, bons verdicts), historique des votes, questions envoyées et leur statut. |

Les quatre fonctionnalités du dossier sont toutes interactives :

1. **Sondage en direct** — on touche une réponse, elle se remplit en bordeaux
   et les pourcentages s'affichent. Le compteur de votes augmente tout seul,
   comme si le public votait au même moment.
2. **À vous la parole** — après le premier sondage du débat, « Continuer »
   lance la transition animée « À VOUS LA PAROLE », puis on rédige une
   question (200 caractères max) : elle part « en modération » et passe à
   « sélectionnée » au bout de quelques secondes.
3. **Vote final** — on désigne l'intervenant le plus convaincant (photos,
   bouton « Voter », compteur de votes en direct).
4. **THE VERDICT** — « Découvrir le verdict » lance la transition animée
   (les rubans balaient l'écran, le logo apparaît), puis le gagnant, le
   classement et la comparaison des réponses avant / après le débat.

Les petits points sous le bandeau, dans l'onglet Direct, indiquent l'étape en
cours ; toucher un point déjà passé permet de revenir en arrière.

Les réponses sont enregistrées dans le navigateur : on peut quitter
l'application et la retrouver au même endroit. Pour tout remettre à zéro avant
une présentation : **Mon espace → Réinitialiser la démonstration** (ou le
bouton ⓘ en haut à droite).

---

## 2. Tester sur son ordinateur (Mac)

Depuis le dossier du projet :

```bash
python3 -m http.server 8787 --directory the-verdict
```

Puis ouvrir <http://localhost:8787>. Dans Safari ou Chrome, le mode
« inspecteur » permet de simuler un iPad (Développement → Entrer en mode
responsive sur Safari).

## 3. Tester sur un téléphone Android du même réseau Wi-Fi

Lancer le serveur ci-dessus, récupérer l'adresse IP du Mac :

```bash
ipconfig getifaddr en0
```

Puis ouvrir `http://<adresse-ip>:8787` dans Chrome sur le téléphone.
(Le Mac et le téléphone doivent être sur le même Wi-Fi.)

---

## 4. Mettre en ligne pour l'iPad

> **Version en ligne actuelle :** <https://maxbari.github.io/the-verdict/>
> (GitHub Pages, dépôt `MaxBari/the-verdict`). Pour la mettre à jour après une
> modification : `git add -A && git commit -m "Mise à jour" && git push`
> depuis le dossier `the-verdict`.

Pour que l'application s'ouvre **depuis l'écran d'accueil de l'iPad**, il faut
une adresse en `https`. Le plus simple, sans ligne de commande :

### Option 1 — GitHub Pages (recommandé, gratuit, le lien reste en ligne)

1. Créer un compte sur <https://github.com> (ou se connecter).
2. Bouton **+** en haut à droite → **New repository**. Nom : `the-verdict`,
   visibilité **Public**, ne rien cocher d'autre → **Create repository**.
3. Sur la page du dépôt vide, cliquer le lien **uploading an existing file**.
4. Dans le Finder, ouvrir le dossier `the-verdict`, **sélectionner tout son
   contenu** (`index.html`, `css`, `js`, `img`, `fonts`, `icons`,
   `manifest.webmanifest`, `sw.js`…) et le glisser dans la page.
   Attention : glisser le *contenu* du dossier, pas le fichier `.zip`
   (GitHub ne le décompresse pas). Puis **Commit changes**.
5. Onglet **Settings** → **Pages** → *Source* : **Deploy from a branch** →
   *Branch* : **main** et **/ (root)** → **Save**.
6. Après une à deux minutes, l'adresse est
   `https://<pseudo-github>.github.io/the-verdict/` — c'est le lien à
   transmettre.

Le dépôt est public : les fichiers de la démo sont visibles par qui connaît
l'adresse. On peut le supprimer après la présentation
(Settings → tout en bas → Delete this repository).

### Option 2 — Cloudflare Pages (gratuit, glisser-déposer du zip)

1. Créer un compte sur <https://dash.cloudflare.com>.
2. Menu **Workers & Pages** → **Create** → onglet **Pages** →
   **Upload assets** (les libellés peuvent varier légèrement).
3. Nommer le projet `the-verdict`, glisser `the-verdict.zip`, puis
   **Deploy site**.
4. L'adresse est du type `https://the-verdict-xxx.pages.dev`.

### Netlify Drop

Fonctionne sur le même principe (<https://app.netlify.com/drop>), mais un
compte tout juste créé peut être suspendu automatiquement par les contrôles
anti-abus de la plateforme. Préférer les deux options ci-dessus.

Aucune configuration de serveur n'est nécessaire : ce sont des fichiers
statiques (HTML, CSS, JS, images).

---

## 5. Installer sur l'écran d'accueil de l'iPad

Sur l'iPad, dans **Safari** (cela ne fonctionne pas depuis Chrome sur iOS) :

1. Ouvrir l'adresse `https://…` de l'application.
2. Toucher le bouton **Partager** (le carré avec une flèche vers le haut).
3. Choisir **« Sur l'écran d'accueil »**, puis **Ajouter**.

L'icône THE VERDICT apparaît sur l'écran d'accueil. En la touchant,
l'application s'ouvre **en plein écran, sans barre de navigateur** — elle se
comporte comme une application classique.

Un *service worker* met les fichiers en cache au premier chargement :
une fois l'application ouverte une première fois, elle continue de fonctionner
même sans connexion. Pratique si le Wi-Fi de la salle est capricieux — mais il
vaut mieux l'ouvrir une fois sur place avant de présenter.

---

## 6. Déroulé conseillé pour la présentation

1. Ouvrir l'application depuis l'écran d'accueil → écran **THE VERDICT**.
2. **Se connecter** (n'importe quoi dans les champs).
3. **Accueil** : présenter l'émission du soir et les intervenants (toucher une
   fiche pour voir le détail).
4. **Direct** : dérouler les étapes avec le bouton « Continuer ».
   - répondre au **sondage d'ouverture** → les pourcentages s'affichent ;
   - après le sondage suivant, « Continuer » → transition **À VOUS LA
     PAROLE**, puis **envoyer une question** → elle est « sélectionnée » après
     quelques secondes ;
   - enchaîner les sondages ;
   - **voter** pour un intervenant, laisser le compteur tourner un instant ;
   - **Découvrir le verdict** → transition THE VERDICT, gagnant, classement,
     évolution de l'opinion.
5. **Replays** : ouvrir un ancien débat.
6. **Calendrier** : changer de mois, activer un rappel.
7. **Mon espace** : montrer que le vote et la question du soir s'y retrouvent.

Pour recommencer : **Mon espace → Réinitialiser la démonstration**.

---

## 7. Organisation des fichiers

```
the-verdict/
├── index.html              structure des écrans, rubans et icônes SVG
├── css/app.css             toute la charte graphique
├── js/data.js              toutes les données fictives (facile à modifier)
├── js/app.js               navigation, votes, résultats, transition
├── fonts/                  polices embarquées (fonctionnent hors ligne)
├── img/                    photos des intervenants et miniatures des émissions
├── icons/                  icônes de l'application
├── manifest.webmanifest    nom, icône et mode plein écran de l'application
└── sw.js                   mise en cache pour le fonctionnement hors-ligne
```

**Pour changer le contenu** (thème du débat, intervenants, questions,
pourcentages, archives, calendrier), tout est dans `js/data.js` : c'est un
fichier de données commenté, sans code à toucher. Pour remplacer une photo,
il suffit de déposer la nouvelle image dans `img/` sous le même nom.

---

## 8. Charte graphique

- Deux ambiances, comme sur les visuels du dossier :
  - **ivoire** `#F3E9DD` pour la connexion, l'accueil et les sondages, avec
    boutons et accents **bordeaux** `#6B1022` → `#7E162B` ;
  - **bordeaux** (le même que les rubans) pour les pages où le public agit
    ou consulte — « À vous la parole », vote final, résultat final, replays,
    calendrier, mon espace — avec titres, boutons et cadres de texte ivoire.
  Le choix se fait dans `js/app.js` (fonction `estBordeaux`) et les couleurs
  dans `css/app.css` (section 23).
- Rubans fins en haut et en bas de chaque écran, avec une ombre légère sous
  celui du haut ; leur liseré est doré sur les pages bordeaux.
- Logo en **Montserrat** gras italique, titres en **Playfair Display**
  italique, interface en **Inter**.
- Boutons « pilule » : pleins bordeaux (action principale, réponse choisie)
  ou en contour bordeaux sur ivoire.

---

## 9. Crédits des images et polices

- **Photo de l'animatrice** : « Nabilla Benattia 2023 (cropped) », par
  Gilzetbase, Wikimedia Commons, licence
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr),
  recadrée. La licence couvre le droit d'auteur de la photo, pas le droit à
  l'image de la personne : c'est adapté à une présentation en classe, pas à
  une diffusion publique ou commerciale. Le crédit figure aussi dans
  l'application (bouton ⓘ).
- **Portraits des intervenants** : visages générés par ordinateur
  (thispersondoesnotexist.com), ces personnes n'existent pas. Ils sont
  détourés et incrustés devant le décor du plateau (visuel du dossier,
  flouté) pour donner l'impression d'une photo prise pendant l'émission.
- **Miniatures des émissions et visuel du plateau** : recadrés à partir des
  visuels du dossier de présentation du projet.
- **Polices** : Montserrat, Playfair Display et Inter, licence SIL Open Font
  License.

---

*Les intervenants, questions, statistiques et émissions de cette application
sont fictifs. Aucune donnée n'est envoyée sur Internet : les réponses restent
dans le navigateur de l'appareil.*
