import { users, leaves, paySlips, reviews, onboardings, badges } from '../db/datastores.js'
import { populateUser, pop } from '../db/helpers.js'

const withUser = async (fn) => {
  const result = await fn()
  if (Array.isArray(result)) return result.map(pop)
  return pop(result)
}

export const resolvers = {
  Query: {
    users: () => users.find({}).then(list => list.map(populateUser)),
    user: (_, { id }) => users.findOne({ _id: id }).then(populateUser),
    me: (_, __, { userId }) => {
      if (!userId) return null
      return users.findOne({ _id: userId }).then(populateUser)
    },
    employees: () => users.find({ role: { $ne: 'admin' } }).then(list => list.map(populateUser)),
    managers: () => users.find({ role: { $in: ['manager', 'admin'] } }).then(list => list.map(populateUser)),

    leaves: (_, { employeeId, status }) => {
      const filter = {}
      if (employeeId) filter.employee = employeeId
      if (status) filter.status = status
      if (!employeeId && !status) filter.status = { $ne: 'rejected' }
      return leaves.find(filter).then(list => list.map(pop))
    },
    leave: (_, { id }) => leaves.findOne({ _id: id }).then(pop),
    myLeaves: (_, __, { userId }) => {
      if (!userId) return []
      return leaves.find({ employee: userId }).then(list => list.sort((a, b) => new Date(b.createdAt || b._id) - new Date(a.createdAt || a._id)).map(pop))
    },
    pendingLeaves: () => leaves.find({ status: 'pending' }).then(list => list.map(pop)),

    paySlips: (_, { employeeId, year }) => {
      const filter = {}
      if (employeeId) filter.employee = employeeId
      if (year) filter.year = year
      return paySlips.find(filter).then(list => list.sort((a, b) => b.year - a.year || b.month - a.month).map(pop))
    },
    paySlip: (_, { id }) => paySlips.findOne({ _id: id }).then(pop),
    myPaySlips: (_, __, { userId }) => {
      if (!userId) return []
      return paySlips.find({ employee: userId }).then(list => list.sort((a, b) => b.year - a.year || b.month - a.month).map(pop))
    },

    reviews: (_, { employeeId, type }) => {
      const filter = {}
      if (employeeId) filter.employee = employeeId
      if (type) filter.type = type
      return reviews.find(filter).then(list => list.map(pop))
    },
    review: (_, { id }) => reviews.findOne({ _id: id }).then(pop),
    myReviews: (_, __, { userId }) => {
      if (!userId) return []
      return reviews.find({ employee: userId }).then(list => list.map(pop))
    },
    pendingReviews: (_, __, { userId }) => {
      if (!userId) return []
      return reviews.find({ reviewer: userId, status: { $ne: 'acknowledged' } }).then(list => list.map(pop))
    },

    onboarding: (_, { employeeId }) => onboardings.findOne({ employee: employeeId }).then(pop),
    myOnboarding: (_, __, { userId }) => {
      if (!userId) return null
      return onboardings.findOne({ employee: userId }).then(pop)
    },

    badges: () => badges.find({}).then(list => list.map(pop)),
    employeeBadges: (_, { employeeId }) => badges.find({ users: employeeId }).then(list => list.map(pop)),

    dashboardStats: async () => {
      const [totalEmployees, pendingLeavesCount, allReviews, activeOnboardings, allPaySlips] = await Promise.all([
        users.count({ role: { $ne: 'admin' } }),
        leaves.count({ status: 'pending' }),
        reviews.find({ status: 'draft' }),
        onboardings.count({ completed: false }),
        paySlips.find({ status: 'paid' }),
      ])
      return {
        totalEmployees,
        pendingLeaves: pendingLeavesCount,
        upcomingReviews: allReviews.length,
        activeOnboardings,
        monthlyPayroll: allPaySlips.reduce((sum, s) => sum + (s.netSalary || 0), 0),
        averageRating: 4.2,
      }
    },
  },

  User: {
    fullName: (parent) => `${parent.firstName} ${parent.lastName}`,
    manager: async (parent) => parent.manager ? users.findOne({ _id: parent.manager }).then(populateUser) : null,
    badges: async (parent) => {
      const ids = parent.badges || []
      return ids.length ? badges.find({ _id: { $in: ids } }).then(list => list.map(pop)) : []
    },
    leaveBalance: (parent) => parent.leaveBalance || { paid: 25, sick: 10, personal: 5 },
  },

  Leave: {
    employee: async (parent) => parent.employee ? users.findOne({ _id: parent.employee }).then(populateUser) : null,
    approvedBy: async (parent) => parent.approvedBy ? users.findOne({ _id: parent.approvedBy }).then(populateUser) : null,
  },

  PaySlip: {
    employee: async (parent) => parent.employee ? users.findOne({ _id: parent.employee }).then(populateUser) : null,
    deductions: (parent) => parent.deductions || {},
  },

  Review: {
    employee: async (parent) => parent.employee ? users.findOne({ _id: parent.employee }).then(populateUser) : null,
    reviewer: async (parent) => parent.reviewer ? users.findOne({ _id: parent.reviewer }).then(populateUser) : null,
  },

  Onboarding: {
    employee: async (parent) => parent.employee ? users.findOne({ _id: parent.employee }).then(populateUser) : null,
    buddy: async (parent) => parent.buddy ? users.findOne({ _id: parent.buddy }).then(populateUser) : null,
  },

  Mutation: {
    createLeave: async (_, { input }, { userId }) => {
      if (!userId) throw new Error('Non authentifié')
      const doc = await leaves.insert({ ...input, employee: userId, status: 'pending', createdAt: new Date().toISOString() })
      return pop(doc)
    },
    approveLeave: async (_, { id, comment }, { userId }) => {
      if (!userId) throw new Error('Non authentifié')
      const leave = await leaves.findOne({ _id: id })
      if (!leave) throw new Error('Congé introuvable')
      await leaves.update({ _id: id }, { $set: { status: 'approved', approvedBy: userId, comment } })
      const employee = await users.findOne({ _id: leave.employee })
      if (employee) {
        const days = Math.ceil((new Date(leave.endDate) - new Date(leave.startDate)) / (1000 * 60 * 60 * 24)) + 1
        const bal = { ...employee.leaveBalance }
        if (leave.type === 'paid') bal.paid = Math.max(0, bal.paid - days)
        if (leave.type === 'sick') bal.sick = Math.max(0, bal.sick - days)
        if (leave.type === 'personal') bal.personal = Math.max(0, bal.personal - days)
        await users.update({ _id: employee._id }, { $set: { leaveBalance: bal } })
      }
      return leaves.findOne({ _id: id }).then(pop)
    },
    rejectLeave: async (_, { id, comment }, { userId }) => {
      if (!userId) throw new Error('Non authentifié')
      await leaves.update({ _id: id }, { $set: { status: 'rejected', approvedBy: userId, comment } })
      return leaves.findOne({ _id: id }).then(pop)
    },

    createReview: async (_, { input }, { userId }) => {
      if (!userId) throw new Error('Non authentifié')
      const doc = await reviews.insert({
        employee: input.employeeId, reviewer: userId, type: input.type,
        period: input.period, rating: input.rating, goals: input.goals || [],
        achievements: input.achievements || [], improvements: input.improvements || [],
        overallComment: input.overallComment, status: 'draft',
        createdAt: new Date().toISOString(),
      })
      return pop(doc)
    },
    submitReview: async (_, { id }) => {
      await reviews.update({ _id: id }, { $set: { status: 'submitted', submittedAt: new Date().toISOString() } })
      return reviews.findOne({ _id: id }).then(pop)
    },
    acknowledgeReview: async (_, { id }) => {
      await reviews.update({ _id: id }, { $set: { status: 'acknowledged' } })
      return reviews.findOne({ _id: id }).then(pop)
    },

    completeOnboardingTask: async (_, { taskTitle }, { userId }) => {
      if (!userId) throw new Error('Non authentifié')
      const onboarding = await onboardings.findOne({ employee: userId })
      if (!onboarding) throw new Error('Aucun onboarding trouvé')

      const tasks = onboarding.tasks.map(t => {
        if (t.title === taskTitle && !t.completed) {
          return { ...t, completed: true, completedAt: new Date().toISOString() }
        }
        return t
      })
      const completed = tasks.filter(t => t.completed).length
      const progress = Math.round((completed / tasks.length) * 100)
      const update = { $set: { tasks, progress } }
      if (progress === 100) update.$set.completed = true

      await onboardings.update({ _id: onboarding._id }, update)
      await users.update({ _id: userId }, { $inc: { points: 10 } })
      return onboardings.findOne({ _id: onboarding._id }).then(pop)
    },
    assignBuddy: async (_, { employeeId, buddyId }) => {
      await onboardings.update({ employee: employeeId }, { $set: { buddy: buddyId } })
      return onboardings.findOne({ employee: employeeId }).then(pop)
    },

    updateProfile: async (_, { input }, { userId }) => {
      if (!userId) throw new Error('Non authentifié')
      await users.update({ _id: userId }, { $set: input })
      return users.findOne({ _id: userId }).then(populateUser)
    },
    connectSlack: async (_, { slackId }, { userId }) => {
      if (!userId) throw new Error('Non authentifié')
      await users.update({ _id: userId }, { $set: { slackId } })
      return users.findOne({ _id: userId }).then(populateUser)
    },
    connectGoogleCalendar: async (_, __, { userId }) => {
      if (!userId) throw new Error('Non authentifié')
      await users.update({ _id: userId }, { $set: { googleCalendarConnected: true } })
      return users.findOne({ _id: userId }).then(populateUser)
    },
  },
}
