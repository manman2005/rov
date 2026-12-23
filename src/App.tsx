import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardList,
  ExternalLink,
  ImagePlus,
  Info,
  Menu,
  ShieldCheck,
  Swords,
  Trophy,
  Users,
  X,
} from 'lucide-react'
import { RovArenaSection } from './components/RovArenaSection'
import './App.css'

type Member = { fullName: string; studentId: string; email: string; phone: string }
type Team = { applicationCode: string; teamName: string; teamType: 'school' | 'independent'; institution: string; educationLevel: 'upper-secondary' | 'vocational'; status: string; createdAt: string }
type FormState = { teamName: string; teamType: 'school' | 'independent'; institution: string; educationLevel: 'upper-secondary' | 'vocational'; coach: Member; starters: Member[]; substitute: Member }

const blankMember = (): Member => ({ fullName: '', studentId: '', email: '', phone: '' })
const initialForm = (): FormState => ({ teamName: '', teamType: 'school', institution: '', educationLevel: 'upper-secondary', coach: blankMember(), starters: Array.from({ length: 5 }, blankMember), substitute: blankMember() })
const navItems = [['home', 'หน้าหลัก'], ['arena', 'สนามรบ 5v5'], ['rules', 'ระเบียบและกติกา'], ['scoring', 'การนับคะแนน'], ['sponsors', 'ผู้สนับสนุน'], ['teams', 'ทีมที่สมัคร'], ['organizers', 'คณะผู้จัดทำ']] as const
const starterPositionHints = ['DARK SLAYER (DSL)', 'JUNGLE (ป่า)', 'MID LANE (กลาง)', 'ABYSSAL DRAGON (ADL)', 'SUPPORT / ROAM'] as const

type OrganizerPerson = { id: string; name: string; studentId: string; role?: string; photoUrl?: string | null }
type OrganizerGroup = { title: string; eyebrow: string; people: OrganizerPerson[] }

const organizerGroups: OrganizerGroup[] = [
  { eyebrow: 'CREATIVE TEAM', title: 'ทีมกราฟิก', people: [{ id: 'graphic-patthapol', name: 'ภัทรพล นวลคำ', studentId: '691513012' }] },
  { eyebrow: 'CASTING TEAM', title: 'ทีมพากย์ / พิธีกร', people: [{ id: 'caster-wuttinan', name: 'วุฒินันท์ วงค์เรือน', studentId: '691513002', photoUrl: '/organizers/691513002.jpg' }, { id: 'caster-peerawit', name: 'พีรวิชญ์ คิริรัตน์', studentId: '691513010', photoUrl: '/organizers/691513010.png' }] },
  { eyebrow: 'STAFF TEAM', title: 'รับสมัคร / ลงทะเบียน / กรรมการ', people: [{ id: 'staff-natthawut', name: 'ณัฐวุฒน์ จันแปงเงิน', studentId: '691513011', photoUrl: '/organizers/691513011.png' }, { id: 'staff-banyaphon', name: 'บัญญพนต์ สิทธิโสด', studentId: '691513014' }, { id: 'staff-nattaphon', name: 'ณัฐพล โลนันท์', studentId: '691513004', photoUrl: '/organizers/691513004.png' }, { id: 'staff-papinwit', name: 'ปภินวิทย์ สันธานเดชา', studentId: '691513009' }, { id: 'staff-nanthiphat', name: 'นันธิภัทร คำน้อย', studentId: '691513017' }, { id: 'staff-theerapat', name: 'ธีระภัทร์ คำมูล', studentId: '691513003', photoUrl: '/organizers/691513003.png' }, { id: 'staff-apichat', name: 'อภิชาติ สวัสดี', studentId: '691513016' }, { id: 'staff-theeranai', name: 'ธีรนัย แสนสี', studentId: '691513015', photoUrl: '/organizers/691513015.jpeg' }, { id: 'staff-phuriyot', name: 'ภูริยศพงษ์ ประชุม', studentId: '691513006' }] },
  { eyebrow: 'LIVE STREAM TEAM', title: 'ทีมไลฟ์สตรีม', people: [{ id: 'stream-thanachot', name: 'ธนโชติ อินต๊ะ', studentId: '691513005' }, { id: 'stream-pariwat', name: 'ปริวัชร์ ศรีผาย', studentId: '691513008' }, { id: 'stream-woramet', name: 'วรเมธ บุญชัย', studentId: '691513007', photoUrl: '/organizers/691513007.jpg' }] },
  { eyebrow: 'EXECUTIVE TEAM', title: 'ฝ่ายบริหารการแข่งขัน', people: [{ id: 'executive-chair', name: 'นาย ณัฐวุฒน์ จันแปงเงิน', studentId: '691513011', role: 'ประธานจัดการแข่งขัน' }, { id: 'executive-vice', name: 'นาย พีรวิชญ์ คิริรัตน์', studentId: '691513010', role: 'รองประธานจัดการแข่งขัน' }, { id: 'executive-secretary', name: 'นาย วุฒินันท์ วงค์เรือน', studentId: '691513002', role: 'เลขานุการจัดการแข่งขัน' }] },
]

function HomePage({ onOrganizers }: { onOrganizers: () => void }) {
  const [active, setActive] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [teams, setTeams] = useState<Team[]>([])
  const [teamError, setTeamError] = useState('')
  const [form, setForm] = useState(initialForm)
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [applicationCode, setApplicationCode] = useState('')

  useEffect(() => {
    fetch('/api/teams').then(async (response) => {
      if (!response.ok) throw new Error('offline')
      const contentType = response.headers.get('content-type') ?? ''
      if (!contentType.includes('application/json')) throw new Error('API ยังไม่ได้ถูก deploy ที่ /api/teams')
      const data = await response.json() as { teams: Team[] }
      setTeams(data.teams)
    }).catch(() => setTeamError('เชื่อมต่อรายการทีมไม่ได้ในขณะนี้'))
  }, [])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setActive(id)
    setMenuOpen(false)
  }
  const updateMember = (group: 'coach' | 'substitute', field: keyof Member, value: string) => setForm((current) => ({ ...current, [group]: { ...current[group], [field]: value } }))
  const updateStarter = (index: number, field: keyof Member, value: string) => setForm((current) => ({ ...current, starters: current.starters.map((member, memberIndex) => memberIndex === index ? { ...member, [field]: value } : member) }))
  const rosterFilled = useMemo(() => form.starters.filter((member) => member.fullName.trim()).length, [form.starters])

  const submitApplication = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormStatus('submitting')
    try {
      const response = await fetch('/api/teams', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form) })
      const contentType = response.headers.get('content-type') ?? ''
      const data = contentType.includes('application/json') ? await response.json() as { application?: { applicationCode: string }; message?: string } : { message: 'API ยังไม่ได้ถูก deploy ที่ /api/teams' }
      if (!response.ok) throw new Error(data.message || 'ส่งใบสมัครไม่สำเร็จ')
      setApplicationCode(data.application?.applicationCode || '')
      setFormStatus('success')
      setTeams((current) => [{ applicationCode: data.application?.applicationCode || 'ใหม่', teamName: form.teamName, teamType: form.teamType, institution: form.institution, educationLevel: form.educationLevel, status: 'pending', createdAt: new Date().toISOString() }, ...current])
    } catch (error) {
      setTeamError(error instanceof Error ? error.message : 'ส่งใบสมัครไม่สำเร็จ')
      setFormStatus('error')
    }
  }

  return <div className="site-shell">
    <header className="site-header">
      <button className="brand" onClick={() => scrollTo('home')} aria-label="กลับหน้าหลัก"><img className="brand-logo" src="/crru-logo.png" alt="มหาวิทยาลัยราชภัฏเชียงราย" /></button>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'ปิดเมนู' : 'เปิดเมนู'} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button>
      <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="เมนูหลัก">{navItems.map(([id, label]) => <button key={id} className={active === id ? 'nav-link is-active' : 'nav-link'} onClick={() => id === 'organizers' ? onOrganizers() : scrollTo(id)}>{label}</button>)}<button className="nav-apply" onClick={() => scrollTo('apply')}>สมัครแข่ง <ArrowRight size={16} /></button></nav>
    </header>

    <main>
      <section id="home" className="hero-section page-section">
        <div className="hero-copy"><div className="eyebrow"><span className="live-dot" /> ARENA OF VALOR · รับสมัคร 1–31 ม.ค. 2570</div><h1>ศึก RoV ของคนที่<br /><em>พร้อมลงสนาม</em></h1><p className="hero-lede">CRRU 2027 E-Sport Championship : RoV (Realm of Valor) สนามประลอง 5v5 โหมด Tournament Draft สำหรับนักเรียน ม.ปลาย และ ปวช. จัดทัพทั้ง 5 ตำแหน่งแล้วมาคว้าชัยบน Horizon Valley</p><div className="hero-actions"><button className="button button-primary" onClick={() => scrollTo('apply')}>สมัครทีมของคุณ <ArrowRight size={18} /></button><button className="text-button" onClick={() => scrollTo('arena')}>ดูผังสนาม 5v5 <ChevronDown size={17} /></button></div></div>
        <div className="hero-visual">
          <img className="hero-visual-art" src="/rov-arena-bg.jpg" alt="คริสตัลเน็กซัสและดาบพลังงาน RoV ธีมดำส้ม" />
          <div className="hero-hud-corners" aria-hidden="true" />
          <div className="hero-visual-top"><span>ARENA OF VALOR // 5V5 DRAFT</span><Trophy size={21} /></div>
          <div className="hero-visual-center">
            <span className="hero-mode-pill">HORIZON VALLEY · BAN &amp; PICK</span>
            <div className="hero-emblem-title"><span>CRRU 2027</span><strong>ROV ARENA</strong></div>
          </div>
          <div className="hero-stats"><div><b>5 + 1</b><span>ผู้เล่นต่อทีม</span></div><div><b>5V5</b><span>Custom Tournament</span></div><div><b>{String(teams.length).padStart(2, '0')} / 32</b><span>ทีมที่ลงชื่อแล้ว</span></div></div>
        </div>
      </section>

      <section className="ticker" aria-label="ข้อมูลการแข่งขัน"><span>5V5 HORIZON VALLEY</span><i /> <span>TOURNAMENT DRAFT · BAN &amp; PICK</span><i /> <span>DARK SLAYER &amp; ABYSSAL DRAGON</span><i /> <span>CRRU ROV 2027</span><i /></section>

      <section id="sponsors" className="sponsor-section page-section" aria-labelledby="sponsor-title"><div className="sponsor-heading"><div><span className="eyebrow">POWERED BY / PARTNERS</span><h2 id="sponsor-title">พื้นที่สำหรับ<br /><em>ผู้สนับสนุน</em></h2></div><p>ร่วมเป็นพลังให้สนามแข่งของคนรุ่นใหม่ พื้นที่นี้ออกแบบไว้สำหรับวางโลโก้และชื่อแบรนด์ของผู้สนับสนุน</p></div><div className="sponsor-grid"><div className="sponsor-slot sponsor-main"><span>MAIN PARTNER</span><img className="sponsor-logo" src="/baan-beer-logo.jpg" alt="บ้านเบียร์ ผู้สนับสนุนหลัก" /><small>ผู้สนับสนุนหลัก</small></div><div className="sponsor-slot"><span>OFFICIAL PARTNER</span><strong>LOGO AREA</strong><small>พื้นที่โลโก้ผู้สนับสนุน</small></div><div className="sponsor-slot"><span>OFFICIAL PARTNER</span><strong>LOGO AREA</strong><small>พื้นที่โลโก้ผู้สนับสนุน</small></div></div></section>

      <RovArenaSection />

      <section id="rules" className="content-section page-section"><SectionIntro number="02" title="ระเบียบและกติกา" lead="เล่นให้สุด แข่งขันอย่างแฟร์ และเคารพคู่แข่งทุกคนในสนาม RoV" /><div className="rule-grid"><RuleCard icon={<Users />} title="องค์ประกอบทีม 5v5" text="ผู้เล่นตัวจริง 5 คน (ครบ 5 ตำแหน่งในสนาม) ผู้เล่นสำรอง 1 คน และผู้รับรองทีม 1 คนต่อทีม" /><RuleCard icon={<ShieldCheck />} title="คุณสมบัติผู้สมัคร" text="นักกีฬาต้องกำลังเรียน ม.4–ม.6 หรือ ปวช.1–ปวช.3 บัญชี RoV เลเวล 20+ สมัครได้ทั้งทีมโรงเรียนและทีมอิสระ" /><RuleCard icon={<Swords />} title="รูปแบบการแข่งขัน" text="Single Elimination สูงสุด 32 ทีม ใช้ Custom Match 5v5 Tournament Mode รอบ 32/16/8 ทีมแข่ง BO1 และรอบ 4 ทีมสุดท้ายแข่ง BO3" /></div><div className="notice schedule-notice"><div className="schedule-heading"><span>กำหนดการ</span></div><div className="schedule-list" aria-label="กำหนดการแข่งขัน"><div className="schedule-item"><strong>1 – 31 มกราคม 2570</strong><span>รับสมัคร</span></div><div className="schedule-item"><strong>2 กุมภาพันธ์ 2570</strong><span>ประชุมทีม จับสลาก และเช็กความพร้อมทีมทาง Discord</span></div><div className="schedule-item"><strong>13 กุมภาพันธ์ 2570</strong><span>รอบคัดเลือกและรอบชิงชนะเลิศ</span></div></div><div className="schedule-footer"><p><b>ข้อกำหนด</b> ผู้เล่น 1 คนลงได้ 1 ทีม · บัญชี RoV เลเวล 20+ · ห้ามใช้ Cheat, Hack หรือ Bug ในการแข่งขัน</p><a className="discord-link" href="https://discord.gg/hpsHF3vfRn" target="_blank" rel="noreferrer">เข้าร่วม Discord <ExternalLink size={15} /></a></div></div></section>

      <section id="scoring" className="dark-section page-section"><div className="scoring-layout"><SectionIntro number="03" title="การนับคะแนน" lead="การแข่งขันใช้ระบบแพ้คัดออก จึงไม่มีคะแนนสะสมระหว่างสายแข่ง ใช้ Custom Match 5v5 Tournament Mode (Ban/Pick)" dark /><div className="score-table"><div className="score-row score-head"><span>รอบการแข่งขัน</span><b>รูปแบบ</b></div><div className="score-row"><span><i className="score-icon win">01</i>รอบ 32 / 16 / 8 ทีม</span><b>BO1</b></div><div className="score-row"><span><i className="score-icon draw">03</i>รอบรองชนะเลิศ</span><b>BO3</b></div><div className="score-row"><span><i className="score-icon loss">F</i>รอบชิงชนะเลิศ</span><b>BO3</b></div></div></div><div className="prize-strip"><span className="prize-label">PRIZE POOL / เงินรางวัล</span><div className="prize-item is-champion"><span>ชนะเลิศ</span><b>฿3,000</b></div><div className="prize-item"><span>รองชนะเลิศอันดับ 1</span><b>฿2,000</b></div><div className="prize-item"><span>รองชนะเลิศอันดับ 2</span><b>฿1,000</b></div><div className="prize-item"><span>รองชนะเลิศอันดับ 3</span><b>฿500</b></div></div></section>

      <section id="teams" className="content-section page-section"><SectionIntro number="04" title="ทีมที่สมัคร" lead="รายชื่อทีม RoV ที่ก้าวเข้ามาท้าชิงในสนาม CRRU 2027" /><div className="team-list">{teams.length > 0 ? teams.map((team, index) => <div className="team-row" key={`${team.applicationCode}-${index}`}><span className="team-number">{String(index + 1).padStart(2, '0')}</span><div className="team-info"><b>{team.teamName}</b><span>{team.educationLevel === 'vocational' ? 'ปวช.1–ปวช.3' : 'ม.4–ม.6'}</span></div><span className="team-status">{team.status === 'approved' ? 'ผ่านการตรวจสอบ' : 'รอตรวจสอบ'}</span></div>) : <div className="empty-teams"><ClipboardList size={28} /><b>{teamError || 'ยังไม่มีรายชื่อทีม'}</b><span>ทีมของคุณอาจเป็นทีมแรกที่ได้ลงชื่อในสนามนี้</span></div>}</div></section>


      <section id="apply" className="apply-section page-section"><div className="apply-heading"><div><span className="eyebrow"><span className="live-dot" /> APPLICATION / 2027</span><h2>พร้อมลงแข่งหรือยัง?<br /><em>มารวมทีม RoV กัน</em></h2></div><p>กรอกข้อมูลให้ครบถ้วนเพื่อยืนยันสิทธิ์ในการเข้าร่วมการแข่งขัน CRRU 2027</p></div>{formStatus === 'success' ? <div className="success-panel"><div className="success-icon"><Check /></div><span className="eyebrow">APPLICATION RECEIVED</span><h3>ส่งใบสมัครเรียบร้อยแล้ว</h3><p>บันทึกเลขอ้างอิงนี้ไว้สำหรับติดตามสถานะการสมัครของทีม</p><strong>{applicationCode}</strong><button className="button button-light" onClick={() => { setForm(initialForm()); setFormStatus('idle') }}>สมัครทีมอื่น</button></div> : <form className="application-form" onSubmit={submitApplication}><FormBlock title="ข้อมูลทีม" hint="รับสมัครสูงสุด 32 ทีม ตามลำดับการสมัคร"><Field label="ชื่อทีม" value={form.teamName} onChange={(value) => setForm((current) => ({ ...current, teamName: value }))} placeholder="เช่น CRRU Phoenix" required /><label className="field"><span>ประเภททีม<i>*</i></span><select value={form.teamType} onChange={(event) => setForm((current) => ({ ...current, teamType: event.target.value as FormState['teamType'] }))} required><option value="school">ตัวแทนโรงเรียน / สถานศึกษา</option><option value="independent">ทีมอิสระ</option></select></label><Field label="โรงเรียน / สถานศึกษา / ชื่อทีมอิสระ" value={form.institution} onChange={(value) => setForm((current) => ({ ...current, institution: value }))} placeholder="เช่น โรงเรียนสาธิตเชียงราย" required /><label className="field"><span>ระดับการศึกษา<i>*</i></span><select value={form.educationLevel} onChange={(event) => setForm((current) => ({ ...current, educationLevel: event.target.value as FormState['educationLevel'] }))} required><option value="upper-secondary">มัธยมศึกษาตอนปลาย (ม.4–ม.6)</option><option value="vocational">ประกาศนียบัตรวิชาชีพ (ปวช.1–ปวช.3)</option></select></label></FormBlock><FormBlock title="ผู้รับรองทีม" hint="อาจารย์ที่ปรึกษา (ทีมโรงเรียน) หรือผู้จัดการทีม (ทีมอิสระ)"><MemberFields member={form.coach} onChange={(field, value) => updateMember('coach', field, value)} /></FormBlock><FormBlock title={`ผู้เล่นตัวจริง (${rosterFilled}/5)`} hint="กรอกให้ครบ 5 คน (จัดตำแหน่งได้อิสระตามแผนทีม)"><div className="starter-grid">{form.starters.map((member, index) => <div className="player-card" key={index}><b><span>{String(index + 1).padStart(2, '0')} STARTER</span><small className="player-role-tag">{starterPositionHints[index]}</small></b><MemberFields member={member} onChange={(field, value) => updateStarter(index, field, value)} /></div>)}</div></FormBlock><FormBlock title="ผู้เล่นสำรอง" hint="1 คนต่อทีม"><MemberFields member={form.substitute} onChange={(field, value) => updateMember('substitute', field, value)} /></FormBlock>{formStatus === 'error' && <div className="form-error" role="alert"><Info size={17} />{teamError}</div>}<div className="form-submit"><p>การสมัครไม่มีค่าใช้จ่าย และข้อมูลจะใช้เพื่อการจัดการแข่งขันเท่านั้น</p><button className="button button-primary" disabled={formStatus === 'submitting'}>{formStatus === 'submitting' ? 'กำลังส่งข้อมูล...' : 'ยืนยันการสมัครทีม'} <ArrowRight size={18} /></button></div></form>}</section>
    </main>
    <footer><div className="brand"><img className="brand-logo" src="/crru-logo.png" alt="มหาวิทยาลัยราชภัฏเชียงราย" /></div><span>Built for the next generation of players.</span><span>© 2027 CRRU E-Sport Championship</span></footer>
  </div>
}

function App() {
  const [path, setPath] = useState(() => window.location.pathname)

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (nextPath: string) => {
    window.history.pushState({}, '', nextPath)
    setPath(nextPath)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return path === '/organizers' ? <OrganizersPage onHome={() => navigate('/')} /> : <HomePage onOrganizers={() => navigate('/organizers')} />
}

const organizerPhotoStorageKey = 'crru-organizer-photos'
const acceptedPhotoTypes = ['image/jpeg', 'image/png', 'image/webp']

function OrganizersPage({ onHome }: { onHome: () => void }) {
  const [photos, setPhotos] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem(organizerPhotoStorageKey) ?? '{}') as Record<string, string>
    } catch {
      return {}
    }
  })
  const [photoError, setPhotoError] = useState('')
  const [directory, setDirectory] = useState(organizerGroups)

  useEffect(() => {
    fetch('/api/organizers').then(async (response) => {
      if (!response.ok) throw new Error('organizers-offline')
      const data = await response.json() as { organizers: Array<{ id: string; fullName: string; role: string | null; photoUrl: string | null }> }
      setDirectory(organizerGroups.map((group) => ({ ...group, people: group.people.map((person) => { const remote = data.organizers.find((item) => item.id === person.id); return remote ? { ...person, name: remote.fullName, role: remote.role ?? undefined, photoUrl: remote.photoUrl ?? person.photoUrl } : person }) })))
    }).catch(() => setDirectory(organizerGroups))
  }, [])

  const addPhoto = (personId: string, file: File | undefined) => {
    if (!file) return
    if (!acceptedPhotoTypes.includes(file.type)) {
      setPhotoError('รองรับเฉพาะไฟล์ JPG, PNG หรือ WebP')
      return
    }
    if (file.size > 512 * 1024) {
      setPhotoError('รูปต้องมีขนาดไม่เกิน 512KB')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') return
      setPhotos((current) => {
        const next = { ...current, [personId]: reader.result as string }
        try {
          localStorage.setItem(organizerPhotoStorageKey, JSON.stringify(next))
        } catch {
          setPhotoError('พื้นที่จัดเก็บรูปใน browser เต็ม กรุณาลบรูปเดิมก่อน')
        }
        return next
      })
      setPhotoError('')
    }
    reader.readAsDataURL(file)
  }

  const removePhoto = (personId: string) => {
    setPhotos((current) => {
      const next = { ...current }
      delete next[personId]
      localStorage.setItem(organizerPhotoStorageKey, JSON.stringify(next))
      return next
    })
  }

  return <div className="organizer-page site-shell">
    <header className="site-header organizer-page-header">
      <button className="brand" onClick={onHome} aria-label="กลับหน้าหลัก"><img className="brand-logo" src="/crru-logo.png" alt="มหาวิทยาลัยราชภัฏเชียงราย" /></button>
      <button className="organizer-back" onClick={onHome}><ArrowLeft size={17} /> กลับหน้าหลัก</button>
    </header>
    <main>
      <section className="organizer-hero"><span className="eyebrow"><span className="live-dot" /> THE PEOPLE BEHIND THE MATCH</span><h1>คณะผู้จัดทำ<br /><em>CRRU 2027</em></h1><p>ทีมงานเบื้องหลังการแข่งขัน ผู้ดูแลทุกจังหวะตั้งแต่การรับสมัครจนถึงเสียงสุดท้ายในสนาม</p><div className="organizer-hero-meta"><span>TEAM DIRECTORY</span><b>{directory.reduce((total, group) => total + group.people.length, 0)} MEMBERS</b></div></section>
      <section className="organizer-directory" aria-label="รายชื่อคณะผู้จัดทำ">{directory.map((group) => <section className="organizer-group" key={group.title}><div className="organizer-group-heading"><span className="section-number">{group.eyebrow}</span><h2>{group.title}</h2><span>{String(group.people.length).padStart(2, '0')} PEOPLE</span></div><div className="organizer-people-grid">{group.people.map((person) => <article className="organizer-person-card" key={person.id}><div className="organizer-photo-wrap"><label className="organizer-photo" htmlFor={`photo-${person.id}`}>{photos[person.id] || person.photoUrl ? <img src={photos[person.id] || person.photoUrl || ''} alt={`รูปของ ${person.name}`} /> : <span><ImagePlus size={23} /><b>เพิ่มรูป</b><small>JPG / PNG / WEBP</small></span>}<input id={`photo-${person.id}`} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => addPhoto(person.id, event.target.files?.[0])} /></label>{photos[person.id] && <button className="remove-photo" type="button" onClick={() => removePhoto(person.id)}>ลบรูป</button>}</div><div className="organizer-person-copy"><span className="organizer-person-index">{person.id.split('-').pop()?.toUpperCase()}</span><h3>{person.name}</h3><p>{person.role ?? group.title}</p><small>รหัส {person.studentId}</small></div></article>)}</div></section>)}</section>
      {photoError && <p className="photo-error" role="alert">{photoError}</p>}
      <p className="photo-note"><ImagePlus size={16} /> รูปที่ผู้จัดทำส่งมาจะแสดงบนเว็บไซต์ ส่วนรูปที่เพิ่มเองจากหน้านี้จะเก็บไว้ใน browser เครื่องนี้</p>
    </main>
    <footer><div className="brand"><img className="brand-logo" src="/crru-logo.png" alt="มหาวิทยาลัยราชภัฏเชียงราย" /></div><span>CRRU 2027 E-Sport Championship RoV</span><span>© 2027 CRRU E-Sport Championship</span></footer>
  </div>
}

function SectionIntro({ number, title, lead, dark = false }: { number: string; title: string; lead: string; dark?: boolean }) { return <div className={dark ? 'section-intro dark' : 'section-intro'}><span className="section-number">{number} /</span><h2>{title}</h2><p>{lead}</p></div> }
function RuleCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) { return <article className="rule-card"><div className="card-icon">{icon}</div><h3>{title}</h3><p>{text}</p></article> }
function FormBlock({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) { return <fieldset className="form-block"><legend><b>{title}</b><span>{hint}</span></legend>{children}</fieldset> }
function Field({ label, value, onChange, placeholder, required = false }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; required?: boolean }) { return <label className="field"><span>{label}{required && <i>*</i>}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} /></label> }
function MemberFields({ member, onChange }: { member: Member; onChange: (field: keyof Member, value: string) => void }) { return <div className="member-fields"><Field label="ชื่อ-นามสกุล" value={member.fullName} onChange={(value) => onChange('fullName', value)} placeholder="ชื่อผู้สมัคร" required /><Field label="รหัสนักเรียน/นักศึกษา" value={member.studentId} onChange={(value) => onChange('studentId', value)} placeholder="เช่น 66123456" required /><Field label="อีเมล" value={member.email} onChange={(value) => onChange('email', value)} placeholder="name@example.com" required /><Field label="เบอร์โทรศัพท์" value={member.phone} onChange={(value) => onChange('phone', value)} placeholder="08x-xxx-xxxx" required /></div> }

export default App
