import type { IngredientId } from '../../domain/entities/Ingredient.js';
import type { Participant } from '../../domain/entities/Participant.js';
import type { ParticipantRepository } from '../../domain/repositories/ParticipantRepository.js';
import {
  buildOfficialStatusMap,
  compareParticipants,
  listComparisonCandidates,
  type ComparisonCandidateSummary,
  type OfficialCoupleStatus,
  type ParticipantComparisonResult,
} from '../../domain/services/comparisonEngine.js';
import {
  calculateCompatibility,
  getAllCompatibilitiesFor,
} from '../../domain/services/compatibilityEngine.js';
import type { CompatibilityResult } from '../../domain/entities/Compatibility.js';

export interface ComparisonPoolSnapshot {
  readonly participants: readonly Participant[];
  readonly officialStatusMap: ReadonlyMap<string, OfficialCoupleStatus>;
}

/**
 * Application Use Case for the Interactive Compatibility Comparator (/comparar).
 *
 * Strictly read-only: never writes, modifies, or breaks official couples formed in /duplas.
 * Depends only on the ParticipantRepository port (Dependency Inversion Principle).
 */
export class CompareCompatibilityUseCase {
  private readonly repository: ParticipantRepository;

  constructor(repository: ParticipantRepository) {
    this.repository = repository;
  }

  async loadPool(): Promise<ComparisonPoolSnapshot> {
    const participants = await this.repository.list();
    const officialStatusMap = buildOfficialStatusMap(participants);
    return { participants, officialStatusMap };
  }

  comparePair(
    participantA: Participant,
    participantB: Participant,
    officialStatusMap: ReadonlyMap<string, OfficialCoupleStatus>
  ): ParticipantComparisonResult {
    return compareParticipants(participantA, participantB, officialStatusMap);
  }

  getCandidatesFor(
    anchor: Participant,
    participants: readonly Participant[],
    officialStatusMap: ReadonlyMap<string, OfficialCoupleStatus>
  ): ComparisonCandidateSummary[] {
    return listComparisonCandidates(anchor, participants, officialStatusMap);
  }

  compareIngredients(
    ingredientA: IngredientId,
    ingredientB: IngredientId
  ): CompatibilityResult {
    return calculateCompatibility(ingredientA, ingredientB);
  }

  listIngredientCompatibilities(
    ingredientA: IngredientId
  ): CompatibilityResult[] {
    return getAllCompatibilitiesFor(ingredientA, true);
  }
}
