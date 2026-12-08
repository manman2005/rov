export type MemberInput = {
  fullName: string
  studentId: string
  email: string
  phone: string
}

export type TeamApplicationInput = {
  teamName: string
  teamType: 'school' | 'independent'
  institution: string
  educationLevel: 'upper-secondary' | 'vocational'
  coach: MemberInput
  starters: MemberInput[]
  substitute: MemberInput
}

export type TeamSummary = {
  applicationCode: string
  teamName: string
  institution: string
  teamType: 'school' | 'independent'
  educationLevel: 'upper-secondary' | 'vocational'
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
}

export type TeamRepository = {
  createTeam(input: TeamApplicationInput): Promise<{
    applicationCode: string
    status: 'pending'
    createdAt: string
  }>
  listTeams(): Promise<TeamSummary[]>
}
