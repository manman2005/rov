import assert from 'node:assert/strict'
import test from 'node:test'
import { createApp } from './app.js'
import type { TeamApplicationInput, TeamRepository } from './types.js'

const member = (index: number) => ({
  fullName: `ผู้เล่น ${index}`,
  studentId: `STU-${index}`,
  email: `player${index}@example.com`,
  phone: '0812345678',
})

const application: TeamApplicationInput = {
  teamName: 'CRRU Phoenix',
  teamType: 'school',
  institution: 'โรงเรียนสาธิตเชียงราย',
  educationLevel: 'upper-secondary',
  coach: member(0),
  starters: [1, 2, 3, 4, 5].map(member),
  substitute: member(6),
}

function createRepository(): TeamRepository {
  return {
    async createTeam(input) {
      assert.equal(input.teamName, "x' OR '1'='1")
      return {
        applicationCode: 'CRRU27-ABC123',
        status: 'pending',
        createdAt: '2026-12-08T00:00:00.000Z',
      }
    },
    async listTeams() {
      return []
    },
  }
}

test('POST /api/teams returns 400 for incomplete roster', async () => {
  const app = createApp(createRepository())
  const server = app.listen(0)
  const address = server.address()
  assert.notEqual(address, null)
  if (!address || typeof address === 'string') {
    server.close()
    return
  }

  const result = await fetch(`http://127.0.0.1:${address.port}/api/teams`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...application, starters: application.starters.slice(0, 4) }),
  })
  assert.equal(result.status, 400)
  server.close()
})

test('POST /api/teams keeps an SQL-looking value as data', async () => {
  const app = createApp(createRepository())
  const server = app.listen(0)
  const address = server.address()
  assert.notEqual(address, null)
  if (!address || typeof address === 'string') {
    server.close()
    return
  }

  const result = await fetch(`http://127.0.0.1:${address.port}/api/teams`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...application, teamName: "x' OR '1'='1" }),
  })
  assert.equal(result.status, 201)
  server.close()
})
