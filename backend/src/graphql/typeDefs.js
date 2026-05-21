export const typeDefs = `#graphql
  type User {
    id: ID!
    firstName: String!
    lastName: String!
    fullName: String!
    email: String!
    position: String!
    department: String!
    avatar: String
    hireDate: String!
    role: String!
    manager: User
    leaveBalance: LeaveBalance!
    points: Int!
    badges: [Badge!]!
    slackId: String
    googleCalendarConnected: Boolean!
  }

  type LeaveBalance {
    paid: Int!
    sick: Int!
    personal: Int!
  }

  type Leave {
    id: ID!
    employee: User!
    type: String!
    startDate: String!
    endDate: String!
    reason: String
    status: String!
    approvedBy: User
    comment: String
    createdAt: String!
  }

  type PaySlip {
    id: ID!
    employee: User!
    month: Int!
    year: Int!
    grossSalary: Float!
    netSalary: Float!
    bonuses: Float!
    deductions: Deductions!
    status: String!
    paidAt: String
    createdAt: String!
  }

  type Deductions {
    taxes: Float
    socialSecurity: Float
    retirement: Float
    healthInsurance: Float
  }

  type Review {
    id: ID!
    employee: User!
    reviewer: User!
    type: String!
    period: String!
    rating: Int
    goals: [Goal!]!
    achievements: [String!]!
    improvements: [String!]!
    overallComment: String
    status: String!
    submittedAt: String
    createdAt: String!
  }

  type Goal {
    title: String!
    description: String!
    status: String!
  }

  type Onboarding {
    id: ID!
    employee: User!
    startDate: String!
    buddy: User
    tasks: [OnboardingTask!]!
    progress: Int!
    completed: Boolean!
  }

  type OnboardingTask {
    title: String!
    description: String!
    category: String!
    points: Int!
    completed: Boolean!
    completedAt: String
  }

  type Badge {
    id: ID!
    name: String!
    description: String!
    icon: String!
    category: String!
    points: Int!
    criteria: String!
  }

  type DashboardStats {
    totalEmployees: Int!
    pendingLeaves: Int!
    upcomingReviews: Int!
    activeOnboardings: Int!
    monthlyPayroll: Float!
    averageRating: Float!
  }

  type Query {
    users: [User!]!
    user(id: ID!): User
    me: User
    employees: [User!]!
    managers: [User!]!

    leaves(employeeId: ID, status: String): [Leave!]!
    leave(id: ID!): Leave
    myLeaves: [Leave!]!
    pendingLeaves: [Leave!]!

    paySlips(employeeId: ID, year: Int): [PaySlip!]!
    paySlip(id: ID!): PaySlip
    myPaySlips: [PaySlip!]!

    reviews(employeeId: ID, type: String): [Review!]!
    review(id: ID!): Review
    myReviews: [Review!]!
    pendingReviews: [Review!]!

    onboarding(employeeId: ID!): Onboarding
    myOnboarding: Onboarding

    badges: [Badge!]!
    employeeBadges(employeeId: ID!): [Badge!]!

    dashboardStats: DashboardStats!
  }

  type Mutation {
    createLeave(input: LeaveInput!): Leave!
    approveLeave(id: ID!, comment: String): Leave!
    rejectLeave(id: ID!, comment: String): Leave!

    createReview(input: ReviewInput!): Review!
    submitReview(id: ID!): Review!
    acknowledgeReview(id: ID!): Review!

    completeOnboardingTask(taskTitle: String!): Onboarding!
    assignBuddy(employeeId: ID!, buddyId: ID!): Onboarding!

    updateProfile(input: ProfileInput!): User!
    connectSlack(slackId: String!): User!
    connectGoogleCalendar: User!
  }

  input LeaveInput {
    type: String!
    startDate: String!
    endDate: String!
    reason: String
  }

  input ReviewInput {
    employeeId: ID!
    type: String!
    period: String!
    rating: Int
    goals: [GoalInput!]
    achievements: [String!]
    improvements: [String!]
    overallComment: String
  }

  input GoalInput {
    title: String!
    description: String!
    status: String
  }

  input ProfileInput {
    firstName: String
    lastName: String
    email: String
    position: String
    department: String
    avatar: String
  }
`
