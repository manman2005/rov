import { z } from 'zod'
import type { TeamApplicationInput } from './types.js'

const name = z.string().trim().min(2, 'กรุณากรอกอย่างน้อย 2 ตัวอักษร').max(120, 'ข้อมูลยาวเกินไป')
const phone = z
  .string()
  .trim()
  .regex(/^[0-9+\-\s()]{8,20}$/, 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง')
const email = z.string().trim().email('กรุณากรอกอีเมลให้ถูกต้อง').max(160, 'อีเมลยาวเกินไป')

export const memberSchema = z.object({
  fullName: name,
  studentId: z.string().trim().min(3, 'กรุณากรอกรหัสนักศึกษา').max(30, 'รหัสนักศึกษายาวเกินไป'),
  email,
  phone,
})

export const teamApplicationSchema = z.object({
  teamName: name,
  teamType: z.enum(['school', 'independent'], { message: 'กรุณาเลือกประเภททีม' }),
  institution: name,
  educationLevel: z.enum(['upper-secondary', 'vocational'], { message: 'กรุณาเลือกระดับการศึกษา' }),
  coach: memberSchema,
  starters: z.array(memberSchema).length(5, 'ต้องมีผู้เล่นตัวจริง 5 คน'),
  substitute: memberSchema,
})

export function normalizeTeamName(value: string): string {
  return value.trim().toLocaleLowerCase('th-TH').replace(/\s+/g, ' ')
}

export function validateTeamApplication(value: unknown): {
  success: true
  data: TeamApplicationInput
} | {
  success: false
  errors: Record<string, string>
} {
  const result = teamApplicationSchema.safeParse(value)
  if (result.success) {
    return { success: true, data: result.data }
  }

  const errors: Record<string, string> = {}
  for (const issue of result.error.issues) {
    const path = issue.path.join('.') || 'form'
    if (!errors[path]) {
      errors[path] = issue.message
    }
  }
  return { success: false, errors }
}
