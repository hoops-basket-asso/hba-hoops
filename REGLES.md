# Hoops Stats — le mémo des règles

*Hoops Basket Association · mis à jour le 18 novembre 2026*

Ce mémo dit comment les stats sont calculées, pourquoi on a fait ces choix, et ce qu'il faut savoir pour faire vivre l'appli. Il sert à deux choses : répondre aux questions des joueurs, et permettre à quelqu'un de reprendre le projet sans tout redécouvrir.

La version courte, pour les joueurs, est aussi dans l'appli : onglet Stats, bouton « Comment c'est calculé ».

---

## 1. Le principe

- **La base garde les faits** : qui a marqué, qui a fait la passe, les fautes, qui était sur le terrain et combien de temps.
- **Le code fait les calculs** : note, classement, trophées, badges. Tout est recalculé à chaque affichage à partir des faits.
- Conséquence : si on change une règle, tout l'historique se recalcule tout seul. Rien n'est à corriger à la main.
- **Seules les décisions annoncées sont figées** dans la base : le joueur du mois, une fois proclamé, ne change plus.

On ne compte que ce qui se constate à la table de marque. Les tirs ratés, les rebonds et les interceptions ne sont saisis que les dimanches en « stats enrichies », à deux à la table (voir plus bas). Pas de contres ni de ballons perdus.

---

## 2. La note sur 10

C'est le chiffre central. Il sert au classement de la saison (le ladder), au MVP du jour et au joueur du mois.

Chaque part est notée sur 10, en comparant le joueur au meilleur de la période. La note est la somme des parts, chacune avec son poids.

### Sur la saison (et sur un mois)

| Part | Poids | Ce qu'elle mesure |
|---|---|---|
| Attaque : volume | 20 % | Total de points + 1,5 × passes décisives |
| Attaque : efficacité | 15 % | La même chose pour 10 minutes sur le terrain |
| Poids dans l'équipe | 20 % | Ce qu'il produit, rapporté aux points de son équipe, dimanche par dimanche |
| Défense | 10 % | Points encaissés par son équipe en 10 minutes quand il est sur le terrain |
| Victoires | 15 % | Part de matchs gagnés, au prorata du temps passé sur le terrain |
| Régularité | 20 % | Dimanches présents sur dimanches joués |

### Sur une séance

| Part | Poids |
|---|---|
| Attaque (points + 1,5 × passes du jour) | 35 % |
| Poids dans l'équipe | 25 % |
| Défense | 10 % |
| Victoires | 15 % |
| Régularité (10 pour tout le monde ce jour-là) | 15 % |

### Les détails qui comptent

- **Une passe vaut 1,5 point.** Elle crée un panier sans qu'on la voie au score.
- **L'efficacité à la minute** ne s'applique qu'à partir de 30 minutes chronométrées. En dessous, on revient au calcul par match.
- **Techniques et antisportives** : on retire 2 × leur nombre ÷ matchs joués. Une technique en 20 matchs coûte 0,1 point. Les fautes ordinaires ne comptent pas.
- **La défense est « prudente »** : tant qu'un joueur a peu de minutes, son chiffre est ramené vers la moyenne du groupe. Un bon dimanche isolé ne pèse pas autant que dix.
- **La note du jour** n'est donnée qu'à partir de 3 matchs joués.

### Qui est classé au ladder

Il faut avoir été présent **au moins un dimanche sur deux** et avoir joué un minimum de matchs (la moitié des matchs du joueur le plus présent, entre 3 et 10). Les autres apparaissent grisés, hors classement.

### Pourquoi ces poids

- On voulait un **classement de performance pour les joueurs réguliers** : d'où les 20 % de régularité.
- Le **volume** a été ajouté pour qu'un joueur efficace sur peu de minutes ne passe pas devant ceux qui portent leur équipe tous les dimanches.
- L'**efficacité à la minute** corrige la rotation : certains jouent 6 minutes par match, d'autres 8.
- La **défense** donne une place à ceux qui marquent peu mais font gagner.
- La **victoire** reste à 15 % : sur un dimanche, elle dépend beaucoup du tirage des équipes.

**Règle de conduite : on ne touche plus aux poids avant la 10e journée.** Chaque changement déplace des joueurs sans qu'ils aient joué, et le classement perd la confiance du groupe.

---

## 3. Les deux formules du dimanche

Le marqueur choisit la formule à l'étape « Équipes », avant de les former. L'appli conseille la bonne selon le nombre de présents.

**Rotation à 3 équipes** (16 présents et plus)
- Matchs à 12 points ou 9 minutes, le gagnant reste.
- 2 lancers francs à la 6e faute d'équipe, puis le compteur repart à zéro.

**Match à 100 points** (12 à 15 présents)
- 2 équipes, 4 quart-temps. Un quart-temps s'arrête quand une équipe atteint le palier : 25, 50 (mi-temps), 75, puis 100 (fin du match). Le score s'additionne d'un quart-temps à l'autre.
- Collective annoncée à la 5e faute d'équipe, puis 2 lancers francs à chaque faute à partir de la 6e, jusqu'à la fin du quart-temps. Les fautes d'équipe repartent à zéro à chaque quart-temps.
- Pas de temps limite. Le chrono sert seulement à compter le temps de jeu de chacun : il part à la première action et se met en pause avec ⏸.
- Le cinq de départ est demandé à chaque quart-temps.
- Pour les stats, chaque quart-temps compte comme un match (victoire, minutes, impact).
- Une séance lancée par erreur en rotation peut passer en match à 100 tant que seules deux équipes jouent : options « ⋯ » de la table de marque.

---

## 4. La table de marque sur PC et les stats enrichies

**Sur un écran large** (PC, à partir de 1200 pixels de large), la table passe en trois colonnes : une équipe de chaque côté, le score, le chrono et le journal au centre. Chaque joueur a ses boutons en accès direct : panier à 2, à 3, lancer réussi, lancer raté, faute. Le téléphone garde l'écran habituel.

Raccourcis clavier : **Espace** lance ou arrête le chrono, **Retour arrière** annule la dernière action.

**Les stats enrichies** se cochent au lancement de la séance (ou dans le menu ⋯ pendant le match). Elles sont prévues pour deux personnes à la table : une qui regarde et annonce, une qui saisit.

- **Tir raté** : un bouton « 2 » et un bouton « 3 » en pointillés à côté des paniers.
- **Rebond** : après chaque tir raté, et après le dernier lancer franc raté de la série (le second en général ; le seul quand le panier a été marqué sur la faute, « and one » ; jamais après une technique ou une antisportive, puisque le ballon est rendu), l'appli demande « Qui prend le rebond ? » et montre les dix joueurs sur le terrain. Un clic suffit : l'appli sait toute seule s'il est offensif ou défensif, selon l'équipe du joueur. Si on enchaîne sur une autre action, la question disparaît et le rebond n'est pas compté. Le tireur peut prendre son propre rebond (offensif).
- **Tir sorti ou airball** : sous la question du rebond, un seul bouton « Ballon sorti · airball ». Le tir est ainsi « suivi » dans le rapport de table, sans rebond pour personne.
- **Contre** (niveau Complet) : rare, donc pas sur l'écran principal. On touche le nom du contreur, puis « CTR ». La question du rebond reste ouverte. Le contre est affiché, il n'entre pas dans la note.
- **Interception** : dans la fiche du joueur (« ⋯ » ou clic sur son nom).

Ce qu'on en tire : le pourcentage de réussite au tir (à partir de 5 tirs sur un dimanche, 20 sur la saison), les rebonds offensifs et défensifs, les interceptions.

**Les garde-fous**
- Ces chiffres ne portent que sur les dimanches où le mode était activé. Les paniers des autres dimanches n'entrent pas dans le pourcentage.
- Trois niveaux de saisie, choisis au lancement et modifiables en séance : **Simple** (points, passes, fautes), **Tirs** (+ tirs ratés), **Complet** (+ rebonds, interceptions et contres). Dans les données : `rich` absent, `rich` + `richReb:false`, `rich` + `richReb:true`.
- Table PC : la ligne du joueur porte les paniers, les ratés, les lancers et la faute. Un clic sur le nom ouvre seulement le reste : technique, antisportive, remplacement, et au niveau Complet l'interception (« INT ») et le rebond oublié (« REB », offensif ou défensif selon l'équipe du dernier tir raté).
- Balles perdues (niveau Complet) : après une interception, l'appli demande à qui le ballon a été pris. Pour un marcher ou une passe dehors, bouton « BP » dans la fiche du joueur. Elles sont comptées et affichées, sans entrer dans la note.
- Sur grand écran, la table s'agrandit pour occuper la fenêtre (base 1366 × 740, jusqu'à × 2). Elle ne rétrécit jamais.
- Le niveau de saisie est noté sur chaque match (`lvl`). S'il change en cours de séance, l'adresse au tir ne porte que sur les matchs suivis, et le dimanche n'entre pas dans les moyennes de rebonds.
- Un compteur de saisie (paniers, ratés ; rebonds et vols au niveau Complet) s'affiche sous le score. Il alerte quand il y a moins de ratés que de paniers.
- Guidage des lancers (écran large) : une faute qui donne des lancers ouvre « qui tire ? », puis Réussi / Raté lancer par lancer. Un seul lancer si le panier a été marqué sur la faute (saisir le panier **avant** la faute). Un premier lancer saisi à la main fait proposer le second.
- Technique ou antisportive : 2 lancers pour l'adversaire, tireur au choix dans toute l'équipe, pas de rebond, possession rendue. Sur grand écran, « 2 lancers · qui tire ? » s'ouvre tout seul.
- Double technique ou antisportive (une de chaque côté sur la même action, saisies à moins de 15 s d'écart) : les fautes s'annulent, pas de lancers. L'appli le dit dans la confirmation de la seconde. La carafe reste due pour chaque technique.
- **Deux techniques dans le même match** : le joueur est exclu jusqu'à la fin de ce match et doit être remplacé, seulement si son équipe a un remplaçant sur le banc. L'appli l'annonce dans la confirmation de la 2e technique et le rappelle tant qu'il est sur le terrain. Sans remplaçant (équipe à 5), il reste en jeu. Les antisportives ne comptent pas dans ce total.
- **Mauvaise affiche au match** : tant qu'aucune action n'est saisie, « Pas les bonnes équipes ? » sous le score change les deux équipes du match. Équipes, présents et niveau de saisie ne bougent pas. « Annuler le lancement » garde aussi présents et équipes.
- **Vérification de fin de match** : en touchant « Fin du match », l'appli signale au plus 3 cas sûrs : 6e faute d'équipe sans lancers, technique ou antisportive sans lancers (hors double faute). « Saisir » ouvre les lancers puis revient à la fin du match. Si c'était voulu (« Pas de lancer » touché pendant le match, ou choix de la table), on valide le vainqueur.
- Un tir raté sur une faute ne se saisit pas : on saisit la faute, puis les lancers.
- Ils n'entrent pas dans la note cette saison : le classement ne doit pas dépendre de la qualité de la saisie du jour.
- Un tir raté oublié gonfle le pourcentage sans que le score le trahisse. À surveiller : sur un dimanche bien saisi, le groupe tourne en général entre 35 et 50 % de réussite.

**Pour s'entraîner** : `https://hoops-basket-asso.github.io/hba-hoops/?mode=test&demo=table` ouvre une séance fictive en cours. Rien n'est envoyé à l'association.

---

## 5. Les autres chiffres

- **Déf.** : points encaissés par l'équipe en 10 minutes quand le joueur est sur le terrain. Plus c'est bas, mieux c'est. Marqué « ≈ » sous une heure de jeu chronométrée. Sur un seul dimanche, c'est surtout un chiffre d'équipe ; il devient personnel au fil de la saison, quand les équipes se mélangent.
- **Impact** : écart de points de l'équipe par 10 minutes quand il joue, moins le même écart quand il est sur le banc. Fiable seulement avec au moins une heure sur le terrain et une heure sur le banc.
- **Lancers francs** : réussis sur tentés, et % de réussite. La carte « Lancers francs » classe par nombre de tentatives (qui va le plus sur la ligne) ; le plus adroit est désigné à partir de 10 tentés sur la saison. La fiche de chaque joueur montre d'où viennent ses points : paniers à 2, à 3, lancers.
- **Championnat** : 2 points par victoire, 1 par défaite, au prorata des minutes jouées dans chaque match.
- **Minutes** : comptées seulement sur les matchs où le cinq de départ ou les remplacements sont saisis. **Saisir le cinq de départ à chaque match est ce qui rend toutes ces stats justes.**
- **Duos** : deux joueurs dans la même équipe sur le même match. La comparaison « ensemble / séparés » demande 15 matchs ensemble et 10 séparés.
- **Combos passe → panier** : chaque passe décisive est rattachée au panier qui la précède. Affichés à partir de 3 passes entre deux joueurs.
- **Équipe du jour** : l'équipe au meilleur bilan du dimanche (% de victoires, puis victoires, puis écart de points). Pas d'équipe du jour en cas d'égalité parfaite.

---

## 6. Les distinctions

### Joueur du mois

- Meilleure note du mois.
- Il faut être présent à 60 % des dimanches du mois et avoir joué 12 matchs (3 par dimanche si le mois compte moins de 4 dimanches).
- Désigné à la fin du mois, puis **figé** : il ne change plus, même si la formule évolue.
- Octobre 2026 : Gilles S. (annoncé avant le passage à la note par minute).

### Trophées de la saison

Sept trophées (liste resserrée le 28/11/2026 : avant il y en avait seize, dont plusieurs en doublon et aux noms de joueurs NBA). Recalculés après chaque dimanche, remis en fin de saison.

| Trophée | Critère |
|---|---|
| 👑 MVP de la saison | N° 1 du ladder |
| 🏀 Meilleur marqueur | Le plus de points par match, présent au moins un dimanche sur deux |
| 🤝 Meilleur passeur | Le plus de passes par match, présent au moins un dimanche sur deux |
| 🎯 Artilleur à 3 points | Le plus de paniers à 3 points |
| 📅 Le plus assidu | Le plus de dimanches de présence |
| 🚀 Meilleure progression | Plus forte hausse de la note entre les deux moitiés de saison (10 matchs dans chaque moitié) |
| 🤍 Fair-play | Vote des joueurs en fin de saison |

Pas de trophée de défense : contres et interceptions ne sont saisis qu'en Complet, le classement serait faussé.

**Ce qu'on remet en vrai.** En fin de saison, trois trophées physiques : le MVP (gravé), la meilleure progression, le fair-play. À mi-saison, un cadeau au « MVP de mi-saison » : le n° 1 du ladder à la dernière séance de janvier.

### Prix voté (prévu pour juin 2027)

- Un seul prix : le **fair-play**. (Le « progrès de l'année » voté est abandonné : il ferait doublon avec la meilleure progression, qui se calcule.)
- Ne sont éligibles que les joueurs sans technique, antisportive ni sanction dans la saison.
- Vote ouvert parmi les joueurs réguliers, on ne vote pas pour soi. Un vote par appareil. Confidentiel : on n'annonce que le gagnant.
- Les règles Firebase sont prêtes ; l'écran de vote reste à construire au printemps.

### Records et 5 du jour (à la place des badges)

Les onze badges ont été retirés le 28/11/2026 : peu regardés, et on ne savait pas ce qu'ils valaient.

- **Ses records** (fiche du joueur) : son meilleur dimanche de la saison aux points, aux passes, à 3 points et à la note du jour, avec la date. Affiché dès deux dimanches joués.
- Quand un record tombe, l'accueil du joueur le dit : « Nouveau record de points : 14. » Le tout premier dimanche ne compte pas comme un record battu.
- **Le 5 du jour** : les cinq meilleures notes du dimanche (3 matchs joués minimum), dans l'ordre des notes. Le MVP officiel du jour, figé à la clôture, y est signalé même si une correction l'a fait passer derrière. Dans les stats du jour et sur l'image du Débrief.
- Rien de tout cela n'entre dans la note. Test : `tests/records.js`.

---

### L'identité d'un joueur sur sa fiche

L'en-tête de la fiche porte trois choses, toutes facultatives et choisies par le bureau dans « Modifier » :

- **Le surnom**, écrit en très grand et très pâle derrière le nom. Sans surnom, c'est le prénom.
- **Une couleur**, parmi 9. Sans choix, c'est la couleur de la saison.
- **Un motif** dessiné maison, parmi 17 (flamme, éclair, couronne, cible, montagne, comète, bouclier, plume, boussole, aimant, diamant, étoile, poing, aile, alvéoles, croix, fusée). Aucun motif n'est repris d'une marque ou d'un personnage.

**Chargement groupé.** Un fichier contenant `playerStyles` (identifiant du joueur → surnom, couleur, motif), chargé par Bureau → Réglages → « Restaurer un fichier », met à jour ces trois champs sur les fiches existantes sans toucher au reste.

**Le profil automatique.** Pour les réguliers (présents à au moins la moitié des dimanches du ladder), l'appli calcule six classements : points par match, passes par match, paniers à 3 points par match, taux de victoires, points encaissés quand il joue, présences. Chacun reçoit le profil où il est le mieux classé, s'il y est dans les 5 premiers : le marqueur, le passeur, l'artilleur, le gagneur, le verrou, le pilier. Un même profil sert 3 fois au plus. Hors des 5 premiers partout : pas de profil. Le profil donne le motif par défaut. Il change tout seul au fil de la saison.

**La couleur de la saison** se règle dans Bureau → Réglages. L'orange du club ne change pas. Cette couleur habille les fiches sans couleur propre.

**La fiche en deux niveaux.** En haut, toujours visibles : rang, note, présences, points, victoires, courbe des points. En dessous, trois volets à ouvrir : Points et tirs, Jeu collectif, Ses records. Le téléphone retient les volets ouverts.

### Le direct (direct.html)

Une page à part, en lecture seule, pour suivre la séance à distance : tableau de score, animation à chaque action marquante (panier, lancer, contre, interception, balle perdue, technique), série en cours, meilleurs marqueur, passeur et équipe de la séance, fil du match, écran de fin de match, écran de fin de séance.

- **Différé de 20 secondes** (réglable : `?delai=30`). Une saisie annulée ou corrigée par la table dans ce délai n'apparaît jamais. Après, l'affichage est recalculé à chaque mise à jour, donc une correction tardive se répercute quand même sur le score et les compteurs.
- La page ne peut rien écrire dans la base et ne charge pas l'appli. Elle lit la séance « en cours » et les joueurs, comme le fait l'appli en consultation.
- Contres, interceptions et balles perdues n'existent que sur les matchs en saisie complète.
- Chaque action a sa scène dessinée (ballon dans le filet, main du contre, ballon qui roule, sifflet). Aucun fichier image ni son : tout est tracé et synthétisé dans la page. Le son est coupé par défaut, bouton « Son » en haut. Le « film du match » montre un trait par panier, à la couleur de l'équipe. En cas de gros retard (téléphone en veille), la page rattrape sans animer.
- `direct.html?rejouer=1` rejoue la dernière séance en accéléré (`&vitesse=40`). `direct.html?src=tests/fixture-2211.json` rejoue le jeu d'essai anonymisé, sans toucher à la base.
- Coût : chaque spectateur lit la séance à chaque action saisie. Compter environ 600 lectures par spectateur et par dimanche, pour un quota gratuit de 50 000 par jour.

## 7. Les images à partager

- **Le résumé de la séance** : équipe du jour, MVP, leaders du jour, résultats, badges.
- **Le ladder** : n° 1, places 2 à 5, remontée de la semaine, un leader par catégorie.
- Rythme conseillé : le résumé le dimanche soir, le ladder le lundi. À partir de janvier, le ladder une semaine sur deux.
- Les deux images affichent la photo du joueur quand elle existe, ses initiales sinon.

---

## 8. Ce qu'il faut faire pour que ça marche

**Chaque dimanche**
- Saisir le cinq de départ de chaque match.
- Recharger l'appli sur le téléphone du marqueur avant de commencer.
- À la clôture, faire la sauvegarde JSON (l'appli la propose). C'est la seule vraie sauvegarde des faits.

**Qui peut faire quoi**
- **Les joueurs** consultent sans compte. « Je suis… » est mémorisé dans leur téléphone seulement.
- **Le marqueur** écrit dans la séance du jour avec son lien, valable jusqu'à 23h59.
- **Le bureau** se connecte par email : corrections, joueurs, photos, trésorerie, sanctions.
- Trésorerie, cotisations et sanctions ne sont visibles que du bureau.

**Les photos**
- Ajoutées par le bureau depuis la fiche du joueur, avec son accord.
- Réduites à 200 pixels sur le téléphone (environ 10 Ko). Retirables à tout moment.
- Elles sont visibles par toute personne qui a le lien de l'appli.

**Deux téléphones sur la même séance**
- L'appli fusionne match par match : la saisie de l'un et la correction de l'autre sont gardées.
- Si les deux modifient le même match au même moment, la plus récente l'emporte.

---

## 9. Pour celui ou celle qui reprendra le projet

- **Une seule appli officielle** : l'appli web, installable sur Android et iPhone depuis le navigateur.
- Code sur GitHub (`hoops-basket-asso/hba-hoops`). Le code est dans `src/` (voir « Code découpé ») ; `python3 build.py` produit `index.html`.
- Base : Firebase (Firestore). Les règles de sécurité sont dans `firestore.rules` et se publient à la main dans la console.
- Tests : dossier `tests/`, 30 scénarios automatiques (table de marque, stats, images, trésorerie, conflits entre appareils). **Tout changement du moteur doit passer la suite complète.**
- L'architecture technique est décrite dans `ARCHITECTURE.md`.
- Les poids de la note sont en tête du code (`NOTE_S` pour la saison, `NOTE_D` pour une séance). Les seuils des trophées sont dans `AWARDS` et `seasonAwardsRaw`.
- Les données réelles ne sont jamais dans le dépôt : il est public.

---

## 10. Ce qui reste fragile

- **Peu de données.** Après 4 dimanches, la défense, l'impact et les duos sont encore incertains. Ils deviennent parlants vers la 10e journée.
- **Un quart des matchs n'a pas de minutes saisies.** Les stats à la minute ne portent que sur les autres.
- **Pas de comptes joueurs.** N'importe qui peut choisir n'importe quel nom dans « Je suis… ». Sans gravité pour consulter, à garder en tête pour le vote.
- **Le projet repose sur peu de personnes.** Ce mémo, le dépôt et les tests sont là pour ça.

**Moyennes par dimanche.** La fiche du joueur et la carte « Ma saison » donnent les points, passes et victoires par dimanche joué. Rebonds, interceptions et balles perdues sont rapportés aux seuls dimanches en saisie complète. Ces moyennes sont informatives et n'entrent pas dans la note.

**MVP annoncé.** Quand le MVP du jour a été annoncé et qu'une correction ultérieure des données change le classement, le bureau peut maintenir le titre (champ `mvp` de la séance). Le joueur garde le titre de MVP du jour, avec la mention « Annoncé le jour même ». Les notes restent celles du calcul et le ladder de saison n'est pas touché.

**Stats avancées : affichage.** Dans la vue d'une séance, la carte « Stats avancées » est visible par tous, avec la liste des matchs suivis en saisie complète (« 4 matchs sur 9 »). Dans les vues mois et saison, elle n'apparaît aux joueurs qu'à partir de 3 dimanches comptant au moins un match suivi en complet. Les colonnes « Tirs % » et « Reb. » du tableau suivent la même règle. Le bureau voit tout, tout de suite, avec la mention de ce seuil. Le bureau dispose aussi d'un « Rapport de table » par séance : niveau tenu par match, rythme de saisie, tirs ratés suivis d'un rebond, passes par panier.

## Matchs suivis en détail (carte du joueur)

- Quand une séance mélange saisie complète et saisie simple, chaque joueur voit, dans « Mon dernier dimanche » et sur sa fiche, un bloc « Matchs suivis en détail » : combien de ses matchs ont été suivis en complet, et ses chiffres sur ces matchs-là seulement.
- Tirs : comptés sur les matchs où les tirs sont notés (niveau « Tirs » ou « Complet »). Rebonds, interceptions, balles perdues, contres : sur les matchs en complet uniquement.
- La case « contres » n'apparaît que si au moins un contre a été saisi dans la séance (avant le 29/11/2026, on ne les saisissait pas).
- En dessous de 8 tirs, le pourcentage est accompagné d'une mise en garde.
- L'image du résumé reprend ces chiffres dans un bandeau « Le zoom » : main chaude (meilleure adresse, 5 tirs tentés au minimum), rebonds, interceptions, contres s'il y en a. Chaque carte rappelle le nombre de matchs suivis ; les ex æquo sont tous cités. Une ligne donne l'adresse générale du jour. Les balles perdues ne sont pas mises en avant sur l'image.
- Image du résumé, ordre de lecture : équipe du jour, MVP (photo, note dans son anneau), leaders du jour avec leur visage, panneau « Le zoom » (matchs suivis, leaders, adresse du jour en barres), résultats sur trois colonnes, fair-play. Les badges du jour n'y figurent plus : ils restent dans l'application. Sans photo, le joueur apparaît avec ses initiales sur sa couleur.

## Le point du mois (bureau)

- Du 24 du mois au 10 du mois suivant, l'accueil bureau affiche « Le point de <mois> est prêt » tant qu'il n'est pas validé. Le bouton « Envoyer le lien » partage un lien direct (`?point=AAAA-MM`) qui ouvre la feuille, après connexion si besoin.
- La feuille tient en trois parties : les participations non réglées de la saison, par personne (« Relancer » prépare un message personnel, « Payé » confirme toutes ses séances dues) ; les cotisations ; les soldes lus sur Qonto, PayPal et en espèces.
- L'application compare le total indiqué à sa caisse calculée. Au-delà de 50 € d'écart, un mot d'explication est demandé avant de valider.
- La validation enregistre le point (`treasury/points`), propose d'envoyer le résumé au bureau, et les autres membres du bureau voient un bandeau « Point validé » jusqu'à ce qu'ils appuient sur « Vu ».
- Le pack peut porter une date prévue pour son solde (formulaire du pack). La sortie est alors placée à cette date sur la courbe de la caisse ; la prévision de fin de saison ne change pas.

## Le point du président (édition mensuelle pour les membres)

- Il vient après le point du mois et s'appuie sur les soldes relevés. Une image et un message WhatsApp sont proposés, déjà remplis : finances (en caisse, reste dû au Hoops, cotisations, avancement du pack, prévision de fin de saison), présences du mois, awards (MVP du mois, meilleur marqueur, meilleur passeur), faits du mois, la suite.
- Faits du mois : seules les sanctions lourdes sont nominatives (suspension, récidive, radiation, ou 3 fautes techniques dans le mois). Les autres techniques sont comptées sans nom. Le bureau peut retirer ou ajouter des lignes.
- « Modifier le contenu » permet de corriger « En caisse » et « Reste dû au Hoops » et d'écrire les trois blocs de texte. Un chiffre différent de celui de l'application est signalé à l'auteur puis au bureau.
- Circuit : préparé par un membre du bureau, validé par un autre (une seule validation suffit), puis « Partager au groupe » envoie l'image et le message ensemble. Toute modification renvoie en validation.
- Le MVP du mois est le même que le joueur du mois de l'accueil (même calcul, même gel).
- Cotisation « close » : sur une cotisation partielle, le bureau peut appuyer sur « Clore » (don, adhérent parti). Le reste n'est plus attendu : il sort des cotisations à rentrer, de la prévision et du point du président. « Rouvrir » annule.
- Les participations non réglées sont données en nombre et en montant (« à recouvrer »), sans formule adressée aux intéressés : ils ne sont pas dans le groupe des membres.
- Le message WhatsApp du point du président ne répète pas les awards (ils sont sur l'image). Il donne : ce qu'il y a en caisse, les prochaines dépenses, la fréquentation moyenne avec la part adhérents / participants et l'écart avec le mois précédent, puis la tendance de fin d'exercice (résultat = caisse prévue en fin de saison − solde de départ). Les titres sont en gras WhatsApp.
- L'image n'utilise aucun texte sous 19 px (sur 1080 px de large) et pas d'émojis.
- Bénéfice net de l'exercice (définition du bureau) : ce que l'association encaisse sur la saison (cotisations, participations, autres recettes) moins toutes ses dépenses de la saison (pack d'heures, frais de compte, matériel, autres). Le barbecue n'y est pas : il se décide le moment venu, selon la caisse. La prévision ajoute aux montants déjà passés les participations attendues (moyenne par séance × dimanches restants), les cotisations encore dues, le solde du pack et les frais à venir.
- Le point du président montre ce bénéfice dans une carte, avec deux barres (entrées de l'année : encaissé / à venir ; sorties : payé / à payer), un bloc participations (encaissées dans le mois, depuis le début, à recouvrer), la fréquentation, et « de mois en mois » (joueurs par séance, matchs joués, participations encaissées) avec l'écart en % sur le mois précédent. La prochaine séance n'est pas annoncée.
- Le point du président tient en deux images de 1080 px de large (WhatsApp réduit les images trop hautes) : 1. la caisse (solde, courbe d'évolution réelle puis prévue, gros mouvements annotés) et l'exercice (bénéfice net prévu, entrées et sorties) ; 2. participations, fréquentation, de mois en mois, awards, faits du mois.
- Début des comptes de l'exercice : le premier dimanche du pack, ou la date saisie dans le formulaire du pack (« Début des comptes de l'exercice »). Participations, frais et comparaisons mensuelles partent de cette date. Un mois entamé après le 7 est marqué d'un astérisque et ses totaux ne sont pas comparés aux suivants.
- Les participations à recouvrer sont détaillées par mois en note. Tous les chiffres portent leur unité (€, joueurs, matchs).
- Un seul chiffre de fin de saison : la caisse prévue, avant barbecue. Le pont l'explique : report de la saison passée (ce qui était déjà en caisse et ne relève pas de l'exercice) + entrées de l'exercice − sorties de l'exercice. Le bénéfice net de l'exercice est la différence entrées − sorties ; report + bénéfice = caisse de fin de saison, et c'est le même chiffre que la fin de la courbe.

## Le détail de la caisse et son journal

- Depuis le point du mois (« D'où vient ce montant ? ») ou la tuile « En caisse » de la trésorerie, une feuille détaille le solde de l'application : solde de départ, cotisations reçues, participations confirmées, autres recettes, dépenses par nature. « Voir » ouvre la page où chaque montant est saisi (cotisations, participations, mouvements). Les soldes déjà tapés dans le point du mois sont gardés pendant ce détour.
- Le solde de départ se modifie depuis cette feuille. Dès qu'un solde existe, un motif est obligatoire. Chaque modification est notée au journal avec le nom de son auteur, la date et l'heure, l'ancien et le nouveau montant.
- Les mouvements ajoutés ou supprimés sont notés au journal de la même façon, sans motif obligatoire.
- Le journal est dans `treasury/ledger.log` (réservé au bureau). Il n'est pas modifiable depuis l'application.
- Sur la courbe du solde, la zone à droite d'aujourd'hui est teintée et marquée « prévision ». Dans « de mois en mois », la carte « Une séance coûte X € · qui la paye ? » montre un tube par mois en euros, avec le coût d'une séance de 2 h en repère, le nombre de participations payées par séance, celui qu'il faut pour payer la séance, et ce qui reste une fois la séance payée : la part des cotisations (cotisations reçues ÷ nombre de séances du pack) puis celle des participations (encaissées pour les séances jouées du mois ÷ nombre de séances). Les participations payées d'avance pour une séance pas encore jouée ne comptent pas dans cette moyenne.
- « Enregistrer ou envoyer les 2 images » : disponible à tout moment dans la feuille du point du président, les deux images partent en un seul geste. Avant validation, elles portent la mention « projet à valider ».
- `tests/edition.js` rejoue le point du président sur onze situations (premier mois, mois entamé, 5 dimanches, changement d'année, pack soldé, exercice déficitaire, mois sans séance, trésorerie vide, fin de saison…) et vérifie à chaque fois que les chiffres se recoupent : report + bénéfice = caisse de fin de saison = fin de la courbe, totaux = somme des lignes, détail à recouvrer = total.

## Participations non réglées : alerte et inscription bloquée

- La règle vaut à partir du 22/11/2026 (constante `DUES_FROM`).
- Le délai est d'un mois, compté depuis le plus ancien impayé du joueur. Pour un impayé antérieur au 22/11, le mois court à partir du 22/11.
- Passé ce délai, deux cas. Si le bureau a relancé le joueur (bouton « Relancer » dans le point du mois), son inscription est bloquée : impossible de le cocher à la préparation ou de l'ajouter par la liste collée. Sinon, l'accueil du bureau indique « relance à faire » et rien n'est bloqué.
- La relance est notée avec la date et le nom de celui qui l'a faite (`treasury/dues`). Elle n'est notée que si le message est parti ou a été copié.
- Dès que les participations sont marquées payées, l'alerte et le blocage disparaissent.
- Les noms n'apparaissent que pour le bureau. Dans le point du président, la ligne est sans nom : « N inscription(s) bloquée(s) pour participations non réglées ».
- Test : `tests/impayes.js`.

## Qui regarde le direct (audience)

- Chaque appareil qui ouvre `direct.html` écrit une fiche `liveViews/{jour_identifiant}` : `{day, first, last, live}`. Aucun nom, aucun compte : l'identifiant est tiré au hasard et gardé sur l'appareil pour la journée.
- Un signal part à l'ouverture, puis une fois par minute tant que la page est à l'écran. `live` compte les minutes passées devant une séance en cours. La rediffusion ne compte pas.
- Le bureau lit le résultat dans Réglages, carte « Qui regarde le direct » : appareils, ceux qui ont vu du jeu, ceux restés 5 minutes ou plus, durée moyenne, pic, et « en ce moment » le jour même.
- Il faut publier la règle `liveViews` de `firestore.rules`. Tant qu'elle ne l'est pas, le direct marche comme avant et rien n'est compté.
- Limites : un même joueur sur deux appareils compte deux fois ; la table et le bureau comptent s'ils ouvrent le direct ; n'importe qui peut gonfler le chiffre en ouvrant plusieurs navigateurs.

## La table de marque sur tablette

- Tablette tenue en paysage (écran de 900 à 1199 px de large, tactile) : pendant la saisie, la page est dessinée sur 1200 px et réduite à l'écran. On a la table en trois colonnes, comme sur PC. Les boutons sont plus petits que sur PC (environ 30 × 41 px sur un écran de 1024 px).
- En portrait, la tablette garde l'écran du téléphone (deux colonnes) et un message conseille de la tourner.
- Hors de la table, la page reprend sa largeur normale. Téléphones et PC ne sont pas concernés. Test : `tests/tablette.js`.

## Zones de tir (à l'essai)

- Option à cocher sous le niveau **Complet** (au lancement ou dans le menu ⋯) : « Zones de tir ». Décochée par défaut. Elle ne joue que sur PC ou tablette en paysage.
- Après chaque tir saisi (réussi ou raté), le bandeau du bas demande d'où il a été pris : à 2 points **Raquette** ou **Mi-distance** ; à 3 points **Corner**, **45°** ou **Axe**. La question s'ajoute au bandeau de la passe ou du rebond.
- Ce n'est jamais bloquant : le tir est déjà compté. Sans réponse dans les 15 secondes, ou si une autre action arrive, le tir reste sans zone.
- Dans les données : `zones:true` sur la séance, et `z` (`r`, `m`, `c`, `w`, `t`) sur l'action `pt` ou `miss`.
- Restitution : un demi-terrain avec réussis / tentés par zone, sur la fiche du joueur (« Matchs suivis en détail ») et dans les stats du jour. Il n'apparaît que si au moins un tir a une zone, et il dit toujours sur combien de tirs la zone a été notée.
- Les zones n'entrent dans aucune note. Test : `tests/zones.js`.

## L'accueil du joueur identifié

- En tête : « Bonjour Prénom », son surnom s'il en a un, et une phrase tirée de son dernier dimanche (victoires, points, passes), sans jugement. S'il n'a pas joué, la phrase le dit.
- Trois raccourcis : « Mon dimanche » (descend à la carte), « Ma saison » (sa fiche), « Classement ». Pendant une séance, « Le direct » s'ajoute.
- Les chiffres de ses cartes montent jusqu'à leur valeur une fois par visite, sauf si l'appareil demande moins d'animations.
- Pour qui ne tient pas la table, la liste des inscrits est repliée dans « Prochaine séance » : la carte « Séance préparée » ne s'affiche plus en double.
- Le temps de jeu de « Mon dernier dimanche » est donné à la seconde (« 23 min 40 s »). Test : `tests/accueil.js`.

## Les images à partager (refonte du 28/11/2026)

- **Le Débrief** (ancien « résumé », renommé le 28/11/2026 ; le résumé en texte a été retiré, on ne partage plus que les images) : le podium des équipes (une marche par équipe, à sa couleur), le MVP en carte penchée avec sa note en très grand, les leaders en médaillons, le zoom, « les chiffres du jour » (points marqués, match le plus serré, le plus large), les résultats avec une barre de duel aux couleurs des équipes.
- **Le ladder** : le podium des trois premiers (visage, note sur la marche), puis la course de la 4e à la 10e place, la remontée de la semaine et les leaders de la saison.

## Le texte du point du président (réécrit le 28/11/2026)

Le message WhatsApp accompagne les deux images sans les répéter : la caisse et le solde du pack, ce que coûte une séance et qui la paye, ce qui reste à recouvrer, la caisse prévue en fin de saison. Pas de liste, pas de fréquentation ni d'awards (ils sont sur les images).

## Après la séance : corriger, puis valider le MVP

- **Journal des matchs** (Stats → le dimanche → Équipes, bureau, séance close) : on tape une ligne pour changer le joueur, la valeur du panier ou la supprimer. Le bouton « + Ajouter une action oubliée » ajoute un panier à 2 ou à 3, un lancer réussi ou raté, une passe décisive ou une faute, pour un joueur de l'un des deux effectifs du match.
- L'action ajoutée se place à la fin du match et porte la mention « ajoutée après coup » (`added:true`). Les stats se recalculent aussitôt.
- Le vainqueur enregistré ne change jamais tout seul. Si un panier ajouté fait passer le perdant devant, l'appli le signale et renvoie vers « ✎ Résultats ».
- **Le MVP du jour** est la meilleure note du dimanche et suit les corrections tant qu'il n'est pas validé. Sur la page du Débrief, le bureau le valide d'un bouton quand les corrections sont faites : il est alors figé (`mvp`, `mvpAt`, `mvpBy`) et ne change plus. « Annuler » le remet en suivi.
- Ordre conseillé le dimanche : clôturer, corriger, valider le MVP, partager le Débrief. Test : `tests/apres.js`.

## La page Trésorerie alignée sur le point du président (28/11/2026)

- Les deux disent maintenant la même chose. La troisième tuile s'appelle « Fin de saison » et donne la caisse prévue **avant le barbecue** (avant : une « Prévision » après barbecue, différente du chiffre publié).
- La courbe s'arrête sur ce même chiffre, sans la marche du barbecue. Elle part de ce qui est réellement en caisse aujourd'hui.
- Sous la courbe : « D'ici la fin de saison » (en caisse, entrées attendues, sorties prévues, caisse de fin de saison, avec le report de la saison passée et le bénéfice de l'exercice) et « Une séance coûte X € · qui la paye ? ».
- Le barbecue et le matériel restent dans le volet « Projection fin de saison », qui montre l'affectation de l'excédent.
- **Correction de la prévision.** La moyenne de participations par séance ne compte plus que les séances jouées, et une participation payée d'avance pour un dimanche à venir n'est plus attendue une seconde fois. Avant, les deux gonflaient la prévision. Test : `tests/tresoaligne.js`.

## Les deux dates de la prévision (29/11/2026)

- **Fin juin** : le dernier dimanche de juin (27 juin 2027). C'est la caisse a priori disponible au moment de décider du barbecue, qui a lieu le premier ou le deuxième week-end de juillet. Chiffre toujours donné « avant le barbecue ».
- **Fin du pack** : le dimanche où la 50e séance du pack sera jouée, à raison d'un dimanche par semaine hors dimanches de relâche du calendrier (`packEnd()`). Aujourd'hui : le 26 septembre 2027. C'est l'horizon de toutes les prévisions : la courbe, le pont, le bénéfice net et le texte du point du président s'arrêtent là. Chiffre donné « barbecue à déduire ».
- On ne parle plus de « fin de saison » pour la caisse : la formule laissait croire que le barbecue venait après. Chaque chiffre prévu porte sa date.
- La page Trésorerie montre « Fin juin » dans la troisième tuile, les deux dates sous la courbe, et ce qu'il resterait à la fin du pack avec l'enveloppe barbecue du budget.
- Si un dimanche est marqué « relâche » dans le calendrier, la fin du pack recule d'une semaine.

## Le contre compte le tir contré (29/11/2026)

- En Complet, quand on saisit un contre sans avoir saisi le tir juste avant, l'appli demande « qui a été contré ? » avec les joueurs adverses sur le terrain. Le choix ajoute un tir à 2 points raté (bouton « Tir à 3 points » si besoin) juste avant le contre, marqué `blocked:true`, puis propose le rebond.
- Si le tir raté vient d'être saisi, rien ne change : le contre s'ajoute seul.
- « Je ne sais pas » garde le contre seul. Sans réponse en 15 secondes, idem.
- Pourquoi : le 29/11, 5 contres sur 6 n'avaient pas de tir en face ; le joueur contré gardait un pourcentage au tir trop flatteur. Test : `tests/contre.js`.

## La photo de la salle (30/11/2026)

- Une photo du Hoops Factory d'Aubervilliers (la charpente et le panier, recadrée pour ôter les logos de la salle et les personnes) sert de décor : le bandeau du « Bonjour » sur l'accueil du joueur, et l'en-tête des images du Débrief et du ladder.
- Deux versions, dans `img/` : `terrain-sombre.webp` (couleurs naturelles assombries, thème sombre et images partagées) et `terrain-clair.webp` (crème et orange, thème clair). Moins de 50 Ko chacune, gardées hors ligne par le service worker.
- Si la photo ne se charge pas, l'accueil et les images s'affichent comme avant, sans elle.
- En-tête de page (ajouté le 30/11/2026 au soir) : Stats (« Les stats »), Joueurs (« L'effectif ») et Bureau (« Le bureau », sur Discipline, Trésorerie et Réglages) ont un petit en-tête photo avec le nom de la page. Même fichier que l'accueil, cadré différemment selon la page : aucun poids en plus. Sur PC, il prend toute la largeur.
- Sur Joueurs, le titre « Joueurs 51 » disparaît pour ne pas doublonner l'en-tête ; le nombre reste à côté du bouton « + Ajouter » et dans les filtres.
- Toujours pas de photo sur la table de marque, le direct, le Débrief (ses images en ont déjà une), les fenêtres et le mode démo.

## Charte graphique : harmonisation du 30/11/2026

- **Icônes au trait.** Les émojis de l'interface (trophées, alertes, amendes, boutons…) s'affichent en icônes au trait, du même style que la barre du bas, avec une couleur de sens : or (MVP, trophées), orange (jeu), vert (validé), ambre (attention), rouge (problème). La conversion se fait à l'affichage (`iconify`) : les images partagées et les messages WhatsApp gardent leurs émojis.
- Les émojis écrits par les joueurs (surnoms, notes) ne sont jamais convertis : `esc()` les marque d'un caractère invisible, retiré des champs de saisie pour ne rien enregistrer en plus.
- **Texte** : plus de tailles à demi-pixel (10,5 / 11,5 / 12,5 / 13,5 px arrondis).
- **Arrondis** : trois familles. Petits éléments 8 px, cartes 12 à 14 px, grands blocs 18 px ; pilules et boutons ronds inchangés ; les barres gardent leurs petits arrondis.
- Contrôle : captures avant / après de 14 écrans en téléphone sombre, téléphone clair et PC, comparées une à une. Test : `tests/icones.js`.

## Charte mate (30/11/2026)

- Plus de dégradés brillants ni de halos : boutons, cartes du n°1 et du MVP, podium et puces actives sont en aplat, dans un orange un peu plus profond (`--accent-fill`, #C75720) qui garde un texte blanc lisible (contraste 4,4).
- Les tuiles mises en avant (la note, « En caisse », la séance) passent en teinte légère : fond orangé discret, chiffre en orange. L'orange plein reste pour l'action principale et le n°1.
- Thème sombre un peu moins bleuté : fond #0F1114, cartes #171A1E.
- Les images à partager (Débrief, ladder, bilan) ne changent pas.

## Lisibilité des chiffres et envie de revenir (30/11/2026)

**Le calcul de la note ne change pas.** Seul l'affichage change, pour que les notes d'octobre et de novembre restent comparables.

- **Par dimanche d'abord.** Les moyennes s'affichent par dimanche joué (la durée d'un match change avec la formule du jour), avec toujours le nombre de dimanches à côté. Le total passe au second plan.
- **Niveau de la note.** 8,5 et plus : Énorme · 7,0 à 8,4 : Très bon · 5,5 à 6,9 : Solide · 4,0 à 5,4 : Correct · moins de 4 : En rodage. Le mot n'apparaît que sur les cartes du joueur lui-même (Ma saison, Mon dernier dimanche, sa carte à partager). Dans les classements publics et la liste des joueurs, seule une pastille de couleur douce, jamais rouge.
- **Ladder.** Chaque ligne : points et passes par dimanche, puis dimanches joués et % de victoires. En haut, une ligne de résumé (matchs, points, joueurs, techniques) et la légende des flèches (places gagnées ou perdues depuis le dimanche précédent). Hors classement, chaque joueur voit ce qui lui manque pour entrer.
- **« Fair-play » devient « Techniques »** dans les tuiles : la tuile compte des fautes techniques, le mot disait l'inverse.
- **Vocabulaire joueur.** Les puces M1, M2… et la mention « Saisie partielle » restent côté bureau. Les joueurs lisent « Stats détaillées sur 2 matchs sur 4 » et une ligne discrète dans les stats avancées.
- **Liste des joueurs.** À droite, la note de saison et le rang au ladder (ou « non classé ») au lieu des points cumulés.
- **Trésorerie.** Une phrase-verdict en tête de « La caisse » : on tient jusqu'à la fin du pack, avec la marge, ou ce qui manque.
- **Accueil.** Le détail des tirs du dernier dimanche est rangé dans « Le détail ». « Mon meilleur dimanche » s'affiche sous l'objectif.
- **Fiche joueur.** « Sa note, dimanche par dimanche » (courbe avec la moyenne des joueurs notés ce jour-là ; il faut 3 matchs joués pour être noté), « D'où vient sa note » (5 parts sur 10 avec leur poids, le trait = moyenne des classés, un point fort et une marge de progrès), « Ses duos » (duo gagnant et partenaire le plus fréquent, à partir de 8 matchs ensemble). Le volet « Points et tirs » est ouvert à la première visite.
- **Série.** « 🔥 N dimanches d'affilée » sur l'accueil et dans la fiche, dès 2 ; paliers 3, 5, 10, 15, 20. Une absence remet la série à zéro sans message.
- **Ma carte à partager.** Dans « Mon dernier dimanche » : une image 1080 px de large avec la note du jour et son mot, le rang du jour, victoires, points, passes, et jusqu'à trois moments (record battu, équipe du jour, série).

## Finitions et outils du 01/12/2026

- **Accueil joueur en deux onglets** : « Mon dimanche » et « Ma saison » dans une même carte (le bandeau ouvre « Mon dimanche »). Le podium est plus compact, la ligne « Dernier dimanche » du podium disparaît quand le joueur s'est identifié, et la liste des séances passées en montre deux. L'accueil passe de 2 257 à 1 706 pixels de contenu sur téléphone (environ 2,4 écrans au lieu de 3,2).
- **Un seul aplat orange par écran** : sur l'accueil joueur, seule la puce principale du bandeau reste orange plein ; « Ma fiche complète » passe en bouton sombre.
- **Pastilles lisibles sans la couleur** : elles se remplissent avec le niveau (vide pour En rodage, un quart pour Correct, à moitié pour Solide, aux trois quarts pour Très bon, pleine pour Énorme), avec le nom du niveau au survol et pour les lecteurs d'écran.
- **Mon mois en image** : bouton « 🖼️ Mon mois » dans Ma saison. Note du mois (classement des dimanches du mois, même calcul que le ladder) et rang, dimanches joués, points par dimanche, victoires et passes, meilleur dimanche du mois, série en cours.
- **Carte de bienvenue** : pour un joueur identifié qui a joué deux dimanches ou moins (ou un troisième sans être classé), une carte qui explique la note, ce qui manque pour entrer au ladder et la fiche. Elle se ferme une fois pour toutes sur l'appareil.
- **Liens directs** : `?carte=1` ouvre la carte du dimanche du joueur identifié sur l'appareil (sinon « Qui êtes-vous ? », puis la carte) ; `?vue=ladder`, `?vue=stats`, `?vue=joueurs`, `?vue=debrief` ouvrent la page ; `?joueur=<id>` ouvre une fiche (existait déjà). Au Débrief, le bureau a un bouton « Copier le message WhatsApp » avec les deux liens, et chaque joueur identifié un bouton « Ma carte de ce dimanche ».
- **Le point du lundi** (accueil du bureau, dans les 7 jours qui suivent un dimanche clôturé) : MVP validé, images du Débrief faites (notées sur la séance au premier clic sur « Image du Débrief »), sauvegarde, participations à confirmer, cotisations à relancer. Ces lignes ne se répètent plus dans « À traiter ».
- **Sauvegarde** : rien de neuf côté technique. Elle est déjà proposée à la clôture de chaque séance, et rappelée tant qu'elle n'est pas faite ; elle apparaît maintenant dans le point du lundi.
- **Compteur anonyme d'usage** : par jour, le nombre de fiches ouvertes (une fois par fiche et par visite), de cartes et de récaps créés, et d'arrivées par un lien direct. Aucun nom. Visible dans Réglages > Fréquentation. Il ne compte qu'une fois la nouvelle règle Firebase publiée (champs `cards`, `recaps`, `fiches`, `links` sur `visits`).

## Direct spectateur, trophées en volets, préparation, guide (01/12/2026, après-midi)

- **Le direct vu par un spectateur** (toute personne qui ne saisit pas) : sous le score, les 3 dernières actions avec le score à chaque panier ; puis les deux équipes côte à côte, avec les points et les fautes de chaque joueur (« T » s'il a une technique), les joueurs sur le terrain d'abord, le banc à part, et une flamme pour le meilleur marqueur du match ; puis « Aujourd'hui » (résultats des matchs joués et bilan des équipes) ; enfin tout le match dans un volet. La ligne « Saisie du jour » n'est plus montrée aux spectateurs. La table de celui qui saisit ne change pas. Sur PC et tablette en paysage, le spectateur a une colonne centrée de 820 px au plus (et non la grille à trois colonnes du marqueur).
- **Trophées de la saison en trois volets** : Trophées (awards et joueurs du mois), Leaders (cumuls, zones de tir, lancers francs, stats avancées), Duos. Un volet à la fois : la page passe d'environ 4 écrans à 2 sur téléphone.
- **Préparation de séance** : les habitués (présents à au moins 2 des 4 derniers dimanches) sont listés en premier, puis « Les autres ». Une légende explique les signes : ★ membre, 🎓 étudiant, 🎟 invité, 🍺 amende à régler, 🚫 suspendu.
- **Guide de la table de marque** : une fiche en 4 étapes (avant, pendant, une erreur, après), ouverte depuis « 📖 Guide » en préparation et depuis « ⋯ » pendant un match, avec le lien vers la table d'entraînement.

## Le film du dimanche, la bienvenue, les animations (01/12/2026, soir)

- **Ladder par match.** Les lignes du ladder et la liste des joueurs comparent les joueurs par match (« 2,8 pts · 0,5 passe par match », puis « 39 matchs sur 7 dimanches · 59 % de victoires ») : par dimanche, celui dont l'équipe gagne et reste sur le terrain joue plus. Les cartes personnelles (Ma saison, Mon mois) restent par dimanche. Le trophée du meilleur marqueur reste par match, avec le total.
- **Le film « ton dimanche ».** À la première ouverture de l'accueil dans les 6 jours qui suivent un dimanche joué, trois écrans plein écran, une seule fois par dimanche et par appareil. On avance d'un tap, on revient en tapant à gauche, on ferme avec ✕. Bouton « ▶ Mon film » pour le revoir. Sur le dernier écran, « Ne plus l'ouvrir tout seul » coupe l'ouverture automatique sur cet appareil.
  1. La note du jour et son niveau, comparée à SA moyenne des dimanches précédents (il en faut au moins deux) : au-dessus (+1 ou plus), en dessous (−1 ou plus), ou dans sa moyenne. Le titre reste neutre quand c'est en dessous.
  2. Victoires, points, passes ; les points comparés à sa moyenne par dimanche ; un record battu ; la série.
  3. La place au ladder avant et après. Si elle monte, la part de la note qui a le plus progressé (attaque, poids dans l'équipe, régularité, victoires, défense : rien d'autre n'est cité). Si elle baisse alors que la note n'a pas baissé, le film le dit : d'autres ont fait un gros dimanche. Puis l'objectif suivant et la carte à partager.
- **La bienvenue.** Quand un joueur choisit son nom pour la première fois sur un appareil : trois écrans (bienvenue, la note, la fiche et la carte). Le film du dimanche ne s'enchaîne pas derrière.
- **Animations.** Entrées en fondu, chiffres qui montent, confettis sur un gros dimanche, un record ou une place gagnée, flamme de la série qui pulse. Tout en CSS, sans bibliothèque ni image en plus. Rien ne bouge si le téléphone est réglé sur « réduire les animations ».
- **Compteur.** Une colonne « Films » s'ajoute à la fréquentation (champ `films` sur `visits`, à publier avec les règles).

## Fiches joueurs : commentaires, seuils et paliers (01/12/2026, soir)

Règle générale : un commentaire n'apparaît que si les chiffres le justifient, et il cite ces chiffres.

- **Tournures neutres.** Plus de « il » ni de « lui » : « Ses passes décisives vont… », « Quand Karen est sur le terrain… ».
- **Présences.** « 9 cette saison, dont 7 avec stats » quand des séances sont exclues des stats.
- **Points.** La tuile donne la moyenne par dimanche, la moyenne par match et le total.
- **Joueur sans match.** « Pas encore de match joué cette saison », sans zéros ni paliers.
- **Hors classement.** Un bandeau « Bientôt au ladder » avec ce qui manque (dimanches, matchs) et une barre de progression.
- **Point fort / marge de progrès.** La part de la note qui s'écarte le plus de la moyenne des classés, et seulement si l'écart fait au moins 0,5 point. Sinon : « Proche de la moyenne des classés sur les cinq parts ».
- **Points encaissés.** Affichés à partir de 60 minutes jouées, avec la moyenne des joueurs. La comparaison avec le banc demande en plus 40 minutes de banc ; elle donne l'écart (« soit 3,2 de plus ») ou dit « à peu près pareil » sous 1 point. Mention fixe : le chiffre dépend aussi des coéquipiers et de l'adversaire.
- **Combos de passes.** Une phrase seulement si un partenaire a reçu (ou donné) au moins 3 passes, et soit 5 passes, soit un quart du total. Les ex æquo sont cités ensemble, avec la part (« 6 sur 14 »).
- **Duos.** À partir de 10 matchs ensemble ; « Duo gagnant » seulement au-dessus de 50 % de victoires ; « peu de matchs, à confirmer » sous 15 ; un même partenaire n'est pas affiché deux fois.
- **Adresse au tir.** Le pourcentage s'affiche à partir de 10 tirs notés ; en dessous, « 3 / 9 » sans pourcentage.
- **Paliers de la saison.** Cinq cumuls, sur ce qui est compté à chaque match : dimanches (3, 5, 10, 15, 20, 30), points (25, 50, 100, 150, 200, 300), passes (10, 25, 50, 75, 100), victoires (10, 25, 50, 75, 100), paniers à 3 points (5, 10, 25, 50). Une médaille par famille : au centre le total du joueur, dessous « palier N ✓ » et « prochain : N », avec un anneau qui se remplit jusqu'au palier suivant, et le prochain palier le plus proche annoncé. Un palier atteint le dernier dimanche est signalé sur la fiche (médaille animée) et dans le film. Pas de palier sur l'adresse (tirs notés en partie) ni sur la défense (mesure d'équipe).

## Le mur de la saison et le duel (01/12/2026, nuit)

- **Le mur de la saison** (Stats > Saison > Trophées > « Le mur », ou le lien `?vue=mur`). Un bloc par dimanche, du plus récent au plus ancien, rempli tout seul : le MVP du jour, l'équipe du jour, un changement de leader au ladder, les entrées au ladder, les records de la saison battus (points ou passes en un dimanche, à partir du 4e dimanche), les paliers atteints (les grands un par un, les autres regroupés ; le tout premier palier de chaque famille n'est pas affiché). Bouton « Image » : les 5 derniers dimanches à partager.
- **Le duel, dans le film du dimanche.** Pour un joueur classé au ladder : on prend sa meilleure statistique parmi points, passes et victoires (celle où il est le mieux placé parmi les classés), et on lui oppose le joueur juste devant lui, ou son poursuivant s'il est premier. L'écran montre les deux totaux, l'écart, son évolution sur les 3 derniers dimanches (« tu te rapproches », « X s'éloigne », « tu creuses l'écart », « X se rapproche ») et les chiffres du jour des deux. À égalité, il le dit. Seuls des cumuls comptés à chaque match servent ; les joueurs non classés n'ont pas de duel.

## Saisie au terrain (à l'essai, 01/12/2026)
- Option à cocher sous le niveau **Complet** (au lancement ou dans le menu ⋯) : « Saisie au terrain ». Décochée par défaut. Elle ne joue que sur PC ou tablette en paysage ; sur téléphone ou aux niveaux Simple et Tirs, la table habituelle reste.
- Au centre, un terrain entier. Chaque moitié porte la couleur de l'équipe **qui y attaque** : par défaut l'équipe de la colonne de gauche attaque à droite. « Inverser » échange les côtés ; ce réglage reste sur l'appareil (il ne change rien à la séance).
- Un tir = deux touches : la zone, puis ✓ (réussi) ou ✗ (raté) sous le nom du tireur, parmi les cinq joueurs sur le terrain.
- **La zone donne la valeur** : raquette et mi-distance = 2 points ; corner, 45° et axe = 3 points. La zone se note sur le tir (même champ que l'option « Zones de tir »), donc les demi-terrains des fiches et des trophées se remplissent tout seuls.
- Sécurités : après chaque tir, le terrain affiche en grand « +3 · Prénom » ou « Raté à 2 · Prénom » ; « Annuler dernière action » retire le tir ; corriger +2/+3 dans le journal retire une zone devenue fausse.
- Le reste ne change pas : passe décisive, rebond, interception, contre, lancers (+1 / LF) et fautes (F) à côté des noms, remplacements en touchant un nom. Toucher une autre zone ferme une question restée ouverte (passe, rebond).
- Chaque zone affiche ses réussis/tentés du match en cours. Le terrain prend la hauteur disponible pour que tableau de marque, terrain et choix du tireur tiennent sur un écran sans défiler.
- **Terrain au centre, en grand** (02/12/2026) : le tableau de marque tient sur une ligne (score, chrono, Reprise), les colonnes d'équipes sont étroites, le terrain prend tout le reste. Sur une tablette de 1200 × 750, il fait environ 740 × 390 (au lieu de 560 × 300).
- **À côté de chaque nom, en un geste** : F (faute), INT (interception), BP (balle perdue). Ce sont les actions fréquentes hors tirs.
- **Sous le terrain, en deux gestes** : « Lancer franc » (puis ✓ ou ✗ sous le nom du tireur) et « Contre » (puis le contreur), plus rares. Sur la même ligne : Annuler dernière action, cinq de départ, ⋯. Les lancers qui suivent une faute restent proposés tout seuls, comme avant.
- **Tirs par zone, équipe par équipe** : dans Stats → Une séance → Récompenses, sous le terrain du jour, un demi-terrain par équipe. Une équipe n'apparaît qu'à partir de 10 tirs avec une zone notée, et la carte ne s'affiche que si au moins deux équipes passent ce seuil.

## Accueil sur PC, vue joueur du bureau (02/12/2026)
- Quand un membre du bureau ouvre « ma vue joueur », les onglets Mon dimanche / Ma saison et la carte affichée sont centrés sur toute la largeur. Avant, les onglets occupaient seuls la colonne de gauche et laissaient un grand vide. La vue d'un joueur non connecté au bureau ne change pas.

## Les tirs par zone, pour chaque joueur (02/12/2026)
- Tout part de la zone notée sur le tir (saisie au terrain, ou option « Zones de tir »). Un tir sans zone n'entre dans aucun de ces affichages.
- **Film du dimanche** : une page « Tes tirs » juste après les chiffres, à partir de **5 tirs avec zone** ce jour-là. Elle donne réussis sur tentés, le demi-terrain du jour et la zone du jour (celle où le joueur a le plus marqué, s'il y a au moins 2 paniers et pas d'ex æquo). Le pourcentage n'apparaît qu'à partir de 10 tirs.
- **Accueil, « Mon dernier dimanche »** : le demi-terrain du jour dans « Le détail ».
- **Fiche, « Tirs, rebonds, interceptions »** : le demi-terrain de la saison et trois lignes. Zone la plus utilisée : à partir de 20 tirs avec zone. Zone la plus adroite : seulement parmi les zones à 10 tirs et plus. Tirs à 3 points : nombre, et part à partir de 10 tirs. Les ex æquo sont cités ensemble. Sous les seuils, la ligne dit ce qu'il manque.
- **Le demi-terrain** : plus une zone est foncée, plus on y tire. La couleur d'adresse (vert à 50 % et plus, orange de 33 à 50 %, rouge en dessous) et le pourcentage n'apparaissent qu'à partir de 10 tirs dans la zone. En dessous, la zone reste grise avec réussis/tentés.

## Le fait du jour (02/12/2026)
- À chaque ouverture de l'appli, un joueur qui a choisi son nom voit **un fait**, personnel ou d'équipe. Le fait change à chaque ouverture : tous les faits possibles passent une fois avant qu'un seul revienne (ordre mémorisé sur l'appareil).
- **Plein écran une fois par jour**, à la première ouverture. Les autres fois, le fait est en carte sous le bandeau d'accueil ; la toucher rouvre le plein écran. Réglage dans le code : `FACT_FULL` ('day' ou 'each').
- **Le film du dimanche passe avant** : tant qu'il n'a pas été vu (6 jours), pas de plein écran du fait du jour. « Ne plus l'ouvrir tout seul » vaut pour les deux ; la carte reste.
- Les faits et leurs seuils : prochain palier (à mi-chemin ou plus) · record à battre · série (3 dimanches et plus) · écart avec le joueur devant au ladder, ou avance du premier · ce qu'il manque pour entrer au ladder (2 dimanches et 8 matchs au plus) · duel (seulement dans les 3 premiers aux points, passes ou victoires) · forme (au moins 5 notes, +0,5 sur les 3 dernières) · duo gagnant (10 matchs ensemble, plus de 50 % de victoires) · meilleur dimanche en équipe (4 matchs joués, 60 % de victoires et plus) · même profil (même poste, note de saison à 0,7 près, et 7 ou plus de note au dernier dimanche) · zone de tir la plus adroite (10 tirs dans la zone).
- L'accueil ne montre que des faits neutres ou encourageants. Les chiffres moins flatteurs restent dans la fiche et le film, sans filtre.
- Aucun fait possible (nouveau joueur) : rien ne s'affiche.

## La course aux trophées, la clôture et la cérémonie (02/12/2026)
- **Clôture** : les trophées de la saison ne comptent que les dimanches jusqu'à une date. Pour 2026-2027 : **dimanche 4 juillet 2027 inclus** (décision du 02/12/2026 ; remise au barbecue, le 10 ou le 17 juillet). La date se change dans Réglages. Les dimanches suivants comptent toujours pour le ladder, les records et les paliers.
- **J-21** : l'accueil de tous affiche « La course aux trophées » : compte à rebours, dimanches restants, et pour chaque trophée le premier et ses deux poursuivants (ou les ex æquo). La carte des trophées donne la même date.
- **Après la clôture** : les joueurs voient « Les jeux sont faits », sans le classement des trophées. Le bureau le voit et dispose du bouton « Proclamer les lauréats », avec le choix du fair-play parmi les joueurs sans technique ni sanction.
- **Proclamation** : le palmarès est figé (`config.awardsLock`). Une correction de saisie ne le change plus. « Rouvrir » existe pour le bureau en cas d'erreur.
- **Cérémonie** : un film pour tous, à la première ouverture après la proclamation (une fois par appareil, pendant 45 jours) : une page par trophée, 3e, 2e, puis le lauréat avec sa photo. Les ex æquo sont cités ensemble. Elle se rejoue depuis l'accueil ou la carte des trophées.

## Départage des trophées (02/12/2026)
- L'égalité se juge sur le chiffre affiché : une décimale pour la note et les moyennes par match, le nombre entier pour les totaux.
- En cas d'égalité, dans l'ordre : **1. le plus de matchs joués · 2. le meilleur pourcentage de victoires · 3. le moins de fautes techniques et antisportives.** Encore à égalité : co-lauréats.
- Pourquoi cet ordre : être là et jouer d'abord, faire gagner son équipe ensuite, se tenir sur le terrain enfin. Ce sont trois chiffres déjà publics, sans vote ni appréciation.
- Quand le départage a servi, il est écrit à côté du lauréat (« départage : matchs joués (30 contre 27 pour X) ») et repris dans la cérémonie.

## Le point de mi-saison (02/12/2026)
- **Date** : le dimanche du milieu de la course. Pour 2026-2027 : **21 février 2027**, 20e des 39 dimanches entre le 11 octobre et le 4 juillet. Réglable dans Réglages.
- Dès que ce dimanche est clôturé, et pendant 21 jours, l'accueil de tous affiche « Mi-saison · la course au MVP » : le **top 3**, ou le **top 5** si le 5e est à 0,3 de note ou moins du 3e. Calcul sur les dimanches jusqu'à cette date, avec la même règle que le trophée de MVP.
- **Un mot personnel** pour les joueurs du top : rang, écart avec le premier, dimanches restants avant la clôture. Le premier a son propre texte.
- **Une annonce en plein écran**, une fois par appareil : podium qui monte marche par marche, puis la page personnelle pour ceux qui y sont. Elle passe avant le fait du jour, après le film du dimanche.
- **Une image à partager** (1080 de large) : podium avec photos et notes, les poursuivants si top 5, et le premier de chaque autre course.
- Pas de cadeau ni de trophée figé à mi-saison : c'est un point d'étape, le classement reste provisoire.

## Le vote du fair-play (02/12/2026)
- Ouvert pendant l'annonce de la course, des 21 jours avant la clôture jusqu'à la clôture incluse. Il se trouve dans la carte « La course aux trophées » de l'accueil.
- Il faut avoir choisi son nom. Un bulletin par appareil, modifiable jusqu'à la clôture. On ne vote pas pour soi.
- Candidats : joueurs présents à la moitié des dimanches au moins, sans faute technique ni antisportive.
- Le résultat est secret : seul le bureau lit les bulletins. Pendant le vote il ne voit que le nombre de votants ; le détail apparaît après la clôture.
- Dépouillement : un seul bulletin par votant (le plus récent). Un joueur sanctionné est écarté par le bureau. Le premier du vote est proposé dans « Proclamer les lauréats » ; en cas d'égalité, le bureau tranche.
- Règles Firebase : la collection `votes` était déjà prévue dans les règles publiées. Rien à republier.

## Le fait du jour, habillage (02/12/2026)
- Chaque famille de fait a sa couleur (halo léger derrière le chiffre) et son dessin : anneau qui se remplit (palier, record, entrée au ladder, zone), points qui s'allument (série, victoires du jour), trois barreaux du ladder, courbe des notes (forme), deux portraits (duo, même profil), face-à-face (duel).
- Fond : lignes de terrain très discrètes, plus de photo. Les animations respectent le réglage « réduire les animations » du téléphone.

## L'accueil du visiteur sans nom choisi (02/12/2026)
- Quand personne n'a choisi son nom sur l'appareil (première ouverture, ou personne qui ne joue pas ou plus avec nous), l'accueil devient une vitrine du groupe. Le bureau connecté et le marqueur ne la voient pas.
- **Le bandeau** : « Le basket du dimanche », la saison en chiffres (dimanches, matchs, joueurs, points, avec les chiffres qui défilent à la première ouverture) et, dans un cadre orange qui pulse trois fois, **« Tu joues avec nous ? » avec le choix du nom**. L'ancien encart « Qui êtes-vous ? » plus bas disparaît pour ce visiteur.
- **Personne n'ajoute son nom tout seul.** Sous la liste : « Ton nom n'est pas dans la liste ? Demande à un membre du bureau de t'ajouter. » C'est le bureau qui garde la main sur la liste des joueurs.
- **Dimanche dernier** : le MVP du jour avec sa photo, le nombre de matchs et de joueurs, l'équipe du jour, le 5 du jour.
- **Les meilleurs de la saison** : MVP, marqueur, passeur, tireur à 3 points, avec deux boutons vers le classement complet et le mur de la saison.
- Dès qu'un nom est choisi, la vitrine laisse la place à l'accueil personnel. Pendant une séance en cours, c'est la carte de la séance qui passe devant.

## Artilleur à 3 points (ex « Meilleur tireur à 3 points ») : à la moyenne par match (02/12/2026)
- Le trophée va au joueur qui marque **le plus de paniers à 3 points par match**, parmi les joueurs réguliers (même seuil que le meilleur marqueur et le meilleur passeur : la moitié des dimanches et le minimum de matchs). Avant : le total de la saison.
- Affichage à deux décimales (« 0,50 panier à 3 pts par match (11 en 22 matchs) »), le total reste écrit à côté. L'égalité se juge sur ces deux décimales, puis le départage habituel.
- Pourquoi : la NBA compte au total, mais tout le monde y joue à peu près le même nombre de matchs. Chez nous l'écart de présence va du simple au double, et la présence a déjà son trophée. Marqueur, passeur et tireur suivent maintenant la même logique.

## Chiffres qui défilent (02/12/2026)
- En plus des tuiles « Mon dernier dimanche » et « Ma saison » (déjà animées) : le bandeau d'accueil (victoires, points, passes), le haut d'une fiche joueur et la vitrine du visiteur. Une fois par ouverture de l'appli et par endroit.
- Le texte de la page garde toujours la vraie valeur : c'est un calque qui compte. Pas de défilement dans le classement, les tableaux ni la table de marque. Respecte « réduire les animations ».

## Objectif de dimanche et paliers à décrocher : essayés puis retirés (02/12/2026)
- Les deux ont été codés puis retirés le jour même, avant publication. Raison : ils alourdissaient l'accueil et la fiche sans apporter de valeur réelle, pour un groupe qui vient surtout consulter ses stats.
- Les paliers restent comme avant : affichés dans la fiche et dans le film, sans geste à faire. À ne pas refaire sans une demande claire des joueurs.

## Contrôle des règles de sécurité en conditions réelles (02/12/2026)
- Les tests automatiques tournent sur une fausse base sans règles : ils ne prouvent rien sur ce que Firebase refuse vraiment. Le contrôle se fait donc dans l'appli, sur la vraie base : ajouter `?diag=1` à l'adresse.
- **En visiteur (fenêtre privée)** : 15 essais. Firebase doit refuser de lire sanctions, trésorerie, paiements, bulletins de vote, liens marqueur ; refuser de créer ou modifier une séance, un joueur, les réglages, une sanction, la trésorerie ; refuser d'écrire ou de lire le bulletin d'un autre appareil, et un bulletin au mauvais format. Il doit laisser lire les joueurs et les réglages.
- **Connecté au bureau** : 7 lectures, toutes doivent passer.
- Les écritures de test visent des fiches « __diag ». Si l'une passe (donc un trou), elle est signalée en rouge et effacée aussitôt.
- À relancer après chaque publication de règles Firebase.

## Incident du 02/12/2026 : la table d'entraînement est arrivée dans la vraie base
- **Ce qui s'est passé** : une séance fictive (Bleu contre Sans chasuble, match à 100 points) est apparue « en cours » chez tous les joueurs. Elle venait de la table d'entraînement ouverte sur le PC du bureau.
- **La cause** : la table d'entraînement écrivait le journal de reprise après coupure (`hs-journal`) au même endroit que la vraie table. À l'ouverture suivante de l'appli en bureau, ce journal était rejoué dans la vraie base (« Actions hors ligne récupérées »). Le défaut existait avant le 02/12 ; il ne se voit que si l'entraînement et le compte bureau sont sur le même appareil.
- **Les quatre corrections** : 1. la table d'entraînement n'écrit plus de journal de reprise ; 2. un journal d'entraînement resté sur un appareil est ignoré et effacé ; 3. l'appli refuse d'écrire une séance d'entraînement dans la vraie base ; 4. une séance d'entraînement déjà dans la base est masquée pour tout le monde et effacée dès qu'un membre du bureau ouvre l'appli.
- La reprise après coupure d'une vraie séance n'est pas touchée. Test : `tests/fuite.js`.

## Le lot « pratique » (décembre 2026)

Huit petites choses pour la gestion et la consultation. Aucune ne touche aux stats.

- **Trace des séances** : le lancement et la clôture sont notés dans `corrections` (`what`, `by`, `t`), comme les corrections. `by` = le prénom du membre du bureau connecté, ou « le marqueur (lien) ». La liste se lit dans Débrief → « Corriger les résultats ». But : savoir qui a lancé une séance (incident du 02/12).
- **Outils du bureau** (accueil, bureau seulement, `bureauTools()`) :
  - bouton « Table d'entraînement » (`?mode=test&demo=table&niveau=complet`, nouvel onglet) ;
  - joueurs **sans photo** : seulement ceux vus cette saison (inutile de courir après un inconnu) ;
  - **pas venus depuis 3 mois** (`SLEEP_DAYS=90`) : joueurs actifs sans match depuis 90 jours. La liste ne s'affiche que si l'appli a au moins 90 jours de séances. « Mettre en sommeil » = `active:false`, rien n'est effacé ;
  - **réguliers hors adhérents** : les 15 non-adhérents les plus présents de la saison, avec « Copier la liste » (invitations du barbecue).
- **Prochaine séance** : « Ajouter à mon agenda » (fichier .ics, heures lues dans le champ horaire, 10h30–12h30 par défaut) et « Itinéraire » (recherche du lieu sur la carte).
- **Nos règles** (`rulesHtml()`) : synthèse en 6 rubriques, tirée du règlement intérieur v3 (adopté le 1er octobre 2026). Rien n'y figure qui ne soit pas dans le règlement. Les chiffres viennent des réglages (points, minutes, fautes d'équipe, carafe). Tant que le bureau n'a pas coché « Afficher Nos règles aux joueurs » (`config.rulesOn`), seul le bureau la voit, marquée « brouillon ». Le règlement intérieur complet fait foi.
- **Rappel d'installation** (`a2hsCard()`) : une carte, pour le joueur identifié qui ouvre l'appli dans le navigateur d'un téléphone. Fermée une fois, elle ne revient pas (`hs-a2hs`).

## La photo de la salle sur l'accueil visiteur (décembre 2026)

- L'accueil du visiteur (`#guestHero`) montre la salle entière : `img/salle-sombre.webp` et `img/salle-clair.webp` (1080×637, 56 et 71 Ko). La photo est posée en haut du bandeau, entière, et le texte commence dessous : rien d'écrit sur le logo du mur.
- Les autres bandeaux (joueur identifié, Débrief, images WhatsApp) gardent la photo du panier, `terrain-*.webp`, prise par nous.
- Retouche : recadrage sur le mur au logo et la charpente (le premier plan avec les marques au sol est hors cadre), puis le même traitement que `terrain-*` (noir chaud en sombre, sépia orangé en clair).
- La photo d'origine vient du Hoops Factory, pas de nous : accord à demander à la salle.

## Mouvements légers (décembre 2026)

Règles communes : on n'anime que `transform` et `opacity` (pas de recalcul de la page), 250 ms au plus pour la navigation, **rien à la table de marque**, et rien du tout si le téléphone demande « moins d'animations ». Aucune bibliothèque.

- **Onglets** : le contenu glisse de 16 px dans le sens du déplacement (`#main.enter.fw` / `.bk`), 200 ms.
- **Portrait vers la fiche** (`flyAvatar`) : une copie du portrait vole de la liste à la fiche en 260 ms. Seulement quand on ouvre la fiche depuis une liste, pas depuis une autre fiche.
- **Classement qui bouge** (`ladGlide`) : sur le ladder de la saison, à la première ouverture après un nouveau dimanche, les 10 premiers (`LAD_GLIDE_MAX`) et la ligne « moi » glissent de leur ancienne place à la nouvelle (650 ms). Une fois par appareil et par séance (`hs-lad-seen`).
- **Score du direct** (`scorePop`) : pour le spectateur seulement (`.lvspect`), le chiffre saute et un « +2 » s'envole ; saut plus marqué à +3.
- **Photo de la salle** : zoom de 7 % en 18 s, une fois, sur une couche à part (`.gph i`).
- **Fiche joueur** : barres et zones de tir se dessinent à l'ouverture (classe `an` posée une seule fois, pas rejouée aux rafraîchissements).

## Incidents : l'échéance des 7 jours (décembre 2026)

Le règlement (art. 4) dit que le bureau décide dans les 7 jours. Chaque incident ouvert de la page Discipline affiche donc « À décider avant le … · il reste N jours », en orange à 2 jours, en rouge une fois le délai dépassé (`incDeadline`, `INC_DAYS=7`, compté depuis la date de la séance).

La page Bureau avait déjà le reste : compteur de récidive (3 sanctions graves = radiation), signalement d'incident depuis la table, barème du règlement v3, inscription bloquée pour carafe ou participation impayée. Rien n'a été ajouté là-dessus.

## La photo proposée par le joueur (décembre 2026)

Seul le bureau met une photo en ligne. Le joueur, lui, peut en **proposer** une.

- **Rappel** (`photoNudge`) : pour le joueur identifié sans photo, une carte en tête de l'accueil. Elle s'affiche **2 jours au plus** (`PH_NUDGE_MAX`), le second étant annoncé comme le dernier. « Plus tard » la masque pour la journée. Une carte, pas une fenêtre : le fait du jour et le film occupent déjà le plein écran. Quand elle est là, le rappel d'installation attend.
- **Lien permanent** sur sa propre fiche : « Proposer ma photo ».
- **Envoi** : accord demandé, photo réduite à 200 px (JPEG), déposée dans `photoProps/{identifiant anonyme de l'appareil}`. Une fiche par appareil : renvoyer remplace.
- **Validation** : la photo attend dans « Outils du bureau ». « Valider » la copie sur la fiche du joueur et efface la proposition ; « Refuser » l'efface. Rien ne s'affiche avant.
- **Pourquoi valider** : « Je suis… » est déclaratif. N'importe qui pourrait se dire quelqu'un d'autre et envoyer n'importe quelle image.
- **Champs photo permanents** (8 déc. 2026) : les champs `#phProp` (joueur) et `#phFile` (bureau) sont dans la page, hors de `#main`, et les boutons sont des libellés `for=`. Avant, le champ vivait dans la zone redessinée : si l'appli se réaffichait pendant que le téléphone avait son sélecteur de photos ouvert, la photo choisie était perdue sans message (cas signalé sur iPhone). Pour le bureau, le joueur concerné est retenu au clic (`S._phPid`).
- **Règle Firebase** `photoProps` : le visiteur écrit la sienne (3 champs, image de moins de 80 Ko), seul le bureau lit et efface. Tant qu'elle n'est pas publiée, l'envoi échoue avec un message clair et le joueur peut réessayer. Le contrôle `?diag=1` la vérifie (16 essais visiteur, 8 bureau).

## L'endroit du tir (décembre 2026)

En saisie au terrain, l'appli note aussi **où** le doigt a touché la zone : `x`, `y` sur l'évènement de tir (`pt` ou `miss`), dans le repère du demi-terrain (300 × 280, panier en bas au centre : 150, 267), quel que soit le côté ou le sens d'affichage (`crtXY`). La zone `z` reste la référence pour les pourcentages ; `x`, `y` servent aux comptes-rendus de tirs (un point par tir, gauche et droite distinguées).

- Rien ne change pour le marqueur : même geste, même écran.
- Un tir saisi sans appui réel dans la zone (table habituelle, clavier) n'a pas de position : il reste valide, compté par zone.
- Si on corrige la zone ou la valeur d'un tir après coup, la position est effacée (elle ne correspondrait plus).
- Précision : celle du doigt du marqueur, soit un mètre ou deux. Assez pour une carte de tirs de loisir, pas pour de l'analyse fine.

## Les cartes d'exploit, format story (décembre 2026)

But : que le joueur soit fier de ce que l'appli a compté, et qu'il puisse le montrer **s'il le veut**. Pas de carte, pas de bouton : un dimanche moyen ne propose rien.

| Carte | Qui l'obtient | Seuil |
|---|---|---|
| **MVP** | Le MVP du jour (`mvpOf`) | séance clôturée |
| **Record** | Qui bat son record de points, de passes ou de paniers à 3 | un record précédent existe |
| **Mes tirs** | Qui a au moins 5 tirs situés (`FEAT_SHOTS`) | saisie au terrain |
| **Classement** | Top 5 du ladder (`FEAT_TOP`), ou montée de 2 places (`FEAT_CLIMB`) | joueur classé |
| **Mon profil** | Une étiquette méritée (`profLabel`) | seulement à la mi-saison (21 jours) et après la clôture des trophées, sur la dernière séance |

- **Étiquettes du profil** (la mieux classée gagne) : Le Sniper (≥ 15 tirs à 3 points, ≥ 35 %), Le Mur (≥ 6 contres), Le Maestro (≥ 12 passes, top 3 par match), Le Patron (top 3 aux points par match), Le Winner (≥ 8 matchs, ≥ 60 % de victoires, top 3), Le Métronome (≥ 5 dimanches et 80 % de présence).
- **Où** : bouton « Ma carte à partager » (fin du film, accueil). Les cartes d'exploit passent devant la carte habituelle du dimanche, chacune avec son bouton Partager (partage natif du téléphone, sinon enregistrement). Image 1080 × 1920, dessinée sur l'appareil au moment de la demande : rien de plus à charger à l'ouverture.
- **Sur la carte Classement**, les voisins n'ont pas de nom : on ne montre que celui qui partage.
- **Le MVP du jour dans le film de tous** : une page, avant le ladder. Le film ne s'ouvre seul qu'une fois par séance, donc chacun la voit une fois. Pour le MVP lui-même : « MVP du dimanche ».
- **Les phrases** (`PHR`) : une bibliothèque par situation (MVP, MVP surprise, 2e et 3e titre, domination, record, tir chaud / moyen / froid, n° 1, montée, maintien, recul, profils, fin de saison). Trois sources : basket américain, foot, expressions du groupe. Trois règles : une vraie citation garde son auteur, mot pour mot, après vérification sur une source ; une expression du groupe ou une formule maison n'a pas d'auteur ; on ne signe jamais une phrase modifiée. 70 caractères au plus (deux lignes sur une carte) ; une version longue peut exister pour le film (la « théorie du danger »).
- **Rotation** (`phr`) : le choix est fixe pour un joueur, une situation et une séance (tout le monde voit la même phrase), et avance d'un cran à chaque séance.
- **Phrase fétiche** (`quote` sur la fiche du joueur, lue par `fetishOf`, saisie par le bureau, 70 caractères) : elle signe ses cartes MVP et Record, et la page « MVP du jour » du film de tous. Sans auteur.
- **Dans le film**, trois clins d'œil en plus : un vrai jour sans (note 1,5 sous sa moyenne, ou 0 victoire en 4 matchs et plus) → phrase « froid » sur la première page ; au moins 80 % de victoires en 4 matchs et plus → phrase « domination » sur les chiffres ; recul de 2 places ou plus → phrase « recul » sur le ladder.
- **Tirs du film** : quand les tirs du jour sont situés, la page « Tes tirs » les montre un par un (rond = panier, croix = manqué) ; sinon, les zones comme avant.
- **Logo** : `img/logo-hba.webp` (détouré, fond sombre) en signature, `img/logo-filigrane.webp` en filigrane. Chargés seulement quand une carte est dessinée.

- **Photos à valider** : dès qu'un joueur propose une photo, une ligne « 📸 N photo(s) de joueur à valider » s'ajoute à la carte « À traiter » en haut de l'accueil du bureau. Pas de notification sur le téléphone : il faut ouvrir l'appli.

## Données hostiles (décembre 2026)

`tests/hostile.js` remplit noms, surnoms, phrases fétiches, notes, lieu, horaire, journal de séance et photos proposées avec du code, puis parcourt l'accueil (bureau, joueur, visiteur), les pages, les fiches, tout le film, les cartes et les outils du bureau : rien ne doit s'exécuter ni s'insérer dans la page.

Deux durcissements faits à cette occasion :
- **Agenda** : un retour à la ligne dans le lieu ne peut plus ajouter de ligne au fichier .ics.
- **Photos proposées** : l'appli n'affiche au bureau que de vraies images JPEG, PNG ou WebP en base64, même si la règle Firebase laissait passer autre chose.

## La fiche joueur en image (décembre 2026)

Remplace l'ancienne « carte du dimanche » (`myCardImage` appelle désormais `ficheImage`). Image 1080 × 1920, format story.

- **Qui** : le joueur pour lui-même (« Ma fiche à partager » sur l'accueil, fin du film, Débrief, bouton « Fiche en image » sur sa fiche) ; le bureau pour n'importe quel joueur (bouton sur la fiche). Les autres joueurs n'ont que « Partager le lien ».
- **Son dimanche** : note /10, niveau et place du jour ; ses matchs en pastilles V/D avec le score ; points, victoires, passes en gros ; puis tirs, 3 points, lancers, rebonds offensifs, interceptions, contres, fautes (les balles perdues restent dans les tableaux de l'appli, pas sur l'image) ; ses tirs placés sur le demi-terrain ; un record battu.
- **Sa saison** : place au ladder et mouvement du jour (ou « pas encore classé » et le nombre de dimanches requis), matchs, % de victoires, points, passes ; la courbe de sa note dimanche après dimanche (moyenne, meilleur dimanche) ; ou ses records si la place le permet.
- **Précision** (`ficheData`) : chaque chiffre vient du même calcul que les stats de l'appli (`matchState`, `sessionStats`). Une stat n'est comptée que dans les matchs où elle a été saisie (niveau du match) ; si elle ne l'a pas été dans tous, une ligne le dit (« saisis sur 2 de ses 5 matchs »). En gros caractères, seulement des stats saisies dans tous ses matchs : sinon la 4e case devient « paniers à 3 ». Un vainqueur corrigé à la main sans score : la pastille montre « — » au lieu d'un score qui le contredirait.

## Zones de tir et stats avancées mises en valeur (décembre 2026)

- **Gauche / droite** (`zoneStats` → `side`, `split`) : corners et 45° sont montrés côté par côté, vus du tireur face au panier (gauche = `x > 150` dans le repère de saisie). Une zone n'est séparée que si **tous** ses tirs ont une position ; sinon ses deux côtés restent réunis, comme avant.
- **Prix du jour** (`dayPrizes`, `PRIZES`) : Roi du rebond 💪 (3 rebonds mini), Pickpocket 🕵️ (2 interceptions mini), Le mur 🧱 (2 contres mini). Seuls comptent les matchs saisis en complet ; il faut en avoir joué au moins 2 (`PRIZE_MIN_MS`). Classement à la moyenne par match suivi ; en cas d'égalité parfaite, pas de prix. Visibles dans Récompenses, « Mon dimanche » et la page « chiffres » du film.
- **Fiche joueur** : la carte de ses tirs placés de la saison est dans « Stats détaillées », ouvert par défaut. Le bloc « Ses paliers de la saison » reste.
- **Compte rendu par match** (`matchBox`) : sous chaque match de la chronologie, par équipe : tirs et %, 3 points, rebonds dont offensifs, balles perdues (complet seulement) et une mini-carte des tirs. Rien pour un match en saisie simple ; « Tirs seulement » pour le niveau tirs.
- **Balles perdues** : seulement dans les tableaux, pas sur la fiche en image ni dans les prix.

Test : `tests/zones.js`.

## Lot du 8 décembre 2026 : photo, accueil, liste des joueurs, outils du bureau

- **Aperçu avant envoi de la photo** (`phPreview`) : après le choix, l'appli montre la photo recadrée en rond, le texte d'accord, et trois boutons (Envoyer ou Enregistrer, Une autre photo, Annuler). Plus de fenêtre système `confirm()` : sur iPhone elle peut ne pas s'ouvrir juste après le sélecteur de photos. L'aperçu vit dans la page, hors de `#main`, et arrête ses clics (sinon le gestionnaire général fermait la fiche ouverte derrière). Vaut pour le joueur et pour le bureau. Messages d'échec distincts : photo illisible / envoi impossible / envoi pas encore ouvert.
- **Bouton « Ma photo » permanent** (`#phChip`) : sur l'accueil du joueur sans photo, quand le rappel n'est pas affiché (rappels épuisés ou repoussé). Il disparaît une fois la photo envoyée.
- **Bilan équipe / joueur** (`#myVsTeam`) : dans « Mon dernier dimanche », si le bilan de l'équipe diffère de celui du joueur (il n'a pas joué tous les matchs), une ligne le dit : « Bilan de ton équipe sur la journée. Toi : 3 victoires en 5 matchs joués. »
- **Accueil joueur et visiteur** : plus de carte « Table de marque ». Un lien « Accès bureau » en bas de page ouvre la connexion.
- **Liste des joueurs** : deux filtres pour les joueurs (Ont joué, Tous). Adhérents, Participants, Étudiants, Invités, Archivés : bureau seulement. Un ancien choix mémorisé retombe sur « Ont joué ».
- **Outils du bureau** : repliés par défaut (`data-fold="btools"`, le choix est gardé). Ils s'ouvrent seuls s'il y a une photo à valider, et l'alerte « À traiter » les ouvre.

Tests : `tests/simplif.js`, `tests/photoprop.js`, `tests/photo.js`, `tests/pratique.js`.

## Lot du 10 décembre 2026 : lisibilité, onglet « Moi », accueil qui suit la semaine, face-à-face

- **Échelle de texte** : 12 / 14 / 16 / 20 / 26 / 32 / 40 px. Plus aucun texte sous 12 px. Les tailles d'origine ont été ramenées à la valeur la plus proche ; le film (pages plein écran) et les grands chiffres d'affiche gardent les leurs. Les initiales d'avatar suivent la taille du rond.
- **Cibles au doigt** : boutons, pastilles, onglets, listes déroulantes et blocs dépliables font 44 px de haut au minimum (`.btn.sm`, `.seg button`, `.hchip`, `select`, `summary`). Le bouton clair / sombre garde sa taille mais sa zone de tap est élargie.
- **Table de marque** : les règles ci-dessus sont écrites `body:not(:has(.lvc))`. La table garde ses boutons et ses tailles de saisie ; seuls ses titres et son bandeau suivent la nouvelle échelle (quelques pixels).
- **Page Stats** : l'en-tête ne garde que le choix séance / saison et la date. « Comment c'est calculé » passe par le bouton 📖 à côté du titre. Classement : les `LROW_FULL` (5) premiers en cartes, les suivants en lignes fines (`.lrow.slim`). Carte MVP : la ligne sous le nom n'est plus coupée.
- **Effectif** : plus de « – non classé » sur les joueurs sans note. « dimanches · pts par match » devient « dim. · pts/match ».
- **Tutoiement** côté joueur et visiteur (accueil, ma saison, « Comment c'est calculé »). Les consignes au bureau et au marqueur restent au vous.
- **Onglet « Moi »** (`meTabOn`, `vMe`) : pour le joueur identifié qui n'est pas connecté au bureau, le 4e onglet s'appelle « Moi » : sa saison, sa fiche complète, son film, sa fiche à partager, le face-à-face, puis les images du groupe. Bureau et visiteurs gardent « Débrief ».
- **Accueil qui suit la semaine** (`homeDayFirst`, `NEXT_AFTER_DAYS` = 2) : jusqu'à 2 jours après une séance que le joueur a jouée, « Mon dimanche » passe avant « Prochaine séance ». Ensuite la prochaine séance repasse devant. Jamais le jour d'une séance, jamais pour le bureau ni les visiteurs.
- **Face-à-face** (`duelData`, `duelHtml`, feuille `duel`) : deux joueurs, saison en cours. Note, dimanches joués, points et passes par match, % de victoires ; puis le bilan des matchs l'un contre l'autre et, à part, des matchs dans la même équipe. Un joueur compte dans un match selon la même règle que les stats (dans l'effectif, et sur le terrain si le match est chronométré). Accès : onglet « Moi » (adversaire proposé : celui juste devant au ladder) et toute fiche joueur. Pas de compteur d'audience : il faudrait une règle Firebase de plus.

Test : `tests/polish.js`.
- **Fréquentation** (bureau, `#audTable`) : les neuf colonnes tiennent sur un téléphone sans défilement (en-têtes abrégés : Ouv., App., Id., Fich., Cart., Réc., Films, Liens ; la légende les explique). Une ligne « Total » en tête additionne ouvertures, fiches, cartes, récaps, films et liens. Pas de total pour les appareils ni les identifiés : un même appareil revient plusieurs jours.

## Fichier de corrections (13 décembre 2026)

Après une vérification de la saisie, les corrections arrivent dans un petit fichier `hba-corrections-AAAA-MM-JJ.json` que le bureau charge depuis **Stats → la séance → Équipes → Journal des matchs → « Appliquer un fichier de corrections »**.

- **Format** : `{hbaCorrections:1, session, label, ops:[{match, t, expect:{type,pid}, op:'player'|'delete', to}]}`. Chaque ligne est retrouvée par son numéro de match et son horodatage `t`.
- **Aperçu obligatoire** (`corrCheck`, `corrSheet`) : l'appli liste chaque changement en clair. Rien n'est écrit avant « Appliquer ».
- **Garde-fous** : séance clôturée ; la ligne doit être exactement celle attendue (type et joueur), sinon « la ligne a changé depuis la vérification » ; le joueur de remplacement doit être dans l'effectif de la même équipe pour ce match ; on ne supprime jamais un panier ni un lancer réussi (le score et les vainqueurs ne peuvent donc pas changer) ; 60 lignes au plus ; 200 Ko au plus.
- **Tout ou rien** : une seule ligne refusée bloque tout le fichier. Une ligne déjà corrigée (ou déjà supprimée) est simplement passée : charger deux fois le même fichier ne fait rien.
- **Trace** (`corrApply`) : « Fichier de corrections : N lignes (libellé) » dans le journal de la séance, avec l'auteur. Les lignes modifiées portent `edited`.
- **Bureau seulement** : le bouton n'existe pas pour un joueur, et forcer le champ fichier ne fait rien.

Test : `tests/corrfile.js`.

## Vérification de mise en page (13 décembre 2026)

- **Cause du défaut signalé** : une règle du lot du 10 déc. forçait les chiffres des tuiles à 32 px, y compris dans les rangées de trois (`.tiles.t3`), où la taille doit suivre la largeur de l'écran. Les montants de « La caisse » sortaient de leurs cases. La règle est retirée : les tuiles gardent leur taille adaptative.
- **Contrôle automatique** (`tests/miseenpage.js`) : sur 85 écrans (bureau, joueur, joueur sans photo, visiteur, onglets internes, blocs dépliés, fiches, face-à-face, règles, table de marque) et à 360 et 320 px, aucun texte ne déborde de sa case, ne sort de sa carte, n'est coupé sans « … » ; aucune tuile n'en chevauche une autre ; pas de défilement horizontal. Sur un vrai export : `node tests/miseenpage.js <export.json> <dossier> 360,320,390,412`.
- **Corrigé au passage** : tableau des stats avancées (`.tablewrap` défile, nom du joueur abrégé), libellés « interceptions » et « prochain : N » qui passent à la ligne, titres de carte avec liste déroulante qui passent sur deux lignes, libellé « N % du pack » placé hors de la barre tant qu'elle est trop courte (`PCT_IN`), carte « Les meilleurs de la saison » et tuiles sur une colonne ou deux en dessous de 340 px.
- **Courbe de la caisse** : l'étiquette du solde du jour essaie huit positions autour du point et prend celle qu'aucune courbe ne traverse.
- **Leçon** : le contrôle de débordement des tests ne regardait que la page entière, pas l'intérieur des cases, et mes captures de comparaison ne couvraient pas la trésorerie. Le nouveau test couvre les deux.

## Détail d'une zone et carte de tirs de la saison (13 décembre 2026)

- **Corners = tirs à 0°.** « 0° » est écrit dans les deux cases du demi-terrain, et la légende le dit.
- **Clic sur une zone** (Stats, séance ou saison ; feuille `zone`, `zoneData`, `zoneSheet`) : réussis / tentés, part de nos tirs notés, points par tir comparés à la moyenne, gauche et droite quand tous les tirs de la zone ont leur position, puis « Qui y tire le plus » (5 joueurs, au volume).
- **« Les plus adroits »** : il faut `ZONE_RANK_MIN` (10) tirs dans la zone pour être classé, et `ZONE_RANK_N` (3) joueurs classés pour que le classement s'ouvre. Avant, la feuille dit où on en est et qui est le plus proche. Le classement se fait sur une adresse prudente (`wilsonLow`, borne basse de Wilson à 1 écart-type) : à adresse égale le plus gros volume passe devant, et un petit échantillon chanceux ne bat pas un gros échantillon solide.
- **Carte de tirs de la saison** (`shotMapData`, `shotMapCard`, `shotMapImage`, image 1080 × 1920) : le demi-terrain avec chaque tir à son endroit (réussi ou raté), l'adresse par zone, trois constats (zone forte, zone maudite, « là où on s'entête » = la zone peu rentable où l'on tire le plus ; une zone compte à partir de `SHOTMAP_Z_MIN` = 15 tirs) et « Les mains sûres » (3 joueurs, points par tir prudents, à partir de `SHOTMAP_P_MIN` = 20 tirs notés).
- **Déblocage automatique** : la carte est publiable quand `SHOTMAP_PLAYERS` (5) joueurs ont 10 tirs dans une même zone. Avant, seul le bureau voit le bloc, avec « Voir un aperçu » ; l'image porte alors la mention « APERÇU · DONNÉES ENCORE MINCES » et le podium descend à 10 tirs. Après, tout le monde voit « Créer l'image ».
- **La maladresse reste collective** : aucun classement des moins adroits, seulement les zones.
- **Périmètre** : seuls comptent les tirs avec une zone notée, donc les matchs saisis en « Tirs » ou en « Complet ».

Test : `tests/zonedetail.js`.
- **Fiche joueur, « Part de tirs à 3 points »** (14 déc. 2026) : l'ancienne case « Tirs à 3 points · 0 sur 4 » se lisait comme une adresse (0 réussi sur 4 tentés) alors qu'elle donnait la part de ses tirs pris à 3 points. Elle s'appelle maintenant « Part de tirs à 3 points », affiche un pourcentage et « N de ses M tirs avec zone », et ne dit rien sous 10 tirs avec zone (« à partir de 10 tirs avec zone (4 pour l'instant) »).

## Fiche joueur en trois onglets (14 décembre 2026)

- **Onglets** (`#ficheTabs`, `sh.tab`) : **Résumé** (`season`, par défaut : alertes, présences / points / victoires, courbe de note, d'où vient la note), **Son jeu** (`game` : activité, tirs, moyennes, jeu collectif, duos), **Parcours** (`history` : paliers, records, victoires / défaites, présences, sanctions). Rien n'a été supprimé : tout est rangé. `sh.tab==='all'` affiche les trois à la suite ; ce n'est pas proposé dans l'appli, les tests s'en servent.
- **Portes** (`ficheDoor`, `ficheHooks`, `#ficheDoors`) : en bas de chaque onglet, une carte vers chacun des deux autres, avec une accroche tirée des chiffres du joueur (« Rebondeur : 3 rebonds par match », « Record : 12 points le 18 oct. · 9 dimanches joués »). La porte ouvre l'onglet et remonte en haut.
- **Son activité** (`activityData`, `activityCard`, `actHead`) : rebonds, rebonds offensifs, interceptions, contres, passes par balle perdue. Chiffres **par match saisi en complet**, jamais en total. Chaque ligne est une barre : remplie jusqu'à la valeur du joueur (pleine = le meilleur du groupe), avec un repère à la médiane ; orange au-dessus de la médiane, gris en dessous.
  - Le joueur entre dans le groupe de comparaison à partir de `ACT_MIN` (5) matchs complets, comptés comme partout ailleurs (dans l'effectif, et sur le terrain si le match est chronométré). En dessous, les barres sont verrouillées et la carte dit ce qui est déjà noté.
  - Le rang (« 👑 1er », « 3e ») n'est affiché que pour le premier tiers du groupe, et jamais pour une valeur nulle. Les autres voient seulement leur barre face à la médiane.
  - « Passes par balle perdue » = passes ÷ balles perdues (÷ 1 s'il n'en a perdu aucune), à partir de `ACT_ATR_MIN` (4) passes + pertes notées. Une ligne dont le meilleur du groupe est à zéro (souvent les contres) n'est pas affichée.
  - Le titre (`ACT_TAG` : Rebondeur, Chasseur de rebonds offensifs, Voleur de ballons, Protecteur du cercle, Gestionnaire) est sa meilleure ligne s'il y est dans le premier tiers ; sinon « Joueur d'équilibre ».
- **Détail au clic** : une barre ouvre le classement du groupe sur cette ligne (`act`, `actSheet` : top 5, sa ligne surlignée, sa position s'il est plus bas). Une zone du demi-terrain ouvre la feuille de zone avec **sa ligne en tête** (`#zoneMe` : ses réussis / tentés, son rang au volume, le groupe). Dans les deux cas « ← Retour à la fiche » ramène à la fiche, sur le même onglet (`sh.back`).
- **Ses tirs** : le bloc n'est plus replié. Quand les barres d'activité sont affichées, les petits totaux rebonds / interceptions / balles perdues ne sont pas répétés dessous.

Test : `tests/fiche3.js`.

## Le dimanche : « Qui es-tu ? », relecture de la saisie, niveau de saisie (14 décembre 2026)

- **« Qui es-tu ? »** (`whoDay`, `whoOn`, `whoCard`, `setMe`) : pour un visiteur qui n'a pas choisi son nom, la question passe tout en haut de l'accueil le jour d'une séance (en cours, préparée ou clôturée le jour même) et `WHO_DAYS` (1) jour après. Les joueurs du jour sont en pastilles : un tap identifie. La liste complète reste dessous. « Je regarde seulement » range la carte pour la journée (`hs-who-off`). Le choix habituel dans le bandeau d'accueil n'est alors pas répété.
  - **Lien `?moi=1`** : affiche la carte quel que soit le jour. Bouton « Lien Qui es-tu ? » dans les outils du bureau (partage ou copie). Sans effet pour quelqu'un de déjà identifié.
  - Rien ne change sur le fond : le choix est mémorisé sur l'appareil seulement, et seul le bureau ajoute des noms.
- **Relecture de la saisie** (`entryChecks`, feuille `chk`, `chkLine`) : à la clôture et dans « Journal des matchs », l'appli signale les lignes qui ressemblent à une erreur de doigt. Elle ne corrige rien seule. Chaque ligne a « Corriger » (ouvre la ligne dans le journal, puis revient à la liste) et « C'est bon » (gardé dans la séance, champ `chkOk`, bureau seulement).
  - Doublon : même action, même joueur, à `CHK_DUP_MS` (2 s) ou moins. Deux fautes de la même équipe, deux joueurs, à `CHK_FOUL_MS` (3 s) ou moins. Deux lancers collés à un panier du même joueur (`CHK_AND1_MS`, 25 s) : and-one probable. Passe sans panier juste avant, ou passe à soi-même. En complet seulement : rebond sans tir raté avant, interception sans balle perdue en face. Joueur hors du terrain (si le 5 est renseigné). `CHK_STOP_N` (4) actions ou plus au même instant du chrono : chrono resté arrêté, signalé mais non rattrapable.
  - Calé sur la saison : 11 séances, environ 3 400 actions, 20 lignes signalées, dont le doublon et l'and-one connus du 13 décembre. Les lignes ajoutées après coup ne sont pas contrôlées.
- **Coût de la saisie allégée** (`simpleCost`) : quand une séance mélange des matchs en complet et d'autres non, l'appli estime les actions hors points non notées, d'après la moyenne des matchs en complet du même jour (arrondi à 5). Affiché à la clôture et dans le journal.
- **Rappel du niveau** (`#lvlWarn`, action `lvl-back`) : entre deux matchs, si le niveau de saisie est plus bas que celui d'un match déjà joué ce jour-là, un bandeau le dit avec un bouton pour repasser au niveau le plus haut. Le niveau du match précédent était déjà repris par défaut : le trou venait d'un passage en simple jamais annulé.
- **Chrono arrêté** : l'alerte « touchez ▶ » comptait seulement les paniers. Elle compte aussi les tirs ratés, rebonds, balles perdues, interceptions et contres (deuxième action chrono arrêté).
- **Ménage** : 7 fonctions jamais appelées et le style `.pcard` retirés (1,5 Ko). Les 11 générateurs d'images pèsent 86 Ko sur 908 : aucun retrait sans chiffres d'usage.

Test : `tests/dimanche.js`.

## La norme du dimanche : comparer une séance aux autres (14 décembre 2026)

- **Principe.** Le collectif se compare en taux, jamais en totaux : un match s'arrête à 12 points ou 9 minutes, donc les points par match ne distinguent pas un dimanche d'un autre (15 à 18 sur toute la saison). Le joueur, lui, se lit sur la séance entière, en totaux ; le ladder et les trophées restent par match.
- **Une fiche par séance** (`sessProfile`) : adresse (réussis / tentés sur les matchs en Tirs ou Complet), passes pour 10 paniers, part de paniers à 3 points, écart moyen au score, meilleur total de points. Le bloc de Stats, l'image du Débrief, le film et les records lisent tous dedans. Ajouter un chiffre = une ligne dans `SN`.
- **Seuils** : `SN_MATCHES` (3) matchs pour qu'une séance compte ; `SN_SHOTS` (60) tirs notés pour parler d'adresse ; sous `SN_AST_FLOOR` (2) passes pour 10 paniers, la table ne notait pas les passes : la séance est absente de cette comparaison. Une séance saisie en simple est absente de l'adresse, jamais comptée comme mauvaise. Le match à 100 n'entre pas dans les jauges.
- **Ouverture d'une jauge** : `SN_MIN` (5) dimanches notés, celui du jour compris. Avant, la ligne est grise et dit « N dimanches notés sur 5 ». Elle s'ouvre seule.
- **« D'habitude »** = la moyenne des `SN_WIN` (5) dimanches notés précédents. États : record (bat le meilleur dimanche précédent d'au moins `SN_REC`, 5 %), au-dessus ou en dessous (écart d'au moins `SN_NET`, 15 %), dans la norme. Pour l'écart moyen, plus bas = plus serré ; les mots sont neutres (« plus serré », « plus large »).
- **Le fait du dimanche** (`sessNorm().fact`) : un seul, et seulement pour un record. Ordre : record de points d'un joueur sur un dimanche (tous formats, au moins 5 % au-dessus), puis adresse, passes, paniers à 3 points, matchs les plus serrés. Un simple « au-dessus » reste une pastille sur sa ligne. Simulé sur la saison : 2 faits sur les 4 dimanches éligibles (29 nov. et 13 déc.).
- **Où ça s'affiche** : Stats → séance → Récompenses, bloc « Ce dimanche face aux autres » (`normCard`, une jauge par chiffre : un point par dimanche, le trait = d'habitude, le point orange = ce dimanche ; un tap ouvre la saison, feuille `norm`) ; l'image du Débrief (bandeau du fait + jauges ouvertes) ; le film (diapo `norme`, seulement s'il y a un fait, avec la part du joueur). Rien sur l'accueil.
- **Record d'adresse personnel** : cinquième record de la fiche, à partir de `REC_ADR_MIN` (8) tirs notés dans la journée ; annoncé dans le film quand il tombe.

Test : `tests/norme.js`.
- **Image du Débrief en deux parties** (`summaryImage(sess,'poster'|'detail')`) : l'ancienne image unique (1 080 × 3 673 le 13 déc.) était illisible sur WhatsApp. **L'affiche** fait 1 080 × 1 920 pile, un écran de téléphone : équipes, MVP, 5 du jour, et le fait du dimanche quand il y en a un ; l'espace libre est réparti entre les blocs. **Le détail** porte le reste : leaders, zoom, jauges, chiffres du jour, résultats, fair-play. Le bouton « Image du Débrief » produit les deux, chacune avec son bouton d'enregistrement. Les résultats des matchs sont dans le détail seulement (choix du bureau).
- **L'affiche héros** (`heroPoster`, 15 déc. 2026) remplace l'affiche sobre dès qu'il y a un MVP (hors match à 100) : le MVP en grand, sa note du jour en chiffres géants derrière sa photo, la couleur de l'équipe gagnante en halo et en accents (l'or quand l'équipe est trop sombre, comme Noir), les équipes en bande (la gagnante en premier, cerclée d'or), puis « Ses coéquipiers » en visages et le 5 du jour.
  - **Son complice** : le coéquipier avec qui il a échangé le plus de passes décisives (reçues + rendues, au moins 2). Son visage est cerclé de la couleur du jour, avec le nombre de passes en pastille. Pas de phrase : la donnée dépend de la saisie des passes.
  - **Le fait du dimanche** : en macaron sur la photo seulement quand c'est le record de points du MVP lui-même ; tout autre fait (record collectif, record d'un autre joueur) passe en ruban doré sous la date.
  - Un MVP dans une équipe battue garde ses coéquipiers ; l'équipe gagnante garde son bloc et la couleur du jour. Sans photo : ses initiales sur un fond à la couleur du jour. Les photos sont stockées en 200 × 200 : elles sont agrandies près de deux fois sur l'affiche.
  - **Stats du MVP** : points, passes, victoires toujours ; rebonds (dès 1), interceptions et contres (à partir de 2) s'ajoutent quand la séance a des matchs en saisie complète. La pastille du complice dit le sens : « 6 passes pour lui », « 3 passes reçues » (du MVP), ou « ensemble » quand elles vont dans les deux sens.
  - **Fait d'armes dans le 5 du jour** (`posterFeat`, `POSTER_FEAT`) : une pastille dorée sous la vignette, un seul fait par joueur, jamais sur le MVP (ses stats sont déjà au-dessus). Seuils « à notre échelle », chacun atteint par environ 4 % des joueurs-dimanches de la saison : 4 paniers à 3 points, 6 passes, 8 rebonds, 3 interceptions, 2 contres, 20 points. Ordre de priorité : celui de cette liste.

## Table de marque au terrain : plein écran, dernière action, chrono (15 décembre 2026)

- **Plein écran** (`lvFull`, action `lv-full`) : à la table au terrain, le bandeau du haut et la barre d'onglets sont masqués par défaut. Le terrain gagne environ 17 % de hauteur (il est limité par sa largeur) et le journal devient visible sans défiler. Bouton « Quitter le plein écran » à côté du menu ⋯ ; le choix reste sur l'appareil (`hs-lv-full`).
- **Dernière action** (`#lastAct`) : une ligne fixe sous le score dit la dernière action saisie ; la toucher ouvre sa correction. « Annuler » est au bout de cette ligne (il n'est plus sous le terrain). Le journal en dessous montre les actions d'avant.
- **Chrono arrêté** : le tableau de marque prend un liseré orange et le chrono passe à l'orange (il pulse). Le message qui recouvrait « Contre » et « Annuler » ne s'affiche plus à la table au terrain. Ailleurs, une pastille « Chrono arrêté » s'ajoute au tableau et le message reste.
- **Le chrono repart seul** (`CLOCK_GO`) : après un arrêt sur un sifflet (dernière minute), un tir, un rebond, une interception ou un contre relancent le chrono, avec le message « Chrono relancé ». Jamais après un arrêt voulu (⏸ blessure / litige), ni quand l'objectif est atteint. Une faute, un lancer ou une balle perdue ne le relancent pas.
- **Fautes** : à la table au terrain, le bouton F est neutre (dix boutons rouges ne signalaient plus rien) et les fautes du joueur sont des pastilles orange à côté de son nom. Pas de rouge « à la limite » : nos règles n'ont pas de limite de fautes personnelles.
- **Relecture dès la fin du match** (`#chkLast`) : entre deux matchs, le bureau voit « N lignes à vérifier sur le match X » et la feuille de relecture limitée à ce match. Les contrôles sont ceux de la clôture.
- « Tir raté sorti » existait déjà (bouton du bandeau de rebond, action `out` avec `miss`) : rien à ajouter.

## Table au terrain, version 2 : un terrain plus grand, où rien ne recouvre rien (15 décembre 2026)

- **Le terrain est dessiné avec ses vraies lignes** : ligne à 3 points, raquette, cercle des lancers, demi-cercle sous le panier, rond central. Les zones gardent leurs formes (`CRT_SHAPES`) ; les limites entre zones à 3 points (corner, 45°, axe) sont en pointillé.
- **Plus grand** : étiré de `CRT_K` (1,16) en hauteur, colonnes de joueurs un peu plus étroites, ligne « X attaque » passée dans le terrain. Sur une tablette de 1200 × 750 : 752 × 467 au lieu de 742 × 394, soit 19 % de surface en plus. Les cercles sont légèrement ovales : la taille des cibles passe avant les proportions.
- **La couleur a trois rôles** : la teinte de l'équipe dit la valeur du tir (`CRT_OP` : raquette soutenue, mi-distance moyenne, tout le 3 points sombre) ; le blanc dessine les lignes ; l'orange est réservé à ce qu'on vient de toucher (zone choisie, dernier tir cerclé) et au panier. Une équipe en noir est éclaircie sur le terrain, sinon les trois teintes se confondent.
- **Les `CRT_SHOTS` (15) derniers tirs** restent marqués à l'endroit du doigt : point = réussi, croix = raté.
- **Rangée du bas unique** : dernière action (la toucher ouvre sa correction), Annuler, Lancer franc, Contre, plein écran, ⋯. Boutons de 56 px. **Le choix du tireur prend la place de cette rangée** (✓ et ✗ de 54 px) : il ne s'ouvre plus par-dessus l'écran, le terrain reste entièrement visible et rien ne bouge au-dessus.
- « Inverser » devient un bouton rond ⇄ en haut du terrain, sur la ligne médiane.
- **Animations** : la marque du tir apparaît en grossissant (0,26 s), l'anneau du dernier tir se pose une fois (0,7 s). Rien ne boucle ; tout est coupé si l'appareil demande moins d'animations.

## Capitaine de la saison (15 décembre 2026)

- Nouveau trophée de la course, une petite distinction de fin de saison. Les capitaines choisissent leurs joueurs à tour de rôle parmi les présents : le bilan de leurs équipes dit ce qu'ils ont composé et mené.
- **Critère** : le meilleur pourcentage de victoires avec ses équipes (`captainStats`, `captainAward`). **Seuil** : `CAP_MIN` (4) dimanches comme capitaine. **Départage** : dimanches finis premier, puis écart de points. Le match à 100 et les séances au classement approximatif ne comptent pas.
- Il s'affiche avec les autres dans Stats → Saison → Trophées et suit les mêmes règles de clôture et de proclamation. Sous le seuil, il est listé dans « pas encore attribués ».
- Écarté : « faire mieux que le niveau de l'équipe ». Comme le capitaine compose lui-même son équipe, ce critère aurait puni celui qui choisit bien.

Test : `tests/capitaine.js`.

## Temps de jeu (15 décembre 2026)

- Le temps de jeu vient du 5 de départ et des changements saisis (`r.min`, `r.tGp`). `minTxt(r)` : rien si aucun de ses matchs n'est chronométré, « ≈ » si une partie seulement l'est.
- **Chacun voit le sien** : sur sa carte du dimanche à l'accueil (ligne « N min sur le terrain », sortie du volet replié), sur la fiche en image (« 5 matchs joués · 38 min ») et dans le film (« 38 minutes sur le terrain »). Pas sur l'affiche du Débrief.
- **La vue de tous les temps est réservée au bureau** (`timeBoard`, Stats → séance → Équipes, carte repliée) : matchs, minutes en barres, points pour 10 minutes (à partir de 5 minutes jouées). Décision du bureau : le temps de jeu comparé entre joueurs est une information sensible dans un groupe loisir.
- Vérifié sur le 13 décembre : 388 actions, aucune par un joueur que l'appli croyait sur le banc ; temps de 11 à 58 minutes selon les joueurs. Avant le 8 novembre, le 5 de départ n'était pas saisi : pas de temps fiable.

Test : `tests/temps.js`.
- **Sur la saison ou un mois** (`timeBoardSeason`, Stats → Saison → Classement, en bas, carte repliée, bureau seulement) : dimanches chronométrés, temps cumulé en barres, moyenne par dimanche joué. Un dimanche compte dès que le 5 de départ ou des changements y sont saisis.
- **Colonne « Min » du tableau du classement** : visible de tous, comme depuis l'origine (cachée quelques heures le 15 décembre, puis remise : « il n'y a pas de gros enjeu »). Les cartes « Temps de jeu · vue du bureau », elles, restent au bureau.

## Fermeture animée des fiches

- Quand on ferme une fiche (joueur, zone, détail, toute fenêtre du bas), elle glisse vers le bas en 0,2 s et le voile s'efface, au lieu de disparaître d'un coup.
- L'appli utilise les transitions de vue du navigateur. Si le navigateur ne les gère pas, ou si l'appareil demande des animations réduites, la fermeture reste immédiate, comme avant.
- Le retour d'un détail vers la fiche d'origine (bouton retour) ne change pas : il reste immédiat.
- L'ouverture ne change pas : montée de la fiche et photo qui vole depuis la liste existaient déjà.
- Sous pilotage automatique (tests), la transition est coupée pour que l'écran soit lu juste après le clic. Le réglage `hs-vt` à 1 la force : `tests/transitions.js` s'en sert.

## Voix témoin (table de marque)

- Le marqueur commente le match à voix haute en saisissant au doigt comme d'habitude. L'appli écoute, **ne saisit jamais rien toute seule**, et signale ce qui a été dit sans être saisi.
- Bouton 🎙 dans la rangée d'outils de la table (les deux tables, tous les formats). Coupée par défaut ; à réactiver après un rechargement de la page. Réservée à qui peut saisir.
- L'écoute reste ouverte tant qu'un match est en cours et que la table est à l'écran. Si le navigateur coupe le micro, l'appli le relance seule (0,3 s ; plus lentement sans réseau).
- Une phrase est découpée à chaque mot d'action (panier, tir, trois points, rebond, passe, interception, balle perdue, contre, faute, lancer franc). Une action n'est retenue que si elle porte le prénom d'un joueur des deux équipes du match.
- Prénom reconnu à partir de 72 % de ressemblance de son. Deux joueurs à moins de 8 points l'un de l'autre : l'appli ne tranche pas, sauf si l'un des deux sons est plus long (« Stéphane B » bat « Stéphane »).
- « Panier », « points », « dedans » = marqué. « Tir » seul ou « raté » = tir raté. Corner, 45° et axe = 3 points.
- Seules les actions du niveau de saisie du match comptent : points, lancers, fautes, passes en simple ; plus les tirs ratés en « tirs » ; plus rebonds, interceptions, balles perdues et contres en complet.
- Comparaison : une action dite est « saisie » s'il existe une action du même type et du même joueur à moins de 30 secondes. Sinon c'est un écart :
  - **pas saisi** → Ajouter (l'action est insérée à l'heure où elle a été dite, marquée « ajoutée après coup ») ;
  - **valeur différente** (dit 3 points, saisi 2) → Corriger ;
  - **autre joueur saisi au même moment** (à moins de 12 secondes) → « C'était X » ou « Ajouter en plus » ;
  - **« … annulé »** après une action saisie → Supprimer. Après une action seulement dite, les deux phrases s'annulent.
  - Tout écart peut être ignoré.
- Prénom pas compris : l'appli demande de qui il s'agissait. Le son est retenu sur l'appareil pour ce joueur (8 sons au plus par joueur).
- Pendant le jeu, aucun message et aucune fenêtre : seul le compteur du bouton change. Les écarts se consultent quand on veut, et la fenêtre de fin de match les rappelle.
- Le journal de ce qui a été entendu reste sur l'appareil (600 phrases par match au plus). Il ne part pas dans la base. « Copier le journal » le met dans le presse-papiers avec la liste des actions saisies.
- Non pris en charge : les remplacements et les réattributions dits à voix haute (« c'était plutôt Nicolas »).

### Relecture par l'IA (voix témoin)

- Réservée aux comptes bureau connectés. Elle se lance à la demande, depuis la fenêtre de la voix : jamais toute seule, jamais pendant le jeu.
- L'appli envoie au relais (`docs/relais-voix-worker.js`, hébergé chez Cloudflare) : les joueurs du match, les 150 dernières phrases entendues et les actions saisies sur la même période. Le relais vérifie la connexion et la liste des e-mails autorisés, puis interroge Claude. La clé de l'API ne quitte pas le relais.
- L'IA renvoie quatre genres d'écarts : ajouter, corriger (réattribuer une ligne ou changer 2/3 points), supprimer, remplacement. L'appli écarte ceux qui visent un joueur hors match, une ligne inexistante ou un type d'action non suivi à ce niveau de saisie.
- Rien n'est appliqué sans un appui. Un remplacement n'est noté que si le sortant est sur le terrain et l'entrant sur le banc de la même équipe ; il est noté à l'heure de l'appui.
- Le nombre de jetons consommés s'affiche sous le résultat. Si le relais refuse ou tombe, le message s'affiche et la voix témoin à mots-clés continue de marcher.
- Retour en direct : dans la fenêtre de la voix, les derniers mots entendus s'affichent au fil de l'eau. Si le micro n'entend rien (le navigateur signale « pas de parole »), un message rouge demande de vérifier le micro choisi.

### Compréhension du commentaire (réglée sur un vrai commentaire, `tests/voixreel.js`)

- **Passes.** « Passe de X à Y » décrit le jeu et n'est pas comptée. Elle devient une passe décisive seulement si elle est suivie d'un panier marqué par un autre joueur dans la même phrase, ou si elle arrive juste après (« panier de Y sur une passe de X », en fin de phrase, sans destinataire, à moins de 10 secondes).
- **Qui fait l'action.** Le prénom cherché est celui qui suit le mot d'action. Pour une passe, le prénom précédé de « à », « pour » ou « vers » est celui qui reçoit.
- **Tir sans prénom.** Il revient à celui qui vient de recevoir la passe, de prendre le rebond ou d'intercepter dans la même phrase.
- **Un seul tir pour plusieurs mots.** « Tir de Kevin, deux points marqués » ou « trois points de Loïc à 45, tir raté » font une seule action. Un tir annoncé sans résultat, puis « deux points marqués » à la phrase suivante (moins de 10 secondes), aussi.
- **Prénoms collés.** Pour un prénom qui commence par une voyelle, l'appli reconnaît aussi la forme collée : « Dylan » = d'Ilan, « dédié » = d'Eddy.
- **Déformations corrigées avant lecture** : « tiens / tire / pierre de… » = tir ; « tu es raté » = tir raté ; « tu as mis distance » = tir à mi-distance ; « shot / chute / chauds » = shoot ; « place de… » = passe ; « val perdu » = balle perdue.
- **Mots jamais pris pour un prénom** : les mots du jeu et leurs formes (« marqués » n'est pas Marc), les petits mots du français parlé, les chiffres.
- Le bouton « Copier le journal » est visible en bas de la fenêtre, hors du volet.

## Match simulé (`simu.html`)

- Page à part, sans lien depuis l'appli. Elle anime un match de 3 minutes vu du dessus (14 possessions, 2 équipes de 5, deux remplaçants chacune) pour que le marqueur le commente à voix haute.
- L'écoute et la compréhension sont celles de l'appli : la table d'entraînement tourne dans un cadre caché et c'est sa voix témoin qui travaille. Rien ne part dans la base.
- Le scénario contient tous les types d'actions, un remplacement et trois décisions de l'arbitre (3 points ramenés à 2, faute réattribuée, panier annulé pour faute offensive).
- Les passes, tirs et rebonds se lisent sur le terrain. Fautes, contres, interceptions, remplacements et décisions de l'arbitre sont annoncés en un mot au-dessus du terrain.
- Bilan de fin : chaque action réelle est marquée comprise, pas comprise, mauvaise valeur, ou « rôle de l'IA » (corrections et remplacements). Une action est comprise si l'appli a entendu le même type et le même joueur entre 3 secondes avant et 16 secondes après. Les actions entendues sans équivalent sont listées « en trop ».
- « Copier le rapport » donne la chronologie mêlée du réel et de l'entendu.
- Trois vitesses : lente (×0,7), normale, rapide (×1,4).

### Voix : relecture de toute la séance, cartes rapides, passes gardées

- **Après le match.** Le journal de chaque match reste consultable. Entre deux matchs (ou deux quart-temps), une ligne « 🎙 N écarts entre ta voix et ta saisie » ouvre la relecture. Des onglets permettent de passer d'un match à l'autre. Sans match en cours, il n'y a pas de bouton d'écoute.
- **Ajouter sur un match terminé** est permis. L'action est insérée à l'heure où elle a été dite. Si le score ne donne plus le même vainqueur, l'appli le signale sans rien changer d'autre.
- **Cartes.** Chaque écart est une carte : heure, joueur, action, ce qui a été saisi, les mots entendus. Un grand bouton accepte (Ajouter, Mettre +3, C'était X, Supprimer), un bouton ✕ ignore. Pour « autre joueur saisi au même moment », un bouton + ajoute en plus.
- **Tout ajouter.** Quand au moins deux actions sont « pas saisies », un bouton les ajoute toutes. Il demande un second appui de confirmation. Il ne touche ni aux corrections ni aux suppressions.
- **Passes de jeu.** « Passe de X à Y » est gardée dans le journal (qui passe, à qui), sans jamais devenir un écart ni une statistique officielle. Elle sert à reconstituer le jeu après coup.
- **Export.** « Copier ce match », « Copier toute la séance », « Télécharger la séance » (fichier texte) : le commentaire horodaté, ce que l'appli en a compris, et les actions saisies.

### Compréhension d'un commentaire continu (réglée sur un second vrai commentaire)

- **Sujet avant le verbe.** « Ilan tire », « Alex passe la balle à David », « Hugo transmet » : le prénom collé juste avant le mot d'action en est l'auteur. Ordre de priorité : prénom collé après le mot (« rebond de Cyril ») ; sujet juste avant ; prénom plus loin introduit par « de / par / pour » ; pour un tir seulement, le dernier prénom cité ou celui qui a le ballon.
- **Autres mots pour une passe** : transmet, donne, sert, ressort, décale. « Tire » et « tirer » valent tir. « Marcher » vaut balle perdue.
- **Coupures** : « remise en jeu », « remonte / remontée », « remplacement », « changement » ferment l'action précédente. Le joueur qui remonte la balle devient le porteur du ballon.
- **Tir annoncé, résultat après.** « Tire à 3 points » sans « marqué », « validé », « raté »… reste en attente ; la suite de la phrase ou la phrase suivante le conclut.
- **Une phrase de correction ne crée jamais d'action** : « correction », « plutôt », « c'est pas », « n'est pas », « pas pour / sur / en », « en fait », « erreur ». Seule l'annulation explicite (« annulé ») propose une suppression. Le reste est le rôle de la relecture par l'IA.
- **Heure de chaque action dans une longue phrase.** Un commentaire continu arrive par blocs de 20 à 40 secondes. L'appli note le début et la fin du bloc et place chaque action entre les deux, selon la position de ses mots. C'est cette heure estimée qui sert à rapprocher la voix de la saisie.
- **Prénom allongé** : « Julio » vaut Jules (le début du prénom suffit, 2 lettres de plus au maximum).
- **Deux prénoms différents collés** (« passe de Jules Ilan ») : le second reçoit la passe.

### Sauvegarde en ligne du journal de la voix

- Pour un compte bureau connecté, le journal de chaque match est envoyé dans la base (`voice/{séance_match}`) 15 secondes après la dernière phrase, à l'ouverture de la fenêtre de la voix, entre deux matchs et quand l'appli passe en arrière-plan. Il contient l'heure de début et de fin de chaque phrase, son texte, et les phrases tranchées à la main.
- Lecture et écriture : bureau uniquement (règle `match /voice/{id}` dans `firestore.rules`). Le texte n'est jamais public.
- Sur un autre appareil, les journaux de la séance qui manquent sont récupérés à l'ouverture, et les actions sont recalculées.
- La fenêtre de la voix indique l'état : sauvegardé à telle heure, refusé (règle manquante), ou gardé sur l'appareil seulement (marqueur sans compte bureau).

### Lexique du commentaire de basket

- L'appli ramène les synonymes et les anglicismes aux mots qu'elle connaît, avant de lire la phrase :
  - **tirs** : floater, step-back, fadeaway, pull-up, jump shot, tir en suspension, bras roulé ; lay-up, double pas, claquette (dans la raquette) ; dunk, smash, alley-oop (comptés marqués) ; tir primé, derrière l'arc, longue distance (3 points) ;
  - **résultat** : ficelle, filoche, swish, ça rentre, c'est dedans, fait mouche, inscrit (marqué) ; air ball, brique (tir raté) ; ça sort, ça ressort, trop court, trop long, gamelle (raté) ;
  - **passes** : kick-out, extra passe, renversement, main à main, caviar, offrande, assist, lob, alimente, écarte, trouve, transmet, donne, sert, ressort, décale ;
  - **pertes et récupérations** : turnover, perd la balle, marcher, reprise de dribble, retour en zone, 3 secondes, passage en force (balle perdue) ; steal, vole / pique / chipe la balle (interception) ; block, bâche (contre) ;
  - **zones** : 0 degré (corner) ; tête de raquette, plein axe, face au cercle (axe) ; poste bas, dans la peinture, sous le cercle (raquette) ; à 4 ou 5 mètres (mi-distance) ; gauche et droite.
- **Étiquettes de jeu.** Chaque action garde, dans le journal, la façon dont elle s'est jouée : drive, kick-out, extra passe, main à main, backdoor, pick and roll, contre-attaque, panier avec la faute, floater, step-back, alley-oop, dunk, lay-up, et le nombre de dribbles annoncé. Elles ne changent aucune statistique officielle.
- « Panier avec la faute » est un panier, pas une faute du tireur. « Contre-attaque » n'est pas un contre.
- **Qui subit.** « Cyril contre Hugo », « faute de Cyril sur Hugo » : le prénom introduit par « sur » ou placé après le verbe est celui qui subit, pas l'auteur.
- Un prénom dit mais pas reconnu (« 3 points de GO ») bloque toute déduction : l'appli demande de qui il s'agit au lieu de deviner.

## Bouton Retour

- Le bouton Retour du téléphone ou du navigateur et le bouton « Fermer » suivent la même règle : on revient à ce qui a ouvert la fenêtre.
  - Fiche → duel (ou autre fiche, détail d'une zone, norme, action) → Retour : on revient à la fiche, sur le même onglet.
  - Relecture → correction d'une action → Retour : on revient à la relecture.
  - Voix ouverte depuis la fin de match → Retour : on revient à la fin de match.
  - Sinon la fenêtre se ferme.
- Sans fenêtre ouverte, Retour ramène à l'écran visité juste avant (12 écrans gardés). Arrivé au premier écran, il ne fait plus rien : il ne quitte pas l'appli.
- Depuis la table de marque, sans écran précédent, Retour ramène à l'Accueil. Le marqueur invité par lien reste sur la table.

## Relecture unique et fenêtre de la voix en onglets

- La fenêtre de la voix a trois onglets : **À relire**, **Prénoms**, **Journal**. Elle s'ouvre sur « À relire ».
- « À relire » réunit les deux contrôles du match regardé : les saisies douteuses (doublons, fautes sans suite…) et les écarts entre la voix et la saisie. Une saisie douteuse a deux boutons : « Corriger » et « C'est bon ».
- Les saisies douteuses ne sont cherchées que sur un match terminé, comme avant : pendant le match, l'onglet ne montre que les écarts de la voix.
- Après une correction ouverte depuis cette fenêtre, on y revient (bouton Fermer comme bouton Retour).
- Entre deux matchs, une seule ligne quand le match a été commenté : « N points à relire ». La ligne de relecture de saisie seule ne s'affiche que pour un match sans voix.
- L'ancienne fenêtre de relecture reste pour le Débrief, la clôture et les séances sans voix.
- « Prénoms » : jusqu'à 6 prénoms non compris, avec les joueurs du match à choisir.
- « Journal » : les phrases entendues, l'état de la sauvegarde en ligne, et deux exports seulement : Copier (le match, ou la séance dès qu'il y a plusieurs matchs commentés) et Télécharger la séance.
- Le texte d'explication ne s'affiche que tant que rien n'a été entendu.
- La première page d'essai `voix.html` est retirée : la table d'entraînement et le match simulé la remplacent.

## Accueil du bureau

- Pour un compte bureau, la carte « Prochaine séance » a un seul gros bouton (préparer ou reprendre la préparation). Agenda, itinéraire, règles, lien du direct et « modifier » sont en icônes sur une ligne, chacune avec son libellé.
- « À traiter » vient juste sous cette carte, avant les trois chiffres et les outils. Son titre donne le nombre de points.
- Une préparation passée jamais lancée n'est plus une grande carte : c'est une ligne de « À traiter », avec « Rouvrir » et « Supprimer ».
- Le joueur et le marqueur gardent leurs boutons avec texte. Le jour d'une séance, la carte du direct reste en tête.

## Demi-terrain des fiches

- Le cercle du panier est dessiné dans le ton des lignes. L'orange est réservé aux tirs réussis.
- Sous le terrain de la fiche en image, une ligne dit combien de paniers ne sont pas placés : « + 1 panier en saisie simple, non placé ». Un panier saisi en simple n'a pas de zone.

## Voix : règles tirées de la séance d'essai du 18 décembre

- « À trois points » après « à » est un endroit, pas un tir : « s'arrête à trois points », « dans le corner à trois points ». Un panier demande un mot de tir ou de résultat (panier, marqué, shoot…), ou « 3 points de / pour X ».
- « X pour Y », entre deux prénoms et sans verbe, est une passe de X à Y. Pas après « passe de X pour Y », où le verbe est déjà là.
- Celui qui vient de recevoir la balle dans la phrase est celui qui fait la passe suivante quand elle n'a pas de sujet.
- La passe décisive va à celui qui a servi le marqueur. Une passe allée à un autre joueur que le marqueur n'en est pas une. « Sur une passe de X », dit après le panier, fait foi.
- « Pas faute de X », « ce n'est pas une faute de X » : rien n'est compté, et la faute de X dite juste avant est retirée.
- La même action dite deux fois de suite pour le même joueur (faute, interception, contre, balle perdue, rebond) ne compte qu'une fois. D'une phrase à l'autre, une faute, une interception, un contre, une balle perdue ou une passe décisive redite dans les 15 secondes n'est pas une seconde action.
- Déformations ajoutées : shut, shout, shooter = shoot ; « au bon français », « rebond francift » = rebond offensif ; drave = drive ; balade = balle ; passer = passe.

## Tri par l'IA

- Le bouton « Trier » envoie le commentaire et la saisie au relais. L'appli compare ensuite chaque carte au relevé de l'IA.
- Une carte est « confirmée » quand l'IA relève le même écart : même joueur, même action, même phrase ou à moins de 45 secondes. Un relevé de l'IA ne confirme qu'une carte.
- Trois blocs : « Confirmé par l'IA » avec un bouton pour tout ajouter (deux appuis) ; « Relevé par l'IA seulement » (corrections, remplacements, phrases sans prénom) ; « Non confirmé par l'IA », replié, avec un bouton pour tout écarter (deux appuis).
- Rien n'est ajouté ni écarté sans un geste du marqueur.
- À l'ouverture de la relecture d'un match terminé, le tri part seul, une fois par état du journal. Pendant le match, il faut le demander.
- Le relais lit la réponse de l'IA même coupée, garde les écarts complets, et dit pourquoi quand il ne peut rien lire.

## Chasubles en cours de séance

- « Modifier les équipes » (entre deux matchs, ou menu « … » de la table) propose pour chaque équipe sa chasuble et son capitaine.
- Changer la chasuble change la couleur et le nom de l'équipe pour toute la séance, matchs déjà joués compris. Les joueurs, les actions et les scores ne bougent pas.
- Choisir une couleur déjà portée par une autre équipe échange les deux chasubles : deux équipes n'ont jamais la même.
- Avant le lancement, la chasuble se règle toujours à l'étape 3 de la préparation.

## Apprendre ma voix

- Bouton « 🎙 Prénoms » entre deux matchs, et dans l'onglet « Prénoms » de la fenêtre de la voix. Bureau et marqueur, sur un navigateur qui a la reconnaissance vocale.
- La liste est celle des joueurs présents du jour. On appuie sur « Dire », on dit « rebond de » et le prénom.
- Si le micro comprend déjà le prénom, rien n'est retenu. Sinon, ce qu'il a entendu est gardé comme un son de ce joueur (8 au plus par joueur).
- Un son qui est déjà celui d'un autre joueur du jour est refusé : il faut ajouter l'initiale.
- Les sons restent sur l'appareil. À refaire sur chaque appareil, avec le micro du jour. « Oublier » les efface pour un joueur.
- Pendant qu'on dit un prénom, l'écoute du match est suspendue ; elle reprend seule.

## Retours de la seconde séance d'essai du 18 décembre

- « Zones de tir » et « Saisie au terrain » ne portent plus la mention « à l'essai ».
- Barre du bas de la saisie au terrain : tous les boutons ont la même hauteur et le même arrondi. Les outils (Voix, plein écran, menu) sont à droite ; plein écran et menu sont des icônes.
- Carte de la voix : elle montre le morceau de phrase autour de l'action (environ 130 caractères, sur 4 lignes au plus), pas le début du commentaire.
- Tri par l'IA : les cartes partent au relais avec leur phrase. L'IA rend un avis par carte (juste ou non, avec une raison courte affichée sur la carte) et n'ajoute que ce qu'aucune carte ne couvre. Avec un ancien relais, l'appli retombe sur la comparaison de la version précédente.
- « Apprendre ma voix » : le micro du match est refermé avant d'ouvrir celui des prénoms, avec jusqu'à trois nouveaux essais si le navigateur ne l'a pas encore libéré. L'écoute du match reprend seule ensuite.
- Analyseur : « tente de passer » (entendu « temps de passer », « entend de passer ») est une passe qui n'arrive pas : jamais décisive, et la balle perdue qui suit est celle du passeur. « Vers le panier » est une direction, pas un tir. « De X à trois points, panier marqué » : X est le tireur, à 3 points. « Panier sur une passe de X » : X est le passeur. Un tir annoncé à 3 points puis conclu à la phrase suivante reste à 3 points, sauf si « deux » est dit. La phrase suivante se rattache à la précédente si elle commence moins de 10 secondes après sa fin.
- Déformations ajoutées : « tir à tes » = tir raté ; « tiers de » = tir de ; « passe là-bas », « à Bala », « à Balard » = passe la balle à ; « repasse » = passe ; « sur une place de » = sur une passe de.

## Suppression d'une séance et autres appareils

- Supprimer une séance écrit une trace dans les réglages partagés (`delS`, les 20 dernières).
- Un appareil qui a encore cette séance dans son journal de reprise, en mémoire ou en attente d'envoi l'abandonne : il ne la renvoie pas dans la base et affiche « Séance supprimée depuis un autre appareil ».
- Le journal de reprise n'est rejoué qu'une fois les séances et les réglages chargés. Sans trace de suppression, la reprise hors ligne marche comme avant.

## Retours de l'essai de la nuit du 18 au 19 décembre

- Le bloc des relevés propres à l'IA s'appelle « Trouvé par l'IA, à valider ». Il dit quoi faire, et propose « Ajouter les N » (deux appuis) quand il y a au moins deux actions à ajouter.
- Sous « Tri par l'IA », une ligne donne le coût du dernier tri : jetons, durée, modèle.
- « À la place de X » est un remplacement, pas une passe. Remplacement, emplacement, changement, « entrée de », « remplace » : aucune action, et personne ne prend le ballon.
- « Se fait contrer par X » : tir raté du tireur et contre de X.
- « Contre-att… » mal entendu reste une contre-attaque, pas un contre.
- « Qui tire de nouveau, panier marqué » après un rebond : le panier va au rebondeur. « Tiers manqué de X » = tir manqué de X.

## Droits

- Le dépôt contient un fichier `LICENSE` : tous droits réservés, Wilfried SIMB NAG, pour la Hoops Basket Association. Le code est visible parce que l'appli est hébergée sur GitHub Pages ; cette visibilité ne vaut pas autorisation.
- Sous l'accueil, après la version : « © 2026 Wilfried SIMB NAG pour la Hoops Basket Association · tous droits réservés ».
- La table d'entraînement (`?mode=test&demo=table`) reste le moyen de s'entraîner sans copie de l'appli.

## Onglet « Profil » de la fiche joueur

- Nouvel onglet entre « Résumé » et « Son jeu », visible de tous. Inspiré de Metrics (radar en percentiles, adresse réelle, stats au temps de jeu, glossaire), adapté à nos dimanches.
- Seuls les matchs de la saison saisis en complet comptent. Un joueur est classé à partir de 6 matchs complets où il a joué. Avant, il voit une barre « n sur 6 ».
- Radar sur 6 axes, chacun de 0 à 100 = sa place parmi les joueurs classés (50 = la moitié fait mieux). Le radar s'ouvre à partir de 5 joueurs classés.
  - Marque, Passe, Rebond : points, passes décisives, rebonds pour 10 min de jeu.
  - Défense : moitié interceptions et contres pour 10 min ; moitié « défense quand il joue » = points encaissés par son équipe pour 10 min quand il est sur le banc, moins quand il est sur le terrain. Le banc compte aussi les matchs complets de son équipe qu'il a passés à attendre (on change surtout entre deux matchs). Cette moitié reste à 50 tant qu'il a moins de 18 min sur le banc, soit environ deux matchs.
  - Adresse : adresse réelle = points / (2 × (tirs tentés + 0,44 × lancers tentés)).
  - Volume : tirs tentés + 0,44 × lancers + passes décisives + balles perdues, pour 10 min.
- Toucher un axe affiche ses chiffres. Une phrase donne le point fort et ce qui est à travailler.
- Quatre chiffres : adresse réelle (et écart avec le groupe), points pour 10 min (et écart), part de ses paniers saisis juste avant ou après une passe décisive d'un coéquipier, « Je me sers moi-même » (rebond offensif pris sur son propre tir raté, dans les 2 actions suivantes).
- « Où il tire, où il marque » à partir de 8 tirs placés : une barre par zone, sa longueur = part de ses tirs (gris), la partie orange = ses paniers. À droite, réussis/tentés, et le pourcentage à partir de 10 tirs dans la zone. Aucune zone n'est mise en avant par la couleur : l'orange ne veut dire que « réussi ».
- Le glossaire « Comment c'est calculé » est en bas de l'onglet.

## Corrections de feuille (fichier de corrections)

Cas du 20 décembre 2026 : un joueur saisi sous le nom d'un autre sur tout un match, un joueur noté présent qui n'est pas venu.
Le fichier de corrections accepte trois opérations de plus, vérifiées dans l'ordre du fichier sur une copie de la séance :

- `swap` (`match`, `team`, `from`, `to`) : dans ce match et pour cette équipe, tout ce qui est au nom de `from` passe à `to`.
  Cela couvre les actions, le cinq de départ, les remplacements et la feuille du match. Un remplacement qui devient « X remplace X » est retiré.
  Refusé si `to` a joué pour l'autre équipe dans ce match, si les deux sont dans le cinq ou si les remplacements ne tiennent plus.
- `absent` (`pid`) : le joueur sort des présents, des équipes et des feuilles de match. Refusé s'il lui reste une action ou du temps de jeu.
- `team` (`pid`, `to`) : il change d'équipe dans la composition de la séance. Le changement est noté dans les mouvements du jour.

Aucune de ces opérations ne touche au score ni aux vainqueurs. Le règlement d'un absent se retire à la main dans la trésorerie.
- **Retirer un mouvement** : `unmove` (`pid`, `t`) enlève une ligne des « Mouvements du jour », repérée par le joueur et l'heure du mouvement. Seule la liste change : les équipes et les feuilles de match ne bougent pas. Rejouer le fichier ne fait rien.
- **Corriger le moment d'un mouvement** : `movefix` (`pid`, `t`, `afterMatch`) change seulement « après le match N » d'une ligne des « Mouvements du jour ». Les équipes et les feuilles ne bougent pas.

## Fin de match : le score désigne le vainqueur

Idée d'Audrey (20/12/2026), pour éviter de valider le mauvais vainqueur à la table.
- Le score s'affiche en grand. Un gros bouton qui pulse, aux couleurs de l'équipe qui mène, valide le vainqueur au score.
- L'autre équipe reste possible, parce que le score de l'appli peut être faux si un panier a été oublié. Elle demande deux appuis : le premier affiche un avertissement rouge, le second valide. Un double appui rapide (moins de 0,7 s) ne compte pas.
- En cas d'égalité, rien ne change : deux boutons égaux.

## Ajouter une action oubliée : rebonds, interceptions, pertes, contres

Le bouton « + Ajouter une action oubliée » propose aussi le rebond défensif, le rebond offensif, l'interception, la balle perdue et le contre. Ces choix n'apparaissent que si le match a été saisi en mode complet, le seul où ces actions comptent. Premier cas : le rebond de Philippe après son contre au M9 du 20/12.

## Journal de la voix après la séance

Le journal de la voix est sauvegardé en ligne, et le bureau seul peut le lire. Une fois la séance clôturée, il reste accessible depuis Stats, séance, onglet Équipes, dans « Journal des matchs » : la ligne « 🎙 Journal de la voix » propose « Télécharger ». Le fichier voix-AAAA-MM-JJ.txt contient, pour chaque match, les phrases dites puis ce qui a été saisi, pour comparer.

Correctif du 20/12 : dans Stats, quand aucune séance n'est choisie dans la liste, l'appli affiche la dernière séance. « + Ajouter une action oubliée » et ✎ sur une ligne du journal se fermaient alors aussitôt. Ces deux boutons désignent maintenant eux-mêmes leur séance.

## Équipe complète : on le dit au lieu de sauter l'équipe

Une équipe compte au plus 8 joueurs. Avant, quand on tapait un joueur pour le changer d'équipe, l'appli sautait en silence l'équipe déjà complète, et le joueur pouvait se retrouver « sans équipe ». Le 20/12, Maël a voulu passer chez les Noirs, qui comptaient 8 joueurs dont Vernon, absent. Il s'est retrouvé sans équipe et a été saisi sous le nom de Vernon.

Désormais, l'appli affiche pendant 6 s : « Noir est complète (8 joueurs) : Maël passe sans équipe. Retire d'abord un joueur (un absent ?) de Noir. »

## Le jeu à partir de la saisie : qui fait marquer qui, ses points, le jeu en chiffres

Ces stats viennent des actions saisies à la table, jamais de la voix. Le 20/12, la voix n'a capté qu'environ 5 % des passes : trop peu pour s'y fier. Les règles :
- **Passe décisive** : elle est rattachée au panier de la même équipe saisi juste avant (au plus 2 actions avant). Le 20/12, les 32 passes décisives ont toutes été rattachées.
- **Comment on marque** : sur passe décisive, sur rebond offensif (tir dans les 6 s après un rebond offensif de l'équipe, saisie complète seulement), sans passe, ou aux lancers francs.
- **Après une interception** : le premier tir de l'équipe dans les 15 s qui suivent, sans autre action entre les deux. La balle perdue saisie avec l'interception, dans les 6 s, n'est pas comptée comme une action. L'heure retenue est celle de la saisie, d'où cette fenêtre large.
- **Points par possession** : points ÷ (tirs − rebonds offensifs + balles perdues + 0,44 × lancers), calculé seulement sur les matchs saisis en mode complet.
- **Le réseau d'une équipe** : le joueur le plus impliqué est au centre, les autres autour. Chaque flèche va du passeur au marqueur et s'épaissit avec le nombre de paniers. Le duo du jour n'est affiché qu'à partir de 2 paniers, et seulement s'il n'y a pas d'égalité.
- **Où les trouver** : la page de la séance (onglet Équipes) affiche « Qui fait marquer qui » et « Le jeu en chiffres ». La fiche joueur (onglet Son jeu) affiche « Ses points », sur la saison.

Vérifié sur la séance du 20/12 corrigée : 122 points (27 + 53 + 42), 14 + 14 + 166 = 194 tirs, 6 + 3 + 43 = 52 paniers. Hermione : 16 points, dont 13 sur passe.

## Contrôles de saisie ajoutés après l'audit du 20/12

Ces contrôles automatisent ce que j'avais vérifié à la main sur la séance du 20/12. Ils remontent dans « À traiter », à la clôture et dans la relecture. Ils ne portent que sur les matchs saisis en mode complet, à partir de la séance du 20/12 : on ne rattrape pas les vieilles séances.
- **Tir sans zone** : signalé seulement si la table a noté la zone sur au moins la moitié des tirs du match.
- **Tir raté sans rebond ni « sorti »** : l'action suivante (fautes et changements mis à part) n'est ni un rebond, ni un « sorti », ni un contre, ni un lancer.
- **Possession oubliée** : un tir ou un panier vient juste après un rebond défensif ou une interception de l'équipe adverse, à moins de 40 s, sans rien entre les deux.
- **Deux fautes de la même équipe coup sur coup** : ce contrôle existait déjà. Il couvre aussi désormais deux fautes saisies chrono arrêté à moins de 8 s d'écart, souvent une correction de nom (cas du M3 du 20/12).

Sur la séance du 20/12, ces contrôles retrouvent 11 points : 5 tirs sans zone, 4 possessions, la faute en double du M3 et le rebond du M4.

## Tests : en parallèle et en série express

`bash tests/run.sh` lance toute la suite, 3 tests à la fois, les plus longs d'abord. Elle prend environ 11 min, contre 35 à 40 min une par une. `bash tests/run.sh --express` lance la série express (tests/express.txt, environ 1 min), réservée aux corrections urgentes. Les résultats vont dans /tmp/hoops-tests.txt.

## Habillages de saison (kits)

Une couleur du logo par saison. 2026-2027 garde l'orange. Viennent ensuite Night Game (bleu, Bebas Neue et Inter), Playground (jaune, Anton et Archivo) et Parquet (vert, Big Shoulders et Manrope), à tour de rôle. Le rouge reste aux alertes.
- **Ce qui change** : fond, surfaces, textes, accent, police des titres, des chiffres et du texte, arrondis, texture de fond. Playground ajoute des contours noirs et des ombres franches. Chaque kit existe en clair et en sombre.
- **Ce qui ne change jamais** : le logo et sa bande à 4 couleurs, les couleurs des chasubles, les couleurs d'alerte, la place des menus.
- **Choix** : automatique selon la saison (par défaut), ou forcé par le bureau dans Réglages, « Habillage de la saison », pour tout le monde. « Essayer ici » met un habillage en aperçu sur ce téléphone seulement, avec une pastille « Arrêter ». Le lien `?kit=bleu` (ou `jaune`, `vert`, `orange`) fait la même chose.
- **Garde-fous** : le test kits.js vérifie, pour chaque kit, en clair et en sombre, que le texte atteint 7:1 sur les surfaces, le texte doux 4,5:1, l'accent en texte 4,5:1, et le texte sur bouton 4,5:1. Le jaune n'est jamais une couleur de texte sur fond clair.
- **Polices** : servies par l'appli (licence OFL, dans fonts/). Bebas Neue et Anton n'ont qu'une graisse : toutes les graisses pointent vers le même fichier, pour éviter un faux gras.
- **Images à partager et film (22/12/2026)** : l'affiche, le détail, le ladder, la fiche, les cartes, la carte de tirs, le mur, la mi-saison et le mois prennent l'accent, le fond et les polices du kit. Elles restent toujours sur fond sombre. Le film et les petits schémas de l'appli (tirs, réseau de passes) suivent aussi.
  - Une seule palette (`IMG_KITS`), lue à chaque image : pas de couleur d'accent écrite en dur dans une image.
  - Anton et Big Shoulders sont plus hauts que Barlow : leur taille est réduite (0,82 et 0,89) pour que les gros chiffres tiennent dans les mêmes cases.
  - Le texte posé sur l'accent (pastilles des leaders, M1 à M10) passe en sombre quand l'accent est clair (jaune, vert, bleu).
  - `--accent-hi` : le ton clair de l'accent, pour les fonds sombres (film, tableau de marque).
  - **Ne changent pas** : l'or, l'argent et le bronze des podiums, le vert et le rouge des hausses et baisses, les couleurs de niveau de la note, les couleurs des chasubles, les photos.
  - Test : kitimg.js rend les images dans les 4 habillages et vérifie qu'il ne reste aucun pixel de l'orange d'origine dans la signature.

## Notes du bureau et incidents : réservés au bureau (22/12/2026)

Avant, la note du bureau sur un joueur était un champ de sa fiche, et les incidents un champ de la séance. Or fiches et séances sont lisibles par tous. L'appli ne les montrait pas, mais quiconque interrogeait la base pouvait les lire.
- **Deux collections à part** : `playerNotes` (une fiche par joueur) et `incidents` (une fiche par incident, avec l'identifiant de sa séance). Lecture réservée au bureau.
- **Le marqueur du jour** peut toujours signaler un incident : il a le droit de créer, pas de lire. Il garde les siens à l'écran le temps de la séance.
- **Plus rien de privé sur les fiches publiques** : l'enregistrement d'un joueur ou d'une séance retire toujours `note` et `incidents` avant d'écrire.
- **Reprise de l'existant** : dès qu'un membre du bureau ouvre l'appli, les anciennes notes et les anciens incidents (séances clôturées) sont déplacés, et les fiches publiques réécrites sans eux.
- **Sauvegarde** : l'export complet contient les deux nouvelles collections.
- **Ordre sans risque** : tant que les nouvelles règles Firestore ne sont pas publiées, les deux collections sont refusées et l'appli garde l'ancien rangement, sans rien perdre. Dès qu'elles le sont, la reprise se fait toute seule à la prochaine ouverture par le bureau.

## Équipes en cours de séance : on choisit, on ne fait plus défiler (22/12/2026)

- **Changer un joueur d'équipe** : on tape le joueur, puis on choisit son équipe dans la liste (avec le nombre de joueurs de chacune), ou « Sans équipe ». Avant, chaque tap le faisait passer à l'équipe suivante.
- **Équipe complète** : elle est marquée « complet ». Si on la choisit quand même, l'appli explique qu'il faut d'abord en retirer un joueur (un absent ?), et rien ne bouge.
- **Retardataire** : dès qu'on l'ajoute par son nom, l'appli demande son équipe, et le motif « Retardataire » est déjà choisi. Seul le bureau peut créer une nouvelle fiche.
- **Cinq de départ** : à partir du 3e match d'une équipe, un joueur du cinq qui n'a encore rien fait de la séance est marqué « 1re », avec la question « C'est bien lui sur le terrain ? ». Avant le 3e match, rien n'est signalé : les remplaçants entrent normalement au 2e.

## Ergonomie : un niveau d'onglets en moins, actions du bureau rangées (22/12/2026)

- **Stats** : en vue séance, la liste des dates prend la place du bouton « Une séance », sur la même ligne que « Saison · ladder ». Il reste deux niveaux : cette ligne, puis Classement, Récompenses, Équipes.
- **Fiche joueur** : pour le bureau, « Changer la photo » et « Retirer la photo » sont derrière le bouton « ⋯ ». Les stats du joueur passent en premier.
- **En-tête** : le nom de l'association tient sur une ligne, quelle que soit la largeur du téléphone.

## Texte agrandi (22/12/2026)

Certains téléphones sont réglés pour afficher tout le texte plus gros (accessibilité Android). L'appli doit rester lisible sans rien couper.
- **Garde-fou** : le test agrandi.js rejoue les contrôles de mise en page (89 écrans) avec le texte à 130 %, sur un téléphone de 360 px. Aucun texte ne déborde, ne sort de sa carte ni n'est coupé.
- **Ce qui a été corrigé** : les boutons de la prochaine séance passent à la ligne, le bouton « Faire le point » passe sous son texte, le « € » des tuiles de la caisse peut passer à la ligne, la colonne « Pts/10 » est élargie, et sur le tableau de marque, c'est la ligne du haut (« QT 1/4 · objectif 25 ») qui se replie pour laisser la place au chrono et aux noms d'équipe.
- **Limite connue** : à 320 px de large et 130 %, il reste une dizaine de petits débordements (moins de 15 px). Ce cas n'est pas couvert par le test.
- **Autre limite** : sur tablette à 130 %, un nom d'équipe très long (« Sans chasuble ») dépasse encore un peu du tableau de marque. Les noms courts (Blanc, Noir, Gris) tiennent.
- **Pour vérifier à la main** : `TEXTE=130 node tests/miseenpage.js tests/fixture-export.json /tmp/agrandi 360`.

## Écrans de chargement (22/12/2026)

Pendant que les données arrivent, l'appli montre la forme de la page en gris au lieu d'une phrase sur un écran vide.
- **Où** : l'accueil (bandeau, prochaine séance, classement, séances passées), Stats et Joueurs. Stats et Joueurs n'affichent plus « aucun joueur » ou « aucune séance » avant que les données soient là.
- **Rien sous 0,3 seconde** : si les données arrivent tout de suite, aucun bloc gris n'apparaît, pour éviter un clignotement.
- **Reflet** : un reflet clair glisse sur les blocs. Il est coupé si le téléphone demande moins d'animations.
- **Connexion lente** : après 8 secondes sans réponse, l'appli s'ouvre quand même. Si elle n'a encore ni joueur ni séance, elle affiche « Connexion lente. On réessaie. » jusqu'à l'arrivée des données.
- **Ce qui ne change pas** : la carte « Table de marque » et la connexion du bureau restent accessibles pendant le chargement. Le lien marqueur garde sa phrase « Chargement de la séance… ».
- Test : chargement.js.

## Code découpé (22/12/2026)

L'appli tenait dans un seul fichier de 4 200 lignes. Elle est maintenant rangée en morceaux, recollés par `build.py`. Le site produit est identique, au caractère près.
- `src/page/` : l'en-tête et le corps de la page.
- `src/css/` : `01-base.css` (tout l'habillage courant) et `02-habillages.css` (les kits de saison).
- `src/js/` : 14 fichiers, de `01-etat.js` à `14-actions.js` (données, match, records, images, voix, accueil, fiche, film, direct et stats, trésorerie, actions).
- **L'ordre compte** : les fichiers sont recollés dans l'ordre de leur nom et partagent une seule portée. Un fichier ne fonctionne pas seul.
- **Ajouter un morceau** : créer un fichier numéroté dans le bon dossier ; `build.py` le prend tout seul.
- **Toujours** : modifier `src/`, jamais `index.html`, puis lancer `python3 build.py`.

## Éditions spéciales (23/12/2026)

Un décor d'un jour, posé par-dessus l'habillage de la saison. Peu nombreuses et datées, pour qu'elles gardent leur effet.
- **Édition des fêtes** : du 24 décembre au 2 janvier, chaque année, toute seule.
- **Trois autres éditions (23/12/2026)**, calées sur le calendrier du club, de 2 jours avant à 4 jours après le rendez-vous :
  - **Reprise** (bleu clair) : la première séance de la saison, ou la prochaine séance annoncée si la saison n'a pas commencé.
  - **Mi-saison** (argent) : le dimanche de mi-saison choisi dans les réglages. Pas de mi-saison prévue, pas d'édition.
  - **Finale** (or, confettis aux quatre couleurs du club) : la date de fin des trophées.
  - Quatre éditions par saison au plus. Les fêtes passent avant les autres si deux périodes se touchent.
- **Sur les images partagées** (affiche, détail, fiche, cartes, ladder, mur, mois, mi-saison, carte de tirs) : un double liseré doré, une lueur dorée en haut et en bas, des éclats dans les marges, une étoile dans chaque coin et une étiquette « Édition des fêtes » en haut. Le décor est dessiné en dernier, dans les marges : aucun chiffre n'est recouvert.
- **Quelle date décide** : une image qui raconte une séance suit la date de la séance (l'affiche du 27/12 est décorée, celle du 20/12 ne l'est pas, même refaite plus tard). Les autres images suivent le jour où elles sont faites.
- **Sur l'accueil** : une seule ligne dorée sous l'en-tête. Ce n'est pas une carte. Elle n'apparaît pas pour le marqueur.
- **Ce qui ne change pas** : les couleurs et les polices de l'habillage, les couleurs qui portent un sens (chasubles, hausses et baisses, podiums), la table de marque, les stats.
- **Réglages du bureau** : une case pour couper toutes les éditions pour tout le monde, et un « Essayer ici » par édition pour la voir sur son téléphone hors période.
- **Ajouter une édition** : une ligne dans `FETES` (dates, nom, deux couleurs) dans `src/js/13b-editions-speciales.js`.
- Test : fetes.js. Les autres tests ne voient jamais l'édition, pour donner le même résultat toute l'année.

## Cohérence des chiffres commentés (23/12/2026)

Une phrase tirée d'un chiffre doit rester vraie quand on regarde le chiffre. Règles posées après une revue de la fiche joueur.
- **Zones de tir** : les cinq zones se rangent en trois distances, raquette, mi-distance et 3 points (corners, 45°, axe). La phrase compare ces trois distances, jamais les cinq zones une à une. « Surtout » demande 10 points d'écart avec la distance suivante ; sinon « ses tirs se partagent entre… » ou « des tirs de partout ». La carte dit sur combien de tirs elle porte (ceux dont la zone a été notée) et combien il y en a en tout.
- **Couleur d'une zone** : elle juge ce que rapporte un tir, pas le pourcentage brut. Vert à 1 point par tir ou plus (50 % à 2 points, 33 % à 3 points), orange à partir de 0,67, rouge en dessous. La phrase de la carte « Mes tirs » suit la même règle.
- **Comparaison au groupe** : on écrit la valeur du groupe (« groupe : 36 % »), pas un écart sans unité.
- **Petits nombres** : « marque surtout sur passe » ou « se crée surtout ses tirs » demande 5 paniers et un écart net (60 % ou 40 %). En dessous, le décompte est écrit et suivi de « trop peu pour conclure ».
- **Point fort, à travailler** : un point fort est au-dessus de 60, un point à travailler en dessous de 40. Les égalités sont toutes citées. Le volume de jeu décrit un style (balles perdues comprises) : il reste sur le radar, mais n'est jamais cité comme point fort ni à travailler.
- **Base de calcul** : le profil porte sur les matchs suivis en complet, « Son jeu » sur tous les matchs. Le profil le dit, car les deux onglets peuvent afficher des chiffres différents pour une même idée.
- **Une seule adresse** : partout, l'adresse est le pourcentage simple, tirs réussis sur tirs tentés. L'ancienne « adresse réelle » du profil (formule avec les lancers et un coefficient) est remplacée par les **points par tir** : points marqués sur ses tirs, divisés par ses tirs tentés. L'axe du radar s'appelle « Rendement ». Les lancers francs gardent leur propre décompte (réussis/tentés).
- **Tuile Adresse du profil** : le pourcentage simple, le décompte (« 14 tirs réussis sur 33 »), puis les tirs à 2 points et à 3 points. Pas de pourcentage sous 10 tirs. Le profil garde quatre tuiles : Adresse, Points par tir, Points pour 10 min, Paniers sur passe. « Je me sers moi-même » n'a plus de tuile : le chiffre se lit en touchant l'axe Rebond.
- **Phrases neutres** : pas de « il » pour parler d'un joueur ou d'une joueuse.
- **Pas de nom de couleur dans un texte** : les légendes disent « partie colorée » ou « gros point », puisque la couleur change avec l'habillage.

## Trophées : deux dimanches sur trois, et l'adresse à consulter (23/12/2026)

**Éligibilité aux trophées.** Pour prétendre au MVP, au meilleur marqueur, au meilleur passeur ou à l'artilleur à 3 points, il faut avoir joué au moins deux dimanches sur trois. Avant, c'était un sur deux. C'est l'idée des 65 matchs sur 82 de la NBA, à notre échelle : on récompense la régularité.
- Le classement se fait ensuite à la moyenne par match (ou à la note pour le MVP) : le quota récompense la présence, la moyenne récompense le niveau.
- Le quota grandit avec la saison : un joueur peut sortir de la course en manquant un dimanche, sans avoir moins bien joué.
- **Le ladder garde son seuil d'un dimanche sur deux.** On peut donc y être classé sans être éligible aux trophées. Dans ce cas, la ligne du joueur le dit : « Pas éligible aux trophées : 6 dimanches, il en faut 7 ».
- **Le MVP** est le mieux classé du ladder parmi les éligibles, avec la même note que dans le ladder. Si le n° 1 du ladder n'est pas éligible, le MVP est le suivant.
- Un seul réglage : `AW_PRES`.

**L'adresse est une information, pas une récompense.** Pas de trophée ni de distinction pour le joueur le plus adroit. À la place, des classements à consulter : Stats, vue Saison, onglet Trophées, volet Leaders.
- **Huit classements** : tous les tirs (30 tirs minimum), 2 points (15), 3 points (20), puis raquette, mi-distance, corners, 45° et axe (10 chacun).
- **Ouvert à tous** : pas de quota de présence, seulement le nombre de tirs minimum, écrit sur la carte.
- **Sous le minimum** : les joueurs sont cités à part, avec leur décompte et sans pourcentage.
- **Base** : les matchs suivis en complet, et pour les zones les tirs dont la zone a été notée. Le chiffre du groupe est rappelé en tête.
- Pour le détail d'un spot (corner gauche ou droit), on tape la zone sur le demi-terrain.

**Les annonces dans le film du dimanche** ne portent que sur les trophées de spécialité (marqueur, passeur, artilleur à 3 points) : une page quand le joueur prend une première place, ou en cède une. Rien sur l'adresse. Rien en permanence sur l'accueil.

**Totaux et moyennes.** Dans les Récompenses de la saison, les lignes qui comptent des totaux s'appellent « Le plus de points au total » et « Le plus de passes au total ». « Meilleur marqueur » et « Meilleur passeur » restent les noms des trophées, à la moyenne par match.

Test : adresse.js.

## « Artilleur à 3 points » remplace « Meilleur tireur à 3 points » (23/12/2026)

Le trophée change de nom, pas de règle : le plus de paniers à 3 points par match, parmi les joueurs présents deux dimanches sur trois.
- **Pourquoi** : « meilleur tireur » faisait penser à l'adresse, alors que le trophée compte les paniers. La carte Adresse montre à côté qui est le plus adroit à 3 points, et ce n'est pas forcément le même joueur.
- **Pourquoi pas au pourcentage** : les tirs ratés ne sont notés que sur les matchs suivis en complet ; les paniers, eux, sont comptés partout.

## Alignements à l'écran (23/12/2026)

Revue de toutes les pages sur les données réelles, à 360 et 412 px de large. Ce qui a été corrigé, et la règle à garder :
- **Podium de l'accueil** : les marches sont plus hautes (56, 44 et 34 px) et la médaille est centrée dedans. Elle ne dépasse plus.
- **Listes à icône** (trophées, joueurs du mois, duos, récompenses du jour) : la colonne de l'icône a une largeur fixe, tous les textes partent du même bord. Une valeur longue à droite passe en plus petit ; « 2,2 / match » s'écrit « 2,2 » avec « par match » dessous.
- **Tuiles d'une même rangée** : libellé, chiffre et détail sont sur les mêmes lignes, même quand un libellé tient sur deux lignes. Les colonnes ont toutes la même largeur.
- **Ladder** : la ligne de détail passe à la ligne au lieu d'être coupée par des points de suspension.
- **Tableau de marque** : les deux scores restent à la même hauteur quand un nom d'équipe tient sur deux lignes (« Sans chasuble »).
- **Profil** : le libellé « Rendement » du radar n'est plus rogné à gauche.
- **Réglages** : les cases à cocher restent à côté de leur texte, les habillages ont tous la même mise en ligne, deux champs voisins sont alignés par le bas.
- **Accueil du bureau** : le bouton « Détail » est à droite de la ligne « Dernier dimanche » ; « Déconnexion » et « Sauvegarde JSON » sont sur une rangée à eux ; les cinq raccourcis de la prochaine séance ont leurs icônes sur la même ligne.
- **Pas touché, volontairement** : les étiquettes penchées du mur de la saison (c'est le style « affichage »), et la grille des actions d'un joueur à la table (3, 3, 2, 2, 3, 1 boutons par rangée), pour ne pas changer les habitudes des marqueurs en cours de saison.

Test : alignements.js.

## Le blason de Maël : icône, ouverture et silhouette (24/12/2026)

Le logo de l'association a été dessiné par Maël N. La règle : on le garde entier, on ne le recadre pas, on ne le retrace pas.
- **La source** : son fichier d'origine en 1600 px (`img/sources/logo-mael-1600.jpg`). Tout ce que l'appli affiche en sort, par `python3 tools/blason.py`.
- **Deux adaptations seulement**, pour le fond sombre de l'appli : le noir (arc du haut, chaînes) passe en crème, sinon il disparaît ; les trois étoiles de l'association sont posées sous le ballon. Le texte du bas, illisible en petit, n'est pas repris.
- **L'icône** : le blason entier sur fond sombre, de la couleur exacte de l'appli. Une version « adaptable » le garde dans le rond d'Android, une version en 180 px sert l'iPhone, une silhouette est déclarée pour les icônes à thème (sans garantie qu'Android s'en serve pour une appli web).
- **Le lancement** est sombre de bout en bout : plus d'écran crème avant l'appli.
- **L'ouverture animée** dure une seconde : le blason apparaît en ombre, ses couleurs s'allument en tournant, puis il rejoint l'en-tête pendant que la barre aux quatre couleurs se trace.
  - Elle joue une fois par lancement, pas à chaque retour sur l'accueil.
  - Elle ne joue pas sur un lien direct (lien WhatsApp, table de marque, démo), ni si le téléphone demande moins d'animations.
  - Un appui la coupe. Si les images tardent plus d'une demi-seconde, elle est sautée. Elle ne peut pas durer plus de deux secondes.
  - Le bureau peut la revoir : Réglages, « Ouverture animée », bouton « Revoir ».
- **La silhouette** sert à trois endroits, pas plus : les écrans vides, la signature des images partagées (devant « Hoops Basket Association »), et en sceau discret derrière les trophées de la saison et les paliers.
- **Téléphones déjà installés** : le cache est renouvelé, le blason de l'en-tête change à la prochaine ouverture. L'icône de l'écran d'accueil peut demander de réinstaller l'appli, surtout sur iPhone.

Test : ouverture.js.

## Contrôle de saisie : compléter au lieu de seulement valider (27/12/2026)

Constat du 27/12 : le contrôle signalait une incohérence, mais on ne pouvait que supprimer la ligne ou dire « C'est bon ». Quand la ligne est un vrai panier, on valide, et l'incohérence reste dans les stats (il manque la balle perdue d'avant). Désormais, chaque ligne à vérifier propose l'action qui manque.
- **« Compléter la saisie »**, sous chaque ligne, dans « Saisie à vérifier » et dans la relecture :
  - panier, tir ou balle perdue d'une équipe qui n'a pas le ballon : ajouter la balle perdue du joueur qui l'avait (le rebondeur ou l'intercepteur), celle d'un autre joueur, ou une interception ;
  - interception sans balle perdue en face : ajouter la balle perdue, en choisissant le joueur ;
  - tir raté sans suite : ajouter le rebond (joueur au choix) ou « Sorti » ;
  - rebond sans tir : ajouter le tir raté, à 2 ou à 3 points ;
  - tir sans zone : choisir la zone ;
  - deux fautes coup sur coup, doublon, passe sans panier : garder ou supprimer la bonne ligne ;
  - technique à un seul lancer : ajouter le second, réussi ou raté.
- **Les joueurs proposés** sont ceux sur le terrain à ce moment-là, sinon ceux de la feuille du match.
- **Une action ajoutée** est placée entre les deux lignes, marquée « ajoutée », et tracée dans le journal de la séance. Aucun complément n'ajoute de panier : seul le lancer de technique réussi peut changer un score.
- **« Déjà validées »** : les lignes marquées « C'est bon » restent consultables en bas de la feuille, avec « Rouvrir ».
- **Le fil du ballon**, en saisie complète : le contrôle suit qui a le ballon (panier, balle perdue, rebond, interception). Il signale un tir, un panier ou une balle perdue de l'équipe qui ne l'a pas (dans les 40 s), et une interception par l'équipe qui l'a déjà. Avant, il ne regardait que le tir qui suit un rebond défensif ou une interception.
- **Nouveaux contrôles** : technique sans ses deux lancers (sauf deux techniques qui s'annulent) ; la même faute du même joueur notée deux fois au même instant du chrono.
- **Tir contré** : la zone n'est plus réclamée, la table ne la demande pas sur un contre.
- **Fichier de corrections** : nouvelle opération `add`, qui ajoute une action oubliée à côté d'une ligne repère (balle perdue, interception, rebond, tir raté, tir sorti, contre, lancer raté). Jamais un panier ni un lancer réussi. Rejouer le fichier ne double rien.

Séance du 27/12 : 11 lignes relevées au lieu de 7. Tests : controleplus.js, controle.js.

## Feuille de stats complète (27/12/2026)

Demande des joueurs, surtout des intérieurs : voir tout ce qu'ils font, pas seulement leurs points.

- **Six cases, toujours les mêmes** : points, passes, rebonds, interceptions, contres, balles perdues. Sur « Mon dernier dimanche », sur « Ma saison » et sur la fiche de chaque joueur (`statSheet`).
- La note et les victoires passent en tête de carte, au-dessus des six cases.
- Les rebonds donnent le total, avec le détail défensifs et offensifs dessous.
- **Un zéro reste affiché, en gris.** La case où le joueur est le meilleur du jour est mise en avant. Les balles perdues ne le sont jamais.
- **Sans match suivi en complet : un tiret et « non suivi », jamais un zéro.** Le nombre de matchs suivis est toujours écrit sous la feuille.
- Un joueur compte comme « suivi » sur un match en saisie complète s'il est dans le cinq ou les changements. Sans cinq de départ noté, toute la feuille de match compte.
- **La ligne des classements** écrit ce que le joueur a fait en plus de ses points et passes : rebonds, interceptions, contres, balles perdues. On n'écrit que ce qui existe (`statLine`).
- **Le tableau de tous les joueurs** (Stats, carte « Stats avancées ») est ouvert d'office. Un appui sur une colonne le trie.
- **Balles perdues · le soin du ballon** (`careCard`) : visible de tous, décision du bureau du 27/12. Par équipe d'abord sur une séance, puis par joueur à partir de 2 matchs suivis. Classement au nombre de passes décisives pour une balle perdue ; sans balle perdue, le joueur est en tête.
- Ces chiffres n'entrent toujours pas dans la note.

### La ligne du jour sur la fiche image (27/12/2026)

- Dès qu'un match du joueur est suivi en complet, la ligne en gros donne **points, passes, rebonds, interceptions**, et **contres** seulement s'il y en a. Un zéro est gris.
- Les victoires passent dans le titre (« 7 matchs joués · 3 victoires »). Le panier à 3 reste dans le détail.
- Sous la ligne, une phrase dit sur combien de matchs rebonds et interceptions ont été suivis, quand ce n'est pas tous.
- Le détail donne « Rebonds 4 · 3 déf. · 1 off. » et les balles perdues.
- Sans aucun match suivi, l'ancienne ligne reste (points, victoires, passes, paniers à 3).

### Un seul bouton orange sur l'accueil du bureau, toute l'année (27/12/2026)

Du 24 au 10 du mois suivant, la carte « Le point est prêt » s'ajoutait avec un second bouton orange plein. Son bouton passe au trait (`.btn.line`). La carte garde son cadre orange. Le seul bouton orange plein reste celui de la séance.

### Le message du point du président, refait (28/12/2026)

- Le message s'adresse aux **membres**. Aucune consigne aux participants (« merci de régler le jour même » retiré) : on dit ce qui reste à encaisser et que le bureau relance.
- Le financement d'une séance se lit en quatre temps : coût, part des cotisations, reste à trouver en nombre de participations, ce qu'on a encaissé en moyenne dans le mois. La conclusion ouvre le paragraphe (« Chaque séance est financée »), l'excédent ou le manque par dimanche le ferme.
- Le texte tient seul : plus de renvoi aux images. Bouton **« Copier le texte »** sous le message, à toutes les étapes.
- `ED_NOTES` : une annonce du bureau ajoutée au point d'un mois précis. Décembre 2026 : le bureau propose une enveloppe d'environ 225 € prise sur la caisse pour les récompenses de fin de saison, soumise à l'avis des membres.

## Lignes à vérifier : repliées après 14 jours (28/12/2026)

Constat du 28/12 : 39 lignes « à vérifier » restaient ouvertes sur 9 séances passées. Après correction du 20/12 et de deux fautes en double, il en restait 25 : 17 « deux fautes coup sur coup » dont rien ne dit laquelle garder, 6 « chrono arrêté » impossibles à rattraper, 2 oublis sans nom. Aucune ne touche un score, un vainqueur ni la note. Le bandeau orange restait pourtant affiché sur ces séances, pour toujours.

- **Séance de plus de `CHK_OLD_DAYS` (14) jours** (`chkOld`) : dans « Journal des matchs », le bandeau orange et son bouton laissent place à une ligne grise, « N lignes non relues, classées après 14 jours. Les voir ».
- « Les voir » ouvre la même feuille « Saisie à vérifier » : on peut toujours corriger, compléter ou valider.
- **Rien n'est validé tout seul** : `chkOk` ne change pas, `entryChecks` renvoie les mêmes lignes. Seul l'affichage change.
- Une séance de 14 jours pile garde son bandeau. La clôture et la relecture de fin de match ne changent pas.
- Limite connue : un contrôle ajouté plus tard qui trouverait de vrais oublis dans une vieille séance arrivera directement en gris.

Test : `tests/dimanche.js`.

## Écran large : PC et tablette en paysage (28/12/2026)

À partir de 1100 px de large. Le téléphone ne change pas.

- **Le menu monte dans le bandeau du haut** (`html.wide`, le bloc `#tabs` est déplacé dans `.top`). Plus de barre en bas de l'écran. Une fenêtre rétrécie le remet en bas.
- **Les fenêtres s'ouvrent au centre** de l'écran, plus collées en bas. **Échap** les ferme, comme un clic à côté.
- **Survol** : tout ce qui se clique prend la main et s'éclaire au passage de la souris. **Clavier** : l'élément actif est entouré en orange.
- **Page Joueurs** : grille lue de gauche à droite puis à la ligne (les colonnes de journal obligeaient à descendre en bas de page puis à remonter). Pas d'intercalaires de lettres sur écran large.
- **Tri des joueurs, sur tous les écrans** : par nom (départ), par note, par présence.
- **La ligne d'un joueur** donne dimanches et matchs joués, puis points, passes et rebonds par match (rebonds à partir de 3 matchs suivis).
- Stats, onglet Trophées : les puces occupent toute la largeur (elles prenaient une colonne entière).

## La formule de la note en clair, et le trophée du rebondeur (29/12/2026)

- **Fiche d'un joueur classé, sous « D'où vient sa note »** : le calcul écrit terme par terme, `part × note sur 10`, puis la note (`noteFormula`). Un appui sur un terme montre ses chiffres : les points et passes, le chiffre du meilleur de la saison, la division. Un second appui le referme.
- Les termes suivent les poids de la note de saison (`NOTE_S`) : attaque 35 %, poids dans l'équipe 20 %, régularité 20 %, victoires 15 %, défense 10 %, moins les techniques.
- Les chiffres sont arrondis à l'affichage : la somme écrite peut différer de 0,1 de la note.
- **Trophée « Meilleur rebondeur »** (`reb`) : le plus de rebonds par match suivi en saisie complète, présent deux dimanches sur trois, au moins 10 matchs suivis (`AW_REB_MIN`). Il vient après l'artilleur à 3 points. La note, elle, ne change pas avec ce lot.

## La note compte le jeu sans ballon (29/12/2026)

Décision de Wilfried, après la demande des intérieurs : la saisie complète devient le standard, la note doit suivre.

- **Nouvelle part « jeu sans ballon »** : rebonds + interceptions + contres par match suivi en saisie complète, ramenés au meilleur (= 10).
- **Son poids suit la saisie** : `NOTE_H` = 15 % quand tous les matchs de la période sont suivis en complet, au prorata sinon (36 % de matchs suivis = 5,4 %). Sans match suivi, la note est exactement celle d'avant.
- **Elle est prise sur l'attaque et le poids dans l'équipe**, au prorata. À 100 % de matchs suivis : attaque 25 %, poids dans l'équipe 15 %, jeu sans ballon 15 %, régularité 20 %, victoires 15 %, défense 10 %.
- **Chiffre prudent** : ramené vers la moyenne tant que le joueur a peu de matchs suivis (10 matchs fictifs sur la saison, 3 sur un dimanche).
- **Hors de la note** : les tirs ratés. Les balles perdues y sont entrées le 02/01/2027 (voir « Le soin du ballon entre dans la note »).
- Un match compte comme « suivi » pour un joueur s'il l'a joué et que le match est en saisie complète (`gpF`).
- Effet au 27/12/2026 : aucune note de saison ne bouge de plus de 0,3 point. Claude N. passe de 2e à 4e (les 2e, 3e et 4e se tiennent en 0,1), Karl M. de 15e à 13e.
- Le joueur du mois déjà annoncé reste figé. La fiche du joueur montre le nouveau terme dans « Le calcul, terme par terme ».

## Cinq titres de saison, les autres en mentions (29/12/2026)

Décision de Wilfried, après les retours des membres (crainte d'individualisme, trop de récompenses) : moins de titres, tous factuels et ouverts à tous les joueurs.

- **Cinq titres** (`AWARDS` sans `mention`) : MVP de la saison, Meilleur défenseur, La machine à laver, Le plus assidu, Fair-play (vote).
- **Meilleur défenseur** (`def`) : rebonds + interceptions + contres par match suivi en saisie complète. Deux dimanches sur trois, au moins 10 matchs suivis.
- **La machine à laver** (`wash`) : meilleur bilan de la saison, le plus haut pourcentage de victoires. Deux dimanches sur trois. Égalité jugée au pour-cent affiché, puis départage habituel (matchs joués d'abord). Le nom est une expression du groupe.
- **Mentions** (`mention:true`) : meilleur marqueur, meilleur passeur, artilleur à 3 points, meilleur rebondeur, capitaine de la saison. Elles s'affichent sous les titres, sans lot, et n'ont pas de diapositive à la cérémonie.
- **Supprimé** : meilleure progression (pas de sens dans ce groupe, et trop subjectif).
- Accueil des visiteurs, « Les meilleurs de la saison » : MVP, défenseur, machine à laver, assidu.
- Lots proposés aux membres (non figés) : trophée gravé + carte cadeau 50 € pour le MVP, médaille + carte 30 € pour les quatre autres, 239 € sur une enveloppe de 250 €.

### Les MVP du jour déjà annoncés sont figés (29/12/2026)

Un MVP annoncé dans le groupe ne change plus, même quand la formule de la note évolue. Les classements, eux, peuvent bouger.

- Du 22/11 au 20/12/2026, le bureau avait déjà figé le MVP depuis la séance (`s.mvp`).
- Le 4 octobre est hors stats (séance exclue) : il n'a pas de MVP figé.
- Les six autres dimanches (11 et 18 octobre, 1er, 8 et 15 novembre, 27 décembre) sont figés dans le code, par date (`MVP_LOCK0`), sur le MVP affiché au moment du passage au jeu sans ballon. Aucun n'avait changé avec la nouvelle formule.
- Le bureau garde la main : figer un autre joueur depuis la séance l'emporte sur `MVP_LOCK0`.
- À partir du 3 janvier 2027, le MVP du jour sort de la nouvelle formule. Le bureau le fige après les corrections, comme avant.

### Les explications de la formule, simplifiées (29/12/2026)

Retour de Michel K.B. : l'explication est claire une fois comprise, les textes peuvent être allégés. Chaque explication suit le même ordre : son chiffre, celui du meilleur, sa note sur 10. Plus de division écrite dans le texte, plus de « chiffre prudent ». L'attaque ne cite plus « 20 % » et « 15 % », qui ne collaient plus avec la part affichée : elle dit « la moyenne des deux, le total comptant un peu plus (4 pour 3) ». Pour la suite, on attend les questions des joueurs avant de reformuler.

### Explications de la formule : « Lui », « N°1 du groupe », « Sa note » (29/12/2026)

« Le meilleur est à 156,5 → 8,3 sur 10 » prêtait à confusion (retour de Wilfried). Chaque mesure s'écrit maintenant sur trois lignes fixes : **Lui** (son chiffre), **N°1 du groupe** (le plus haut des classés, avec son prénom, « vaut 10 »), **Sa note** sur 10. L'attaque a deux mesures numérotées. Une phrase grise sous les lignes quand il faut une précision.

## Les victoires avant le poids dans l'équipe, l'adresse, et la note du mois (29/12/2026)

Constat sur décembre : à production égale par match, Landry K. passait devant Stéphane T. parce que ses équipes marquaient moins (poids dans l'équipe 46 % contre 34 %), alors que Stéphane gagnait 67 % de ses matchs contre 50 %. Quatre décisions de Wilfried, simulées sur la sauvegarde du 27/12.

- **Poids dans l'équipe : 20 % → 10 %. Victoires : 15 % → 25 %** (`NOTE_S`). Le poids dans l'équipe départage deux joueurs qui produisent autant ; il ne passe plus devant celui qui fait gagner son équipe. On garde 10 % plutôt que 5 % : les victoires dépendent aussi des coéquipiers.
- **Note du jour** (`NOTE_D`) : poids dans l'équipe 25 % → 15 %, victoires 15 % → 25 %. Pour les dimanches à venir : les MVP déjà annoncés restent figés.
- **Adresse** : points marqués par tir tenté (2 × paniers à 2 + 3 × paniers à 3, divisés par les tirs), sur les matchs où les tirs sont notés (niveau Tirs ou Complet, `gpR`). Elle fait partie de l'attaque : `NOTE_AD` = 10 % de la note quand tous les matchs sont suivis, au prorata sinon, pris sur le total de points et passes. Chiffre prudent : 30 tirs fictifs à la moyenne du groupe (`ADR_K`). Elle n'entre pas dans la note du jour : il y a trop peu de tirs en un dimanche. Les lancers francs n'y sont pas.
- **Note du mois** : la présence est une condition d'entrée (60 % des dimanches et le minimum de matchs), plus une pénalité. Une fois éligible, la régularité vaut 10 pour tous (`noteParts(…,{regFull:true})`). Elle comptait trois fois : la condition, le total de points et passes, et les 20 % de régularité. La vue « mois » des stats suit la même règle. La note de saison garde ses 20 % de régularité.
- **Hors de la note** : les balles perdues.
- Ordre des termes dans « Le calcul, terme par terme » : attaque, victoires, régularité, poids dans l'équipe, défense, jeu sans ballon.

Effet au 27/12/2026 :

- Décembre (en cours, figé à la première ouverture du bureau à partir du 1er janvier) : Stéphane T. 9,0, Claude T. 8,8, Landry K. 8,7. Avec l'ancienne formule : Landry K. 9,0, Claude T. 8,7, Claude N. 8,4.
- Saison : Landry K. reste 1er (9,7 → 9,5). Claude N. passe de 4e à 2e. Stéphane T., Gilles S. et Michel K.B. se tiennent en 0,01 point (3e à 5e). L'adresse pèse 4 % de la note de saison (41 % des matchs joués ont leurs tirs notés).
- Octobre et novembre sont déjà annoncés et figés (Gilles S., Landry K.). Avec la nouvelle formule, novembre serait allé à Gilles S.
- Les MVP du jour sont tous figés. Deux auraient changé (20 et 27 décembre).
- À savoir : la règle a été changée après lecture du classement de décembre, et le nouveau premier est membre du bureau. Recommandation faite à Wilfried : faire valider la règle par Claude N., Stéphane s'abstenant.

## Podium du mois et meilleurs du mois (29/12/2026)

Demande de Wilfried : le joueur du mois ne doit pas être le seul mis en avant, et la mesure de marge d'erreur va dans le même sens (une note du mois bouge d'environ 0,6 point selon les matchs joués : le groupe de tête est solide, l'ordre l'est moins).

- **Podium** : le 2e et le 3e à la note du mois, affichés sous le lauréat dans l'annonce de l'accueil et sur sa ligne dans Trophées.
- **Meilleurs du mois** : le premier du groupe sur chaque chiffre, dans cet ordre (le collectif d'abord) : victoires (% de matchs gagnés, 12 matchs au minimum), passes, rebonds, interceptions, points, paniers à 3 points, adresse (20 tirs au minimum), et le capitaine au meilleur bilan (au moins 2 dimanches comme capitaine et plus de 50 % de victoires). Même condition de présence que le joueur du mois. À égalité : celui qui a joué le moins de matchs.
- **Rang dans l'histoire** : à la moyenne par dimanche, car les mois n'ont pas le même nombre de dimanches. « Record de Hoops Stats » ou « 2e à 5e de notre jeune histoire » ; au-delà, rien. Il faut au moins deux mois de relevés sur le chiffre.
- **Accueil personnel** : du 1er du mois au lendemain du premier dimanche, comme l'annonce du lauréat. Un seul par joueur : podium (argent pour le 2e, bronze pour le 3e, avec ses chiffres en tête s'il en a), ou « Félicitations » orange pour un joueur en tête d'un ou plusieurs chiffres. Le lauréat garde le sien, avec la ligne « aussi en tête du mois sur ». Une phrase de fin par titre, sur le ton de la blague.
- **Animation** : la carte se déploie et des confettis tombent, une fois par ouverture de l'appli. Rien si l'appareil demande moins d'animations.
- **À partir de décembre 2026** (`POD_FROM`) : octobre et novembre ont été annoncés avec une autre formule, ils n'ont ni podium ni meilleurs.
- **Figés avec le lauréat**, à la première ouverture du bureau après la fin du mois : `config.monthPodium` et `config.monthBests`. Les chiffres affichés suivent les corrections, les noms non.
- **Aperçu** : `?jdm=2026-12` montre l'annonce d'un mois avant sa fin, `&comme=<id joueur>` l'accueil de ce joueur. Un aperçu ne fige rien.
- Dans l'annonce du lauréat, rebonds et interceptions sont maintenant rapportés aux matchs suivis en complet (ils étaient divisés par le nombre de dimanches entièrement en complet, ce qui affichait « 13 rebonds par dimanche » pour 13 rebonds dans le mois).
- Test : `tests/podium.js`.

### Point d'attention du mois (29/12/2026)

Idée de Wilfried, avec quatre garde-fous qu'il a validés.

- **Privé** : seul le joueur concerné le voit, dans son accueil du mois. Jamais dans une liste, une image ou la fiche publique.
- **Jamais seul** : un joueur sans podium ni titre reçoit une carte « Ton mois de … » qui commence par son point fort (son meilleur rang du groupe sur un chiffre, dans les cinq premiers ; sinon son bilan de victoires). Un joueur du podium, un meilleur du mois ou le lauréat le lit en bas de sa carte.
- **Un seul point, et net** : 2 techniques ou antisportives dans le mois (« Calma 😉 »), sinon des balles perdues nettement au-dessus du groupe : au moins 5, sur 8 matchs suivis en complet ou plus, 1,5 fois la moyenne du groupe par match suivi, et plus de balles perdues que de passes (un meneur qui distribue n'est pas visé).
- **Pas de rang** : « tu en perds 1,4 par match suivi, le groupe 0,6 ».
- **« Ne plus me le dire »** : le choix est gardé sur l'appareil (`hs-care-off`).
- Décembre 2026 : un seul joueur concerné (19 balles perdues en 14 matchs suivis pour 7 passes). Stéphane T. (13 balles perdues, 17 passes) et Claude N. (15 et 17) ne le sont pas.
- Les fautes personnelles n'y entrent pas (pas de limite de fautes, décision du bureau).

### Contres et lancers francs dans les meilleurs du mois (29/12/2026)

- **Contreur** : au moins 4 contres dans le mois (`MB_BLK`). **Lancers francs** : au moins 10 tentés et 60 % de réussite (`MB_FTA`, `MB_FTP`).
- Les seuils laissent ces deux titres vides la plupart des mois : en décembre 2026, le meilleur total est de 2 contres, et un seul joueur atteint 10 lancers (5 sur 10).
- Ordre des titres : victoires, passes, rebonds, interceptions, contres, points, paniers à 3 points, adresse, lancers francs, capitaine.

## Ton mois : le rapport du début de mois (29/12/2026)

Demande de Wilfried : les duos, les zones de tir et d'autres chiffres existent dans l'appli mais les joueurs s'arrêtent à leur fiche. Le rapport les fait remonter une fois par mois.

- **Pour qui** : tout joueur qui a joué au moins un match dans le mois. À partir de décembre 2026.
- **Quand** : du 1er du mois au lendemain du premier dimanche. Il s'ouvre seul une fois (sauf si le joueur a coupé les ouvertures automatiques), puis par le bouton « Voir mon mois » de sa carte d'accueil.
- **Trois pages au plus**, dans le lecteur du film du dimanche :
  1. **Le mois** : note du mois (s'il est éligible), victoires, points, passes ; ses titres (« N°1 aux passes »), sinon son point fort (son meilleur rang du groupe, dans les cinq premiers) ; son meilleur dimanche.
  2. **Le duo** : le coéquipier avec qui il gagne le plus, sur deux mois glissants. Au moins 8 matchs ensemble et une victoire sur deux (`MS_DUO`). « L'un sans l'autre » n'est écrit que si le duo fait mieux. Et le coéquipier avec qui il joue le plus.
  3. **Les tirs** : réussis sur tentés, le terrain par zone, sa meilleure zone (33 % au moins), la zone où il tire le plus. Au moins 8 tirs avec zone.
- **Une page sans matière positive est sautée** : pas de duo sous 50 %, pas de page de tirs sans une zone à 33 % ou une adresse de 30 %. Le rapport montre ce qui a marché.
- **Dernière page** : le point d'attention s'il y en a un (privé), une phrase de fin, « Voir ma fiche ».
- **Carte d'accueil** : chaque joueur du mois a la sienne (podium, meilleurs, ou une carte sobre « ton bilan du mois est prêt »). Sans rang dans les cinq premiers, la carte donne ses dimanches, points et victoires, sans parler de point fort.
- Tournures neutres pour les joueuses : « N°1 aux points », « Tu joues le plus souvent avec ».
- **Visuel du rapport** : page 1, la photo du joueur cerclée à la couleur de son rang (or, argent, bronze, orange) avec une pastille « N°1 », « 2e » ou « 3e », à côté de la note. Page 2, deux barres : le pourcentage de victoires ensemble, et l'un sans l'autre.
- **Annonce du lauréat allégée** pour les autres joueurs dès qu'il y a un podium : nom, bilan, podium. Les cases de moyennes restent pour le lauréat lui-même (trois puis deux sur téléphone, sans trou).
- Dans les cartes et le rapport, les titres s'écrivent court : « Marqueur · 41 », « N°1 aux passes : 17 ».

## Écran d'installation : le lien « ?installer » (29/12/2026)

Constat de Wilfried : beaucoup de joueurs ouvrent l'appli par le lien sans l'ajouter à leur écran d'accueil, le chemin leur paraît long. Aucun lien ne peut installer en un clic ; ce lien-là réduit le chemin au minimum.

- **Adresse** : `https://hoops-basket-asso.github.io/hba-hoops/?installer`, à glisser dans le message du dimanche.
- **Android** : un seul gros bouton « Installer », puis la confirmation du téléphone. Si le navigateur ne propose pas l'installation au bout de 3,5 secondes, l'écran montre le chemin par le menu ⋮.
- **iPhone et iPad** : Apple n'autorise pas de bouton. Trois images, une zone orange par image : Partager, « Sur l'écran d'accueil », Ajouter. Une flèche « C'est ici » pointe la barre de Safari.
- **Navigateur intégré** (Instagram, Facebook…) : « Ouvre ce lien dans Safari » ou « dans Chrome », avec un bouton pour copier le lien.
- **Appli déjà installée** : pas d'écran. **Ordinateur** : « Ouvre ce lien sur ton téléphone ».
- « Plus tard, voir l'appli » ferme l'écran et retire le paramètre de l'adresse.
- La carte « Garde Hoops Stats sous le pouce » de l'accueil est maintenant montrée à tous les visiteurs sur téléphone, plus seulement aux joueurs qui ont dit qui ils sont.
- `?installer=ios`, `=android`, `=attente`, `=inapp`, `=ok` forcent une version (aperçu). Test : `tests/installer.js`.
- Non vérifié sur un vrai iPhone : la place du bouton Partager change selon la version d'iOS, d'où la phrase « Tu ne vois pas Partager ? Touche d'abord ⋯ ».
- **Dans le partage des images du dimanche** : sous l'affiche et le détail du Débrief, et sous l'image du ladder, le bureau a un message de trois lignes qui finit par le lien d'installation, un bouton « Partager avec le message » (les images et le texte) et un bouton « Copier ». Le texte est toujours copié en même temps : WhatsApp ne reprend pas toujours le texte joint à des images. Le lien est celui de l'appli en ligne (`APP_PUBLIC`), même si le bureau travaille sur une autre copie.

## Guides et documents, la table en 6 gestes, la visite guidée (30/12/2026)

Trois demandes de Wilfried, avec le même constat : les joueurs trouvent tout trop long.

### Guides et documents

- Les documents sont des fichiers posés dans `guides/`, à côté de l'appli : `guide-table-saisie-simple.pdf` (9 pages), `guide-table-saisie-complete.pdf` (7 pages), `reglement-interieur.pdf` (version 3 du 1er octobre 2026, 5 pages ; Wilfried a confirmé qu'il peut être public).
- **Le dépôt est public** : tout fichier posé là peut être ouvert par qui a l'adresse. On n'y met rien qui soit réservé au bureau.
- La fenêtre « Guides et documents » (bouton en bas de la carte de l'accueil) liste cinq entrées : la table en 6 gestes, les deux guides, le règlement, « Comment c'est calculé ». Chaque PDF a « Ouvrir » et « Télécharger ». Les liens pointent vers l'appli en ligne (`APP_PUBLIC`), pour marcher aussi depuis une autre copie.
- Un PDF vieillit : sa date est affichée. À régénérer quand la table change.

### La table en 6 gestes

- En tête du guide de la table : chrono, panier (+2, +3, puis le passeur), faute, tout le reste par le nom du joueur, une erreur, fin du match. Les touches sont dessinées comme sur la table. Moins de cent mots.
- Le guide en quatre étapes reste, replié dessous (« Le guide complet, étape par étape »), avec les liens vers les deux guides illustrés.

### La visite guidée

- À la première ouverture, une bulle pointe chaque onglet, sur sa page : Accueil, Stats, Joueurs, Moi (ou Débrief tant que le joueur n'a pas dit qui il est), Bureau pour un membre du bureau. Puis « À toi de jouer », qui renvoie aux guides.
- Chaque onglet a trois lignes sur ce qu'on y trouve. Entre les onglets, la visite éclaire trois éléments de la page : « Dis qui tu es » (pour un visiteur qui ne s'est pas identifié), le bouton qui passe du dimanche à la saison, et le livre « Comment c'est calculé ». Sept étapes au plus pour un joueur, huit pour le bureau. Un élément absent de l'écran fait sauter son étape.
- « Suivant », ou toucher l'onglet éclairé, avance. « Passer » ferme. La visite n'est proposée qu'une fois par appareil (`hs-tour`) et se relance depuis « Guides et documents ».
- Elle ne part pas pendant l'écran d'installation, un film ou une fenêtre ouverte ; elle part après « Plus tard » sur l'écran d'installation. Le jour où elle a tourné, le rapport du mois et le film du dimanche ne s'ouvrent pas seuls à la suite.
- Les joueurs déjà habitués la verront une fois à leur prochaine ouverture : c'est voulu, la plupart ne sortent pas de leur fiche.
- `?visite` la lance d'office. Elle ne part jamais seule quand un test pilote le navigateur (`navigator.webdriver`), sinon elle couvrirait l'écran de tous les tests.
- Test : `tests/documents.js`.

## L'affiche des équipes du jour (30/12/2026)

Demande de Wilfried : dès que les équipes sont faites, une affiche à poster dans le groupe, façon affiche de combat, avec le lien pour suivre le direct.

- **Le dessin** (`teamsPoster`) : 1080 x 1350. Un panneau en biais par équipe, à la couleur de sa chasuble ; le capitaine en grand dans un éclat, son bilan dessous ; l'effectif avec la photo et la note de saison de chacun ; la note moyenne de l'équipe ; des éclats « VS » entre les panneaux. De 2 à 4 équipes. Le logo de l'association est posé entier.
- **Le titre change chaque dimanche** (`TP_TITLES`, douze titres : Sunday Service, All-Star du dimanche, Winner Stays, La bataille du dimanche, Brunch & Buckets…). « Sunday Service » tombe le 10 janvier 2027 ; ensuite un par semaine.
- **Le premier dimanche de l'année a son affiche** (idée de Wilfried pour le 3 janvier 2027) : « 2027 Opening Sunday », « C'est reparti pour un tour ». L'année suit toute seule. Les flèches du bureau reprennent la main.
- **La phrase sous le titre** (`TP_TAGS`, douze phrases) tourne à part, pour que les couples changent. Ton voulu par Wilfried : un humour sec, un peu sarcastique, jamais contre quelqu'un. Les trois premières sont les siennes (« Notre messe du dimanche », « Fun, compétition, fair-play au programme », « Un peu de sport pour préparer la 3e mi-temps »). Pas de « 3 équipes, 1 terrain », pas de formule qui ne serait pas vraie. Le bureau choisit titre et phrase avec les flèches.
- **Deux versions** : nuit (par défaut) et jour. Le choix est gardé sur l'appareil.
- **Le bilan du capitaine** : « Au brassard : 19 V · 18 D » s'il a déjà été capitaine sur au moins 4 matchs ; sinon son pourcentage de victoires de la saison ; sinon « Première au brassard ».
- **Les notes** sont celles du ladder avant ce dimanche. Un joueur non classé n'a pas de note affichée. La note moyenne demande au moins trois joueurs classés.
- **Où** : à l'étape des équipes de la préparation, et dans le Débrief du bureau. Bureau seulement.
- **Le message à poster** : le titre, le nombre d'équipes, et le lien `?direct`.
- **Le lien `?direct`** ouvre l'appli sur le direct.
- **Tout lien partagé passe d'abord par l'installation** (demande de Wilfried, 30/12/2026) : sur un téléphone où l'appli n'est pas installée, la première ouverture montre l'écran d'installation, quel que soit le lien (accueil, fiche d'un joueur, point du mois, direct). Une seule fois par appareil ; « Plus tard » mène à la page demandée. Jamais sur ordinateur, ni pour un lien de table de marque, la table d'entraînement ou un aperçu. `?installer` force l'écran à chaque fois.
- Dessin original : aucun logo de ligue ni personnage existant.
- Test : `tests/affiche.js`.

## Statut « Invité » (31 décembre 2026)

- Quatre statuts, un seul à la fois : **Adhérent** (cotisation annuelle), **Participant** (participation à chaque séance), **Étudiant** (gratuit, statuts de l'association), **Invité** (gratuit, sur invitation du bureau).
- L'invité ne doit aucune participation : il n'apparaît pas dans les règlements à encaisser, ni dans les relances, ni dans le blocage pour impayé. Un règlement déjà saisi pour lui reste visible, marqué « à reclasser ou annuler ».
- Seul le bureau donne ce statut, dans la fiche du joueur (« Modifier le joueur »). Les quatre choix tiennent sur deux lignes pour rester visibles sur un téléphone.
- Affichage : « sur invitation » à côté du nom (liste des joueurs, fiche, réguliers hors adhérents), signe 🎟 dans la préparation de séance, filtre « Invités » pour le bureau. Le filtre « Participants » ne compte plus que ceux qui paient.
- Dans la fréquentation et le point du président, l'invité est compté avec les non-adhérents, comme l'étudiant.
- Si une fiche porte plusieurs statuts (fusion de doublons), l'adhérent l'emporte, puis l'invité, puis l'étudiant.
- Champ : `invite` (vrai/faux) sur le joueur. Test : `tests/invite.js`.

## Point du lundi : la ligne des impayés (31 décembre 2026)

- La ligne parlait de « cotisations en retard » alors qu'elle suit les **participations** impayées depuis plus d'un mois. Elle le dit maintenant, avec le nom des joueurs.
- Ce qui reste à faire, c'est la relance. Le bouton « Relancer » ouvre le point du mois, où la relance se note (nom du bureau, date). Une relance faite hors de l'appli se note au même endroit : le message est copié, rien n'oblige à l'envoyer.
- Dès que toutes les relances sont notées, la ligne est cochée. Elle garde écrit « inscription bloquée jusqu'au règlement » avec les noms : le blocage ne se lève qu'au paiement.

## Retouches visuelles (31 décembre 2026)

- **Ladder** : deux lignes par joueur au lieu de trois ou quatre. Ligne 1, les moyennes (« pts · pas. · reb. », la mention « Moyennes par match » est écrite une fois en tête). Ligne 2, le pourcentage de victoires et le nombre de matchs. Le nombre de dimanches se lit dans la fiche.
- **Hors trophées** : une étiquette « Hors trophées · 6 dim. sur 8 » remplace la phrase en italique. La règle ne change pas (deux dimanches sur trois).
- **Carte du n° 1 et du MVP du jour** : le surnom sous le nom, les chiffres en pastilles sur toute la largeur.
- **Feuille de stats** : la tuile s'appelle « Intercept. », le mot n'est plus coupé en deux.
- **Accueil du bureau** : la carte « Point validé » s'efface seule 14 jours après la validation. Dans le point du lundi, ce qui reste à faire passe en premier ; dès que deux points sont faits, ils se replient en une ligne.
- **Fiche d'un joueur** : pas de courbe « Points par séance » avec moins de trois dimanches.
- **Affiche des équipes** : une miniature dans la carte montre l'affiche avant d'appuyer ; elle suit le titre, la phrase et le thème choisis.
- **Visite guidée** : la dernière bulle cite le bon bouton (« Guides, règlement et visite guidée »). Aucune vue ni aucun accès du joueur n'a changé.

## Les 4 affiches du dimanche (31 décembre 2026)

- Dans le Débrief du bureau, un bouton « Créer les 4 affiches » dessine quatre images 1080 x 1350 : **1. le MVP du jour**, **2. l'équipe du jour**, **3. la course au MVP** (top 6 de la saison), **4. les trophées du jour**. Elles partent en un seul partage, avec le message et le lien. À quatre images, WhatsApp les range en mosaïque.
- Même direction artistique que l'affiche des équipes. Versions nuit et jour (le même réglage que l'affiche des équipes). En version jour, le logo est posé entier sur un disque sombre pour rester lisible.
- La phrase sous chaque titre tourne chaque dimanche. Une affiche sans matière (pas de MVP, moins de trois trophées) n'est pas dessinée.
- Les notes des deux suivants du MVP sont affichées telles quelles, même si elles égalent celle du MVP (choix de transparence).
- **L'équipe du jour** : le classement reste celui de l'appli (pourcentage de victoires, puis nombre de victoires, puis écart de points). L'affiche dit de combien :
  - **machine à laver** : au moins 5 matchs, 70 % de victoires, 25 points de pourcentage d'avance sur le deuxième, écart de points positif. Tampon « MACHINE À LAVER » et phrase dédiée ;
  - **devant** : plus de victoires que le deuxième ;
  - **d'un cheveu** : pas plus de victoires que le deuxième, le pourcentage ou l'écart de points départage. La phrase le dit ;
  - **pas de patron** : égalité parfaite (ou équipes approximatives). Les équipes à égalité sont côte à côte.
- Le bilan affiche toujours le pourcentage et le nombre de matchs, pour l'équipe du jour comme pour les autres.
- Réservé au bureau. Test : `tests/affiches-dimanche.js`.

## Participation d'une fiche disparue (31 décembre 2026)

- Une fiche fusionnée ou supprimée ne doit plus de participation : elle sort des règlements attendus, des relances et du point du mois. On ne réclame rien à un « ? ».
- Si un règlement reste enregistré à son nom, la ligne affiche « Fiche fusionnée ou supprimée » et le bouton « Annuler » l'enlève.

## Accueil d'un joueur absent, carte de l'affiche sur grand écran (31 décembre 2026)

- Un joueur qui n'a pas joué le dernier dimanche ne lit plus « Tu n'as pas joué le … » en ouvrant l'appli. L'accueil montre son dernier dimanche joué (victoires, points, passes). S'il n'a encore jamais joué : « Pas encore de dimanche joué. On t'attend sur le terrain. »
- La carte « Mon dernier dimanche » garde sa précision (« Tu n'as pas joué le … : voici ta dernière séance jouée »).
- Sur tablette et PC, les cartes « L'affiche des équipes » et « Les 4 affiches du dimanche » ne s'étirent plus sur toute la largeur : miniature plus grande, commandes resserrées.
- Réglages confirmés par Wilfried : seuils de la machine à laver inchangés (5 matchs, 70 %, 25 points d'avance, écart positif) ; disque sombre derrière le logo en version jour.

## Affichage passé au crible (31 décembre 2026)

Relecture de tous les écrans en largeur 360 px (petit téléphone), avec les données réelles, à l'œil et avec un détecteur de mots isolés, de cases inégales et de textes coupés.

- **Paliers de la saison** : trois lignes courtes par palier (« Points », « palier 25 ✓ », « puis 50 »), sans retour à la ligne. Les cinq colonnes sont alignées.
- **Règle générale** : plus de mot seul sur la dernière ligne d'un paragraphe ; titres, boutons et libellés courts équilibrés sur leurs lignes.
- **Fiche d'un joueur** : le nom tient sur une ligne, l'initiale ne se détache plus ; surnom, signature et poste restent chacun d'un seul tenant. Les trois tuiles du résumé ont une seule ligne d'explication (« 10 avec stats », « par dimanche », « 29 sur 55 »). Les dates sous la courbe de la note ne se chevauchent plus.
- **Feuilles de stats dans une carte** (onglet Moi, « Mon dernier dimanche ») : deux colonnes sur téléphone au lieu de trois.
- **« Intercept. »** partout où le mot était coupé en deux.
- **Trophées** : « 2e Claude N. » et « 3e … » ne se coupent plus au milieu d'un nom.
- **Trésorerie** : les trois tuiles de la caisse ont une explication courte (« le détail › », « au Hoops · prévu le … », « le 27 juin »).
- **En-tête** : sur petit écran, le nom de l'association s'affiche en entier ; le badge « Consultation » (sans action) est masqué sous 400 px, le badge « Bureau » reste.
- **« Les images du groupe »** : le titre garde sa ligne, le choix de la séance passe dessous.
- **Table de marque** relue en saisie simple et complète, sur téléphone, tablette et en paysage : aucun texte coupé, aucun débordement. Un seul défaut, en match à 100 points : « QT 1/4 · OBJECTIF 25 » laissait le chiffre seul sur une ligne ; il reste maintenant avec son mot.

## Matchs gagnés et perdus, dimanche par dimanche (31 décembre 2026)

- Dans l'onglet Parcours de la fiche, la frise de carrés verts et gris (tous les matchs de la saison à la suite, sans repère) est remplacée par un graphique : **une colonne par dimanche joué**, du plus ancien au plus récent. Les victoires s'empilent au-dessus de la ligne (vert), les défaites en dessous (rouge sombre).
- Au-dessus : le total (« 25 victoires · 22 défaites sur 11 dimanches »). En dessous : la légende et, à partir de trois dimanches, le meilleur dimanche (le plus grand écart victoires moins défaites).
- Les dates s'espacent seules quand les colonnes se resserrent.
- Visite guidée : l'étape « Joueurs » cite les quatre onglets et les paliers ; le bureau a sa version de l'étape « Débrief » (les 4 affiches, l'affiche des équipes, les images et les corrections).
- Jusqu'à 16 dimanches, un carré par match. Au-delà, chaque colonne devient une barre pleine (victoires vers le haut, défaites vers le bas) : même lecture, plus net quand la saison s'allonge. Vérifié par simulation à 30 et 40 dimanches sur un écran de 360 px. La première et la dernière date sont calées sur les bords.

## Ce qui doit rester lisible quand la saison s'allonge (31 décembre 2026)

Simulation d'une saison de 40 dimanches (les séances réelles recopiées de semaine en semaine), puis relecture de chaque écran.

- **Courbe « Sa note, dimanche par dimanche »** : jusqu'à 16 dimanches, un rond par dimanche. Au-delà, une ligne seule ; ne restent marqués que le meilleur dimanche et le dernier. La première valeur ne s'écrit que si elle ne gêne pas celle du meilleur.
- **Tableau « Présences et performances »** : les 8 derniers dimanches d'emblée, puis un bouton « Voir toute la saison · N dimanches ». La page ne saute pas quand on déplie.
- **Menus de choix de la séance** (Stats, Débrief) : rangés par mois dès qu'il y a deux mois.
- **Matchs par dimanche** : barres pleines au-delà de 16 dimanches (voir plus haut).
- **Liste des joueurs** : le champ « Chercher un joueur… » existe déjà en tête de liste ; rien à ajouter.
- Tiennent sans changement : ladder, podium, trophées, les 4 affiches (nombre fixe de joueurs), paliers (« au max »), séances passées et mouvements de caisse (déjà repliés). Poids : 32 Ko par séance en moyenne.
- Test : `tests/longue-saison.js`.
- **Visite guidée, relue bulle par bulle** (31 déc.) pour un visiteur, un joueur identifié et le bureau, sur téléphone et tablette : chaque bulle pointe un élément présent, tient dans l'écran et ne le recouvre pas. Deux bulles du bureau corrigées : « Accueil » (préparer la séance, le point du lundi) et « Bureau », qui annonçait les séances et la table de marque alors que l'onglet contient la discipline, la trésorerie et les réglages.


## Trophées passés au crible et surnoms mérités (1er janvier 2027)

Demande de Wilfried : des surnoms pertinents, un meilleur défenseur jugé sur la défense, et la même rigueur pour chaque trophée.

**Ce que les chiffres savent dire.** Saison coupée en deux (dimanches pairs, dimanches impairs), 11 dimanches à fin décembre. Un chiffre qui se retrouve d'une moitié à l'autre mesure le joueur : fautes (0,75), rebonds défensifs (0,67), points (0,62), passes et paniers à 3 points (0,5). Les points encaissés sur le terrain (0,05), le +/- (−0,15), les contres (18 sur la saison) et le pourcentage de victoires (0,12) ne disent encore presque rien d'un joueur seul. À refaire à mi-saison.

**On lit par dimanche, on classe par 10 minutes jouées.** Décision de Wilfried, qui veut le calcul le plus factuel.
- Lecture : fiche, « Ma saison », ladder et affiches donnent les moyennes par dimanche joué.
- Classement des trophées chiffrés (marqueur, passeur, artilleur, rebondeur, défenseur) : par 10 minutes jouées. Ni la durée d'un match (le match à 100 points dure quatre fois plus) ni le nombre de matchs joués dans le dimanche ne faussent le chiffre. À fin décembre, les trois calculs donnaient trois ordres différents pour le marqueur (Landry K. joue 4,3 matchs par dimanche, Claude T. 5,8).
- Seuls comptent les matchs chronométrés (tous depuis novembre 2026 ; 85 % des matchs à fin décembre). Il faut 60 minutes chronométrées pour concourir. La ligne du trophée donne aussi la moyenne par dimanche.
- Tant que personne n'a ses 60 minutes chronométrées (début de saison) : on retombe sur la moyenne par match.

**Meilleur défenseur.** Le plus d'actions défensives par 10 minutes jouées en saisie complète. Rebonds défensifs, interceptions et contres comptent chacun pour 1, sur le modèle de l'évaluation (PIR) de l'Euroleague : pour Wilfried, le rebond défensif est une stat majeure de défense dans notre pratique. Le barème pondéré de Hollinger (0,3 pour un rebond défensif) a été étudié puis écarté.
- Pas d'indice : il ne parle à personne. Les points encaissés quand il est sur le terrain sont affichés pour information, pas comptés (ils ne mesurent presque rien d'un joueur seul pour l'instant).
- Rebonds offensifs et fautes hors calcul (fautes : décision de Wilfried, on joue sans limite de fautes).
- Conditions : deux dimanches sur trois, 10 matchs suivis en complet.

**Artilleur à 3 points.** Le plus de paniers à 3 points par 10 minutes jouées, à condition de réussir au moins un tir sur quatre, sur 12 tirs notés au moins.

**Meilleur passeur.** Par 10 minutes jouées. Le 18 octobre 2026, où les passes n'étaient pas notées, sort de lui-même : il n'était pas chronométré.

**Le plus assidu.** À égalité de dimanches : co-lauréats. Le nombre de matchs joués ne départage plus (il dépend des victoires de l'équipe).

**Affiches du palmarès.** Une affiche par trophée (dix), sur le modèle des 4 affiches du dimanche : lauréat en grand, son chiffre dans l'éclat, quatre cases qui justifient le titre, 2e et 3e (ou les ex æquo). Une phrase et un bandeau par trophée. « Classement provisoire » tant que le palmarès n'est pas figé.

**Surnom de jeu.** Il se mérite : dans les 5 premiers du groupe sur une ligne, avec un volume minimum (40 points, 8 paniers à 3 points, 12 passes, 12 rebonds, 6 interceptions, 4 contres ; à défaut 6 rebonds offensifs ou 10 lancers tentés). Groupe : les joueurs à 10 matchs et plus (8 matchs suivis en complet pour rebonds, interceptions, contres). Si plusieurs lignes sortent, la plus marquée l'emporte. Le surnom « Gestionnaire » disparaît (il tenait sur deux ou trois passes).
- Sinon le bureau choisit dans sa liste (fiche du joueur, « Surnom de jeu ») : défenseur sur l'homme, poseur d'écrans, couteau suisse, meneur de jeu, finisseur, shooteur, sixième homme, leader de vestiaire, combattant, intérieur solide. Il peut aussi corriger ou retirer le surnom de l'appli.
- Sans surnom, la fiche montre le point fort avec son chiffre brut (« 4 en 13 matchs suivis »).

**Vote du fair-play : les relances.** Le joueur qui n'a pas voté voit le rappel et le nombre de jours restants sur l'accueil. Le bureau voit la liste des habitués (présents à la moitié des dimanches) qui n'ont pas voté, jamais pour qui les autres ont voté, et copie un message de relance prêt pour le groupe. L'appli n'envoie pas de notification à un téléphone fermé.

**Tests.** Quatre tests ne passaient plus un 1er du mois (« ton mois » s'ouvre avant le reste, c'est voulu ; un mois de frais bancaires en plus) : ils sont indépendants de la date.


## Le palmarès se dévoile jusqu'à la remise des trophées (1er janvier 2027)

Décision de Wilfried. Les joueurs suivent déjà la course toute la saison : le suspense est mince, donc on dévoile les lauréats directement, un peu chaque jour.

- **Date de la remise** (barbecue) : réglage du bureau. 2026-2027 : samedi 10 juillet 2027, le 2e samedi de juillet.
- **Dimanche 4 juillet** : clôture de la course et du vote. Les joueurs ne voient plus le classement des trophées.
- **Le bureau fige le palmarès** dès qu'il est prêt (le lundi). Il ne change plus, même si une saisie est corrigée. La cérémonie ne s'ouvre pas encore.
- **Les 5 jours d'avant la remise**, deux trophées par jour : le plus assidu et le capitaine ; passeur et rebondeur ; marqueur et artilleur ; défenseur et machine à laver ; le MVP seul, la veille.
- **Le fair-play attend la remise** : c'est le seul trophée que personne ne peut deviner (vote secret). Il est annoncé de vive voix.
- **Avant sa date, un trophée est caché aux joueurs** partout dans l'appli (accueil, carte des trophées, cérémonie). Le bureau voit tout.
- **Chaque jour, l'accueil du bureau propose les affiches du jour** et le message qui va avec. « C'est envoyé » les retire de la liste ; une affiche non envoyée reste en attente le lendemain. L'appli ne poste pas seule dans WhatsApp.
- **Le jour de la remise**, tout est visible et la cérémonie s'ouvre pour chacun.
- Sans date de remise, ou palmarès figé le jour de la remise ou après : tout est proclamé d'un coup, comme avant.
- « Rouvrir » le palmarès efface aussi la liste des affiches envoyées.

## Rangement : aller à l'essentiel, replier le détail (1er janvier 2027)

Demande de Wilfried : des écrans du bureau plus courts.

- **Sanctions.** En tête, seulement ce qui demande une action : amendes à régler et sanctions en cours. Sinon une ligne « Tout est réglé ». L'historique complet et ses filtres sont repliés sous « Voir les N sanctions ». « À surveiller » ne garde que les joueurs qui ont au moins une sanction grave (B ou C), la seule qui compte vers la radiation.
- **Réglages.** Quatre blocs repliés qui affichent leurs valeurs : table de marque, discipline, calendrier de la saison, affichage et habillage. Un seul bouton « Enregistrer » pour les quatre. La prochaine séance est repliée aussi, avec son statut.
- **Débrief du bureau.** Les 4 affiches du dimanche passent en tête. L'image du Débrief, l'image du ladder et le message seul sont repliés sous « Autres images et message », pas supprimés : on tranchera après quelques dimanches d'usage réel des affiches. Le message des 4 affiches porte désormais les deux liens directs (ta fiche du dimanche, le ladder).
- **Joueurs.** Rien ne change pour eux.
- Un bloc ouvert le reste le temps de la visite, même après un enregistrement.

## Nettoyage des doublons (1er janvier 2027)

Choix de Wilfried après revue de tous les écrans.

- **Image du ladder** : le bouton de l'onglet Stats est retiré. Elle se fait depuis le Débrief (et l'affiche 3 du dimanche la remplace pour le groupe).
- **Carte « ma saison »** : sur l'accueil seulement. L'onglet Moi garde le film, la fiche à partager et le face-à-face.
- **« Ma fiche à partager » et « Mon film »** : pour un joueur, dans l'onglet Moi seulement, plus sur l'accueil. Le lien direct « ta fiche du dimanche » et la fin du film y mènent. Un membre du bureau connecté n'a pas l'onglet Moi : il garde les deux boutons sur l'accueil.
- **Accueil du bureau** : une seule carte « À faire » avec trois rubriques (point du mois, point du lundi, à traiter), au lieu de trois cartes.
- **Stats de la saison** : « Leaders au cumul » est retiré, les mêmes classements sont dans les Awards et la feuille de stats. Les autres cartes étaient déjà réparties en quatre volets (Trophées, Leaders, Duos, Le mur) : rien d'autre à replier.
- **Gardés** : l'image du bilan de saison, les balles perdues, le mur de la saison.
- Défaut corrigé au passage : « Mon film du dimanche » de l'onglet Moi ne s'ouvrait pas (mauvais identifiant passé au bouton).

## Récap du mois : « Ton jeu » et les tirs (1er janvier 2027)

Demande de Wilfried : la vue la plus complète de ce que produit le joueur, avec le visuel des zones de tir.

- **Écran « Ton jeu en <mois> »**, en deuxième position, dès 4 matchs suivis en saisie complète dans le mois : rebonds (offensifs et défensifs), interceptions, contres ; adresse à 2 points, à 3 points et aux lancers, avec le détail « 5 sur 10 » ; temps de jeu ; écart au score quand il joue ; points encaissés par 10 minutes quand il est sur le terrain, à côté de la moyenne du groupe ; balles perdues et passes par balle perdue.
- **Sa meilleure ligne**, au temps joué (rebonds, interceptions ou actions défensives), seulement si elle est dans le premier tiers du groupe et compte au moins 3 actions.
- **Écran « Tes tirs du mois »** (terrain et zones) : dès 8 tirs à zone notée. Il ne se cache plus quand les chiffres ne sont pas flatteurs : c'est le récap du joueur, lui seul le voit.
- **Image « Mon mois »** : une ligne de jeu en plus (rebonds, interceptions, adresse au tir dès 8 tirs notés). Son rang et sa note sont ceux du récap et du podium du mois : l'image annonçait « 1er du mois » à un joueur annoncé 2e.
- **Gel d'un mois terminé** (lauréat, podium, meilleurs) : seulement avec les réglages chargés et des séances à jour, reçues du serveur ou chargées depuis 10 secondes en ligne. Un appareil resté fermé des semaines ne fige plus un mois sur ses vieilles données en mémoire, et un gel ne peut plus partir avant que les mois déjà figés soient connus.
- Test : `tests/recapjeu.js`.

## Le soin du ballon entre dans la note (02/01/2027)

Décision de Wilfried : « il faut récompenser les joueurs qui prennent soin du ballon ».

- **Mesure** : balles perdues ÷ ballons joués, sur les seuls matchs suivis en saisie complète. Ballons joués = tirs tentés + 0,44 × lancers tentés + passes décisives + balles perdues. Rapporter les pertes aux ballons joués évite de punir les meneurs, qui touchent plus le ballon.
- **Le n°1 est celui qui en perd le moins** : il vaut 10, les autres `10 × meilleur ÷ leur taux`.
- **Chiffre prudent** : 20 ballons fictifs à la moyenne du groupe sur la saison, 8 sur un dimanche. Un joueur qui touche peu le ballon n'est ni puni ni récompensé.
- **Sa part est prise sur la défense collective** (points encaissés par l'équipe quand il est sur le terrain), au prorata des matchs suivis : `10 % × couverture` pour le soin du ballon, le reste pour la défense collective. Raison : la défense collective mesure cinq joueurs à la fois et ne se répète pas d'une moitié de saison à l'autre (stabilité 0,05).
- **« Jeu sans ballon » s'appelle « Défense et rebond »** : même calcul (rebonds, interceptions, contres), nom plus clair.
- À 100 % de matchs suivis : victoires 25 %, attaque 23 %, régularité 20 %, défense et rebond 15 %, soin du ballon 10 %, poids dans l'équipe 7 %. (La ligne « attaque 25 %, poids 15 %, victoires 15 % » écrite le 29/12 était fausse.)
- Effet au 27/12/2026 (36 % de matchs suivis, 18 classés) : aucune note ne bouge de plus de 0,2 point. Les six premiers gardent leur place. Un seul changement : Philippe E. (meilleur soin du ballon, 11 %) passe 10e devant Hervé M.
- Le joueur du mois, les podiums et les MVP déjà annoncés restent figés.
- Champs ajoutés : `astF`, `fgaF`, `ftaF` (passes, tirs et lancers des matchs suivis en complet). Parts dans `noteParts` : `C` (note), `x.cW`, `x.dW`, `x.care`.
- Test : `tests/formule.js`.
