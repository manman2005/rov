import type { NextFunction, Request, Response } from 'express'
import { vercelApp } from './vercel-app.js'

export function vercelHandler(request: Request, response: Response, next: NextFunction) {
  if (!request.url.startsWith('/api/')) {
    request.url = `/api${request.url.startsWith('/') ? request.url : `/${request.url}`}`
  }
  return vercelApp(request, response, next)
}
