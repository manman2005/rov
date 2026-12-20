import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Check, Download, LogOut, Search, Upload, X } from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase.js'

type AdminTeam = { id: string; applicationCode: string; teamName: string; teamType: string; institution: string; educationLevel: string; status: 'pending' | 'approved' | 'rejected'; memberCount: number; createdAt: string }
type TeamDetail = AdminTeam & { coach: { fullName: string; email: string; phone: string }; members: Array<{ memberType: string; slot: number; fullName: string; studentId: string; email: string; phone: string }> }
type Organizer = { id: string; groupName: string; fullName: string; studentId: string; role: string | null; photoUrl: string | null; sortOrder: number }

export default function AdminPage({ onHome }: { onHome: () => void }) {
  const [session, setSession] = useState<Session | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [authLoading, setAuthLoading] = useState(supabase !== null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')
  const [teams, setTeams] = useState<AdminTeam[]>([])
  const [selected, setSelected] = useState<TeamDetail | null>(null)
  const [organizers, setOrganizers] = useState<Organizer[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => listener.subscription.unsubscribe()
  }, [])


  const adminFetch = useCallback(async (path: string, init?: RequestInit) => {
    if (!supabase) throw new Error('ยังไม่ได้ตั้งค่า Supabase client')
    const { data } = await supabase.auth.getSession()
    const response = await fetch(path, { ...init, headers: { 'content-type': 'application/json', authorization: `Bearer ${data.session?.access_token ?? ''}`, ...init?.headers } })
    const contentType = response.headers.get('content-type') ?? ''
    const body = contentType.includes('application/json') ? await response.json() : null
    if (!response.ok) throw new Error(body?.message ?? 'เรียกข้อมูลหลังบ้านไม่สำเร็จ')
    return { response, body }
  }, [])

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    try {
      const [teamResult, organizerResult] = await Promise.all([
        adminFetch(`/api/admin/teams?search=${encodeURIComponent(search)}&status=${status}`),
        adminFetch('/api/admin/organizers'),
      ])
      setTeams(teamResult.body.teams)
      setOrganizers(organizerResult.body.organizers)
      setError('')
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'โหลดข้อมูลไม่สำเร็จ')
    } finally {
      setLoading(false)
    }
  }, [adminFetch, search, status])

  useEffect(() => {
    if (!session) return
    const timer = window.setTimeout(() => { void loadDashboard() }, 0)
    return () => window.clearTimeout(timer)
  }, [session, loadDashboard])

  const login = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return
    setAuthLoading(true)
    const result = await supabase.auth.signInWithPassword({ email, password })
    if (result.error) setError(result.error.message)
    setAuthLoading(false)
  }

  const selectTeam = async (id: string) => {
    try {
      const result = await adminFetch(`/api/admin/teams/${id}`)
      setSelected(result.body.team)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'โหลดรายละเอียดไม่สำเร็จ')
    }
  }

  const changeStatus = async (nextStatus: AdminTeam['status']) => {
    if (!selected) return
    try {
      const result = await adminFetch(`/api/admin/teams/${selected.id}`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) })
      setSelected(result.body.team)
      setTeams((current) => current.map((team) => team.id === selected.id ? result.body.team : team))
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'เปลี่ยนสถานะไม่สำเร็จ')
    }
  }

  const exportTeams = async () => {
    try {
      const { response } = await adminFetch('/api/admin/teams/export')
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'crru-rov-teams.csv'
      link.click()
      URL.revokeObjectURL(url)
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : 'Export ไม่สำเร็จ')
    }
  }

  const saveOrganizer = async (organizer: Organizer) => {
    try {
      const result = await adminFetch(`/api/admin/organizers/${organizer.id}`, { method: 'PATCH', body: JSON.stringify({ fullName: organizer.fullName, role: organizer.role, photoUrl: organizer.photoUrl }) })
      setOrganizers((current) => current.map((item) => item.id === organizer.id ? result.body.organizer : item))
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'บันทึกผู้จัดทำไม่สำเร็จ')
    }
  }

  const uploadOrganizerPhoto = async (organizer: Organizer, file: File | undefined) => {
    if (!file || !supabase || !session) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 512 * 1024) {
      setError('รูปต้องเป็น JPG, PNG หรือ WebP และมีขนาดไม่เกิน 512KB')
      return
    }
    const extension = file.type.split('/')[1]
    const path = `organizers/${organizer.id}-${Date.now()}.${extension}`
    const upload = await supabase.storage.from('organizer-photos').upload(path, file, { upsert: true, contentType: file.type })
    if (upload.error) {
      setError(`อัปโหลดรูปไม่สำเร็จ: ${upload.error.message}`)
      return
    }
    const publicUrl = supabase.storage.from('organizer-photos').getPublicUrl(path).data.publicUrl
    await saveOrganizer({ ...organizer, photoUrl: publicUrl })
  }

  if (authLoading) return <div className="admin-page admin-center">กำลังตรวจสอบสิทธิ์ผู้จัด...</div>
  if (!supabase) return <div className="admin-page admin-center"><p>ยังไม่ได้ตั้งค่า VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY</p><button className="button button-primary" onClick={onHome}>กลับหน้าหลัก</button></div>
  if (!session) return <div className="admin-page admin-center"><div className="admin-login"><img src="/crru-logo.png" alt="มหาวิทยาลัยราชภัฏเชียงราย" className="brand-logo" /><span className="eyebrow">ADMIN CONTROL ROOM</span><h1>เข้าสู่ระบบผู้จัด</h1><p>ใช้บัญชี Supabase Auth ที่อยู่ในรายชื่ออีเมลผู้จัด</p><form onSubmit={login}><label className="admin-field">อีเมล<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label className="admin-field">รหัสผ่าน<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{error && <p className="admin-error">{error}</p>}<button className="button button-primary">เข้าสู่ระบบ</button></form><button className="organizer-back" onClick={onHome}><ArrowLeft size={16} /> กลับหน้าหลัก</button></div></div>

  return <div className="admin-page"><header className="admin-header"><div className="admin-brand"><img src="/crru-logo.png" alt="มหาวิทยาลัยราชภัฏเชียงราย" className="brand-logo" /><span><b>ADMIN</b><small>CRRU ROV 2027</small></span></div><div className="admin-header-actions"><button className="organizer-back" onClick={onHome}><ArrowLeft size={16} /> เว็บหลัก</button><button className="admin-logout" onClick={() => { void supabase?.auth.signOut() }}><LogOut size={16} /> ออกจากระบบ</button></div></header><main className="admin-main"><div className="admin-title"><div><span className="eyebrow">CONTROL ROOM / APPLICATIONS</span><h1>จัดการใบสมัคร</h1></div><button className="button button-primary" onClick={exportTeams}><Download size={17} /> Export CSV</button></div>{error && <p className="admin-error">{error}</p>}<section className="admin-panel"><div className="admin-toolbar"><label className="admin-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหาชื่อทีม / สถานศึกษา / รหัสสมัคร" /></label><select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}><option value="all">ทุกสถานะ</option><option value="pending">รอตรวจสอบ</option><option value="approved">อนุมัติแล้ว</option><option value="rejected">ไม่ผ่าน</option></select></div>{loading ? <p className="admin-empty">กำลังโหลด...</p> : teams.length === 0 ? <p className="admin-empty">ยังไม่มีใบสมัครที่ตรงกับเงื่อนไข</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ทีม</th><th>ประเภท</th><th>สมาชิก</th><th>สถานะ</th><th>สมัครเมื่อ</th></tr></thead><tbody>{teams.map((team) => <tr key={team.id} onClick={() => selectTeam(team.id)}><td><b>{team.teamName}</b><small>{team.applicationCode}</small></td><td>{team.teamType === 'school' ? 'โรงเรียน' : 'ทีมอิสระ'}</td><td>{team.memberCount} คน</td><td><span className={`admin-status ${team.status}`}>{team.status === 'pending' ? 'รอตรวจสอบ' : team.status === 'approved' ? 'อนุมัติแล้ว' : 'ไม่ผ่าน'}</span></td><td>{new Date(team.createdAt).toLocaleDateString('th-TH')}</td></tr>)}</tbody></table></div>}</section><section className="admin-section"><div className="admin-section-heading"><div><span className="eyebrow">TEAM DIRECTORY</span><h2>ผู้จัดทำการแข่งขัน</h2></div><span>แก้ชื่อและรูปได้จากที่นี่</span></div><div className="admin-organizers">{organizers.map((organizer) => <div className="admin-organizer" key={organizer.id}>{organizer.photoUrl ? <img src={organizer.photoUrl} alt={organizer.fullName} /> : <label className="admin-photo-upload"><Upload size={17} /><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadOrganizerPhoto(organizer, event.target.files?.[0])} />รูป</label>}<div><input value={organizer.fullName} onChange={(event) => setOrganizers((current) => current.map((item) => item.id === organizer.id ? { ...item, fullName: event.target.value } : item))} /><input value={organizer.role ?? ''} onChange={(event) => setOrganizers((current) => current.map((item) => item.id === organizer.id ? { ...item, role: event.target.value } : item))} placeholder={organizer.groupName} /><small>รหัส {organizer.studentId}</small></div><button className="admin-save" onClick={() => saveOrganizer(organizer)}><Check size={15} /> บันทึก</button></div>)}</div></section></main>{selected && <div className="admin-drawer"><div className="admin-drawer-head"><div><span className="eyebrow">{selected.applicationCode}</span><h2>{selected.teamName}</h2></div><button onClick={() => setSelected(null)} aria-label="ปิด"><X /></button></div><p>{selected.institution} · {selected.educationLevel === 'vocational' ? 'ปวช.1–ปวช.3' : 'ม.4–ม.6'}</p><div className="admin-drawer-actions"><button onClick={() => changeStatus('approved')}><Check size={16} /> อนุมัติ</button><button onClick={() => changeStatus('rejected')}><X size={16} /> ไม่ผ่าน</button></div><h3>ผู้รับรองทีม</h3><p>{selected.coach.fullName} · {selected.coach.email} · {selected.coach.phone}</p><h3>สมาชิกทีม</h3><div className="admin-members">{selected.members.map((member) => <div key={`${member.memberType}-${member.slot}`}><b>{member.memberType === 'starter' ? `ตัวจริง ${member.slot}` : 'สำรอง'}</b><span>{member.fullName}</span><small>{member.studentId} · {member.email}</small></div>)}</div></div>}</div>
}
