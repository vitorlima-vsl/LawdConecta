import type { VercelRequest, VercelResponse } from '@vercel/node';
import { deleteParticipantById, getParticipantById } from '../_lib/db.js';
import { getParam, sendError, sendJson } from '../_lib/http.js';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  try {
    const id = getParam(req, 'id');
    if (!id) {
      sendError(res, 400, 'Parâmetro "id" é obrigatório.');
      return;
    }

    if (req.method === 'GET') {
      const participant = await getParticipantById(id);
      if (!participant) {
        sendError(res, 404, 'Participante não encontrado.');
        return;
      }
      sendJson(res, 200, participant);
      return;
    }

    if (req.method === 'DELETE') {
      const deleted = await deleteParticipantById(id);
      sendJson(res, 200, { deleted });
      return;
    }

    sendError(res, 405, `Método ${req.method ?? ''} não permitido.`);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erro ao processar participante.';
    sendError(res, 500, message);
  }
}
