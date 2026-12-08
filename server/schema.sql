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
