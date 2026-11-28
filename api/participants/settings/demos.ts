import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDemosEnabled, setDemosEnabled } from '../../_lib/db.js';
import { parseRequestBody, sendError, sendJson } from '../../_lib/http.js';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  try {
    if (req.method === 'GET') {
      const enabled = await getDemosEnabled();
      sendJson(res, 200, { enabled });
      return;
    }

    if (req.method === 'PUT') {
      const body = parseRequestBody<{ enabled?: boolean }>(req);
      if (typeof body?.enabled !== 'boolean') {
        sendError(res, 400, 'Campo "enabled" (boolean) é obrigatório.');
        return;
      }
      const enabled = await setDemosEnabled(body.enabled);
      sendJson(res, 200, { enabled });
      return;
    }

    sendError(res, 405, `Método ${req.method ?? ''} não permitido.`);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erro ao atualizar configuração de demos.';
    sendError(res, 500, message);
  }
}
