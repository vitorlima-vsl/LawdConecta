import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { Participant } from '../../src/domain/entities/Participant';
import {
  clearParticipants,
  listParticipants,
  saveParticipant,
} from '../_lib/db';
import { parseRequestBody, sendError, sendJson } from '../_lib/http';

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
      const body = parseRequestBody<Participant>(req);
      if (!body || !body.id || !body.identification || !body.answers || !body.result) {
        sendError(res, 400, 'Payload de participante inválido ou incompleto.');
        return;
      }
      const saved = await saveParticipant(body);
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
