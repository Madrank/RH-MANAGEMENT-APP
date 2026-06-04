# GestRH — App de Gestion RH

Application web de gestion des ressources humaines : congés, fiches de paie, entretiens annuels, onboarding gamifié avec badges et points. Propulsée par Supabase.

## Stack

| Couche | Technologie |
|--------|-------------|
| **Frontend** | React 18 + Vite + Tailwind CSS |
| **Backend** | Supabase (PostgreSQL + Auth + RLS + Storage) |
| **Base de données** | PostgreSQL (via Supabase) |
| **Auth** | Supabase Auth (email/password, RLS) |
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
└── frontend/
    └── src/
        ├── components/       # Sidebar, StatCard, BadgeItem, Layout
        ├── hooks/            # Hooks Supabase (useSupabase)
        ├── lib/              # Client Supabase
        └── pages/            # Dashboard, Congés, Paie, Entretiens, Onboarding, Profil
```

## Schéma de la base de données

| Table | Description |
|-------|-------------|
| `profiles` | Employés (liée à `auth.users`) |
| `badges` | Badges disponibles |
| `user_badges` | Badges débloqués (many-to-many) |
| `leaves` | Demandes de congés |
| `leave_balances` | Soldes de congés (1:1 avec profiles) |
| `pay_slips` | Fiches de paie |
| `reviews` | Entretiens annuels |
| `onboardings` | Parcours d'intégration |

Row Level Security (RLS) activée : chaque employé ne voit que ses données, les admins voient tout.

## Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/Madrank/RH-MANAGEMENT-APP.git
cd RH-MANAGEMENT-APP
```

### 2. Configurer Supabase

1. Crée un projet sur [supabase.com](https://supabase.com)
2. Exécute le script SQL `gestrh-supabase-migration.sql` dans l'éditeur SQL
3. Crée les utilisateurs dans **Authentication > Users**
4. Copie les clés dans **Project Settings > API**

### 3. Configurer le frontend

```bash
cd frontend
cp .env.example .env
```

Remplis `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans le fichier `.env`.

### 4. Installer et lancer

```bash
npm install
npm run dev
```

Ouvre **http://localhost:5173** et connecte-toi avec un des comptes de démonstration.

## Comptes de démonstration

| Nom | Rôle | Email | Mot de passe |
|-----|------|-------|-------------|
| Sophie Laurent | CTO (admin) | sophie.laurent@company.com | password123 |
| Lucas Moreau | Développeur Fullstack | lucas.moreau@company.com | password123 |
| Emma Petit | Designer UX | emma.petit@company.com | password123 |
| Thomas Bernard | DevOps Engineer | thomas.bernard@company.com | password123 |

## Authentification

L'authentification est gérée par **Supabase Auth** (email + mot de passe). La page de connexion propose des boutons de connexion rapide pour les comptes de démo.

## Scripts

```bash
npm run dev       # Démarrer le serveur de dev
npm run build     # Builder pour la production
npm run preview   # Prévisualiser le build
```

## Auteur

Jean Baptiste Madoire — [JBxDev@outlook.fr](mailto:JBxDev@outlook.fr)
