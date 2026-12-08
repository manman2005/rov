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
