import { users, leaves, paySlips, reviews, onboardings, badges } from './datastores.js'

const stores = { users, leaves, paySlips, reviews, onboardings, badges }

function ref(field) {
  return async (parent, args, ctx) => {
    const id = parent[field]
    if (!id) return null
    const [store] = field === 'approvedBy' ? [users] : field === 'buddy' ? [users]
      : field === 'manager' || field === 'employee' || field === 'reviewer' ? [users]
      : []
    return store ? await store.findOne({ _id: id }).catch(() => null) : null
  }
}

function refs(field, target) {
  return async (parent) => {
    const store = target === 'badges' ? badges : null
    if (!store) return []
    const ids = parent[field] || []
    if (ids.length === 0) return []
    return store.find({ _id: { $in: ids } })
  }
}

export function populateUser(user) {
  if (!user) return null
  return { ...user, id: user._id, fullName: `${user.firstName} ${user.lastName}` }
}

export function pop(obj, label = 'item') {
  if (!obj) return null
  return { ...obj, id: obj._id }
}

export { ref, refs }
