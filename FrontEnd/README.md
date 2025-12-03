# Shop&Go - Application Mobile E-commerce (React Native + Expo)

---

## Présentation du projet

Ce projet est une application mobile de e-commerce développée avec **React Native** et **Expo**.  
Elle permet à un utilisateur de parcourir un catalogue de produits, d’ajouter des articles à son panier, de gérer ses favoris, de passer commande et de payer en ligne via Stripe.

L’objectif pédagogique :
- Structurer un projet mobile moderne (architecture, navigation, gestion d’état, persistance)
- Intégrer des API externes (FakeStoreAPI, Supabase, Stripe)
- Gérer l’authentification, le panier, les favoris, et le paiement

## Pourquoi ces choix technologiques ?

### **Pourquoi React Native ?**
- **Développement multiplateforme** : Un seul code source pour Android et iOS.
- **Communauté très active** et riche écosystème de composants.
- **Performance native** : Les composants sont rendus en natif.
- **Apprentissage rapide** : Si connaissance de bases en React.

### **Pourquoi Expo ?**
- **Simplicité de démarrage** : Pas besoin de configurer Xcode ou Android Studio pour commencer.
- **Hot reload** et QR code pour tester instantanément sur ton téléphone.
- **Gestion des assets, des polices, des permissions** simplifiée.
- **EAS Build** : Génère facilement des APK/iOS pour testeurs ou stores.
- **Plugins et modules Expo** : Accès facile à des fonctionnalités natives (caméra, notifications, stockage sécurisé, etc).

### **Pourquoi Zustand ?**
- **Gestion d’état globale simple et performante**.
- **API minimaliste** : moins de boilerplate que Redux.
- **Persistance facile** (AsyncStorage, SecureStore).
- **Typage TypeScript natif**.

### **Pourquoi Supabase ?**
- **Backend as a Service** open source, alternative à Firebase.
- **Base de données PostgreSQL** avec API REST et WebSocket générée automatiquement.
- **Gestion de l’authentification** (inscription, connexion, session persistée).
- **Facile à intégrer avec React Native**.

### **Pourquoi Stripe ?**
- **Solution de paiement leader** : sécurité, conformité, documentation claire.
- **SDK officiel pour React Native**.
- **Mode test complet** pour simuler tous les scénarios de paiement.

### **Pourquoi FakeStoreAPI ?**
- **API gratuite** pour simuler un vrai catalogue de produits.
- **Idéal pour l’apprentissage et le prototypage**.


## Architecture du projet

### **Frontend (React Native / Expo)**
- **Navigation** : Expo Router (navigation par fichiers, tabs, stack)
- **Gestion d’état** : Zustand (stores pour auth, panier, favoris, produits)
- **Persistance** : AsyncStorage (panier, favoris), SecureStore (auth)
- **API** : 
  - FakeStoreAPI (produits, catégories)
  - Supabase (utilisateurs, commandes)
  - Stripe (paiement)
- **UI/UX** : 
  - Composants réutilisables (Button, ProductCard, CartItem, EmptyState, etc.)
  - Thème et couleurs centralisés
  - Accessibilité (labels, roles, navigation clavier)
- **Notifications** : Toasts pour feedback utilisateur

### **Backend (Express + Stripe)**
- **API REST** pour la gestion du paiement Stripe (création de PaymentIntent, gestion des webhooks)
- **Connexion à Supabase** pour la gestion des commandes

---

## Fonctionnalités principales

- **Parcours produits** : liste, recherche, filtre par catégorie, tri
- **Fiche produit** : détails, note, description, ajout au panier, favoris
- **Panier** : gestion des quantités, suppression, calcul du total, passage de commande
- **Favoris** : ajout/retrait, persistance locale
- **Authentification** : inscription, connexion, déconnexion, session persistée
- **Commande** : création, historique, ajout d’adresse de livraison
- **Paiement** : intégration Stripe (mode test)
- **Notifications** : feedback utilisateur (succès, erreur, info)
- **Accessibilité** : navigation clavier, labels, contrastes

---

## Installation et lancement

### **Prérequis**
- Node.js, npm
- Expo CLI (`npm install -g expo-cli`)
- Un compte [Supabase](https://supabase.com/) (pour la BDD)
- Un compte [Stripe](https://dashboard.stripe.com/test/dashboard) (pour le paiement test)

### **Installation**

```bash
git clone <url-du-repo>
cd eShopMobile/FrontEnd
npm install
```

## Configuration
Variables d’environnement
Créer un fichier .env à la racine du dossier FrontEnd :

EXPO_PUBLIC_SUPABASE_URL=https://<ton-projet>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<ta-clé-anonyme>
API_URL=https://fakestoreapi.com
SESSION_TIMEOUT_MS=3600000
Lancer le projet
``` bash
npx expo start
``` 
Scanner le QR code avec Expo Go (Android/iOS) ou lancer sur un émulateur.

## Structure des dossiers

FrontEnd/
│
├── app/                # Pages (navigation Expo Router)
│   ├── (tabs)/         # Ecrans principaux (Home, Shop, Cart Profile, etc.)
│   └── _layout.tsx     # Layout global
│
├── components/         # Composants réutilisables (Button, ProductCard, etc.)
├── store/              # Stores Zustand (auth, cart, favorites, products)
├── lib/                # Fonctions utilitaires, API, config Supabase
├── constants/          # Thème, couleurs, polices
├── type.ts             # Types TypeScript partagés
├── config.ts           # Variables d’environnement importées
├── .env                # Variables d’environnement (non versionné)
└── ...

## Points pédagogiques
Utilisation de Zustand pour un store global simple, performant et typé
Persistance intelligente : AsyncStorage pour les listes, SecureStore pour l’auth
Navigation Expo Router : structure claire, navigation par fichiers, tabs, stack
Séparation logique/affichage : stores pour la logique, composants pour l’UI
Accessibilité : labels, roles, navigation clavier, contrastes
Gestion des erreurs : toasts, EmptyState, ErrorBoundary
Responsive et UX : FlatList pour les listes, feedback visuel, loaders, boutons désactivés pendant le chargement

## Points à fixer / NOTA
.env : doit être correctement rempli (voir section configuration)
URL backend Stripe : doit être adaptée à ton réseau local (IP de ton PC, pas localhost)
Supabase : la structure des tables doit correspondre au code (voir orders, user_mail, items en json, etc.)
Stripe : fonctionne uniquement sur mobile natif (pas sur web)
Sécurité : ne jamais versionner le fichier .env ni les clés secrètes
RLS Supabase : si activé, bien configurer les politiques d’accès
Données volumineuses : ne pas stocker de gros objets dans SecureStore (utiliser AsyncStorage)
Tests : ajouter des tests unitaires et d’intégration pour les stores et composants critiques
Accessibilité : continuer à améliorer les labels et la navigation clavier

## Pour aller plus loin
Ajouter la gestion des adresses multiples
Ajouter la gestion des moyens de paiement enregistrés
Ajouter la gestion des retours/annulations
Ajouter un backoffice admin (gestion produits, commandes, utilisateurs)
Ajouter des tests automatisés (Jest, Testing Library)

## Pour un réel déployement:
Déployer le backend sur un serveur public
Utilisation de EAS (Expo Application Services) pour générer le fichier APK(Android) ou IPA(iOS)
codes pour installation de EAS CLI, connexion, et build
``` bash
npm install -g eas-cli
eas login
eas build -p android
eas build -p ios
```

## Ressources utiles
- [React Native](https://reactnative.dev/docs/environment-setup)
- [Expo](https://docs.expo.dev/get-started/introduction/)
- [Zustand](https://docs.pmnd.rs/zustand/getting-started/introduction)
- [Supabase](https://supabase.com/docs)
- [Stripe](https://stripe.com/docs)
- [FakeStoreApi](https://fakestoreapi.com/docs)