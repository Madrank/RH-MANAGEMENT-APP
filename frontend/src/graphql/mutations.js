import { gql } from '@apollo/client'

export const CREATE_LEAVE = gql`
  mutation CreateLeave($input: LeaveInput!) {
    createLeave(input: $input) {
      id type startDate endDate reason status
    }
  }
`

export const APPROVE_LEAVE = gql`
  mutation ApproveLeave($id: ID!, $comment: String) {
    approveLeave(id: $id, comment: $comment) {
      id status
      approvedBy { id firstName lastName }
    }
  }
`

export const REJECT_LEAVE = gql`
  mutation RejectLeave($id: ID!, $comment: String) {
    rejectLeave(id: $id, comment: $comment) {
      id status
    }
  }
`

export const COMPLETE_TASK = gql`
  mutation CompleteTask($taskTitle: String!) {
    completeOnboardingTask(taskTitle: $taskTitle) {
      id progress completed
      tasks { title completed completedAt }
    }
  }
`

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($input: ProfileInput!) {
    updateProfile(input: $input) {
      id firstName lastName email position department
    }
  }
`

export const CONNECT_SLACK = gql`
  mutation ConnectSlack($slackId: String!) {
    connectSlack(slackId: $slackId) {
      id slackId
    }
  }
`

export const CONNECT_GCAL = gql`
  mutation ConnectGoogleCalendar {
    connectGoogleCalendar {
      id googleCalendarConnected
    }
  }
`
