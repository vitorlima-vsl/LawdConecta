import {
  buildPairKey,
  COMPATIBILITY_MATRIX,
} from '../data/compatibilityMatrix.js';
import type { CompatibilityResult } from '../entities/Compatibility.js';
import { INGREDIENT_IDS, type IngredientId } from '../entities/Ingredient.js';
import type { InterestTag, Participant } from '../entities/Participant.js';

export interface ParticipantCompatibilityMatch {
  readonly candidate: Participant;
  readonly compatibility: CompatibilityResult;
  readonly sharedInterests: readonly InterestTag[];
}

export interface RankParticipantsOptions {
  readonly excludeParticipantId?: string;
  readonly sourceInterests?: readonly InterestTag[];
}

export interface ExclusiveFifoCouple {
  readonly id: string;
  readonly order: number;
  /** Earlier-registered participant (lower registrationNumber) */
  readonly participantA: Participant;
  /** Later-registered partner */
  readonly participantB: Participant;
  readonly compatibility: CompatibilityResult;
  readonly sharedInterests: readonly InterestTag[];
  readonly isCrossArea: boolean;
}

export interface FifoMatchmakingResult {
  readonly couples: readonly ExclusiveFifoCouple[];
  readonly unpaired: readonly Participant[];
}

export interface AssignedParticipantMatch {
  readonly couple: ExclusiveFifoCouple;
  readonly partner: Participant;
  /** Compatibility result oriented from (self -> partner) */
  readonly compatibility: CompatibilityResult;
  readonly sharedInterests: readonly InterestTag[];
}

export function calculateCompatibility(
  ingredientA: IngredientId,
  ingredientB: IngredientId
): CompatibilityResult {
  const key = buildPairKey(ingredientA, ingredientB);
  const definition = COMPATIBILITY_MATRIX[key];

  if (!definition) {
    throw new Error(
      `Compatibilidade não encontrada para o par "${ingredientA}" + "${ingredientB}".`
    );
  }

  return {
    ingredientA,
    ingredientB,
    percentage: definition.percentage,
    tier: definition.tier,
    label: definition.label,
    description: definition.description,
    isSameIngredient: ingredientA === ingredientB,
  };
}

export function getAllCompatibilitiesFor(
  ingredientId: IngredientId,
  includeSelf = false
): CompatibilityResult[] {
  return INGREDIENT_IDS.filter((other) => includeSelf || other !== ingredientId)
    .map((other) => calculateCompatibility(ingredientId, other))
    .sort((a, b) => b.percentage - a.percentage);
}

export function getBestMatchesFor(
  ingredientId: IngredientId,
  limit = 3
): CompatibilityResult[] {
  return getAllCompatibilitiesFor(ingredientId, false).slice(0, limit);
}

/**
 * When a participant has a dual-predominant tie result, returns the highest
 * compatibility against a partner's ingredient(s), preferring complementary
 * distinct-ingredient combinations when percentages are equal.
 */
export function calculateBestGroupCompatibility(
  groupA: readonly IngredientId[],
  groupB: readonly IngredientId[]
): CompatibilityResult {
  if (groupA.length === 0 || groupB.length === 0) {
    throw new Error('Os grupos de ingredientes não podem estar vazios.');
  }

  let best: CompatibilityResult | null = null;

  for (const a of groupA) {
    for (const b of groupB) {
      const current = calculateCompatibility(a, b);
      if (
        !best ||
        current.percentage > best.percentage ||
        (current.percentage === best.percentage &&
          best.isSameIngredient &&
          !current.isSameIngredient)
      ) {
        best = current;
      }
    }
  }

  return best!;
}

function getRegistrationOrder(p: Participant): number {
  return typeof p.registrationNumber === 'number' && p.registrationNumber > 0
    ? p.registrationNumber
    : new Date(p.createdAt).getTime();
}

function compareParticipantsChronologically(a: Participant, b: Participant): number {
  const regA = getRegistrationOrder(a);
  const regB = getRegistrationOrder(b);
  if (regA !== regB) return regA - regB;
  const timeA = new Date(a.createdAt).getTime();
  const timeB = new Date(b.createdAt).getTime();
  if (timeA !== timeB) return timeA - timeB;
  return a.id.localeCompare(b.id);
}

/**
 * Exclusive FIFO Matchmaking ("Precedência por Ordem de Cadastro"):
 *
 * Forms exclusive 1-to-1 couples prioritizing:
 * 1. Highest compatibility percentage (100% > 95% > 90% > 85% > 80% > 70%)
 * 2. Complementary distinct ingredients over same-ingredient pairs
 * 3. Earliest registration order (lower registrationNumber) gets first choice!
 * 4. Paired with the earliest-registered compatible partner (lower registrationNumber)!
 *
 * Safe for any dataset size (0, 1, 2, odd, even, with or without demo entries).
 */
export function assignExclusiveFifoCouples(
  participants: readonly Participant[]
): FifoMatchmakingResult {
  if (participants.length < 2) {
    return {
      couples: [],
      unpaired: [...participants],
    };
  }

  // Normalize chronological order by registrationNumber ASC (with createdAt + id fallback)
  const ordered = [...participants].sort(compareParticipantsChronologically);

  interface CandidatePair {
    idxA: number;
    idxB: number;
    regA: number;
    regB: number;
    compatibility: CompatibilityResult;
    sharedInterests: InterestTag[];
    isCrossArea: boolean;
  }

  const allPairs: CandidatePair[] = [];

  for (let i = 0; i < ordered.length; i++) {
    for (let j = i + 1; j < ordered.length; j++) {
      const pA = ordered[i];
      const pB = ordered[j];
      const compatibility = calculateBestGroupCompatibility(
        pA.result.primaryIngredients,
        pB.result.primaryIngredients
      );
      const interestsA = new Set<InterestTag>(pA.identification.interests);
      const sharedInterests = pB.identification.interests.filter((tag) =>
        interestsA.has(tag)
      );

      allPairs.push({
        idxA: i,
        idxB: j,
        regA: getRegistrationOrder(pA),
        regB: getRegistrationOrder(pB),
        compatibility,
        sharedInterests,
        isCrossArea: pA.identification.area !== pB.identification.area,
      });
    }
  }

  allPairs.sort((a, b) => {
    if (b.compatibility.percentage !== a.compatibility.percentage) {
      return b.compatibility.percentage - a.compatibility.percentage;
    }
    if (a.compatibility.isSameIngredient !== b.compatibility.isSameIngredient) {
      return a.compatibility.isSameIngredient ? 1 : -1;
    }
    // Strict FIFO precedence: whoever registered first (smaller index/ID) pairs first!
    if (a.regA !== b.regA) {
      return a.regA - b.regA;
    }
    if (a.idxA !== b.idxA) {
      return a.idxA - b.idxA;
    }
    if (a.regB !== b.regB) {
      return a.regB - b.regB;
    }
    if (a.idxB !== b.idxB) {
      return a.idxB - b.idxB;
    }
    return b.sharedInterests.length - a.sharedInterests.length;
  });

  const usedIndices = new Set<number>();
  const couples: ExclusiveFifoCouple[] = [];

  for (const pair of allPairs) {
    if (usedIndices.has(pair.idxA) || usedIndices.has(pair.idxB)) {
      continue;
    }
    usedIndices.add(pair.idxA);
    usedIndices.add(pair.idxB);

    const pA = ordered[pair.idxA];
    const pB = ordered[pair.idxB];

    couples.push({
      id: `couple-${pA.id}-${pB.id}`,
      order: couples.length + 1,
      participantA: pA,
      participantB: pB,
      compatibility: pair.compatibility,
      sharedInterests: pair.sharedInterests,
      isCrossArea: pair.isCrossArea,
    });
  }

  const unpaired = ordered.filter((_, idx) => !usedIndices.has(idx));

  return { couples, unpaired };
}

/**
 * Finds the exclusive FIFO couple assigned to a specific participant (if paired).
 */
export function findAssignedCoupleForParticipant(
  participantId: string,
  allParticipants: readonly Participant[]
): AssignedParticipantMatch | null {
  const { couples } = assignExclusiveFifoCouples(allParticipants);

  for (const couple of couples) {
    if (couple.participantA.id === participantId) {
      return {
        couple,
        partner: couple.participantB,
        compatibility: couple.compatibility,
        sharedInterests: couple.sharedInterests,
      };
    }
    if (couple.participantB.id === participantId) {
      // Orient compatibility result so ingredientA = self, ingredientB = partner
      const oriented = calculateCompatibility(
        couple.compatibility.ingredientB,
        couple.compatibility.ingredientA
      );
      return {
        couple,
        partner: couple.participantA,
        compatibility: oriented,
        sharedInterests: couple.sharedInterests,
      };
    }
  }

  return null;
}

/**
 * Ranks registered participants from highest to lowest compatibility against the given ingredient(s).
 * Ties in compatibility % follow strict FIFO precedence (smaller registrationNumber first!),
 * then greater shared interests.
 */
export function rankParticipantsByCompatibility(
  sourceIngredients: readonly IngredientId[],
  candidates: readonly Participant[],
  options: RankParticipantsOptions = {}
): ParticipantCompatibilityMatch[] {
  if (sourceIngredients.length === 0) {
    throw new Error('Informe ao menos um ingrediente de origem.');
  }

  const sourceInterestSet = new Set<InterestTag>(
    options.sourceInterests ?? []
  );

  return candidates
    .filter((candidate) => candidate.id !== options.excludeParticipantId)
    .map((candidate) => {
      const compatibility = calculateBestGroupCompatibility(
        sourceIngredients,
        candidate.result.primaryIngredients
      );
      const sharedInterests = candidate.identification.interests.filter((tag) =>
        sourceInterestSet.has(tag)
      );

      return {
        candidate,
        compatibility,
        sharedInterests,
      };
    })
    .sort((a, b) => {
      if (b.compatibility.percentage !== a.compatibility.percentage) {
        return b.compatibility.percentage - a.compatibility.percentage;
      }
      if (a.compatibility.isSameIngredient !== b.compatibility.isSameIngredient) {
        return a.compatibility.isSameIngredient ? 1 : -1;
      }
      // FIFO precedence: lower registrationNumber (registered earlier) comes first!
      const regDiff =
        getRegistrationOrder(a.candidate) - getRegistrationOrder(b.candidate);
      if (regDiff !== 0) {
        return regDiff;
      }
      return b.sharedInterests.length - a.sharedInterests.length;
    });
}

export function findTopCompatibleParticipant(
  sourceIngredients: readonly IngredientId[],
  candidates: readonly Participant[],
  options: RankParticipantsOptions = {}
): ParticipantCompatibilityMatch | null {
  const ranked = rankParticipantsByCompatibility(
    sourceIngredients,
    candidates,
    options
  );
  return ranked[0] ?? null;
}
