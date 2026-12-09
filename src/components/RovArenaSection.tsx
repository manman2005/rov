import { useState } from 'react'
import { Crosshair, Flame, Shield, Sparkles, Swords } from 'lucide-react'

type LaneId = 'dsl' | 'jungle' | 'mid' | 'adl' | 'roam'

type RoleInfo = {
  id: LaneId
  code: string
  name: string
  thaiName: string
  heroClass: string
  objective: string
  summary: string
  tips: string[]
  pinX: number
  pinY: number
}

const rovRoles: RoleInfo[] = [
  {
    id: 'dsl',
    code: 'DSL',
    name: 'Dark Slayer Lane',
    thaiName: 'ออฟเลน / เลนดาร์กสเลเยอร์',
    heroClass: 'Fighter · Tank',
    objective: 'คุมโซนบน & ชิง Dark Slayer',
    summary: 'ยืนเลนเดี่ยวปะทะแนวหน้า แยกดันป้อม (Split Push) และเข้าเปิดไฟต์จังหวะสำคัญให้ทีมได้เปรียบพื้นที่',
    tips: ['เคลียร์ครีปไวแล้วเติมไฟต์แม่น้ำ', 'ช่วยคุมวิชั่นบริเวณบ่อ Dark Slayer', 'สร้างแรงกดดันเลนข้างช่วงกลาง-ท้ายเกม'],
    pinX: 82,
    pinY: 66,
  },
  {
    id: 'jungle',
    code: 'JUG',
    name: 'Jungle',
    thaiName: 'ฟาร์มป่า / แอสซาซิน',
    heroClass: 'Assassin · Fighter',
    objective: 'ฟาร์มบัฟ & ปิด Objective ใหญ่',
    summary: 'ตัวเดินเกมหลักของทีม เก็บเลเวล 4 ให้เร็วที่สุดเพื่อแก๊งค์เลนข้างและใช้ Punish แย่ง Dark Slayer / Abyssal Dragon',
    tips: ['เก็บ Might & Sage Buff รอบแรกให้ครบ', 'ปิด Abyssal Dragon ตัวแรกเพื่อเร่งเงินทีม', 'ล้วงแนวหลัง (Carry/Mage) ในทีมไฟต์'],
    pinX: 118,
    pinY: 132,
  },
  {
    id: 'mid',
    code: 'MID',
    name: 'Mid Lane',
    thaiName: 'เลนกลาง / เมจ',
    heroClass: 'Mage · Burst / Control',
    objective: 'คุมเส้นทางกลาง & เติมเกมไว',
    summary: 'ศูนย์กลางการเดินเกมของ RoV เคลียร์เวฟกลางให้เร็วเพื่อหมุนไปช่วยเพื่อนที่เลนข้างและทำดาเมจเวทในไฟต์',
    tips: ['ไม่ปล่อยให้เสียป้อมกลางแรกง่ายๆ', 'เดินคู่กับ Support เพื่อชิงจังหวะแก๊งค์', 'คุมพื้นที่และสกิล CC ก่อนเข้าไฟต์มังกร'],
    pinX: 160,
    pinY: 160,
  },
  {
    id: 'adl',
    code: 'ADL',
    name: 'Abyssal Dragon Lane',
    thaiName: 'เลนล่าง / แครี่',
    heroClass: 'Marksman · Carry',
    objective: 'ทำดาเมจหลัก & ตีป้อม/มังกร',
    summary: 'แหล่งดาเมจต่อเนื่องอันดับหนึ่งของทีม เก็บเงินจากครีปและมังกรเพื่อแบกทีมในจังหวะชี้ขาดท้ายเกม',
    tips: ['ยืนตำแหน่งปลอดภัยด้านหลังแนวหน้า', 'Last Hit ครีปและเร่งไอเทมหลักให้ไว', 'ช่วยทีมเร่งดาเมจใส่ Abyssal Dragon'],
    pinX: 238,
    pinY: 254,
  },
  {
    id: 'roam',
    code: 'ROAM',
    name: 'Support / Roaming',
    thaiName: 'โรมมิ่ง / ซัพพอร์ต',
    heroClass: 'Support · Tank',
    objective: 'เปิดแมพ & คุ้มกันแนวหลัง',
    summary: 'ออกไอเทม Support เปิดวิชั่นพุ่มไม้ให้เพื่อน คุมจังหวะเปิดไฟต์หรือคอยกันตัวล้วงไม่ให้เข้าถึง Carry และ Mage',
    tips: ['เช็กพุ่มไม้แม่น้ำก่อนทีมเดินเกม', 'ไม่แย่งเงินฟาร์มและช่วยดูดดาเมจ', 'เก็บสกิล CC ไว้หยุด Assassin ฝั่งตรงข้าม'],
    pinX: 196,
    pinY: 222,
  },
]

function roleIcon(id: LaneId) {
  switch (id) {
    case 'dsl':
      return <Swords size={18} />
    case 'jungle':
      return <Flame size={18} />
    case 'mid':
      return <Sparkles size={18} />
    case 'adl':
      return <Crosshair size={18} />
    case 'roam':
      return <Shield size={18} />
  }
}

export function RovArenaSection() {
  const [selectedId, setSelectedId] = useState<LaneId>('mid')
  const activeRole = rovRoles.find((role) => role.id === selectedId) ?? rovRoles[2]

  return (
    <section id="arena" className="rov-arena-section page-section" aria-labelledby="arena-title">
      <div className="section-intro">
        <span className="section-number">01 / HORIZON VALLEY 5V5</span>
        <h2 id="arena-title">
          สนามรบ <em>RoV 5v5</em><br />
          & 5 ตำแหน่งหลัก
        </h2>
        <p>
          จำลองผังยุทธศาสตร์ Horizon Valley สำหรับโหมด Tournament Draft (Ban &amp; Pick) เลือกดูหน้าที่ของแต่ละตำแหน่งบนแผนที่ได้ทันที
        </p>
      </div>

      <div className="rov-tactical-grid">
        <div className="rov-map-panel">
          <div className="rov-map-header">
            <span>TACTICAL RADAR // HORIZON VALLEY</span>
            <b>5V5 BAN &amp; PICK</b>
          </div>

          <div className="rov-map-frame">
            <svg viewBox="0 0 320 320" className="rov-map-svg" role="img" aria-label="แผนที่ยุทธศาสตร์ RoV 5v5 Horizon Valley">
              <defs>
                <radialGradient id="rovMapGlow" cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="rgba(255, 90, 31, 0.22)" />
                  <stop offset="100%" stopColor="rgba(9, 11, 16, 0)" />
                </radialGradient>
                <linearGradient id="riverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255, 132, 56, 0.08)" />
                  <stop offset="50%" stopColor="rgba(255, 122, 48, 0.28)" />
                  <stop offset="100%" stopColor="rgba(255, 132, 56, 0.08)" />
                </linearGradient>
              </defs>

              <rect x="8" y="8" width="304" height="304" rx="14" fill="#080a0f" stroke="rgba(255, 90, 31, 0.35)" strokeWidth="1.5" />
              <rect x="8" y="8" width="304" height="304" rx="14" fill="url(#rovMapGlow)" />

              {/* Subtle grid lines */}
              <g stroke="rgba(255, 255, 255, 0.04)" strokeWidth="1">
                <line x1="80" y1="8" x2="80" y2="312" />
                <line x1="160" y1="8" x2="160" y2="312" />
                <line x1="240" y1="8" x2="240" y2="312" />
                <line x1="8" y1="80" x2="312" y2="80" />
                <line x1="8" y1="160" x2="312" y2="160" />
                <line x1="8" y1="240" x2="312" y2="240" />
              </g>

              {/* River */}
              <path d="M 38 38 Q 145 145 282 282" fill="none" stroke="url(#riverGrad)" strokeWidth="22" strokeLinecap="round" />

              {/* Three Lanes */}
              <path
                d="M 48 258 L 48 56 Q 48 44 60 44 L 260 44"
                fill="none"
                stroke={selectedId === 'dsl' ? '#ff7b2e' : 'rgba(255, 255, 255, 0.16)'}
                strokeWidth={selectedId === 'dsl' ? 5 : 3}
                strokeLinecap="round"
              />
              <path
                d="M 54 266 L 266 54"
                fill="none"
                stroke={selectedId === 'mid' ? '#ff7b2e' : 'rgba(255, 255, 255, 0.16)'}
                strokeWidth={selectedId === 'mid' ? 5 : 3}
                strokeLinecap="round"
              />
              <path
                d="M 62 276 L 262 276 Q 274 276 274 264 L 274 62"
                fill="none"
                stroke={selectedId === 'adl' || selectedId === 'roam' ? '#ff7b2e' : 'rgba(255, 255, 255, 0.16)'}
                strokeWidth={selectedId === 'adl' || selectedId === 'roam' ? 5 : 3}
                strokeLinecap="round"
              />

              {/* Jungle Zone Highlight */}
              <circle
                cx="116"
                cy="134"
                r="34"
                fill={selectedId === 'jungle' ? 'rgba(255, 90, 31, 0.18)' : 'rgba(255, 255, 255, 0.02)'}
                stroke={selectedId === 'jungle' ? 'rgba(255, 130, 50, 0.7)' : 'rgba(255, 255, 255, 0.08)'}
                strokeDasharray="4 4"
              />

              {/* Dark Slayer Pit & Abyssal Dragon Pit */}
              <g>
                <circle cx="108" cy="108" r="13" fill="#17100e" stroke="#ff5a1f" strokeWidth="1.5" />
                <text x="108" y="88" textAnchor="middle" fill="#ffa447" fontSize="8" fontFamily="JetBrains Mono, monospace">
                  DARK SLAYER
                </text>
                <circle cx="212" cy="212" r="13" fill="#17100e" stroke="#ff9a3c" strokeWidth="1.5" />
                <text x="212" y="236" textAnchor="middle" fill="#ffa447" fontSize="8" fontFamily="JetBrains Mono, monospace">
                  ABYSSAL DRAGON
                </text>
              </g>

              {/* Blue & Red Nexus Bases */}
              <g>
                <polygon points="44,254 66,276 44,292 28,276" fill="rgba(255, 122, 48, 0.25)" stroke="#ff7b2e" strokeWidth="1.5" />
                <text x="44" y="303" textAnchor="middle" fill="#d6dce6" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
                  TEAM A
                </text>
                <polygon points="276,28 292,44 276,66 254,44" fill="rgba(255, 255, 255, 0.12)" stroke="#9aa3b2" strokeWidth="1.5" />
                <text x="276" y="22" textAnchor="middle" fill="#9aa3b2" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
                  TEAM B
                </text>
              </g>

              {/* Interactive Role Pins */}
              {rovRoles.map((role) => {
                const isSelected = role.id === selectedId
                return (
                  <g
                    key={role.id}
                    className="rov-map-pin"
                    onClick={() => setSelectedId(role.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`ดูตำแหน่ง ${role.name}`}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSelectedId(role.id)
                      }
                    }}
                  >
                    {isSelected && <circle cx={role.pinX} cy={role.pinY} r="20" fill="rgba(255, 90, 31, 0.28)" />}
                    <circle
                      cx={role.pinX}
                      cy={role.pinY}
                      r={isSelected ? 13 : 10}
                      fill={isSelected ? '#ff5a1f' : '#141821'}
                      stroke={isSelected ? '#ffd5b8' : '#ff7b2e'}
                      strokeWidth="1.8"
                    />
                    <text
                      x={role.pinX}
                      y={role.pinY + 3}
                      textAnchor="middle"
                      fill={isSelected ? '#07080b' : '#ffffff'}
                      fontSize="7"
                      fontWeight="700"
                      fontFamily="Orbitron, sans-serif"
                    >
                      {role.code}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          <div className="rov-map-legend">
            <span>คลิกตำแหน่งบนแผนที่เพื่อสลับดูบทบาท</span>
            <b>MAP: HORIZON VALLEY</b>
          </div>
        </div>

        <div className="rov-roles-panel">
          <div className="rov-role-tabs" role="tablist" aria-label="ตำแหน่งผู้เล่นในเกม RoV">
            {rovRoles.map((role) => {
              const active = role.id === selectedId
              return (
                <button
                  key={role.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={active ? 'rov-role-tab is-active' : 'rov-role-tab'}
                  onClick={() => setSelectedId(role.id)}
                >
                  {roleIcon(role.id)}
                  <div>
                    <b>{role.code}</b>
                    <span>{role.name}</span>
                  </div>
                </button>
              )
            })}
          </div>

          <article className="rov-role-detail" role="tabpanel">
            <div className="rov-role-detail-top">
              <span className="rov-role-badge">
                {roleIcon(activeRole.id)} {activeRole.code} POSITION
              </span>
              <span className="rov-hero-class">{activeRole.heroClass}</span>
            </div>

            <h3>{activeRole.thaiName}</h3>
            <p className="rov-role-objective">
              <b>เป้าหมายหลัก:</b> {activeRole.objective}
            </p>
            <p className="rov-role-summary">{activeRole.summary}</p>

            <ul className="rov-role-tips">
              {activeRole.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>

            <div className="rov-specs-bar">
              <div>
                <span>GAME MODE</span>
                <b>5v5 Tournament Draft</b>
              </div>
              <div>
                <span>BAN / PICK</span>
                <b>Standard Pro Rules</b>
              </div>
              <div>
                <span>ACCOUNT REQ</span>
                <b>Level 20+</b>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
