import type { IngredientId } from '../../domain/entities/Ingredient';
import type {
  CompatibilityInteraction,
  EventFeedback,
  Participant,
  ParticipantIdentification,
  QuizAnswers,
} from '../../domain/entities/Participant';
import type { ParticipantRepository } from '../../domain/repositories/ParticipantRepository';
import { calculateCompatibility } from '../../domain/services/compatibilityEngine';
import { evaluateQuiz } from '../../domain/services/quizEngine';

export interface SubmitQuizInput {
  readonly identification: ParticipantIdentification;
  readonly answers: QuizAnswers;
}

function generateParticipantId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `part_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export class SubmitQuizUseCase {
  constructor(private readonly repository: ParticipantRepository) {}

  async execute(input: SubmitQuizInput): Promise<Participant> {
    const result = evaluateQuiz(input.answers);
    const existing = await this.repository.list();
    const maxRegNumber = existing.reduce(
      (max, p) => Math.max(max, p.registrationNumber || 0),
      0
    );

    const participant: Participant = {
      id: generateParticipantId(),
      registrationNumber: maxRegNumber + 1,
      createdAt: new Date().toISOString(),
      identification: input.identification,
      answers: input.answers,
      result,
      compatibilityChecks: [],
      isSeedData: false,
    };

    return this.repository.save(participant);
  }
}

export class RecordCompatibilityCheckUseCase {
  constructor(private readonly repository: ParticipantRepository) {}

  async execute(params: {
    participantId: string;
    participantIngredientId: IngredientId;
    partnerIngredientId: IngredientId;
    partnerName?: string;
  }): Promise<Participant | null> {
    const compatibility = calculateCompatibility(
      params.participantIngredientId,
      params.partnerIngredientId
    );

    const interaction: CompatibilityInteraction = {
      partnerIngredientId: params.partnerIngredientId,
      partnerName: params.partnerName?.trim() || undefined,
      percentage: compatibility.percentage,
      label: compatibility.label,
      checkedAt: new Date().toISOString(),
    };

    return this.repository.appendCompatibilityCheck(
      params.participantId,
      interaction
    );
  }
}

export class SubmitFeedbackUseCase {
  constructor(private readonly repository: ParticipantRepository) {}

  async execute(params: {
    participantId: string;
    rating: 1 | 2 | 3 | 4 | 5;
    comment?: string;
  }): Promise<Participant | null> {
    const feedback: EventFeedback = {
      rating: params.rating,
      comment: params.comment?.trim() || undefined,
      submittedAt: new Date().toISOString(),
    };

    return this.repository.saveFeedback(params.participantId, feedback);
  }
}
