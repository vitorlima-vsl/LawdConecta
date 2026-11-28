import type { VercelRequest } from '@vercel/node';
import { INGREDIENT_IDS, type IngredientId } from '../../src/domain/entities/Ingredient.js';
import type {
  AcademicArea,
  CompatibilityInteraction,
  EventFeedback,
  InstitutionType,
  LawdAwareness,
  Participant,
} from '../../src/domain/entities/Participant.js';
import { validateQuizAnswers } from '../../src/domain/services/quizEngine.js';

export const MAX_PAYLOAD_BYTES = 16 * 1024; // 16 KB ceiling per request
export const MAX_TOTAL_PARTICIPANTS = 5_000;

const ALLOWED_INSTITUTIONS = new Set<InstitutionType>([
  'UFS',
  'UNIT',
  'Outra IES',
  'Mercado / Comunidade',
]);

const ALLOWED_AREAS = new Set<AcademicArea>([
  'Comunicação Social',
  'Ciências Humanas',
  'Ciências da Natureza / Saúde',
  'Tecnologia / Exatas',
  'Outra Área',
]);

const ALLOWED_AWARENESS = new Set<LawdAwareness>(['sim', 'ouvi_falar', 'nao']);
const ALLOWED_INGREDIENTS = new Set<string>(INGREDIENT_IDS);

export interface RateLimitConfig {
  readonly maxRequests: number;
  readonly windowMs: number;
  readonly now?: () => number;
}

export interface RateLimitCheck {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

export interface RateLimiter {
  check(key: string): RateLimitCheck;
  reset(): void;
}

/**
 * Lightweight in-memory sliding-window rate limiter against automated spam bursts.
 * Intentionally generous so shared stand tablets / university Wi-Fi never block real visitors,
 * and NEVER blocks based on duplicate names, emails, or phone numbers.
 */
export function createSlidingWindowRateLimiter(
  config: RateLimitConfig
): RateLimiter {
  const buckets = new Map<string, number[]>();
  const getNow = config.now ?? (() => Date.now());

  return {
    check(key: string): RateLimitCheck {
      const now = getNow();
      const windowStart = now - config.windowMs;
      const existing = buckets.get(key) ?? [];
      const active = existing.filter((ts) => ts > windowStart);

      if (active.length >= config.maxRequests) {
        const oldestActive = active[0];
        const retryAfterMs = Math.max(oldestActive + config.windowMs - now, 1000);
        buckets.set(key, active);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }

      active.push(now);
      buckets.set(key, active);

      // Periodic memory hygiene if map grows large under distributed bot traffic
      if (buckets.size > 2_000) {
        for (const [bucketKey, timestamps] of buckets.entries()) {
          if (timestamps.every((ts) => ts <= windowStart)) {
            buckets.delete(bucketKey);
          }
        }
      }

      return {
        allowed: true,
        remaining: Math.max(config.maxRequests - active.length, 0),
        retryAfterSeconds: 0,
      };
    },

    reset(): void {
      buckets.clear();
    },
  };
}

// Generous stand-safe limiters (multiple phones sharing UFS Wi-Fi stay well below these)
export const submitParticipantLimiter = createSlidingWindowRateLimiter({
  maxRequests: 25,
  windowMs: 60_000,
});

export const secondaryWriteLimiter = createSlidingWindowRateLimiter({
  maxRequests: 60,
  windowMs: 60_000,
});

export function extractClientIp(req: Pick<VercelRequest, 'headers' | 'socket'>): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim().length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export interface ValidationCheckResult {
  readonly valid: boolean;
  readonly status?: number;
  readonly error?: string;
}

export function validatePayloadByteSize(
  payload: unknown,
  maxBytes = MAX_PAYLOAD_BYTES
): ValidationCheckResult {
  let byteLength = 0;
  if (typeof payload === 'string') {
    byteLength = Buffer.byteLength(payload, 'utf8');
  } else {
    try {
      byteLength = Buffer.byteLength(JSON.stringify(payload ?? ''), 'utf8');
    } catch {
      return { valid: false, status: 400, error: 'Corpo JSON inválido.' };
    }
  }

  if (byteLength > maxBytes) {
    return {
      valid: false,
      status: 413,
      error: `Payload excede o limite máximo permitido (${Math.round(maxBytes / 1024)} KB).`,
    };
  }

  return { valid: true };
}

/**
 * Validates structure, types, and maximum string lengths for a new participant.
 * Explicitly allows identical names, emails, or phone numbers across different submissions.
 */
export function validateParticipantPayload(
  body: Partial<Participant> | null | undefined
): ValidationCheckResult {
  const sizeCheck = validatePayloadByteSize(body);
  if (!sizeCheck.valid) return sizeCheck;

  if (!body || typeof body !== 'object') {
    return { valid: false, status: 400, error: 'Dados do participante ausentes.' };
  }

  if (typeof body.id !== 'string' || body.id.trim().length === 0 || body.id.length > 64) {
    return { valid: false, status: 400, error: 'ID do participante inválido.' };
  }

  const idf = body.identification;
  if (!idf || typeof idf !== 'object') {
    return { valid: false, status: 400, error: 'Identificação ausente.' };
  }

  if (
    typeof idf.fullName !== 'string' ||
    idf.fullName.trim().length < 2 ||
    idf.fullName.trim().length > 80
  ) {
    return {
      valid: false,
      status: 400,
      error: 'Nome deve ter entre 2 e 80 caracteres.',
    };
  }

  if (
    typeof idf.age !== 'number' ||
    !Number.isInteger(idf.age) ||
    idf.age < 10 ||
    idf.age > 110
  ) {
    return {
      valid: false,
      status: 400,
      error: 'Idade deve ser um número inteiro entre 10 e 110.',
    };
  }

  if (
    idf.contact !== undefined &&
    (typeof idf.contact !== 'string' || idf.contact.length > 100)
  ) {
    return {
      valid: false,
      status: 400,
      error: 'Contato deve ter no máximo 100 caracteres.',
    };
  }

  if (!ALLOWED_INSTITUTIONS.has(idf.institution)) {
    return { valid: false, status: 400, error: 'Instituição inválida.' };
  }

  if (!ALLOWED_AREAS.has(idf.area)) {
    return { valid: false, status: 400, error: 'Área acadêmica inválida.' };
  }

  if (
    idf.courseDetail !== undefined &&
    (typeof idf.courseDetail !== 'string' || idf.courseDetail.length > 80)
  ) {
    return {
      valid: false,
      status: 400,
      error: 'Curso/detalhe deve ter no máximo 80 caracteres.',
    };
  }

  if (
    !Array.isArray(idf.interests) ||
    idf.interests.length === 0 ||
    idf.interests.length > 10 ||
    idf.interests.some((item) => typeof item !== 'string' || item.length > 60)
  ) {
    return {
      valid: false,
      status: 400,
      error: 'Lista de interesses inválida.',
    };
  }

  if (!ALLOWED_AWARENESS.has(idf.knewLawdBefore)) {
    return {
      valid: false,
      status: 400,
      error: 'Campo de conhecimento prévio da LAWD inválido.',
    };
  }

  if (!body.answers || typeof body.answers !== 'object') {
    return { valid: false, status: 400, error: 'Respostas do quiz ausentes.' };
  }

  const answerValidation = validateQuizAnswers(body.answers);
  if (!answerValidation.valid) {
    return {
      valid: false,
      status: 400,
      error: 'Respostas do quiz inválidas ou incompletas.',
    };
  }

  return { valid: true };
}

export function validateFeedbackPayload(
  body: Partial<EventFeedback> | null | undefined
): ValidationCheckResult {
  const sizeCheck = validatePayloadByteSize(body, 4 * 1024);
  if (!sizeCheck.valid) return sizeCheck;

  if (
    !body ||
    typeof body.rating !== 'number' ||
    !Number.isInteger(body.rating) ||
    body.rating < 1 ||
    body.rating > 5
  ) {
    return {
      valid: false,
      status: 400,
      error: 'A nota deve ser um número inteiro de 1 a 5.',
    };
  }

  if (
    body.comment !== undefined &&
    (typeof body.comment !== 'string' || body.comment.length > 300)
  ) {
    return {
      valid: false,
      status: 400,
      error: 'O comentário deve ter no máximo 300 caracteres.',
    };
  }

  return { valid: true };
}

export function validateCompatibilityPayload(
  body: Partial<CompatibilityInteraction> | null | undefined
): ValidationCheckResult {
  const sizeCheck = validatePayloadByteSize(body, 4 * 1024);
  if (!sizeCheck.valid) return sizeCheck;

  if (
    !body ||
    typeof body.partnerIngredientId !== 'string' ||
    !ALLOWED_INGREDIENTS.has(body.partnerIngredientId as IngredientId)
  ) {
    return {
      valid: false,
      status: 400,
      error: 'Ingrediente do parceiro inválido.',
    };
  }

  if (
    body.partnerName !== undefined &&
    (typeof body.partnerName !== 'string' || body.partnerName.length > 80)
  ) {
    return {
      valid: false,
      status: 400,
      error: 'Nome do parceiro deve ter no máximo 80 caracteres.',
    };
  }

  if (
    typeof body.percentage !== 'number' ||
    !Number.isInteger(body.percentage) ||
    body.percentage < 0 ||
    body.percentage > 100
  ) {
    return {
      valid: false,
      status: 400,
      error: 'Percentual de compatibilidade inválido.',
    };
  }

  if (
    typeof body.label !== 'string' ||
    body.label.trim().length === 0 ||
    body.label.length > 60
  ) {
    return {
      valid: false,
      status: 400,
      error: 'Classificação de compatibilidade inválida.',
    };
  }

  return { valid: true };
}
