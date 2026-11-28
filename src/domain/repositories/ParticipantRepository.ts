import type {
  CompatibilityInteraction,
  EventFeedback,
  Participant,
} from '../entities/Participant';

/**
 * Dependency Inversion Port for Participant persistence.
 *
 * Swap `LocalStorageParticipantRepository` for `HttpApiParticipantRepository`
 * (backed by Vercel Postgres / Neon / Supabase) without touching any Domain,
 * Application Use Case, or Presentation component.
 */
export interface ParticipantRepository {
  list(): Promise<Participant[]>;
  getById(id: string): Promise<Participant | null>;
  save(participant: Participant): Promise<Participant>;
  appendCompatibilityCheck(
    participantId: string,
    interaction: CompatibilityInteraction
  ): Promise<Participant | null>;
  saveFeedback(
    participantId: string,
    feedback: EventFeedback
  ): Promise<Participant | null>;
  remove(id: string): Promise<boolean>;
  clearAll(): Promise<void>;
  resetToSeedData(): Promise<Participant[]>;
  areDemosEnabled(): Promise<boolean>;
  setDemosEnabled(enabled: boolean): Promise<boolean>;
}
