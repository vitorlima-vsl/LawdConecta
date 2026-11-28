import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { CompatibilityInteraction } from '../../../src/domain/entities/Participant';
import { addCompatibilityCheck } from '../../_lib/db';
import { getParam, parseRequestBody, sendError, sendJson } from '../../_lib/http';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  try {
    if (req.method !== 'POST') {
      sendError(res, 405, `Método ${req.method ?? ''} não permitido.`);
      return;
    }

    const id = getParam(req, 'id');
    const body = parseRequestBody<CompatibilityInteraction>(req);

    if (!id || !body?.partnerIngredientId || typeof body.percentage !== 'number') {
      sendError(res, 400, 'Dados de compatibilidade inválidos.');
      return;
    }

    const updated = await addCompatibilityCheck(id, body);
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
