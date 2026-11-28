import type {
  CompatibilityInteraction,
  EventFeedback,
  Participant,
} from '../../domain/entities/Participant';
import type { ParticipantRepository } from '../../domain/repositories/ParticipantRepository';
import { buildSeedParticipants } from './seedParticipants';

const STORAGE_KEY = 'lawd_cafe_com_case_participants_v1';
const SEEDED_FLAG_KEY = 'lawd_cafe_com_case_seeded_v1';
const DEMOS_ENABLED_KEY = 'lawd_cafe_com_case_demos_enabled_v1';

/**
 * Ensures older localStorage entries without `registrationNumber` are smoothly
 * backfilled in chronological order (`createdAt` ASC -> #1, #2, #3...).
 */
function normalizeRegistrationNumbers(items: Participant[]): {
  normalized: Participant[];
  changed: boolean;
} {
  const needsBackfill = items.some(
    (p) => typeof p.registrationNumber !== 'number' || p.registrationNumber <= 0
  );
  if (!needsBackfill) {
    return { normalized: items, changed: false };
  }

  const chronological = [...items].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  const numberById = new Map<string, number>();
  chronological.forEach((p, idx) => {
    numberById.set(p.id, idx + 1);
  });

  return {
    normalized: items.map((p) => ({
      ...p,
      registrationNumber: numberById.get(p.id) ?? 1,
    })),
    changed: true,
  };
}

export class LocalStorageParticipantRepository implements ParticipantRepository {
  private memoryFallback: Participant[] | null = null;
  private memoryDemosEnabled = true;

  private isStorageAvailable(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const testKey = '__lawd_storage_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  private readDemosEnabled(): boolean {
    if (!this.isStorageAvailable()) {
      return this.memoryDemosEnabled;
    }
    const raw = window.localStorage.getItem(DEMOS_ENABLED_KEY);
    if (raw === null) return true;
    return raw === 'true';
  }

  private writeDemosEnabled(enabled: boolean): void {
    if (!this.isStorageAvailable()) {
      this.memoryDemosEnabled = enabled;
      return;
    }
    window.localStorage.setItem(DEMOS_ENABLED_KEY, enabled ? 'true' : 'false');
  }

  private ensureInitialized(): Participant[] {
    if (!this.isStorageAvailable()) {
      if (this.memoryFallback === null) {
        this.memoryFallback = buildSeedParticipants();
      }
      return this.memoryFallback;
    }

    const alreadySeeded = window.localStorage.getItem(SEEDED_FLAG_KEY);
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!alreadySeeded && !raw) {
      const seeded = buildSeedParticipants();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      window.localStorage.setItem(SEEDED_FLAG_KEY, 'true');
      return seeded;
    }

    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const { normalized, changed } = normalizeRegistrationNumbers(
        parsed as Participant[]
      );
      if (changed) {
        this.persist(normalized);
      }
      return normalized;
    } catch {
      const seeded = buildSeedParticipants();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      window.localStorage.setItem(SEEDED_FLAG_KEY, 'true');
      return seeded;
    }
  }

  private persist(participants: Participant[]): void {
    if (!this.isStorageAvailable()) {
      this.memoryFallback = participants;
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(participants));
    window.localStorage.setItem(SEEDED_FLAG_KEY, 'true');
  }

  async areDemosEnabled(): Promise<boolean> {
    return this.readDemosEnabled();
  }

  async setDemosEnabled(enabled: boolean): Promise<boolean> {
    this.writeDemosEnabled(enabled);

    const current = this.ensureInitialized();
    const realParticipants = current
      .filter((p) => !p.isSeedData)
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

    if (enabled) {
      const existingSeeds = current
        .filter((p) => p.isSeedData)
        .sort((a, b) => a.registrationNumber - b.registrationNumber);
      const seeds =
        existingSeeds.length > 0 ? existingSeeds : buildSeedParticipants();
      const maxSeedNumber = seeds.reduce(
        (max, p) => Math.max(max, p.registrationNumber),
        0
      );
      const reindexedReal = realParticipants.map((p, idx) => ({
        ...p,
        registrationNumber: maxSeedNumber + idx + 1,
      }));
      this.persist([...reindexedReal, ...seeds]);
    } else {
      // Keep hidden seeds stored safely, and ensure real participants have clean #1, #2, #3... order!
      const existingSeeds = current.filter((p) => p.isSeedData);
      const reindexedReal = realParticipants.map((p, idx) => ({
        ...p,
        registrationNumber: idx + 1,
      }));
      this.persist([...reindexedReal, ...existingSeeds]);
    }

    return enabled;
  }

  async list(): Promise<Participant[]> {
    const all = this.ensureInitialized();
    const demosEnabled = this.readDemosEnabled();
    if (!demosEnabled) {
      return all.filter((p) => !p.isSeedData);
    }
    return [...all];
  }

  async getById(id: string): Promise<Participant | null> {
    const participants = await this.list();
    return participants.find((p) => p.id === id) ?? null;
  }

  async save(participant: Participant): Promise<Participant> {
    const participants = this.ensureInitialized();
    const index = participants.findIndex((p) => p.id === participant.id);
    const updated =
      index >= 0
        ? participants.map((p, i) => (i === index ? participant : p))
        : [participant, ...participants];

    this.persist(updated);
    return participant;
  }

  async appendCompatibilityCheck(
    participantId: string,
    interaction: CompatibilityInteraction
  ): Promise<Participant | null> {
    const participants = this.ensureInitialized();
    let updatedParticipant: Participant | null = null;

    const nextList = participants.map((p) => {
      if (p.id !== participantId) return p;
      updatedParticipant = {
        ...p,
        compatibilityChecks: [interaction, ...p.compatibilityChecks],
      };
      return updatedParticipant;
    });

    if (updatedParticipant) {
      this.persist(nextList);
    }

    return updatedParticipant;
  }

  async saveFeedback(
    participantId: string,
    feedback: EventFeedback
  ): Promise<Participant | null> {
    const participants = this.ensureInitialized();
    let updatedParticipant: Participant | null = null;

    const nextList = participants.map((p) => {
      if (p.id !== participantId) return p;
      updatedParticipant = {
        ...p,
        feedback,
      };
      return updatedParticipant;
    });

    if (updatedParticipant) {
      this.persist(nextList);
    }

    return updatedParticipant;
  }

  async remove(id: string): Promise<boolean> {
    const participants = this.ensureInitialized();
    const filtered = participants.filter((p) => p.id !== id);
    if (filtered.length === participants.length) {
      return false;
    }
    this.persist(filtered);
    return true;
  }

  async clearAll(): Promise<void> {
    const all = this.ensureInitialized();
    const demosEnabled = this.readDemosEnabled();
    if (!demosEnabled) {
      // Preserve hidden demos in case admin turns them back on later; remove all real participants
      this.persist(all.filter((p) => p.isSeedData));
      return;
    }
    this.persist([]);
  }

  async resetToSeedData(): Promise<Participant[]> {
    this.writeDemosEnabled(true);
    const seeded = buildSeedParticipants();
    this.persist(seeded);
    return seeded;
  }
}
