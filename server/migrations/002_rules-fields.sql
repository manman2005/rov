-- The previous MVP stored a faculty string, so it cannot recover an education level.
-- Existing local rows are test data; default them to the documented upper-secondary path for review.
ALTER TABLE teams RENAME COLUMN faculty TO education_level;
ALTER TABLE teams ADD COLUMN IF NOT EXISTS team_type TEXT;
UPDATE teams
SET education_level = CASE
  WHEN education_level ILIKE '%ปวช%' THEN 'vocational'
  ELSE 'upper-secondary'
END
WHERE education_level NOT IN ('upper-secondary', 'vocational');
UPDATE teams SET team_type = 'school' WHERE team_type IS NULL;
ALTER TABLE teams ALTER COLUMN team_type SET NOT NULL;
ALTER TABLE teams ADD CONSTRAINT teams_team_type_check CHECK (team_type IN ('school', 'independent'));
ALTER TABLE teams ADD CONSTRAINT teams_education_level_check CHECK (education_level IN ('upper-secondary', 'vocational'));
