import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { Participant } from '../../src/domain/entities/Participant.js';
import { evaluateQuiz } from '../../src/domain/services/quizEngine.js';
import {
  clearParticipants,
  listParticipants,
  saveParticipant,
} from '../_lib/db.js';
import { parseRequestBody, sendError, sendJson } from '../_lib/http.js';
import {
  extractClientIp,
  submitParticipantLimiter,
  validateParticipantPayload,
} from '../_lib/security.js';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  try {
    if (req.method === 'GET') {
      const participants = await listParticipants();
      sendJson(res, 200, participants);
      return;
    }

    if (req.method === 'POST') {
      const ip = extractClientIp(req);
      const rate = submitParticipantLimiter.check(ip);
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSeconds));
        sendError(
          res,
          429,
          'Muitas tentativas seguidas. Aguarde alguns segundos e tente novamente.'
        );
        return;
      }

      const body = parseRequestBody<Participant>(req);
      const validation = validateParticipantPayload(body);
      if (!validation.valid) {
        sendError(
          res,
          validation.status ?? 400,
          validation.error ?? 'Payload de participante inválido.'
        );
        return;
      }

      // Recalculate result authoritatively on server from validated answers
      const sanitizedParticipant: Participant = {
        ...body,
        identification: {
          ...body.identification,
          fullName: body.identification.fullName.trim(),
          contact: body.identification.contact?.trim() || undefined,
          courseDetail: body.identification.courseDetail?.trim() || undefined,
        },
        result: evaluateQuiz(body.answers),
        compatibilityChecks: [],
        isSeedData: false,
      };

      const saved = await saveParticipant(sanitizedParticipant);
      sendJson(res, 201, saved);
      return;
    }

    if (req.method === 'DELETE') {
      await clearParticipants();
      sendJson(res, 200, { ok: true });
      return;
    }

    sendError(res, 405, `Método ${req.method ?? ''} não permitido.`);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erro interno ao acessar o banco de dados.';
    sendError(res, 500, message);
  }
}
