import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { users, leaves, paySlips, reviews, onboardings, badges } from './db/datastores.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, '..', 'data')
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

const clear = async (store) => { await store.remove({}, { multi: true }) }

await Promise.all([clear(users), clear(leaves), clear(paySlips), clear(reviews), clear(onboardings), clear(badges)])

const now = new Date()
const thisMonth = now.getMonth() + 1
const thisYear = now.getFullYear()

const _manager = await users.insert({
  firstName: 'Sophie', lastName: 'Laurent', email: 'sophie.laurent@company.com',
  position: 'CTO', department: 'Direction', role: 'admin',
  hireDate: new Date('2020-01-15').toISOString(),
  leaveBalance: { paid: 25, sick: 10, personal: 5 }, points: 500,
  badges: [], slackId: null, googleCalendarConnected: true,
})

const _emp1 = await users.insert({
  firstName: 'Lucas', lastName: 'Moreau', email: 'lucas.moreau@company.com',
  position: 'Développeur Fullstack', department: 'Technique', role: 'employee',
  manager: _manager._id, hireDate: new Date('2023-03-01').toISOString(),
  leaveBalance: { paid: 18, sick: 10, personal: 4 }, points: 150,
  badges: [], slackId: null, googleCalendarConnected: false,
})

const _emp2 = await users.insert({
  firstName: 'Emma', lastName: 'Petit', email: 'emma.petit@company.com',
  position: 'Designer UX', department: 'Design', role: 'employee',
  manager: _manager._id, hireDate: new Date('2022-06-15').toISOString(),
  leaveBalance: { paid: 12, sick: 8, personal: 3 }, points: 100,
  badges: [], slackId: null, googleCalendarConnected: false,
})

const _emp3 = await users.insert({
  firstName: 'Thomas', lastName: 'Bernard', email: 'thomas.bernard@company.com',
  position: 'DevOps Engineer', department: 'Technique', role: 'employee',
  manager: _manager._id, hireDate: new Date('2024-01-10').toISOString(),
  leaveBalance: { paid: 25, sick: 10, personal: 5 }, points: 0,
  badges: [], slackId: null, googleCalendarConnected: false,
})

const _badges = await badges.insert([
  { name: 'Premier pas', description: 'Onboarding complété avec succès', icon: 'award', category: 'onboarding', points: 50, criteria: 'Terminer toutes les tâches onboarding', users: [] },
  { name: 'Étoile montante', description: '3 mois sans retard', icon: 'star', category: 'performance', points: 100, criteria: '3 mois ponctualité parfaite', users: [] },
  { name: "Esprit d'équipe", description: 'A aidé 5 collègues', icon: 'users', category: 'social', points: 75, criteria: 'Aider 5 collègues', users: [] },
  { name: 'Anniversaire', description: "1 an dans l'entreprise", icon: 'cake', category: 'milestone', points: 150, criteria: "1 an d'ancienneté", users: [] },
  { name: 'Pro certif', description: 'Certification obtenue', icon: 'certificate', category: 'milestone', points: 200, criteria: 'Obtenir une certification', users: [] },
])

const badgeIds = _badges.map(b => b._id)
await users.update({ _id: _emp1._id }, { $set: { badges: [badgeIds[3]], points: 150 } })
await users.update({ _id: _emp2._id }, { $set: { badges: [badgeIds[1]], points: 100 } })

await leaves.insert([
  { employee: _emp1._id, type: 'paid', startDate: '2024-12-23', endDate: '2025-01-03', reason: 'Vacances de Noël', status: 'approved', approvedBy: _manager._id, createdAt: new Date('2024-11-01').toISOString() },
  { employee: _emp2._id, type: 'paid', startDate: new Date(now.getFullYear(), now.getMonth(), 15).toISOString().slice(0, 10), endDate: new Date(now.getFullYear(), now.getMonth(), 18).toISOString().slice(0, 10), reason: 'Week-end prolongé', status: 'pending', createdAt: new Date().toISOString() },
  { employee: _emp3._id, type: 'sick', startDate: new Date(now.getFullYear(), now.getMonth(), 5).toISOString().slice(0, 10), endDate: new Date(now.getFullYear(), now.getMonth(), 6).toISOString().slice(0, 10), reason: 'Maladie', status: 'approved', approvedBy: _manager._id, createdAt: new Date().toISOString() },
  { employee: _emp3._id, type: 'personal', startDate: new Date(now.getFullYear(), now.getMonth() + 1, 10).toISOString().slice(0, 10), endDate: new Date(now.getFullYear(), now.getMonth() + 1, 10).toISOString().slice(0, 10), reason: 'Rendez-vous personnel', status: 'pending', createdAt: new Date().toISOString() },
  { employee: _emp1._id, type: 'paid', startDate: new Date(now.getFullYear(), now.getMonth() + 2, 1).toISOString().slice(0, 10), endDate: new Date(now.getFullYear(), now.getMonth() + 2, 5).toISOString().slice(0, 10), reason: 'Vacances printemps', status: 'pending', createdAt: new Date().toISOString() },
])

const prevMonth = thisMonth === 1 ? 12 : thisMonth - 1
const prevYear = thisMonth === 1 ? thisYear - 1 : thisYear

await paySlips.insert([
  { employee: _emp1._id, month: thisMonth, year: thisYear, grossSalary: 45000, netSalary: 34800, bonuses: 500, deductions: { taxes: 3750, socialSecurity: 3825, retirement: 2250, healthInsurance: 675 }, status: 'paid', paidAt: new Date(now.getFullYear(), now.getMonth(), 28).toISOString() },
  { employee: _emp2._id, month: thisMonth, year: thisYear, grossSalary: 42000, netSalary: 32400, bonuses: 300, deductions: { taxes: 3500, socialSecurity: 3570, retirement: 2100, healthInsurance: 630 }, status: 'paid', paidAt: new Date(now.getFullYear(), now.getMonth(), 28).toISOString() },
  { employee: _emp3._id, month: thisMonth, year: thisYear, grossSalary: 48000, netSalary: 37000, bonuses: 600, deductions: { taxes: 4000, socialSecurity: 4080, retirement: 2400, healthInsurance: 720 }, status: 'paid', paidAt: new Date(now.getFullYear(), now.getMonth(), 28).toISOString() },
  { employee: _emp1._id, month: prevMonth, year: prevYear, grossSalary: 45000, netSalary: 34800, bonuses: 0, deductions: { taxes: 3750, socialSecurity: 3825, retirement: 2250, healthInsurance: 675 }, status: 'paid', paidAt: new Date(now.getFullYear(), now.getMonth() - 1, 28).toISOString() },
  { employee: _emp2._id, month: prevMonth, year: prevYear, grossSalary: 42000, netSalary: 32400, bonuses: 0, deductions: { taxes: 3500, socialSecurity: 3570, retirement: 2100, healthInsurance: 630 }, status: 'paid', paidAt: new Date(now.getFullYear(), now.getMonth() - 1, 28).toISOString() },
  { employee: _emp3._id, month: prevMonth, year: prevYear, grossSalary: 48000, netSalary: 37000, bonuses: 0, deductions: { taxes: 4000, socialSecurity: 4080, retirement: 2400, healthInsurance: 720 }, status: 'paid', paidAt: new Date(now.getFullYear(), now.getMonth() - 1, 28).toISOString() },
])

await reviews.insert([
  {
    employee: _emp1._id, reviewer: _manager._id, type: 'annual', period: '2024', rating: 4,
    goals: [{ title: 'Améliorer perf backend', description: 'Optimiser les requêtes API', status: 'in_progress' }, { title: 'Documentation', description: 'Documenter les nouveaux endpoints', status: 'completed' }],
    achievements: ['Migration GraphQL réussie', 'Mise en place CI/CD'], improvements: ['Tests unitaires'],
    overallComment: 'Très bonne année, continuez comme ça.', status: 'submitted', submittedAt: new Date().toISOString(), createdAt: new Date().toISOString(),
  },
  {
    employee: _emp2._id, reviewer: _manager._id, type: 'annual', period: '2024', rating: 5,
    goals: [{ title: 'Design system', description: 'Créer une librairie de composants', status: 'completed' }, { title: 'Accessibilité', description: 'RGAA compliance', status: 'in_progress' }],
    achievements: ['Nouveau design system livré', 'Formation accessibilité'], improvements: ['Tests utilisateurs'],
    overallComment: 'Excellente progression !', status: 'draft', createdAt: new Date().toISOString(),
  },
])

await onboardings.insert({
  employee: _emp3._id, startDate: new Date('2024-01-10').toISOString(), buddy: _emp1._id,
  tasks: [
    { title: 'Configurer environnement de travail', description: 'Installer IDE, outils, accès VPN', category: 'it', points: 10, completed: true, completedAt: new Date('2024-01-11').toISOString() },
    { title: "Rencontrer l'équipe", description: 'Sessions 1:1 avec chaque membre', category: 'team', points: 15, completed: true, completedAt: new Date('2024-01-15').toISOString() },
    { title: 'Lire la doc technique', description: 'Architecture et conventions du code', category: 'admin', points: 10, completed: true, completedAt: new Date('2024-01-18').toISOString() },
    { title: 'Première PR', description: 'Soumettre et merger une première pull request', category: 'it', points: 20, completed: true, completedAt: new Date('2024-01-25').toISOString() },
    { title: 'Formation sécurité', description: 'Compléter le module de sensibilisation', category: 'hr', points: 10, completed: false },
    { title: 'Présentation équipe', description: "Présenter son parcours à l'équipe", category: 'team', points: 15, completed: false },
  ],
  progress: 67, completed: false,
})

console.log('✅ Données de seed créées avec succès !')
console.log(`   - Utilisateurs: ${await users.count({})}`)
console.log(`   - Congés: ${await leaves.count({})}`)
console.log(`   - Fiches de paie: ${await paySlips.count({})}`)
console.log(`   - Entretiens: ${await reviews.count({})}`)
console.log(`   - Onboardings: ${await onboardings.count({})}`)
console.log(`   - Badges: ${await badges.count({})}`)
