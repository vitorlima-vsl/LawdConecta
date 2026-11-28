import type {
  CompatibilityInteraction,
  EventFeedback,
  Participant,
} from '../../domain/entities/Participant';
import type { ParticipantRepository } from '../../domain/repositories/ParticipantRepository';

/**
 * Ready-to-activate HTTP/REST adapter for Vercel Serverless Functions
 * backed by Neon / Vercel Postgres / Supabase.
 */
export class HttpApiParticipantRepository implements ParticipantRepository {
  constructor(private readonly baseUrl: string = '/api/participants') {}

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    });

    if (!response.ok) {
      throw new Error(
        `API Error (${response.status}): Falha ao comunicar com o servidor de participantes.`
      );
    }

    return (await response.json()) as T;
  }

  async list(): Promise<Participant[]> {
    return this.request<Participant[]>('');
  }

  async getById(id: string): Promise<Participant | null> {
    try {
      return await this.request<Participant>(`/${encodeURIComponent(id)}`);
    } catch {
      return null;
    }
  }

  async save(participant: Participant): Promise<Participant> {
    return this.request<Participant>('', {
      method: 'POST',
      body: JSON.stringify(participant),
    });
  }

  async appendCompatibilityCheck(
    participantId: string,
    interaction: CompatibilityInteraction
  ): Promise<Participant | null> {
    return this.request<Participant>(
      `/${encodeURIComponent(participantId)}/compatibility`,
      {
        method: 'POST',
        body: JSON.stringify(interaction),
      }
    );
  }

  async saveFeedback(
    participantId: string,
    feedback: EventFeedback
  ): Promise<Participant | null> {
    return this.request<Participant>(
      `/${encodeURIComponent(participantId)}/feedback`,
      {
        method: 'POST',
        body: JSON.stringify(feedback),
      }
    );
  }

  async remove(id: string): Promise<boolean> {
    await this.request<void>(`/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return true;
  }

  async clearAll(): Promise<void> {
    await this.request<void>('', { method: 'DELETE' });
  }

  async resetToSeedData(): Promise<Participant[]> {
    return this.request<Participant[]>('/seed', { method: 'POST' });
  }

  async areDemosEnabled(): Promise<boolean> {
    const res = await this.request<{ enabled: boolean }>('/settings/demos');
    return res.enabled;
  }

  async setDemosEnabled(enabled: boolean): Promise<boolean> {
    const res = await this.request<{ enabled: boolean }>('/settings/demos', {
      method: 'PUT',
      body: JSON.stringify({ enabled }),
    });
    return res.enabled;
  }
}
