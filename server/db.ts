import { randomBytes } from 'node:crypto'
import { Pool } from 'pg'
import { normalizeTeamName } from './validation.js'
import type { TeamRepository, TeamSummary } from './types.js'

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

export function createPostgresRepository(connectionString: string): TeamRepository {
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

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505'
}
