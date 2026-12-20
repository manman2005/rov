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

export type Organizer = {
  id: string
  groupName: string
  fullName: string
  studentId: string
  role: string | null
  photoUrl: string | null
  sortOrder: number
}

export type AdminTeamSummary = {
  id: string
  applicationCode: string
  teamName: string
  teamType: 'school' | 'independent'
  institution: string
  educationLevel: 'upper-secondary' | 'vocational'
  status: 'pending' | 'approved' | 'rejected'
  memberCount: number
  createdAt: string
}

export type AdminTeamDetail = AdminTeamSummary & {
  coach: {
    fullName: string
    email: string
    phone: string
  }
  members: Array<{
    memberType: 'starter' | 'substitute'
    slot: number
    fullName: string
    studentId: string
    email: string
    phone: string
  }>
}

export type OrganizerRepository = {
  listOrganizers(): Promise<Organizer[]>
  updateOrganizer(id: string, input: { fullName: string; role: string | null; photoUrl: string | null }): Promise<Organizer>
}

export type AdminRepository = TeamRepository & OrganizerRepository & {
  listAdminTeams(search: string, status: 'all' | 'pending' | 'approved' | 'rejected'): Promise<AdminTeamSummary[]>
  getAdminTeam(id: string): Promise<AdminTeamDetail | null>
  updateTeamStatus(id: string, status: 'pending' | 'approved' | 'rejected'): Promise<AdminTeamSummary | null>
  exportTeamsCsv(): Promise<string>
}

export type TeamRepository = {
  createTeam(input: TeamApplicationInput): Promise<{
    applicationCode: string
    status: 'pending'
    createdAt: string
  }>
  listTeams(): Promise<TeamSummary[]>
}
