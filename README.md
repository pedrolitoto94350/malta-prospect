# 🏝️ MaltaProspect - SaaS Personnel

**Application personnelle pour la prospection à Malte avec génération automatique de sites web**

## 🎯 Objectif

SaaS personnel pour gérer la prospection commerciale à Malte, avec génération automatique de sites web et système de facturation intégré.

## ✨ Fonctionnalités

### 🔐 Authentification
- Login unique (email/mot de passe)
- Sessions sécurisées avec NextAuth.js
- Middleware de protection des routes

### 👥 Gestion Clients
- CRUD complet des clients à Malte
- Fiches détaillées avec adresses maltaises
- Statut de prospection (lead, active, archived)

### 🚀 Génération de Sites
- Templates Next.js pré-configurés
- Déploiement automatique sur Vercel
- Personnalisation automatique (nom client, projet, etc.)
- Gestion des URLs et domaines

### 🔍 Prospection Malte
- Gestion des leads/prospects
- Localisation sur carte (Leaflet.js)
- Filtrage par ville/secteur
- Rappels et suivi
- Import CSV

### 💰 Facturation
- Génération automatique de factures PDF
- Intégration Stripe pour paiements
- Historique des factures
- Envoi automatique par email

### 📊 Dashboard
- Statistiques en temps réel
- Vue d'ensemble des activités
- Actions rapides
- Notifications

## 🏗️ Architecture Technique

### Stack
- **Frontend/Backend**: Next.js 15+ (App Router)
- **Langage**: TypeScript strict
- **Base de données**: PostgreSQL + Prisma ORM
- **Authentification**: NextAuth.js + bcrypt
- **Styling**: Tailwind CSS + Shadcn/ui
- **Déploiement**: Vercel (automatisé)
- **Email**: Resend
- **Paiements**: Stripe
- **PDF**: pdf-lib
- **Maps**: Leaflet.js

### Structure du Projet
```
malta-prospect/
├── app/                    # App Router
│   ├── (auth)/           # Routes d'authentification
│   ├── (dashboard)/      # Routes protégées
│   │   ├── clients/      # Gestion clients
│   │   ├── projects/     # Gestion projets
│   │   ├── prospects/    # Prospection
│   │   ├── invoices/     # Facturation
│   │   └── settings/     # Paramètres
│   ├── api/              # API Routes
│   └── layout.tsx        # Layout principal
├── components/           # Composants React
│   ├── ui/              # Composants Shadcn/ui
│   └── shared/          # Composants partagés
├── lib/                  # Utilitaires
│   ├── auth.ts          # Configuration NextAuth
│   ├── db.ts            # Prisma client
│   └── utils.ts         # Fonctions utilitaires
├── prisma/              # Schema DB + migrations
├── scripts/             # Scripts d'automatisation
├── templates/           # Templates de sites
└── public/              # Assets statiques
```

## 🚀 Installation & Déploiement

### Prérequis
- Node.js 18+
- PostgreSQL
- Compte Vercel
- Compte Stripe (optionnel)
- Compte Resend (optionnel)

### 1. Installation Locale
```bash
# Cloner le projet
git clone <repository>
cd malta-prospect

# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env.local
# Éditer .env.local avec vos configurations

# Initialiser la base de données
npx prisma db push
npx prisma generate

# Créer un utilisateur (script à venir)
# npm run create-user

# Lancer en développement
npm run dev
```

### 2. Déploiement sur Vercel
```bash
# Se connecter à Vercel
vercel login

# Déployer
vercel --prod

# Ou utiliser le dashboard Vercel
# 1. Connecter votre repo GitHub
# 2. Configurer les variables d'environnement
# 3. Déployer
```

### 3. Configuration Initiale
1. **Base de données**: Configurer une base PostgreSQL (Supabase recommandé)
2. **Authentification**: Modifier `NEXTAUTH_SECRET` dans `.env.local`
3. **Vercel**: Générer un token personnel et l'ajouter à `VERCEL_TOKEN`
4. **Stripe** (optionnel): Configurer les clés API pour les paiements
5. **Resend** (optionnel): Configurer pour l'envoi d'emails

## 🔧 Utilisation

### 1. Premier Login
- Accéder à `/login`
- Utiliser les credentials configurés
- Redirection automatique vers le dashboard

### 2. Ajouter un Client
1. Naviguer vers `/clients`
2. Cliquer sur "Nouveau client"
3. Remplir les informations (nom, email, adresse à Malte)
4. Sauvegarder

### 3. Créer un Projet
1. Depuis la fiche client, cliquer sur "Créer un projet"
2. Choisir un template (basic, premium)
3. Nommer le projet
4. Cliquer sur "Générer le site"
5. Le site est automatiquement déployé sur Vercel

### 4. Gérer la Prospection
1. Naviguer vers `/prospects`
2. Importer des leads via CSV ou ajouter manuellement
3. Utiliser la carte pour visualiser les localisations
4. Définir des rappels et suivre l'avancement

### 5. Générer une Facture
1. Naviguer vers `/invoices`
2. Cliquer sur "Nouvelle facture"
3. Sélectionner un client et un projet
4. Ajouter les items et montants
5. Générer le PDF et envoyer par email

## 📁 Configuration des Templates

### Structure d'un Template
```
template-basic/
├── pages/              # Pages Next.js
├── components/         # Composants
├── styles/            # CSS/Tailwind
├── public/            # Assets
└── package.json       # Dépendances
```

### Variables Disponibles
- `{{CLIENT_NAME}}` : Nom du client
- `{{PROJECT_NAME}}` : Nom du projet
- `{{CLIENT_EMAIL}}` : Email du client
- `{{CLIENT_PHONE}}` : Téléphone du client
- `{{CLIENT_ADDRESS}}` : Adresse à Malte
- `{{CURRENT_YEAR}}` : Année en cours

## 🔐 Sécurité

### Mesures Implémentées
- **Authentification**: NextAuth.js avec bcrypt
- **Sessions**: JWT sécurisés
- **Middleware**: Protection des routes API et pages
- **Validation**: Zod pour toutes les entrées
- **CORS**: Configuration stricte
- **Rate Limiting**: Sur les endpoints critiques
- **Logs**: Audit des actions utilisateur

### Variables Sensibles
- `NEXTAUTH_SECRET`: Générer avec `openssl rand -base64 32`
- `DATABASE_URL`: URL de connexion PostgreSQL
- `VERCEL_TOKEN`: Token personnel Vercel
- `STRIPE_SECRET_KEY`: Clé secrète Stripe
- `RESEND_API_KEY`: Clé API Resend

## 🧪 Tests

```bash
# Lancer les tests
npm test

# Tests en mode watch
npm run test:watch

# Tests avec couverture
npm test -- --coverage
```

## 📈 Monitoring & Logs

### Logs d'Activité
Toutes les actions sont enregistrées dans la table `ActivityLog`:
- Création/modification/suppression
- Déploiements de sites
- Génération de factures
- Connexions utilisateur

### Statistiques
Le dashboard affiche:
- Nombre de clients/projets/prospects
- Chiffre d'affaires total
- Taux de conversion
- Projets récents
- Factures en attente

## 🔄 Maintenance

### Sauvegarde de la Base de Données
```bash
# Export
pg_dump malta_prospect > backup.sql

# Import
psql malta_prospect < backup.sql
```

### Mises à Jour
```bash
# Mettre à jour les dépendances
npm update

# Mettre à jour Prisma
npx prisma db push
npx prisma generate

# Vérifier les vulnérabilités
npm audit
```

## 🐛 Dépannage

### Problèmes Courants

1. **Erreur de connexion à la DB**
   - Vérifier `DATABASE_URL` dans `.env.local`
   - Vérifier que PostgreSQL est en cours d'exécution

2. **Déploiement Vercel échoué**
   - Vérifier `VERCEL_TOKEN`
   - Vérifier les permissions du token
   - Vérifier les logs de déploiement

3. **Emails non envoyés**
   - Vérifier `RESEND_API_KEY`
   - Vérifier le domaine vérifié dans Resend
   - Vérifier les logs Resend

4. **Authentification échouée**
   - Vérifier `NEXTAUTH_SECRET`
   - Vérifier les cookies du navigateur
   - Vérifier la configuration NextAuth

### Logs
```bash
# Logs Vercel
vercel logs

# Logs d'application
console.log() dans le code
# Voir dans les logs Vercel
```

## 📄 Licence

Usage personnel uniquement. Tous droits réservés.

## 📞 Support

Pour toute question ou problème:
1. Consulter la documentation
2. Vérifier les logs d'erreur
3. Contacter le développeur

---

**Développé avec ❤️ pour la prospection à Malte**