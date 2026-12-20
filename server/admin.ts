import express from 'express'
import { z } from 'zod'
import { requireAdmin } from './auth.js'
import type { AdminRepository } from './types.js'

const statusSchema = z.enum(['pending', 'approved', 'rejected'])
const organizerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  role: z.string().trim().max(120).nullable(),
  photoUrl: z.string().url().max(2000).nullable(),
})

export function createAdminRouter(repository: AdminRepository) {
  const router = express.Router()
  router.use(requireAdmin)

  router.get('/teams', async (request, response) => {
    const search = typeof request.query.search === 'string' ? request.query.search.slice(0, 100) : ''
    const rawStatus = typeof request.query.status === 'string' ? request.query.status : 'all'
    const status = rawStatus === 'all' || statusSchema.safeParse(rawStatus).success ? rawStatus as 'all' | 'pending' | 'approved' | 'rejected' : null
    if (!status) {
      response.status(400).json({ message: 'สถานะไม่ถูกต้อง' })
      return
    }
    try {
      response.json({ teams: await repository.listAdminTeams(search, status) })
    } catch (error) {
      console.error('[admin.teams.list]', error instanceof Error ? error.message : 'unknown error')
      response.status(503).json({ message: 'ไม่สามารถโหลดใบสมัครได้' })
    }
  })

  router.get('/teams/export', async (_request, response) => {
    try {
      response.status(200).type('text/csv').send('\ufeff' + await repository.exportTeamsCsv())
    } catch (error) {
      console.error('[admin.teams.export]', error instanceof Error ? error.message : 'unknown error')
      response.status(503).json({ message: 'ไม่สามารถ export รายชื่อได้' })
    }
  })

  router.get('/teams/:id', async (request, response) => {
    if (!/^\d+$/.test(request.params.id)) {
      response.status(400).json({ message: 'รหัสทีมไม่ถูกต้อง' })
      return
    }
    try {
      const team = await repository.getAdminTeam(request.params.id)
      if (!team) {
        response.status(404).json({ message: 'ไม่พบทีมนี้' })
        return
      }
      response.json({ team })
    } catch (error) {
      console.error('[admin.teams.detail]', error instanceof Error ? error.message : 'unknown error')
      response.status(503).json({ message: 'ไม่สามารถโหลดรายละเอียดทีมได้' })
    }
  })

  router.patch('/teams/:id', async (request, response) => {
    if (!/^\d+$/.test(request.params.id)) {
      response.status(400).json({ message: 'รหัสทีมไม่ถูกต้อง' })
      return
    }
    const parsed = z.object({ status: statusSchema }).safeParse(request.body)
    if (!parsed.success) {
      response.status(400).json({ message: 'สถานะไม่ถูกต้อง' })
      return
    }
    try {
      const team = await repository.updateTeamStatus(request.params.id, parsed.data.status)
      if (!team) {
        response.status(404).json({ message: 'ไม่พบทีมนี้' })
        return
      }
      response.json({ team })
    } catch (error) {
      console.error('[admin.teams.update]', error instanceof Error ? error.message : 'unknown error')
      response.status(503).json({ message: 'ไม่สามารถเปลี่ยนสถานะทีมได้' })
    }
  })

  router.get('/organizers', async (_request, response) => {
    try {
      response.json({ organizers: await repository.listOrganizers() })
    } catch (error) {
      console.error('[admin.organizers.list]', error instanceof Error ? error.message : 'unknown error')
      response.status(503).json({ message: 'ไม่สามารถโหลดรายชื่อผู้จัดทำได้' })
    }
  })

  router.patch('/organizers/:id', async (request, response) => {
    if (!/^[a-z0-9-]+$/.test(request.params.id)) {
      response.status(400).json({ message: 'รหัสผู้จัดทำไม่ถูกต้อง' })
      return
    }
    const parsed = organizerSchema.safeParse(request.body)
    if (!parsed.success) {
      response.status(400).json({ message: 'ข้อมูลผู้จัดทำไม่ถูกต้อง' })
      return
    }
    try {
      response.json({ organizer: await repository.updateOrganizer(request.params.id, parsed.data) })
    } catch (error) {
      if (error instanceof Error && error.message === 'ORGANIZER_NOT_FOUND') {
        response.status(404).json({ message: 'ไม่พบผู้จัดทำนี้' })
        return
      }
      console.error('[admin.organizers.update]', error instanceof Error ? error.message : 'unknown error')
      response.status(503).json({ message: 'ไม่สามารถบันทึกผู้จัดทำได้' })
    }
  })

  return router
}
