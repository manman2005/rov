CREATE TABLE IF NOT EXISTS teams (
  id BIGSERIAL PRIMARY KEY,
  application_code TEXT NOT NULL UNIQUE,
  team_name TEXT NOT NULL,
  team_name_normalized TEXT NOT NULL UNIQUE,
  team_type TEXT NOT NULL CHECK (team_type IN ('school', 'independent')),
  institution TEXT NOT NULL,
  education_level TEXT NOT NULL CHECK (education_level IN ('upper-secondary', 'vocational')),
  coach_name TEXT NOT NULL,
  coach_email TEXT NOT NULL,
  coach_phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS team_members (
  id BIGSERIAL PRIMARY KEY,
  team_id BIGINT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  member_type TEXT NOT NULL CHECK (member_type IN ('starter', 'substitute')),
  slot SMALLINT NOT NULL,
  full_name TEXT NOT NULL,
  student_id TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  UNIQUE (team_id, member_type, slot)
);

CREATE INDEX IF NOT EXISTS teams_created_at_idx ON teams (created_at DESC);
CREATE INDEX IF NOT EXISTS team_members_team_id_idx ON team_members (team_id);


CREATE TABLE IF NOT EXISTS organizers (
  id TEXT PRIMARY KEY,
  group_name TEXT NOT NULL,
  full_name TEXT NOT NULL,
  student_id TEXT NOT NULL,
  role TEXT,
  photo_url TEXT,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS organizers_sort_order_idx ON organizers (sort_order);

INSERT INTO organizers (id, group_name, full_name, student_id, role, sort_order) VALUES
  ('graphic-patthapol', 'ทีมกราฟิก', 'ภัทรพล นวลคำ', '691513012', NULL, 1),
  ('caster-wuttinan', 'ทีมพากย์ / พิธีกร', 'วุฒินันท์ วงค์เรือน', '691513002', NULL, 2),
  ('caster-peerawit', 'ทีมพากย์ / พิธีกร', 'พีรวิชญ์ คิริรัตน์', '691513010', NULL, 3),
  ('staff-natthawut', 'รับสมัคร / ลงทะเบียน / กรรมการ', 'ณัฐวุฒน์ จันแปงเงิน', '691513011', NULL, 4),
  ('staff-banyaphon', 'รับสมัคร / ลงทะเบียน / กรรมการ', 'บัญญพนต์ สิทธิโสด', '691513014', NULL, 5),
  ('staff-nattaphon', 'รับสมัคร / ลงทะเบียน / กรรมการ', 'ณัฐพล โลนันท์', '691513004', NULL, 6),
  ('staff-papinwit', 'รับสมัคร / ลงทะเบียน / กรรมการ', 'ปภินวิทย์ สันธานเดชา', '691513009', NULL, 7),
  ('staff-nanthiphat', 'รับสมัคร / ลงทะเบียน / กรรมการ', 'นันธิภัทร คำน้อย', '691513017', NULL, 8),
  ('staff-theerapat', 'รับสมัคร / ลงทะเบียน / กรรมการ', 'ธีระภัทร์ คำมูล', '691513003', NULL, 9),
  ('staff-apichat', 'รับสมัคร / ลงทะเบียน / กรรมการ', 'อภิชาติ สวัสดี', '691513016', NULL, 10),
  ('staff-theeranai', 'รับสมัคร / ลงทะเบียน / กรรมการ', 'ธีรนัย แสนสี', '691513015', NULL, 11),
  ('staff-phuriyot', 'รับสมัคร / ลงทะเบียน / กรรมการ', 'ภูริยศพงษ์ ประชุม', '691513006', NULL, 12),
  ('stream-thanachot', 'ทีมไลฟ์สตรีม', 'ธนโชติ อินต๊ะ', '691513005', NULL, 13),
  ('stream-pariwat', 'ทีมไลฟ์สตรีม', 'ปริวัชร์ ศรีผาย', '691513008', NULL, 14),
  ('stream-woramet', 'ทีมไลฟ์สตรีม', 'วรเมธ บุญชัย', '691513007', NULL, 15),
  ('executive-chair', 'ฝ่ายบริหารการแข่งขัน', 'นาย ณัฐวุฒน์ จันแปงเงิน', '691513011', 'ประธานจัดการแข่งขัน', 16),
  ('executive-vice', 'ฝ่ายบริหารการแข่งขัน', 'นาย พีรวิชญ์ คิริรัตน์', '691513010', 'รองประธานจัดการแข่งขัน', 17),
  ('executive-secretary', 'ฝ่ายบริหารการแข่งขัน', 'นาย วุฒินันท์ วงค์เรือน', '691513002', 'เลขานุการจัดการแข่งขัน', 18)
ON CONFLICT (id) DO NOTHING;
