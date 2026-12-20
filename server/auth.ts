import { createClient } from '@supabase/supabase-js'
import type { NextFunction, Request, RequestHandler, Response } from 'express'

let authClient: ReturnType<typeof createClient> | null = null

function getAuthClient() {
  const url = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceRoleKey) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for admin API')
  }
  authClient ??= createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  return authClient
}

function allowedAdminEmails(): Set<string> {
  return new Set((process.env.ADMIN_EMAILS ?? '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean))
}

export const requireAdmin: RequestHandler = async (request: Request, response: Response, next: NextFunction) => {
  const authorization = request.header('authorization')
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : ''
  if (!token) {
    response.status(401).json({ message: 'กรุณาเข้าสู่ระบบผู้จัด' })
    return
  }

  try {
    const { data, error } = await getAuthClient().auth.getUser(token)
    if (error || !data.user?.email) {
      response.status(401).json({ message: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่' })
      return
    }
    if (!allowedAdminEmails().has(data.user.email.toLowerCase())) {
      response.status(403).json({ message: 'อีเมลนี้ไม่มีสิทธิ์ผู้จัดการแข่งขัน' })
      return
    }
    next()
  } catch (error) {
    console.error('[admin.auth]', error instanceof Error ? error.message : 'unknown error')
    response.status(503).json({ message: 'ระบบยืนยันตัวตนยังไม่พร้อม' })
  }
}
