import assert from 'node:assert/strict'
import express from 'express'
import test from 'node:test'
import { createAdminRouter } from './admin.js'
import type { AdminRepository } from './types.js'

function repository(): AdminRepository {
  return {
    async createTeam() {
      return { applicationCode: 'TEST', status: 'pending', createdAt: new Date().toISOString() }
    },
    async listTeams() {
      return []
    },
    async listAdminTeams() {
      return []
    },
    async getAdminTeam() {
      return null
    },
    async updateTeamStatus() {
      return null
    },
    async exportTeamsCsv() {
      return ''
    },
    async listOrganizers() {
      return []
    },
    async updateOrganizer() {
      throw new Error('not used')
    },
  }
}

test('admin API refuses requests without a bearer token', async () => {
  const app = express()
  app.use(express.json())
  app.use('/api/admin', createAdminRouter(repository()))
  const server = app.listen(0)
  const address = server.address()
  assert.notEqual(address, null)
  if (!address || typeof address === 'string') {
    server.close()
    return
  }

  const response = await fetch(`http://127.0.0.1:${address.port}/api/admin/teams`)
  assert.equal(response.status, 401)
  server.close()
})
