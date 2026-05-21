import { gql } from '@apollo/client'

export const GET_DASHBOARD = gql`
  query GetDashboard {
    dashboardStats {
      totalEmployees
      pendingLeaves
      upcomingReviews
      activeOnboardings
      monthlyPayroll
      averageRating
    }
    pendingLeaves {
      id
      type
      startDate
      endDate
      status
      employee { id firstName lastName fullName position }
    }
  }
`

export const GET_MY_LEAVES = gql`
  query GetMyLeaves {
    myLeaves {
      id type startDate endDate reason status
      approvedBy { id firstName lastName }
      createdAt
    }
  }
`

export const GET_PENDING_LEAVES = gql`
  query GetPendingLeaves {
    pendingLeaves {
      id type startDate endDate reason status
      employee { id firstName lastName fullName position department }
    }
  }
`

export const GET_MY_PAYSLIPS = gql`
  query GetMyPaySlips {
    myPaySlips {
      id month year grossSalary netSalary bonuses
      deductions { taxes socialSecurity retirement healthInsurance }
      status paidAt
    }
  }
`

export const GET_MY_REVIEWS = gql`
  query GetMyReviews {
    myReviews {
      id type period rating
      goals { title description status }
      achievements improvements overallComment status
      reviewer { id firstName lastName }
      submittedAt createdAt
    }
  }
`

export const GET_MY_ONBOARDING = gql`
  query GetMyOnboarding {
    myOnboarding {
      id startDate progress completed
      buddy { id firstName lastName }
      tasks { title description category points completed completedAt }
    }
  }
`

export const GET_EMPLOYEES = gql`
  query GetEmployees {
    employees {
      id firstName lastName fullName email position department avatar
      leaveBalance { paid sick personal }
      points role
    }
  }
`

export const GET_ME = gql`
  query GetMe {
    me {
      id firstName lastName fullName email position department avatar role
      hireDate
      leaveBalance { paid sick personal }
      points
      manager { id firstName lastName }
      slackId googleCalendarConnected
    }
    badges { id name description icon category points }
    myOnboarding { id progress completed }
  }
`

export const GET_USERS_FOR_REVIEW = gql`
  query GetUsers {
    employees {
      id firstName lastName fullName position
    }
  }
`
