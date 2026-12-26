# BENIN HÉRITAGE — Boutique e-commerce

Streetwear culturel premium. Next.js 16 · React 19 · Tailwind CSS 4 · Supabase · Framer Motion · Three.js / React Three Fiber · MoMo.

Identité visuelle : charte graphique officielle par @Mr_Francegbe (logo vectoriel extrait du PDF, Archivo Black + Poppins + Liberation Mono, palette Noir Encre / Ivoire Calicot / Bordeaux Héritage / Terre d'Abomey / Ocre Dahomey / Vert Palmeraie).

---

## Démarrage rapide (mode démo, sans aucune clé)

```bash
npm install
npm run dev        # http://localhost:3000
```

Sans clés Supabase, la boutique tourne sur le catalogue de lancement local (9 T-shirts, 150 variantes) :
catalogue, filtres, fiches produits, 3D 360°, panier et favoris (localStorage) fonctionnent ; la commande est **simulée** (aucun paiement).
Comptes, suivi de commande et dashboard admin s'activent avec Supabase.

## Mise en production

### 1. Supabase
1. Créez un projet sur [supabase.com](https://supabase.com).
2. **SQL Editor** → exécutez `supabase/migrations/0001_schema.sql`, puis `supabase/migrations/0002_catalog_read.sql`, `supabase/migrations/0003_checkout_permissions.sql`, `supabase/migrations/0004_admin_orders.sql` et enfin `supabase/seed.sql` (catalogue de lancement).
   Avec la CLI : `supabase link` puis `supabase db push` et `psql … -f supabase/seed.sql`.
3. **Authentication → URL Configuration** : ajoutez `https://votre-domaine/auth/callback` aux Redirect URLs.
4. Copiez `.env.example` en `.env.local` et renseignez `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
5. Dans Supabase Authentication, désactivez « Allow new users to sign up ». Créez le compte administrateur depuis **Users → Add user**, puis attribuez-lui son rôle.
   ```sql
   update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'vous@exemple.com');
   ```
   Le dashboard est sur `/admin`.

### 2. Dépôt MoMo
Appliquez aussi `supabase/migrations/0002_tarif_tshirts.sql` au catalogue de t-shirts existant. Le client envoie sa capture et son nom sur WhatsApp. Après vérification du dépôt sur le compte MoMo, passez la commande à « Payée » dans Administration → Commandes.

### 3. Déploiement
Vercel (recommandé) : importez le dépôt, ajoutez les variables d'environnement, déployez. `NEXT_PUBLIC_SITE_URL` = votre domaine.

---

## Fonctionnalités

| Domaine | Détail |
|---|---|
| Homepage | Intro « le point », hero 3D interactif (T-shirt + trame de points qui suit la souris), typographie monumentale en parallax, manifeste révélé au défilement, sélection, storytelling en 5 chapitres (sticky scroll), showroom 360°, collections, valeurs |
| Catalogue | Recherche, filtres collection / couleur / taille dispo / prix / stock, tri |
| Fiche produit | Vue 3D 360° (glisser, zoomer), vues face / dos / détail, photos, choix couleur + taille avec stock réel, quantités, favoris, accordéons, produits liés, JSON-LD |
| Panier | Tiroir animé, quantités plafonnées au stock, seuil de livraison offerte |
| Favoris | Locaux, synchronisés avec le compte à la connexion |
| Paiement | Dépôt MoMo et validation manuelle |
| Comptes | Commande sans compte. Pour les comptes existants, connexion, mot de passe oublié, profil, historique et détail des commandes |
| Suivi | Timeline Payée → En préparation → Expédiée → Livrée ; suivi public par n° + e-mail |
| Admin | KPIs (CA, panier moyen, à expédier), graphique des ventes 30 j, stocks faibles, CRUD produits (variantes couleur × taille, upload photos Supabase Storage, URL modèle .glb), gestion des stocks en masse, commandes (statut, n° de suivi, historique) |
| Storytelling | Page `/histoire` : chapitres, bande parallax « blocs étagés », repères historiques |

## 3D
Aucun modèle 3D n'a été fourni : chaque T-shirt est généré procéduralement (surfaces bombées découpées par la silhouette, impression identique aux visuels 2D).
Pour utiliser un vrai modèle, déposez un `.glb` (ex. `public/models/tee.glb` ou Supabase Storage) et renseignez son URL dans le champ « Modèle 3D » du produit dans l'admin : il remplace automatiquement le modèle procédural.

## Photos produits
Les visuels sont des rendus vectoriels procéduraux (couleur + motif). Dès que vous ajoutez des photos dans l'admin, elles sont affichées en priorité sur les cartes et dans la galerie.

## Respect de la charte
- Logo : tracé vectoriel officiel (`src/lib/logo-paths.ts`), uniquement noir ou ivoire, jamais déformé, pivoté ni recoloré ; versions empilée et simplifiée BENIN (favicon).
- Le slogan d'origine n'est pas réintroduit (charte p.14).
- Motifs : trame de points, blocs étagés, damier de modules ; références béninoises documentées (Abomey, Tata somba, Ganvié, Agojie).

## Structure
```
src/
  app/                pages (App Router), API (checkout, webhook, suivi, newsletter), admin
  components/         UI, home/, shop/, account/, admin/, three/
  lib/                brand, designs (motifs), catalog, store (panier/favoris), supabase/
  proxy.ts            session Supabase + protection /compte et /admin
supabase/
  migrations/0001_schema.sql   tables, RLS, triggers, storage
  seed.sql                     catalogue de lancement (npm run seed:sql pour régénérer)
```
