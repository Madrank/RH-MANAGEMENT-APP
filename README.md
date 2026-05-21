# GestRH — App de Gestion RH

Application web full-stack de gestion des ressources humaines : congés, fiches de paie, entretiens annuels, onboarding gamifié avec badges et points.

## Stack

| Couche | Technologie |
|--------|-------------|
| **Frontend** | React 18 + Vite + Tailwind CSS + Apollo Client |
| **Backend** | Node.js + Express + Apollo Server (GraphQL) |
| **Base de données** | NeDB (fichier local, sans installation) |
| **Icônes** | Lucide React |

## Fonctionnalités

- **Dashboard** — Vue d'ensemble : stats employés, congés en attente, entretiens à venir, masse salariale, badges
- **Congés** — Demande de congés (payés, maladie, personnel), suivi du solde, validation/refus par manager
- **Fiches de paie** — Historique des rémunérations, brut/net/primes/déductions
- **Entretiens annuels** — Évaluations, objectifs, réalisations, axes d'amélioration
- **Onboarding gamifié** — Parcours d'intégration avec tâches, buddy, progression, points et badges
- **Profil** — Badges débloqués, soldes de congés, intégrations Slack et Google Calendar

## Structure

```
rh-management-app/
├── backend/
│   └── src/
│       ├── db/
│       │   ├── datastores.js     # Initialisation NeDB
│       │   └── helpers.js        # Utilitaires de transformation
│       ├── graphql/
│       │   ├── typeDefs.js       # Schéma GraphQL
│       │   └── resolvers.js      # Résolveurs (queries + mutations)
│       ├── seed.js               # Données de démonstration
│       └── server.js             # Point d'entrée Express + Apollo
├── frontend/
│   └── src/
│       ├── components/           # Sidebar, StatCard, BadgeItem, Layout
│       ├── graphql/              # Client Apollo, queries, mutations
│       └── pages/                # Dashboard, Congés, Paie, Entretiens, Onboarding, Profil
└── README.md
```

## Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/Madrank/RH-MANAGEMENT-APP.git
cd RH-MANAGEMENT-APP

# 2. Installer les dépendances
cd backend && npm install
cd ../frontend && npm install
cd ..

# 3. Initialiser les données de démonstration
cd backend && npm run seed
```

## Lancement

Démarre le backend (port 4000) :

```bash
cd backend
npm run dev
```

Dans un autre terminal, démarre le frontend (port 5173) :

```bash
cd frontend
npm run dev
```

Ouvre **http://localhost:5173** et clique sur un profil pour te connecter.

## API GraphQL

Le playground GraphQL est accessible sur **http://localhost:4000/graphql**.

### Queries principales

| Query | Description |
|-------|-------------|
| `me` | Utilisateur connecté |
| `myLeaves` | Mes congés |
| `pendingLeaves` | Congés en attente (manager) |
| `myPaySlips` | Mes fiches de paie |
| `myReviews` | Mes entretiens |
| `myOnboarding` | Mon onboarding |
| `dashboardStats` | Statistiques du dashboard |
| `badges` | Tous les badges disponibles |

### Mutations principales

| Mutation | Description |
|----------|-------------|
| `createLeave(input)` | Nouvelle demande de congé |
| `approveLeave(id)` | Approuver un congé |
| `rejectLeave(id)` | Refuser un congé |
| `completeOnboardingTask(taskTitle)` | Valider une tâche onboarding |
| `assignBuddy(employeeId, buddyId)` | Assigner un buddy |
| `updateProfile(input)` | Modifier son profil |
| `connectSlack(slackId)` | Connecter Slack |
| `connectGoogleCalendar` | Connecter Google Calendar |

## Données de démonstration

4 utilisateurs préconfigurés :

| Nom | Rôle | Email |
|-----|------|-------|
| Sophie Laurent | CTO (admin) | sophie.laurent@company.com |
| Lucas Moreau | Développeur Fullstack | lucas.moreau@company.com |
| Emma Petit | Designer UX | emma.petit@company.com |
| Thomas Bernard | DevOps Engineer | thomas.bernard@company.com |

## Authentification

L'app utilise un système simplifié : l'ID utilisateur est passé via l'en-tête HTTP `x-user-id`. La page de connexion liste les profils disponibles et stocke l'ID dans `localStorage`.

## Scripts

```bash
# Backend
npm run dev     # Démarrer le serveur
npm run seed    # Réinitialiser les données de demo

# Frontend
npm run dev     # Démarrer le serveur de dev
npm run build   # Builder pour la production
npm run preview # Prévisualiser le build
```

## Auteur

Jean Baptiste Madoire — [JBxDev@outlook.fr](mailto:JBxDev@outlook.fr)
