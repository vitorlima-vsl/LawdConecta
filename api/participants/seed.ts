import type { VercelRequest, VercelResponse } from '@vercel/node';
import { resetSeedParticipants } from '../_lib/db.js';
import { sendError, sendJson } from '../_lib/http.js';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  try {
    if (req.method !== 'POST') {
      sendError(res, 405, `Método ${req.method ?? ''} não permitido.`);
      return;
    }

    const seeded = await resetSeedParticipants();
    sendJson(res, 200, seeded);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erro ao restaurar os 10 demos.';
    sendError(res, 500, message);
  }
}
