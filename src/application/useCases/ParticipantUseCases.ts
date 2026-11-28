import type { Participant, StandAnalytics } from '../../domain/entities/Participant';
import type { ParticipantRepository } from '../../domain/repositories/ParticipantRepository';
import { computeStandAnalytics } from '../../domain/services/analyticsEngine';

export class GetParticipantsUseCase {
  constructor(private readonly repository: ParticipantRepository) {}

  async execute(): Promise<Participant[]> {
    const list = await this.repository.list();
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
}

export class GetStandAnalyticsUseCase {
  constructor(private readonly repository: ParticipantRepository) {}

  async execute(): Promise<{
    participants: Participant[];
    analytics: StandAnalytics;
    demosEnabled: boolean;
  }> {
    const [participants, demosEnabled] = await Promise.all([
      new GetParticipantsUseCase(this.repository).execute(),
      this.repository.areDemosEnabled(),
    ]);
    const analytics = computeStandAnalytics(participants);
    return { participants, analytics, demosEnabled };
  }
}

export class SetDemosEnabledUseCase {
  constructor(private readonly repository: ParticipantRepository) {}

  async execute(enabled: boolean): Promise<boolean> {
    return this.repository.setDemosEnabled(enabled);
  }
}

export class DeleteParticipantUseCase {
  constructor(private readonly repository: ParticipantRepository) {}

  async execute(participantId: string): Promise<boolean> {
    return this.repository.remove(participantId);
  }
}

export class ResetDemoDataUseCase {
  constructor(private readonly repository: ParticipantRepository) {}

  async execute(): Promise<Participant[]> {
    return this.repository.resetToSeedData();
  }
}

export class ClearAllParticipantsUseCase {
  constructor(private readonly repository: ParticipantRepository) {}

  async execute(): Promise<void> {
    return this.repository.clearAll();
  }
}
