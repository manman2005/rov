# CRRU 2027 E-Sport Championship : ROV

เว็บไซต์สมัครทีมแข่งขัน ROV สำหรับมหาวิทยาลัยราชภัฏเชียงราย โดยมี React + Tailwind CSS เป็น frontend, Express/TypeScript เป็น API และ PostgreSQL เป็นฐานข้อมูล

## สิ่งที่มีใน MVP

- หน้าหลักพร้อมข้อมูลการแข่งขันและเมนูไปยังทุกส่วน
- ระเบียบและกติกา
- ตารางการนับคะแนน
- รายชื่อทีมที่สมัคร โดยเปิดเผยเฉพาะข้อมูลทีม ไม่เปิดเผยข้อมูลส่วนตัวของสมาชิก
- ฟอร์มสมัครทีม: ตัวจริง 5 คน, สำรอง 1 คน และโค้ช/อาจารย์ 1 คน
- ตรวจข้อมูลซ้ำและ validation ฝั่ง server
- เลขอ้างอิงหลังส่งใบสมัคร

## เริ่มใช้งาน

ต้องมี Node.js 22+ และ Docker Desktop ที่เปิด Linux engine แล้ว

```powershell
npm install
Copy-Item .env.example .env

docker compose up -d
Get-Content server/schema.sql | docker compose exec -T postgres psql -U rov_user -d rov_championship
```

เปิด terminal แยก 2 หน้าต่าง:

```powershell
npm run api
npm run dev
```

- เว็บ: http://localhost:5173
- API: http://localhost:3001/api/health

ถ้า Docker Desktop ยังไม่เปิด ให้เปิดก่อน `docker compose up -d`; API ต้องมี `DATABASE_URL` จึงจะเริ่มทำงาน และ `CORS_ORIGIN` ควรเป็น origin ของ frontend ที่ deploy จริง

## ตรวจสอบ

```powershell
npm run test:api
npm run lint
npm run build
```

`server/schema.sql` เป็น initial migration ของ PostgreSQL สำหรับสร้างตาราง `teams` และ `team_members`; หากอัปเกรดฐานข้อมูลจาก MVP เดิม ให้รัน `server/migrations/002_rules-fields.sql` ต่อด้วย โดยข้อมูลผู้เล่นถูกผูกกับทีมผ่าน foreign key และชื่อทีมที่ normalize แล้วถูกบังคับ unique เพื่อกันการสมัครซ้ำ

กติกาจากเอกสารกำหนดผู้สมัครเป็นนักเรียน ม.4–ม.6 หรือ ปวช.1–ปวช.3, ทีมโรงเรียน/ทีมอิสระ, รับสูงสุด 32 ทีม, แข่งขันแบบ Single Elimination (BO1/BO3) และรับสมัครวันที่ 1–31 มกราคม 2570

## ระยะถัดไป

- ระบบล็อกอินผู้จัดและ dashboard จัดการใบสมัคร
- ตรวจสอบบัญชีเลเวล 20+, อุปกรณ์มือถือ และสิทธิ์การ pause ตามกติกาในขั้นตอนกรรมการ
- อนุมัติ/ปฏิเสธทีมและ export รายชื่อ
- ตั้งค่ากติกาและคะแนนจากหลังบ้าน
- ตารางสายแข่งและผลการแข่งขันแบบสด

## Deploy ด้วย Vercel + Supabase

โครงนี้เตรียม Vercel Functions ไว้ที่ `api/health.ts` และ `api/teams.ts` โดยใช้ shared Express app จาก `server/vercel-app.ts`; frontend จะ build เป็น Vite static output ที่ `dist` และ `server/index.ts` ยังใช้รัน local แบบเดิมได้

### 1. สร้างฐานข้อมูลใน Supabase

1. เข้า https://supabase.com/dashboard แล้วกด **New project**
2. ตั้งชื่อ project และ database password แล้วรอให้สถานะพร้อม
3. เปิด **SQL Editor → New query**
4. คัดลอกเนื้อหาจาก `server/schema.sql` ไปวาง แล้วกด **Run**
5. เปิด **Connect → Transaction pooler** แล้วคัดลอก connection URI สำหรับ serverless; เก็บ password ไว้เป็นความลับ ห้ามใส่ใน Git
6. ตรวจใน **Table Editor** ว่ามีตาราง `teams` และ `team_members`

ถ้าเป็นฐานข้อมูลที่เคยสร้างจาก MVP เดิม ให้รัน `server/migrations/002_rules-fields.sql` ต่อจาก schema เดิมแทนการรันซ้ำบนฐานใหม่

### 2. push โปรเจกต์ขึ้น GitHub

```powershell
git init
git add .
git commit -m "prepare CRRU ROV championship for deployment"
git branch -M main
git remote add origin https://github.com/<บัญชี>/<ชื่อ-repo>.git
git push -u origin main
```

ตรวจให้แน่ใจก่อน push ว่าไม่มี `.env` หรือค่า `DATABASE_URL` ในไฟล์ที่ commit; `.gitignore` ของโปรเจกต์กัน `.env` ไว้แล้ว

### 3. Import เข้า Vercel

1. เข้า https://vercel.com/new แล้วเลือก GitHub repository นี้
2. Framework เลือก **Vite** ถ้า Vercel ถาม
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. กด **Deploy** หลังตั้ง environment variables ด้านล่าง

### 4. เพิ่ม Environment Variables ใน Vercel

ไปที่ **Project → Settings → Environment Variables** แล้วเพิ่มอย่างน้อย:

| Key | Value | Environment |
| --- | --- | --- |
| `DATABASE_URL` | URI จาก Supabase **Transaction pooler** | Production, Preview |
| `CORS_ORIGIN` | URL เว็บ Vercel เช่น `https://ชื่อโปรเจกต์.vercel.app` | Production |

ค่าเหล่านี้ต้องใส่ใน Vercel ไม่ใช่ใน source code; การแก้ environment variables จะมีผลกับ deployment ใหม่ ดังนั้นให้กด **Redeploy** หลังบันทึก

### 5. ตรวจหลัง deploy

เปิด URL ที่ Vercel ให้มา แล้วตรวจ:

- `/` หน้าเว็บโหลดและ assets จาก `public/` เช่นโลโก้ CRRU แสดง
- `/organizers` เปิดหน้าคณะผู้จัดทำแยก
- กดสมัครทีมแล้วข้อมูลส่งไป `/api/teams`
- เปิด Vercel **Deployments → Functions → Logs** ถ้า API ตอบ 503
- เปิด Supabase **Table Editor** ตรวจว่าข้อมูลทีมและสมาชิกถูกบันทึก

ถ้าเปิดหน้าเว็บได้แต่สมัครไม่ได้ ให้ตรวจ 3 จุดตามลำดับ: `DATABASE_URL` ใช้ Transaction pooler, Vercel redeploy หลังเพิ่ม env และ Supabase รัน `server/schema.sql` แล้ว

## หลังบ้านผู้จัด `/admin`

หลังบ้านใช้ Supabase Auth และจำกัดสิทธิ์ด้วยอีเมลใน `ADMIN_EMAILS`

### Supabase

1. เปิด **SQL Editor** แล้วรัน `server/migrations/003_organizers.sql`
2. ไปที่ **Authentication → Users → Add user** สร้างบัญชีอีเมลผู้จัด
3. ตั้งค่า **Authentication → URL Configuration → Site URL** เป็น URL เว็บจริง เช่น `https://rov-seven.vercel.app`
4. เปิด **Storage → New bucket** สร้าง bucket ชื่อ `organizer-photos` และตั้งเป็น Public
5. ถ้าจะให้ upload รูปได้ ให้สร้าง policy ที่จำกัดอีเมลผู้จัดจริงของคุณ ตัวอย่างนี้ต้องแทนที่อีเมลก่อนรัน:

```sql
create policy "admin can upload organizer photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'organizer-photos'
  and (auth.jwt() ->> 'email') = 'organizer@example.com'
);

create policy "admin can update organizer photos"
on storage.objects for update to authenticated
using (
  bucket_id = 'organizer-photos'
  and (auth.jwt() ->> 'email') = 'organizer@example.com'
);
```

### Vercel Environment Variables

เพิ่มใน Project → Settings → Environment Variables:

| Key | ใช้ที่ไหน | ค่า |
| --- | --- | --- |
| `SUPABASE_URL` | API server | Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | API server | Supabase service role key; ห้ามใช้ `VITE_` และห้ามเปิดเผยใน browser |
| `ADMIN_EMAILS` | API server | อีเมลผู้จัดคั่นด้วย comma เช่น `organizer@example.com` |
| `VITE_SUPABASE_URL` | frontend | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | frontend | Supabase anon/public key |

เลือก `Production` และ `Preview` ให้ตรงกับ deployment ที่ต้องการ แล้ว Redeploy หลังแก้ env

เปิดหลังบ้านที่:

```text
https://rov-seven.vercel.app/admin
```

ฟีเจอร์ที่มี: ดู/ค้นหา/กรองใบสมัคร, เปิดสมาชิก, อนุมัติ/ปฏิเสธ, export CSV และแก้ชื่อ/บทบาท/รูปผู้จัดทำ
