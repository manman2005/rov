import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardList,
  GraduationCap,
  Info,
  Menu,
  ShieldCheck,
  Swords,
  Trophy,
  Users,
  X,
} from 'lucide-react'
import './App.css'

type Member = { fullName: string; studentId: string; email: string; phone: string }
type Team = { applicationCode: string; teamName: string; teamType: 'school' | 'independent'; institution: string; educationLevel: 'upper-secondary' | 'vocational'; status: string; createdAt: string }
type FormState = { teamName: string; teamType: 'school' | 'independent'; institution: string; educationLevel: 'upper-secondary' | 'vocational'; coach: Member; starters: Member[]; substitute: Member }

const blankMember = (): Member => ({ fullName: '', studentId: '', email: '', phone: '' })
const initialForm = (): FormState => ({ teamName: '', teamType: 'school', institution: '', educationLevel: 'upper-secondary', coach: blankMember(), starters: Array.from({ length: 5 }, blankMember), substitute: blankMember() })
const navItems = [['home', 'หน้าหลัก'], ['rules', 'ระเบียบและกติกา'], ['scoring', 'การนับคะแนน'], ['sponsors', 'ผู้สนับสนุน'], ['teams', 'ทีมที่สมัคร'], ['organizers', 'คณะผู้จัดทำ']] as const

function App() {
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
      const data = await response.json() as { application?: { applicationCode: string }; message?: string }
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
      <button className="brand" onClick={() => scrollTo('home')} aria-label="กลับหน้าหลัก"><span className="brand-mark"><Swords size={19} strokeWidth={2.5} /></span><span><b>CRRU</b><small>ROV 2027</small></span></button>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'ปิดเมนู' : 'เปิดเมนู'} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button>
      <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="เมนูหลัก">{navItems.map(([id, label]) => <button key={id} className={active === id ? 'nav-link is-active' : 'nav-link'} onClick={() => scrollTo(id)}>{label}</button>)}<button className="nav-apply" onClick={() => scrollTo('apply')}>สมัครแข่ง <ArrowRight size={16} /></button></nav>
    </header>

    <main>
      <section id="home" className="hero-section page-section">
        <div className="hero-copy"><div className="eyebrow"><span className="live-dot" /> รับสมัคร 1–31 ม.ค. 2570</div><h1>ศึกของคนที่<br /><em>พร้อมลงสนาม</em></h1><p className="hero-lede">CRRU 2027 E-Sport Championship : ROV สนามประลองฝีมือสำหรับนักเรียนระดับมัธยมปลายและ ปวช. รวมทีมของคุณ แล้วมาเขียนชื่อไว้บนกระดานแชมป์</p><div className="hero-actions"><button className="button button-primary" onClick={() => scrollTo('apply')}>สมัครทีมของคุณ <ArrowRight size={18} /></button><button className="text-button" onClick={() => scrollTo('rules')}>อ่านกติกา <ChevronDown size={17} /></button></div></div>
        <div className="hero-visual"><div className="hero-visual-top"><span>SEASON 01 / 2027</span><Trophy size={21} /></div><div className="hero-emblem"><span>CRRU</span><strong>ROV</strong><small>CHAMPIONSHIP</small></div><div className="hero-stats"><div><b>5 + 1</b><span>ผู้เล่นต่อทีม</span></div><div><b>{String(teams.length).padStart(2, '0')} / 32</b><span>ทีมที่ลงชื่อแล้ว</span></div></div><div className="hero-rings" aria-hidden="true" /></div>
      </section>

      <section className="ticker" aria-label="ข้อมูลการแข่งขัน"><span>CRRU 2027</span><i /> <span>ROV E-SPORT CHAMPIONSHIP</span><i /> <span>รวมพลังชาว CRRU</span><i /></section>

      <section id="sponsors" className="sponsor-section page-section" aria-labelledby="sponsor-title"><div className="sponsor-heading"><div><span className="eyebrow">POWERED BY / PARTNERS</span><h2 id="sponsor-title">พื้นที่สำหรับ<br /><em>ผู้สนับสนุน</em></h2></div><p>ร่วมเป็นพลังให้สนามแข่งของคนรุ่นใหม่ พื้นที่นี้ออกแบบไว้สำหรับวางโลโก้และชื่อแบรนด์ของผู้สนับสนุน</p></div><div className="sponsor-grid"><div className="sponsor-slot sponsor-main"><span>MAIN PARTNER</span><strong>LOGO AREA</strong><small>พื้นที่โลโก้หลัก</small></div><div className="sponsor-slot"><span>OFFICIAL PARTNER</span><strong>LOGO AREA</strong><small>พื้นที่โลโก้ผู้สนับสนุน</small></div><div className="sponsor-slot"><span>OFFICIAL PARTNER</span><strong>LOGO AREA</strong><small>พื้นที่โลโก้ผู้สนับสนุน</small></div></div></section>

      <section id="rules" className="content-section page-section"><SectionIntro number="01" title="ระเบียบและกติกา" lead="เล่นให้สุด แข่งขันอย่างแฟร์ และเคารพคู่แข่งทุกคน" /><div className="rule-grid"><RuleCard icon={<Users />} title="องค์ประกอบทีม" text="ผู้เล่นตัวจริง 5 คน ผู้เล่นสำรอง 1 คน และผู้รับรองทีม 1 คนต่อทีม" /><RuleCard icon={<ShieldCheck />} title="คุณสมบัติผู้สมัคร" text="นักกีฬาต้องกำลังเรียน ม.4–ม.6 หรือ ปวช.1–ปวช.3 สมัครได้ทั้งทีมโรงเรียนและทีมอิสระ" /><RuleCard icon={<Swords />} title="รูปแบบการแข่งขัน" text="Single Elimination สูงสุด 32 ทีม รอบ 32/16/8 ทีมแข่ง BO1 และรอบ 4 ทีมสุดท้ายแข่ง BO3" /></div><div className="notice"><Info size={19} /><p><b>กำหนดการและข้อกำหนด</b> รับสมัคร 1–31 ม.ค. 2570 · ประชุมทีมและจับสลาก 2 ก.พ. ผ่าน Discord · แข่งขัน 13 ก.พ. 2570 · ผู้เล่น 1 คนลงได้ 1 ทีม · บัญชีต้องเลเวล 20+ และห้ามใช้ Cheat/Hack หรือ Bug ในการแข่งขัน</p></div></section>

      <section id="scoring" className="dark-section page-section"><div className="scoring-layout"><SectionIntro number="02" title="การนับคะแนน" lead="การแข่งขันใช้ระบบแพ้คัดออก จึงไม่มีคะแนนสะสมระหว่างสายแข่ง ใช้ Custom Match 5v5 Tournament Mode" dark /><div className="score-table"><div className="score-row score-head"><span>รอบการแข่งขัน</span><b>รูปแบบ</b></div><div className="score-row"><span><i className="score-icon win">01</i>รอบ 32 / 16 / 8 ทีม</span><b>BO1</b></div><div className="score-row"><span><i className="score-icon draw">03</i>รอบรองชนะเลิศ</span><b>BO3</b></div><div className="score-row"><span><i className="score-icon loss">F</i>รอบชิงชนะเลิศ</span><b>BO3</b></div></div></div><div className="prize-strip"><span>เงินรางวัล</span><b>ชนะเลิศ ฿3,000</b><b>รอง 1 ฿2,000</b><b>รอง 2 ฿1,500</b><b>รอง 3 ฿500</b></div></section>

      <section id="teams" className="content-section page-section"><SectionIntro number="03" title="ทีมที่สมัคร" lead="รายชื่อทีมที่ก้าวเข้ามาท้าชิงในสนาม CRRU 2027" /><div className="team-list">{teams.length > 0 ? teams.map((team, index) => <div className="team-row" key={`${team.applicationCode}-${index}`}><span className="team-number">{String(index + 1).padStart(2, '0')}</span><div className="team-info"><b>{team.teamName}</b><span>{team.educationLevel === 'vocational' ? 'ปวช.1–ปวช.3' : 'ม.4–ม.6'}</span></div><span className="team-status">{team.status === 'approved' ? 'ผ่านการตรวจสอบ' : 'รอตรวจสอบ'}</span></div>) : <div className="empty-teams"><ClipboardList size={28} /><b>{teamError || 'ยังไม่มีรายชื่อทีม'}</b><span>ทีมของคุณอาจเป็นทีมแรกที่ได้ลงชื่อในสนามนี้</span></div>}</div></section>

      <section id="organizers" className="organizers-section page-section"><SectionIntro number="04" title="คณะผู้จัดทำ" lead="ทีมงานที่ดูแลกติกา การรับสมัคร และบรรยากาศการแข่งขัน" /><div className="organizer-grid"><div className="organizer-card featured"><span>CHAIRPERSON</span><GraduationCap size={27} /><b>นาย ณัฐวุฒน์ จันแปงเงิน</b><p>ประธานจัดการแข่งขัน</p></div><div className="organizer-card"><span>VICE CHAIRPERSON</span><Trophy size={27} /><b>นาย พีรวิชญ์ คิริรัตน์</b><p>รองประธานจัดการแข่งขัน</p></div><div className="organizer-card"><span>SECRETARY</span><ClipboardList size={27} /><b>นาย วุฒินันท์ วงค์เรือน</b><p>เลขานุการจัดการแข่งขัน</p></div></div></section>

      <section id="apply" className="apply-section page-section"><div className="apply-heading"><div><span className="eyebrow">APPLICATION / 2027</span><h2>พร้อมหรือยัง?<br /><em>มารวมทีมกัน</em></h2></div><p>กรอกข้อมูลให้ครบถ้วนเพื่อยืนยันสิทธิ์ในการเข้าร่วมการแข่งขัน</p></div>{formStatus === 'success' ? <div className="success-panel"><div className="success-icon"><Check /></div><span className="eyebrow">APPLICATION RECEIVED</span><h3>ส่งใบสมัครเรียบร้อยแล้ว</h3><p>บันทึกเลขอ้างอิงนี้ไว้สำหรับติดตามสถานะการสมัครของทีม</p><strong>{applicationCode}</strong><button className="button button-light" onClick={() => { setForm(initialForm()); setFormStatus('idle') }}>สมัครทีมอื่น</button></div> : <form className="application-form" onSubmit={submitApplication}><FormBlock title="ข้อมูลทีม" hint="รับสมัครสูงสุด 32 ทีม ตามลำดับการสมัคร"><Field label="ชื่อทีม" value={form.teamName} onChange={(value) => setForm((current) => ({ ...current, teamName: value }))} placeholder="เช่น CRRU Phoenix" required /><label className="field"><span>ประเภททีม<i>*</i></span><select value={form.teamType} onChange={(event) => setForm((current) => ({ ...current, teamType: event.target.value as FormState['teamType'] }))} required><option value="school">ตัวแทนโรงเรียน / สถานศึกษา</option><option value="independent">ทีมอิสระ</option></select></label><Field label="โรงเรียน / สถานศึกษา / ชื่อทีมอิสระ" value={form.institution} onChange={(value) => setForm((current) => ({ ...current, institution: value }))} placeholder="เช่น โรงเรียนสาธิตเชียงราย" required /><label className="field"><span>ระดับการศึกษา<i>*</i></span><select value={form.educationLevel} onChange={(event) => setForm((current) => ({ ...current, educationLevel: event.target.value as FormState['educationLevel'] }))} required><option value="upper-secondary">มัธยมศึกษาตอนปลาย (ม.4–ม.6)</option><option value="vocational">ประกาศนียบัตรวิชาชีพ (ปวช.1–ปวช.3)</option></select></label></FormBlock><FormBlock title="ผู้รับรองทีม" hint="อาจารย์ที่ปรึกษา (ทีมโรงเรียน) หรือผู้จัดการทีม (ทีมอิสระ)"><MemberFields member={form.coach} onChange={(field, value) => updateMember('coach', field, value)} /></FormBlock><FormBlock title={`ผู้เล่นตัวจริง (${rosterFilled}/5)`} hint="กรอกให้ครบ 5 คน"><div className="starter-grid">{form.starters.map((member, index) => <div className="player-card" key={index}><b><span>{String(index + 1).padStart(2, '0')}</span> STARTER</b><MemberFields member={member} onChange={(field, value) => updateStarter(index, field, value)} /></div>)}</div></FormBlock><FormBlock title="ผู้เล่นสำรอง" hint="1 คนต่อทีม"><MemberFields member={form.substitute} onChange={(field, value) => updateMember('substitute', field, value)} /></FormBlock>{formStatus === 'error' && <div className="form-error" role="alert"><Info size={17} />{teamError}</div>}<div className="form-submit"><p>การสมัครไม่มีค่าใช้จ่าย และข้อมูลจะใช้เพื่อการจัดการแข่งขันเท่านั้น</p><button className="button button-primary" disabled={formStatus === 'submitting'}>{formStatus === 'submitting' ? 'กำลังส่งข้อมูล...' : 'ยืนยันการสมัครทีม'} <ArrowRight size={18} /></button></div></form>}</section>
    </main>
    <footer><div className="brand"><span className="brand-mark"><Swords size={18} /></span><span><b>CRRU</b><small>ROV 2027</small></span></div><span>Built for the next generation of players.</span><span>© 2027 CRRU E-Sport Championship</span></footer>
  </div>
}

function SectionIntro({ number, title, lead, dark = false }: { number: string; title: string; lead: string; dark?: boolean }) { return <div className={dark ? 'section-intro dark' : 'section-intro'}><span className="section-number">{number} /</span><h2>{title}</h2><p>{lead}</p></div> }
function RuleCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) { return <article className="rule-card"><div className="card-icon">{icon}</div><h3>{title}</h3><p>{text}</p></article> }
function FormBlock({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) { return <fieldset className="form-block"><legend><b>{title}</b><span>{hint}</span></legend>{children}</fieldset> }
function Field({ label, value, onChange, placeholder, required = false }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; required?: boolean }) { return <label className="field"><span>{label}{required && <i>*</i>}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} /></label> }
function MemberFields({ member, onChange }: { member: Member; onChange: (field: keyof Member, value: string) => void }) { return <div className="member-fields"><Field label="ชื่อ-นามสกุล" value={member.fullName} onChange={(value) => onChange('fullName', value)} placeholder="ชื่อผู้สมัคร" required /><Field label="รหัสนักเรียน/นักศึกษา" value={member.studentId} onChange={(value) => onChange('studentId', value)} placeholder="เช่น 66123456" required /><Field label="อีเมล" value={member.email} onChange={(value) => onChange('email', value)} placeholder="name@example.com" required /><Field label="เบอร์โทรศัพท์" value={member.phone} onChange={(value) => onChange('phone', value)} placeholder="08x-xxx-xxxx" required /></div> }

export default App
