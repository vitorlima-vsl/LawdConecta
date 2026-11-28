import { neon } from '@neondatabase/serverless';
import type { IngredientId } from '../../src/domain/entities/Ingredient.js';
import type {
  AcademicArea,
  CompatibilityInteraction,
  EventFeedback,
  InstitutionType,
  InterestTag,
  LawdAwareness,
  Participant,
  QuizAnswers,
} from '../../src/domain/entities/Participant.js';
import type { QuizEvaluationResult } from '../../src/domain/entities/QuizResult.js';
import { buildSeedParticipants } from '../../src/infrastructure/persistence/seedParticipants.js';
import { MAX_TOTAL_PARTICIPANTS } from './security.js';

type SqlClient = ReturnType<typeof neon>;

let cachedClient: SqlClient | null = null;
let initializedPromise: Promise<void> | null = null;

function resolveConnectionString(): string | undefined {
  const direct =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    process.env.STORAGE_URL ||
    process.env.STORAGE_DATABASE_URL ||
    process.env.STORAGE_POSTGRES_URL;

  if (direct) return direct;

  // Fallback for any custom prefix configured in Vercel Storage (e.g. MYPREFIX_DATABASE_URL)
  for (const [key, value] of Object.entries(process.env)) {
    if (
      value &&
      value.startsWith('postgres') &&
      (key.endsWith('_DATABASE_URL') ||
        key.endsWith('_POSTGRES_URL') ||
        key.endsWith('_URL'))
    ) {
      return value;
    }
  }

  return undefined;
}

function getSql(): SqlClient {
  const connectionString = resolveConnectionString();

  if (!connectionString) {
    throw new Error(
      'Variável DATABASE_URL não encontrada. Conecte o banco Neon (Postgres) na aba Storage da Vercel.'
    );
  }

  if (!cachedClient) {
    cachedClient = neon(connectionString);
  }
  return cachedClient;
}

interface ParticipantRow {
  id: string;
  registration_number: number;
  created_at: string | Date;
  full_name: string;
  age: number;
  contact: string | null;
  institution: string;
  area: string;
  course_detail: string | null;
  interests: string[];
  knew_lawd_before: string;
  wants_lawd_updates: boolean;
  answers: QuizAnswers;
  result: QuizEvaluationResult;
  event_rating: number | null;
  event_feedback: string | null;
  feedback_at: string | Date | null;
  is_seed_data: boolean;
}

interface CompatibilityRow {
  participant_id: string;
  partner_ingredient_id: string;
  partner_name: string | null;
  percentage: number;
  label: string;
  checked_at: string | Date;
}

function toIsoString(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapRowsToParticipants(
  rows: ParticipantRow[],
  compatRows: CompatibilityRow[]
): Participant[] {
  const checksByParticipant = new Map<string, CompatibilityInteraction[]>();

  for (const row of compatRows) {
    const list = checksByParticipant.get(row.participant_id) ?? [];
    list.push({
      partnerIngredientId: row.partner_ingredient_id as IngredientId,
      partnerName: row.partner_name ?? undefined,
      percentage: Number(row.percentage),
      label: row.label,
      checkedAt: toIsoString(row.checked_at),
    });
    checksByParticipant.set(row.participant_id, list);
  }

  return rows.map((row) => {
    const feedback: EventFeedback | undefined =
      row.event_rating && row.feedback_at
        ? {
            rating: row.event_rating as 1 | 2 | 3 | 4 | 5,
            comment: row.event_feedback ?? undefined,
            submittedAt: toIsoString(row.feedback_at),
          }
        : undefined;

    return {
      id: row.id,
      registrationNumber: Number(row.registration_number),
      createdAt: toIsoString(row.created_at),
      identification: {
        fullName: row.full_name,
        age: Number(row.age),
        contact: row.contact ?? undefined,
        institution: row.institution as InstitutionType,
        area: row.area as AcademicArea,
        courseDetail: row.course_detail ?? undefined,
        interests: (row.interests ?? []) as InterestTag[],
        knewLawdBefore: row.knew_lawd_before as LawdAwareness,
        wantsLawdUpdates: Boolean(row.wants_lawd_updates),
      },
      answers: row.answers,
      result: row.result,
      compatibilityChecks: checksByParticipant.get(row.id) ?? [],
      feedback,
      isSeedData: Boolean(row.is_seed_data),
    };
  });
}

async function insertParticipantRow(
  sql: SqlClient,
  participant: Participant
): Promise<void> {
  await sql`
    INSERT INTO participants (
      id,
      registration_number,
      created_at,
      full_name,
      age,
      contact,
      institution,
      area,
      course_detail,
      interests,
      knew_lawd_before,
      wants_lawd_updates,
      answers,
      result,
      primary_ingredients,
      secondary_ingredient,
      is_tie,
      event_rating,
      event_feedback,
      feedback_at,
      is_seed_data
    ) VALUES (
      ${participant.id},
      ${participant.registrationNumber},
      ${participant.createdAt},
      ${participant.identification.fullName},
      ${participant.identification.age},
      ${participant.identification.contact ?? null},
      ${participant.identification.institution},
      ${participant.identification.area},
      ${participant.identification.courseDetail ?? null},
      ${participant.identification.interests as string[]},
      ${participant.identification.knewLawdBefore},
      ${participant.identification.wantsLawdUpdates},
      ${JSON.stringify(participant.answers)}::jsonb,
      ${JSON.stringify(participant.result)}::jsonb,
      ${participant.result.primaryIngredients as string[]},
      ${participant.result.secondaryIngredient ?? null},
      ${participant.result.isTie},
      ${participant.feedback?.rating ?? null},
      ${participant.feedback?.comment ?? null},
      ${participant.feedback?.submittedAt ?? null},
      ${Boolean(participant.isSeedData)}
    )
    ON CONFLICT (id) DO UPDATE SET
      registration_number = EXCLUDED.registration_number,
      full_name = EXCLUDED.full_name,
      age = EXCLUDED.age,
      contact = EXCLUDED.contact,
      institution = EXCLUDED.institution,
      area = EXCLUDED.area,
      course_detail = EXCLUDED.course_detail,
      interests = EXCLUDED.interests,
      knew_lawd_before = EXCLUDED.knew_lawd_before,
      wants_lawd_updates = EXCLUDED.wants_lawd_updates,
      answers = EXCLUDED.answers,
      result = EXCLUDED.result,
      primary_ingredients = EXCLUDED.primary_ingredients,
      secondary_ingredient = EXCLUDED.secondary_ingredient,
      is_tie = EXCLUDED.is_tie,
      event_rating = EXCLUDED.event_rating,
      event_feedback = EXCLUDED.event_feedback,
      feedback_at = EXCLUDED.feedback_at,
      is_seed_data = EXCLUDED.is_seed_data
  `;

  for (const check of participant.compatibilityChecks) {
    await sql`
      INSERT INTO compatibility_checks (
        participant_id,
        partner_ingredient_id,
        partner_name,
        percentage,
        label,
        checked_at
      ) VALUES (
        ${participant.id},
        ${check.partnerIngredientId},
        ${check.partnerName ?? null},
        ${check.percentage},
        ${check.label},
        ${check.checkedAt}
      )
    `;
  }
}

/**
 * Automatically creates tables and seeds the 10 demo participants on first use.
 */
export async function ensureDatabaseReady(): Promise<void> {
  if (initializedPromise) {
    return initializedPromise;
  }

  initializedPromise = (async () => {
    const sql = getSql();

    await sql`
      CREATE TABLE IF NOT EXISTS stand_settings (
        key VARCHAR(64) PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS participants (
        id VARCHAR(64) PRIMARY KEY,
        registration_number INTEGER NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        full_name VARCHAR(80) NOT NULL,
        age SMALLINT NOT NULL CHECK (age >= 10 AND age <= 110),
        contact VARCHAR(100),
        institution VARCHAR(40) NOT NULL,
        area VARCHAR(60) NOT NULL,
        course_detail VARCHAR(80),
        interests TEXT[] NOT NULL DEFAULT '{}',
        knew_lawd_before VARCHAR(20) NOT NULL CHECK (knew_lawd_before IN ('sim', 'ouvi_falar', 'nao')),
        wants_lawd_updates BOOLEAN NOT NULL DEFAULT TRUE,
        answers JSONB NOT NULL,
        result JSONB NOT NULL,
        primary_ingredients TEXT[] NOT NULL,
        secondary_ingredient VARCHAR(20),
        is_tie BOOLEAN NOT NULL DEFAULT FALSE,
        event_rating SMALLINT CHECK (event_rating >= 1 AND event_rating <= 5),
        event_feedback TEXT,
        feedback_at TIMESTAMPTZ,
        is_seed_data BOOLEAN NOT NULL DEFAULT FALSE
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS compatibility_checks (
        id BIGSERIAL PRIMARY KEY,
        participant_id VARCHAR(64) NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
        partner_ingredient_id VARCHAR(20) NOT NULL,
        partner_name VARCHAR(80),
        percentage SMALLINT NOT NULL CHECK (percentage >= 0 AND percentage <= 100),
        label VARCHAR(60) NOT NULL,
        checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      INSERT INTO stand_settings (key, value)
      VALUES ('demos_enabled', 'true')
      ON CONFLICT (key) DO NOTHING
    `;

    const seededRows = (await sql`
      SELECT value FROM stand_settings WHERE key = 'seeded_v1'
    `) as Array<{ value: string }>;

    if (seededRows.length === 0) {
      const existingCount = (await sql`
        SELECT COUNT(*)::int AS total FROM participants
      `) as Array<{ total: number }>;

      if ((existingCount[0]?.total ?? 0) === 0) {
        const seeds = buildSeedParticipants();
        for (const seed of seeds) {
          await insertParticipantRow(sql, seed);
        }
      }

      await sql`
        INSERT INTO stand_settings (key, value)
        VALUES ('seeded_v1', 'true')
        ON CONFLICT (key) DO NOTHING
      `;
    }
  })().catch((err) => {
    initializedPromise = null;
    throw err;
  });

  return initializedPromise;
}

export async function getDemosEnabled(): Promise<boolean> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = (await sql`
    SELECT value FROM stand_settings WHERE key = 'demos_enabled'
  `) as Array<{ value: string }>;

  if (rows.length === 0) return true;
  return rows[0].value === 'true';
}

export async function setDemosEnabled(enabled: boolean): Promise<boolean> {
  await ensureDatabaseReady();
  const sql = getSql();

  await sql`
    INSERT INTO stand_settings (key, value, updated_at)
    VALUES ('demos_enabled', ${enabled ? 'true' : 'false'}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;

  if (enabled) {
    const seedCountRows = (await sql`
      SELECT COUNT(*)::int AS total FROM participants WHERE is_seed_data = TRUE
    `) as Array<{ total: number }>;

    if ((seedCountRows[0]?.total ?? 0) === 0) {
      const seeds = buildSeedParticipants();
      for (const seed of seeds) {
        await insertParticipantRow(sql, seed);
      }
    }

    const maxSeedRows = (await sql`
      SELECT COALESCE(MAX(registration_number), 0)::int AS max_num
      FROM participants
      WHERE is_seed_data = TRUE
    `) as Array<{ max_num: number }>;

    const baseOffset = maxSeedRows[0]?.max_num ?? 0;
    const realRows = (await sql`
      SELECT id FROM participants
      WHERE is_seed_data = FALSE
      ORDER BY created_at ASC, id ASC
    `) as Array<{ id: string }>;

    for (let i = 0; i < realRows.length; i++) {
      await sql`
        UPDATE participants
        SET registration_number = ${baseOffset + i + 1}
        WHERE id = ${realRows[i].id}
      `;
    }
  } else {
    const realRows = (await sql`
      SELECT id FROM participants
      WHERE is_seed_data = FALSE
      ORDER BY created_at ASC, id ASC
    `) as Array<{ id: string }>;

    for (let i = 0; i < realRows.length; i++) {
      await sql`
        UPDATE participants
        SET registration_number = ${i + 1}
        WHERE id = ${realRows[i].id}
      `;
    }
  }

  return enabled;
}

export async function listParticipants(): Promise<Participant[]> {
  await ensureDatabaseReady();
  const sql = getSql();
  const demosEnabled = await getDemosEnabled();

  const rows = (demosEnabled
    ? await sql`
        SELECT * FROM participants
        ORDER BY created_at DESC, registration_number DESC
      `
    : await sql`
        SELECT * FROM participants
        WHERE is_seed_data = FALSE
        ORDER BY created_at DESC, registration_number DESC
      `) as ParticipantRow[];

  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id);
  const compatRows = (await sql`
    SELECT participant_id, partner_ingredient_id, partner_name, percentage, label, checked_at
    FROM compatibility_checks
    WHERE participant_id = ANY(${ids})
    ORDER BY checked_at DESC
  `) as CompatibilityRow[];

  return mapRowsToParticipants(rows, compatRows);
}

export async function getParticipantById(id: string): Promise<Participant | null> {
  await ensureDatabaseReady();
  const sql = getSql();
  const demosEnabled = await getDemosEnabled();

  const rows = (demosEnabled
    ? await sql`SELECT * FROM participants WHERE id = ${id} LIMIT 1`
    : await sql`SELECT * FROM participants WHERE id = ${id} AND is_seed_data = FALSE LIMIT 1`) as ParticipantRow[];

  if (rows.length === 0) return null;

  const compatRows = (await sql`
    SELECT participant_id, partner_ingredient_id, partner_name, percentage, label, checked_at
    FROM compatibility_checks
    WHERE participant_id = ${id}
    ORDER BY checked_at DESC
  `) as CompatibilityRow[];

  return mapRowsToParticipants(rows, compatRows)[0] ?? null;
}

export async function saveParticipant(
  participant: Participant
): Promise<Participant> {
  await ensureDatabaseReady();
  const sql = getSql();
  const demosEnabled = await getDemosEnabled();

  const existing = (await sql`
    SELECT registration_number FROM participants WHERE id = ${participant.id} LIMIT 1
  `) as Array<{ registration_number: number }>;

  let registrationNumber = participant.registrationNumber;

  if (existing.length > 0) {
    registrationNumber = Number(existing[0].registration_number);
  } else {
    // Hard safety cap against unbounded spam storage growth
    const totalRows = (await sql`
      SELECT COUNT(*)::int AS total FROM participants
    `) as Array<{ total: number }>;
    if ((totalRows[0]?.total ?? 0) >= MAX_TOTAL_PARTICIPANTS) {
      throw new Error(
        'Limite máximo de cadastros do evento atingido com segurança.'
      );
    }

    // Authoritative sequential registration_number on the server (concurrency-safe for multiple phones!)
    const maxRows = (demosEnabled
      ? await sql`SELECT COALESCE(MAX(registration_number), 0)::int AS max_num FROM participants`
      : await sql`SELECT COALESCE(MAX(registration_number), 0)::int AS max_num FROM participants WHERE is_seed_data = FALSE`) as Array<{
      max_num: number;
    }>;
    registrationNumber = (maxRows[0]?.max_num ?? 0) + 1;
  }

  const normalized: Participant = {
    ...participant,
    registrationNumber,
  };

  await insertParticipantRow(sql, normalized);
  return (await getParticipantById(normalized.id)) ?? normalized;
}

export async function addCompatibilityCheck(
  participantId: string,
  interaction: CompatibilityInteraction
): Promise<Participant | null> {
  await ensureDatabaseReady();
  const sql = getSql();

  const exists = (await sql`
    SELECT id FROM participants WHERE id = ${participantId} LIMIT 1
  `) as Array<{ id: string }>;

  if (exists.length === 0) return null;

  await sql`
    INSERT INTO compatibility_checks (
      participant_id,
      partner_ingredient_id,
      partner_name,
      percentage,
      label,
      checked_at
    ) VALUES (
      ${participantId},
      ${interaction.partnerIngredientId},
      ${interaction.partnerName ?? null},
      ${interaction.percentage},
      ${interaction.label},
      ${interaction.checkedAt}
    )
  `;

  return getParticipantById(participantId);
}

export async function saveParticipantFeedback(
  participantId: string,
  feedback: EventFeedback
): Promise<Participant | null> {
  await ensureDatabaseReady();
  const sql = getSql();

  const updated = (await sql`
    UPDATE participants
    SET
      event_rating = ${feedback.rating},
      event_feedback = ${feedback.comment ?? null},
      feedback_at = ${feedback.submittedAt}
    WHERE id = ${participantId}
    RETURNING id
  `) as Array<{ id: string }>;

  if (updated.length === 0) return null;
  return getParticipantById(participantId);
}

export async function deleteParticipantById(id: string): Promise<boolean> {
  await ensureDatabaseReady();
  const sql = getSql();

  const deleted = (await sql`
    DELETE FROM participants WHERE id = ${id} RETURNING id
  `) as Array<{ id: string }>;

  return deleted.length > 0;
}

export async function clearParticipants(): Promise<void> {
  await ensureDatabaseReady();
  const sql = getSql();
  const demosEnabled = await getDemosEnabled();

  if (demosEnabled) {
    await sql`DELETE FROM participants`;
  } else {
    // Preserve hidden demos if admin later re-enables them
    await sql`DELETE FROM participants WHERE is_seed_data = FALSE`;
  }
}

export async function resetSeedParticipants(): Promise<Participant[]> {
  await ensureDatabaseReady();
  const sql = getSql();

  await sql`DELETE FROM participants`;
  await sql`
    INSERT INTO stand_settings (key, value, updated_at)
    VALUES ('demos_enabled', 'true', NOW())
    ON CONFLICT (key) DO UPDATE SET value = 'true', updated_at = NOW()
  `;

  const seeds = buildSeedParticipants();
  for (const seed of seeds) {
    await insertParticipantRow(sql, seed);
  }

  return listParticipants();
}
