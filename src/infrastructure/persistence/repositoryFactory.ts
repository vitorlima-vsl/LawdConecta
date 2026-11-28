import type {
  CompatibilityInteraction,
  EventFeedback,
  Participant,
} from '../../domain/entities/Participant';
import type { ParticipantRepository } from '../../domain/repositories/ParticipantRepository';
import { HttpApiParticipantRepository } from './HttpApiParticipantRepository';

export type DataSourceMode = 'localStorage' | 'api';

export function getActiveDataSourceMode(): DataSourceMode {
  const envMode =
    typeof import.meta !== 'undefined' ? import.meta.env?.VITE_DATA_SOURCE : undefined;
  return envMode === 'api' ? 'api' : 'localStorage';
}

/**
 * Lazy proxy so `LocalStorageParticipantRepository` and `seedParticipants`
 * are code-split out of the initial production bundle when `VITE_DATA_SOURCE=api`.
 */
class LazyLocalStorageRepository implements ParticipantRepository {
  private instancePromise: Promise<ParticipantRepository> | null = null;

  private getInstance(): Promise<ParticipantRepository> {
    if (!this.instancePromise) {
      this.instancePromise = import('./LocalStorageParticipantRepository').then(
        (m) => new m.LocalStorageParticipantRepository()
      );
    }
    return this.instancePromise;
  }

  async list(): Promise<Participant[]> {
    return (await this.getInstance()).list();
  }

  async getById(id: string): Promise<Participant | null> {
    return (await this.getInstance()).getById(id);
  }

  async save(participant: Participant): Promise<Participant> {
    return (await this.getInstance()).save(participant);
  }

  async appendCompatibilityCheck(
    participantId: string,
    interaction: CompatibilityInteraction
  ): Promise<Participant | null> {
    return (await this.getInstance()).appendCompatibilityCheck(
      participantId,
      interaction
    );
  }

  async saveFeedback(
    participantId: string,
    feedback: EventFeedback
  ): Promise<Participant | null> {
    return (await this.getInstance()).saveFeedback(participantId, feedback);
  }

  async remove(id: string): Promise<boolean> {
    return (await this.getInstance()).remove(id);
  }

  async clearAll(): Promise<void> {
    return (await this.getInstance()).clearAll();
  }

  async resetToSeedData(): Promise<Participant[]> {
    return (await this.getInstance()).resetToSeedData();
  }

  async areDemosEnabled(): Promise<boolean> {
    return (await this.getInstance()).areDemosEnabled();
  }

  async setDemosEnabled(enabled: boolean): Promise<boolean> {
    return (await this.getInstance()).setDemosEnabled(enabled);
  }
}

export function createParticipantRepository(): ParticipantRepository {
  const mode = getActiveDataSourceMode();

  if (mode === 'api') {
    const baseUrl =
      (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
      '/api/participants';
    return new HttpApiParticipantRepository(baseUrl);
  }

  return new LazyLocalStorageRepository();
}
