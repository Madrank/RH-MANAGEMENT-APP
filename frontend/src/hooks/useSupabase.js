import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

// ── Auth ──────────────────────────────────────────────────
export function useAuth() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
    })

    return () => subscription?.unsubscribe()
  }, [])

  async function fetchProfile(id) {
    const { data } = await supabase.from('profiles').select('*').eq('id', id).single()
    setProfile(data)
  }

  const login = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }, [])

  return { user, profile, loading, login, logout }
}

// ── Dashboard ─────────────────────────────────────────────
export function useDashboard() {
  const [data, setData] = useState({ stats: null, pendingLeaves: [], loading: true })

  useEffect(() => {
    load()
    const sub = supabase.channel('dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leaves' }, load)
      .subscribe()
    return () => sub.unsubscribe()
  }, [])

  async function load() {
    const { data: leaves } = await supabase.from('leaves').select('id, type, start_date, end_date, status, employee_id, profiles!leaves_employee_id_fkey(first_name, last_name, position)').eq('status', 'pending')
    const { count: totalEmployees } = await supabase.from('profiles').select('*', { count: 'exact', head: true })
    const { count: pendingLeaves } = await supabase.from('leaves').select('*', { count: 'exact', head: true }).eq('status', 'pending')
    const { count: activeOnboardings } = await supabase.from('onboardings').select('*', { count: 'exact', head: true }).eq('completed', false)
    const { data: reviews } = await supabase.from('reviews').select('rating').eq('status', 'submitted')
    const { data: payslips } = await supabase.from('pay_slips').select('net_salary')

    const avgRating = reviews?.length ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length) : 0
    const monthlyPayroll = payslips?.reduce((a, p) => a + Number(p.net_salary), 0) || 0

    setData({
      stats: { totalEmployees, pendingLeaves, upcomingReviews: reviews?.length || 0, activeOnboardings, monthlyPayroll, averageRating: avgRating },
      pendingLeaves: (leaves || []).map(l => ({
        id: l.id, type: l.type, startDate: l.start_date, endDate: l.end_date, status: l.status,
        employee: l.profiles ? { fullName: `${l.profiles.first_name} ${l.profiles.last_name}`, position: l.profiles.position } : {}
      })),
      loading: false
    })
  }

  return data
}

// ── Profile / Me ──────────────────────────────────────────
export function useMe(userId) {
  const [data, setData] = useState({ me: null, badges: [], onboarding: null, loading: true })

  useEffect(() => {
    if (!userId) return
    load()
  }, [userId])

  async function load() {
    const { data: profile } = await supabase.from('profiles').select('*, manager:profiles!profiles_manager_id_fkey(first_name, last_name)').eq('id', userId).single()
    if (!profile) return

    const { data: leaveBal } = await supabase.from('leave_balances').select('paid, sick, personal').eq('employee_id', userId).single()
    const { data: userBadges } = await supabase.from('user_badges').select('badge_id').eq('user_id', userId)
    const badgeIds = userBadges?.map(b => b.badge_id) || []
    const { data: allBadges } = await supabase.from('badges').select('*')
    const { data: onboarding } = await supabase.from('onboardings').select('id, progress, completed').eq('employee_id', userId).maybeSingle()

    setData({
      me: {
        id: profile.id, firstName: profile.first_name, lastName: profile.last_name,
        fullName: `${profile.first_name} ${profile.last_name}`,
        email: profile.email, position: profile.position, department: profile.department,
        avatar: profile.avatar, role: profile.role, hireDate: profile.hire_date,
        points: profile.points, slackId: profile.slack_id,
        googleCalendarConnected: profile.google_cal,
        manager: profile.manager ? { id: profile.manager_id, firstName: profile.manager.first_name, lastName: profile.manager.last_name } : null,
        leaveBalance: leaveBal || { paid: 0, sick: 0, personal: 0 }
      },
      badges: allBadges?.filter(b => badgeIds.includes(b.id)) || [],
      onboarding,
      loading: false
    })
  }

  return data
}

// ── Leaves ────────────────────────────────────────────────
export function useMyLeaves(userId) {
  const [data, setData] = useState([])

  useEffect(() => {
    if (!userId) return
    load()
  }, [userId])

  async function load() {
    const { data: leaves } = await supabase.from('leaves').select('*').eq('employee_id', userId).order('created_at', { ascending: false })
    setData((leaves || []).map(l => ({
      id: l.id, type: l.type, startDate: l.start_date, endDate: l.end_date,
      reason: l.reason, status: l.status, createdAt: l.created_at,
      approvedBy: l.approved_by ? { id: l.approved_by } : null
    })))
  }

  return data
}

export function usePendingLeaves(userId) {
  const [data, setData] = useState([])

  useEffect(() => {
    if (!userId) return
    load()
  }, [userId])

  async function load() {
    const { data: leaves } = await supabase
      .from('leaves')
      .select('*, profiles!leaves_employee_id_fkey(first_name, last_name, position, department)')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    setData((leaves || []).map(l => ({
      id: l.id, type: l.type, startDate: l.start_date, endDate: l.end_date,
      reason: l.reason, status: l.status,
      employee: {
        id: l.employee_id,
        fullName: `${l.profiles?.first_name || ''} ${l.profiles?.last_name || ''}`,
        position: l.profiles?.position, department: l.profiles?.department
      }
    })))
  }

  return data
}

export async function createLeave(userId, leave) {
  const { error } = await supabase.from('leaves').insert({
    employee_id: userId, type: leave.type,
    start_date: leave.startDate, end_date: leave.endDate,
    reason: leave.reason || null
  })
  if (error) throw error
}

export async function approveLeave(leaveId, userId) {
  const { error } = await supabase.from('leaves').update({ status: 'approved', approved_by: userId }).eq('id', leaveId)
  if (error) throw error
}

export async function rejectLeave(leaveId) {
  const { error } = await supabase.from('leaves').update({ status: 'rejected' }).eq('id', leaveId)
  if (error) throw error
}

// ── Pay Slips ─────────────────────────────────────────────
export function useMyPaySlips(userId) {
  const [data, setData] = useState([])

  useEffect(() => {
    if (!userId) return
    load()
  }, [userId])

  async function load() {
    const { data: slips } = await supabase.from('pay_slips').select('*').eq('employee_id', userId).order('year', { ascending: false }).order('month', { ascending: false })
    setData((slips || []).map(s => ({
      id: s.id, month: s.month, year: s.year,
      grossSalary: s.gross_salary, netSalary: s.net_salary,
      bonuses: s.bonuses, status: s.status, paidAt: s.paid_at,
      deductions: s.deductions
    })))
  }

  return data
}

// ── Reviews ───────────────────────────────────────────────
export function useMyReviews(userId) {
  const [data, setData] = useState([])

  useEffect(() => {
    if (!userId) return
    load()
  }, [userId])

  async function load() {
    const { data: reviews } = await supabase
      .from('reviews')
      .select('*, reviewer:profiles!reviews_reviewer_id_fkey(first_name, last_name)')
      .eq('employee_id', userId)
      .order('created_at', { ascending: false })

    setData((reviews || []).map(r => ({
      id: r.id, type: r.type, period: r.period, rating: r.rating,
      goals: r.goals || [], achievements: r.achievements || [],
      improvements: r.improvements || [], overallComment: r.overall_comment,
      status: r.status, submittedAt: r.submitted_at, createdAt: r.created_at,
      reviewer: r.reviewer ? { id: r.reviewer_id, firstName: r.reviewer.first_name, lastName: r.reviewer.last_name } : null
    })))
  }

  return data
}

// ── Onboarding ────────────────────────────────────────────
export function useMyOnboarding(userId) {
  const [data, setData] = useState(null)

  useEffect(() => {
    if (!userId) return
    load()
  }, [userId])

  async function load() {
    const { data: ob } = await supabase
      .from('onboardings')
      .select('*, buddy:profiles!onboardings_buddy_id_fkey(first_name, last_name)')
      .eq('employee_id', userId)
      .maybeSingle()

    if (!ob) { setData(null); return }

    setData({
      id: ob.id, startDate: ob.start_date, progress: ob.progress,
      completed: ob.completed,
      buddy: ob.buddy ? { id: ob.buddy_id, firstName: ob.buddy.first_name, lastName: ob.buddy.last_name } : null,
      tasks: (ob.tasks || []).map(t => ({
        title: t.title, description: t.description, category: t.category,
        points: t.points, completed: t.completed, completedAt: t.completedAt
      }))
    })
  }

  return data
}

export async function completeTask(userId, taskTitle) {
  const { data: ob } = await supabase.from('onboardings').select('tasks, progress').eq('employee_id', userId).single()
  if (!ob) return

  const tasks = ob.tasks.map(t =>
    t.title === taskTitle ? { ...t, completed: true, completedAt: new Date().toISOString() } : t
  )
  const completedCount = tasks.filter(t => t.completed).length
  const progress = Math.round((completedCount / tasks.length) * 100)

  const { error } = await supabase.from('onboardings').update({ tasks, progress }).eq('employee_id', userId)
  if (error) throw error
}

// ── Badges ────────────────────────────────────────────────
export function useAllBadges() {
  const [data, setData] = useState([])

  useEffect(() => {
    supabase.from('badges').select('*').then(({ data: badges }) => setData(badges || []))
  }, [])

  return data
}

// ── Employees (for admin) ─────────────────────────────────
export function useEmployees() {
  const [data, setData] = useState([])

  useEffect(() => {
    load()
  }, [])

  async function load() {
    const { data: employees } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, email, position, department, avatar, points, role, leave_balances(paid, sick, personal)')
      .order('first_name')

    setData((employees || []).map(e => ({
      id: e.id, firstName: e.first_name, lastName: e.last_name,
      fullName: `${e.first_name} ${e.last_name}`,
      email: e.email, position: e.position, department: e.department,
      avatar: e.avatar, points: e.points, role: e.role,
      leaveBalance: (e.leave_balances && e.leave_balances[0]) || { paid: 0, sick: 0, personal: 0 }
    })))
  }

  return data
}
