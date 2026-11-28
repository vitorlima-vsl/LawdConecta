import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { EventFeedback } from '../../../src/domain/entities/Participant';
import { saveParticipantFeedback } from '../../_lib/db';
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
    const body = parseRequestBody<EventFeedback>(req);

    if (!id || !body || body.rating < 1 || body.rating > 5) {
      sendError(res, 400, 'Nota de avaliação inválida (use de 1 a 5).');
      return;
    }

    const updated = await saveParticipantFeedback(id, body);
    if (!updated) {
      sendError(res, 404, 'Participante não encontrado.');
      return;
    }

    sendJson(res, 200, updated);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erro ao salvar feedback.';
    sendError(res, 500, message);
  }
}
