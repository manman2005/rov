import { randomBytes } from 'node:crypto'
import { Pool } from 'pg'
import { normalizeTeamName } from './validation.js'
import type { AdminRepository, TeamSummary } from './types.js'

export class DuplicateTeamError extends Error {
  constructor() {
    super('DUPLICATE_TEAM')
    this.name = 'DuplicateTeamError'
  }
}

export class TeamCapacityError extends Error {
  constructor() {
    super('TEAM_CAPACITY_REACHED')
    this.name = 'TeamCapacityError'
  }
}

function applicationCode(): string {
  return `CRRU27-${randomBytes(3).toString('hex').toUpperCase()}`
}

export function createPostgresRepository(connectionString: string): AdminRepository {
  const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 10000 })

  return {
    async createTeam(input) {
      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        await client.query('SELECT pg_advisory_xact_lock($1)', [20272027])
        const countResult = await client.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM teams')
        if (Number(countResult.rows[0].count) >= 32) {
          throw new TeamCapacityError()
        }
        const code = applicationCode()
        const teamResult = await client.query<{
          id: string
          created_at: string
        }>(
          `INSERT INTO teams (
            application_code,
            team_name,
            team_name_normalized,
            team_type,
            institution,
            education_level,
            coach_name,
            coach_email,
            coach_phone
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING id, created_at`,
          [
            code,
            input.teamName,
            normalizeTeamName(input.teamName),
            input.teamType,
            input.institution,
            input.educationLevel,
            input.coach.fullName,
            input.coach.email,
            input.coach.phone,
          ],
        )

        const teamId = teamResult.rows[0].id
        const members = [
          ...input.starters.map((member, index) => ({ type: 'starter', slot: index + 1, member })),
          { type: 'substitute', slot: 1, member: input.substitute },
        ]
        for (const entry of members) {
          await client.query(
            `INSERT INTO team_members (
              team_id, member_type, slot, full_name, student_id, email, phone
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
              teamId,
              entry.type,
              entry.slot,
              entry.member.fullName,
              entry.member.studentId,
              entry.member.email,
              entry.member.phone,
            ],
          )
        }

        await client.query('COMMIT')
        return {
          applicationCode: code,
          status: 'pending' as const,
          createdAt: new Date(teamResult.rows[0].created_at).toISOString(),
        }
      } catch (error) {
        await client.query('ROLLBACK')
        if (isUniqueViolation(error)) {
          throw new DuplicateTeamError()
        }
        if (error instanceof TeamCapacityError) {
          throw error
        }
        throw error
      } finally {
        client.release()
      }
    },

    async listAdminTeams(search, status) {
      const searchValue = `%${search.trim()}%`
      const result = await pool.query(
        `SELECT
          t.id::text AS id,
          t.application_code AS "applicationCode",
          t.team_name AS "teamName",
          t.team_type AS "teamType",
          t.institution,
          t.education_level AS "educationLevel",
          t.status,
          COUNT(tm.id)::int AS "memberCount",
          t.created_at AS "createdAt"
        FROM teams t
        LEFT JOIN team_members tm ON tm.team_id = t.id
        WHERE ($1 = '' OR t.team_name ILIKE $2 OR t.institution ILIKE $2 OR t.application_code ILIKE $2)
          AND ($3 = 'all' OR t.status = $3)
        GROUP BY t.id
        ORDER BY t.created_at DESC`,
        [search.trim(), searchValue, status],
      )
      return result.rows.map((team) => ({
        ...team,
        memberCount: Number(team.memberCount),
        createdAt: new Date(team.createdAt).toISOString(),
      }))
    },

    async getAdminTeam(id) {
      const teamResult = await pool.query(
        `SELECT
          id::text AS id,
          application_code AS "applicationCode",
          team_name AS "teamName",
          team_type AS "teamType",
          institution,
          education_level AS "educationLevel",
          status,
          6 AS "memberCount",
          created_at AS "createdAt",
          coach_name AS "coachName",
          coach_email AS "coachEmail",
          coach_phone AS "coachPhone"
        FROM teams
        WHERE id = $1`,
        [id],
      )
      if (teamResult.rows.length === 0) return null

      const membersResult = await pool.query(
        `SELECT
          member_type AS "memberType",
          slot,
          full_name AS "fullName",
          student_id AS "studentId",
          email,
          phone
        FROM team_members
        WHERE team_id = $1
        ORDER BY member_type, slot`,
        [id],
      )
      const team = teamResult.rows[0]
      return {
        id: team.id,
        applicationCode: team.applicationCode,
        teamName: team.teamName,
        teamType: team.teamType,
        institution: team.institution,
        educationLevel: team.educationLevel,
        status: team.status,
        memberCount: Number(team.memberCount),
        createdAt: new Date(team.createdAt).toISOString(),
        coach: {
          fullName: team.coachName,
          email: team.coachEmail,
          phone: team.coachPhone,
        },
        members: membersResult.rows,
      }
    },

    async updateTeamStatus(id, status) {
      const result = await pool.query(`UPDATE teams SET status = $1 WHERE id = $2 RETURNING id::text AS id`, [status, id])
      if (result.rows.length === 0) return null
      const teams = await this.listAdminTeams('', 'all')
      return teams.find((team) => team.id === id) ?? null
    },

    async exportTeamsCsv() {
      const result = await pool.query(
        `SELECT
          t.application_code AS "applicationCode",
          t.team_name AS "teamName",
          t.team_type AS "teamType",
          t.institution,
          t.education_level AS "educationLevel",
          t.status,
          tm.member_type AS "memberType",
          tm.slot,
          tm.full_name AS "fullName",
          tm.student_id AS "studentId",
          tm.email,
          tm.phone
        FROM teams t
        LEFT JOIN team_members tm ON tm.team_id = t.id
        ORDER BY t.created_at DESC, tm.member_type, tm.slot`,
      )
      const headers = ['applicationCode', 'teamName', 'teamType', 'institution', 'educationLevel', 'status', 'memberType', 'slot', 'fullName', 'studentId', 'email', 'phone']
      return [headers, ...result.rows.map((row) => headers.map((header) => row[header] ?? ''))].map((row) => row.map(csvCell).join(',')).join('\n')
    },

    async listOrganizers() {
      const result = await pool.query(
        `SELECT id, group_name AS "groupName", full_name AS "fullName", student_id AS "studentId", role, photo_url AS "photoUrl", sort_order AS "sortOrder"
        FROM organizers
        ORDER BY sort_order`,
      )
      return result.rows
    },

    async updateOrganizer(id, input) {
      const result = await pool.query(
        `UPDATE organizers
        SET full_name = $1, role = $2, photo_url = $3, updated_at = NOW()
        WHERE id = $4
        RETURNING id, group_name AS "groupName", full_name AS "fullName", student_id AS "studentId", role, photo_url AS "photoUrl", sort_order AS "sortOrder"`,
        [input.fullName, input.role, input.photoUrl, id],
      )
      if (result.rows.length === 0) throw new Error('ORGANIZER_NOT_FOUND')
      return result.rows[0]
    },

    async listTeams() {
      const result = await pool.query<TeamSummary>(
        `SELECT
          application_code AS "applicationCode",
          team_name AS "teamName",
          team_type AS "teamType",
          institution,
          education_level AS "educationLevel",
          status,
          created_at AS "createdAt"
        FROM teams
        ORDER BY created_at DESC`,
      )
      return result.rows.map((team) => ({
        ...team,
        createdAt: new Date(team.createdAt).toISOString(),
      }))
    },
  }
}

function csvCell(value: unknown): string {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505'
}
