-- ============================================================================
-- LAWD no Café com Case À MESA — PostgreSQL Schema (Neon / Vercel Postgres)
-- ============================================================================
-- Note: The Vercel Serverless API (`api/_lib/db.ts`) runs these statements
-- automatically on the first request (`CREATE TABLE IF NOT EXISTS`), so manual
-- execution is optional.

CREATE TABLE IF NOT EXISTS stand_settings (
  key VARCHAR(64) PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS participants (
  id VARCHAR(64) PRIMARY KEY,
  registration_number INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Identificação (Stand)
  full_name VARCHAR(80) NOT NULL,
  age SMALLINT NOT NULL CHECK (age >= 10 AND age <= 110),
  contact VARCHAR(100),
  institution VARCHAR(40) NOT NULL,
  area VARCHAR(60) NOT NULL,
  course_detail VARCHAR(80),
  interests TEXT[] NOT NULL DEFAULT '{}',
  knew_lawd_before VARCHAR(20) NOT NULL CHECK (knew_lawd_before IN ('sim', 'ouvi_falar', 'nao')),
  wants_lawd_updates BOOLEAN NOT NULL DEFAULT TRUE,

  -- Respostas & Resultado do Quiz
  answers JSONB NOT NULL,
  result JSONB NOT NULL,
  primary_ingredients TEXT[] NOT NULL,
  secondary_ingredient VARCHAR(20),
  is_tie BOOLEAN NOT NULL DEFAULT FALSE,

  -- Avaliação da Experiência & Feedback (Briefing Seção 2)
  event_rating SMALLINT CHECK (event_rating >= 1 AND event_rating <= 5),
  event_feedback TEXT,
  feedback_at TIMESTAMPTZ,

  is_seed_data BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS compatibility_checks (
  id BIGSERIAL PRIMARY KEY,
  participant_id VARCHAR(64) NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  partner_ingredient_id VARCHAR(20) NOT NULL,
  partner_name VARCHAR(80),
  percentage SMALLINT NOT NULL CHECK (percentage >= 0 AND percentage <= 100),
  label VARCHAR(60) NOT NULL,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_participants_reg_num ON participants (registration_number ASC);
CREATE INDEX IF NOT EXISTS idx_participants_created_at ON participants (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_participants_institution ON participants (institution);
CREATE INDEX IF NOT EXISTS idx_participants_seed ON participants (is_seed_data);
CREATE INDEX IF NOT EXISTS idx_compat_participant ON compatibility_checks (participant_id);
