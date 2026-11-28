import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { CompatibilityInteraction } from '../../../src/domain/entities/Participant.js';
import { addCompatibilityCheck } from '../../_lib/db.js';
import { getParam, parseRequestBody, sendError, sendJson } from '../../_lib/http.js';
import {
  extractClientIp,
  secondaryWriteLimiter,
  validateCompatibilityPayload,
} from '../../_lib/security.js';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  try {
    if (req.method !== 'POST') {
      sendError(res, 405, `Método ${req.method ?? ''} não permitido.`);
      return;
    }

    const ip = extractClientIp(req);
    const rate = secondaryWriteLimiter.check(`compat:${ip}`);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      sendError(res, 429, 'Muitas requisições seguidas. Aguarde alguns segundos.');
      return;
    }

    const id = getParam(req, 'id');
    const body = parseRequestBody<CompatibilityInteraction>(req);

    if (!id || id.length > 64) {
      sendError(res, 400, 'ID do participante inválido.');
      return;
    }

    const validation = validateCompatibilityPayload(body);
    if (!validation.valid) {
      sendError(
        res,
        validation.status ?? 400,
        validation.error ?? 'Dados de compatibilidade inválidos.'
      );
      return;
    }

    const updated = await addCompatibilityCheck(id, {
      ...body,
      partnerName: body.partnerName?.trim() || undefined,
      checkedAt: body.checkedAt || new Date().toISOString(),
    });
    if (!updated) {
      sendError(res, 404, 'Participante não encontrado.');
      return;
    }

    sendJson(res, 200, updated);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erro ao registrar compatibilidade.';
    sendError(res, 500, message);
  }
}
