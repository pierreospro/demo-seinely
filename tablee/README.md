# Démonstration multi-restaurants (site + tableau de bord)

Une seule application, plusieurs restaurants. Le client saisit un **identifiant**
(pas de mot de passe) et obtient **son** site vitrine et **son** tableau de bord,
rendus depuis le même fichier de données.

Adresses :

| Page | URL | Rôle |
|---|---|---|
| Accès | `/tablee/` | saisie de l'identifiant |
| Accueil | `/tablee/accueil.html` | choix « site » ou « tableau de bord », changement de restaurant |
| Site vitrine | `siteExterne` du client, sinon `/tablee/site/?c=<id>` | page publique du restaurant |
| Tableau de bord | `/tablee/admin/?c=<id>` | réservations, service, clients, statistiques |

### Le lien « site » pointe vers le site réellement livré

Chaque client porte un champ `siteExterne` (URL absolue). Quand il est renseigné,
la carte « Le site du restaurant » de l'accueil ouvre **ce site publié**, pas le
gabarit : `https://demo.seinely.com/taverne/` pour la taverne,
`https://seinely.com/demos/la-belle-epoque/` pour La Belle Époque. Osteria et Le
Bistrot du Port n'ont pas encore de site livré : leur carte ouvre le gabarit
`/tablee/site/?c=<id>`, qui reste servi pour tous (aperçu piloté par les données).

Identifiants livrés : `belle-epoque` (La Belle Époque — Chez Clara),
`taverne` (La Taverne Saint-Amant, démo à partir d'informations publiques),
`osteria` (Osteria del Ponte, fictif), `port` (Le Bistrot du Port, fictif).

## Le principe : un fichier par restaurant

`data/<id>.json` est la **source unique**. Il contient deux blocs :

- `site` — nom, adresse, téléphone, thème (couleurs, photo de bandeau), horaires,
  services, événements, galerie, paiements, mentions légales ;
- `tablee` — la fiche du restaurant côté tableau de bord (`restaurant`), ses
  `tables` et les viviers de noms utilisés pour générer les réservations fictives (`pools`).

Le site lit ce fichier dans `site/boot.js`, le tableau de bord dans
`admin/js/client.js`. Les deux espaces ne peuvent donc pas diverger.

## Ajouter un restaurant

1. Copier `data/osteria.json` vers `data/<nouvel-id>.json` et adapter les deux blocs.
2. Ajouter une entrée dans `data/clients.json` (il alimente le sélecteur de
   l'accueil ; l'identifiant lui-même n'a pas besoin d'y figurer pour fonctionner).
3. C'est tout : aucune reconstruction, l'identifiant est immédiatement actif.

Contraintes utiles :

- `siteExterne` (racine du fichier) : URL du site livré au restaurant, ou absent ;
- `site.horaires` : 7 entrées, **dimanche en premier** (`new Date().getDay()`),
  créneaux en minutes depuis minuit (`[[450, 1020]]` = 7h30 → 17h00) ;
- `tablee.restaurant.capacite` doit correspondre à la somme des `places` des tables ;
- `site.heroImage` et `site.logo` peuvent être vides : le gabarit bascule alors sur
  un dégradé et le monogramme (`site.monogramme`), sans image cassée.

## Sécurité — à lire

L'identifiant **suffit** à ouvrir le tableau de bord : c'est un choix de
démonstration, assumé, sur des données fictives. Toute personne qui connaît
l'identifiant voit cet espace. Pour une mise en production : vraie
authentification (mot de passe ou lien signé), données réelles côté serveur, et
retrait de `data/` du domaine public.

Les pages portent `noindex,nofollow` et le domaine est `demo.` — mais rien
n'empêche l'accès direct par URL.

## Ce qui n'est pas ici

Le mode « connecté » du dépôt Tablée (FastAPI + SQLite, réservation publique
écrite en base) n'est pas déployé dans cette démonstration statique : le
formulaire de réservation du site ouvre un e-mail prérempli, et le tableau de
bord travaille sur des données générées, stockées par restaurant
(`localStorage`, clé `tablee.demo.v2.<id>`).