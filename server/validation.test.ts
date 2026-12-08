import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeTeamName, validateTeamApplication } from './validation.js'

const member = (index: number) => ({
  fullName: `ผู้เล่น ${index}`,
  studentId: `STU-${index}`,
  email: `player${index}@example.com`,
  phone: '0812345678',
})

const validApplication = () => ({
  teamName: 'CRRU Phoenix',
  teamType: 'school' as const,
  institution: 'โรงเรียนสาธิตเชียงราย',
  educationLevel: 'upper-secondary' as const,
  coach: member(0),
  starters: [1, 2, 3, 4, 5].map(member),
  substitute: member(6),
})

test('accepts exactly five starters and one substitute', () => {
  const result = validateTeamApplication(validApplication())
  assert.equal(result.success, true)
})

test('rejects a team with the wrong starter count', () => {
  const result = validateTeamApplication({ ...validApplication(), starters: [1, 2, 3].map(member) })
  assert.equal(result.success, false)
  if (!result.success) {
    assert.equal(result.errors.starters, 'ต้องมีผู้เล่นตัวจริง 5 คน')
  }
})

test('rejects SQL injection payload as a normal team name value', () => {
  const result = validateTeamApplication({ ...validApplication(), teamName: "x' OR '1'='1" })
  assert.equal(result.success, true)
  if (result.success) {
    assert.equal(result.data.teamName, "x' OR '1'='1")
  }
})

test('normalizes case and repeated whitespace for duplicate detection', () => {
  assert.equal(normalizeTeamName('  CRRU   PHOENIX '), 'crru phoenix')
})
