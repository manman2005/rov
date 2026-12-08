import cors from 'cors'
import express from 'express'
import { DuplicateTeamError, TeamCapacityError } from './db.js'
import type { TeamRepository } from './types.js'
import { validateTeamApplication } from './validation.js'

export function createApp(repository: TeamRepository) {
  const app = express()
  app.disable('x-powered-by')
  const allowedOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173'
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || origin === allowedOrigin) {
        callback(null, true)
        return
      }
      callback(null, false)
    },
  }))
  app.use(express.json({ limit: '32kb' }))

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' })
  })

  app.get('/api/teams', async (_request, response) => {
    try {
      const teams = await repository.listTeams()
      response.json({ teams })
    } catch (error) {
      console.error('[teams.list]', safeErrorMessage(error))
      response.status(503).json({ message: 'ยังไม่สามารถโหลดรายชื่อทีมได้' })
    }
  })

  app.post('/api/teams', async (request, response) => {
    const validation = validateTeamApplication(request.body)
    if (!validation.success) {
      response.status(400).json({ message: 'กรุณาตรวจสอบข้อมูลในฟอร์ม', errors: validation.errors })
      return
    }

    try {
      const application = await repository.createTeam(validation.data)
      response.status(201).json({ application })
    } catch (error) {
      console.error('[teams.create]', safeErrorMessage(error))
      if (error instanceof DuplicateTeamError) {
        response.status(409).json({ message: 'ชื่อทีมนี้สมัครไว้แล้ว กรุณาตรวจสอบที่หน้าทีมที่สมัคร' })
        return
      }
      if (error instanceof TeamCapacityError) {
        response.status(409).json({ message: 'รับสมัครครบ 32 ทีมแล้ว' })
        return
      }
      response.status(503).json({ message: 'ไม่สามารถบันทึกใบสมัครได้ในขณะนี้' })
    }
  })

  return app
}

function safeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'unknown error'
}
