import type { ParticipantRepository } from '../../domain/repositories/ParticipantRepository';
import { HttpApiParticipantRepository } from './HttpApiParticipantRepository';
import { LocalStorageParticipantRepository } from './LocalStorageParticipantRepository';

export type DataSourceMode = 'localStorage' | 'api';

export function getActiveDataSourceMode(): DataSourceMode {
  const envMode =
    typeof import.meta !== 'undefined' ? import.meta.env?.VITE_DATA_SOURCE : undefined;
  return envMode === 'api' ? 'api' : 'localStorage';
}

export function createParticipantRepository(): ParticipantRepository {
  const mode = getActiveDataSourceMode();

  if (mode === 'api') {
    const baseUrl =
      (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
      '/api/participants';
    return new HttpApiParticipantRepository(baseUrl);
  }

  return new LocalStorageParticipantRepository();
}
